# Terreno comunale

Dopo la creazione di `out/boundary.geojson`, eseguire da questa cartella
`python terrain.py /percorso/tinitaly-1.1.tif /percorso/out`.
Il primo argomento è la cache esterna al repository. Il primo avvio scarica
la [copertura WCS](https://tinitaly.pi.ingv.it/TINItaly_1_1/wcs?service=WCS&request=getCapabilities)
in una richiesta. Le esecuzioni successive verificano SHA-256 prima del riuso.
Per una nuova edizione usare cache e directory di uscita distinte, esaminare
le differenze di copertura, griglia e quote prima di cambiare il digest.

Tarquini S., I. Isola, M. Favalli, A. Battistini, G. Dotta (2023).
[TINITALY, a digital elevation model of Italy with a 10 meters cell size
(Version 1.1)](https://doi.org/10.13127/tinitaly/1.1). Istituto Nazionale di
Geofisica e Vulcanologia (INGV). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
secondo la [pagina ufficiale](https://tinitaly.pi.ingv.it/Download_Area1_1.html).
Mantenere credito, licenza e modifiche sui derivati. Terreno interpolato da TIN
pluriepoca. Datum verticale e accuratezza locale da verificare prima di fusioni
con DSM, LiDAR o quote di progetto.

## Verifica del 28 dicembre 2026

Il ritaglio WCS da 44.040.932 byte usa EPSG:32632. Due acquisizioni
hanno prodotto lo stesso SHA-256 e lo stesso GeoTIFF finale. Maschera per
centro di cella sulla geometria ISTAT 2026, passo 10 m in entrambi i sistemi.

| Griglia | Interni | Validi | NoData | Estremi in metri |
| --- | ---: | ---: | ---: | --- |
| WCS 32632 | 1.623.804 | 1.622.735 | 1.069 | 0–1.315,28 |
| dtm.tif 32633 | 1.608.432 | 1.607.340 | 1.092 | 0,01–1.314,80 |

La riproiezione bilineare cambia dimensioni a terra e posizione dei centri.
Tutte le celle valide del derivato sono ricampionate. Nessun riempimento
dei vuoti. Il valore -9999 identifica celle esterne o mancanti, distinguibili
rasterizzando il confine sulla griglia finale come in terrain.py.
Zero può essere una quota valida. Il report dtm-qa.json registra anche i salti
fra celle valide vicine. Il massimo est-ovest di 19,91 m su 10 m richiede
verifica locale. Restano da confrontare costa, alvei, depressioni, raccordi
e quote assolute con rilievi indipendenti. Nessuna accuratezza certificata.

I 1.092 centri senza quota sulla griglia finale ricadono nell'intervallo
E 605325–605985, N 4300725–4309265, sul margine occidentale costiero.
Distanza massima dal contorno ISTAT 46,72 m, mediana 9,81 m. Per replicare,
estrarre le coordinate dei centri con `rasterio.transform.xy` per
`inside & (data == NODATA)` e misurare la distanza planare dalla geometria
`area.geometry.item().boundary` in EPSG:32633.

## Reti di superficie e idrografia

`python routes.py /percorso/routes-osm.json /percorso/out` conserva la risposta
Overpass esternamente al repository. Usare una cache nuova per ogni aggiornamento,
conservare quella precedente per replicare i conteggi. Un timeout del servizio può
richiedere di ripetere l'acquisizione in seguito. Il file routes-qa.json registra
data della base OSM, query, hash e conteggi. Dati © OpenStreetMap contributors,
[ODbL 1.0](https://www.openstreetmap.org/copyright). Tenere separata questa banca
dati e rispettare attribuzione, condivisione e disponibilità del derivato ODbL.

Al 28 dicembre 2026, 19:46:09 UTC, 5.803 way nella selezione Overpass, 4.151
identificativi distinti con tratti interni al confine. Sono 3.851 highway,
174 railway e 126 waterway, anche percorsi minori. GeoJSON WGS84 con 4.109
LineString e 42 MultiLineString. L'intersezione conserva solo i tratti lineari,
anche per contorni di aree. Verificare sempre area, layer, tunnel e bridge prima
di proiettare sul terreno. Sono presenti 221 way con tag bridge e 71 con tunnel.
Il filtro spaziale per nodi può omettere attraversamenti molto lunghi. Mancano
topologia navigabile, quote e verifica indipendente della completezza.
