"""Rebuild the public aggregates and OSM overlays from local source files.

Run with Python 3.11+ and openpyxl, osmium, pyproj and shapely 2.x.
Inputs, source editions and review rules in docs/geo/sicurezza-stradale.md.
"""

import argparse
import json
from collections import Counter, defaultdict
from pathlib import Path

import openpyxl
import osmium
from pyproj import Transformer
from shapely.geometry import LineString, Point, shape
from shapely.ops import linemerge, nearest_points, transform, unary_union

OUTPUT = (
    Path(__file__).resolve().parents[2]
    / "artifacts/lamezia-trasparente/src/components/atlas/roads"
)
YEARS = [2023, 2024, 2025]
SHEETS = [
    "https://www.istat.it/wp-content/uploads/2024/11/18-CALABRIA-TAVOLE.xlsx",
    "https://www.istat.it/wp-content/uploads/2025/12/18-calabria-tavole-2024.xlsx",
    "https://www.istat.it/storage/incidenti-stradali/18-calabria-tavole-2025.xlsx",
]
ROADS = {"AA00201": "A2", "SS01801": "SS 18", "SS28001": "SS 280"}
xy = Transformer.from_crs(4326, 32633, always_xy=True).transform
ll = Transformer.from_crs(32633, 4326, always_xy=True).transform


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write(name, records):
    rows = (
        json.dumps(row, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        for row in records
    )
    (OUTPUT / name).write_text("[\n" + ",\n".join(rows) + "\n]\n", encoding="utf-8")


def check(ok, message):
    if not ok:
        raise ValueError(message)


def istat(src):
    for year, url in zip(YEARS, SHEETS, strict=True):
        book = openpyxl.load_workbook(
            src / f"{year}.xlsx", read_only=True, data_only=True
        )

        def table(number, n, book=book):
            (row,) = [
                r for r in book[f"Tavola {number}"].values if "Lamezia Terme" in r
            ]
            start = row.index("Lamezia Terme") + 1
            return row[start : start + n]

        total, by_area = table(17, 3), table(18, 6)
        check(all(by_area[i] + by_area[i + 3] == total[i] for i in range(3)), year)
        yield {
            "year": year,
            "url": url,
            "count": total[0],
            "deaths": total[1],
            "injured": total[2],
            "urban": by_area[0],
            "urbanDeaths": by_area[1],
            "urbanInjured": by_area[2],
        }
        book.close()


def coords(x, y):
    lon, lat = ll(x, y)
    return [round(lat, 5), round(lon, 5)]


def parts(geom):
    if geom.is_empty:
        return
    if geom.geom_type == "LineString":
        yield geom
    elif hasattr(geom, "geoms"):
        for child in geom.geoms:
            yield from parts(child)


def lines(geom):
    result = []
    for line in parts(linemerge(list(parts(geom)))):
        pts = [coords(*p) for p in line.simplify(3).coords]
        if len({tuple(p) for p in pts}) > 1:
            result.append(pts)
    return result


class Streets(osmium.SimpleHandler):
    def __init__(self, city, names):
        super().__init__()
        self.city, self.names = city, names
        self.ways = defaultdict(list)

    def way(self, way):
        road = way.tags.get("highway")
        name, ref = way.tags.get("name", ""), way.tags.get("ref", "")
        if not road or len(way.nodes) < 2:
            return
        keys = [name] if name in self.names else []
        if road in ("motorway", "trunk", "primary"):
            if ref in ("A2", "SS18", "SS280"):
                keys.append(ref)
            elif not ref and "280" in name:
                keys.append("SS280")
            elif not ref and not name and road == "primary":
                keys.append("unnamed")
        if not keys:
            return
        geom = LineString([xy(n.lon, n.lat) for n in way.nodes]).intersection(self.city)
        if geom.length:
            for k in keys:
                self.ways[k].append(geom)


def street_maps(src, city, places):
    osm = Streets(city, {s for p in places for s in p.split(" × ")})
    osm.apply_file(str(src / "079160.osm.pbf"), locations=True)
    ways = {key: unary_union(items) for key, items in osm.ways.items()}
    result = []
    for place in sorted(places):
        names = place.split(" × ")
        if any(n not in ways for n in names):
            continue
        if len(names) == 1:
            result.append({"place": place, "point": [], "lines": lines(ways[place])})
        else:
            cross = ways[names[0]].intersection(ways[names[1]])
            if cross.is_empty and place == "Via Armando Scarpino × Via Ugo La Malfa":
                # Named ways stop on either side of the junction.
                a, b = nearest_points(ways[names[0]], ways[names[1]])
                if a.distance(b) < 6:
                    cross = LineString([a, b]).centroid
            if cross.is_empty or cross.geom_type not in ("Point", "MultiPoint"):
                continue
            if cross.envelope.length > 40:
                continue  # multiple junctions with similar street names
            result.append(
                {
                    "place": place,
                    "point": coords(*cross.centroid.coords[0]),
                    "lines": [],
                }
            )
    return ways, result


def segment_map(ways, road, km, segment):
    # Reuse OSM ways only. LIS provides a local spatial control, never a public trace.
    base = ways[road.replace(" ", "")]
    if road == "SS 18" and km in (378, 379):
        # Break in the OSM ref tag at the junction. Include its unnamed primary road.
        base = unary_union([base, ways["unnamed"]])
    display = base.intersection(segment.buffer(35, cap_style=2))
    if (
        any(
            display.distance(segment.interpolate(i / 50, normalized=True)) > 35
            for i in range(51)
        )
        or display.is_empty
    ):
        print("No reliable match", road, km)
        return None
    return {"place": f"{road} · km {km}–{km + 1}", "point": [], "lines": lines(display)}


def counts(entry):
    stats = entry["totali"]
    c = stats["incidenti"]
    row = {
        "year": int(entry["annoRiferimento"]),
        "count": c["totale"],
        "fatal": c["mortali"],
        "deaths": stats["morti"],
        "injured": stats["feriti"],
    }
    check(
        0 <= row["fatal"] <= row["count"]
        and row["fatal"] <= row["deaths"]
        and row["injured"] >= row["count"] - row["fatal"],
        row,
    )
    return row


class Background(osmium.SimpleHandler):
    """Simplified context in Web Mercator. One SVG unit is five projected metres."""

    def __init__(self):
        super().__init__()
        self.layers = defaultdict(list)
        self.coast = []
        self.project = Transformer.from_crs(4326, 3857, always_xy=True).transform
        self.cx, self.cy = self.project(16.29, 38.93)

    def convert(self, lon, lat):
        x, y = self.project(lon, lat)
        return (round((x - self.cx) / 5), round((self.cy - y) / 5))

    def way(self, way):
        t = way.tags
        if len(way.nodes) < 2 or t.get("building"):
            return
        road, use, natural = t.get("highway"), t.get("landuse"), t.get("natural")
        if natural == "coastline":
            self.coast.append([self.convert(n.lon, n.lat) for n in way.nodes])
            return
        if road in ("primary", "secondary", "trunk", "motorway", "tertiary"):
            key = "main"
        elif road in (
            "residential",
            "living_street",
            "unclassified",
            "primary_link",
            "motorway_link",
            "trunk_link",
        ):
            key = "streets"
        elif t.get("railway") == "rail" and not t.get("service"):
            key = "rail"
        elif t.get("waterway") in ("river", "canal", "stream"):
            key = "water"
        elif t.get("aeroway") == "runway":
            key = "runway"
        elif use in ("forest", "meadow", "grass") or natural in ("wood", "scrub"):
            key = "green"
        elif use in ("residential", "industrial", "commercial", "retail"):
            key = "urban"
        else:
            return
        line = LineString([self.convert(n.lon, n.lat) for n in way.nodes])
        if key in ("green", "urban") and (not line.is_ring or line.length < 150):
            return
        if key == "streets" and line.length < 11:
            return
        reduced = line.simplify(1 if key == "main" else 3)
        if reduced.length > 0:
            self.layers[key].append(list(reduced.coords))

    def save(self, src):
        self.apply_file(str(src / "079160.osm.pbf"), locations=True)
        shoreline = linemerge(self.coast).simplify(3)
        coast = list(shoreline.coords)
        self.layers["sea"].append(coast + [(-5000, coast[-1][1]), (-5000, coast[0][1])])
        inverse = Transformer.from_crs(3857, 4326, always_xy=True).transform
        bounds = [inverse(self.cx + v, self.cy + v)[::-1] for v in (-25000, 25000)]
        data = {"bounds": bounds}
        for key in [
            "sea",
            "green",
            "urban",
            "water",
            "rail",
            "runway",
            "streets",
            "main",
        ]:
            data[key] = "".join(
                "M" + " ".join(f"{int(x)},{int(y)}" for x, y in line)
                for line in self.layers[key]
            )
        (OUTPUT / "context.json").write_text(
            json.dumps(data, indent=2) + "\n", encoding="utf-8"
        )


def compile_data(src):
    Background().save(src)
    (border,) = [
        f
        for f in read(src / "comuni.json")["features"]
        if f["properties"]["com_istat_code"] == "079160"
    ]
    city = transform(xy, shape(border["geometry"]))
    places = {e["place"] for e in read(OUTPUT / "reports.json")}
    ways, maps = street_maps(src, city, places)
    town = list(istat(src))
    segments, times, reconciliation = [], [], []
    seen = set()
    for code, road in ROADS.items():
        editions = {y: read(src / f"{y}-{code}.json") for y in YEARS}
        annual = {
            y: {s["daKm"]: counts(s["annoCorrente"]) for s in rows}
            for y, rows in editions.items()
        }
        for s in sorted(editions[YEARS[-1]], key=lambda a: a["daKm"]):
            if not s.get("features_geojson"):
                continue
            geom = transform(xy, shape(s["features_geojson"]["geometry"]))
            if geom.is_empty or not city.covers(geom):
                continue
            km = s["daKm"]
            check(s["codiceStrada"] == code and s["aKm"] == km + 1, (code, km))
            series = [
                counts(s[t])
                for t in ("annoPrecedente2", "annoPrecedente1", "annoCorrente")
            ]
            check(series == [annual[y][km] for y in YEARS], (code, km, series))
            segments.append({"road": road, "km": km, "code": code, "series": series})
            overlay = segment_map(ways, road, km, geom)
            if overlay:
                maps.append(overlay)
        for year in YEARS[1:]:
            (city_row,) = [
                r
                for r in read(src / f"{year}-{code}-town.json")
                if r["codiceComune"] == "079160"
            ]
            expected = counts(city_row["annoCorrente"])["count"]
            bands, far = defaultdict(Counter), 0
            for s in editions[year]:
                for item in s["annoCorrente"].get("incidentiPerTratta", []):
                    if (
                        item["codiceComune"] != "160"
                        or item["codiceProvincia"] != "079"
                    ):
                        continue
                    key = (year, item["nRec"])
                    check(key not in seen and int(item["edizione"]) == year, key)
                    seen.add(key)
                    lon, lat = [
                        float(str(v).replace(",", "."))
                        for v in item["features_geojson"]["geometry"]["coordinates"]
                    ]
                    pt = Point(xy(lon, lat))
                    check(city.covers(pt), key)
                    geom = transform(xy, shape(s["features_geojson"]["geometry"]))
                    far += int(pt.distance(geom) > 100)
                    bands[item["fasciaOraria"]].update(
                        count=1,
                        fatal=int(item["morti"] > 0),
                        deaths=item["morti"],
                        injured=item["feriti"],
                    )
            for band, values in sorted(bands.items()):
                times.append(dict(year=year, road=road, band=band, **values))
            reconciliation.append(
                {
                    "year": year,
                    "road": road,
                    "expected": expected,
                    "available": sum(b["count"] for b in bands.values()),
                    "far": far,
                }
            )
    check(
        len(segments) == 27 and len(seen) == 49,
        "Review changes in coverage before releasing",
    )
    write("streets.json", maps)
    write("segments.json", segments)
    write("municipality.json", town)
    write("hours.json", times)
    write("coverage.json", reconciliation)
    print(
        "Locations",
        len(places),
        "on map",
        sum(m["place"] in places for m in maps),
        "kilometres",
        len(segments),
        "links to OSM",
        sum(" · km " in m["place"] for m in maps),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inputs", type=Path)
    compile_data(parser.parse_args().inputs)
