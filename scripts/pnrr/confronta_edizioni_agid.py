"""Compare two local, original AgID municipal ReGiS extracts without merging payment editions."""
import argparse
import hashlib
import json
import re
from collections import Counter
from decimal import Decimal
from pathlib import Path

SOURCE = "https://cruscotto-italia.dati.gov.it/data/pnrr/079160.json"
FIELDS = (
    "titolo", "missione", "componente", "submisura", "submisura_descrizione",
    "soggetto_attuatore", "finanziamento_pnrr", "finanziamento_totale",
    "stato_avanzamento", "fase_iter", "stato_fase_iter", "data_inizio_prevista",
    "data_inizio_effettiva", "data_fine_prevista", "data_fine_effettiva",
)

def require(condition, message):
    if not condition:
        raise ValueError(message)

def read(raw):
    obj = json.loads(raw)
    require(obj["codice_istat"] == "079160" and "ReGiS" in obj["fonte"], "Fonte o comune inattesi")
    rows = {}
    for item in obj["progetti"]:
        cup = item["cup"]
        require(re.fullmatch(r"[A-Z]\d{2}[A-Z]\d{11}", cup) and cup not in rows, f"CUP non valido o duplicato: {cup}")
        require(item["soggetto_attuatore"] == "COMUNE DI LAMEZIA TERME", f"Attuatore inatteso: {cup}")
        require(all(k in item for k in FIELDS), f"Campo mancante: {cup}")
        a, b = [Decimal(str(item[k])) for k in ("finanziamento_pnrr", "finanziamento_totale")]
        require(a.is_finite() and b.is_finite() and 0 <= a <= b, f"Importi incoerenti: {cup}")
        rows[cup] = {k: item[k] for k in FIELDS}
    require(rows and len(rows) == obj["kpi"]["n_progetti"], "Numero progetti incoerente")
    statuses = Counter(x["stato_avanzamento"] for x in rows.values())
    require(statuses["Concluso"] == obj["kpi"]["n_concluso"] and statuses["In Corso"] == obj["kpi"]["n_in_corso"]
            and sum(v for k,v in statuses.items() if k not in ("Concluso", "In Corso")) == obj["kpi"]["n_altro"], "Stati incoerenti")
    for field, key in (("finanziamento_pnrr", "totale_finanziamento_pnrr"), ("finanziamento_totale", "totale_finanziamento_globale")):
        require(sum(Decimal(str(x[field])) for x in rows.values()) == Decimal(str(obj["kpi"][key])), f"Totale incoerente: {field}")
    return obj, rows

def compare(before, after):
    old, a = read(before)
    new, b = read(after)
    require(re.fullmatch(r"\d{4}-\d{2}-\d{2}", old["data_estrazione"]) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", new["data_estrazione"]) and
            old["data_estrazione"] < new["data_estrazione"], "Edizioni non crescenti")
    def edition(obj, raw):
        kpi = obj["kpi"]
        return {"date": obj["data_estrazione"], "sha256": hashlib.sha256(raw).hexdigest(),
                "projects": kpi["n_progetti"], "concluded": kpi["n_concluso"],
                "inProgress": kpi["n_in_corso"], "other": kpi["n_altro"],
                "fundedPnrr": kpi["totale_finanziamento_pnrr"], "fundedTotal": kpi["totale_finanziamento_globale"]}
    changes = []
    for cup in sorted(a.keys() & b.keys()):
        fields = {k: {"previous": a[cup][k], "current": b[cup][k]} for k in FIELDS if a[cup][k] != b[cup][k]}
        if fields:
            changes.append({"cup": cup, "fields": fields})
    return {"schemaVersion": 1, "source": SOURCE, "publisher": "AgID · Cruscotto Italia",
            "origin": "Italia Domani / Sistema ReGiS", "licence": "CC BY 4.0", "municipalityIstat": "079160",
            "previous": edition(old, before), "current": edition(new, after),
            "addedCups": sorted(b.keys() - a.keys()), "removedCups": sorted(a.keys() - b.keys()),
            "changes": changes, "projects": [{"cup": cup, **row} for cup,row in sorted(b.items())],
            "limitation": "Edizioni amministrative distinte dal registro comunale, da OpenCUP e dai pagamenti ReGiS. Stati, fasi e importi sono quelli della fonte; non sono verifiche di lavori conclusi, liquidazioni o revoche."}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("previous", type=Path)
    parser.add_argument("current", type=Path)
    args = parser.parse_args()
    print(json.dumps(compare(args.previous.read_bytes(), args.current.read_bytes()), ensure_ascii=False, indent=2))
