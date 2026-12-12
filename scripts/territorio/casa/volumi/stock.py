"""Aggrega il patrimonio abitativo censito da ISTAT senza impiegare gli stock come base dell’IMI.

python stock.py --raw /tmp/censimenti --download --output stock.json
Dipendenze: xlrd e openpyxl. Fonti e metadati in https://www.istat.it/notizia/dati-per-sezioni-di-censimento/
"""
from pathlib import Path
import argparse
import csv
import hashlib
import io
import json
import urllib.request
import zipfile

YEARS = (1991, 2001, 2011, 2021, 2023)
CITIES = {
    18: {79160:'M208', 79023:'C352', 78045:'D086', 78102:'H235', 102047:'F537', 101010:'D122', 80063:'H224'},

}

def address(year):
    if year < 2021:
        return f'https://www.istat.it/storage/cartografia/variabili-censuarie/dati-cpa_{year}.zip'
    return f'https://esploradati.istat.it/databrowser/DWL/PERMPOP/SUBCOM/Dati_regionali_{year}.zip'


def data_rows(z, year, region):
    names = [name for name in z.namelist() if f'R{region:02d}_' in name and not name.startswith('__MACOSX') and 'aree' not in name.lower() and 'localit' not in name.lower()]
    if len(names) != 1:
        raise ValueError(f'File inattesi {year}, {region}: {names}')
    name = names[0]
    if year < 2002:
        import xlrd
        book = xlrd.open_workbook(file_contents=z.read(name),on_demand=True)
        sheet = book.sheet_by_index(0)
        yield from (sheet.row_values(i) for i in range(sheet.nrows))
        book.release_resources()
    elif year == 2011:
        with io.TextIOWrapper(z.open(name),encoding='cp1252') as f:
            yield from csv.reader(f, delimiter=';')
    else:
        import openpyxl
        book = openpyxl.load_workbook(io.BytesIO(z.read(name)),read_only=True,data_only=True)
        yield from book.worksheets[0].values
        book.close()


def read(z, year, region):
    rows = data_rows(z,year,region)
    header = [str(x).strip().upper().replace('_','') for x in next(rows)]
    fields = ['P1','A2','A3']
    if year in (1991, 2001):
        fields.append('A1')
    if year == 2001:
        fields.append('A4')
    if year >= 2021:
        fields.append('A8')
    columns = {s:header.index(s) for s in fields}
    idx = header.index('PROCOM')
    output = {}
    codes = CITIES[region]
    for row in rows:
        if not row[idx]:
            continue
        istat = int(row[idx])
        if istat not in codes:
            continue
        values = {s: int(row[i]) for s,i in columns.items()}
        occ, unocc = values['A2'], values['A3'] + values.get('A4',0)
        if values.get('A1', values.get('A8',occ+unocc)) != occ+unocc:
            raise ValueError(f'Abitazioni incoerenti {istat}, {year}, {values}')
        v = output.setdefault(codes[istat],dict(total=0, occupied=0, unoccupied=0, population=0))
        v['total'] += occ + unocc
        v['occupied'] += occ
        v['unoccupied'] += unocc
        v['population'] += values['P1']
    return output


def main(raw, output, download):
    raw.mkdir(parents=True,exist_ok=True)
    by_code, sources = {}, {}
    for year in YEARS:
        path = raw/f'{year}.zip'
        if download and not path.exists():
            new = path.with_suffix('.partial')
            urllib.request.urlretrieve(address(year),new)
            if not zipfile.is_zipfile(new):
                raise ValueError(f'Archivio non valido {year}')
            new.replace(path)
        with path.open('rb') as f:
            sources[year] = dict(url=address(year),sha256=hashlib.file_digest(f,'sha256').hexdigest())
        with zipfile.ZipFile(path) as z:
            for region in CITIES:
                data=read(z,year,region)
                print(year,region,data,flush=True)
                for k,v in data.items():
                    by_code.setdefault(k,{})[year] = v
    if len(by_code['M208']) != len(YEARS):
        raise ValueError('Serie Lamezia incompleta')
    by_code['sources'] = sources
    output.write_text(json.dumps(by_code,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--raw', type=Path, default=Path('raw'))
    p.add_argument('--download', action='store_true')
    p.add_argument('--output', type=Path, default=Path('stock.json'))
    args = p.parse_args()
    main(args.raw, args.output, args.download)
