"""Verifiche senza rete e verifica dell'intera elaborazione su disco."""
import csv
import json
import unittest
from collections import defaultdict
from pathlib import Path
import shapely as sh
from geografie import clean, digest, matches, metric, shape, small, source, unambiguous


class TestGeo(unittest.TestCase):
    def test_external_ring(self):
        a, b = sh.box(16.1, 38.8, 16.2, 38.9), sh.box(16.3, 38.9, 16.4, 39)
        malformed = sh.Polygon(a.exterior, [b.exterior])
        self.assertTrue(clean(malformed).equals(a.union(b)))

    def test_no_double_count(self):
        regions = {"A": sh.box(0, 0, 20, 10), "B": sh.box(10, 0, 30, 10)}
        simple = unambiguous(regions)
        data = {"1": ({}, {"A": 200, "B": 200}, simple), "2": ({}, {"C": 300}, {"C": sh.box(0, 0, 30, 10)})}
        links = matches(("1", "2"), data)
        self.assertEqual(len(links), 2)
        self.assertAlmostEqual(sum(x[6] for x in links), 2 / 3)
        self.assertEqual([x[5] for x in links], [0.5, 0.5])

    def test_small(self):
        geom = sh.box(16.2, 38.8, 16.3, 38.9)
        result, err = small(metric(geom))
        self.assertTrue(result.is_valid)
        self.assertLess(err, .02)

    def test_wrong_semester(self):
        row = {"properties": {"descZona": "LAMEZIA TERME Zona: B5 Semestre: 2025/1", "codCom": "M208", "zona": "B5"}}
        payload = json.dumps({"cod": 0, "dat": {"type": "FeatureCollection", "features": [row]}})
        with self.assertRaises(ValueError):
            source(payload, "20261")


def check(out, quotes=None):
    idx = json.loads((out / "index.json").read_bytes())
    audit = json.loads((out / "audit.json").read_bytes())
    assert len(idx) == len(audit["periods"])
    keys, allowed = set(), set()
    for item in audit["periods"]:
        s = item["period"]
        for layer, path in (("full", out), ("web", out / "web")):
            payload = (path / f"{idx[s]}.geojson").read_bytes()
            assert digest(payload) == item[layer + "_sha256"]
            features = json.loads(payload)["features"]
            assert len(features) == item["n"] - (len(item["blocked"]) if layer == "web" else 0)
            for f in features:
                props = f["properties"]
                geom = shape(f["geometry"])
                k = s, props["zona"]
                assert k[0] == props["semestre"] and geom.is_valid and not geom.is_empty
                if layer == "full":
                    assert k not in keys
                    keys.add(k)
                else:
                    assert k in keys and k not in allowed and not props["critica"]
                    allowed.add(k)
                    assert abs(metric(geom).area / props["area_m2"] - 1) <= 0.02001
    totals = defaultdict(float)
    with (out / "crosswalk.csv").open(encoding="utf-8") as f:
        for row in csv.DictReader(f):
            a, b = row["period_from"], row["period_to"]
            u, v = row["zone_from"], row["zone_to"]
            assert (a, u) in allowed and (b, v) in allowed and a < b
            assert 0 < float(row["iou"]) <= 1
            totals[a, b, "from", u] += float(row["share_from"])
            totals[a, b, "to", v] += float(row["share_to"])
    assert totals and max(totals.values()) <= 1.000001
    if quotes is not None:
        with quotes.open(encoding="utf-8") as f:
            q = {(row["period"], row["zone"]) for row in csv.DictReader(f)
                 if row["cadastre"] == "M208" and row["period"] in idx}
        assert not q - keys, sorted(q - keys)
        print(f"{len(q)} coppie semestre-zona con quotazioni, {len(keys-q)} senza")
    print(f"{len(idx)} semestri, {len(keys)} geometrie, {len(allowed)} geometrie web, raccordi verificati")


if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and not sys.argv[1].startswith("-"):
        check(*(Path(x) for x in sys.argv[1:]))
    else:
        unittest.main()
