"""Audit significant EUBUCCO–Microsoft components without fusing geometries."""

import hashlib
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import geopandas as gpd
import numpy as np
import pandas as pd
import shapely as sh

from buildings import compare


def classify(a, b):
    if not a:
        return "0:1"
    if not b:
        return "1:0"
    if a == 1:
        return "1:1" if b == 1 else "1:N"
    return "N:1" if b == 1 else "M:N"


def components(eu_ids, ms_ids, edges):
    """Include isolated vertices. Prefix identifiers to keep namespaces separate."""
    graph = {("eu", x): set() for x in eu_ids}
    graph.update({("ms", x): set() for x in ms_ids})
    for left, right in edges:
        a, b = ("eu", left), ("ms", right)
        graph[a].add(b)
        graph[b].add(a)

    members, groups = {}, []
    for node in sorted(graph):
        if node in members:
            continue
        visited, stack = set(), [node]
        while stack:
            current = stack.pop()
            if current not in visited:
                visited.add(current)
                stack.extend(graph[current] - visited)
        key = hashlib.sha256(json.dumps(sorted(visited)).encode()).hexdigest()
        members.update(dict.fromkeys(visited, key))
        a = sum(n[0] == "eu" for n in visited)
        b = len(visited) - a
        groups.append((key, a, b, classify(a, b)))
    return members, pd.DataFrame(
        groups, columns=["component", "n_eu", "n_ms", "relation"]
    )


def validate(frame):
    if (
        frame.empty
        or frame.crs is None
        or frame.crs.to_epsg() != 32633
        or frame.id.isna().any()
        or not frame.id.is_unique
        or not frame.is_valid.all()
        or not (frame.area > 0).all()
    ):
        raise ValueError("Check geometry, EPSG:32633 and unique identifiers")


def reconcile(eu, ms, previous):
    for frame in [eu, ms, previous]:
        validate(frame)
    pairs = compare(eu, ms).copy()
    pairs["significant"] = (pairs.fraction_eu >= 0.1) | (pairs.fraction_ms >= 0.1)
    edges = pairs.loc[pairs.significant, ["eubucco", "microsoft"]]
    members, groups = components(eu.id, ms.id, edges.itertuples(index=False, name=None))
    left = eu[["id", "geometry_source", "geometry_source_id", "height_source"]].copy()
    right = ms[["id", "tile", "line"]].copy()
    for prefix, rows, key in [("eu", left, "eubucco"), ("ms", right, "microsoft")]:
        rows["component"] = [members[prefix, x] for x in rows.id]
        pairs[prefix + "_component"] = pairs[key].map(rows.set_index("id").component)

    pairs["geometry_lineage"] = np.where(
        pairs.eubucco.map(left.set_index("id").geometry_source) == "msft",
        "shared_ms",
        "independence_unverified",
    )
    pairs["height_from_ms"] = (
        pairs.eubucco.map(left.set_index("id").height_source) == "msft"
    )
    # Proposals in the baseline are retained as evidence. Boundaries may diverge
    # even with high IoU, particularly for long sheds and internal courtyards.
    high = pairs[pairs.proposal & (pairs.hausdorff_m <= 3)]
    groups["decision"] = groups.relation.map(
        {
            "1:0": "retain_eu_unpaired",
            "0:1": "review_ms_only",
            "1:1": "review_disagreement",
            "1:N": "review_split",
            "N:1": "review_merge",
            "M:N": "review_complex",
        }
    )
    groups.loc[
        groups.component.isin(pairs[pairs.proposal].eu_component), "decision"
    ] = "review_boundary"
    for status in ("shared_ms", "independence_unverified"):
        selected = high.loc[high.geometry_lineage == status, "eu_component"]
        groups.loc[groups.component.isin(selected), "decision"] = "high_" + status

    # A previous ID means a version link, not proof of persistent physical identity.
    old = previous.set_index("id")
    old_geometry = old.geometry.reindex(eu.id)
    same = sh.equals(eu.geometry.array, old_geometry.array)
    left["previous_geometry"] = np.select(
        [~left.id.isin(old.index), same], ["new_id", "unchanged"], default="changed"
    )
    left["previous_tile"] = left.id.map(old.tile)
    left["previous_volume"] = left.id.map(old.volume)
    missing = previous.loc[~previous.id.isin(eu.id), ["id", "tile", "volume"]]
    decisions = groups.set_index("component")
    for frame in (left, right):
        for key in ["relation", "decision"]:
            frame[key] = frame.component.map(decisions[key])
    return {
        "components": groups,
        "eubucco": left,
        "microsoft": right,
        "pairs": pairs,
        "previous_only": missing,
    }


