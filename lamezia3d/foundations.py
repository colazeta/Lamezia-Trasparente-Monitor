"""Derive a separate terrain-conforming model from a verified flat-base snapshot."""

import json
import shutil
import sys
from pathlib import Path

import geopandas as gpd
import numpy as np
import shapely as sh
import trimesh

from model import ORIGIN, mesh, solid


def overlay(polys, terrain):
    """Intersect the actual GLB facets with footprints, preserving holes and breaklines."""
    tri = terrain.triangles[:, :, [0, 2, 1]] * [1, -1, 1]
    tri[:, :, :2] += ORIGIN
    facets = sh.polygons(tri[:, :, :2])
    ids, src = sh.STRtree(facets).query(polys, predicate="intersects")
    clips = sh.intersection(facets[src], polys[ids])
    pieces, ix = sh.get_parts(clips, return_index=True)
    mask = sh.get_type_id(pieces) == 3
    ix = ix[mask]
    caps, part = sh.get_parts(
        sh.constrained_delaunay_triangles(pieces[mask]), return_index=True
    )
    owner = ids[ix[part]]
    coords = sh.get_coordinates(caps).reshape(-1, 4, 2)[:, :3]
    face = tri[src[ix[part]]]
    normal = np.cross(face[:, 1] - face[:, 0], face[:, 2] - face[:, 0])
    z = (
        face[:, 0, 2, None]
        - np.einsum("ijk,ik->ij", coords - face[:, 0:1, :2], normal[:, :2])
        / normal[:, 2, None]
    )
    xyz = np.dstack((coords - ORIGIN, z))
    clockwise = ~sh.is_ccw(sh.get_exterior_ring(caps))
    xyz[clockwise] = xyz[clockwise][:, ::-1]
    return np.split(xyz, np.searchsorted(owner, np.arange(1, len(polys))))


def adapt(poly, tri, base, height):
    """Complete lower shell, a horizontal lid and sides on exposed edges only."""
    if not len(tri):
        return "missing", None
    xy = tri[:, :, :2]
    cross = np.linalg.det(xy[:, 1:] - xy[:, :1])
    if not np.isclose(cross.sum() / 2, poly.area, rtol=1e-9, atol=1e-7):
        return "missing", None
    if np.max(abs(tri[:, :, 2] - base)) <= 1:
        return "within", None
    top = base + height
    if top - tri[:, :, 2].max() < 0.25:
        return "clearance", None
    # Merge only adjacent triangle vertices, at submillimetre precision.
    v, inv = np.unique(tri.reshape(-1, 3).round(7), axis=0, return_inverse=True)
    cap = inv.reshape(-1, 3)
    edges = np.vstack([cap[:, [0, 1]], cap[:, [1, 2]], cap[:, [2, 0]]])
    _, first, counts = np.unique(
        np.sort(edges, axis=1), axis=0, return_index=True, return_counts=True
    )
    i, j = edges[first[counts == 1]].T
    perimeter = np.linalg.norm(v[i, :2] - v[j, :2], axis=1).sum()
    if not np.isclose(perimeter, poly.length, atol=1e-5, rtol=1e-7):
        return "topology", None
    n = len(v)
    faces = np.vstack(
        [
            cap[:, ::-1],
            cap + n,
            np.column_stack([i, j, j + n]),
            np.column_stack([i, j + n, i + n]),
        ]
    )
    v = np.vstack([v, np.column_stack([v[:, :2], np.full(n, top)])]).astype("f4")
    corners = v[cap, :2].astype(float)
    if np.any(np.linalg.det(corners[:, 1:] - corners[:, :1]) <= 0):
        return "precision", None
    return "adapted", (v, faces)


def build(src, dest):
    index = json.loads((src / "index.json").read_text())
    if (
        index["origin"] != ORIGIN.tolist()
        or index["crs"] != 32633
        or "foundations" in index
    ):
        raise ValueError("Expected an original municipal snapshot")
    b = gpd.read_parquet(src / "inventory.parquet")
    subset = b[b.volume]
    terrain = trimesh.load_scene(src / "terrain.glb", process=False).to_mesh()
    clips = overlay(subset.geometry.array, terrain)
    b["foundation"] = "footprint"
    b["max_before_m"] = np.nan
    scene = trimesh.Scene()
    for tile, rows in subset.groupby("tile"):
        verts, faces, nv, nf = [], [], 0, 0
        for row in rows.itertuples():
            poly = sh.orient_polygons(row.geometry)
            tri = clips[subset.index.get_loc(row.Index)]
            status, result = adapt(poly, tri, row.base, row.height)
            if result is None:
                result = solid(poly, row.base, row.height)
                # Triangulate in the same precision as GLB to avoid reversing thin ears.
                flat_v, flat_f = result
                cap = flat_f[: len(flat_f) // 2 - len(flat_v) // 2]
                coords = flat_v.astype("f4")[cap, :2].astype(float)
                if (np.linalg.det(coords[:, 1:] - coords[:, :1]) >= 0).any():
                    rounded = sh.transform(
                        poly, lambda x: (x - ORIGIN).astype("f4") + ORIGIN
                    )
                    result = solid(rounded, row.base, row.height)
                    if len(result[1]) != len(flat_f):
                        raise ValueError(row.id)
            v, f = result
            b.at[row.Index, "foundation"] = status
            if len(tri):
                b.at[row.Index, "max_before_m"] = np.max(abs(tri[:, :, 2] - row.base))
            b.at[row.Index, "first_face"] = nf
            b.at[row.Index, "faces"] = len(f)
            verts.append(v)
            faces.append(f + nv)
            nv += len(v)
            nf += len(f)
        obj = mesh(np.vstack(verts), np.vstack(faces))
        if not obj.is_volume or obj.area_faces.min() <= 0:
            raise ValueError(tile)
        scene.add_geometry(obj, geom_name=tile, node_name=tile)
    dest.mkdir()
    scene.export(dest / "buildings.glb")
    b.to_parquet(dest / "inventory.parquet")
    for name in [
        "terrain.glb",
        "grid.geojson",
        "boundary.geojson",
        "dtm.tif",
        "CDLA-Permissive-2.0.txt",
        "vendor",
    ]:
        if (src / name).is_dir():
            shutil.copytree(src / name, dest / name)
        else:
            shutil.copy2(src / name, dest / name)
    for name in ["index.html", "viewer.mjs", "style.css", "credits.txt"]:
        shutil.copy2(Path(__file__).parent / "web" / name, dest / name)
    picks = {
        k: group[["first_face", "id", "height", "source", "foundation"]].values.tolist()
        for k, group in b[b.volume].groupby("tile")
    }
    (dest / "pick.json").write_text(json.dumps(picks, separators=(",", ":")))
    index["foundations"] = b.foundation.value_counts().to_dict()
    index["triangles"][1] = int(b.faces.sum())
    for tile in index["tiles"]:
        rows = b[b.tile == tile["id"]]
        tile["adapted"] = int((rows.foundation == "adapted").sum())
        tile["review"] = int(
            rows.foundation.isin(
                ["missing", "clearance", "precision", "topology"]
            ).sum()
        )
    (dest / "index.json").write_text(json.dumps(index, indent=2, ensure_ascii=False))
    print(index["foundations"], index["triangles"])


if __name__ == "__main__":
    build(*map(Path, sys.argv[1:]))
