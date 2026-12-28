# Inventari e confronto delle sagome

## Riproduzione

Usare Python 3.11 o successivo, GeoPandas, Shapely 2, pyarrow e pyogrio. Partire da una cartella di uscita nuova per ogni versione, con il solo `boundary.geojson` prodotto da `boundary.py`. Da questa directory, impostare `RAW` e `OUT` su percorsi esterni a Git.

```bash
python buildings.py --fetch "$RAW"
python buildings.py "$RAW/calabria.parquet" "$OUT" "$RAW/122010132.gz" "$RAW/122010133.gz"
LAMEZIA_OUTPUT="$OUT" python -m unittest -v test_buildings
```

Per la sola estrazione EUBUCCO omettere entrambi i file gzip. In questo caso eseguire i test senza LAMEZIA_OUTPUT. Il download controlla SHA-256 anche sui file presenti. Per una nuova edizione rivedere URL, digest, licenze, schema e copertura dei tasselli prima di aggiornare le regressioni. Archiviare separatamente le correzioni manuali. Promuovere l'intera cartella solo dopo i controlli.

## Fonti verificate il 28 dicembre 2026

- [EUBUCCO v0.2](https://eubucco.com/data/download/v0.2), consorzio EUBUCCO, ITF6, GeoParquet EPSG:3035. [ODbL 1.0](https://docs.eubucco.com/latest/license/) per questo estratto. Le eccezioni Praga e Abruzzo non compaiono. Attribuire EUBUCCO, Regione Calabria, © OpenStreetMap contributors e Microsoft. Per la diffusione del database derivato mantenere [ODbL](https://opendatacommons.org/licenses/odbl/1-0/), avvisi, accesso al database o alle modifiche e attribuzione visibile anche sui prodotti. Verificare nuovamente prima della pubblicazione.
- [Metadati degli input](https://s3.eubucco.com/eubucco/v0.2/additional/input-datasets-metadata.xlsx), voce gov-italy-calabria. Regione Calabria, BDT_Calabria 2008, EPSG:25833, IODL 2.0, acquisizione indicata 1 settembre 2021. Provenienza indiretta. Verificare eventuali edizioni regionali più recenti.
- [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), distribuzione 2026-02-03, [indice](https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv) del 23 febbraio per queste righe, GeoJSONL WGS84. I due quadkey a zoom 9 coprono l'inviluppo comunale. Allegare il testo [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/) a ogni redistribuzione dei dati Microsoft. I valori di confidenza originali restano distinti dal giudizio di corrispondenza.
- URL esatti e SHA-256 in `buildings.py`. Date di osservazione locali, accuratezza metrica indipendente, risoluzione e riferimenti verticali non accertati. Le altezze sono relative, in metri.

## Selezione e limiti

Su 877.882 record ITF6, il punto interno GEOS in EPSG:3035 nel confine ISTAT 2026 seleziona 19.406 candidati. Le sagome rimangono intere, anche al bordo. Per confronto, 19.436 intersecano il Comune e 19.388 sono interamente contenute. Il solo city_id IT079160 identifica 19.449 record. Il centroide restituisce anch'esso 19.406, ma scambia gli ID 8154637f00a343d6-0 ed eb0c885092384521-0. L'intersezione dei due criteri dà 19.405 come nel riferimento preliminare. Mancano evidenze che questa fosse la regola storica. Mantenere visibile lo scarto di un candidato stimato.

`buildings.parquet` conserva gli ID EUBUCCO, le provenienze degli attributi e gli intervalli disponibili. Le geometrie EPSG:32633 provengono da Regione Calabria (14.798), Microsoft (4.255) e OSM (353). Per le altezze risultano 15.282 stime EUBUCCO, 4.082 valori Microsoft e 42 OSM. Di 19.406 valori grezzi, 33 zeri restano solo in height_raw e 19.373 sono positivi. Il filtro volumetrico di 2 m lascia fuori 2.321 valori Microsoft inclusi gli zeri. Si tratta di una soglia di revisione. Nessun valore è qui certificato.

## Coda di revisione

`microsoft.parquet` raccoglie 18.097 record con punto interno in WGS84 nel Comune, riproiettati in EPSG:32633. Chiave SHA-256 della riga senza spazi esterni, tassello e riga da 1. Le chiavi identificano record nella versione congelata, senza implicare identità edilizia fra edizioni.

`comparison.csv` conserva 19.669 coppie intersecanti, compresi i contatti, su 17.549 ID EUBUCCO. Riporta IoU, frazioni coperte, differenza di area EUBUCCO meno Microsoft, distanza fra centroidi e Hausdorff discreta dei contorni. Un arco conta nel grado se copre almeno il 10% di una delle due aree. Hanno grado maggiore di uno 1.049 record EUBUCCO e 855 Microsoft. Le 4.430 proposte richiedono grado uno da entrambi i lati, IoU almeno 0,8 e distanza dei centroidi entro 3 m. Sono soglie esplorative da calibrare. Di queste proposte, 1.819 riguardano una sagoma EUBUCCO già di origine Microsoft. Nessuna fusione, nessuna validazione indipendente. Controllare prima i casi multipli, l'epoca delle fonti e le differenze di perimetro con ortofoto autorizzate.
