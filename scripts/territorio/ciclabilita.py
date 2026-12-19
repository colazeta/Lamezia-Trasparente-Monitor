"""Offline materialisation for Lamezia ciclabile. See docs/geo/ciclabilita.md."""

import argparse
import itertools
import json
import math
from collections import defaultdict
from pathlib import Path

import networkx as nx
import numpy as np
import osmium
import rasterio
import shapely as sh
from pyproj import Transformer
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates
from scipy.spatial import cKDTree
from shapely.ops import substring

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "artifacts/lamezia-trasparente/public/ciclabilita"
SECTIONS = ROOT / "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson"
PROJECT = Transformer.from_crs(4326, 32633, always_xy=True).transform
WGS = Transformer.from_crs(32633, 4326, always_xy=True).transform
TO_TILE = Transformer.from_crs(32633, 32632, always_xy=True).transform
CATEGORIES = ("station", "school", "hospital", "townhall", "sport")
STATIONS = {1769045133, 4341308140, 6919171916}
ROADS = {
    "AA00201": ("A2", 318, 327),
    "SS28001": ("SS 280", 0, 6),
    "SS01801": ("SS 18", 372, 384),
}
STREETS = {
    "living_street",
    "residential",
    "tertiary",
    "tertiary_link",
    "unclassified",
    "secondary",
    "secondary_link",
    "cycleway",
}
RADIUS = 50
SNAP = 300


def transform(project, geometry):
    return sh.transform(geometry, project, interleaved=False)


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write(name, data):
    (PUBLIC / name).write_text(
        json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
        + "\n",
        encoding="utf-8",
    )


def latlng(point):
    lon, lat = WGS(*point)
    return [round(lat, 5), round(lon, 5)]


def line_coords(line):
    return [latlng(p) for p in line.coords]


class Terrain:
    def __init__(self, path):
        with rasterio.open(path) as src:
            assert src.crs.to_epsg() == 32632 and src.res == (10, 10)
            self.bounds = src.bounds
            self.raw = src.read(1, masked=True).astype("float32").filled(np.nan)
        self.smooth = gaussian_filter(self.raw, 1.5)

    def sample(self, xy, smooth=False):
        x, y = TO_TILE(*np.asarray(xy).T)
        rows = (self.bounds.top - y) / 10 - 0.5
        cols = (x - self.bounds.left) / 10 - 0.5
        values = map_coordinates(
            self.smooth if smooth else self.raw, [rows, cols], order=1, cval=np.nan
        )
        if not np.isfinite(values).all():
            raise ValueError("Quota fuori dal DEM")
        return values

    def profile(self, line):
        length = line.length
        s = np.linspace(0, length, math.ceil(length / 10) + 1)
        h = gaussian_filter1d(
            self.sample(sh.get_coordinates(sh.line_interpolate_point(line, s))),
            1.25,
            mode="nearest",
        )
        win = min(100, length)
        left = np.clip((s[:-1] + s[1:]) / 2 - win / 2, 0, length - win)
        grade = (np.interp(left + win, s, h) - np.interp(left, s, h)) * 100 / win
        return s, h, grade


def aci(folder):
    # Fixed km whitelist from the accident map. Never read or export individual events.
    out = []
    for code, (road, first, end) in ROADS.items():
        by_km = {
            r["daKm"]: r
            for r in read(folder / (code + ".json"))
            if r.get("daKm") is not None
        }
        for km in range(first, end):
            r = by_km[km]
            assert (
                r["aKm"] == km + 1
                and r["codiceStrada"] == code
                and str(r["edizione"]) == "2025"
            )
            geom = transform(
                PROJECT, sh.geometry.shape(r["features_geojson"]["geometry"])
            )
            counts = []
            for year, key in enumerate(
                ["annoPrecedente2", "annoPrecedente1", "annoCorrente"], 2023
            ):
                assert int(r[key]["annoRiferimento"]) == year
                raw = r[key]["totali"]
                counts.append(
                    [
                        raw["incidenti"]["totale"],
                        raw["incidenti"]["mortali"],
                        raw["morti"],
                        raw["feriti"],
                    ]
                )
            out.append(
                (
                    geom,
                    {
                        "code": code,
                        "road": road,
                        "km": km,
                        "counts": counts,
                        "lines": [
                            line_coords(l.simplify(3)) for l in sh.get_parts(geom)
                        ],
                    },
                )
            )
    return out


