"""Isocrone di Lamezia, rete pedonale e supporti di stima. EPSG:32633 in metri."""

import collections
import gzip
import itertools
import json
import math
import sys
from pathlib import Path

import osmium
import pyproj
import shapefile
import shapely as geo
from scipy.spatial import cKDTree

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "artifacts/lamezia-trasparente/public/data/mobilita"
metric = pyproj.Transformer.from_crs(4326, 32633, always_xy=True).transform
world = pyproj.Transformer.from_crs(32633, 4326, always_xy=True).transform
from_istat = pyproj.Transformer.from_crs(32632, 32633, always_xy=True).transform


def point(x, y):
    lon, lat = world(x, y)
    return [round((lon - 16) * 100000), round((lat - 38) * 100000)]


def line(geom, tolerance):
    return [v for coord in geom.simplify(tolerance).coords for v in point(*coord)]


def census(shp, areas=None):
    source = ROOT / "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson"
    p1 = {}
    for feature in json.loads(source.read_text())["features"]:
        p = feature["properties"]
        p1[p["sezione_censimento_id"]] = (p["indicators_istat_2023"] or {}).get("p1")
    shapes = {}
    for row in shapefile.Reader(str(shp)).iterShapeRecords():
        if row.record.PRO_COM == 79160 and row.record.SEZ21 != 8888888:
            poly = geo.geometry.shape(row.shape.__geo_interface__)
            section = str(row.record.SEZ21_ID).zfill(13)
            shapes[section] = geo.make_valid(
                geo.transform(poly, from_istat, interleaved=False)
            )
            if areas is not None:
                areas[str(row.record.LOC21_ID).zfill(11)].append(shapes[section])
    assert shapes.keys() == p1.keys() and len(shapes) == 317
    assert (
        sum(x is None for x in p1.values()) == 71
        and sum(x == 0 for x in p1.values()) == 22
    )
    assert sum(x or 0 for x in p1.values()) == 67240
    return [(id, p1[id], shape) for id, shape in sorted(shapes.items())]


def allowed(t):
    h = t.get("highway")
    if h not in {
        "primary",
        "secondary",
        "tertiary",
        "unclassified",
        "residential",
        "service",
        "footway",
        "steps",
        "living_street",
        "pedestrian",
        "path",
        "track",
        "cycleway",
        "bridleway",
        "road",
        "secondary_link",
        "tertiary_link",
        "primary_link",
    }:
        return False
    if (
        t.get("motorroad") == "yes"
        or t.get("area") == "yes"
        or t.get("indoor") == "yes"
    ):
        return False
    if (
        t.get("foot", t.get("access"))
        in {
            "no",
            "private",
            "customers",
            "permit",
            "agricultural",
            "forestry",
            "delivery",
            "military",
            "restricted",
        }
        or "foot:conditional" in t
        or "access:conditional" in t
    ):
        return False
    explicit = t.get("foot") in {"yes", "designated", "permissive", "official"}
    sidewalk = t.get("sidewalk") in {"both", "left", "right", "yes"}
    if h in {
        "cycleway",
        "bridleway",
        "primary_link",
        "secondary_link",
        "tertiary_link",
    }:
        return explicit or sidewalk
    if h in {"primary", "secondary"}:
        return (
            explicit
            or sidewalk
            or (
                t.get("sidewalk") not in {"no", "separate", "none"}
                and (
                    t.get("maxspeed") in {"30", "40", "50"}
                    or t.get("name", "")
                    .lower()
                    .startswith(("via ", "viale ", "corso ", "piazza "))
                )
            )
        )
    return explicit or t.get("sidewalk") != "separate"


