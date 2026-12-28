# Riconciliazione comunale delle sagome

La procedura propone verifiche geometriche. Le impronte EUBUCCO restano la base di lavoro per conservare la continuità con i volumi esistenti. Microsoft rimane un inventario alternativo. Nessuna correzione manuale viene scritta o cancellata.

## Rigenerazione e verifica

Dalla directory di questo documento, impostare `OUT` sulla cartella di input e `RESULT` sul percorso di una nuova cartella esterna a Git. Usare le dipendenze in requirements.txt.

```bash
python reconcile.py "$OUT" "$RESULT"
LAMEZIA_RECONCILIATION="$RESULT" python -m unittest -v test_reconcile
```

Gli input sono `buildings.parquet`, `microsoft.parquet` e `inventory.parquet` in EPSG:32633. Per confrontare un'altra edizione, predisporre in una cartella separata i primi due file aggiornati insieme all'inventario di riferimento. Fonti e condizioni di riuso in [buildings.md](buildings.md). Conservare attribuzioni e licenze anche negli estratti di revisione.

La procedura verifica i digest prima e dopo l'analisi, genera in una directory temporanea e pubblica il risultato locale tramite rinomina. Una ripetizione sullo stesso percorso confronta i file byte per byte e si arresta in caso di differenze. L'ultimo test riguarda la specifica edizione congelata. Se cambiano le fonti, analizzare gli scarti prima di aggiornare i valori attesi.

## Lettura dei risultati

- `summary.json` contiene digest degli input e dei CSV, denominatori e conteggi. `review/checksums.json` identifica le mappe di revisione.
- `pairs.csv` conserva 19.669 coppie intersecanti, tra cui contatti e sovrapposizioni minime. La copertura di almeno il 10% di una delle due sagome rende 18.708 coppie archi del grafo bipartito. Un arco trascurato può collegare due gruppi diversi, identificati da eu_component e ms_component. Una sagoma disgiunta ma vicina resta priva di collegamento.
- `components.csv` assegna una decisione ad ogni componente connessa, compresi gli isolati. La chiave è il digest SHA-256 dell'elenco ordinato degli ID qualificati per inventario. Cambia al cambiare dei membri. I digest dei file distinguono le revisioni geometriche con gli stessi ID.
- `eubucco.csv` e `microsoft.csv` collegano ogni record alla componente, alla decisione e ai riferimenti originali. Il primo confronta l'ID EUBUCCO con l'inventario precedente e verifica l'uguaglianza topologica della geometria. `previous_only.csv` segnala le chiavi uscite dalla selezione. La versione di riferimento deriva dalla stessa estrazione e conferma la continuità di 19.406 sagome. Da questi confronti non si deducono demolizioni, nuove costruzioni o variazioni temporali.
- `review/cases.geojson` indicizza le componenti in WGS84 con un punto interno all'unione delle sagome EUBUCCO o, in loro assenza, Microsoft. Il punto serve a localizzare il caso. Nessuna indicazione di accessibilità o posizione di ripresa.
- `review/sample.geojson` seleziona per ciascuna delle nove decisioni le prime cinque celle distinte in ordine di chiave della componente, un caso per cella. Celle di 1 km indicizzate dalla parte intera delle coordinate UTM divise per mille. I 45 casi servono alla revisione, senza stime di accuratezza generale.

## Esito e regole

| Relazione EUBUCCO verso Microsoft | Componenti | Record EUBUCCO | Record Microsoft | Verifica |
|---|---:|---:|---:|---|
| 1:0 | 1.950 | 1.950 | 0 | Conservare e controllare il mancato riscontro |
| 0:1 | 466 | 0 | 466 | Cercare riscontro prima di aggiungere |
| 1:1 | 14.782 | 14.782 | 14.782 | Confrontare i contorni |
| 1:N | 786 | 786 | 1.700 | Verificare possibili suddivisioni |
| N:1 | 594 | 1.340 | 594 | Verificare possibili aggregazioni |
| M:N | 221 | 548 | 555 | Esaminare tutto il gruppo |
| Totale | 18.799 | 19.406 | 18.097 | Nessuna fusione automatica |

Dei 14.782 gruppi 1:1, 10.352 non soddisfano insieme IoU almeno 0,8 e distanza dei centroidi entro 3 m. Altre 371 proposte superano 3 m di distanza discreta di Hausdorff tra contorni. Restano 4.059 concordanze geometriche alte. In 1.819 la sagoma EUBUCCO deriva da Microsoft. Per 2.240 l'indipendenza non è provata. La provenienza Microsoft dell'altezza viene segnalata a parte. Le tre soglie sono operative e richiedono calibrazione. Zero conferme indipendenti.

La mappa confronta anche le unioni delle sagome per fonte. `union_iou` misura l'intersezione divisa per l'unione senza doppio conteggio interno. `axis_delta_deg` esprime la differenza angolare minima fra gli assi lunghi dei rettangoli orientati di area minima. Resta indefinita per rapporti fra lati inferiori a 1,1 o fonte mancante. L'orientamento è diagnostico e non decide il collegamento. In 191 dei 1.601 gruppi multipli la IoU aggregata raggiunge 0,8, con 87 casi 1:N, 91 N:1 e 13 M:N. Verificare per primi i confini tra corpi, cortili e coperture in questi gruppi.

Per ogni revisione conservare separatamente chiave componente, digest degli input, ID delle geometrie alternative, evidenza indipendente datata e autorizzata, autore, data, scelta e motivazione. Richiedere riesame se cambiano gli input. Conservare il dettaglio originario anche nei casi di alta concordanza.
