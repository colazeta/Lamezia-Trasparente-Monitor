"""Confronta tutti gli estremi e le basi di superficie con il Cruscotto Italia."""
from normalise import CITIES,TYPES
import json,csv
from pathlib import Path

def check_agid(raw,records):
    summary=[]
    for cadastre,(istat,city) in CITIES.items():
        doc=json.loads((raw/f'{istat}.json').read_text(encoding="utf-8"))
        p=doc["_data_period"].replace("/","")
        if doc['istat_code']!=istat or doc['codcom']!=cadastre:
            raise ValueError(f'Codice AgID inatteso per {city}')
        def numeric(x):
            return float(x) if x not in ('',None) else None
        ours={(r[5],r[9],r[10]):(r[6],numeric(r[11]),numeric(r[12]),r[13],numeric(r[14]),numeric(r[15]),r[16])
              for r in records if r[0]==p and r[2]==cadastre}
        theirs={}
        for zone in doc['zone']:
            for r in zone['destinazioni'].get('Residenziale',[]):
                if r['tipologia'] not in TYPES: continue
                key=(zone['zona'],r['tipologia'],r['stato'])
                if key in theirs: raise ValueError(f'Chiave AgID duplicata: {key}')
                theirs[key]=(zone['link_zona'],r['cv_min'],r['cv_max'],r['sup_cv'] or '',r['loc_min'],r['loc_max'],r['sup_loc'] or '')
        missing=set(ours)^set(theirs)
        mismatch={k:(ours[k],theirs[k]) for k in set(ours)&set(theirs) if ours[k]!=theirs[k]}
        summary.append({"city":city,"period":p,"zones":len(doc['zone']),"observations":len(ours),
                        "agid":len(theirs),"unmatched":len(missing),"different":len(mismatch),
                        "licence":doc['_license'],"generated_at":doc['_generated_at']})
        if mismatch or missing:
            raise ValueError(f'{city} {p}: {list(missing)[:3]} {list(mismatch.items())[:3]}')
    return summary

if __name__=="__main__":
    with open('quotes.csv', encoding='utf-8') as f:
        rdr=csv.reader(f)
        next(rdr)
        print(check_agid(Path('raw'),list(rdr)))