def analyse_routes(terrain, segments):
    out = {}
    for feat in read(PUBLIC / "rete.geojson")["features"]:
        line = transform(PROJECT, sh.geometry.shape(feat["geometry"]))
        if line.geom_type != "LineString":
            continue
        row = {
            "near": [
                i
                for i, (road, _) in enumerate(segments)
                if line.distance(road) <= RADIUS
            ]
        }
        if not feat["properties"]["conteggio_piste"]:
            _s, h, g = terrain.profile(line)
            row["profile"] = [
                [round(float(x), 1), round(float(y), 1)]
                for x, y in zip(h, np.append(g, g[-1]))
            ]
        out[feat["id"]] = row
    return out


def kind(i, t):
    if i in STATIONS and t.get("railway") in {"station", "halt"}:
        return "station"
    if i == 263837093:
        return "townhall"
    if i == 263834374:
        return "hospital"
    if t.get("amenity") == "school":
        return "school"
    if t.get("leisure") in {"sports_centre", "sports_hall", "stadium"}:
        return "sport"


def allowed(tags):
    h = tags.get("highway")
    if (
        tags.get("motorroad") == "yes"
        or tags.get("area") == "yes"
        or tags.get("access") in {"no", "private", "military"}
        or tags.get("bicycle") in {"no", "private", "dismount", "use_sidepath"}
    ):
        return False
    if h in {"path", "footway", "pedestrian"}:
        return tags.get("bicycle") in {"yes", "designated", "permissive"}
    if h == "service":
        return tags.get("service") not in {
            "driveway",
            "parking_aisle",
            "drive-through",
            "emergency_access",
        }
    return h in STREETS


def directions(t):
    default = "yes" if t.get("junction") == "roundabout" else "no"
    value = t.get("oneway:bicycle", t.get("oneway", default))
    return value != "-1", value not in {"yes", "true", "1"}


class Extract(osmium.SimpleHandler):
    """Keep local routable ways, named destinations and the municipal boundary."""

    def __init__(self):
        super().__init__()
        self.ways = {}
        self.pois = []
        self.outer = []
        self.blocked = set()

    def node(self, n):
        t = n.tags
        if (
            t.get("barrier") in {"wall", "fence", "stile", "turnstile", "block"}
            or t.get("bicycle") == "no"
            or t.get("access") in {"private", "no"}
        ):
            self.blocked.add(n.id)
        if n.id in STATIONS:
            self.pois.append(
                (n.id, dict(t), sh.Point(PROJECT(n.location.lon, n.location.lat)))
            )

    def way(self, w):
        if len(w.nodes) < 2:
            return
        p = w.nodes[0].location
        if not (p.valid() and 16.115 < p.lon < 16.477 and 38.785 < p.lat < 39.125):
            return
        t = dict(w.tags)
        coords = [PROJECT(n.lon, n.lat) for n in w.nodes]
        g = sh.LineString(coords)
        self.ways[w.id] = (t, g, [n.ref for n in w.nodes])
        if kind(w.id, t) and t.get("name"):
            self.pois.append(
                (
                    w.id,
                    t,
                    sh.Polygon(g).representative_point() if g.is_ring else g.centroid,
                )
            )

    def relation(self, r):
        if r.id == 39729:
            self.outer = [
                m.ref for m in r.members if m.type == "w" and m.role in {"", "outer"}
            ]


def load_osm(path):
    h = Extract()
    filters = [
        osmium.filter.KeyFilter(
            "highway",
            "barrier",
            "bicycle",
            "access",
            "amenity",
            "railway",
            "leisure",
            "boundary",
            "name",
            "waterway",
            "natural",
            "landuse",
        )
    ]
    h.apply_file(str(path), locations=True, idx="sparse_mem_array", filters=filters)
    line = sh.line_merge(sh.MultiLineString([h.ways[i][1] for i in h.outer]))
    assert line.is_ring
    area = sh.Polygon(line)
    assert area.is_valid and 150e6 < area.area < 180e6
    sh.prepare(area)
    return h, area


