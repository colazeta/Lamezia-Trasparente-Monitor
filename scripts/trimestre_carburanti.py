"""Rebuild Q3 2026 from the two official MIMIT tar.gz files, in memory by day."""
import json
import tarfile
import sys
from pathlib import Path
from carburanti import build

def extract(src):
    with tarfile.open(src, 'r:gz') as f:
        for member in f:
            if member.isfile() and member.name.lower().endswith('.csv'):
                data = f.extractfile(member).read()
                day = data.split(b'\n',1)[0].decode('utf-8-sig').split()[-1]
                if '2026-07-01' <= day <= '2026-09-30':
                    yield day, data

def rebuild(registry, prices):
    # Keep only municipal rows to bound peak memory.
    stations = {}
    for d,raw in extract(registry):
        lines = raw.splitlines()
        stations[d] = b'\n'.join(lines[:2]+[r for r in lines[2:] if b'LAMEZIA TERME' in r.upper()])
    out = {}
    for d,raw in extract(prices):
        if d in stations:
            key, values = build({'anagrafica_impianti_attivi':stations[d],'prezzo_alle_8':raw})
            out[key] = values
    if not out:
        raise ValueError('Nessuna data comune')
    path = Path('artifacts/lamezia-trasparente/src/data/carburanti/trimestre.json')
    path.write_text(json.dumps(out,sort_keys=True,ensure_ascii=False)+'\n')
    print(len(out),min(out),max(out))

if __name__ == '__main__':
    rebuild(*sys.argv[1:])
