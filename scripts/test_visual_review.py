"""Verifiche offline del registro, dei confronti e della provenienza."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock, patch

if __package__:
    from . import visual_review as review
else:
    import visual_review as review


class VisualTest(unittest.TestCase):
    def test_sizes(self):
        self.assertEqual(review.SIZES, [(320, 740), (360, 900), (390, 844), (768, 900),
                                       (1024, 900), (1280, 900), (1440, 900), (1920, 900)])

    def test_origin(self):
        for value in (review.public_routes.ORIGIN, "http://127.0.0.1:4173"):
            self.assertEqual(review.origin(value), value)
        for value in ("http://localhost:4173", "http://127.0.0.1:0", "http://127.0.0.1:65536",
                      "http://127.0.0.1:1/path", "http://127.0.0.1:1@host", "https://example.org"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                review.origin(value)

    def test_registry(self):
        with TemporaryDirectory() as tmp:
            directory = Path(tmp)
            for identifier, path in (("x", "/"), ("legalita-c8", "//host"), ("legalita-c8", "/../x")):
                (directory / "legalita-c8.json").write_text(json.dumps({"id": identifier, "path": path}))
                with self.assertRaises(ValueError):
                    review.route("legalita-c8", directory)
            with self.assertRaises(ValueError):
                review.route("../bad", directory)

    def test_pixels(self):
        try:
            from PIL import Image
        except ImportError:
            self.skipTest("Pillow facoltativo assente")
        with TemporaryDirectory() as tmp:
            a, b = Path(tmp) / "a.png", Path(tmp) / "b.png"
            image = Image.new("RGBA", (2, 2), "white")
            image.save(a)
            self.assertEqual(review.compare(a, a), {"changed": 0, "pixels": 4})
            image.putpixel((0, 0), (255, 255, 254, 255))
            image.putpixel((1, 0), (255, 255, 255, 0))
            image.save(b)
            self.assertEqual(review.compare(a, b), {"changed": 2, "pixels": 4})
            Image.new("RGB", (4, 1)).save(b)
            with self.assertRaises(ValueError):
                review.compare(a, b)
            Image.new("RGB", (2, 2)).save(b, format="JPEG")
            with self.assertRaises(ValueError):
                review.compare(a, b)


class ReceiptTest(unittest.IsolatedAsyncioTestCase):
    async def sample(self, base, receipts):
        browser = AsyncMock()
        args = SimpleNamespace(base=base, id="home-civic-service", output=Path("."), compare=None)
        with patch.object(review, "route", return_value="/"), \
             patch.object(review, "capture", return_value=[]) as capture, \
             patch.object(review.public_routes, "revision", side_effect=receipts) as revision:
            result = await review.collect(browser, args)
            self.assertEqual(revision.await_count, len(receipts))
            self.assertEqual([x.args[3] for x in capture.await_args_list], ["light", "dark"])
            return result

    async def test_local_does_not_read_production(self):
        report = await self.sample("http://127.0.0.1:4173", [])
        self.assertIsNone(report["stable"])

    async def test_same_revision(self):
        report = await self.sample(review.public_routes.ORIGIN, ["a" * 40, "a" * 40])
        self.assertTrue(report["stable"])

    async def test_changed_revision(self):
        report = await self.sample(review.public_routes.ORIGIN, ["a" * 40, "b" * 40])
        self.assertFalse(report["stable"])
