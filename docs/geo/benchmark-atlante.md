# Atlante territoriale · confronto dei motori cartografici

## Decisione del 19 dicembre 2026

Manteniamo Leaflet. Nel test locale si avvia prima, cambia colore più rapidamente e conserva le interazioni da tastiera delle sezioni. Sullo schermo stretto MapLibre completa prima lo spostamento singolo e presenta meno ritardi estremi nello zoom. Il trascinamento a 390 px ha la stessa cadenza mediana nei due motori. Prima di migrare ripetere su dispositivi fisici con GPU, soprattutto sulla fascia Android meno potente, e verificare la selezione delle sezioni, la navigazione da tastiera e la lettura delle fonti.

### Millisecondi per operazione

Ogni cella indica mediana / 95° percentile. Per l'avvio, con soli quattro campioni, il secondo numero coincide con il massimo. Tempi più bassi sono preferibili.

| Operazione | Leaflet 390 | MapLibre 390 | Leaflet 1280 | MapLibre 1280 |
| --- | ---: | ---: | ---: | ---: |
| Inizializzazione | 42,9 / 46,8 | 261,0 / 318,4 | 47,0 / 52,1 | 333,6 / 396,0 |
| Cambio anno | 33,4 / 34,7 | 84,3 / 254,1 | 33,4 / 36,6 | 101,8 / 294,0 |
| Spostamento singolo | 72,0 / 176,6 | 50,1 / 51,1 | 33,4 / 40,3 | 51,4 / 67,5 |
| Zoom | 35,8 / 133,1 | 50,1 / 100,5 | 33,6 / 266,2 | 50,8 / 210,2 |
| Intervallo fra fotogrammi durante il trascinamento | 16,7 / 16,8 | 16,7 / 16,8 | 16,7 / 16,8 | 50,0 / 150,0 |

I file di distribuzione JS e CSS, inclusi i moduli condivisi e il worker di MapLibre, pesano rispettivamente 46.238 e 427.514 byte comprimendo ogni file con gzip. La dimensione effettiva di un futuro bundle dipenderà dalla compilazione.

## Metodo e limiti

- Chromium 141.0.7390.0 senza interfaccia grafica, ANGLE con SwiftShader per WebGL2, finestre 390 × 720 e 1280 × 720, rapporto pixel 1. Entrambe girano sullo stesso elaboratore. Nessun dispositivo mobile fisico.
- Leaflet 1.9.4 con SVG e MapLibre GL JS 6.23.0 con sorgenti GeoJSON. Stessa scala geografica, zoom 12/13 in Leaflet e 11/12 in MapLibre. Le 317 geometrie ISTAT sono colorate per residenti 2021 e 2023 con soglie fisse di prova. Restano visibili 20 linee delle piste censite e 22 geometrie dei tratti ACI con lesioni.
- Si misura il motore isolato, con dati e librerie già caricati. Non sono inclusi il tempo di rete, le tessere di sfondo, React, le elaborazioni statistiche, il testo, i popup o i nuovi livelli puntuali. Non si può dedurre il tempo di apertura del sito.
- Quattro pagine nuove per motore e larghezza, alternando l'ordine. Per ciascuna pagina, un avvio e otto ripetizioni per cambio anno, spostamento e zoom senza animazione. Con Leaflet si attende il ritorno della chiamata sincrona, con MapLibre l'evento `idle` che comprende il lavoro asincrono. Seguono due callback di `requestAnimationFrame` per entrambi. Questa convenzione introduce un minimo di circa due fotogrammi e può penalizzare MapLibre. Misura il tempo fino alla stabilizzazione, non la prima risposta al gesto.
- Trascinamento simulato con 48 movimenti di 3 pixel, uno per fotogramma, senza attendere `idle`. Si misura la cadenza dei callback del browser. I frame possono essere correlati e un callback non garantisce che ogni pixel sia stato ridisegnato. Il test controlla la presenza delle sezioni e lo spostamento finale del centro.
- I valori di coda risentono del carico della macchina. Riesaminare il confronto se aumentano molto le geometrie contemporaneamente visibili o si introduce una distribuzione a tessere vettoriali.

## Riproduzione

Dalla radice del progetto con le dipendenze del workspace installate e un Chromium disponibile. Le librerie di prova restano fuori dal pacchetto del sito.

```sh
bench_dir="$(mktemp -d)"
printf '{"private":true}\n' > "$bench_dir/package.json"
pnpm --dir "$bench_dir" add --ignore-scripts playwright@1.62.1 maplibre-gl@6.23.0
NODE_PATH="$bench_dir/node_modules" CHROMIUM_PATH="$(command -v chromium)" node scripts/benchmark-atlas.cjs --software
```

Per la prova con accelerazione togliere `--software` e verificare il nome del renderer nel log. Indicare il percorso di Chromium in `CHROMIUM_PATH` se necessario. La variabile `ROUNDS` permette di aumentare le ripetizioni. Il programma stampa le misure grezze prima delle statistiche aggregate.

## Livelli specialistici

Con `mobilita=fermate,notte` si possono riaprire i due livelli opzionali insieme ai filtri dell'Atlante. Vite estrae due elenchi indipendenti dai dati pubblicati. Il primo contiene le 32 fermate OSM identificate, escludendo 60 riferimenti indicativi e 2 posizioni assenti. Il secondo contiene i centri dei 30 tratti da verificare della graduatoria luce e traffico. I punti collegano alle isocrone dalla fermata scelta e ai dossier di verifica. La radianza satellitare comprende luce privata e non permette di diagnosticare guasti. Per le fonti e i limiti vedere [isocrone](../data-sources/mobilita-isocrone.md) e [Lamezia di notte](atlante-notturno.md).
