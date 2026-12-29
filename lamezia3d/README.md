# Lamezia 3D · base comunale sperimentale

Iterazione del 28 dicembre 2026. Coordinamento #2590. Ripartire da [progress.psv](progress.psv) (B bassa, M media, A alta), [terreno e reti](terrain.md), [inventari](buildings.md) e [attribuzioni](web/credits.txt). Lo spazio di lavoro comprende tutto il Comune. Nessun aggiornamento automatico del sito.

## Audit e decisioni

Base 327ad176767e6e3178198284d147bbadf1341eba. Il monorepo pnpm ha già il confine in data/processed/territorio, sezioni, grafo civico, identità di luogo e indici stradali (docs/geo/street-neighbourhood-ontology.md). Il plastico pubblico #2606 conserva la scena urbana e il quadro altimetrico separati in JSON compresso. La nuova pipeline aggiunge la riconciliazione comunale EUBUCCO e la visualizzazione del costruito direttamente sulla superficie, con export metrico. Il confine esistente resta intatto. Le identità lt:Building possono indicare anche complessi o sedi. Nessuna inferenza su proprietà, atti o indirizzi. Nessuna scrittura su Atlante, Work, workflow o dominio. Lo strumento è autonomo e fuori dalle route pubbliche.

Macchina con limite di 4 CPU, 16 GiB, circa 30 GiB liberi all'avvio, nessun dispositivo /dev/dri. Elaborazione CPU con Python e GDAL tramite Rasterio. Three.js locale con OrbitControls per ruotare, traslare e ingrandire. Vista iniziale ortografica obliqua, luce illustrativa, plastico bianco opzionale. Le schede leggono pick.json al primo clic. Il pannello SVG resta consultabile senza WebGL2. Mancano misure su telefono fisico, FPS e memoria. Caricamento sequenziale di due GLB, ancora senza streaming spaziale.

## Riproduzione

Usare Python 3.12 o 3.13 in ambiente virtuale su Linux. Da questa cartella, con rete, curl e tar disponibili, scegliere una cartella nuova per ogni uscita.

```bash
python -m pip install -r requirements.txt
bash generate.sh /tmp/lamezia-cache /tmp/lamezia-01
python -m http.server 3000 --bind 127.0.0.1 --directory /tmp/lamezia-01
```

Per le schermate, con Chromium in /usr/bin e Playwright Python, eseguire in un secondo terminale
`python smoke.py http://localhost:3000 /tmp/lamezia-01`.
Per riprendere una fase usare i singoli comandi di generate.sh su una copia di lavoro. Conservare gli snapshot verificati e le revisioni manuali in percorsi distinti. I dati esterni hanno le licenze indicate nei crediti. Prima di ogni distribuzione verificare attribuzioni e accesso ai database derivati, limiti Pages e dimensioni effettive. Nessun caricamento in Git degli artefatti pesanti. Ripristino tornando alla cartella precedente. Per il codice usare una PR di revert. La futura invalidazione deve coprire cella precedente e nuova, dipendenze del terreno e indici.

## Coordinate, criteri e qualità

Confine statistico ISTAT 079160 al 1 gennaio 2026, CC BY 4.0, URL e SHA-256 in generate.sh. Area EPSG:3035 di 160,923179 km². Griglia metrica in EPSG:32633 ritagliata, 209 celle di lato nominale 1 km. Il cruscotto somma aree UTM, leggermente diverse da LAEA. Una sagoma contribuisce alla cella del suo punto interno. I dischi di studio di raggio 250 m su punti indicativi OSM del registro del 27 dicembre possono sovrapporsi. Sono finestre di lavoro, senza valore di confine. sections.py collega quel punto solo se interno a una sola sezione ISTAT 2021. Importare gli ID come testo. Le date delle fonti non determinano l'epoca di esistenza di un edificio.

DTM a 10 m, anteprima campionata ogni 20 m. Triangoli solo con tre vertici validi. Minime differenze lungo i bordi rispetto al poligono. In inventory.parquet ground è la quota raster al punto interno, base la quota interpolata sul triangolo visibile. Altezza relativa tra 2 e 100 m come filtro di revisione. Estrusione con anelli interni, piano sommitale convenzionale, nessun tetto osservato. Controllo di chiusura per gruppo e verifica dei conteggi. Un punto di appoggio non risolve il contatto su tutti i fronti in pendenza. Verificare perimetri e ingressi. I livelli interni 0 e 1 descrivono impronta e volume preliminare, senza certificazione CityGML o CityJSON.

