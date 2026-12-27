"""Estrae il comune di Lamezia dal file originale del Rapporto SNPA 50/2026."""

import argparse
import hashlib
import io
import json
import math
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.parse import quote
from xml.etree import ElementTree as ET
from zipfile import ZipFile

import fonti_atlante

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "artifacts/lamezia-trasparente/src/data/suolo-snpa.json"
BASE = "https://www.snpambiente.it/wp-content/uploads/2026/10/"
DOWNLOAD = BASE + "consumo_suolo_2026_dati_principali-1.xlsx"
PREVIEW = "https://view.dati.gov.it/files/" + quote(DOWNLOAD, safe="") + "/stream"
SHA256 = "716e884e4249c6585b0d5d869a2dc76fd1c7bb14205a2e54e8d56e867b8cf3bd"
NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
YEARS = [2006, 2012, *range(2015, 2026)]


def municipality(content):
    # La posizione del foglio è fissata solo per questa specifica edizione.
    if hashlib.sha256(content).hexdigest() != SHA256:
        raise ValueError("File diverso dall'edizione verificata. Riesaminare fonte e struttura.")
    with ZipFile(io.BytesIO(content)) as xlsx:
        sheets = ET.fromstring(xlsx.read("xl/workbook.xml")).find(NS + "sheets")
        if sheets[1].get("name") != "Comuni_2006_2025":
            raise ValueError("Foglio dei comuni inatteso")
        strings = ["".join(si.itertext()) for si in ET.fromstring(xlsx.read("xl/sharedStrings.xml"))]
        matches = []
        with xlsx.open("xl/worksheets/sheet2.xml") as sheet:
            for _, row in ET.iterparse(sheet):
                if row.tag != NS + "row":
                    continue
                code = row[0].findtext(NS + "v")
                if row.get("r") == "1":
                    headers = [strings[int(c.findtext(NS + "v"))] for c in row]
                elif code == "79160":
                    values = [c.findtext(NS + "v") for c in row]
                    if len(values) != len(headers) or strings[int(values[1])] != "Lamezia Terme":
                        raise ValueError("Riga comunale incompleta o comune diverso")
                    matches.append(dict(zip(headers, values)))
                row.clear()
        if len(matches) != 1:
            raise ValueError("La chiave comunale deve identificare una sola riga")
        return matches[0]


def build(row):
    def value(key):
        n = float(row[key])
        if not math.isfinite(n):
            raise ValueError(f"Valore non finito: {key}")
        return n

    hectares = value("Suolo consumato 2025 [ettari]")
    percent = value("Suolo consumato 2025 [%]")
    if hectares <= 0 or not 0 < percent <= 100:
        raise ValueError("Superficie o percentuale fuori intervallo")
    periods = []
    for start, end in zip(YEARS, YEARS[1:]):
        suffix = f" {start}-{end} [ettari]"
        net = value("Incremento netto" + suffix)
        gross = value("Incremento lordo" + suffix)
        restored = value("Ripristino" + suffix)
        if min(gross, restored) < 0 or not math.isclose(net, gross - restored, abs_tol=0.010001):
            raise ValueError(f"Bilancio incoerente nel periodo {start}–{end}")
        periods.append({"from": start, "to": end, "net": net, "gross": gross, "restored": restored})
    return {
        "id": "snpa-suolo-079160-2026",
        "scope": "comune",
        "code": "079160",
        "source": "ISPRA · SNPA",
        "url": "https://www.snpambiente.it/pubblicazioni/report-snpa/consumo-di-suolo-ecosistemi-urbani-e-stato-del-territorio-edizione-2026/",
        "downloadUrl": DOWNLOAD,
        "reportUrl": BASE + "Rapporto_consumo_suolo_2026.pdf#page=5",
        "license": "CC BY 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/4.0/deed.it",
        "method": "Selezione dei dati comunali e conversione in JSON da parte di Lamezia Trasparente.",
        "acquired": "2026-12-12",
        "sha256": SHA256,
        "edition": 2026,
        "year": 2025,
        "hectares": hectares,
        "percent": percent,
        "periods": periods,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--xlsx", type=Path, help="Usa una copia locale del file SNPA")
    parser.add_argument("--check", action="store_true", help="Confronta senza scrivere")
    args = parser.parse_args()
    if args.xlsx:
        content = args.xlsx.read_bytes()
    else:
        content, _ = fonti_atlante.verified("SNPA", DOWNLOAD, PREVIEW, SHA256)
    document = build(municipality(content))
    if args.check:
        if document != json.loads(OUTPUT.read_text(encoding="utf-8")):
            raise SystemExit("Il JSON differisce dalla fonte")
    else:
        with NamedTemporaryFile(dir=OUTPUT.parent, delete=False, mode="w", encoding="utf-8") as tmp:
            path = Path(tmp.name)
            try:
                json.dump(document, tmp, ensure_ascii=False, indent=2, allow_nan=False)
                tmp.write("\n")
                tmp.close()
                path.chmod(0o644)
                path.replace(OUTPUT)
            finally:
                path.unlink(missing_ok=True)
    print("SNPA · 079160 · 12 intervalli di consumo di suolo verificati")


if __name__ == "__main__":
    main()
