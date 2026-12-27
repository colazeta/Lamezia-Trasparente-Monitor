"""MIMIT, IODL 2.0. Snapshot delle 8, non prezzi in tempo reale."""
import csv
import json
import sys
from pathlib import Path
from datetime import date, datetime
from zoneinfo import ZoneInfo
from statistics import median
from urllib.request import urlopen

def read(name, header, archive=None):
    if archive is not None:
        data = archive[name]
    elif len(sys.argv) > 1:
        data = (Path(sys.argv[1]) / name).read_bytes()
    else:
        with urlopen(f'https://www.mimit.gov.it/images/exportCSV/{name}.csv', timeout=90) as response:
            data = response.read()
    lines = data.decode('utf-8-sig').splitlines()
    day = date.fromisoformat(lines[0].split()[-1])
    rows = csv.DictReader(lines[1:], delimiter='|')
    if not set(header.split()).issubset(rows.fieldnames or []):
        raise ValueError(name)
    return day, rows

def build(archive=None):
    day, stations = read('anagrafica_impianti_attivi','idImpianto Comune Provincia Bandiera Indirizzo Latitudine Longitudine',archive)
    stamp, prices = read('prezzo_alle_8','idImpianto descCarburante prezzo isSelf dtComu',archive)
    age = (datetime.now(ZoneInfo('Europe/Rome')).date()-day).days
    if stamp != day or (archive is None and not 0 <= age <= 2):
        raise ValueError('Estrazioni discordanti o scadute')
    registry = {s['idImpianto']:s for s in stations if s['Provincia'].strip() in ('CZ','CS','KR','RC','VV')}
    local = {k:s for k,s in registry.items() if s['Comune'].strip().upper()=='LAMEZIA TERME' and s['Provincia'].strip()=='CZ'}
    groups = {}
    seen = set()
    for p in prices:
        k = p['idImpianto']
        fuel = p['descCarburante'].strip()
        if k not in registry or fuel not in ('Benzina','Gasolio','GPL'):
            continue
        mode = {'1':'self','0':'servito'}[p['isSelf']]
        key = fuel+' '+mode
        when = datetime.strptime(p['dtComu'],'%d/%m/%Y %H:%M:%S')
        if not 0 <= (day-when.date()).days <= 8:
            continue
        value = float(p['prezzo'])
        if not 0.1 < value < 5 or (k,key) in seen:
            raise ValueError((k,key))
        seen.add((k,key))
        g = groups.setdefault(key,dict(rows=[],cz=[],cal=[]))
        g['cal'].append(value)
        if registry[k]['Provincia'].strip()=='CZ':
            g['cz'].append(value)
        if k in local:
            s = local[k]
            g['rows'].append(dict(id=k,name=s['Bandiera'].strip(),address=' '.join(s['Indirizzo'].split()),lat=s['Latitudine'],lon=s['Longitudine'],price=value,time=when.isoformat()))
    for key in ('Benzina self','Gasolio self'):
        if key not in groups or len(groups[key]['rows']) < 20:
            raise ValueError('Copertura insufficiente')
    result = {}
    for key,g in sorted(groups.items()):
        if not g['rows']:
            continue
        g['rows'].sort(key=lambda r:(r['price'],r['id']))
        g['local'] = median(r['price'] for r in g['rows'])
        for area in ('cz','cal'):
            g[area] = median(g[area])
        result[key] = g
    dest = Path('artifacts/lamezia-trasparente/src/data/carburanti')
    dest.mkdir(parents=True,exist_ok=True)
    current = dest/'oggi.json'
    summary = {k:[g['rows'][0]['price'],g['local'],g['rows'][-1]['price'],len(g['rows'])] for k,g in result.items()}
    if archive is not None:
        return str(day), summary
    if current.exists() and json.loads(current.read_text())['date'] > str(day):
        raise ValueError('Regressione')
    payload = json.dumps(dict(date=str(day),stations=len(local),groups=result),ensure_ascii=False,indent=2)+'\n'
    history = dest/'storico.json'
    series = json.loads(history.read_text()) if history.exists() else {}
    series[str(day)] = summary
    history.write_text(json.dumps(series,indent=2)+'\n')
    current.write_text(payload)

if __name__ == '__main__':
    build()
