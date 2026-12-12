"""Rigenera la nota di analisi sui quattro file JSON del portale. Richiede Python 3.10+."""
import argparse
import json
from itertools import combinations
from pathlib import Path
from statistics import median

KIND = 'Abitazioni civili|NORMALE'
END = '20261'
STARTS = ('20161','20211','20251')
PLACES = ['Lamezia Terme','Catanzaro','Cosenza','Rende','Vibo Valentia','Crotone',
          'Reggio Calabria','Calabria','Mezzogiorno','Italia']
NAMES = {'B6':'Centro di Nicastro', 'B5':'Centro storico di Nicastro', 'D23':'Centro di Sambiase',
         'E21':'Sant’Eufemia', 'E26':'Lungomare', 'E9':'Magolà', 'E27':'Terme di Caronte',
         'E24':'San Pietro Lametino', 'R2':'Zona rurale', 'E23':'Zona industriale',
         'C7':'Nicastro sud', 'D18':'Via del Progresso est', 'C5':'Bella e Madonna della Spina',
         'D22':'Via delle Terme', 'D21':'Via Marconi', 'D20':'Savutano'}


def key(z):
    return z[0],int(z[1:])


def delta(b,a):
    return 100*(b/a-1)


def stamp(p):
    return p[:4]+'-S'+p[4]


def num(value,digits=1):
    if value is None: return '—'
    return f'{value:,.{digits}f}'.translate(str.maketrans(',.','.,'))


def pct(value):
    if value is None: return '—'
    if abs(value)<0.05: return '0,0%'
    return ('+' if value>0 else '−')+num(abs(value))+'%'


def table(head,rows):
    def line(cells): return '| '+' | '.join(map(str,cells))+' |'
    return '\n'.join([line(head),line(['---']+['---:']*(len(head)-1)),*map(line,rows)])


def ward(curves,k=3,drop=0):
    """Ward scala gli indici a 100 dopo il taglio, come cluster.ts."""
    pool=[([z],[100*v/values[drop] for v in values[drop:]]) for z,values in curves.items()]
    if len(pool)<=k: return []
    while len(pool)>k:
        best=float('inf')
        for i,j in combinations(range(len(pool)),2):
            a,x=pool[i]
            b,y=pool[j]
            m,n=len(a),len(b)
            cost=m*n/(m+n)*sum((u-v)**2 for u,v in zip(x,y))
            if cost<best:
                best,left,right=cost,i,j
        a,x=pool[left]
        b,y=pool[right]
        m,n=len(a),len(b)
        pool[left]=(a+b,[(u*m+v*n)/(m+n) for u,v in zip(x,y)])
        pool.pop(right)
    return sorted(pool,key=lambda g:g[1][-1])


def ari(groups1,groups2):
    """Indice di Rand corretto per il caso sui soli identificativi comuni."""
    def labels(groups): return {z:i for i,(zones,_) in enumerate(groups) for z in zones}
    a,b=labels(groups1),labels(groups2)
    both=left=right=total=0
    for z,w in combinations(sorted(a.keys()&b.keys()),2):
        x,y=a[z]==a[w],b[z]==b[w]
        total+=1
        left+=x
        right+=y
        both+=x and y
    if not total: return None
    expected=left*right/total
    denominator=(left+right)/2-expected
    return (both-expected)/denominator if denominator>0 else None


class Atlas:
    def __init__(self,src):
        def read(name):
            return json.loads((src/(name+'.json')).read_text(encoding='utf-8'))
        self.m,self.g,self.c,self.v=map(read,('market','geo','context','volumi'))
        self.times=[p for p in self.m['periods'] if '20211'<=p<=END]
        self.zones=sorted(self.m['raw'][END][KIND],key=key)
        self.bench=self.m['bench'][KIND]['saleL']
        if self.m['periods'][-1]!=END or len(self.times)!=11:
            raise ValueError('Nota calibrata sul primo semestre 2026. Aggiornare le finestre prima di pubblicare.')

    def foi(self,p): return self.c['foi'][stamp(p)]

    def quote(self,z,p,tol=.95,real=False):
        data=self.m['raw'][p][KIND]
        parts=[[z,1]] if p==END else self.g['weights'][self.g['index'][p]].get(z,[])
        matching=[(data[c],w) for c,w in parts if c in data and data[c][0] and data[c][2]=='L']
        coverage=sum(w for _,w in matching)
        if coverage<tol-1e-7: return None
        scale=(100/self.foi(p) if real else 1)/coverage
        lo=sum(row[0]*w for row,w in matching)*scale
        hi=sum(row[1]*w for row,w in matching)*scale
        return (lo+hi)/2

    def change(self,z,p,tol=.95,real=False):
        base=self.quote(z,p,tol,real)
        return delta(self.quote(z,END,tol,real),base) if base else None

    def growth(self,p,tol=.95,real=False):
        return {z:v for z in self.zones if (v:=self.change(z,p,tol,real)) is not None}

    def curves(self,tol=.95,real=False):
        result={}
        for z in self.zones:
            values=[self.quote(z,p,tol,real) for p in self.times]
            if all(values): result[z]=values
        return result

    def ntn(self,area,year):
        code={'Calabria':'CAL','Mezzogiorno':'MEZ','Italia':'ITA'}.get(area,self.m['cities'].get(area))
        return self.v['ntn'][code][self.v['years'].index(year)]


