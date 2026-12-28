"""Reviewed public YouTube ID -> private Italian rolling-caption draft.
Run from repo root: python tools/whisperx/caption_draft.py VIDEO_ID
Requires yt-dlp on PATH for acquisition. Use --vtt FILE for offline reprocessing.
"""
import argparse
import hashlib
import html
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

STAMP = r"\d{2}:[0-5]\d:[0-5]\d\.\d{3}"


def millis(value):
    h, m, s, ms = map(int, re.split("[:.]", value))
    return ((h * 60 + m) * 60 + s) * 1000 + ms


def parse(raw):
    blocks = raw.decode("utf-8-sig").replace("\r\n", "\n").rstrip("\n").split("\n\n")
    if blocks[0].splitlines() != ["WEBVTT", "Kind: captions", "Language: it"]:
        raise ValueError("Expected Italian YouTube VTT")
    previous = ""
    cursor = last_text_end = 0
    rows, gaps = [], []
    for block in blocks[1:]:
        timing, carry, fresh = block.splitlines()
        match = re.fullmatch(f"({STAMP}) --> ({STAMP})(?: .*)?", timing)
        if not match:
            raise ValueError("Unexpected timing")
        start, end = map(millis, match.groups())
        if not cursor <= start < end:
            raise ValueError("Invalid timeline")
        cursor = end
        if carry.strip() and html.unescape(carry.strip()) != previous:
            raise ValueError("Unexpected rolling line, manual review required")
        text = html.unescape(re.sub(r"</?c>|<" + STAMP + ">", "", fresh)).strip()
        if text:
            if start - last_text_end >= 30000:
                gaps.append([last_text_end, start])
            last_text_end = end
            rows.append(dict(start=start, end=end, text=text))
            previous = text
        elif not carry.strip():
            previous = ""
    if not rows:
        raise ValueError("Empty captions")
    # A rolling cue can stay on screen throughout a suspension.
    starts = [0] + [row["start"] for row in rows] + [cursor]
    stalls = [[a, b] for a, b in zip(starts, starts[1:]) if b - a >= 30000]
    return dict(noNewLineIntervalsMs=stalls, cues=len(blocks)-1, segments=rows, gapsMs=gaps,
                lastCueMs=cursor, sha256=hashlib.sha256(raw).hexdigest())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video_id")
    parser.add_argument("--vtt", type=Path)
    args = parser.parse_args()
    if not re.fullmatch(r"[a-zA-Z0-9_-]{11}", args.video_id):
        parser.error("Expected video ID")
    url = "https://www.youtube.com/watch?v=" + args.video_id
    os.umask(0o077)
    root = Path("tmp/whisperx")
    root.mkdir(parents=True, exist_ok=True)
    if root.resolve() != Path.cwd() / root:
        raise ValueError("Refuse redirected output")
    with tempfile.TemporaryDirectory(dir=root) as work:
        source = args.vtt
        if not source:
            subprocess.run([
                "yt-dlp", "--ignore-config", "--no-playlist", "--skip-download",
                "--write-auto-subs", "--sub-langs", "it", "--sub-format", "vtt",
                "--retries", "1", "--no-progress", "--compat-options", "no-certifi",
                "-o", str(Path(work) / "%(id)s.%(ext)s"), url,
            ], check=True, timeout=300)
            source = Path(work) / (args.video_id + ".it.vtt")
        if not source.is_file() or source.stat().st_size > 32 * 1024**2:
            raise ValueError("Missing or excessive VTT")
        raw = source.read_bytes()
        data = parse(raw)
        data.update(url=url, origin="local-vtt" if args.vtt else "youtube-auto",
                    status="pending-human-review", representation="derived-noncanonical",
                    timingUnit="ms", speakerIdentityStatus="not-produced")
        target = root / (args.video_id + "-" + data["sha256"])
        result = Path(work) / "result"
        result.mkdir()
        (result / "source.vtt").write_bytes(raw)
        (result / "draft.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        if target.exists():
            if (target / "source.vtt").read_bytes() != raw or json.loads((target / "draft.json").read_text(encoding="utf-8")) != data:
                raise ValueError("Existing draft differs, review before regenerating")
        else:
            result.rename(target)
        print(args.video_id, data["cues"], len(data["segments"]), data["lastCueMs"])


if __name__ == "__main__":
    main()
