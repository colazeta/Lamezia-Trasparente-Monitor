"""Elezioni comunali di Lamezia Terme 2025. Python >= 3.9, libreria standard."""
import argparse
import csv
from collections import Counter
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen
import xml.etree.ElementTree as ET

ROOT = Path.cwd()  # Working directory with fonti.csv and optional xml/
BASE = 'https://elezionilameziaterme.maggiolicloud.it/web250506/comunali/'
DATES = {1: ('2025-05-25','2025-05-26'), 2: ('2025-06-08','2025-06-09')}
NAMES = {'MURONE MARIO': ('murone','Murone','Mario Murone'),
         'LO MORO DORIS': ('lomoro','Lo Moro','Doris Lo Moro'),
         'BEVILACQUA GIANPAOLO': ('bevila','Bevilacqua','Gianpaolo Bevilacqua')}
SECTIONS = set(range(1,79))
COMMON = ['ELETTORI','ELETTORIM','ELETTORIF','TOTVOT','TOTVOTM','TOTVOTF']
METRICS = COMMON + ['VOTIVALIDI_C1','VOTIVALIDI_C2','BIANCHE','NULLE','VOTI_NULLI','VCNAS_TOT']
def check(ok, msg):
    if not ok:
        raise ValueError(msg)

def pct(v, n):
    return round(100*v/n, 6) if n else None

def idx(nodes, key='NUMERO'):
    series = {int(x.get(key)): x for x in nodes}
    check(len(series)==len(nodes), 'Identificativi duplicati')
    return series

def count(node, key):
    value = int(node.attrib[key])
    check(value>=0, f'Valore negativo in {key}')
    return value

def votes(node):
    return {i: count(x,'VOTIVALIDI_C1') for i,x in idx(node.findall('V0/V1')).items()}

def csv_write(file, rows):
    with (ROOT/file).open('w', encoding='utf-8', newline='') as f:
        writer=csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)

def sources(download):
    with (ROOT/'fonti.csv').open(encoding='utf-8') as f:
        manifest = list(csv.DictReader(f))
    raw = {}
    docs = {}
    for entry in manifest:
        name = entry['file']
        check(name == Path(name).name and entry['url'] == BASE+name, name)
        if download:
            with urlopen(entry['url'], timeout=45) as source:
                data = source.read()
        else:
            data = (ROOT/'xml'/name).read_bytes()
        check(hashlib.sha256(data).hexdigest()==entry['sha256'],
              f'{name} diverso dal rilascio originale. Verificare e versionare a parte.')
        root = ET.fromstring(data)
        check(root.tag=='CONS' and root.get('COMUNE_ISTAT')=='79160'
              and root.get('CODIELEZ')=='COM' and root.get('SEZIONI')=='78'
              and root.get('SEZSCR')=='78' and root.get('DATIUFFICIOSI')=='DATI UFFICIOSI'
              and root.get('TURNO')==('BALL' if name.startswith('BALL') else ''), name)
        docs[Path(name).stem] = root
        raw[name] = data
    if download:
        (ROOT/'xml').mkdir(exist_ok=True)
        for name, data in raw.items():
            (ROOT/'xml'/name).write_bytes(data)
    return docs

def section_index(root):
    sections=idx(root.findall('SV'))
    check(set(sections)==SECTIONS, 'Insieme sezioni errato')
    check(all(s.get('CONFERMATO')=='S' for s in sections.values()),'Sezione non confermata')
    return sections

def verify_totals(detail, total):
    rows=section_index(detail)
    total_nodes = [detail.find('TV'), total.find('TV'), total.find('SV')]
    for key in METRICS:
        val=sum(count(r,key) for r in rows.values())
        check(all(val==count(t,key) for t in total_nodes), 'Totale '+key)
    sums=Counter()
    for r in rows.values():
        sums.update(votes(r))
    check(all(dict(sums)==votes(t) for t in total_nodes),'Voti per candidato o lista')
    return {**rows,0:total.find('TV')}

