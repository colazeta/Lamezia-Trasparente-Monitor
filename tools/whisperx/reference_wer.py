#!/usr/bin/env python3
"""Offline, aggregate-only WER for manually paired, clip-relative review windows.

Input JSON objects: sourceSha256, kind (manual-reference / whisperx-hypothesis),
windows: [{startMs: int, endMs: int, text: str}]. Both sides must describe the
same exact audio clip and windows. A reviewer must independently transcribe
the reference and verify the hypothesis boundaries; this tool does not cut audio
or automatically assign segments. Use empty text for reviewed silence, not for
unreviewed or missing reference. Keep inputs local and out of Git/CI artifacts.

Run: python tools/whisperx/reference_wer.py reference.json hypothesis.json
No model, media download, speaker identification or publication decision.
"""
from __future__ import annotations

import argparse
import json
import re
import unicodedata
from pathlib import Path

MAX_WINDOWS = 100
MAX_WORDS = 1000
MAX_INPUT_BYTES = 2 * 1024 * 1024


def tokens(text: str) -> list[str]:
    # Case and punctuation ignored; accents and literal digits retained.
    return re.findall(r"[^\W_]+", unicodedata.normalize("NFC", text).casefold())


def edit_distance(reference: list[str], hypothesis: list[str]) -> int:
    row = list(range(len(hypothesis) + 1))
    for i, word in enumerate(reference, 1):
        next_row = [i]
        for j, candidate in enumerate(hypothesis, 1):
            next_row.append(min(row[j] + 1, next_row[-1] + 1,
                                row[j - 1] + (word != candidate)))
        row = next_row
    return row[-1]


def validate(packet: dict, kind: str) -> tuple[str, dict]:
    if not isinstance(packet, dict) or packet.get("kind") != kind:
        raise ValueError("unexpected packet kind")
    sha = packet.get("sourceSha256")
    if not isinstance(sha, str) or not re.fullmatch(r"[a-fA-F0-9]{64}", sha):
        raise ValueError("invalid clip SHA-256")
    windows = packet.get("windows")
    if not isinstance(windows, list) or not 1 <= len(windows) <= MAX_WINDOWS:
        raise ValueError("invalid window count")
    result = {}
    for window in windows:
        if not isinstance(window, dict):
            raise ValueError("invalid window")
        start, end, text = (window.get(k) for k in ("startMs", "endMs", "text"))
        if (type(start) is not int or type(end) is not int
                or not 0 <= start < end or not isinstance(text, str)):
            raise ValueError("invalid window bounds or missing text")
        key = (start, end)
        if key in result:
            raise ValueError("duplicate window")
        words = tokens(text)
        if len(words) > MAX_WORDS:
            raise ValueError("window token limit exceeded")
        result[key] = words
    previous_end = 0
    for start, end in sorted(result):
        if start < previous_end:
            raise ValueError("overlapping windows")
        previous_end = end
    return sha.lower(), result


def compare(reference: dict, hypothesis: dict) -> dict:
    ref_sha, refs = validate(reference, "manual-reference")
    hyp_sha, hyps = validate(hypothesis, "whisperx-hypothesis")
    if ref_sha != hyp_sha or refs.keys() != hyps.keys():
        raise ValueError("clip SHA or window mismatch")
    reference_words = sum(map(len, refs.values()))
    edits = sum(edit_distance(refs[key], hyps[key]) for key in refs)
    silence_words = sum(len(hyps[key]) for key in refs if not refs[key])
    return {
        "schemaVersion": 1,
        "sourceSha256": ref_sha,
        "windowCount": len(refs),
        "reviewedDurationMs": sum(end - start for start, end in refs),
        "referenceWordCount": reference_words,
        "hypothesisWordCount": sum(map(len, hyps.values())),
        "editCount": edits,
        "wordErrorRate": edits / reference_words if reference_words else None,
        "wordsInReferenceEmptyWindows": silence_words,
        "qualityStatus": "sample-metrics-only-human-review-required",
        "automaticPassPermitted": False,
    }


def unique_object(pairs: list[tuple[str, object]]) -> dict:
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("duplicate JSON key")
        result[key] = value
    return result


def load(path: Path) -> dict:
    with path.open("rb") as stream:
        raw = stream.read(MAX_INPUT_BYTES + 1)
    if len(raw) > MAX_INPUT_BYTES:
        raise ValueError("packet byte limit exceeded")
    return json.loads(raw, object_pairs_hook=unique_object)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference", type=Path)
    parser.add_argument("hypothesis", type=Path)
    args = parser.parse_args()
    try:
        metrics = compare(load(args.reference), load(args.hypothesis))
    except (ValueError, OSError, UnicodeError, RecursionError):
        # Do not echo paths or transcript excerpts in errors.
        parser.exit(2, "Invalid local review input; check the documented contract.\n")
    print(json.dumps(metrics, sort_keys=True, allow_nan=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