Confronto esplorativo con surface.py passando directory di uscita e due GeoTIFF Copernicus GLO-30 oppure due HGT decompressi. Per N uguale a 38 e 39, acquisiti da https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N38_00_E016_00_DEM/Copernicus_DSM_COG_10_N38_00_E016_00_DEM.tif e https://s3.amazonaws.com/elevation-tiles-prod/skadi/N38/N38E016.hgt.gz variando entrambe le occorrenze di N38. Differenza grezza rispetto a TINITALY ogni 30 m, 178574 punti, P05/mediana/P95 in metri rispettivamente −7,92/−0,50/11,34 e −8,77/−1,10/8,54. DSM, mosaici, vegetazione, datum ed epoche diverse impediscono di interpretarli come errori. Nessun riuso nei modelli. AGEA Ortofoto 2024 WMTS GetCapabilities HTTP 200, nessun diritto sui derivati dedotto. LiDAR Calabria WMS MASE HTTP 403.

## Blender e rilievi

`blender -b --factory-startup --python-exit-code 1 -P blender_import.py -- /tmp/lamezia-01`

Apre una scena vuota in background, importa GLB e crea Lamezia.blend se assente. Coordinate ENU in metri, sommare 612000 a X e 4311000 a Y per EPSG:32633. In glTF gli assi sono est, alto, meno nord. Collection terrain e buildings con materiali modificabili. Identificare i gruppi per cella, consultare first_face e faces sul GLB originale prima di modificare la topologia. Conservare ogni modifica in una copia separata con ID, data, licenza e fonte. Il ritorno automatico è da implementare.

Per i primi riscontri scegliere fronti pubblicamente visibili a Sambiase, Nicastro e Sant'Eufemia. Riprese frontali e oblique sovrapposte, misura di riferimento autorizzata, data e punto di controllo separato. Tenere originali e metadati in archivio privato, verificare diritti e oscurare persone e targhe prima di ogni diffusione. Nessun modello fotogrammetrico prodotto.

## Diagnostica e prodotti supplementari

Per riprodurre [campionamento, contatti, reti 3D e HTML autonomo](quality/README.md), copiare la directory quality accanto a una nuova uscita chiamata out, fuori da Git. Eseguire i comandi da quella directory superiore. Le reti sono spigoli Blender senza larghezza. Si è verificata la riapertura di 3.612 way highway, 133 railway e 75 waterway. La diagnosi sui bordi identifica 4.574 casi con almeno uno scarto assoluto maggiore di 1 m fra vertici del contorno e piano di base. La priorità successiva è misurare gli ingressi su pendio e distinguere basamenti, corti e muri di sostegno prima di correggere i volumi.

## Continuità con il plastico #2606

Il [plastico pubblico](../docs/geo/plastico.md) include già visualizzatore, cruscotto, itinerari ciclabili, punti storici, arredi, verde, confronto Microsoft, lotto congelato di 1.280 righe con WorldCover e WMS catastale e controlli locali. TINITALY è campionato ogni 100 m per il quadro separato a scala verticale doppia. La pipeline mensile OSM resta l'unica a scrivere quel prodotto. Il comando esistente da root è `python scripts/territorio/plastico/check.py`. Non sovrascrivere file, modifiche del browser o ipotesi illustrative.

atlas.py verifica i digest e inverte la convenzione di coordinate del plastico. Confronta in EPSG:32633 l'inventario iniziale EUBUCCO con le due raccolte già pubblicate. Al 26 dicembre 2026 risultano 5.649 ID OSM (39 altezze positive, 220 convenzionali da piani, restanti ignote) e 12.784 parti candidate Microsoft dell'Atlante. Con gli stessi criteri esplorativi di buildings.md, atlas-osm.csv contiene 6.025 coppie e 1.286 proposte, atlas-ms_row.csv 13.638 coppie e 3.263 proposte. La chiave ms_row vale solo per la tessera e l'edizione del plastico. Nessuna somma, fusione o promozione. Valori da riesaminare a ogni nuova edizione. Il confronto non costituisce una validazione indipendente.

atlas-grid.csv indica entrambe le celle solo quando il punto è coperto. 19.325 candidati su 19.406 ricevono il codice della griglia storica. La differenza simmetrica fra il confine serializzato nel plastico e ISTAT 2026 è di circa 5,255 km², misurata in UTM 33N. Verificare i margini prima di ogni migrazione. locations.csv aggrega invece le sezioni 2021 su 69 località nominate e tre codici di case sparse senza inventare nomi. Nicastro-Sambiase ha un solo codice statistico. Questi legami non implicano appartenenza amministrativa certificata.

## Seconda iterazione · appoggi e confronto comunale

