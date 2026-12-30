import unittest

from scripts.archivio_sedute.erm_preview import candidate, compare, originals_srt, originals_v9, sync_plan


class Preview(unittest.TestCase):
    def setUp(self):
        self.book = dict(authority="079160", organ="CC", version="lt-reading-1", publish=False,
                         gaps=[], mode="editorial", video="abcdefghijk", date="2026-01-02", chapters=[
                             dict(key="1", title="Punto uno", blocks=[dict(ms=1000, text="Sintesi")])])

    def test_candidate_uses_the_source(self):
        html = 'abcdefghijk const [titles,rows]=[["A","B"],[[0,0,0,20,"Inizio"],[1,1,1,1000,"Parole originali"]]]'
        data = compare(self.book, originals_v9(html, self.book["video"]))
        doc, _ = candidate(data, "editorial-prova-2026-01-02")
        self.assertEqual(doc["format"], "lt-seduta-1")
        self.assertEqual(doc["days"][0]["chapters"][1]["turns"][0]["text"], "Parole originali")
        self.assertFalse(data["publish"])
        self.assertEqual(len(self.book["chapters"]), 1)
        with self.assertRaises(ValueError):
            originals_v9(html.replace("1,1,1", "1,2,2"), self.book["video"])

    def test_separate_recordings(self):
        self.book["video"] = "facebook:12345678"
        draft = dict(url="https://www.facebook.com/videos/12345678/", timingUnit="ms",
                     segments=[dict(point="1", start=1000, ids=[1], text="Sintesi")])
        srt = "1\n00:00:01,000 --> 00:00:02,000\nSalve"
        data = compare(self.book, originals_srt(srt, draft, self.book))
        plan = sync_plan(data, [dict(key="1", votes=[])], "abcdefghijk")
        self.assertIsNone(plan["anchors"][0]["targetMs"])
        with self.assertRaises(ValueError):
            candidate(data, "editorial-prova-2026-01-02")
        draft["segments"][0]["ids"].append(1)
        with self.assertRaises(ValueError):
            originals_srt(srt, draft, self.book)
