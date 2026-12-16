# Quotazioni delle abitazioni

## Cosa misura la serie

L’unità osservata è un intervallo semestrale OMI per comune, zona, tipologia e stato conservativo. La compravendita è espressa in euro al metro quadrato, il canone in euro al metro quadrato al mese. Le colonne di superficie distinguono lordo (L) e netto (N). Quando le basi differiscono, il rapporto annuo canone/prezzo per metro quadrato non è interpretabile come rendimento della stessa abitazione. Il punto medio è la semisomma degli estremi. La fonte non consente di ricostruire la media delle compravendite, la numerosità delle osservazioni sottostanti o il valore di un edificio.

Per ogni periodo si considerano abitazioni civili, di tipo economico, signorili e ville e villini, se disponibili. Le destinazioni OMI residenziali comprendono anche box, posti auto e autorimesse. Queste pertinenze sono escluse. Le celle vuote indicano dati mancanti. I campi di vendita e locazione sono controllati separatamente.

## Fonti e tracciabilità

**Agenzia Entrate - OMI** (Agenzia delle Entrate, Osservatorio del Mercato Immobiliare). Elaborazioni e selezione per Lamezia Trasparente. Il [Cruscotto Italia](https://cruscotto-italia.dati.gov.it/data/omi/079160.json) indica [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). La [documentazione tecnica AgID](https://github.com/AgID/cruscotto-italia/blob/3e0872ba9ae6fdfd57f3269e9d42280e3a0bf1b8/etl/sources/omi.py) riporta la verifica della licenza delle forniture. La [guida dell’Agenzia](https://telematici.agenziaentrate.gov.it/pdf/guidaFornitureOMI.pdf) disciplina attribuzione e interpretazione dei dati.

- Nel primo semestre 2006 inizia l’appendice ricostruita direttamente dal [servizio pubblico GeoPOI](https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/index.htm). Il file `history.csv` comprende 348 osservazioni di Lamezia fino al secondo semestre 2008. Per ciascuno dei 24 identificativi di zona presenti a inizio 2009 sono state interrogate le schede storiche dei sei semestri. Tutte le 144 pagine hanno restituito valori. Le descrizioni corrispondono a quelle del 2009 dopo la normalizzazione degli spazi. Possono mancare zone già soppresse prima del 2009. Le pagine campionate nel 2004 e 2005 per B1 risultano prive di quotazioni, circostanza che non prova l’assenza di fonti anteriori. Non si presume la stabilità geografica.
- Il file `quotes.csv` deriva dalle [forniture pubblicate in formato tabellare da terzi](https://github.com/addisfederico-web/omi-portale/tree/c6ddaa134ec5ce4c1e079d249f1026d2b9548c20/dati), versione del 7 dicembre 2026. Copre i 35 semestri dal primo 2009 al primo 2026 con 13.646 righe per dieci comuni, di cui 2.620 per Lamezia. L’archivio di replica non è gestito dall’Agenzia. Il file `omi.lock.json` registra revisione, impronte Git dei file e impronte SHA-256 dei riscontri AgID.
- Nel primo semestre 2026 tutte le 342 osservazioni per le dieci città, 75 delle quali lametine, sono state controllate sul Cruscotto Italia. Coincidono identificativi di zona, tipologie, stati, estremi degli intervalli e basi di superficie. Ulteriori riscontri su nove schede GeoPOI per 24 osservazioni tra il 2009 e il 2026 non hanno mostrato difformità. I controlli valutano la trascrizione di una stessa fonte. `history_sources.json` elenca URL, impronte e numero di osservazioni per le 153 pagine.
- L’insieme dei due archivi contiene 2.968 osservazioni per le abitazioni di Lamezia, di cui 2.928 con canone. La disponibilità degli intervalli non equivale alla disponibilità delle geometrie storiche. Queste ultime richiedono un controllo distinto per semestre.

## Controlli di qualità e lettura dei confronti

La chiave è composta da `period, cadastre, zone, type, condition`. Si controllano anche codice ISTAT, fascia, identificativo `link` e completezza dei semestri. Gli intervalli devono avere valori positivi ordinati e base di superficie nota. Il file `omi_issues.csv` elenca quattro anomalie nei canoni fuori Lamezia. A Crotone due righe hanno solo la lettera della superficie senza estremi. A Reggio Calabria e Cosenza due coppie di estremi sono invertite. Le rispettive quotazioni di vendita sono valide e rimangono disponibili. Tra i benchmark di tutta Italia sono esclusi anche i comuni con codice ambiguo o duplicato nel semestre interessato. I conteggi per semestre sono in `omi_audit.json`.

A Lamezia si osservano 24 zone con abitazioni nella serie principale fino al secondo semestre 2013, 34 dal primo semestre 2014 e 28 dal secondo semestre 2024. Dal secondo semestre 2024 la zona aeroportuale E25 ha quotazioni residenziali soltanto per posti auto. La mediana dei punti medi per le abitazioni civili in stato normale passa da 660 a 792,50 €/m² tra i due semestri del 2024. Considerando soltanto i nove codici e identificativi comuni, tutti in fascia E, la mediana passa da 557,50 a 565 €/m². Questo sottoinsieme non rappresenta la città. La variazione grezza risente della composizione territoriale e l’identificativo invariato non assicura perimetri identici.

Il file `benchmarks.csv` aggrega tutte le zone disponibili per tipologia, stato, misura e superficie. Si prende la mediana dei punti medi in ciascun comune e poi la mediana dei valori comunali. Ogni comune pesa allo stesso modo. Il campione varia nel tempo, anche per variazioni amministrative e disponibilità del dato. Le colonne `municipalities` e `zones` misurano la copertura effettiva. Il Mezzogiorno include Abruzzo, Molise, Campania, Puglia, Basilicata, Calabria, Sicilia e Sardegna. Questi riferimenti sono elaborazioni descrittive, distinte dagli indici ufficiali dei prezzi delle case.

Oltre ai sei confronti calabresi, sono inclusi tre comuni meridionali sulla costa, tutti nella fascia tra 50 e 100 mila abitanti a inizio 2025. Vittoria condivide con Lamezia la condizione di comune non capoluogo e la classe di mercato M della fornitura NTN 2025. Brindisi e Trapani hanno aeroporti e funzione di capoluogo e ricadono nella classe L. Sono confronti esplorativi, senza abbinamento econometrico. A Trapani lo [scorporo di Misiliscemi nel 2021](https://def.finanze.it/DocTribFrontend/getPrassiDetail.do?id=%7BFCFA89FF-F70E-43C7-A62D-23D73F97A368%7D) limita i confronti nel tempo.

Fonti per la classe demografica | [Vittoria, ISTAT](https://www.istat.it/wp-content/uploads/2026/04/19_Focus_Censimento_Popolazione_-Sicilia_2024.pdf) · [Trapani, Regione Siciliana](https://www.regione.sicilia.it/system/files/2026-10/D.A.%20n.%20570%20del%2020.10.2026_0.pdf) · [Brindisi, Regione Puglia](https://burp.regione.puglia.it/documents/20135/2594248/DEL_CONS_282_2025.pdf/5ef43489-8dd5-1568-9a20-2124c1d3d321?download=true&t=1762180992519)

## Rigenerazione e revisioni

Python 3.10 o successivo e `requests`. Eseguire i comandi dalla cartella degli script. `raw` è una cache di lavoro esclusa dalla pubblicazione. Usare una cartella di uscita separata finché i controlli non sono superati.

```bash
python fetch_omi.py --raw raw
python process_omi.py --raw raw --out build
python history_omi.py --raw raw --out build
OMI_DATA=build python test_omi.py
```

Per acquisire revisioni e nuovi semestri usare `python fetch_omi.py --raw raw --refresh`, quindi rielaborare. Il download evita di scaricare file Git invariati, conserva nella cache le versioni superate per impronta e aggiorna `raw/omi.lock.json`. Le schede GeoPOI storiche sono conservate in cache e possono essere ricontrollate usando una nuova directory. La copia di riferimento delle quotazioni AgID si aggiorna nel tempo. Quando cambia, la vecchia impronta può essere riprodotta soltanto da una cache conservata. La verifica interrompe l’elaborazione se l’ultima fotografia AgID e la fornitura divergono. Valutare i cambiamenti prima di sostituire i risultati pubblici e la versione del file di blocco.