def graph(path, boundary, wanted):
    region = boundary.buffer(600)
    geo.prepare(region)
    blocked = set()
    marked = {}
    nodes = {}
    links = {}
    context = []
    for a in osmium.FileProcessor(
        str(path), osmium.osm.NODE | osmium.osm.WAY
    ).with_locations():
        if not a.tags:
            continue
        t = dict(a.tags)
        key = ("n" if a.is_node() else "w") + str(a.id)
        if a.is_node():
            if t.get("foot", t.get("access")) in {
                "private",
                "no",
                "permit",
                "customers",
            } or t.get("barrier") in {
                "wall",
                "fence",
                "retaining_wall",
                "block",
                "hedge",
                "guard_rail",
            }:
                blocked.add(a.id)
            if key in wanted:
                marked[key] = (geo.Point(metric(a.location.lon, a.location.lat)), t, {})
            continue
        if not set(t).intersection(
            {
                "highway",
                "name",
                "railway",
                "waterway",
                "landuse",
                "natural",
                "aeroway",
                "public_transport",
            }
        ):
            continue
        pts = [(n.ref, *metric(n.lon, n.lat)) for n in a.nodes if n.location.valid()]
        if len(pts) < 2 or len(pts) != len(a.nodes):
            continue
        way = geo.LineString([p[1:] for p in pts])
        # I riferimenti di Platania possono essere fuori dal ritaglio pedonale.
        if key in wanted:
            marked[key] = (way, t, {ref: (x, y) for ref, x, y in pts})
        if not region.intersects(way):
            continue
        h = t.get("highway")
        kind = None
        if t.get("natural") == "coastline":
            kind = "sea"
        elif t.get("waterway") in {"river", "stream", "canal"}:
            kind = "river"
        elif t.get("railway") == "rail":
            kind = "rail"
        elif t.get("aeroway") == "runway":
            kind = "runway"
        elif h in {
            "trunk",
            "motorway",
            "primary",
            "secondary",
            "trunk_link",
            "motorway_link",
        }:
            kind = "main"
        elif (
            t.get("landuse") in {"forest", "orchard", "vineyard"}
            or t.get("natural") == "wood"
        ):
            kind = "green"
        if kind and (kind != "green" or (way.is_ring and way.length > 600)):
            context.append([kind, line(way, 8)])
        if not allowed(t):
            continue
        direction = t.get("oneway:foot", "no")
        forward = direction != "-1" and t.get("foot:forward") != "no"
        reverse = (
            direction not in {"yes", "1", "true"} and t.get("foot:backward") != "no"
        )
        living = h in {"residential", "living_street", "pedestrian", "unclassified"}
        for (u, x, y), (v, xx, yy) in itertools.pairwise(pts):
            if u == v or u in blocked or v in blocked or not (forward or reverse):
                continue
            if not (
                geo.intersects_xy(region, x, y) and geo.intersects_xy(region, xx, yy)
            ):
                continue
            nodes[u] = (x, y)
            nodes[v] = (xx, yy)
            a, b = sorted((u, v))
            mode = (
                (int(forward) + int(reverse) * 2)
                if u == a
                else (int(reverse) + int(forward) * 2)
            )
            old = links.get((a, b), (0, False))
            links[(a, b)] = (old[0] | mode, living or old[1])
    ids = {v: i for i, v in enumerate(nodes)}
    xy = list(nodes.values())
    edges = []
    for (a, b), (mode, living) in links.items():
        d = math.dist(nodes[a], nodes[b])
        edges.append((ids[a], ids[b], max(1, round(d * 10)), mode, living))
    return xy, edges, context, marked


def weights(sections, xy, edges):
    # Campioni lungo le strade prima di associarli alle sezioni.
    samples = []
    support = []
    for a, b, dm, mode, living in edges:
        if not living or mode != 3:
            continue
        x, y = xy[a]
        u, v = xy[b]
        steps = math.ceil(dm / 200)
        for j in range(steps):
            f = (j + 0.5) / steps
            samples.append((x + (u - x) * f, y + (v - y) * f))
            support.append((a, b, dm / 10 * f, dm / 10 * (1 - f), dm / 10 / steps))
    tree = geo.STRtree([p for _, _, p in sections])
    by_section = collections.defaultdict(list)
    for i, section in zip(*tree.query(geo.points(samples), predicate="within")):
        by_section[section].append(support[i])
    output = []
    assigned = 0
    for i, (code, pop, p) in enumerate(sections):
        mass = collections.defaultdict(float)
        if pop:
            for a, b, d, e, w in by_section[i]:
                mass[a, b, round(d), round(e)] += w
        total = sum(mass.values())
        if total:
            assigned += pop
        # Metri di strada per campione. Nessun dato anagrafico individuale.
        output.append(
            [
                code,
                pop,
                line(p.exterior, 5),
                [v for k, w in mass.items() for v in (*k, round(w * 100))],
            ]
        )
    print("Sezioni ripartite", sum(bool(s[-1]) for s in output), "residenti", assigned)
    return output


