"""Private evidence review. No network, publication or inferred identities."""
import argparse
import csv
import hashlib
import io
import json
import re
from collections import defaultdict
from datetime import date
from pathlib import Path

from .review_pages import pages
from .council_reader import decision, private_export
from .vault import private

CHOICES = ("favorevole", "contrario", "astenuto", "assente", "non_partecipante")
STAGES = ("emendamento", "testo", "testo_emendato", "immediata_eseguibilita", "procedurale", "da_verificare")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def identifier(value):
    require(isinstance(value, str) and re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,150}", value),
            "Invalid local identifier")
    return value


def intervals(rows, duration):
    last = 0
    for row in rows:
        a, b = row["start"], row["end"]
        require(type(a) is type(b) is int and last <= a < b <= duration, "Check millisecond timeline")
        last = a
        yield a, b


def coverage(captions, duration, independent=None):
    """Union of cues including overlapping captions. Never interpret gaps as silence."""
    require(type(duration) is int and duration > 0, "Missing duration")
    cursor = covered = 0
    gaps = []
    for a, b in intervals(captions, duration):
        if a - cursor >= 10000:
            gaps.append([cursor, a])
        covered += max(0, b - max(a, cursor))
        cursor = max(cursor, b)
    if duration - cursor >= 10000:
        gaps.append([cursor, duration])
    hits = None
    if independent is not None:
        hits = []
        i = 0
        for a, b in intervals(independent, duration):
            while i < len(gaps) and gaps[i][1] <= a:
                i += 1
            while i < len(gaps) and gaps[i][0] < b:
                hits.append(gaps[i])
                i += 1
    return dict(segments=len(captions), coveredMs=covered, uncoveredMs=duration-covered,
                gapsMs=gaps, gapsWithAsrMs=hits)


def evidence(row, sources):
    require(row["source"] in sources and isinstance(row["locator"], str)
            and row["locator"].strip(), "Missing source or locator")


def vote_evidence(row, data):
    evidence(row, data["sources"])
    if "start" in row or "end" in row:
        require(data["timingUnit"] == "ms", "Expected milliseconds")
        next(intervals([row], data["durationMs"]))


def review(data, register):
    day = date.fromisoformat(data["date"]).strftime("%d/%m/%Y")
    identifier(data["sessionId"])
    require(re.fullmatch(r"[0-9]{6}", data["authority"]) and identifier(data["organ"]),
            "Invalid authority or organ")
    sources = data["sources"]
    for key, value in sources.items():
        identifier(key)
        require(isinstance(value, str) and value.strip(), "Missing source")
    items = {}
    for item in data["agenda"]:
        key = identifier(item["id"])
        require(key not in items and item["title"].strip(), "Invalid agenda item")
        evidence(item, sources)
        items[key] = dict(item, candidate=decision(item, register, data["authority"], data["organ"], day))
    require(items, "No agenda")
    report = dict(version="lt-review-1", publish=False, sessionId=data["sessionId"],
                  agenda=list(items.values()), matrix={}, conflicts=[], checks=[])
    if "captions" in data:
        require(data["timingUnit"] == "ms", "Expected milliseconds")
        report["coverage"] = coverage(data["captions"], data["durationMs"], data.get("asr"))
    people = [identifier(p) for p in data.get("people", [])]
    require(len(set(people)) == len(people), "Duplicate person")
    turns = data.get("turns", [])
    if turns:
        require(data["timingUnit"] == "ms", "Expected milliseconds")
        for turn, _ in zip(turns, intervals(turns, data["durationMs"])):
            evidence(turn, sources)
            require(turn["items"] and set(turn["items"]) <= items.keys() and turn["text"].strip(),
                    "Invalid turn")
            if turn["status"] == "irrisolta":
                require(turn.get("person") is None, "Unresolved identity")
            else:
                require(turn["status"] in ("possibile", "probabile", "confermata")
                        and turn["person"] in people and turn["role"].strip()
                        and turn["method"] in ("appello", "presidenza", "autopresentazione", "verbale"),
                        "Missing non-vocal evidence")
    matrix = report["matrix"]
    for person in people:
        matrix[person] = {}
    seen = set()
    for vote in data.get("votes", []):
        key = identifier(vote["id"])
        points = vote["items"]
        require(key not in seen and vote["stage"] in STAGES, "Duplicate or invalid vote")
        require(points and len(set(points)) == len(points) and set(points) <= items.keys(), "Bad points")
        seen.add(key)
        counts = defaultdict(set)
        choices = defaultdict(set)
        require(vote["accounts"], "Missing accounts")
        for account in vote["accounts"]:
            vote_evidence(account, data)
            totals = account.get("totals", {})
            require(totals or account.get("roll"), "Empty account")
            for category, number in totals.items():
                require(category in (*CHOICES, "presenti", "votanti") and type(number) is int
                        and number >= 0, "Invalid tally")
                counts[category].add(number)
            present = ("favorevole", "contrario", "astenuto", "non_partecipante")
            if "presenti" in totals and all(k in totals for k in present):
                if totals["presenti"] != sum(totals[k] for k in present):
                    report["checks"].append([key, account["source"], "presenti"])
            named = set()
            for row in account.get("roll", []):
                person = row["person"]
                require(vote.get("method") == "nominale" and person in matrix and person not in named
                        and row["choice"] in CHOICES, "Invalid individual record")
                vote_evidence(row, data)
                require(row["source"] == account["source"], "Different source")
                named.add(person)
                choices[person].add(row["choice"])
        for category, values in counts.items():
            if len(values) > 1:
                report["conflicts"].append([key, "totals", category, sorted(values)])
        for person in people:
            values = choices[person]
            matrix[person][key] = next(iter(values)) if len(values) == 1 else None
            if len(values) > 1:
                report["conflicts"].append([key, "roll", person, sorted(values)])
    report["input"] = data
    return report


def table(report):
    stream = io.StringIO()
    writer = csv.writer(stream)
    keys = [v["id"] for v in report["input"].get("votes", [])]
    writer.writerow(["person", *keys])
    for person, row in report["matrix"].items():
        writer.writerow([person, *(row[k] for k in keys)])
    return stream.getvalue().encode()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--register", type=Path)
    args = parser.parse_args()
    folder = args.output.absolute()
    private(folder.parent, directory=True)
    require(folder.name not in ("", ".", ".."), "Use a new private directory")
    raw = private(args.input).read_bytes()
    register = private(args.register).read_bytes() if args.register else b"[]"
    report = review(json.loads(raw), json.loads(register))
    report.update(inputHash=hashlib.sha256(raw).hexdigest(),
                  registerHash=hashlib.sha256(register).hexdigest() if args.register else None)
    html = pages(report)
    folder.mkdir(mode=0o700)
    private_export(folder / "index.html", html)
    private_export(folder / "matrix.csv", table(report))
    private_export(folder / "review.json", json.dumps(report, ensure_ascii=False, indent=2).encode())


if __name__ == "__main__":
    main()
