"""Repertorio di riferimenti. Nessun accesso di rete o importo dei portali."""
import argparse
from collections import Counter
from datetime import date, timedelta
import json
from pathlib import Path
import re

from rileva import ARCHIVE, DATA, HERE, check, dump, locate, read_rows, services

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


def compare(batch, history, observations, roads):
    """Private, offline triage. Export row numbers and reasons, never matching values."""
    prior = {r['url']: r for r in latest(history, roads)}
    keys = {'url', 'market', 'street', 'area', 'price'}
    present = set()
    for r in batch:
        check(keys <= r.keys() <= keys | {'ref', 'floor'}, "Campi di confronto non validi")
        check(isinstance(r['url'], str) and URL.fullmatch(r['url']) and r['url'] not in present,
              "Normalizzare e deduplicare gli URL del lotto")
        present.add(r['url'])
        check(r['market'] in ('sale', 'rent') and (r['street'] == '' or r['street'] in roads),
              "Verificare contratto e via")
        check(all(type(r[k]) in (int, float) and 0 < r[k] < float('inf') for k in ('price', 'area')),
              "Importi e superfici devono essere positivi")
        check(isinstance(r.get('ref', ''), str) and
              (r.get('floor') is None or type(r['floor']) is int), "Riferimento o piano da rivedere")

    def ref(r):
        return re.sub('[^A-Z0-9]', '', r.get('ref', '').upper())

    def signal(a, b):
        if a['market'] != b['market']:
            return None
        same = bool(a['street']) and a['street'] == b['street'].upper()
        if ref(a) == ref(b) and not ref(a).startswith('EK') and (len(ref(a)) >= 6 or (same and ref(a))):
            return 'riferimento'
        price = abs(a['price'] / b['price'] - 1)
        size = min(abs(a['area'] / s - 1) for s in (b['area'], b.get('commercial') or b['area']))
        if same and ((size == 0 and price < .21) or (price == 0 and size <= .15) or
                     (price <= .09 and size <= .075) or (b.get('source') and price <= .13 and size <= .16)):
            return 'via e valori simili'
        if not (a['street'] and b['street']) and price == 0 and (size == 0 or
                (size <= .03 and a.get('floor') is not None and a['floor'] == b.get('floor'))):
            return 'importo e taglio'
        return None

    for i, a in enumerate(batch, 1):
        matches = {}
        for j, b in enumerate(batch[:i-1], 1):
            reason = signal(a, b)
            if reason:
                matches[f'lotto:{j}'] = reason
        for b in observations:
            reason = signal(a, b)
            if reason:
                matches[b['url']] = reason
        # Existing links have no stored price or size. Return same-street candidates for review.
        context = [u for u, b in prior.items() if u not in present and b['status'] == 'indexed'
                   and a['street'] and a['street'] == b['street'] and a['market'] == b['market']]
        yield {'row': i, 'previous': prior.get(a['url'], {}).get('status'),
               'review': matches, 'sameStreet': context}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--check', action='store_true')
    group.add_argument('--plan', action='store_true')
    group.add_argument('--preview', type=Path, help='Prova aggiornamento JSONL senza scrivere')
    group.add_argument('--compare', type=Path, help='Confronta un lotto privato senza salvare i valori')
    args = parser.parse_args()
    rows = read_rows(LOG)
    if args.compare:
        roads = json.loads((DATA / "micro.json").read_bytes())['roads']
        for result in compare(read_rows(args.compare), rows, read_rows(ARCHIVE), roads):
            print(dump(result))
    elif args.plan:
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