def network(osm, area, terrain):
    # Add intermediate vertices, unique to each edge. Crossing geometry alone cannot create a junction.
    graph = nx.DiGraph()
    xy = {}
    virtual = 0
    axes = defaultdict(list)
    for t, line, ids in osm.ways.values():
        h = t.get("highway")
        if not h or not area.intersects(line):
            continue
        if (
            (h in STREETS or h in {"primary", "primary_link"})
            and (t.get("name") or h == "cycleway")
            and allowed({**t, "highway": "residential"})
        ):
            axes[t.get("name", "Pista senza nome")].extend(
                g
                for g in sh.get_parts(line.intersection(area))
                if g.geom_type == "LineString"
            )
        if not allowed(t):
            continue
        forward, back = directions(t)
        coords = list(line.coords)
        for i, (a, b) in enumerate(itertools.pairwise(ids)):
            if a == b or a in osm.blocked or b in osm.blocked:
                continue
            u, v = coords[i : i + 2]
            length = math.dist(u, v)
            if not length or not area.covers(sh.LineString([u, v])):
                continue
            steps = math.ceil(length / 35)
            xy[a], xy[b] = u, v
            prev = a
            for j in range(1, steps + 1):
                node = b
                if j < steps:
                    virtual -= 1
                    node = virtual
                    xy[node] = tuple(x + (y - x) * j / steps for x, y in zip(u, v))
                if forward:
                    graph.add_edge(prev, node, metres=length / steps)
                if back:
                    graph.add_edge(node, prev, metres=length / steps)
                prev = node
    graph = graph.subgraph(max(nx.weakly_connected_components(graph), key=len)).copy()
    ids = sorted(graph)
    points = [xy[i] for i in ids]
    heights = dict(zip(ids, terrain.sample(points, True).astype(float)))
    for a, b, attrs in graph.edges(data=True):
        attrs["seconds"] = (
            attrs["metres"] * 3.6 / 15 + max(0, heights[b] - heights[a]) * 2.4
        )
    return graph, ids, cKDTree(points), axes


def access(osm, area, terrain):
    graph, ids, tree, axes = network(osm, area, terrain)

    def snap(p):
        d, index = tree.query(p.coords[0])
        return d, ids[index]

    stops = []
    for i, t, point in osm.pois:
        if not area.covers(point):
            continue
        d, node = snap(point)
        if d > SNAP:
            continue
        key = kind(i, t)
        label = str(i) + key
        # Multiple candidate approaches avoid forcing a single one-way access road
        # inside a campus. Beyond 100 m use the nearest vertex only.
        links = tree.query_ball_point(point.coords[0], 100)
        if not links:
            graph.add_edge(node, label, seconds=d * 3.6 / 4)
        for link in links:
            walk = math.dist(point.coords[0], tree.data[link])
            graph.add_edge(ids[link], label, seconds=walk * 3.6 / 4)
        stops.append(
            {
                "id": label,
                "name": t["name"],
                "point": latlng(point.coords[0]),
                "kind": key,
            }
        )
    costs = {}
    for key in CATEGORIES:
        targets = [s["id"] for s in stops if s["kind"] == key]
        assert targets
        costs[key] = nx.multi_source_dijkstra_path_length(
            graph.reverse(copy=False), targets, weight="seconds"
        )
    sections = []
    for f in read(SECTIONS)["features"]:
        p = f["properties"]
        population = (p.get("indicators_istat_2023") or {}).get("p1")
        g = transform(PROJECT, sh.geometry.shape(f["geometry"]))
        start = g.representative_point()
        d, node = snap(start)
        times = {
            k: math.ceil(c[node] + d * 3.6 / 4) if d <= SNAP and node in c else None
            for k, c in costs.items()
        }
        polygons = [
            [line_coords(r) for r in [poly.exterior, *poly.interiors]]
            for poly in sh.get_parts(g.simplify(8))
        ]
        sections.append(
            {
                "id": p["sezione_censimento_id"],
                "population": population,
                "point": latlng(start.coords[0]),
                "polygons": polygons,
                "times": times,
            }
        )
    print("Grafo", len(ids), "nodi,", graph.number_of_edges(), "archi")
    return {"stops": stops, "sections": sections}, axes


def gradients(terrain, axes):
    data = []
    for name, paths in sorted(axes.items()):
        for line in sh.get_parts(sh.line_merge(sh.MultiLineString(paths))):
            if line.length < 100:
                continue
            s, _, g = terrain.profile(line)
            ticks = (
                np.linspace(0, len(s) - 1, round(line.length / 50) + 1)
                .round()
                .astype(int)
            )
            parts = []
            for a, b in itertools.pairwise(ticks):
                grade = round(float(np.median(abs(g[a:b]))), 1)
                seg = substring(line, s[a], min(s[b], line.length)).simplify(1.3)
                parts.append([grade, line_coords(seg)])
            data.append([name, parts])
    return data


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("pbf", type=Path)
    parser.add_argument("tile", type=Path)
    parser.add_argument("aci", type=Path)
    args = parser.parse_args()
    terrain = Terrain(args.tile)
    segments = aci(args.aci)
    routes = analyse_routes(terrain, segments)
    write(
        "confronto.json",
        {"radius": RADIUS, "segments": [s for _, s in segments], "routes": routes},
    )
    osm, area = load_osm(args.pbf)
    output, axes = access(osm, area, terrain)
    write("accesso.json", output)
    write("pendenze.json", gradients(terrain, axes))
