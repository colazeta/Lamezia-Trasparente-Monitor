"""Offline ERM comparison and unsigned session candidate. No network or signing."""
import argparse
import datetime
import hashlib
import json
from pathlib import Path
import re

from .session_text import need, prepare


def read(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))


def originals_v9(html, video):
    # Parse a JSON literal only. Never run embedded JavaScript.
    need(video in html, "Video V9 diverso")
    titles, rows = json.JSONDecoder().raw_decode(html.split("const [titles,rows]=", 1)[1])[0]
    groups = {}
    next_id = 0
    for point, first, last, ms, raw, *_ in rows:
        need(first == next_id and last >= first and 0 <= point < len(titles), "Sequenza V9")
        groups.setdefault(str(point), []).append(dict(ms=ms, text=raw))
        next_id = last + 1
    return groups


def originals_srt(srt, draft, book):
    need(book["video"].startswith("facebook:") and
         "/" + book["video"][9:] + "/" in draft["url"] and draft["timingUnit"] == "ms",
         "Fonte diversa")
    cues = {}
    for chunk in re.split(r"\n\s*\n", srt.strip()):
        number, timing, raw = chunk.split("\n", 2)
        h, m, s, ms = map(int, re.split("[:,]", timing.split()[0]))
        need(int(number) == len(cues) + 1, "Sequenza SRT")
        cues[int(number)] = dict(ms=((h * 60 + m) * 60 + s) * 1000 + ms, text=raw)
    groups = {}
    used = []
    blocks = [(c["key"], b["ms"], b["text"]) for c in book["chapters"] for b in c["blocks"]]
    need(blocks == [(s["point"], s["start"], s["text"]) for s in draft["segments"]],
         "Revisione e indice non coincidono")
    for segment in draft["segments"]:
        ids = segment["ids"]
        need(ids and cues[ids[0]]["ms"] == segment["start"], "Tempo SRT diverso")
        groups.setdefault(segment["point"], []).extend(cues[i] for i in ids)
        used.extend(ids)
    need(used == list(cues), "Sottotitoli mancanti o duplicati")
    return groups


def compare(book, groups):
    need(book["version"] == "lt-reading-1" and book["publish"] is False
         and book["authority"] == "079160" and book["organ"] == "CC"
         and book["mode"] == "editorial", "Attesa bozza ERM del Consiglio")
    chapters = list(book["chapters"])
    if "0" in groups and not any(c["key"] == "0" for c in chapters):
        chapters.insert(0, dict(key="0", title="Appello iniziale", blocks=[
            dict(ms=groups["0"][0]["ms"], label="Appello", text="Disponibile solo nei sottotitoli originali.", evidence="")
        ], decision=None, type=None))
    need([c["key"] for c in chapters] == list(groups), "Punti diversi")
    previous = -1
    for rows in groups.values():
        need(bool(rows), "Punto vuoto")
        for r in rows:
            need(type(r["ms"]) is int and 0 <= r["ms"] <= 86400000 and r["ms"] >= previous
                 and 0 < len(r["text"].strip()) <= 32000, "Originale non valido")
            previous = r["ms"]
    return dict(book, chapters=[dict(c, original=groups[c["key"]]) for c in chapters])


def candidate(book, session):
    """Keep the original wording, not provisional speakers, acts or paraphrases."""
    day = book["date"]
    datetime.date.fromisoformat(day)
    need(session.startswith("editorial-") and day in session, "Identificativo di prova senza data")
    video = book["video"]
    need(re.fullmatch(r"[\w-]{11}", video, re.ASCII), "Sincronizzare prima la fonte alternativa")
    agenda, segments = [], []
    for c in book["chapters"]:
        if c["key"] not in ("0", "apertura"):
            agenda.append(dict(key=c["key"], title=c["title"], **{"from": c["original"][0]["ms"]}))
        segments.extend(dict(start=r["ms"], text=re.sub(r"^>>\s*", "", r["text"])) for r in c["original"])
    card = dict(session=session, days=[dict(day=day, video=video)], people=[], agenda=agenda)
    document, queue = prepare(card, {day: dict(timingUnit="ms", segments=segments)})
    need(len(document["days"][0]["chapters"]) == len(book["chapters"]), "Confini ambigui")
    for dst, src in zip(document["days"][0]["chapters"], book["chapters"]):
        need(dst["turns"][0]["ms"] == src["original"][0]["ms"], "Confine spostato")
        need(dst["key"] == ("apertura" if src["key"] == "0" else src["key"]), "Punto diverso")
    return document, queue


def sync_plan(book, index, target):
    need(re.fullmatch(r"[A-Za-z0-9_-]{11}", target) and target != book["video"], "Video di arrivo")
    need([c["key"] for c in book["chapters"]] == [i["key"] for i in index], "Indice diverso")
    marks = []
    for c, item in zip(book["chapters"], index):
        start = c["original"][0]["ms"]
        marks.append(dict(point=c["key"], event=c["title"], sourceMs=start, targetMs=None))
        for vote in item["votes"]:
            h, m, s = map(int, vote["time"].split(":"))
            marks.append(dict(point=c["key"], event="Proclamazione", sourceMs=((h*60+m)*60+s)*1000, targetMs=None))
    need(all(a["sourceMs"] <= b["sourceMs"] for a, b in zip(marks, marks[1:])), "Ordine dei riferimenti")
    return dict(date=book["date"], source=book["video"], target=target, anchors=marks, gaps=book["gaps"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("book", type=Path)
    parser.add_argument("out", type=Path)
    origin = parser.add_mutually_exclusive_group(required=True)
    origin.add_argument("--v9", type=Path)
    origin.add_argument("--srt", type=Path)
    parser.add_argument("--draft", type=Path)
    parser.add_argument("--index", type=Path)
    parser.add_argument("--target")
    parser.add_argument("--session")
    a = parser.parse_args()
    book = read(a.book)
    src = a.v9 or a.srt
    raw = src.read_text(encoding="utf-8-sig")
    need(a.v9 or a.draft, "SRT richiede --draft")
    groups = originals_v9(raw, book["video"]) if a.v9 else originals_srt(raw, read(a.draft), book)
    comparison = compare(book, groups)
    outputs = {"confronto": comparison, "impronte": {
        p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in (src, a.book, a.draft, a.index) if p}}
    if a.session:
        outputs["anteprima"], outputs["da-rileggere"] = candidate(comparison, a.session)
    if a.index or a.target:
        need(a.index and a.target, "Servono indice e video di arrivo")
        outputs["sincronizzazione"] = sync_plan(comparison, read(a.index), a.target)
    a.out.mkdir(mode=0o700, parents=True, exist_ok=False)
    for name, value in outputs.items():
        data = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
        need(len(data.encode()) <= 4000000, "File oltre il limite del lettore")
        (a.out / (name + ".json")).write_text(data, encoding="utf-8")


if __name__ == "__main__":
    main()