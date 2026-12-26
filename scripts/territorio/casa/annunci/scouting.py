"""Repertorio di riferimenti. Nessun accesso di rete o importo dei portali."""
import argparse
from collections import Counter
from datetime import date, timedelta
import json
from pathlib import Path
import re

from rileva import DATA, HERE, check, dump, locate, read_rows, services

LOG = HERE / 'rimandi.jsonl'
PUBLIC = DATA / 'rimandi.json'
URL = re.compile(
    r'https://www\.(?:immobiliare\.it/annunci/[0-9]+/|casa\.it/immobili/[0-9]+/'
    r'|oikia\.it/annunci/[0-9]+/|wikicasa\.it/annuncio/[0-9]+'
    r'|trovacasa\.it/annunci/cz-tc-[0-9]+-[0-9]+)'
)
FIELDS = {'date', 'market', 'url', 'street', 'status'}


def latest(rows, roads):
    out = {}
    for row in rows:
        check(set(row) == FIELDS and all(isinstance(v, str) for v in row.values()), "Campi non previsti")
        day = date.fromisoformat(row['date'])
        check(day.isoformat() == row['date'] and day <= date.today(), "Data non valida")
        check(row['market'] in ('sale', 'rent') and row['status'] in
              ('indexed', 'withdrawn', 'duplicate', 'promoted', 'uncertain'), "Stato non valido")
        check(not row['street'] or row['street'] in roads, "Via estranea allo stradario")
        url = row['url']
        check(URL.fullmatch(url), "Serve l'URL canonico di una scheda, senza parametri")
        previous = out.get(url)
        if previous:
            check(previous['date'] < row['date'], "Data ripetuta o fuori ordine")
            check(previous['market'] == row['market'], "Possibile riuso del link")
            check(not (previous['street'] and row['street']) or previous['street'] == row['street'],
                  "Via cambiata, esaminare il collegamento")
        out[url] = row
    return list(out.values())


def build(rows):
    micro = json.loads((DATA / "micro.json").read_bytes())
    points, _ = services()
    index = latest(rows, micro["roads"])
    kept = [r for r in index if r['status'] == 'indexed']
    streets = {s: locate(s, micro, points) for s in sorted({r['street'] for r in kept})}
    return {'links': [{k: r[k] for k in ('date', 'market', 'url', 'street')} for r in kept],
            'streets': streets}


def plan(rows, today):
    # Revisit the oldest first. An absent hit alone never changes its status.
    due = (today - timedelta(days=28)).isoformat()
    for r in sorted(rows, key=lambda x: x['date']):
        if r['status'] == 'uncertain' or (r['status'] == 'indexed' and r['date'] <= due):
            yield {'review': r['url'], 'last': r['date']}
    for zone in ('Nicastro', 'Sambiase', 'Sant’Eufemia', 'Ginepri', 'Sant’Eufemia Vetere', 'Caronte'):
        for market in ('vendita', 'affitto'):
            yield {'search': f'appartamento in {market} "Lamezia Terme" "{zone}" -asta'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--check', action='store_true')
    group.add_argument('--plan', action='store_true')
    group.add_argument('--preview', type=Path, help='Prova aggiornamento JSONL senza scrivere')
    args = parser.parse_args()
    rows = read_rows(LOG)
    if args.plan:
        roads = json.loads((DATA / "micro.json").read_bytes())['roads']
        for item in plan(latest(rows, roads), date.today()):
            print(dump(item))
    else:
        data = build(rows + (read_rows(args.preview) if args.preview else []))
        content = dump(data) + '\n'
        if args.check:
            check(PUBLIC.read_text() == content, 'Rigenerare rimandi.json')
        elif not args.preview:
            PUBLIC.write_text(content)
        links = data['links']
        print(dump({'links': len(links), 'markets': Counter(r['market'] for r in links),
                    'mapped': sum(bool(data['streets'][r['street']]['cells']) for r in links),
                    'intervals': sum(len(s['nearby']) for s in data['streets'].values())}))
