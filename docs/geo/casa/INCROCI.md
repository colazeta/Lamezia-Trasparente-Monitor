# Chi abita nelle zone OMI

Le 29 zone del primo semestre 2026 e le 317 sezioni ordinarie del censimento di Lamezia hanno confini diversi. Le statistiche per zona sono **stime di Lamezia Trasparente**. Il dato ISTAT originale resta consultabile per sezione nell’Atlante territoriale. La distribuzione della popolazione è riferita al 2023, anche quando si osservano quotazioni di altri anni.

## Copertura verificata il 12 dicembre 2026

| Indicatore | Copertura | Interpretazione |
|---|---:|---|
| Sezioni ordinarie | 317 | Geometrie ISTAT 2021 originali |
| Sezioni con dati nel 2023 | 246 | 67.240 residenti, 27.591 famiglie, 36.890 abitazioni |
| Sezioni con dati nel 2021 e nel 2023 | 242 | Unico insieme usato per le variazioni |
| Abitazioni senza residenti abituali nel 2023 | 9.940 | Comprendono case vuote e alloggi abitati solo da non residenti |
| Civici associati a una sola sezione e a una sola zona | 22.695 su 22.757 | Archivio ANNCSU al 1° dicembre 2026 |
| Zone con stime pubblicate | 28 su 29 | Mancano civici abbinati in E25 |
| Codici delle scuole statali localizzati | 36 su 74 | A.s. 2026/27. Più codici possono riferirsi allo stesso edificio |
| Farmacie localizzate | 15 su 21 | Elenco al 12 dicembre 2026 |

Le sezioni convenzionali 888888x e 999999x sono escluse. Sei residenti e sei famiglie della sezione convenzionale 2023 spiegano la differenza dal totale comunale. Sezioni prive di record restano senza dato. Una differenza nelle statistiche tra anni può dipendere anche da un cambio di geocodifica.

## Come si passa dalla sezione alla zona

1. Si riportano entrambi i reticoli in UTM 33N (EPSG:32633). La geometria ISTAT non valida è riparata con `make_valid`. L’intersezione comprende le sole parti di area positiva. Le sovrapposizioni residue fra zone OMI misurano circa 0,0481 km².
2. Si contano per sezione e zona i civici interni con abbinamento univoco. I punti esterni, sul bordo o in più poligoni non concorrono ai pesi. Ogni sezione con almeno tre civici validi è distribuita fra le zone in proporzione al numero di civici che ricade in ciascuna.
3. Per le sezioni con meno di tre civici si usa l’area di ogni intersezione divisa per la somma delle aree intersecate della sezione. La soglia è prudenziale. Il metodo per superficie riguarda 69 sezioni con dati 2023, pari a 1.615 residenti. Il programma verifica che per ogni sezione i pesi sommino a uno e che i totali iniziali siano conservati prima degli arrotondamenti e degli oscuramenti.
4. Si applicano gli stessi pesi ai due anni. Le quote si calcolano dopo aver aggregato numeratori e denominatori. La quota di residenti di almeno 65 anni usa la somma P27 + P28 + P29 divisa per P1. La quota di abitazioni senza residenti abituali usa A3 diviso A8. Si verifica A8 = A2 + A3. I valori assoluti sono arrotondati all’unità. Le approssimazioni dipendono soprattutto dalla ripartizione territoriale.
5. Le zone senza civici abbinati non ricevono stime censuarie. Sono omessi i totali stimati di popolazione, famiglie e abitazioni inferiori a 10, e i rapporti con denominatore inferiore a 30. Le soglie limitano l’instabilità numerica e non costituiscono garanzia di precisione. Il campo `section` rinvia alla sezione con il più alto contributo stimato alla popolazione di zona.

Un civico può servire un condominio o un’attività economica. Gli indirizzi del 2026 possono essere diversi da quelli del 2021 e 2023. Nelle campagne, negli insediamenti turistici e nelle zone produttive il rischio di errore è più alto.

- `areaCoveragePct` misura la quota di superficie di zona coperta da sezioni con dati 2023. Non misura la quota di residenti osservati.
- `splitPct` è la quota di residenti stimati proveniente da sezioni nelle quali nessuna zona comprende almeno il 95% della superficie intersecata. Anche una sezione poco divisa per area può avere civici molto concentrati nella parte minore.
- `sensitivityPct` è la differenza assoluta tra la popolazione stimata con i civici e quella ottenuta con la sola superficie, in percentuale della prima. Lo scarto è 1,8% in B6 e 37,9% in R2. La sensibilità al metodo varia quindi molto. Questa verifica non fornisce intervalli di confidenza.

## Servizi e accessibilità

Per i codici di scuola e le farmacie si cerca l’indirizzo nell’ANNCSU dopo normalizzazioni esplicite delle abbreviazioni. Si accettano i civici abbinati univocamente a una zona o le strade con almeno tre indirizzi abbinati tutti nella stessa zona. Restano esclusi i casi ambigui. Il conteggio delle corrispondenze è parziale. Un valore mancante non dimostra l’assenza di un servizio. Non si pubblicano indirizzi né nominativi.

Le distanze indicano la mediana delle distanze in linea d’aria dai civici abbinati al punto di riferimento aeroportuale ENAC e alla stazione Centrale, in km. Non esprimono tempi di viaggio, accessibilità in auto o a piedi, qualità del collegamento o rumore. Il punto aeroportuale non coincide necessariamente con il terminal.