Dal ramo principale della prima iterazione (#2678) conservare una cartella completa generata da generate.sh. Lavorare su un nuovo percorso esterno. Il controllo finale dipende anche da atlas.py e sections.py. Il primo modello resta disponibile per il confronto.

```bash
bash iteration2.sh /tmp/lamezia-01 /tmp/lamezia-02
test -f /tmp/lamezia-02/VERIFIED
blender -b --factory-startup --python-exit-code 1 -P blender_import.py -- /tmp/lamezia-02/model
python -m http.server 3000 --bind 127.0.0.1 --directory /tmp/lamezia-02/model
```

Dopo un errore conservare la cartella per diagnosi, ripartire su un percorso nuovo. Il marcatore VERIFIED riguarda controlli interni della generazione. Tenere separati revisioni e rilievi. Per sorgenti aggiornate rivedere le regressioni congelate dei test, i digest e i criteri di confronto prima della promozione. Per le acquisizioni indipendenti seguire [LiDAR](lidar.md) e [DBT](dbt.md). Non distribuire l'estratto idrografico regionale finché le condizioni di riuso non sono accertate.

### Appoggio geometrico

foundations.py interseca le impronte, inclusi i cortili, con le facce del terreno GLB a passo 20 m. Triangola i ritagli vincolando il bordo e calcola le quote sui piani dei triangoli. Conserva l'impronta canonica, la quota di riferimento base e la chiusura superiore a base + height. La facciata visibile varia sul pendio. Non rappresenta muri di sostegno, ingressi o fondazioni osservate. Nessuna correzione altimetrica esterna. Il volume geometrico può cambiare e non è una misura edilizia ufficiale. Per il derivato usare check_foundations.py, per il modello piatto validate.py.

La soglia operativa è 1 m sull'intera superficie. Restano piatte 12.465 basi entro soglia. Se lo spazio minimo fra terreno e sommità è inferiore a 25 cm si rinvia la correzione, per evitare pareti quasi nulle o invertite. Il margine è prudenziale, non una misura. Altri motivi di rinvio sono terreno incompleto, precisione float32 o incongruenza dei bordi. Tre volumi piatti richiedono una diversa triangolazione dei coperchi dopo arrotondamento per evitare quattro facce invertite. Il visualizzatore distingue gli esiti con l'opzione Appoggi al terreno e nella scheda della singola sagoma.

check_foundations.py riapre il GLB, controlla gruppi chiusi, orientamento, aree proiettate, quota superiore e indici di selezione. Campiona separatamente dal raster i tre vertici, tre punti medi e baricentro di ogni faccia inferiore adattata. Limite di tolleranza numerica 2 mm. Il residuo massimo di 0,325 mm esprime coerenza di calcolo con il medesimo terreno. Non misura precisione sul campo. Restano necessari rilievi indipendenti, in particolare sui pendii.

### Riscontri del 28 dicembre 2026

| Esito | 4.574 casi originari | Tutti i 17.053 volumi |
|---|---:|---:|
| Adattati | 4.477 | 4.481 |
| Entro soglia | 0 | 12.465 |
| Spazio verticale insufficiente | 78 | 78 |
| Terreno incompleto | 10 | 20 |
| Precisione | 8 | 8 |
| Topologia | 1 | 1 |

La priorità riproduce il test sui soli vertici esterni della prima edizione. Il controllo esteso trova quattro adattamenti ulteriori e dieci casi con copertura incompleta fuori dal gruppo iniziale. Il totale da verificare è 107. contact.csv distingue i massimi sui vertici originari, sulle intersezioni disponibili e sui campioni dopo l'adattamento. I valori assenti non sono zeri.

[Confronto delle sagome](reconcile.md) e review.py collegano gli ID alle proposte OSM già disponibili e ai gruppi Microsoft, senza modificare le geometrie. Dei 4.059 record ad alta concordanza Microsoft, 449 hanno anche una proposta OSM con le regole della prima edizione. Nessuna conferma indipendente. review.csv contiene ID, relazione, decisione e località. exceptions.geojson raccoglie le 107 impronte da rivedere. In locations.csv, labs.csv e tiles.csv, priority e solved contano i casi originari e quelli adattati fra loro, adapted include i quattro ulteriori, review riguarda le basi rinviate, high_ms e both contano le proposte su tutti i candidati. I 18 laboratori si sovrappongono. La riga senza codice di località conserva il caso privo di associazione univoca.

Riprendere dai 78 casi di spazio verticale insufficiente e dalle 191 componenti multiple con IoU aggregata almeno 0,8. Controllare ingressi, epoca, quote di gronda e corpi secondari. Non usare il DSM satellitare come altezza edilizia diretta. Nessuna modifica alle procedure pubbliche del plastico #2606.
