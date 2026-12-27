"""Costruisce le serie per comune e i riferimenti geografici. Python 3.10+."""
import csv
import gzip
import json
from pathlib import Path
from statistics import median
from collections import defaultdict, Counter

from normalise import CITIES, TYPES, check_header, normalise, write_quotes
from check_agid import check_agid

CALABRIA=set("CZ CS KR RC VV".split())
# Abruzzo, Molise, Campania, Puglia, Basilicata, Calabria, Sicilia e Sardegna.
SOUTH=CALABRIA | set("AQ CH PE TE CB IS AV BN CE NA SA BA BT BR FG LE TA MT PZ AG CL CT EN ME PA RG SR TP CA CI NU OG OR OT SS SU VS".split())
BH="period area type condition measure basis median municipalities zones".split()
IH="period cadastre zone type condition measure min max basis".split()


def save(path,header,rows):
    with path.open('w',encoding='utf-8',newline='') as f:
        out=csv.writer(f,lineterminator='\n')
        out.writerow(header)
        out.writerows(rows)


def process_file(path,period):
    """Mediana non ponderata tra zone di uno stesso comune e poi tra comuni."""
    records,issues=[],[]
    samples=defaultdict(list)
    excluded=Counter()
    seen=set()
    ambiguous=set()
    provinces={}
    with gzip.open(path,'rt',encoding='utf-8-sig',newline='') as f:
        rows=csv.reader(f)
        check_header(next(rows))
        for row in rows:
            if row[0]!=period:
                raise ValueError(f'Semestre non coerente in {path.name}')
            if row[9]!='Residenziale' or row[10] not in TYPES: continue
            code,province,zone,typ,cond=row[2],row[4],row[5],row[10],row[11]
            if provinces.setdefault(code,province)!=province: ambiguous.add(code)
            if code in CITIES:
                records.append(normalise(row,issues))
            for metric,i in [('sale',12),('rent',15)]:
                lo,hi,basis=row[i:i+3]
                if not (lo or hi): continue
                if not (lo and hi and basis in {'L','N'} and 0<float(lo)<=float(hi)<float('inf')):
                    excluded[metric+'_invalid']+=1
                    continue
                k=(code,province,typ,cond,metric,basis)
                if (k,zone) in seen:
                    excluded[metric+'_duplicate']+=1
                    ambiguous.add(code)
                    continue
                seen.add((k,zone))
                samples[k].append((float(lo)+float(hi))/2)
    if {r[2] for r in records}!=CITIES.keys():
        raise ValueError(f'Comune assente in {period}')
    grouped=defaultdict(list)
    totals=Counter()
    for (code,province,typ,cond,metric,basis),values in samples.items():
        if code in ambiguous:
            excluded[metric+"_ambiguous"]+=len(values)
            continue
        areas=['Italia']
        if province in SOUTH: areas.append('Mezzogiorno')
        if province in CALABRIA: areas.append('Calabria')
        val=median(values)
        for area in areas:
            k=(period,area,typ,cond,metric,basis)
            grouped[k].append(val)
            totals[k]+=len(values)
    references=[[*k, round(median(v),6), len(v),totals[k]] for k,v in sorted(grouped.items())]
    return records,references,issues,dict(excluded)


def build(raw,dest):
    state=json.loads((raw/'stato.json').read_text(encoding='utf-8'))
    periods=sorted(state['semestri_completi'])
    first,last=periods[0],periods[-1]
    expected=[s for y in range(int(first[:4]),int(last[:4])+1) for s in (str(y)+'1',str(y)+'2') if first<=s<=last]
    if first!='20091' or periods!=expected:
        raise ValueError('Lacuna o duplicazione dei semestri')
    records,benchmarks,issues=[],[],[]
    excluded={}
    for p in periods:
        quotes,refs,invalid,exclusions=process_file(raw/f'OMI_{p}.csv.gz',p)
        records.extend(quotes)
        benchmarks.extend(refs)
        issues.extend(invalid)
        excluded[p]=exclusions
    agid=check_agid(raw,records)
    if {row['period'] for row in agid}!={last}:
        raise ValueError('Attendere l’allineamento tra l’ultimo periodo e il Cruscotto Italia')
    zones={}
    shifts=[]
    for p in periods:
        active={(r[5],r[6]) for r in records if r[0]==p and r[2]=='M208'}
        if active!=zones:
            shifts.append(dict(period=p,count=len(active),enter=sorted(active-set(zones)),leave=sorted(set(zones)-active)))
        zones=active
    audit=dict(first=first,last=last,periods=len(periods),rows=len(records),
               lamezia_rows=sum(r[2]=='M208' for r in records),
               lamezia_rent=sum(r[2]=='M208' and bool(r[14]) for r in records),
               invalid_fields=len(issues),zone_changes=shifts,agid=agid,benchmark_exclusions=excluded)
    dest.mkdir(parents=True,exist_ok=True)
    write_quotes(dest/'quotes.csv',records)
    save(dest/'benchmarks.csv',BH,benchmarks)
    save(dest/'omi_issues.csv',IH,issues)
    (dest/'omi_audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    return audit

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--raw',type=Path,default=Path('raw'))
    parser.add_argument('--out',type=Path,default=Path('.'))
    args=parser.parse_args()
    audit=build(args.raw,args.out)
    print({k:v for k,v in audit.items() if not isinstance(v,(dict,list))})
