"""NTN residenziali, intensità di mercato e cronologia urbanistica di Lamezia.

python volumi.py --raw raw --output volumi.json
I CSV ntn_YYYY.csv sono quelli del processo di acquisizione OMI del progetto.
Per aggiornare gli indicatori IMI e gli eventi occorre una verifica documentale.
"""
from pathlib import Path
from decimal import Decimal
import argparse
import csv
import hashlib
import json
import re

CODES = {
    'M208': '079160', 'C352': '079023', 'D086': '078045', 'H235': '078102',
    'F537': '102047', 'D122': '101010', 'H224': '080063', 'B180': '074001',
    'L331': '081021', 'M088': '088012'
}
AREAS = ['CAL', 'SUD', 'MEZ', 'ITA']
SOUTH = {'Abruzzo', 'Molise', 'Campania', 'Puglia', 'Basilicata', 'Calabria'}
BANDS = ('fino_50mq', '50_85mq', '85_115mq', '115_145mq', 'oltre_145mq')
# Controlli esterni arrotondati alla singola unità. Le edizioni possono divergere.
REFERENCE = {
    2015: {'ITA': 435931},
    2016: {'ITA': 517184},
    2020: {'M208': 279},
    2022: {'M208': 443},
    2025: {'ITA': 766757, 'CAL': 17991},
}
OMI = 'https://github.com/addisfederico-web/omi-portale/tree/c6ddaa134ec5ce4c1e079d249f1026d2b9548c20/dati/ntn'
PSC = 'https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/documenti-psc/delibera-consiglio-comunale-di-approvazione-definitiva-del-psc-n_33_2023.pdf'
CITY = 'https://www.comune.lamezia-terme.cz.it/it/news/'
SOURCES = [
    ('Agenzia Entrate - OMI · volumi residenziali, copia normalizzata di addisfederico-web', OMI),
    ('OMI e ABI · Rapporto immobiliare 2026, settore residenziale, tabella 29',
     'https://www.abi.it/download/rapporto-immobiliare-2026-il-settore-residenziale/?refresh=6a1008c2b69761779435714&wpdmdl=58232#page=51'),
    ('OMI e ABI · Rapporto immobiliare 2025, settore residenziale, tabella 29',
     'https://www.abi.it/download/rapporto-immobiliare-2025/?refresh=69dfc3673f3cf1776272231&wpdmdl=45156#page=51'),
    ('Agenzia Entrate - OMI · Statistiche regionali 2021, Calabria, tabella 9, copia ANCE',
     'https://reggiocalabria.ance.it/wp-content/uploads/sites/39/2021/06/SR2021_Calabria-1.pdf#page=13'),
    ('Agenzia Entrate - OMI · Statistiche regionali 2023, Calabria, tabelle 2 e 9, copia in allegato pubblico',
     'https://www.asteannunci.it/media/199/4330456/15025372_allegati-perizia.pdf#page=95'),
    ('Patrigest · controllo della serie nazionale 2015 e 2016 su dati OMI',
     'https://financialfilings.com/filings/gabetti/annual-report/2026/39109114/'),
    ('ISTAT · variazioni amministrative, scorporo di Misiliscemi nel 2021',
     'https://www.istat.it/storage/codici-unita-amministrative/Novita-2025-2017.pdf'),
    ('ISTAT · censimenti della popolazione e delle abitazioni',
     'https://www.istat.it/notizia/dati-per-sezioni-di-censimento/'),
]
EVENTS = [
    ('2010-12-02', 'Si apre la conferenza di pianificazione', 'Comune',
     'Il Comune avvia il confronto sul nuovo piano strutturale. La conferenza si conclude il 17 gennaio 2011.', PSC),
    ('2014-05-24', 'Apre il parco giochi in via degli Itali', 'Capizzaglie',
     'Il Lametino documenta l’inaugurazione dello spazio per i bambini e le famiglie del quartiere.',
     'https://www.lametino.it/ultimora/lamezia-inaugurato-parco-giochi-in-via-degli-itali.html'),
    ('2015-02-19', 'Adozione del piano strutturale', 'Comune',
     'Il Consiglio adotta il piano con la delibera n. 79. Seguiranno osservazioni e modifiche prima dell’approvazione definitiva.', PSC),
    ('2020-06-03', 'Primo Frecciarossa a Lamezia Centrale', 'Sant’Eufemia',
     'Il collegamento diretto da Torino arriva alla stazione di Lamezia. Il servizio parte alla riapertura degli spostamenti tra regioni durante la pandemia.',
     'https://www.lacnews24.it/cronaca/il-primo-frecciarossa-e-arrivato-in-calabria-sulla-tratta-piu-lunga-deuropa-mr8a38f1'),
    ('2022-08-09', 'Fondi per alloggi sociali e beni culturali', 'Ginepri e centri urbani',
     'Il Comune annuncia una convenzione da 3.751.600 euro. Di questi, 844.110 riguardano alloggi sociali e servizi abitativi a Ginepri. La convenzione documenta il finanziamento.', CITY+'agenda-urbana-convenzione-tra-regione-e-comune-finanziamento'),
    ('2023-10-03', 'Approvazione del piano strutturale', 'Comune',
     'La delibera n. 33 approva il piano e il regolamento edilizio. Le tavole 2.1 e 2.2 disciplinano i centri storici, tra cui Nicastro, Sambiase e Sant’Eufemia.', PSC),
    ('2025-02-06', 'Recupero delle abitazioni del centro storico', 'Sambiase',
     'Il Comune pubblica l’avviso di avvio della procedura per il vincolo di esproprio e la dichiarazione di pubblica utilità del progetto PINQuA.', CITY+'avviso-espropriazione-per-pubblica-utilita-centro-storico-sambiase'),
    ('2026-01-23', 'Gara per il nuovo terminal partenze', 'Aeroporto di Lamezia Terme',
     'SACAL comunica la pubblicazione della gara per realizzare la nuova aerostazione partenze. La data riguarda la gara, antecedente ai lavori.',
     'https://sacal.it/it/news/lavori-di-realizzazione-per-la-nuova-aerostazione-di-lamezia-terme-pubblicata-la-gara/'),
    ('2026-11-04', 'Riqualificazione del centro storico', 'San Pietro Lametino',
     'Il Comune pubblica l’avviso ai creditori per l’intervento e dà atto della conclusione dei lavori. La data è quella dell’avviso.',
     'https://comune.lamezia-terme.cz.it/it/news/avviso-ai-creditori-intervento-di-riqualificazione-urbana-area-centro-storico-san-pietro-lametino'),
]
LEGACY_IMI = {'M208': {2011: 1.13, 2012: 0.98, 2014: 0.72, 2015: 0.69, 2016: 0.81}}
IMI = {
    'M208': {2020: 0.8, 2022: 1.21},
    'C352': {2020: 1.3, 2022: 1.89}, 'D086': {2022: 2.18},
    'D122': {2022: 1.62}, 'H224': {2020: 0.8, 2022: 1.16},
    'F537': {2022: 1.18}, 'CAL': {2022: 1.18, 2024: 1.18, 2025: 1.29},
    'ITA': {2024: 2.07, 2025: 2.20},
}
NT = 'https://www1.agenziaentrate.gov.it/mt/osservatorio/note%20territoriali%20semestrali/'
SOURCES.extend([
    ('Regione Emilia-Romagna · revisione OMI della serie 2011–2016, p. 2',
     'https://territorio.regione.emilia-romagna.it/osservatorio-delle-politiche-abitative/studi-e-ricerche/incontro-tra-domanda-e-offerta-abitativa/compravendite/mercato-immobiliare-compravendite/%40%40download/file#page=2'),
    ('Agenzia Entrate - OMI · Nota territoriale di Catanzaro, II semestre 2011',NT+'Catanzaro_Nota_Territoriale_II_sem2011.pdf'),
    ('Agenzia Entrate - OMI · Nota territoriale di Catanzaro, II semestre 2012',
     'https://swdownload1.agenziaentrate.gov.it/pub/entrate/omi/Catanzaro_Nota_Territoriale_II_sem_2012_21062013.pdf'),
    ('Agenzia Entrate - OMI · Nota territoriale di Catanzaro, II semestre 2014',NT+'note_semestrali_2014/Catanzaro_Nota_Terr_II_sem_2014.pdf'),
    ('Agenzia Entrate - OMI · Nota territoriale di Catanzaro, II semestre 2015',NT+'note_semestrali_2015/CATANZARO_Nota_Terr_II_Sem2015.pdf'),
    ('Agenzia Entrate - OMI · Statistiche regionali 2017, Calabria, tabella 9',
     'https://www1.agenziaentrate.gov.it/mt/osservatorio/statistiche-regionali/SR_2017_calabria.pdf#page=13'),
])
NOTES = [
    'Le transazioni normalizzate (NTN) sommano le quote di proprietà delle abitazioni trasferite. La vendita della metà conta 0,5. Sono escluse pertinenze e unità non residenziali.',
    'Il totale Italia esclude le aree con sistema tavolare. Il Sud comprende Abruzzo, Molise, Campania, Puglia, Basilicata e Calabria. Il Mezzogiorno include anche Sicilia e Sardegna. I confini amministrativi sono quelli delle rispettive annualità.',
    'Per il 2015 e il 2016 il totale mancante nei file è ricostruito sommando le cinque classi di superficie. Negli altri anni le cinque classi riconciliano esattamente il totale.',
    'Dal 2021 il comune di Trapani esclude Misiliscemi. Il confronto con il periodo precedente risente del cambio di confini.',
    'L’intensità del mercato (IMI) è la percentuale dello stock abitativo compravenduta secondo OMI. A Lamezia si usano solo le edizioni verificate per la macroarea composta dal solo comune. Il patrimonio censito da ISTAT ha definizioni diverse e resta separato.',
    'I rapporti annuali possono differire dalle successive revisioni dei file. Per il 2024 il rapporto 2025 indicava 719.578 NTN in Italia e 16.409 in Calabria. La serie qui riportata ne conta 720.521 e 16.442, arrotondati. L’IMI conserva il valore della rispettiva pubblicazione.',
    'L’IMI 2011–2016 è archiviato a parte perché la serie NTN di questi anni è stata ricalcolata nel 2018. Nei rapporti originali le NTN lametine per 2011, 2012, 2014, 2015 e 2016 erano rispettivamente 377, 348, 256, 248 e 291. Le edizioni differiscono per metodologia o revisione e le serie non vanno combinate per ricostruire lo stock.',
    'Il censimento 1991 distingue abitazioni occupate e non occupate. Dal 2001 quelle senza residenti includono anche le abitazioni utilizzate da non residenti. Il passaggio al censimento permanente nel 2021 introduce un’ulteriore discontinuità. Non si può desumere quante case siano disponibili per il mercato.',
    'La cronologia è selettiva. Le date riguardano gli atti o gli annunci indicati. Un andamento contemporaneo delle quotazioni non dimostra l’effetto dell’intervento.',
]