def save(name, data):
    raw = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()
    (OUT / name).write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))


def locate(ref, quality, check, marks, areas):
    if ref == "INAIL":
        return metric(16.235129, 38.875816)
    shape, tags, nodes = marks[ref]

    def junction(other):
        # Un ponte sopra un'altra strada non è un incrocio.
        shared = nodes.keys() & marks[other][2].keys()
        if len(shared) != 1:
            raise ValueError(f"Incrocio non univoco fra {ref} e {other}")
        return geo.Point(nodes[next(iter(shared))])

    if (quality == "fermata" or "near" in check) and tags.get("highway") != "bus_stop":
        raise ValueError(f"Fermata OSM da ricontrollare: {ref}")
    if "near" in check:
        distance = shape.distance(marks[check["near"]][0])
        if distance > 20 or tags.get("name") or tags.get("bus") != "yes":
            raise ValueError(f"Ricontrollare la palina senza nome {ref}")
        check["offset"] = round(distance)
    if "cross" in check:
        p = junction(check["cross"])
    elif "between" in check:
        a, b = [shape.project(junction(v)) for v in check["between"]]
        p = shape.interpolate((a + b) / 2)
    elif check.get("project") or "target" in check:
        target = (
            geo.union_all(areas[check["area"]]).centroid
            if "area" in check
            else geo.Point(metric(*check["target"]))
        )
        p = shape.interpolate(shape.project(target))
        if target.is_empty or not p.distance(target) <= 150:
            raise ValueError(f"Riferimento lontano dal centro della località: {ref}")
        check["offset"] = round(p.distance(target))
    else:
        p = (
            shape
            if shape.geom_type == "Point"
            else shape.interpolate(0.5, normalized=True)
        )
        if "area" in check and not geo.union_all(areas[check["area"]]).covers(p):
            raise ValueError(f"Riferimento esterno alla località ISTAT: {ref}")
    return tuple(p.coords[0])


def stops(xy, edges, marks, source, checks, areas):
    tree = cKDTree(xy)
    result = {}
    for key, (name, ref, quality) in source.items():
        node = gap = None
        check = checks.get(key, {})
        if (ref is None) != (quality == "assente"):
            raise ValueError(f"Qualità incoerente per {key}")
        if ref:
            coords = locate(ref, quality, check, marks, areas)
            gap, i = tree.query(coords)
            gap = math.ceil(gap * 10) / 10
            node = len(xy)
            xy.append(coords)
            if gap <= 100:
                edges.append(
                    (
                        int(i),
                        node,
                        max(1, round(math.dist(coords, xy[i]) * 10)),
                        3,
                        False,
                    )
                )
        result[key] = {
            "name": name,
            "ref": ref,
            "quality": quality,
            "node": node,
            "gap": gap,
            **({"check": check} if check else {}),
        }
    return result


def main(folder):
    areas = collections.defaultdict(list)
    sections = census(folder / "SHP/R18_21_WGS84.shp", areas)
    source = json.loads((HERE / "fermate.json").read_text())
    checks = json.loads((HERE / "riscontri.json").read_text())
    if checks.keys() != {k for k, v in source.items() if v[2] != "fermata"}:
        raise ValueError("Ogni luogo sospeso o indicativo deve avere un riscontro")
    wanted = {v[1] for v in source.values()}
    for check in checks.values():
        wanted.update(
            [check.get("near"), check.get("cross"), *check.get("between", [])]
        )
    boundary = geo.union_all([p for _, _, p in sections])
    xy, edges, context, marks = graph(folder / "local.osm.pbf", boundary, wanted)
    walking = len(xy)
    locations = stops(xy, edges, marks, source, checks, areas)
    print("Grafo", walking, len(edges))
    OUT.mkdir(exist_ok=True, parents=True)
    save(
        "rete.json.gz",
        {
            "walking": walking,
            "stops": locations,
            "points": [n for p in xy for n in point(*p)],
            "edges": [n for e in edges for n in e[:4]],
            "context": context,
            "border": [line(poly.exterior, 5) for poly in geo.get_parts(boundary)],
        },
    )
    save("sezioni.json.gz", weights(sections, xy, edges))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
