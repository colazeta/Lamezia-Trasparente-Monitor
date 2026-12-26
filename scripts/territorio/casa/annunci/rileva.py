"""Registro di osservazioni editoriali e import da flussi autorizzati. Solo libreria standard."""
import argparse
from collections import Counter, defaultdict
from datetime import date
import gzip
from hashlib import sha256
import json
from math import asin, ceil, cos, floor, isfinite, radians, sin, sqrt
from pathlib import Path
import re
from urllib.parse import urlsplit
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[3] / "artifacts/lamezia-trasparente"
DATA = SITE / "src/data/casa"
OUTPUT = DATA / "offerte.json"
ARCHIVE = HERE / "osservazioni.jsonl"
PHARMACIES = HERE / "farmacie.json"
HOSTS = {
    "FRIMM": "crm.frimm.com",
    "Punto Casa": "puntocasalamezia.it",
    "Consimm": "www.consimmlameziaterme.it",
    "RE/MAX": "platinum.remax.it",
    "Infocasa": "www.agenziainfocasa.it",
}
PATHS = {
    "FRIMM": r"/it-IT/web/listings/\d+/\d+/\d+/[0-9a-f-]{36}",
    "Punto Casa": r"/it/(?:vendite|affitti)/[a-zA-Z0-9-]+",
    "Consimm": r"/\d+-(?:Vendita|Affitto)-Appartamento-Lamezia-Terme",
    "RE/MAX": r"/(?:vendita|affitto)-appartamento/lamezia-terme/[a-z0-9-]+-\d+-\d+",
    "Infocasa": r"/immobile/[a-z0-9-]+/?",
}
# This is a street name from ANNCSU, including the year of the uprising.
DATED_STREETS = {"Via dei Patrioti Nicastresi 1848"}
AGID = "https://cruscotto-italia.dati.gov.it/data/dashboard/079160.json"
FIELDS = set("date city source ref url market type street price area commercial rooms floor condition extra".split())


