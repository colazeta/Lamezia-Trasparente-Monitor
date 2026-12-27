"""Vivere Lamezia. Controlla la posizione delle sedi e cerca un indirizzo, senza rete.

    python scripts/vivere/luoghi.py                        controlla vivere.json
    python scripts/vivere/luoghi.py "Via Aspromonte" 5     cerca un indirizzo

L'Archivio nazionale dei numeri civici (ANNCSU) porta la stessa via in più
quartieri e a volte la colloca in quello sbagliato: qui serve come riscontro.
"""
import argparse
import csv
import json
import math
import re
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DATA = ROOT / "artifacts/lamezia-trasparente/src/data/vivere.json"
REGISTRY = ROOT / "data/raw/geo/anncsu_lamezia_indirizzario_20260602.csv"
# Quanto ci si può fidare del punto: la sede, la piazza, la via, oppure solo la zona.
PRECISION = ("sede", "piazza", "strada", "zona")
# Centro e raggio in metri entro cui deve cadere una sede del quartiere.
AREAS = {
    "Nicastro": (38.9740, 16.3180, 2300),
    "Sambiase": (38.9668, 16.2825, 1300),
    "Sant’Eufemia": (38.9202, 16.2525, 1500),
    "Sant’Eufemia Vetere": (38.9360, 16.2360, 1200),
    "Marinella": (38.92365, 16.21855, 1000),
    "Stretto": (38.910676, 16.329581, 700),
    "Savutano": (38.9550, 16.2830, 700),
    "Zangarona": (38.9704, 16.3432, 700),
    "Carrà Cosentino": (38.9350, 16.2890, 700),
}
FAR = 250


def metres(a, b):
    return math.hypot((a[0] - b[0]) * 111195,
                      (a[1] - b[1]) * 111195 * math.cos(math.radians(38.96)))


def area_of(point):
    near = [(metres(point, c[:2]) / c[2], name) for name, c in AREAS.items()]
    ratio, name = min(near)
    return name if ratio <= 1 else None


def plain(s):
    s = unicodedata.normalize("NFD", s.replace("’", "'"))
    return re.sub(r"[^A-Z0-9]+", " ", "".join(c for c in s if not unicodedata.combining(c)).upper()).strip()


def registry(path=REGISTRY):
    rows = {}
    with open(path, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f, delimiter=";"):
            point = tuple(float(r[k].replace(",", ".")) for k in ("COORD_Y_COMUNE", "COORD_X_COMUNE"))
            rows.setdefault(plain(r["ODONIMO"]), []).append((point, r["CIVICO"] + r["ESPONENTE"]))
    return rows


def split_address(address):
    """«Piazza Stocco 8/10» → («PIAZZA STOCCO», «8»)."""
    m = re.match(r"(.*?)(?:\s+(\d+)(?:/\d+)?)?$", address.strip())
    return plain(m[1]), m[2]


def clusters(rows):
    """Tratti distinti che portano lo stesso nome, dal più ricco di civici."""
    found = []
    for row in rows:
        hits = [c for c in found if any(metres(row[0], other[0]) < FAR for other in c)]
        merged = [row] + [r for c in hits for r in c]
        found = [c for c in found if c not in hits] + [merged]
    return sorted(found, key=len, reverse=True)


def lookup(address, book):
    street, number = split_address(address)
    names = [n for n in book if n == street]
    if not names:
        # «Via Pirandello» nel registro è «Via Luigi Pirandello».
        words = street.split()
        names = [n for n in book if words and n.split()[0] == words[0] and set(words) <= set(n.split())]
    out = []
    for name in names:
        for group in clusters(book[name]):
            exact = next((p for p, n in group if number and n == number), None)
            centre = tuple(round(sum(p[i] for p, _ in group) / len(group), 6) for i in (0, 1))
            out.append(dict(street=name, civics=len(group), centre=centre, exact=exact,
                            area=area_of(exact or centre)))
    return out


def check_place(key, v):
    """Regole che bloccano la pubblicazione."""
    if "point" not in v:
        if "precision" in v or "geoSource" in v:
            raise ValueError(f"{key} · posizione senza coordinate")
        return
    if v.get("precision") not in PRECISION:
        raise ValueError(f"{key} · precisione del punto mancante")
    if v["area"] not in AREAS:
        raise ValueError(f"{key} · quartiere non riconosciuto")
    lat, lon, radius = AREAS[v["area"]]
    away = metres(v["point"], (lat, lon))
    if away > radius:
        raise ValueError(f"{key} · punto a {away:.0f} m dal centro di {v['area']}")


def review(places, book):
    """Riscontro con l'indirizzario: segnala, non blocca."""
    notes = []
    for key, v in places.items():
        if "point" not in v:
            notes.append(dict(place=key, reason="senza posizione"))
            continue
        if not v.get("address") or v["precision"] == "zona":
            continue
        found = lookup(v["address"], book)
        if not found:
            continue
        gap = min(min(metres(v["point"], p) for p, _ in book[f["street"]]) for f in found)
        if gap > FAR:
            notes.append(dict(place=key, reason=f"l'indirizzario colloca {v['address']} a {gap:.0f} m",
                              registry=found[0]["centre"], area=found[0]["area"]))
    return notes


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("address", nargs="?", help="indirizzo da cercare nell'indirizzario")
    parser.add_argument("number", nargs="?", default="")
    args = parser.parse_args()
    book = registry()
    if args.address:
        found = lookup(f"{args.address} {args.number}".strip(), book)
        for f in found:
            point = f["exact"] or f["centre"]
            print(f"{f['street']} · {f['civics']} civici · {f['area'] or 'fuori dai quartieri noti'} · "
                  f"{point[0]}, {point[1]} · {'civico esatto' if f['exact'] else 'centro del tratto'}")
        if len(found) != 1:
            print("Nessun riscontro" if not found else "Più tratti con lo stesso nome", "· serve una seconda fonte")
        return
    places = json.loads(DATA.read_text())["places"]
    for key, v in places.items():
        check_place(key, v)
    print(sum("point" in v for v in places.values()), "sedi su", len(places), "con posizione")
    for note in review(places, book):
        print(" ·", note["place"], "·", note["reason"])


if __name__ == "__main__":
    main()
