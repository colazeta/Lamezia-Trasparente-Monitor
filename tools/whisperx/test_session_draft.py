import tempfile
import unittest
import wave
from pathlib import Path

from session_draft import decode, diagnostics


class Draft(unittest.TestCase):
    def test_pilot_and_full(self):
        with tempfile.TemporaryDirectory() as work:
            source = Path(work) / "session.wav"
            with wave.open(str(source), "wb") as stream:
                stream.setparams((1, 1, 8000, 0, "NONE", ""))
                stream.writeframes(bytes([128]) * 8000 * 902)
            for full, expected in [(False, 900), (True, 902)]:
                self.assertEqual(decode(source, Path(work) / f"{full}.wav", full), expected)

    def test_review(self):
        data = dict(processor=dict(name="whisperx", version="3.8.6", model="small"),
                    sourceSha256="a"*64, language="it", durationSeconds=80,
                    diarization=dict(enabled=False),
                    segments=[dict(start=32, end=33, text="Test", words=[
                        dict(start=32, end=33), dict(start=None, end=None)])])
        result = diagnostics(data, "a"*64, 80, "small")
        self.assertEqual(result["gapsToListen"], [[0, 32], [33, 80]])
        self.assertEqual(result["timedWords"], 1)
        for changes in [dict(language="en"), dict(sourceSha256="b"*64),
                        dict(segments=[]), dict(durationSeconds=79),
                        dict(diarization=dict(enabled=True))]:
            with self.assertRaises(ValueError):
                diagnostics(data | changes, "a"*64, 80, "small")


if __name__ == "__main__":
    unittest.main()
