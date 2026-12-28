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
    return dict(version="lt-reading-1", type="lt:InstitutionalSession",
                authority=authority, organ=organ, date=date, video=video[1],
                mode="editorial" if agenda else "automatic", publish=False,
                gaps=data.get("gapsMs", []), chapters=chapters)


def semantic_draft(book):
    """Private candidates only. Reification does not assert the proposed links."""
    context = {"lt": "https://lamezia-trasparente.pages.dev/ontology#",
               "rdf": "http://www.w3.org/1999/02/22-rdf-syntax-ns#",
               "dct": "http://purl.org/dc/terms/", "prov": "http://www.w3.org/ns/prov#"}
    source = "https://www.youtube.com/watch?v=" + book["video"]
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
    with args.output.open("x", encoding="utf8") as out:
        json.dump(book, out, ensure_ascii=False, indent=2)
    if args.graph:
        with args.graph.open("x", encoding="utf8") as out:
            json.dump(semantic_draft(book), out, ensure_ascii=False, indent=2)