def render(a):
    rows=[]
    for p in STARTS:
        for t in (.95,.99):
            d=a.growth(p,t)
            r=a.growth(p,t,True)
            rows.append([stamp(p),f'{t:.0%}',len(d),pct(median(d.values())),pct(median(r.values())),
                         sum(v>0 for v in r.values()),pct(delta(a.foi(END),a.foi(p)))])
    local=table(['Da','Copertura','Zone','Nominale','Reale','Zone in crescita reale','FOI'],rows)

    def cell(z,p):
        n,r=a.change(z,p),a.change(z,p,real=True)
        if n is None: return '—'
        return f'{pct(n)} / {pct(r)}'+(' †' if a.quote(z,p,.99) is None else '')

    focus=['B6','B5','D23','E21','E9','E26','E24','C4','D18','C5','E23','R2']
    names={**NAMES,'C4':'Nicastro alta'}
    rows=[[z+' · '+names[z],num(a.quote(z,END),1),*[cell(z,p) for p in STARTS]] for z in focus]
    zones=table(['Zona','€/m² nel 2026-S1','Dal 2016-S1','Dal 2021-S1','Dal 2025-S1'],rows)

    areas=[]
    for name in PLACES:
        series=a.bench[name]
        val,count=series[END]
        areas.append([name,num(val,2),num(count,0),*[pct(delta(val,series[p][0])) for p in STARTS],
                      num(a.ntn(name,2025),2),pct(delta(a.ntn(name,2025),a.ntn(name,2024)))])
    context=table(['Territorio','€/m²','Unità','10 anni','5 anni','1 anno','NTN 2025','NTN su 2024'],areas)

    groups={}
    scores=[]
    for t in (.95,.99):
        curves=a.curves(t)
        groups[t]=ward(curves)
        shifted=ward(curves,drop=1)
        real=ward(a.curves(t,True))
        scores.append([f'{t:.0%}',len(curves),' / '.join(str(len(z)) for z,c in groups[t]),
                       num(ari(groups[t],shifted),3),num(ari(groups[t],real),3)])
    checks=table(['Copertura','Serie complete','Numerosità dei tre gruppi','ARI senza 2021-S1','ARI con prezzi reali'],scores)
    common=ari(groups[.95],groups[.99])
    lines=[]
    for n,(members,center) in enumerate(groups[.95],1):
        ids=', '.join(sorted(members,key=key))
        lines.append(f'{n}. **{num(center[-1])}** · {len(members)} zone · {ids}.')
    jump=lambda z:pct(delta(a.quote(z,'20242'),a.quote(z,'20241')))
    since=lambda z:pct(delta(a.quote(z,END),a.quote(z,'20242')))

    # Verifica di coerenza con le conclusioni testuali di questa edizione.
    if ({z for z,d in a.growth('20251').items() if d<0}!={'B5','E21'}
        or set(groups[.95][-1][0])!={'C4','D18'}
        or len(a.curves(.99))!=18 or len(a.curves())!=25
        or set(a.zones)-a.curves().keys()!={'C5','E8','E23'}):
        raise ValueError('Revisione dei dati. Riesaminare il testo e la sensibilità prima della pubblicazione.')

    return f"""# Lamezia Terme · Il recupero dell’ultimo anno e il bilancio a cinque anni

**Primo semestre 2026** · Abitazioni civili in stato normale · Vendita per metro quadrato lordo

Nell’ultimo anno la quotazione centrale sale in 26 delle 28 zone, anche al netto dell’inflazione. Le due eccezioni sono il centro storico di Nicastro e Sant’Eufemia. Su cinque anni il quadro cambia. La mediana degli aumenti e dei cali nominali è pari al {num(median(a.growth('20211').values()))}%, a fronte di una crescita dei prezzi al consumo del {num(delta(a.foi(END),a.foi('20211')))}%. Entrambe le soglie di copertura restituiscono una perdita reale superiore al 13%.

## Quanto conta la copertura della mappa

Ogni riga riporta la mediana delle variazioni percentuali delle singole zone fino al primo semestre 2026. Si usano le zone del 2026 come riferimento, con lo stesso peso per ciascuna zona. Per questo confronto bastano i due estremi della serie.

{local}

La copertura misura quanta parte della superficie della zona odierna trova riscontro in aree storiche con quotazioni omogenee. Si pesano gli estremi degli intervalli per superficie di intersezione utilizzabile, si normalizzano i pesi e si calcola il punto medio. Un ettaro di terreno pesa quanto un ettaro edificato. Passare dal 95% al 99% restringe il campione e lascia invariata la stima delle zone che superano entrambe le soglie. Il controllo segnala la sensibilità alla selezione delle zone. Rimane l’incertezza dovuta alla distribuzione delle abitazioni all’interno dei vecchi confini.

## Tre centri, frazioni e costa

Ogni coppia riporta la variazione nominale e quella reale, calcolata in euro del 2025 mediante il FOI nazionale senza tabacchi. Il simbolo † indica un dato disponibile al 95% e assente al 99%. Un trattino indica copertura insufficiente già al 95%.

{zones}

A Nicastro il punto medio OMI del centro storico è di {num(a.quote('B6',END)-a.quote('B5',END),0)} €/m² inferiore a quello del centro. A Sambiase l’aumento nominale del quinquennio lascia ancora una perdita in termini reali. Il dato annuale di Sant’Eufemia è disponibile con entrambe le soglie, mentre le stime a cinque e dieci anni dipendono dalla soglia scelta.

**La revisione del 2024 richiede cautela.** Tra i due semestri del 2024, in coincidenza con il cambio di zonizzazione, la stima di C4 sale del {jump('C4').lstrip('+')} e quella di D18 del {jump('D18').lstrip('+')}. Nel primo semestre, il vecchio perimetro E4 copre circa il 51% dell’attuale C4 e il 68% di D18. Il raccordo assegna a quelle porzioni la stessa quotazione dell’intera E4. Dal secondo semestre del 2024 al primo del 2026 le variazioni sono molto più contenute, rispettivamente {since('C4')} e {since('D18')}. Non è possibile separare l’effetto della riclassificazione dalla dinamica di mercato sulla sola base di questi dati.

## Le traiettorie reggono a una diversa finestra temporale?

Il metodo gerarchico di Ward raggruppa le serie nominali complete degli undici semestri compresi fra il primo semestre 2021 e il primo semestre 2026, riportando ciascuna a 100 all’inizio della finestra. Si richiedono tre gruppi a fini esplorativi. Con copertura minima del 95% rientrano 25 zone. C5 ed E23 non superano la soglia all’inizio e per E8 manca il secondo semestre 2024. Il numero in grassetto è l’indice medio finale del gruppo.

{chr(10).join(lines)}

{checks}

L’indice di Rand corretto per il caso (ARI) vale 1 se le appartenenze coincidono e circa 0 se l’accordo è quello atteso per caso. Il primo controllo elimina il primo semestre e ricalcola la base 100 sulle stesse serie. Il secondo impiega le quotazioni reali per l’intero periodo.

**La soglia di copertura incide più della data iniziale.** Confrontando i due raggruppamenti nominali sulle sole 18 zone comuni alle due soglie, l’ARI scende a {num(common,3)}. Il gruppo con C4 e D18 riflette soprattutto il salto del 2024. Le tre classi non giustificano etichette permanenti di rivalutazione o declino.

## Il confronto con la Calabria e il Mezzogiorno

Qui si usano i perimetri OMI di ciascun semestre. Le tre variazioni nominali confrontano la mediana del primo semestre 2026 con quella del primo semestre 2016, 2021 e 2025. Nelle righe comunali le unità sono zone, nei riferimenti territoriali sono comuni. Per questi ultimi si calcola la mediana delle mediane comunali. Le ultime due colonne descrivono le compravendite residenziali normalizzate annue, per tutte le tipologie di abitazione.

{context}

A Lamezia la mediana passa da 695 €/m² su 31 zone nel 2021 a 832,50 su 28 nel 2026. Il {pct(delta(832.5,695))} ottenuto confrontando i due livelli risente dei cambi di composizione. Il primo prospetto restituisce {pct(median(a.growth('20211').values()))} perché mantiene fissi i perimetri e calcola le variazioni prima di prenderne la mediana. La differenza fra i due tassi non misura da sola l’effetto dei nuovi perimetri. Nell’ultimo anno Lamezia cresce più del riferimento meridionale per quotazioni, mentre nel 2025 le transazioni aumentano più lentamente. Periodi e indicatori distinti impediscono di dedurre una relazione causale.

## Fonti e riproducibilità

Elaborazione Lamezia Trasparente su Agenzia Entrate - OMI e ISTAT, FOI senza tabacchi. Le quotazioni descrivono intervalli di riferimento. I punti medi non misurano il prezzo pagato negli atti. Il totale nazionale delle transazioni esclude le aree con sistema tavolare. Le medie e le percentuali sono calcolate a piena precisione, poi arrotondate.

Per riprodurre la nota, eseguire `python analisi.py --data PERCORSO_CARTELLA_CASA --output RISULTATI.md`. Il programma legge `market.json`, `geo.json`, `context.json` e `volumi.json` della stessa edizione del portale.
"""


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data',type=Path,required=True)
    parser.add_argument('--output',type=Path,default=Path('RISULTATI.md'))
    args=parser.parse_args()
    args.output.write_text(render(Atlas(args.data)),encoding='utf-8')
