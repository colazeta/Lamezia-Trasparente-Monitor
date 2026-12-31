"""Audit the federated AgID data against two local registers, never overwrite them."""
import argparse
import hashlib
import json
import re
from collections import Counter, defaultdict
from decimal import Decimal
from pathlib import Path

SOURCE = "https://cruscotto-italia.dati.gov.it/data/dashboard/079160.json"
AREA = "079160"
ENTITY = "00301390795"
ETL = "https://github.com/AgID/cruscotto-italia/blob/250df04201aadb378a77f5893cdbbdc6bc5a67ea/etl/sources/bdap.py"
MONEY_FIELDS = ("costo_eff","costo_prev","fin_statali","fin_europei","fin_enti_terr","fin_privati","fin_altri")

def require(ok, message):
    if not ok:
        raise ValueError(message)

def cup(value):
    return isinstance(value,str) and re.fullmatch(r"[A-Z]\d{2}[A-Z]\d{11}", value)

def amount(x):
    v=Decimal(str(x))
    require(v.is_finite() and v>=0, "Importo fonte non valido")
    return v

def local_index(items, key):
    index=defaultdict(list)
    for it in items:
        if it.get("cup"):
            require(cup(it["cup"]), "CUP locale non valido")
            index[it["cup"]].append(it[key])
    return index

def compare(raw, programme, municipal):
    d=json.loads(raw); p=json.loads(programme); m=json.loads(municipal)
    a=d["anac"]; o=d["opere"]
    require(a["istat"]==AREA and a["buyer_name"]=="COMUNE DI LAMEZIA TERME"
            and o["istat_code"]==AREA and o["codice_fiscale"]==ENTITY
            and p["municipalityTaxId"]==ENTITY, "Perimetro comunale incoerente")
    categories=a["cpv"]
    require(len(categories)==a["distinct_cpv"]==len(set(z["code"] for z in categories)),
            "CPV non univoci")
    require(sum(z["count"] for z in categories)==a["count"], "Conteggio ANAC incoerente")
    require(sum(amount(z["importo"]) for z in categories)==amount(a["importo_totale"]),
            "Importo ANAC incoerente")
    require(a["finestra_da"]<=a["first_award_date"][:10]<=a["last_award_date"][:10]<=a["finestra_a"],
            "Finestra ANAC incoerente")
    grouped=defaultdict(list)
    for row in o["progetti"]:
        require(cup(row["cup"]), "CUP BDAP non valido")
        require(all(k in row for k in MONEY_FIELDS), "Campo fonte mancante")
        for k in MONEY_FIELDS:
            amount(row[k])
        grouped[row["cup"]].append(row)
    require(grouped and len(o["progetti"])==o["n_progetti"], "Numero righe BDAP incoerente")
    works=local_index(p["works"],"cui")
    purchases=local_index(p["purchases"],"cui")
    pnrr=local_index(m["projects"],"source_id")
    matches=[]
    for k in sorted(grouped):
        rows=grouped[k]
        entry={"cup":k,"sourceRows":len(rows),"sourceCupStates":sorted({v["stato"] for v in rows}),
               "programmeWorksCui":sorted(works.get(k,[])),"programmePurchasesCui":sorted(purchases.get(k,[])),
               "municipalPnrrSourceIds":sorted(pnrr.get(k,[]))}
        if len(rows)>1:
            entry["differingSourceFields"]=sorted(key for key in rows[0] if any(r[key]!=rows[0][key] for r in rows[1:]))
        matches.append(entry)
    current=o["progetti"]
    return {
        "schemaVersion":1,"municipalityIstat":AREA,"source":SOURCE,"federator":"AgID · Cruscotto Italia",
        "sourceDashboardGeneratedAt":d["_generated_at"],"sourceDashboardEtlVersion":d["_etl_version"],
        "sourceDashboardSha256":hashlib.sha256(raw).hexdigest(),
        "programmeSha256":hashlib.sha256(programme).hexdigest(),
        "municipalPnrrSha256":hashlib.sha256(municipal).hexdigest(),
        "anac":{"primarySource":"ANAC · BDNCP, aggiudicazioni e CIG","license":"CC BY 4.0",
                "windowFrom":a["finestra_da"],"windowTo":a["finestra_a"],"firstAwardDate":a["first_award_date"],
                "lastAwardDate":a["last_award_date"],"qualifyingAwards":a["count"],"includedAmount":a["importo_totale"],
                "distinctCpv":a["distinct_cpv"],"sourceExcludedCount":a["count_anomalie"],"sourceExcludedAmount":a["importo_anomalie"],
                "cpv":categories,
                "limitation":"Aggregato per CIG comunicato e CPV; non contiene il registro CIG individuale. Nessuna deduzione su pagamenti, irregolarità o copertura integrale."},
        "bdap":{"primarySource":o["_source"],"license":"CC BY 4.0","dataDownloadedAt":o["_data_download"],
                "sourceFilter":o["_filter"],"sourceEtlVersion":o["_etl_version"],"etlMethod":ETL,
                "sourceRows":len(current),"distinctCups":len(grouped),"multiRowCups":sum(len(v)>1 for v in grouped.values()),
                "sourceCupStatesByRow":dict(Counter(v["stato"] for v in current)),
                "sentinelEndValidityRows":sum(v["data_fine"]=="9999-12-31" for v in current),
                "zeroEffectiveCostRows":sum(v["costo_eff"]==0 for v in current),
                "zeroPlannedCostRows":sum(v["costo_prev"]==0 for v in current),
                "matchesProgrammeWorks":len(grouped.keys()&works.keys()),
                "matchesProgrammePurchases":len(grouped.keys()&purchases.keys()),
                "matchesMunicipalPnrr":len(grouped.keys()&pnrr.keys()),
                "notInComparedRegisters":len(grouped.keys()-(works.keys()|purchases.keys()|pnrr.keys())),
                "records":matches,
                "limitation":"Il filtro è quello del fornitore; stato, date di validità CUP e valori non provano avanzamento lavori. Il suo ETL converte i null economici in zero e conserva righe multiple. Non effettuare somme di costi o finanziamenti senza riconciliare il significato delle righe."},
    }

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("dashboard",type=Path);p.add_argument("programme",type=Path);p.add_argument("municipal",type=Path)
    a=p.parse_args()
    print(json.dumps(compare(a.dashboard.read_bytes(),a.programme.read_bytes(),a.municipal.read_bytes()),ensure_ascii=False,indent=2))
