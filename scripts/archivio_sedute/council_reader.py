"""Offline transcript draft -> private reading copy. Never writes the public feed."""
import argparse
import datetime
import hashlib
import json
import re
from pathlib import Path


def words(s):
    return set(re.findall(r"\b\w{3,}\b", s.casefold())) - {
        "del", "della", "alla", "per", "con", "convenzione", "approvazione"
    }


def decision(item, rows, authority, organ, day):
    proposal = item.get("proposal")
    if not proposal or not item.get("proposed"):
        return None
    matches = [r for r in rows if
               (r["authority"], r["organ"], r["date"], r["proposal"], r["proposed"])
               == (authority, organ, day, proposal, item["proposed"])]
    if len(matches) != 1:
        return None
    row = matches[0]
    key = ("authority", "organ", "date", "number")
    if sum(all(r[k] == row[k] for k in key) for r in rows) != 1:
        return None
    terms = words(item["title"])
    if not terms or not terms <= words(row["title"]):
        return None
    return {"type": "lt:AdministrativeDecision", "number": row["number"],
            "date": day, "proposal": proposal, "proposed": item["proposed"],
            "publication": row.get("publication"), "canonicalId": None,
            "source": row["register"], "record": row["record"],
            "sourceHash": row["sha256"], "status": "candidate"}


def compile_book(data, date, rows, authority="079160", organ="CC"):
    day = datetime.date.fromisoformat(date)
    if data.get("timingUnit") != "ms" or not data["segments"]:
        raise ValueError("Expected non-empty millisecond segments")
    video = re.fullmatch(r"https://www.youtube.com/watch\?v=([\w-]{11})", data["url"], re.ASCII)
    if not video:
        raise ValueError("Invalid source")
    chapters = []
    last = -1
    agenda = data.get("agenda", {})
    seen = set()
    for segment in data["segments"]:
        ms = segment["start"]
        text = segment["text"].strip()
        if type(ms) is not int or ms < last or ms < 0 or not text:
            raise ValueError("Invalid or unordered segment")
        last = ms
        point = str(segment.get("point", ms // 900000))
        if not chapters or point != chapters[-1]["key"]:
            if point in seen:
                raise ValueError("Non-contiguous point")
            seen.add(point)
            item = agenda.get(point)
            if agenda and not item:
                raise ValueError("Unknown point")
            chapters.append(dict(key=point, title=item["title"] if item else
                                 f"Dal minuto {ms // 60000}", blocks=[],
                                 type="lt:SessionItem" if item else None,
                                 decision=decision(item, rows, authority, organ, day.strftime("%d/%m/%Y"))
                                 if item else None))
        blocks = chapters[-1]["blocks"]
        if not agenda and blocks and len(blocks[-1]["text"]) + len(text) < 650:
            blocks[-1]["text"] += " " + text
        else:
            blocks.append(dict(ms=ms, text=text, label=segment.get("label", ""),
                               evidence=segment.get("evidence", "")))
    if set(agenda) - seen:
        raise ValueError("Point without text")
    return dict(version="lt-reading-1", type="lt:InstitutionalSession",
                authority=authority, organ=organ, date=date, video=video[1],
                mode="editorial" if agenda else "automatic", publish=False,
                gaps=data.get("gapsMs", []), chapters=chapters)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("draft", type=Path)
    cli.add_argument("date")
    cli.add_argument("output", type=Path)
    cli.add_argument("--register", type=Path)
    cli.add_argument("--authority", default="079160")
    cli.add_argument("--organ", choices=["CC", "GC"], default="CC")
    args = cli.parse_args()
    raw = args.draft.read_bytes()
    book = compile_book(json.loads(raw), args.date,
                        json.loads(args.register.read_bytes()) if args.register else [],
                        args.authority, args.organ)
    book["inputHash"] = hashlib.sha256(raw).hexdigest()
    with args.output.open("x", encoding="utf8") as out:
        json.dump(book, out, ensure_ascii=False, indent=2)
