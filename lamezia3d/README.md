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
