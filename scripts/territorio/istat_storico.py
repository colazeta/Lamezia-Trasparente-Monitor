"""Rigenera il profilo comunale ISTAT 8milaCensus e verifica le tavole originali."""

import argparse
import csv
import hashlib
import io
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parents[2]
CSV = ROOT / "data/curated/territorio/istat-storico-079160.csv"
OUTPUT = ROOT / "artifacts/lamezia-trasparente/src/data/istat-storico.json"
YEARS = [1991, 2001, 2011]
TABLE = "https://ottomilacensus.istat.it/sottotema/079/079160/{}/"
# Revisione esplicita dell'estratto anche in caso di rettifiche alla fonte.
DIGEST = "f25d4d531127a56fe73ec3be6778fcdfec35020a4d593c3fff5d084379e9ddd2"


def number(value):
    if not re.fullmatch(r"[0-9]+(?:[.,][0-9])?", value or ""):
        raise ValueError(f"Dato assente o formato inatteso: {value!r}")
    return int(value) if value.isdigit() else float(value.replace(",", "."))


def build(source):
    items = {}
    seen = set()
    for row in csv.DictReader(io.StringIO(source)):
        code = row["id"]
        key = (row["table"], row["istat_label"])
        if code in items or key in seen or not re.fullmatch(r"[a-z0-9-]+", code):
            raise ValueError(f"Riga duplicata o identificativo non valido: {code}")
        seen.add(key)
        values = [number(row[str(year)]) for year in YEARS]
        if values[-1] != number(row["check2011"]):
            raise ValueError(f"Controllo comunale 2011 fallito: {code}")
        if row["unit"] == "%" and max(values) > 100:
            raise ValueError(f"Percentuale superiore a 100: {code}")
        if code == "residenti" and any(type(v) is not int or v == 0 for v in values):
            raise ValueError("Totale residenti non valido")
        items[code] = {
            **{k: row[k] for k in ("id", "group", "label", "unit", "description")},
            "url": TABLE.format(row["table"]),
            "sourceLabel": row["istat_label"],
            "values": values,
        }
    if len(items) != 20:
        raise ValueError("Estratto incompleto")
    for key in ("occupazione", "disoccupazione"):
        for i, year in enumerate(YEARS):
            a, b = [items[f"{key}-{sex}"]["values"][i] for sex in ("donne", "uomini")]
            if not min(a, b) <= items[key]["values"][i] <= max(a, b):
                raise ValueError(f"Tasso incoerente con le componenti: {key}, {year}")
    digest = hashlib.sha256(source.encode()).hexdigest()
    if digest != DIGEST:
        raise ValueError("Estratto modificato. Verificare fonti, dati e impronta prima della pubblicazione.")
    return {
        "id": "istat-8milacensus-079160",
        "scope": "comune",
        "code": "079160",
        "name": "Lamezia Terme",
        "boundaries": 2011,
        "years": YEARS,
        "source": "ISTAT · 8milaCensus",
        "url": "https://www.istat.it/notizia/8milacensus/",
        "reportUrl": "https://ottomilacensus.istat.it/fileadmin/report/079/report_079160.pdf",
        "license": "CC BY 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/4.0/deed.it",
        "acquired": "2026-12-12",
        "method": "Selezione e riformattazione delle tavole comunali storiche da copie indicizzate.",
        "sha256": digest,
        "indicators": list(items.values()),
    }


class CensusPage(HTMLParser):
    """Acquisizione conservativa. Un cambio di intestazioni richiede nuova verifica."""

    def __init__(self):
        super().__init__()
        self.lines = []
        self.line = []

    def handle_data(self, data):
        self.line.append(data)

    def handle_starttag(self, tag, attrs):
        if tag in {"h1", "h2", "h3", "tr"}:
            self.line = []

    def handle_endtag(self, tag):
        if tag in {"td", "th"}:
            self.line.append(" ")
        if tag in {"h1", "h2", "h3", "tr"}:
            self.lines.append(" ".join("".join(self.line).split()))
            self.line = []


def read_table(html, items):
    page = CensusPage()
    page.feed(html)
    page.close()
    lines = page.lines
    start = lines.index("INDICATORI AI CONFINI DEL 2011")
    if "Lamezia Terme" not in lines[:start]:
        raise ValueError("Comune errato")
    year_header = lines.index("Indicatore 1991 2001 2011", start)
    comparison = lines.index("CONFRONTI TERRITORIALI AL 2011", year_header)
    city_header = lines.index("Indicatore Lamezia Terme Calabria Italia", comparison)

    def extract(rows, label):
        matches = [parts[1:] for row in rows if (parts := row.rsplit(" ", 3))[0] == label]
        if len(matches) != 1 or len(matches[0]) != 3:
            raise ValueError(f"Riga assente, incompleta o duplicata: {label}")
        return [number(value) for value in matches[0]]

    for item in items:
        label = item["sourceLabel"]
        values = extract(lines[year_header + 1:comparison], label)
        check = extract(lines[city_header + 1:], label)[0]
        if values != item["values"] or values[-1] != check:
            raise ValueError(f"Rettifica da esaminare: {label} {values}, controllo 2011 {check}")


def verify_online(document):
    tables = {}
    for indicator in document["indicators"]:
        tables.setdefault(indicator["url"], []).append(indicator)
    for url, indicators in tables.items():
        try:
            with urlopen(url, timeout=20) as response:
                if response.geturl() != url or response.headers.get_content_type() != "text/html":
                    raise ValueError("URL o tipo di contenuto inatteso")
                read_table(response.read().decode("utf-8"), indicators)
        except (OSError, ValueError) as error:
            raise SystemExit(f"Tavola non verificata: {url} · {error}. JSON invariato.") from error


def publish(document, output):
    # Sostituzione atomica solo dopo aver scritto l'intero file nella stessa directory.
    payload = json.dumps(document, indent=2, ensure_ascii=False, allow_nan=False) + "\n"
    tmp = NamedTemporaryFile(dir=output.parent, delete=False, mode="w", encoding="utf-8")
    path = Path(tmp.name)
    try:
        with tmp:
            tmp.write(payload)
        path.chmod(0o644)
        path.replace(output)
    finally:
        path.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verifica il JSON senza riscriverlo")
    parser.add_argument("--online", action="store_true", help="Confronta anche le tavole ISTAT")
    options = parser.parse_args()
    document = build(CSV.read_text(encoding="utf-8"))
    if options.online:
        verify_online(document)
    if options.check:
        if json.loads(OUTPUT.read_text(encoding="utf-8")) != document:
            raise ValueError("Il JSON differisce dai dati validati")
    else:
        publish(document, OUTPUT)
    print("ISTAT 079160 · 20 indicatori comunali × 3 censimenti · verifica superata")


if __name__ == "__main__":
    main()
