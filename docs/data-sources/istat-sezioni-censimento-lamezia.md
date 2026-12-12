# Sezioni di censimento di Lamezia Terme

Il layer `istat-sezioni-censimento-lamezia` collega le [basi territoriali 2021](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/) e i [dati per sezione](https://www.istat.it/notizia/dati-per-sezioni-di-censimento/) di ISTAT. I dati sono riutilizzati con attribuzione a ISTAT e licenza CC BY 4.0, salvo diversa indicazione della fonte. Le elaborazioni e la generalizzazione cartografica sono di Lamezia Trasparente.

Il codice comunale è `079160`. Il codice nazionale della sezione è una stringa di 13 cifre. Le 317 geometrie ordinarie derivano dal file geografico 2021. Due flag separati, `matched_istat_2021_variables` e `matched_istat_2023_variables`, distinguono la presenza di una riga nei rispettivi fogli statistici. Ciascun anno usa il suo oggetto `indicators_istat_<anno>`. In mancanza di una riga, i valori statistici di quell'anno restano nulli. La superficie è una misura cartografica derivata dalla geometria a piena risoluzione e resta disponibile anche senza dati di popolazione.

Il riferimento `istat_location_2021` contiene il codice `loc21_id` su 11 cifre e il tipo numerico `tipo_loc` del DBF. Le località sono ripartizioni statistiche. Le 99 sezioni di tipo 4 indicano case sparse e non vanno attribuite alla località più vicina. Le sezioni elettorali e le sezioni urbane catastali hanno proprie delimitazioni e identificativi.

## Riproduzione

Servono le versioni di Node e pnpm del progetto, `unzip`, GDAL con `ogr2ogr`, Python 3 con pyproj e Shapely ≥ 2.1 compilato con GEOS ≥ 3.12. I pacchetti geografici sono già utilizzati negli strumenti GIS del repository. Il controllo della copertura richiede versioni che includano `coverage_simplify`. Non occorrono servizi esterni oltre al download da ISTAT.

Dalla radice del repository, il primo comando usa la cache dei tre ZIP ove presente. Il secondo acquisisce gli input dalla cache e produce il layer con il materializzatore validato.

```bash
pnpm --filter @workspace/scripts run etl:istat-sezioni-censimento-lamezia --download
pnpm --filter @workspace/scripts run etl:istat-sezioni-censimento-lamezia --extract --convert-geometry --prepare
python3 scripts/territorio/istat_geometry_qa.py data/processed/territorio/istat_sezioni_censimento_lamezia.geojson
python3 -m unittest discover -s scripts/territorio -p 'test_istat_geometry_qa.py'
pnpm --filter @workspace/scripts exec node --import tsx --test ./territorio/istat-atlante-processed-layer.test.ts ./territorio/istat-sezioni-censimento-lamezia.test.ts
```

Per ripetere la sola trasformazione, dopo avere acquisito gli input, usare `pnpm --filter @workspace/scripts run materialize:istat-sezioni-censimento-lamezia`. Il materializzatore accetta anche `--geometry-geojson`, `--variables-2021-xlsx`, `--variables-xlsx` per il 2023 e `--processed-dir` per una cartella di prova. Il campionatore esplorativo storico del comando `etl` con `--prepare --processed-dir <altra cartella>` rimane riservato all'ispezione del tracciato e non genera lo strato pubblico.

| Percorso sotto `data/raw/territorio/istat/` | File ufficiale |
| --- | --- |
| `basi_territoriali_2021_calabria/` | `R18_21.zip`, layer `SHP/R18_21_WGS84.shp` in EPSG:32632 con DBF, SHX e PRJ |
| `censimento_2021_sezioni_calabria/` | `Dati_regionali_2021.zip`, voce `R18_indicatori_2021_sezioni.xlsx` |
| `censimento_2023_sezioni_calabria/` | `Dati_regionali_2023.zip`, voce `Dati_regionali_2023/R18_Calabria_2023_sezioni.xlsx` |

I file regionali restano fuori da Git. È possibile acquisire soltanto le voci necessarie con richieste HTTP Range, verificando il CRC ZIP e le impronte dei file estratti. Il filtro GDAL `PRO_COM = 79160` precede la conversione in EPSG:4326. Nessuno strato già semplificato va usato come input.

## Revisione e pubblicazione

Controllare le rettifiche al rilascio ISTAT e usare `--force` se occorre rinnovare la cache degli archivi in una copia di lavoro. Prima di accettare una nuova edizione, verificare gli identificativi, le sezioni fittizie, le definizioni delle variabili e i cambiamenti della geocodifica. Eventuali nuovi hash dei fogli o cambiamenti nella copertura richiedono una verifica e un aggiornamento espliciti dei controlli, del registro e del rapporto QA.

La pipeline prepara in una cartella temporanea il GeoJSON, i metadati con impronte SHA-256 e il dizionario. Solo dopo le verifiche di struttura, copertura e scrittura sostituisce i file in `data/processed/territorio/`. In caso di errore di sostituzione tenta di ripristinare quelli già sostituiti. La versione revisionata resta nella cronologia Git. Le pubblicazioni si effettuano mediante pull request e controlli del repository.

- [Risultati, metodologia e limiti](istat-sezioni-censimento-lamezia-qa.md)
- [Registro del layer](../../data/processed/territorio/istat_sezioni_censimento_lamezia.layer.json)
- [Metadati della lavorazione](../../data/processed/territorio/istat_sezioni_censimento_lamezia.metadata.json)
- [Dizionario dei campi](../../data/processed/territorio/istat_indicator_dictionary.json)