I dati ISPRA sul suolo, sulla pericolosità da frana e da alluvione e la classificazione sismica riguardano il comune. Sono esclusi da confronti di rischio tra zone e da valutazioni di singoli immobili. Gli indicatori territoriali non dimostrano effetti causali sulle quotazioni.

## Fonti e riuso

- [ISTAT, Basi territoriali 2021 e variabili censuarie](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/) e [Censimento permanente 2021 e 2023](https://www.istat.it/notizia/dati-per-sezioni-di-censimento/), [note legali](https://www.istat.it/note-legali/). Elaborazione con [licenza CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it).
- Agenzia delle Entrate – OMI, perimetri 2026 S1. Agenzia delle Entrate e ISTAT, [ANNCSU](https://anncsu.gov.it/it/consultazione-dellarchivio/open-data/index.html). Contenuti rielaborati tramite [Cruscotto Italia, AgID](https://cruscotto-italia.dati.gov.it/comune.html?istat=079160), CC BY 4.0. Il livello censuario di Cruscotto indica [CC BY 3.0 IT](https://creativecommons.org/licenses/by/3.0/it/) per la copia distribuita.
- [Ministero dell’Istruzione e del Merito, anagrafe statale](https://dati.istruzione.it/opendata/opendata/catalogo/elements1/leaf/?datasetId=DS0400SCUANAGRAFESTAT) e [Ministero della Salute, farmacie](https://www.dati.salute.gov.it/it/dataset/farmacie), tramite AgID, [IODL 2.0](https://www.dati.gov.it/iodl/2.0/).
- [ENAC, certificato LICA](https://sacal.it/wp-content/uploads/2022/11/Certificato-Lamezia.pdf#page=2), solo coordinate del punto di riferimento. [Wikidata Q3969913](https://www.wikidata.org/wiki/Q3969913), proprietà P625, CC0.
- [ISPRA (2024), Pericolosità e indicatori di rischio frane – Piattaforma IdroGEO](https://idrogeo.isprambiente.it/) e [ISPRA (2020), Pericolosità e indicatori di rischio alluvioni – Piattaforma IdroGEO](https://idrogeo.isprambiente.it/), CC BY 4.0, tramite AgID. [ISPRA e SNPA, consumo di suolo 2025, edizione 2026](https://www.snpambiente.it/pubblicazioni/report-snpa/consumo-di-suolo-ecosistemi-urbani-e-stato-del-territorio-edizione-2026/), CC BY 4.0. Zona sismica amministrativa comunale tramite AgID.

## Riproduzione

Dalla radice del repository, con Python, GeoPandas, Shapely, pyogrio, pandas e NumPy installati, indicare il percorso dello script e del file completo delle geometrie 2026 S1.

```bash
python /percorso/incroci.py --geometry /percorso/20261.geojson --cache /tmp/lt-censimento --output /tmp/incroci.json
```

La procedura legge le variabili dell’Atlante territoriale, il suo indicatore SNPA e le geometrie ISTAT originali. Verifica gli indicatori comuni della copia AgID per tutte le sezioni abbinate, aggiungendo A2 e A3. Il file prodotto include URL, date e impronte SHA-256. Conservare una cache separata per ogni edizione. Il download avviene solo per i file mancanti. Una cache nuova interroga le versioni correnti, che possono incorporare rettifiche. Confrontare gli esiti prima della pubblicazione, soprattutto quando cambiano zonizzazione, odonimi, copertura e periodo di riferimento. Il livello resta vincolato alla geografia 2026 S1 fino a revisione.

### Controlli delle due edizioni

Il file `sezioni2021.csv` accanto allo script contiene otto variabili delle 249 sezioni ordinarie presenti nell’archivio ISTAT 2021. Per rigenerarlo aggiungere al comando l’opzione `--extract-2021 /percorso/Dati_regionali_2021.zip` dopo avere scaricato il [file per le regioni del 2021](https://esploradati.istat.it/databrowser/DWL/PERMPOP/SUBCOM/Dati_regionali_2021.zip). Questa operazione usa anche openpyxl e verifica l’impronta del foglio della Calabria. Per la presente edizione il confronto con l’[archivio regionale del 2023](https://esploradati.istat.it/databrowser/DWL/PERMPOP/SUBCOM/Dati_regionali_2023.zip) ha dato 1.976 valori concordanti su 1.976 verificati nella copia AgID delle 247 sezioni, inclusa la sezione convenzionale che viene poi esclusa. SHA-256 del foglio Calabria 2023 `40de6162994478f85773e71829dd7ec49badbef472e285ce4de855793eb1fa28`.

Le variazioni di abitazioni e residenti (`homesChangePct` e `popChangePct`) sono espresse in percentuale sul 2021. Le variazioni delle quote di abitazioni senza residenti abituali e degli ultrasessantaquattrenni (`unoccupiedDeltaPp` e `over65DeltaPp`) sono differenze in punti percentuali tra 2023 e 2021. I quattro indicatori sono calcolati sulle sole 242 sezioni comuni, con almeno 30 unità stimate in entrambi i denominatori territoriali. I livelli 2023 usano tutte le 246 sezioni disponibili di quell’anno, per cui non si può ricostruire il livello 2021 sottraendo le variazioni al livello 2023.