def dump(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def check(predicate, reason):
    if not predicate:
        raise ValueError(reason)


def inside(point):
    lat, lon = point
    return 38.8 < lat < 39.1 and 16.1 < lon < 16.5


def extract_pharmacies(path):
    raw = path.read_bytes()
    source = json.loads(raw)
    check(source["anagrafica"]["istat_code"] == "079160", "Comune errato")
    health = source["sanita_mds"]
    items = health["farmacie"]["punti"]
    check(len(items) == health["farmacie"]["kpi"]["n_totale"], "Elenco incompleto")
    points = [[item["lat"], item["lon"]] for item in items
              if item.get("coord_source") in {"anncsu", "mds"} and item.get("lat") and item.get("lon")]
    check(points and all(map(inside, points)), "Controllare le coordinate delle farmacie")
    return {"origin": AGID, "sha256": sha256(raw).hexdigest(),
            "date": health["_fonti"]["farmacie"]["data_riferimento"],
            "total": len(items), "points": sorted(points)}


def services():
    places = json.loads((SITE / "public/ciclabilita/accesso.json").read_bytes())["stops"]
    net = json.loads(gzip.decompress((SITE / "public/data/mobilita/rete.json.gz").read_bytes()))
    pharmacies = json.loads(PHARMACIES.read_bytes())
    grouped = defaultdict(list)
    for place in places:
        grouped[place["kind"]].append((place["name"], place["point"]))
    for stop in net["stops"].values():
        if stop["quality"] == "fermata" and stop["node"] is not None:
            i = 2 * stop["node"]
            grouped["bus"].append((stop["name"], [38 + net["points"][i+1] / 1e5,
                                                  16 + net["points"][i] / 1e5]))
    grouped["pharmacy"] = [("", p) for p in pharmacies["points"]]
    check(set(grouped) == {"school", "sport", "station", "townhall", "hospital", "bus", "pharmacy"}
          and all(rows and all(inside(p) for _, p in rows) for rows in grouped.values()),
          "Verificare i servizi")
    return grouped, pharmacies


def metres(a, b):
    y, x = map(radians, a)
    v, u = map(radians, b)
    return 12742000 * asin(sqrt(sin((y-v)/2)**2 + cos(y)*cos(v)*sin((x-u)/2)**2))


def locate(street, micro, pois):
    key = street.upper()
    parts, cells = micro["roads"].get(key, []), micro["dots"].get(key, [])
    nearby = {}
    if cells:
        for kind, points in pois.items():
            # The closest destination may change from one cell to another.
            options = [min((metres([lat, lon], p), name, p) for name, p in points)
                       for lon, lat, _ in cells]
            names = {name for _, name, _ in options}
            nearby[kind] = {"min": floor(min(options)[0]), "max": ceil(max(options)[0]),
                            "name": next(iter(names)) if len(names) == 1 else "",
                            "points": sorted({tuple(p) for _, _, p in options})}
    return {"zones": sorted({x[1] for x in parts}), "accesses": sum(x[2] for x in parts),
            "covered": sum(x[2] for x in cells), "cells": [[y, x] for x, y, _ in cells],
            "nearby": nearby}


def link(url):
    parsed = urlsplit(url)
    source = next((name for name, host in HOSTS.items() if host == parsed.netloc), None)
    check(source and parsed.scheme == "https" and not parsed.fragment and not re.search(r"\s", url)
          and (not parsed.query or (source == "FRIMM" and re.fullmatch(r"viewerID=\d+", parsed.query)))
          and re.fullmatch(PATHS[source], parsed.path),
          "URL scheda non ammesso")
    return parsed.netloc + parsed.path.rstrip("/")


def validate(row):
    check(FIELDS <= row.keys() <= FIELDS | {"unit", "basis", "priceReview"}, "Campi mancanti o non previsti")
    check(row["city"] == "079160" and row["type"] == "appartamento"
          and row["market"] in {"sale", "rent"}, "Fuori perimetro")
    day = date.fromisoformat(row["date"])
    check(day.isoformat() == row["date"] and day <= date.today(), "Data non valida")
    check(row["source"] in HOSTS and link(row["url"]).startswith(HOSTS[row["source"]] + "/"),
          "Fonte incoerente")
    check(re.fullmatch(r"[A-Za-z0-9-]{1,36}", row["ref"])
          and re.fullmatch(r"[A-Za-z0-9-]{1,36}", row.get("unit", "ok")), "Riferimento non valido")
    check(row["street"] in DATED_STREETS or
          (row["street"] == " ".join(row["street"].split()) and
           re.fullmatch(r"[A-Za-zÀ-ÿ ’'.-]{4,80}", row["street"])), "Solo via senza civico")
    check(row.get("basis", "abitazione") in {"abitazione", "calpestabile", "dichiarata"},
          "Base della superficie non riconosciuta")
    check(type(row.get("priceReview", False)) is bool, "Verifica prezzo")
    if row["source"] == "Consimm":
        action = "Affitto" if row["market"] == "rent" else "Vendita"
        check(row["url"].endswith(f'/{row["ref"]}-{action}-Appartamento-Lamezia-Terme'),
              "Contratto o riferimento incoerente con la scheda")
    if row["source"] == "RE/MAX":
        check(row["url"].endswith("-" + row["ref"]) and
              ("/vendita-" in row["url"]) == (row["market"] == "sale"), "Controllare RE/MAX")
    if row["source"] == "Punto Casa":
        check(("/vendite/" in row["url"]) == (row["market"] == "sale"), "Controllare Punto Casa")
    check(row["condition"] in {"ottimo", "buono", "da ristrutturare", None}
          and row["extra"] in {"box", "mansarda e locale", "soffitta", "posto auto", "terrazzo",
                               "cantina e soffitta", "box e giardino", None}, "Caratteristiche")
    for field in ("price", "area"):
        check(type(row[field]) is int and row[field] > 0, field)
    rooms = row["rooms"]
    check(rooms is None or (type(rooms) in (float, int) and 0 < rooms <= 100 and rooms * 2 % 1 == 0),
          "Locali")
    check(type(row["floor"]) is int and -2 <= row["floor"] <= 60, "Piano")
    check(row["commercial"] is None or
          (type(row["commercial"]) in (int, float) and isfinite(row["commercial"])
           and row["commercial"] >= row["area"]),
          "Superficie commerciale")
    return row.get("unit") or HOSTS[row["source"]] + "-" + row["ref"]


def read_rows(path):
    return [json.loads(line) for line in path.read_text().splitlines() if line.strip()]


def observations(rows):
    by_key, urls, identity, possible = {}, {}, {}, {}
    for row in rows:
        key = validate(row)
        url = link(row["url"])
        check(urls.setdefault(url, key) == key, "URL già assegnato a un altro annuncio")
        fields = tuple(row[k] for k in ("street", "market", "area", "rooms", "floor", "commercial"))
        fields += (row.get("basis", "abitazione"),)
        check(identity.setdefault(key, fields) == fields, "Verificare identità o superficie cambiata")
        match = (row["date"][:7], row["street"].casefold(), *fields[1:3], row["floor"])
        check(possible.setdefault(match, key) == key, "Possibile duplicato da verificare")
        check(by_key.setdefault((row["date"], key), row) == row, "Rilevazioni discordanti")
    return [{**row, "id": key} for (_, key), row in sorted(by_key.items())]


def build(rows):
    points, ph = services()
    micro = json.loads((DATA / "micro.json").read_bytes())
    items = observations(rows)
    check(items, "Registro vuoto")
    return {"geography": micro["period"], "streetsDate": micro["audit"]["civicsDate"],
            "pharmacyDate": ph["date"], "pharmacyTotal": ph["total"],
            "counts": {kind: len(values) for kind, values in sorted(points.items())},
            "streets": {s: locate(s, micro, points) for s in sorted({i["street"] for i in items})},
            "observations": items}


def coverage(data):
    """Report one row per listing and month, matching the public snapshot."""
    months = defaultdict(dict)
    for row in data["observations"]:
        months[row["date"][:7]][row["id"]] = row
    for month, snapshot in sorted(months.items()):
        for market in ("sale", "rent"):
            rows = [r for r in snapshot.values() if r["market"] == market]
            valid = [r for r in rows if r["commercial"] and not r.get("priceReview")]
            streets = {r["street"]: data["streets"][r["street"]] for r in rows}
            zones = Counter()
            for r in rows:
                z = streets[r["street"]]["zones"]
                zones[z[0] if len(z) == 1 else "indeterminata"] += 1
            yield {"month": month, "market": market, "listings": len(rows),
                   "sources": Counter(r["source"] for r in rows),
                   "comparable": Counter(r["source"] for r in valid),
                   "zones": zones,
                   "mapped": sum(bool(streets[r["street"]]["cells"]) for r in rows),
                   "unmappedStreets": sorted(s for s in streets if not streets[s]["cells"]),
                   "priceChecks": sorted(r["ref"] for r in rows if r.get("priceReview"))}


def scout(path, archive):
    """Read agency exports or syndication files without querying listing pages."""
    known = {link(row["url"]) for row in archive}
    if path.suffix == ".jsonl":
        incoming = read_rows(path)
        # Re-check all identities together before proposing any append.
        observations(archive + incoming)
        existing = {dump(sorted(r.items())) for r in archive}
        for row in incoming:
            marker = dump(sorted(row.items()))
            if marker not in existing:
                print(dump(row))
                existing.add(marker)
        return
    root = ElementTree.parse(path).getroot()
    seen = set()
    for item in root.iter():
        if item.tag.split("}")[-1] not in {"loc", "link"}:
            continue
        url = (item.get("href") or item.text or "").strip()
        try:
            canonical = link(url)
        except ValueError:
            continue
        if canonical not in seen:
            print(dump({"url": url, "review": "ricontrolla" if canonical in known else "nuovo"}))
            seen.add(canonical)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    mode = cli.add_mutually_exclusive_group()
    mode.add_argument("--scout", type=Path, help="Feed XML o osservazioni JSONL, solo proposte su stdout")
    mode.add_argument("--pharmacies", type=Path, help="Ritaglia il dashboard AgID locale")
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--coverage", action="store_true", help="Copertura per mese e mercato")
    args = cli.parse_args()
    if args.pharmacies:
        PHARMACIES.write_text(dump(extract_pharmacies(args.pharmacies)) + "\n")
    elif args.coverage:
        for report in coverage(build(read_rows(ARCHIVE))):
            print(dump(report))
    elif args.scout:
        scout(args.scout, read_rows(ARCHIVE))
    else:
        text = dump(build(read_rows(ARCHIVE))) + "\n"
        if args.check:
            check(OUTPUT.read_text() == text, "Rigenerare offerte.json")
        else:
            OUTPUT.write_text(text)
