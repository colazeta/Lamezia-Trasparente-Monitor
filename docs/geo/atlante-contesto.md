# Orientarsi intorno a Lamezia Terme

Il [fondo locale](../../artifacts/lamezia-trasparente/src/data/atlas-context.json) mostra il profilo della Calabria, i confini condivisi dai comuni vicini e i nomi di alcuni centri abitati. Si carica insieme all’Atlante senza richiedere mappe esterne. I riferimenti servono per orientarsi. Per misurazioni e sovrapposizioni geografiche usare le geometrie originali.

## Fonte e limiti

Elaborazione di Lamezia Trasparente dalle [basi territoriali ISTAT 2021 della Calabria](https://www.istat.it/storage/cartografia/basi_territoriali/2021/R18_21.zip), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). È lo stesso archivio usato per le [località statistiche di Lamezia](../data-sources/atlas-places.md). L’edizione è stata controllata il 12 dicembre 2026.

- Il perimetro regionale deriva dall’unione dei 29.875 poligoni di sezione dei 404 comuni in EPSG:32632. Anche le piccole geometrie convenzionali 8888888 partecipano alla sola ricostruzione della superficie continua, per evitare buchi artificiali. Sono escluse dai punti di ancoraggio e dalle analisi di popolazione. Le acque interne rientrano nella superficie regionale.
- Il tratto costiero vicino al comune conserva i vertici originali prima della conversione a WGS84. Si considera il tratto occidentale a ovest del baricentro comunale, da 10 km a sud a 10 km a nord degli estremi comunali. Altrove la tolleranza di semplificazione è 50 m. Il fondo copre la sola Calabria.
- Le linee di contesto sono condivise tra comuni esterni il cui territorio dista al massimo 10 km da quello di Lamezia. La semplificazione usa una tolleranza di 45 m. Il confine comunale di Lamezia e le 317 sezioni censuarie conservano i propri livelli e le relative fonti.
- Per ciascuno dei 41 comuni vicini si considera la località con `CENTRO_CL = 1` nella tabella ISTAT `LOC_R18_21.csv`. Il nome è quello della località. Il punto usato per collocare la scritta sta dentro la componente più estesa della località, ricostruita dalle sue sezioni tramite `LOC21_ID`. Non identifica un edificio o un indirizzo. L’ordine segue la distanza dal baricentro del territorio di Lamezia. La mappa può nascondere le scritte sovrapposte.

## Riproduzione

Per la generazione sono stati usati Python 3.12, pyogrio 0.13.0, pyproj 3.8.0, NumPy 2.3.5 e Shapely 2.2.0 con GEOS 3.14.1. Sono strumenti di lavorazione esterni al sito. Le coordinate del file sono in EPSG:4326 con sei decimali. L’ordine dei punti GeoJSON è longitudine, latitudine.

Dalla radice del progetto, con l’archivio ISTAT originale scaricato fuori dal repository, eseguire i controlli seguenti.

```bash
python3 -B scripts/territorio/atlas_context.py /percorso/R18_21.zip
python3 -B scripts/territorio/atlas_context_test.py
```

Il primo comando verifica l’impronta dell’archivio, rigenera il fondo in memoria e lo confronta con il file pubblicato. Il secondo esegue i controlli locali senza ZIP. Per aggiornare il fondo dopo la revisione della fonte aggiungere `--write` al primo comando. Le verifiche precedono la sostituzione atomica del file. In caso di rettifica ISTAT, riesaminare geometrie, nomi, copertura e condizioni di riuso insieme all’indice delle località.

L’edizione verificata pesa 89.619 byte. La sua impronta SHA-256 è `ab0a39e97fc28a40b3c2fb922b1615909e9bde86d2d193c8aa3473e135492a64`.

## Uso nella mappa

Il fondo «Atlante» si attiva con i dati ufficiali. Scegliendo «Strade» o «Aerea» si passa al servizio cartografico indicato sulla mappa. I nomi delle località ISTAT si possono nascondere da «Livelli». Il link di condivisione conserva questa scelta con `nomi=0`. I link precedenti mostrano i nomi per impostazione predefinita.

All’interno di Lamezia ciascuna scritta usa un punto interno di una delle sezioni associate alla località. Tra i punti interni calcolati per la simbologia, si sceglie quello più vicino alla loro media, correggendo la distanza longitudinale per la latitudine. Le località associate a più sezioni hanno precedenza nel posizionamento. Le scritte che si sovrappongono sono omesse e quelle delle località con una sola sezione compaiono ingrandendo la mappa. La ricerca rimane indipendente dalle scritte visibili. Le etichette segnalano località statistiche senza attribuire loro confini di quartiere o posizioni di servizi. Il fondo e i nomi servono alla navigazione e non entrano nell’esportazione tematica SVG.
