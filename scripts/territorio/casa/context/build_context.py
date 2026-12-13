"""Rebuild the housing atlas economic context offline with Python 3."""
import csv
import json
from pathlib import Path
from statistics import mean

HERE = Path(__file__).resolve().parent
SOURCES = {
    "foi": "https://rivaluta.istat.it/Rivaluta/Widget/tavoleWidget.jsp",
    "foiCopy": "https://tno.camcom.it/sites/default/files/allegati/Studi-Prezzi/numeri-indici-FOI-mensili-1947-OTTOBRE-2026.pdf",
    "foiMethod": "https://www.istat.it/Notizia/Indice-Dei-Prezzi-Per-Le-Rivalutazioni-Monetarie/",
    "income": "https://www1.finanze.gov.it/finanze/analisi_stat/public/index.php?opendata=yes",
    "incomeMirror": "https://github.com/lorenzo-ruffino/redditi-italia-evoluzione/tree/f63beb3ecc406a90d09e0604012983e0b7141f7f/Input",
    "ipab": "https://www.istat.it/wp-content/uploads/2026/09/CS-abitazioni-Q22026.pdf",
    "ipabHistory": "https://www.istat.it/wp-content/uploads/2025/09/CS-abitazioni-Q22025.pdf",
    "ipabApi": "https://esploradati.istat.it/SDMXWS/rest/data/143_497/?format=csv",
    "taegApi": "https://data-api.ecb.europa.eu/service/data/MIR/M.IT.B.A2C.A.C.A.2250.EUR.N?format=csvdata",
    "taeg": "https://www.bancaditalia.it/pubblicazioni/moneta-banche/",
    "taegTerms": "https://www.bancaditalia.it/statistiche/condizioni-utilizzo/index.html",
}
NOTES = {
    "foi": "Istat · FOI Italia senza tabacchi, media su sei mesi completi, base 2025 = 100. Elaborazione Lamezia Trasparente.",
    "income": "MEF · Dipartimento delle Finanze, dati IRPEF comunali. Reddito imponibile annuo medio in euro per contribuente con imponibile, anno d’imposta. Discontinuità nel 2003 e nel 2007. Elaborazione Lamezia Trasparente.",
    "ipab": "Istat · IPAB Italia, tutte le abitazioni acquistate dalle famiglie, media annua in base 2025 = 100. Semestri calcolati come media semplice di due trimestri.",
    "ipabSud": "Istat · IPAB Sud e Isole, base 2025 = 100. Semestri calcolati come media semplice di due trimestri.",
    "taeg": "BCE e Banca d’Italia · Nuovi prestiti a famiglie e istituzioni senza fini di lucro per l’acquisto di abitazioni in Italia. TAEG percentuale nel mese di giugno o dicembre.",
}

def rows(name):
    with (HERE / name).open(encoding="utf-8-sig", newline="") as src:
        yield from csv.DictReader(src)

def add(data, key, value):
    if key in data or not value > 0:
        raise ValueError(f"Duplicate or invalid observation {key} {value}")
    data[key] = value

def contiguous(data, periods=1):
    keys = [int(k[:4]) * periods + (int(k[-1]) - 1 if periods > 1 else 0) for k in data]
    if sorted(keys) != list(range(min(keys), max(keys) + 1)):
        raise ValueError("Missing or repeated period")

def build():
    income, foi, ipab, sud, taeg = {}, {}, {}, {}, {}
    for row in rows("irpef.csv"):
        n, amount, year = int(row["frequency"]), int(row["amount_eur"]), row["year"]
        if n <= 0 or int(row["omitted"]) > 1 or (row["belfiore"] and int(row["rows"]) != 1):
            raise ValueError(row)
        add(income.setdefault(row["geo"], {}), year, round(amount / n, 2))
    for geo in income:
        contiguous(income[geo])
        if set(income[geo]) != set(income["Lamezia Terme"]):
            raise ValueError(f"Period mismatch for {geo}")
    for row in rows("foi.csv"):
        year = int(row["year"])
        values = [float(v) if v else None for v in list(row.values())[1:13]]
        if row["annual"] and abs(float(row["annual"]) - mean(values)) > 0.051:
            raise ValueError(f"FOI annual control failed for {year}")
        factor = (1.373 if year <= 2010 else 1) * (1.071 if year <= 2015 else 1) * (1.214 if year <= 2025 else 1)
        for half, sample in enumerate([values[:6], values[6:]], 1):
            if None not in sample and len(sample) == 6:
                add(foi, f"{year}-S{half}", round(mean(sample) / factor, 6))
    contiguous(foi, 2)
    for row in rows("taeg.csv"):
        add(taeg, row["period"], float(row["taeg_pct"]))
    contiguous(taeg, 2)
    series = {}
    for row in rows("ipab.csv"):
        key = row["period"]
        if key in series:
            raise ValueError("Duplicate IPAB period")
        series[key] = row
        if len(key) == 4:
            add(ipab, key, float(row["it_2025"]))
            add(sud, key, float(row["sud_isole_2025"]))
    sem, sem_sud, provisional = {}, {}, []
    for key in series:
        if key[-3:] not in ("-Q2", "-Q4"):
            continue
        semester = key[:4] + "-S" + str(int(key[-1]) // 2)
        pair = [series[key[:-1] + str(int(key[-1])-1)], series[key]]
        add(sem, semester, round(mean(float(r["it_2025"]) for r in pair), 2))
        add(sem_sud, semester, round(mean(float(r["sud_isole_2025"]) for r in pair), 2))
        if any("p" in (r["it_status"],r["sud_status"]) for r in pair):
            provisional.append(semester)
    for s in (ipab, sud):
        contiguous(s)
        if s["2025"] != 100:
            raise ValueError("Invalid 2025 reference")
    contiguous(sem, 2)
    contiguous(sem_sud, 2)
    return dict(foi=foi, income=income, ipab=ipab, ipabSud=sud, ipabSem=sem,
                ipabSudSem=sem_sud, ipabProvisional=provisional, taeg=taeg, sources=SOURCES, notes=NOTES)

if __name__ == "__main__":
    data = build()
    (HERE / "context.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n", encoding="utf-8")
    print("Validated", {k: len(v) for k, v in data.items()})
