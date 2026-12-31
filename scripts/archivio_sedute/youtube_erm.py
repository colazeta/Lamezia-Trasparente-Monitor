"""Private YouTube–ERM revision ledger. No transcript export, signature or network."""
from collections import Counter
from datetime import date
import hashlib
import json
import re


STATES = ("automatico", "documenti", "audio", "trattenuto")


def require(ok):
    if not ok:
        raise ValueError("Revisione incoerente o incompleta")


def digest(value):
    data = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)
    return hashlib.sha256(data.encode("utf-8")).hexdigest()


def prepare_rows(segments):
    """Remove only a leading YouTube cue marker. Preserve indices, times and original input."""
    result = []
    for row in segments:
        text = row["text"].strip()
        require(type(row["start"]) is int and row["start"] >= 0)
        require(not result or result[-1]["start"] <= row["start"])
        marker = text.startswith(">>")
        if marker:
            text = text[2:].strip()
        require(text and not re.search(r"[<>]", text))
        result.append(dict(start=row["start"], text=text, boundary=marker))
    require(result)
    return result


def revision(session, day, video, rows, decisions, *, number, reason, snapshot, previous=None):
    """Summarise an exhaustive partition of one recording. IDs are one-based inclusive."""
    require(re.fullmatch(r"(?:albo|editorial)-[a-z0-9-]{1,135}", session))
    require(date.fromisoformat(day).isoformat() == day and re.fullmatch(r"[\w-]{11}", video, re.ASCII))
    require(type(number) is int and number >= 1 and reason in ("inizio", "integrazione", "rettifica", "ritiro"))
    require((number == 1) == (previous is None) == (reason == "inizio"))
    require(isinstance(snapshot, bytes) and snapshot)
    identity = [session, day, video]
    if previous is not None:
        require(previous["identity"] == identity and previous["number"] + 1 == number)
        require(previous["digest"] == digest({k: v for k, v in previous.items() if k != "digest"}))
        require(previous["reason"] != "ritiro")
    normalized = prepare_rows(rows)
    counts = Counter()
    cursor = 1
    for part in decisions:
        require(set(part) == {"first", "last", "state", "evidence"})
        first, last = part["first"], part["last"]
        require(type(first) is type(last) is int and first == cursor and first <= last <= len(rows))
        state, source = part["state"], part["evidence"]
        require(state in STATES and isinstance(source, str))
        if state == "audio":
            require(source == video + "@" + str(rows[first - 1]["start"]))
        elif state == "documenti":
            require(re.fullmatch(r"atto:[a-zA-Z0-9./_-]{1,96}", source))
        elif state == "trattenuto":
            require(source in ("dubbio", "riservato", "da-rivedere", "ritiro"))
        else:
            require(source == "")
        counts[state] += last - first + 1
        cursor = last + 1
    require(cursor == len(rows) + 1)
    if reason == "ritiro":
        require(counts["trattenuto"] == len(rows))
    record = dict(schema="yt-erm-review-1", identity=identity, number=number, reason=reason,
                  parent=previous["digest"] if previous else None, sourceDigest=digest(rows),
                  snapshotDigest=hashlib.sha256(snapshot).hexdigest(),
                  decisionsDigest=digest(decisions), segments=len(rows),
                  boundaries=sum(r["boundary"] for r in normalized),
                  counts={k: counts[k] for k in STATES}, publish=False)
    return dict(record, digest=digest(record))
