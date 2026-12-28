"""Offline transcript draft -> private reading copy. Never writes the public feed."""
import argparse
import datetime
import hashlib
import json
import os
import re
from pathlib import Path


def private_export(path, payload):
    """Exclusive creation, restricted before writing even with permissive umask."""
    with open(path, "xb", opener=lambda name, flags: os.open(name, flags, 0o600)) as stream:
        stream.write(payload)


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
    fb = re.fullmatch(
        r"https://(?:www[.]|m[.]|[a-z]{2}-[a-z]{2}[.])?facebook[.]com/"
        r"(?:[A-Za-z0-9._-]+/videos/(?:[A-Za-z0-9_-]+/)?|watch/[?]v=)([1-9][0-9]{5,19})/?",
        data["url"])
    if not (video or fb):
        raise ValueError("Invalid source")
    if not re.fullmatch(r"[0-9]{6}", authority) or organ not in {"CC", "GC"}:
        raise ValueError("Invalid authority or organ")
    gaps = data.get("gapsMs", [])
    if len(gaps) > 500 or any(type(a) is not int or type(b) is not int
                             or not 0 <= a < b <= 86400000 for a, b in gaps):
        raise ValueError("Invalid gap ranges")
    chapters = []
    last = -1
    agenda = data.get("agenda", {})
    seen = set()
    for segment in data["segments"]:
        ms = segment["start"]
        text = segment["text"].strip()
        if type(ms) is not int or ms < last or not 0 <= ms <= 86400000 or not text:
            raise ValueError("Invalid or unordered segment")
        if (len(text) > 32000 or len(segment.get("label", "")) > 200
                or len(segment.get("evidence", "")) > 1500):
            raise ValueError("Block exceeds reader limits")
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
                                 type="lt:SessionItem" if item and item.get("onAgenda", True) else None,
                                 decision=decision(item, rows, authority, organ, day.strftime("%d/%m/%Y"))
                                 if item and item.get("onAgenda", True) else None))
        blocks = chapters[-1]["blocks"]
        if (not agenda and blocks
                and all(blocks[-1][k] == segment.get(k, "") for k in ("label", "evidence"))
                and len(blocks[-1]["text"]) + len(text) < 650):
            blocks[-1]["text"] += " " + text
        else:
            blocks.append(dict(ms=ms, text=text, label=segment.get("label", ""),
                               evidence=segment.get("evidence", "")))
    if set(agenda) - seen:
        raise ValueError("Point without text")
    # Continue long turns without creating fictitious agenda items or acts.
    pages = []
    for chapter in chapters:
        if not (1 <= len(chapter["title"]) <= 200 and 1 <= len(chapter["key"]) <= 40):
            raise ValueError("Chapter exceeds reader limits")
        blocks = chapter["blocks"]
        pages.append(dict(chapter, blocks=blocks[:2000]))
        for offset in range(2000, len(blocks), 2000):
            key = f"continuation-{len(pages)}"
            if key in seen:
                raise ValueError("Reserved continuation key")
            pages.append(dict(key=key, type=None, decision=None,
                              title=chapter["title"][:176] + f" · parte {offset // 2000 + 1}",
                              blocks=blocks[offset:offset + 2000]))
    if len(pages) > 500:
        raise ValueError("Split the source into smaller volumes")
    return dict(version="lt-reading-1", type="lt:InstitutionalSession",
                authority=authority, organ=organ, date=date, video=video[1] if video else "facebook:" + fb[1],
                mode="editorial" if agenda else "automatic", publish=False,
                gaps=data.get("gapsMs", []), chapters=pages)


def semantic_draft(book):
    """Private candidates only. Reification does not assert the proposed links."""
    context = {"lt": "https://lamezia-trasparente.pages.dev/ontology#",
               "rdf": "http://www.w3.org/1999/02/22-rdf-syntax-ns#",
               "dct": "http://purl.org/dc/terms/", "prov": "http://www.w3.org/ns/prov#"}
    video = book["video"]
    source = ("https://www.facebook.com/watch/?v=" + video.split(":")[1]
              if video.startswith("facebook:") else "https://www.youtube.com/watch?v=" + video)
    session = {"@id": "_:session", "@type": book["type"], "dct:date": book["date"],
               "dct:identifier": "/".join(book[k] for k in ("authority", "organ", "date", "video")),
               "dct:source": {"@id": source}}
    graph = [session, {"@id": "_:draft", "@type": "lt:DocumentResource",
                       "dct:identifier": book["inputHash"], "dct:accessRights": "private",
                       "prov:wasDerivedFrom": {"@id": source}}]
    session["lt:hasSessionDocument"] = {"@id": "_:draft"}
    for i, c in enumerate(book["chapters"]):
        if not c["type"]:
            continue
        item = {"@id": f"_:point{i}", "@type": c["type"], "dct:title": c["title"],
                "dct:identifier": c["key"], "prov:wasDerivedFrom": {"@id": "_:draft"},
                "dct:source": {"@id": source + "&t=" + str(c["blocks"][0]["ms"] // 1000)}}
        graph.append(item)
        session.setdefault("lt:hasAgendaItem", []).append({"@id": item["@id"]})
        act = c["decision"]
        if not act:
            continue
        identifier = "/".join([book["authority"], book["organ"], act["date"], str(act["number"])])
        node = {"@id": f"_:act{i}", "@type": act["type"], "dct:identifier": identifier,
                "dct:source": f'{act["source"]} #{act["record"]} sha256={act["sourceHash"]}',
                "dct:references": f'Proposta {act["proposal"]} del {act["proposed"]}'}
        graph.extend([node, {"@type": "rdf:Statement", "rdf:subject": {"@id": "_:session"},
                             "rdf:predicate": {"@id": "lt:hasSessionDecision"},
                             "rdf:object": {"@id": node["@id"]},
                             "prov:wasDerivedFrom": {"@id": item["@id"]},
                             "dct:description": act["status"]}])
    return {"@context": context, "@graph": graph}


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("draft", type=Path)
    cli.add_argument("date")
    cli.add_argument("output", type=Path)
    cli.add_argument("--register", type=Path)
    cli.add_argument("--authority", default="079160")
    cli.add_argument("--organ", choices=["CC", "GC"], default="CC")
    cli.add_argument("--graph", type=Path)
    args = cli.parse_args()
    raw = args.draft.read_bytes()
    book = compile_book(json.loads(raw), args.date,
                        json.loads(args.register.read_bytes()) if args.register else [],
                        args.authority, args.organ)
    book["inputHash"] = hashlib.sha256(raw).hexdigest()
    payload = json.dumps(book, ensure_ascii=False, indent=2).encode()
    if len(payload) > 4000000:
        cli.error("Split the source into smaller volumes (4 MB maximum)")
    private_export(args.output, payload)
    if args.graph:
        private_export(args.graph, json.dumps(semantic_draft(book), ensure_ascii=False, indent=2).encode())