def hundredths(v):
    x = Decimal(v) * 100
    if not x.is_finite() or x < 0 or x != x.to_integral_value():
        raise ValueError(f'NTN non valido {v!r}')
    return int(x)


def read_year(path, year):
    areas = {k: [0]*5 for k in AREAS}
    counts = dict.fromkeys(AREAS, 0)
    seen = set()
    rebuilt = 0
    with path.open(encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            code = r['codice_catastale']
            if int(r['anno']) != year or code in seen:
                raise ValueError(f'Anno incoerente o duplicato {year}, {code}')
            seen.add(code)
            v = [hundredths(r['ntn_res_'+b]) for b in BANDS]
            if r['ntn_residenziale'] == '' and year in {2015, 2016}:
                rebuilt += 1
            elif sum(v) != hundredths(r['ntn_residenziale']):
                raise ValueError(f'Totale incoerente {year}, {code}')
            if year == 2017 and code in ('non nati', 'non nato') and not sum(v):
                continue
            if not re.fullmatch('[A-Z][0-9]{3}', code) or not r['regione']:
                raise ValueError(f'Codice o regione mancante {year}, {code}')
            if code in CODES:
                if r['codice_istat'] != CODES[code]:
                    raise ValueError(f'Codice ISTAT discordante {year}, {code}')
                areas[code] = v
            for key, include in [('ITA', True), ('SUD', r['regione'] in SOUTH), ('MEZ', r['regione'] in SOUTH or r['regione'] in {'Sicilia','Sardegna'}), ('CAL', r['regione']=='Calabria')]:
                if include:
                    counts[key] += 1
                    areas[key] = [a+b for a,b in zip(areas[key], v)]
    if not set(CODES).issubset(areas) or counts['ITA'] < 7000 or counts['CAL'] < 390:
        raise ValueError(f'Copertura insufficiente {year}')
    return areas, counts, rebuilt


def build(raw, stock=None):
    files = sorted(Path(raw).glob('ntn_[0-9][0-9][0-9][0-9].csv'))
    years = [int(f.stem[-4:]) for f in files]
    if not years or years != list(range(2011,years[-1]+1)) or years[-1] < 2025:
        raise ValueError('Attesi anni consecutivi almeno dal 2011 al 2025')
    ntn = {k: [] for k in [*CODES, *AREAS]}
    sizes = {k: [] for k in ntn}
    audits = []
    for path, year in zip(files, years):
        values, counts, rebuilt = read_year(path, year)
        for k in ntn:
            ntn[k].append(sum(values[k])/100)
            sizes[k].append([x/100 for x in values[k]])
        for k, expected in REFERENCE.get(year, {}).items():
            if round(ntn[k][-1]) != expected:
                raise ValueError(f'Verificare revisione {year}, {k}')
        audits.append(dict(year=year, codes=counts, summed=rebuilt, sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
    return dict(years=years, ntn=ntn, sizes=sizes, bands=['Fino a 50 m²','50–85 m²','85–115 m²','115–145 m²','Oltre 145 m²'],
                imi=IMI, imiArchive=LEGACY_IMI, stock=stock or {}, events=[dict(date=d,title=t,area=a,detail=s,url=u) for d,t,a,s,u in EVENTS],
                sources=[dict(title=t,url=u) for t,u in SOURCES], notes=NOTES, audit=audits)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--raw', type=Path, default=Path('raw'))
    p.add_argument('--stock', type=Path, default=Path(__file__).with_name('stock.json'))
    p.add_argument('--output', type=Path, default=Path('volumi.json'))
    args = p.parse_args()
    stock = json.loads(args.stock.read_text()) if args.stock.exists() else None
    data = build(args.raw, stock)
    args.output.write_text(json.dumps(data, ensure_ascii=False, separators=(',',':'))+'\n', encoding='utf-8')
