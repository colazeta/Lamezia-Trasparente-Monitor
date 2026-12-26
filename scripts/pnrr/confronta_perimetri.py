"""Confronta l'estratto comunale AgID con le schede locali senza modificarle."""
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "artifacts/lamezia-trasparente/src/data/generated"
URL = "https://cruscotto-italia.dati.gov.it/data/pnrr/079160.json"


def index(rows):
    out = {}
    for row in rows:
        key = row["cup"]
        if not re.fullmatch(r"[A-Z]\d\d[A-Z]\d{11}", key) or key in out:
            raise ValueError(f"CUP assente, non valido o duplicato: {key}")
        out[key] = row
    if not out:
        raise ValueError("Archivio vuoto")
    return out


def report(raw, local, national):
    agid = json.loads(raw)
    if agid["codice_istat"] != "079160" or agid["kpi"]["n_progetti"] != len(agid["progetti"]):
        raise ValueError("Comune o consistenza dell'estratto inattesi")
    a, b, c = index(agid["progetti"]), index(local["projects"]), index(national["projects"])
    if national["referenceDate"] != agid["data_estrazione"]:
        raise ValueError("Allineare le edizioni nazionali prima del confronto")
    print("# PNRR · confronto per CUP a Lamezia Terme\n")
    print(f'[Comune]({local["metadata"]["source_url"]}), copia del {local["metadata"]["materialized_at"][:10]}. '
          f'[Cruscotto Italia]({URL}), AgID, CC BY 4.0, Italia Domani / ReGiS del {agid["data_estrazione"]}. '
          'Verifica nazionale con [Progetti e pagamenti](pnrr-pagamenti.md).\n')
    print(f'{len(a)} CUP nell’estratto comunale AgID, {len(b)} sul portale del Comune, '
          f'{len(a.keys() & b.keys())} in entrambi. La tabella riporta solo le differenze.\n')
    print('| Solo in | CUP | Attuatore | Intervento o misura | Importo della fonte (€) | Riscontro nazionale¹ |')
    print('|---|---|---|---|---:|---|')
    for cup in sorted(a.keys() ^ b.keys()):
        x = a.get(cup) or b[cup]
        if cup in a:
            origin, lead, name, amount = "AgID", x["soggetto_attuatore"], x["submisura_descrizione"], x["finanziamento_totale"]
            check = "Fuori dal confronto"
        else:
            origin, lead, name, amount = "Comune", x["attuatore"], x["title"], x["amount_eur"]
            check = "Presente" if cup in c else "Nessuna corrispondenza"
            if x.get("sub_attuatore"):
                lead += " · subattuatore " + x["sub_attuatore"]
            cup = f'[{cup}]({x["source_url"]})'
        money = "—" if amount is None else f"{amount:,.2f}".translate(str.maketrans(",.", ".,"))
        print("| " + " | ".join(str(s).replace("|", "&#124;").replace("\n", " ") for s in
                               (origin, cup, lead, name, money, check)) + " |")
    print("\n¹ La verifica nazionale già disponibile riguarda solo i CUP del portale. "
          "Una scheda nazionale può essere presente anche se manca una riga di pagamento. "
          "L’importo comunale e il finanziamento totale AgID hanno perimetri distinti. "
          "Non sommarli. L’assenza da un elenco non dimostra revoca o ritardo.\n")
    print("Per aggiornare il confronto, scaricare l’estratto AgID e lanciare dalla radice "
          "`python3 scripts/pnrr/confronta_perimetri.py 079160.json`. Controllare edizioni, attuatori e differenze "
          "prima di sostituire la tabella. Nessuna sovrascrittura delle schede OpenCUP.\n")
    print("SHA-256 dell’estratto AgID `" + hashlib.sha256(raw).hexdigest() + "`.")


if __name__ == "__main__":
    report(Path(sys.argv[1]).read_bytes(), json.loads((DATA / "lameziaPnrrProjects.json").read_text()),
           json.loads((DATA / "pnrrPagamenti.json").read_text()))
