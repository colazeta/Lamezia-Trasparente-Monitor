"""Private intake for a reviewed local file, from the repository root.

python tools/whisperx/session_draft.py SESSION_ID FILE --reviewed-source
Repeat with --full for a whole-file draft. Neither mode approves publication.
Requires ffmpeg, ffprobe and the sibling pinned requirements. No URL input.
"""
import argparse
import json
import math
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import wave

import extract_media as media

RATE = 16000
LIMIT = 8 * 3600


def decode(source, dest, full):
    common = ["-v", "error", "-protocol_whitelist", "file"]
    info = subprocess.check_output([
        "ffprobe", *common, "-show_entries", "format=duration",
        "-of", "json", str(source),
    ])
    duration = float(json.loads(info)["format"]["duration"])
    if not 0 < duration <= LIMIT:
        raise ValueError("Invalid or excessive recording duration")
    target = duration if full else min(900, duration)
    subprocess.run([
        "ffmpeg", "-nostdin", "-xerror", *common, "-i", str(source),
        "-map", "0:a:0", "-vn", "-ac", "1", "-ar", str(RATE),
        "-t", str(LIMIT + 2 if full else 900), "-c:a", "pcm_s16le", str(dest),
    ], check=True)
    with wave.open(str(dest)) as audio:
        actual = audio.getnframes() / RATE
    if not 0 < actual <= LIMIT or abs(actual - target) > 1:
        raise ValueError("Decoded duration mismatch. Check source and audio track")
    return actual


def diagnostics(data, digest, duration, model):
    processor = data["processor"]
    if (data["sourceSha256"] != digest or data["language"] != "it"
            or data["diarization"]["enabled"] is not False
            or processor["name"] != "whisperx" or processor["version"] != "3.8.6"
            or processor["model"] != model or not data["segments"]
            or not math.isclose(data["durationSeconds"], duration, abs_tol=0.01)):
        raise ValueError("Invalid WhisperX result")
    cursor = previous = words = aligned = 0
    gaps = []
    for segment in data["segments"]:
        start, end = segment["start"], segment["end"]
        if not (previous <= start < end <= duration + 0.1 and segment["text"].strip()):
            raise ValueError("Check segment timing or empty text")
        if start - cursor >= 30:
            gaps.append([cursor, start])
        previous, cursor = start, max(cursor, end)
        for word in segment["words"]:
            a, b = word.get("start"), word.get("end")
            words += 1
            if a is not None and b is not None and 0 <= a < b <= duration + 0.1:
                aligned += 1
    if duration - cursor >= 30:
        gaps.append([cursor, duration])
    return {"wordCount": words, "timedWords": aligned, "gapsToListen": gaps}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("session")
    parser.add_argument("source", type=Path)
    parser.add_argument("--reviewed-source", action="store_true", required=True)
    parser.add_argument("--full", action="store_true")
    parser.add_argument("--model", choices=["small", "medium", "large-v3"], default="small")
    args = parser.parse_args()
    if not re.fullmatch(r"[a-zA-Z0-9_-]{1,160}", args.session):
        parser.error("Use a session ID")
    os.umask(0o077)
    source = args.source.resolve(strict=True)
    _, original = media.validate_source(source, 16 * 1024**3)
    root = Path("tmp/whisperx")
    root.mkdir(parents=True, exist_ok=True)
    if root.resolve() != Path.cwd() / root:
        raise ValueError("Refuse redirected output")
    mode = "full" if args.full else "pilot"
    target = root / f"{args.session}-{original}-{args.model}-{mode}"
    if target.exists():
        raise FileExistsError("Draft already exists. Review it before rerunning")
    with tempfile.TemporaryDirectory(dir=root) as work:
        clip = Path(work) / "audio.wav"
        duration = decode(source, clip, args.full)
        if media.sha256_file(source) != original:
            raise ValueError("Source changed during extraction")
        digest = media.sha256_file(clip)
        subprocess.run([
            sys.executable, str(Path(media.__file__).resolve()), str(clip),
            "--output-dir", work, "--model", args.model,
        ], check=True, stdout=subprocess.DEVNULL)
        path = Path(work) / (media.output_prefix(clip, digest) + ".whisperx.json")
        data = json.loads(path.read_text(encoding="utf-8"))
        report = diagnostics(data, digest, duration, args.model)
        report.update(sessionId=args.session, mode=mode, originalSha256=original,
                      audioSha256=digest, seconds=duration, processor=data["processor"],
                      status="pending-human-review", representation="derived-noncanonical")
        result = Path(work) / "draft"
        result.mkdir()
        media.atomic_write_json(result / "review.json", report)
        path.rename(result / "audio.whisperx.json")
        result.rename(target)
    print("Private draft ready for review in tmp/whisperx")


if __name__ == "__main__":
    main()
