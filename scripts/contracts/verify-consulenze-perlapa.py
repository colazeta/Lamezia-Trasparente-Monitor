"""Confronta l'estratto con PerlaPA. Non salva risposte integrali o nomi nei log."""
import datetime as dt
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

SNAPSHOT = (Path(__file__).resolve().parents[2] /
            "artifacts/lamezia-trasparente/src/lib/incarichiConsulenze.perla.json")
API = "https://adp-api.perlapa.gov.it/api/public/incarichi/incarichiConsulente"


def load_year(year):
    page = 1
    seen = 0
    while True:
        params = dict(pageNumber=page, pageSize=100, AnnoConferimento=year,
                      CodiceUnivocoPa="DFP00011199", OrderBy="DataCreazione", Ascending="true")
        with urlopen(f"{API}?{urlencode(params)}", timeout=30) as response:
            meta = json.loads(response.headers["Pagination"])
            data = json.load(response)
        if not isinstance(data, list) or meta["currentPage"] != page:
            raise ValueError(f"{year} pagina {page} inattesa")
        seen += len(data)
        yield from data
        if page >= meta["totalPages"]:
            if seen != meta["totalItems"]:
                raise ValueError(f"{year} risposta incompleta")
            return
        page += 1


def verify(snapshot):
    expected = {row["id"]: row for row in snapshot["rows"]}
    if len(expected) != len(snapshot["rows"]):
        raise ValueError("ID ripetuti nell’estratto")
    observed = set()
    changed = False
    for year in snapshot["years"]:
        count = 0
        for item in load_year(year):
            key = item["idIncarico"]
            if (item["soggettoDichiarante"] != "Comune di Lamezia Terme" or
                    item["annoConferimento"] != year or key in observed):
                raise ValueError(f"{year} ente, anno o ID inatteso")
            count += 1
            observed.add(key)
            row = expected.get(key)
            if not row:
                print(year, key, "nuovo incarico da valutare")
                changed = True
                continue
            date = dt.datetime.fromtimestamp(int(item["dataConferimento"]) / 1000, dt.timezone.utc)
            if date.year != year:
                raise ValueError(f"{year} data di conferimento incoerente")
            fields = dict(date=date.date().isoformat(), reference=item["estremiIncarico"],
                          name=None if item.get("anonimizzato") is not False else item.get("soggettoPercettore"),
                          amount=item.get("compenso"))
            for field, value in fields.items():
                if row[field] != value:
                    print(year, key, field, "da rivedere")
                    changed = True
        print(year, count, "schede")
    for key in sorted(expected.keys() - observed):
        print(key, "assenza da verificare")
        changed = True
    if changed:
        raise SystemExit("Rivedere il campione prima di ripubblicare.")


if __name__ == "__main__":
    verify(json.loads(SNAPSHOT.read_text(encoding="utf-8")))
