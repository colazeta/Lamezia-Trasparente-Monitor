# Cartografia regionale · verifica del 28 dicembre 2026

Il controllo ha recuperato la rete idrografica derivata dal DBT e due tabelle pubbliche. Restano da acquisire le sagome e le unità volumetriche del DBT 5k. I risultati restano separati da inventario, modelli pubblicabili e dati dell’Atlante.

## Come ripetere la verifica

Dalla cartella `lamezia3d`, con le dipendenze in `requirements.txt`, indicare la cartella della prima elaborazione contenente `boundary.geojson` e `routes.geojson`, seguita da una cartella privata, esterna alla distribuzione e dedicata a questa versione.

```bash
python dbt.py /tmp/lamezia-01 /tmp/lamezia-regionale-01
python dbt.py --check-index
```

Il primo comando scarica tre risorse con impronte SHA-256 fissate nel codice, oppure usa la copia verificata. Salva `hydro.parquet` e `dbt-qa.json`, con URL, impronte degli ingressi, conteggi e confronti. In caso di nuova edizione controllare scheda, termini, schema e unità prima di aggiornare gli hash in revisione. Mantenere separata la copia precedente. La seconda esecuzione su cache ha restituito gli stessi SHA-256 per entrambi i prodotti. Riletti il GeoParquet e il rapporto, verificati identificativi univoci per questo snapshot, CRS, validità, dimensioni e monotonia delle lunghezze nei tre confronti.

Il secondo comando verifica autonomamente il servizio ArcGIS. Un errore applicativo deve produrre un codice di uscita diverso da zero anche con HTTP 200. Al controllo il servizio segnalava un problema SSL/HTTPS di ArcGIS Web Adaptor, confermato anche nella query del livello 0. Le altre acquisizioni funzionano indipendentemente da questo servizio.

## Cosa copre il rilievo regionale

**T17 · Regione Calabria, [Idrografia superficiale](https://geoportale.regione.calabria.it/dataset/idrografia-superficiale)**. [Metadato](https://cartografico.regione.calabria.it/geoportal/rest/metadata/item/fb84af339ab0432d972bcce2edbb1436/xml) del 27 gennaio 2026, revisione del dato 22 aprile 2013. Scala 1:5.000, EPSG:32633 nel file, assi 2D di fiumi, torrenti anche stagionali e canali. Il produttore descrive una derivazione dalle classi del DBT con raccordi e normalizzazione. Data di rilievo locale, accuratezza numerica, larghezza e quote indeterminate. Vincoli indicati come «non identificati». Tenere l’estratto in istruttoria privata, verificare trasformazione e redistribuzione con la Regione prima di qualsiasi rilascio.

Il ritaglio sul confine ISTAT 2026 conserva 624 record su 98.930 regionali, di cui 504 con `NOME` valorizzato. Tutte le geometrie ritagliate sono valide, 613 linee e 11 multilinee. Si conserva `source_fid`, indice del record associato all’impronta dell’archivio. I conteggi descrivono elementi cartografici, più tratti possono appartenere allo stesso corso d’acqua.

Confronto con 126 elementi `waterway` della prima acquisizione [© OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright), 28 dicembre 2026 alle 19:46 UTC. Si uniscono geometricamente le linee di ogni fonte separatamente, poi si misura la lunghezza entro una fascia attorno all’altra fonte, in EPSG:32633.

| Fascia esplorativa | Regione vicina a OSM su 178.543,92 m | OSM vicino alla Regione su 109.073,97 m |
| --- | ---: | ---: |
| 5 m | 62.259,15 m | 61.920,44 m |
| 10 m | 73.866,87 m | 73.231,23 m |
| 20 m | 80.890,24 m | 79.857,23 m |

La vicinanza può includere canali paralleli o incroci. Le classi e le date differiscono, l’indipendenza delle fonti resta indimostrata. Evitare di sommare le reti o dedurre precisione e omissioni dalle distanze. Il passo successivo è confrontare i tratti divergenti con rilievi datati e verificare la continuità in corrispondenza degli attraversamenti.

## Edifici e condizioni di riuso

- **T03 · Regione Calabria, [DBT 5k](https://geoportale.regione.calabria.it/dataset/database-geotopografico-5k)**. Rilievo 2007–08, aggiornamento alle regole tecniche del 2011. [Scheda del quadro di unione](https://cartografico.regione.calabria.it/geoportal/rest/metadata/item/95d036e0ab7d4f93aa50ebd29f50a817/xml) del 13 marzo 2026, indice del 2020, SHP WGS84/UTM 33N. Il [catalogo](https://portalecartografico.regione.calabria.it/dataset) qualifica il vettoriale come open data. La scheda del servizio riporta vincoli «non identificati». Verificare licenza delle singole tavole, quote, accuratezza e datum verticale. Appena torna disponibile interrogare il quadro col confine, conservare link e hash per foglio, confrontare edifici e corpi senza sostituzione automatica. Lo [storico degli ingressi EUBUCCO](https://s3.eubucco.com/eubucco/v0.2/additional/input-datasets-metadata.xlsx) riporta DBT25K, 2008, IODL 2.0, EPSG:25833 e assenza di altezze per la Calabria. Controllare possibili derivazioni comuni.
- **[DBT 5K nel catalogo nazionale](https://dati.gov.it/view-dataset/dataset?id=136d34a4-1140-439d-bd37-ebbf55af59c2)**. L’unico CSV di Regione Calabria (CC BY 4.0) contiene nove righe di ambiti provinciali. Nessuna sagoma o coordinata. La licenza riguarda il CSV.
- **[CTRN Calabria](https://dati.regione.calabria.it/opendata/api/3/action/package_show?id=carta-tecnica-regionale-numerica-ctrn)**. Scheda CKAN aggiornata il 2 gennaio 2024, scala 1:5.000, CC BY 4.0. Il [collegamento ZIP](https://1drv.ms/u/s!AjlDHCQquy5KgdNn6XxxfrEl2ZZeMg?e=SAnKUn) ha restituito la pagina di blocco Microsoft. Contenuto e copertura locale da verificare.
- **[Edifici strategici dei 48 contesti territoriali](https://dati.regione.calabria.it/opendata/api/3/action/package_show?id=edifici-strategici-dei-48-ct-della-regione-calabria)**. Regione Calabria, 2022, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Tre righe su 70 indicano Lamezia Terme come Comune di riferimento, con cinque campi descrittivi compilati. Il CSV non fornisce coordinate o perimetri. Nessun aggancio automatico agli edifici e nessuna deduzione sull’uso corrente.
- **[SIT comunale](https://lameziaterme.geoportale.cloud/)**. Consultazione cartografica pubblica. Nessun download edilizio con licenza verificata individuato nella ricognizione. Non sono state estratte geometrie dal visualizzatore.
