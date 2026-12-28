import io
import json
import unittest
from datetime import datetime, timedelta
from unittest.mock import patch
from PIL import Image, ImageDraw

import meteosat
import monitor
from observations import viirs, stamp, inside

T = datetime.fromisoformat("2026-06-28T12:20:00Z")


class TestEnvironment(unittest.TestCase):
    def test_sites_and_viirs(self):
        self.assertTrue(inside(16.246, 38.87))
        self.assertFalse(inside(16.199, 38.87))
        csv = "longitude,latitude,acq_date,acq_time,satellite,confidence,frp,scan,track,type\n"
        for x, q, kind in [(16.24, "n", 0), (16.24, "l", 0), (16.24, "n", 2), (16.199, "h", 0)]:
            csv += f"{x},38.87,2025-03-30,0004,N20,{q},1.7,0.3,0.4,{kind}\n"
        points, counts = viirs(csv.encode(), "N20", year=2025)
        self.assertEqual([p["t"] for p in points], ["2025-03-30T00:04:00Z"])
        self.assertEqual(points[0]["size"], 250)
        self.assertEqual(counts, {"rows":4, "low":1, "other":1, "outside":1, "accepted":1})
        with self.assertRaises(ValueError):
            viirs(b"<html>error</html>", "N20")
        with self.assertRaises(ValueError):
            viirs(csv.encode(), "N20", now=T)

    def test_symbol_is_only_a_candidate(self):
        png = Image.new("RGBA", (1150,1150))
        def find():
            buf = io.BytesIO()
            png.save(buf, format="PNG")
            return meteosat.symbols(buf.getvalue())
        self.assertEqual(find(), [])
        draw = ImageDraw.Draw(png)
        draw.text((400,100), "42.27", fill="black")
        with self.assertRaises(ValueError):
            find()
        draw.ellipse((258,887,267,896), fill=(1,213,255,253))
        draw.ellipse((240,954,249,963), fill=(1,156,255,253))
        self.assertEqual(set(find()), {(263,892), (245,959)})

    def test_offset_and_confidence(self):
        raw = [{"name":k,"units":u,"data":{stamp(T):v},"point":{"coords":"16.2426,38.8716"}}
               for k,u,v in [("frp","MW",42.27), ("fire_confidence","%",85.3),
                              ("obs_time","minutes since 2026-06-28 12:20:00 UTC",8.43333),
                              ("pixel_size","km2",1.496)]]
        point = meteosat.measurement(json.dumps(raw), T, (263,892))
        self.assertEqual(point["t"], "2026-06-28T12:28:26Z")
        raw[0]["data"][stamp(T)] = "nodata"
        with self.assertRaises(ValueError):
            meteosat.measurement(json.dumps(raw), T, (263,892))

    @patch("monitor.wind", return_value={"t":stamp(T),"deg":270,"km":24})
    @patch("meteosat.latest", return_value=T)
    def test_gap_retry_idempotence_and_preservation(self, latest, wind):
        point = {"t":stamp(T),"s":"FCI","x":16.25,"y":38.87,"mw":5,"q":83,"size":880}
        prior = dict(schema=1, checked=stamp(T), cycle=stamp(T-2*monitor.STEP), problems=[],
                     missing=[], gaps=[], points=[], N20=stamp(T), N21=stamp(T), airChecked=stamp(T))
        with patch("meteosat.scan", side_effect=[TimeoutError(), [point]]):
            updated = monitor.poll(prior, T)
        self.assertEqual(updated["missing"], ["2026-06-28T12:10:00Z"])
        with patch("meteosat.scan",return_value=[point]):
            clean = monitor.poll(updated, T)
            self.assertEqual(clean["points"], [point])
            self.assertEqual(clean["missing"], [])
            self.assertEqual(clean, monitor.poll(clean,T))
        latest.side_effect = TimeoutError()
        stale = monitor.poll(clean,T)
        self.assertIn("FCI",stale["problems"])
        self.assertEqual(stale["points"], [point])
        self.assertEqual(stale["cycle"],stamp(T))

    def test_no_false_negative_after_long_gap(self):
        prior = dict(schema=1, checked=stamp(T), cycle=stamp(T-timedelta(hours=9)), problems=[],
                     missing=[],gaps=[],points=[],N20=stamp(T),N21=stamp(T),airChecked=stamp(T))
        with patch("meteosat.latest", return_value=T), patch("meteosat.scan", return_value=[]) as scan, patch("monitor.wind",return_value=None):
            new = monitor.poll(prior, T)
        self.assertEqual(scan.call_count, 36)
        self.assertEqual(new["gaps"],[["2026-06-28T03:30:00Z","2026-06-28T06:20:00Z"]])

    def test_upstream_reversion_preserves_observations_and_reports_failure(self):
        old_air = {name: dict(name=name, t="2026-06-27" if name.startswith("PM") else stamp(T),
                              v=10, n=20, median=8) for name in monitor.GASES}
        prior = dict(schema=1, checked=stamp(T-timedelta(hours=2)), cycle=stamp(T),
                     problems=[], missing=[], gaps=[], points=[], N20=stamp(T), N21=stamp(T),
                     airChecked=stamp(T-timedelta(hours=7)), air=list(old_air.values()),
                     wind={"t":stamp(T), "deg":270, "km":24})

        def source(name, *_):
            result = dict(old_air[name], v=11)
            if name == "NO2":
                result["t"] = stamp(T-timedelta(hours=1))
            if name == "PM10":
                result["t"] = "2026-06-26"
            return result

        with patch("meteosat.latest", return_value=T), patch("monitor.air", side_effect=source), \
                patch("monitor.wind", return_value={"t":stamp(T-timedelta(hours=1)), "deg":80, "km":5}):
            new = monitor.poll(prior, T)
        air = {v["name"]:v for v in new["air"]}
        self.assertEqual(air["NO2"], old_air["NO2"])
        self.assertEqual(air["PM10"], old_air["PM10"])
        self.assertEqual(air["CO"]["v"], 11)  # correction at the same observation time
        self.assertEqual(new["wind"], prior["wind"])
        self.assertEqual(new["airChecked"], stamp(T))  # check date is not observation date
        self.assertEqual(set(new["problems"]), {"NO2","PM10","LICA"})

        # A later successful acquisition with a newer observation clears the hold.
        later = T+timedelta(hours=6)
        next_prior = dict(new, cycle=stamp(later), N20=stamp(later), N21=stamp(later))
        def restored(name, *_):
            return dict(air[name], t="2026-06-28" if name.startswith("PM") else stamp(later))
        with patch("meteosat.latest", return_value=later), patch("monitor.air", side_effect=restored), \
                patch("monitor.wind", return_value={"t":stamp(later), "deg":90, "km":10}):
            recovered = monitor.poll(next_prior, later)
        self.assertEqual(recovered["problems"], [])
        self.assertEqual(recovered["wind"]["t"], stamp(later))
        self.assertEqual({v["name"]:v for v in recovered["air"]}["NO2"]["t"], stamp(later))
