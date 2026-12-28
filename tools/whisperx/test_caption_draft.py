import unittest

from caption_draft import parse


class Captions(unittest.TestCase):
    sample = b"""WEBVTT
Kind: captions
Language: it

00:00:00.000 --> 00:00:02.000
 
A<00:00:00.500><c> &amp; B</c>

00:00:02.000 --> 00:00:03.000
A &amp; B
A &amp; B

00:00:35.000 --> 00:00:36.000
 
Fine
"""

    def test_roll_and_real_repetition(self):
        data = parse(self.sample)
        self.assertEqual([r["text"] for r in data["segments"]], ["A & B", "A & B", "Fine"])
        self.assertEqual(data["gapsMs"], [[3000, 35000]])

    def test_invalid_input(self):
        for broken in (b"", self.sample.replace(b": it", b": de"),
                       self.sample.replace(b"02.000 -->", b"01.000 -->"),
                       self.sample.replace(b"\nA &amp;", b"\nX &amp;", 1)):
            with self.assertRaises(ValueError):
                parse(broken)


if __name__ == "__main__":
    unittest.main()
