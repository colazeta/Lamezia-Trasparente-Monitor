"""Trascrizione dei dati numerici dell’allegato A, pagine PDF 13-14.
Il controllo con il calcolatore riguarda solo gli estremi base, senza modifiche.
Eseguire con Python 3.10+ specificando --verify per riscontrare i dati online.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import urllib.request

PDF = 'https://www.confediliziacz.it/images/accordi2026/ACCORDO_LAMEZIA_TERME_2026.pdf'
CALC = 'https://www.confediliziacz.it/wp/verifica-canone-lamezia-terme/'
SHA = '72e8cf4801aa3f00efb16126c379985f5ea46b8d6b53ace591431a220ae145bc'
# Trascrizione indipendente dall’allegato A. Importi in decimi di euro.
# Codice, titolo sintetico, economica min/max, normale min/max, ville min/max.
ROWS = [
    ('B5','Nicastro · centro storico',18,51,22,60,18,60),
    ('B6','Nicastro · centro',32,76,40,90,32,90),
    ('C4','Nicastro alta',25,60,29,70,25,70),
    ('C5','Bella e Madonna della Spina',24,60,29,70,24,70),
    ('C6','Nicastro ovest · dallo stadio all’ospedale',24,64,29,75,24,75),
    ('C7','Nicastro sud · asse di via Scarpino',29,68,37,80,29,80),
    ('D18','Via del Progresso · lato est',27,68,37,80,27,80),
    ('D19','Nicastro sud · tra via del Progresso e via Foderaro',30,64,34,75,30,75),
    ('D20','Nicastro e Sambiase · verso Savutano',23,60,31,70,23,70),
    ('D21','Via Marconi fino alla ferrovia',28,60,31,70,28,70),
    ('D22','Sambiase · via delle Terme',23,60,31,70,23,70),
    ('D23','Sambiase · centro',32,64,35,75,32,75),
    ('E7','Zangarona',18,47,22,55,18,55),
    ('E8','Fronti',18,47,22,55,18,55),
    ('E9','Magolà',33,68,38,80,33,80),
    ('E12','Vetere',21,47,23,55,21,55),
    ('E13','Acquafredda',18,42,22,50,18,50),
    ('E18','Gabella',20,47,23,55,20,55),
    ('E19','Acquadanzano',20,47,23,55,20,55),
    ('E21','Sant’Eufemia',34,72,39,85,34,85),
    ('E22','Piano Luppino',20,47,23,55,20,55),
    ('E23','Area industriale LameziaEuropa',13,42,18,50,13,50),
    ('E24','San Pietro Lametino',12,38,15,45,12,45),
    ('E25','Aeroporto',15,51,20,60,15,60),
    ('E26','Lungomare',20,76,26,90,20,90),
    ('E27','Caronte e località Bagni',17,47,20,55,17,55),
    ('E28','Nicastro sud · via del Progresso verso via degli Apuli',25,64,31,75,25,75),
    ('E29','Nicastro e Sambiase · via dei Bizantini verso via degli Apuli',25,64,31,75,25,75),
    ('R2','Area rurale',13,51,18,60,13,60),
]
PROFILES = ['economica','normale','ville']


def make():
    zones={}
    for i,(code,name,*v) in enumerate(ROWS):
        if code in zones or len(v)!=6 or not all(0<a<=b for a,b in zip(v[::2],v[1::2])):
            raise ValueError(f'Codice o fascia non valida {code}')
        zone = dict(name=name,page=13 if i<19 else 14)
        zone.update({k:[v[2*j]/10, v[2*j+1]/10] for j,k in enumerate(PROFILES)})
        zones[code]=zone
    return dict(date='2026-09-15',year=2026,unit='€/m² convenzionale al mese',
        sources=[
            dict(title='Confedilizia Calabria, Confedilizia Catanzaro e CONIA Catanzaro · Accordo territoriale di Lamezia Terme, allegato A, pp. 13–14 del PDF',url=PDF+'#page=13'),
            dict(title='Confedilizia Catanzaro · calcolatore indicativo 2026',url=CALC)],
        notes=[
            'Fasce di base del canone concordato del 15 settembre 2026. Non misurano gli affitti effettivamente pagati o richiesti.',
            'Il profilo e la superficie convenzionale dipendono dagli allegati B e C. L’importo contrattuale può cambiare per caratteristiche, correttivi e durata del contratto. La scheda non sostituisce un’attestazione.',
            'L’art. 2 richiama la zonizzazione OMI e GeoPOI. L’art. 16 disciplina i contratti anteriori. Le fasce 2026 non si estendono alle serie storiche.'],
        zones=zones,sha256=SHA)


def verify(d, pdf, calculator):
    if hashlib.sha256(pdf).hexdigest()!=SHA:
        raise ValueError('PDF modificato. Riesaminare il testo, le zone e le fasce prima di aggiornare.')
    match=re.search(r'const\s+dati\s*=\s*(\[.*?\]);',calculator,re.S)
    if not match:
        raise ValueError('Formato del calcolatore aggiornato. Controllare manualmente.')
    observed=json.loads(match[1])
    if len(observed)!=29 or set(x['omi'] for x in observed)!=set(d['zones']):
        raise ValueError('Zone non corrispondenti')
    for row in observed:
        for k in PROFILES:
            if row[k]!=d['zones'][row['omi']][k]:
                raise ValueError(f"Confronto fallito per {row['omi']}, {k}")


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--verify',action='store_true')
    p.add_argument('--output',type=Path,default=Path('accordo.json'))
    args=p.parse_args()
    data=make()
    if args.verify:
        with urllib.request.urlopen(PDF,timeout=60) as f:
            pdf=f.read()
        with urllib.request.urlopen(CALC,timeout=60) as f:
            verify(data,pdf,f.read().decode('utf-8'))
    args.output.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