def extract(docs):
    wide={i:{'sezione':i if i else 'COMUNE'} for i in range(79)}
    turnout, names, balances, candidates, lists, seats = [], [], [], [], [], []
    list_details=verify_totals(docs['SEZ_2_79160'],docs['TOT_2_79160'])
    for turn, prefix in [(1,''),(2,'BALL')]:
        root=docs[prefix+'SEZ_1_79160']
        candidates_ref=idx(root.findall('C0/C1'))
        people={i:NAMES[v.get('NOME')] for i,v in candidates_ref.items()}
        check({p[0] for p in people.values()}==({'murone','lomoro','bevila'} if turn==1
              else {'murone','lomoro'}),'Candidati inattesi')
        results=verify_totals(root,docs[prefix+'TOT_1_79160'])
        if turn==1:
            labels=idx(docs['SEZ_2_79160'].findall('C0/C1'))
            check(set(labels)==set(range(1,15)), 'Liste inattese')
            for n, label in sorted(labels.items()):
                candidate_id=count(label,'NUMERO_C2')
                check(candidates_ref[candidate_id].find(f'C2[@NUMERO="{n}"]').get('NOME')
                      ==label.get('NOME'), 'Collegamento liste')
                names.append(dict(lista=n,nome=label.get('NOME'),candidato=people[candidate_id][2]))
        times=idx(docs[prefix+'AFFLTOT_1_79160'].findall('SV'), 'INDICERILEV')
        prev=Counter()
        for k, hour in enumerate(['12:00','19:00','23:00','15:00'],1):
            period=section_index(docs[f'{prefix}AFFLSEZ_1_79160_R{k}'])
            check(hour==times[k].get('ORA'),'Ora rilevazione')
            for key in ('ELETTORI','TOTVOT'):
                check(sum(count(x,key) for x in period.values())==count(times[k],key),
                      f'Totale affluenza {turn} / {k} / {key}')
            for i, x in sorted(period.items()):
                reg,actual=count(x,'ELETTORI'),count(x,'TOTVOT')
                check(reg==count(results[i],'ELETTORI') and actual>=prev[i],f'Affluenza {i}')
                if k==4:
                    check(all(count(x,key)==count(results[i],key) for key in COMMON),
                          f'Chiusura affluenza {i}')
                prev[i]=actual
                turnout.append(dict(istat='079160',turno=turn,sezione=i,
                    data=DATES[turn][int(k==4)],ora=hour,elettori=reg,votanti=actual,
                    affluenza_pct=pct(actual,reg)))
        for i in sorted(results):
            x=results[i]
            w=wide[i]
            def field(k):
                return count(x,k)
            for key in ('ELETTORI','TOTVOT'):
                check(field(key)==field(key+'M')+field(key+'F'),f'Ripartizione {key}, {i}')
            reg,actual,valid=field('ELETTORI'),field('TOTVOT'),field('VOTIVALIDI_C1')
            check(valid+sum(field(key) for key in ('BIANCHE','NULLE','VOTI_NULLI','VCNAS_TOT'))
                  ==actual, f'Quadratura schede {i}')
            amounts=votes(x)
            check(set(amounts)==set(people) and sum(amounts.values())==valid,f'Sindaci {i}')
            if turn==1:
                w['elettori']=reg
                if i:
                    seats.append(dict(sezione=i,elettori=reg,ubicazione=x.get('UBICAZIONE')))
            check(reg==w['elettori'] and (reg>0 or i==78),'Iscritti '+str(i))
            tops=[people[n][1] for n,a in amounts.items() if a==max(amounts.values())]
            w[f'votanti{turn}']=actual
            w[f'aff{turn}']=pct(actual,reg)
            w[f'validi{turn}']=valid
            w[f'primo{turn}']=tops[0] if len(tops)==1 else 'Parità'
            for n in sorted(people, key=lambda n: list(NAMES.values()).index(people[n])):
                w[people[n][0]+str(turn)]=amounts[n]
            for n in sorted(people, key=lambda n: list(NAMES.values()).index(people[n])):
                w['p_'+people[n][0]+str(turn)]=pct(amounts[n],valid)
                if i:
                    candidates.append(dict(istat='079160',turno=turn,sezione=i,
                        numero_xml=n,candidato=people[n][2],voti=amounts[n],validi_sindaco=valid,
                        quota_pct=pct(amounts[n],valid)))
            if i:
                balances.append(dict(istat='079160',turno=turn,sezione=i,
                    elettori=reg,elettori_m=field('ELETTORIM'),elettori_f=field('ELETTORIF'),
                    votanti=actual,votanti_m=field('TOTVOTM'),votanti_f=field('TOTVOTF'),
                    validi_sindaco=valid,bianche=field('BIANCHE'),nulle=field('NULLE'),
                    voti_nulli=field('VOTI_NULLI'),contestate_non_assegnate=field('VCNAS_TOT'),
                    validi_liste=field('VOTIVALIDI_C2') if turn==1 else None,
                    solo_sindaco=field('VOTI_SOLO_C1') if turn==1 else None))
    for i,w in wide.items():
        list_node=list_details[i]
        candidate_node=docs['SEZ_1_79160'].find(f'SV[@NUMERO="{i}"]' if i else 'TV')
        list_votes=votes(list_node)
        nested={n:count(x,'VOTIVALIDI_C2')
                for n,x in idx(candidate_node.findall('V0/V1/V2')).items()}
        val=count(list_node,'VOTIVALIDI_C1')
        check(all(count(candidate_node,k)==count(list_node,k) for k in COMMON)
              and list_votes==nested and set(list_votes)==set(labels)
              and sum(list_votes.values())==val==count(candidate_node,'VOTIVALIDI_C2')
              and val+count(candidate_node,'VOTI_SOLO_C1')==w['validi1'],f'Liste {i}')
        w['val_liste']=val
        for n,v in sorted(list_votes.items()):
            w[f'l{n:02d}']=v
            w[f'p_l{n:02d}']=pct(v,val)
            if i:
                lists.append(dict(istat='079160',turno=1,sezione=i,lista=n,
                    nome=labels[n].get('NOME'),voti=v,validi_liste=val,quota_pct=pct(v,val)))
    tot=wide.pop(0)
    check([tot[k] for k in ['elettori','votanti1','validi1','val_liste','votanti2','validi2']]
          == [61256,36382,35497,34280,27632,26721], 'Valori comunali inattesi')
    check([tot[k] for k in ['murone1','lomoro1','bevila1','murone2','lomoro2']]
          ==[15636,11276,8585,14624,12097], 'Confronto voti candidati')
    check([tot[f'l{i:02d}'] for i in range(1,15)]==
          [4755,1068,1645,2831,805,4161,627,476,2781,3589,1724,3093,2999,3726],
          'Confronto voti liste')
    for file, rows in [('risultati_2025',list(wide.values())),('totali_2025',[tot]),
                       ('liste_2025',names),('voti_liste_2025',lists),
                       ('voti_sindaco_2025',candidates),('affluenza_2025',turnout),
                       ('schede_2025',balances),('sedi_xml',seats)]:
        csv_write(file+'.csv', rows)
    print(f"Convalidati {len(wide)} record di sezione, {len(candidates)} risultati candidati, "
          f"{len(lists)} risultati di lista, {len(turnout)} rilevazioni di affluenza.")
    print(json.dumps(tot,ensure_ascii=False))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--scarica',action='store_true',help='Verifica anche i file remoti e ripristina le copie locali')
    extract(sources(parser.parse_args().scarica))