def axes(polygons):
    """Minimum rotated rectangle axis modulo 180°. Omit nearly square envelopes."""
    rectangles = sh.oriented_envelope(polygons)
    coords = np.array([sh.get_coordinates(x)[:3] for x in rectangles])
    edges = np.diff(coords, axis=1)
    lengths = np.linalg.norm(edges, axis=2)
    longest = edges[np.arange(len(edges)), lengths.argmax(axis=1)]
    degrees = np.degrees(np.arctan2(longest[:, 1], longest[:, 0])) % 180
    return np.where(lengths.max(axis=1) >= 1.1 * lengths.min(axis=1), degrees, np.nan)


def review_points(eu, ms, output):
    """A marker per component, with group comparisons on dissolved footprints."""
    groups = output["components"].set_index("component").copy()
    footprints = []
    for records, source in [(eu, "eubucco"), (ms, "microsoft")]:
        codes = output[source].set_index("id").component
        geometries = records[["geometry"]].dissolve(by=records.id.map(codes)).geometry
        footprints.append(geometries.reindex(groups.index))
    a, b = footprints
    both = a.notna() & b.notna()
    groups["union_iou"] = a.intersection(b).area / a.union(b).area
    if both.any():
        delta = np.abs(axes(a[both].array) - axes(b[both].array))
        groups.loc[both, "axis_delta_deg"] = np.minimum(delta, 180 - delta)
    # A representative point indexes the review case and is never a survey station.
    anchor = a.where(a.notna(), b).representative_point()
    groups["cell_e"] = np.floor(anchor.x / 1000).astype(int)
    groups["cell_n"] = np.floor(anchor.y / 1000).astype(int)
    groups = groups.reset_index()
    groups["sample"] = False
    ranked = groups.sort_values("component")
    distinct = ranked.drop_duplicates(["decision", "cell_e", "cell_n"])
    groups.loc[distinct.groupby("decision").head(5).index, "sample"] = True
    return gpd.GeoDataFrame(groups, geometry=anchor.array, crs=32633).to_crs(4326)


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def run(root, target):
    paths = [
        root / name
        for name in ("buildings.parquet", "microsoft.parquet", "inventory.parquet")
    ]
    checksums = {p.name: digest(p) for p in paths}
    eu, ms, previous = (gpd.read_parquet(p) for p in paths)
    output = reconcile(eu, ms, previous)
    points = review_points(eu, ms, output)
    if any(digest(p) != checksums[p.name] for p in paths):
        raise RuntimeError("Inputs changed during reconciliation")
    groups, left, right = output["components"], output["eubucco"], output["microsoft"]
    if groups.n_eu.sum() != len(left) or groups.n_ms.sum() != len(right):
        raise ValueError("Component totals do not reconcile")
    summary = {
        "version": 1,
        "inputs_sha256": checksums,
        "eu": len(left),
        "ms": len(right),
        "components": len(groups),
        "relations": groups.relation.value_counts().to_dict(),
        "decisions": groups.decision.value_counts().to_dict(),
        "eu_by_relation": groups.groupby("relation").n_eu.sum().to_dict(),
        "ms_by_relation": groups.groupby("relation").n_ms.sum().to_dict(),
        "previous": left.previous_geometry.value_counts().to_dict(),
        "previous_only": len(output["previous_only"]),
        "intersections": len(output["pairs"]),
        "significant": int(output["pairs"].significant.sum()),
        "validated": 0,
        "geometry_changes_applied": 0,
    }
    target.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=target.parent) as temp:
        stage = Path(temp)
        for key, frame in output.items():
            frame.to_csv(stage / (key + ".csv"), index=False)
        summary["files_sha256"] = {p.name: digest(p) for p in sorted(stage.iterdir())}
        payload = json.dumps(summary, indent=2, sort_keys=True) + "\n"
        (stage / "summary.json").write_text(payload, encoding="utf-8")
        review = stage / "review"
        review.mkdir()
        for stem, data in [("cases", points), ("sample", points[points["sample"]])]:
            (review / f"{stem}.geojson").write_text(
                data.to_json(drop_id=True), encoding="utf-8"
            )
        manifest = {p.name: digest(p) for p in sorted(review.iterdir())}
        (review / "checksums.json").write_text(
            json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
        )
        if target.exists():
            for generated in stage.rglob("*"):
                if generated.is_file():
                    existing = target / generated.relative_to(stage)
                    if not existing.is_file() or digest(existing) != digest(generated):
                        raise FileExistsError("Use a new directory for changed results")
        else:
            stage.rename(target)
    print(payload)


if __name__ == "__main__":
    run(*map(Path, sys.argv[1:]))
