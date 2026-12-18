# Lamezia senza auto · Atlante della mobilità

Studio sperimentale del 18 dicembre 2026 per [#2321](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2321). La pagina `/atlante-mobilita?vista=isocrone` stima dove si può arrivare partendo all’ora impostata. Lo schema delle 18 linee resta in `?vista=schema`. Le coordinate si usano solo nella vista geografica. Calcolo locale nel browser, senza registrare la partenza o interrogare un servizio cartografico esterno.

Il collegamento a [Lamezia ciclabile](../geo/ciclabilita.md) conserva il percorso `/lamezia-ciclabile`. Le due stime rispondono a domande diverse. Per bici e servizi si contano i residenti che possono raggiungere un servizio partendo dalla propria sezione. Per autobus e cammino si stimano i residenti nelle zone raggiungibili da una partenza scelta. Le percentuali non sono direttamente confrontabili.

## Fonti e copertura

- [Lamezia Multiservizi](https://www.lameziamultiservizi.it/trasporti/orari-e-linee/), 18 schede di linea consultate il 18 dicembre. 348 colonne di servizio o viaggi direzionali, compresi quelli stagionali, 3.306 passaggi con orario. Non sommare questi viaggi per ricavare le corse giornaliere. Per il feriale invernale si contano 217 corse su 17 linee, per quello estivo 212 su 15, per i festivi ordinari rispettivamente 81 su 4 e 90 su 5. Ogni corsa ha almeno due località distinte utilizzabili nella configurazione estesa. I dati orari sono una trascrizione sperimentale dei fatti contenuti nelle schede, senza grafica, loghi o PDF. La disponibilità pubblica delle tabelle non documenta una licenza aperta. Verificare le condizioni di riuso e la validità con il gestore prima della messa in produzione.
- [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap contributors, estratto [Geofabrik Sud](https://download.geofabrik.de/europe/italy/sud.html) del 17 dicembre 2026, ore 21:20:51 UTC. Rete e supporti derivati resi disponibili sotto [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), scaricabili dalla pagina. L’estratto viene ritagliato sul comune più una fascia di 600 m. Il margine permette brevi uscite dal confine. Sono conteggiati solo i residenti di Lamezia Terme.
- I nomi delle schede sono ricondotti a 93 riferimenti. In `scripts/mobilita/fermate.json` ogni riga riporta nome, identificativo e qualità. I prefissi n e w indicano nodo o via OSM. Per 32 punti si usa una fermata OSM, per 43 un riferimento indicativo, per 18 manca la posizione. Le vie usano il punto a metà lunghezza del singolo elemento selezionato. Per la linea 91 si usa il [punto di accesso del polo INAIL](https://www.inail.it/content/dam/inail-hub-site/documenti/eventi/2025/03/progr-evento-Patronati-lamezia.pdf#page=3), indicativo. Fra 3.306 passaggi, 2.356 corrispondono a punti di fermata OSM, 782 a luoghi indicativi, 168 restano senza posizione. Particolarmente incompleta la 17 bis con 3 località su 8. Il filtro restrittivo esclude salite e discese su tutti i riferimenti indicativi. In questo caso le linee 17 bis e 91 non hanno abbastanza punti distinti per simulare un viaggio. La posizione di una fermata OSM non certifica la singola banchina, il verso di servizio o l’accessibilità.
- Elaborazione su dati [ISTAT per sezioni](https://www.istat.it/notizia/dati-per-sezioni-di-censimento/) e [basi territoriali](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it) salvo diversa indicazione. P1 del 2023 dal [livello già verificato](istat-sezioni-censimento-lamezia-qa.md). Si usano le geometrie originali 2021 della Calabria, identificativo SEZ21_ID a 13 cifre, PRO_COM 79160. Escluso il codice fittizio 8888888. Dopo la trasformazione da EPSG:32632 a 32633 si ripara l’auto-intersezione della sezione 12 senza differenza apprezzabile di superficie. Si semplifica a 5 m solo per visualizzare i contorni. Il tocco è indicativo vicino ai confini.

## Metodo

Il grafo comprende 29.726 nodi stradali e 31.036 archi geometrici. Si escludono autostrade, strade riservate ai veicoli, accessi vietati, privati o condizionati, aree chiuse e barriere codificate nello script. Per i raccordi, le ciclabili e i percorsi equestri si richiede un’indicazione pedonale. Sulle strade principali si considerano accesso esplicito, marciapiedi e alcuni contesti urbani a velocità ridotta o con odonimo urbano. Si rispettano i sensi di percorrenza pedonali espliciti. Scale e sentieri possono rientrare nel grafo. I dati non attestano percorribilità, sicurezza o assenza di barriere.

Si aggiungono 75 nodi di riferimento e 73 raccordi rettilinei fino al nodo più vicino entro 100 m, valorizzati come cammino. Gabella e Bivio Cantina Bruzia restano punti isolati utilizzabili in bus. La partenza libera è il nodo stradale indicato dopo il tocco, entro 100 m. La distanza di aggancio del tocco è esplicitata e non entra nel tempo. I raccordi approssimano l’accesso e possono ignorare ostacoli fisici. Il modello non considera pendenze o ritardi.

Un cammino minimo iniziale calcola l’accesso a piedi. Ogni passaggio sulle corse parte dai tempi fissati nel passaggio precedente. Dopo ogni discesa si rilassano gli archi con Dijkstra a più sorgenti. Sono ammesse al massimo due salite con cinque minuti di margine oltre all’eventuale cammino di cambio. Attesa inclusa, passo iniziale di 4,5 km/h, orizzonte di 90 minuti. L’algoritmo può proseguire a bordo oltre le località senza coordinate. Nessuna interpolazione delle celle prive di orario. Le fasce 15, 30, 45, 60 e 90 minuti sono intervalli sulle strade raggiungibili, interpolati lungo ciascun arco dai soli estremi consentiti. Il rientro è una ricerca distinta dopo la sosta. Una corsa ipotetica copia solo il tratto residuo di un viaggio, traslato nel tempo.

I nomi uguali sono aggregati anche al ritorno. Alcuni tempi tra località sono molto brevi rispetto alle distanze dei riferimenti, ad esempio fra Vetere e Marinella. Non dedurre da questi punti la velocità o il tracciato effettivo del mezzo. Verificare le varianti e i trasbordi scolastici. Si usano le singole schede anche quando il prospetto festivo separato riporta differenze. La 10 è estiva anche nei festivi. La corsa serale delle 23:00 arriva dopo la mezzanotte, quella delle 00:15 vale anche come prosecuzione del servizio della sera precedente. Mancano un calendario con date di validità e le eccezioni delle festività speciali. Per cautela le corse via Sirio sono escluse nei festivi, benché il titolo della navetta indichi sette giorni su sette. La quinta riga della 90 contiene graficamente 08:00 per la partenza delle 07:50, il testo estraibile manca dell’orario. Questa unica integrazione manuale è vincolata all’impronta del PDF.

### Popolazione

Su 317 sezioni geografiche, 246 hanno un valore P1 (di cui 22 a zero) e 71 sono senza dato. Si campionano a intervalli di massimo 20 m gli archi bidirezionali residential, living_street, pedestrian e unclassified. Ogni campione, associato alla sezione che lo contiene, pesa per la lunghezza che rappresenta. Il contributo al numeratore è P1 moltiplicato per la frazione di lunghezza raggiunta. Si considera il tempo minore dai due estremi senza duplicare il contributo. Il denominatore di ogni sezione comprende anche gli archi isolati. La rete consente di ripartire 65.891 persone in 194 sezioni. Altre 30 sezioni con 1.349 residenti non hanno supporto stradale idoneo. Le sezioni senza dato restano distinte da quelle prive di residenti. Totali esposti arrotondati alle decine.

La distribuzione interna assume una densità uniforme lungo le strade locali. Può sopravvalutare aree con pochi edifici e sottovalutare quelle con alta densità abitativa. La quantità stimata riguarda i residenti nelle zone di arrivo. Non misura i passeggeri, i residenti in grado di raggiungere l’origine o l’effetto causale di un potenziamento.

## Riproduzione

Dalla radice del repository con Python 3.12, osmium-tool 1.18, unzip e pnpm. La build ordinaria usa i tre file statici già generati, senza download degli originali.

```bash
work=$(mktemp -d)
python3 -m venv "$work/venv"
py="$work/venv/bin/python"
"$py" -m pip install -r scripts/mobilita/requirements.txt
curl -fL 'https://download.geofabrik.de/europe/italy/sud/sud-261217.osm.pbf' -o "$work/sud.pbf"
curl -fL 'https://www.istat.it/storage/cartografia/basi_territoriali/2021/R18_21.zip' -o "$work/r18.zip"
printf '%s  %s\n' 25616cc7eac179ec8d72e8d72090d033739d05f48ec64b65a175ce25172b5b92 "$work/sud.pbf" 7247e32a7ebe691db1cca82091fc04871be5b42f4a53f01b0ec1ea6ce6b3a2b1 "$work/r18.zip" | sha256sum --check
unzip -q "$work/r18.zip" 'SHP/*' -d "$work"
osmium extract -b 16.13,38.815,16.445,39.07 -s complete_ways "$work/sud.pbf" -o "$work/local.osm.pbf"
"$py" scripts/mobilita/rete.py "$work"
"$py" scripts/mobilita/orari.py "$work" artifacts/lamezia-trasparente/public/data/mobilita/orari.json
pnpm --filter @workspace/lamezia-trasparente run test src/pages/mobilita/routing.test.ts
pnpm run typecheck
pnpm run build
```

Per aggiornare, controllare il repertorio e i PDF a ogni cambio di servizio. Il parser verifica ciascuna impronta SHA-256 prima di leggere le tabelle. Se cambia una scheda, ricontrollare visivamente glifi, colonne, orari, note e stagioni prima di aggiornare `schede.json` e i test. Rivedere i riferimenti OSM e l’estratto a ogni nuova edizione. Ricalcolare i pesi con ogni aggiornamento ISTAT. Se Geofabrik ritira la versione giornaliera, serve una copia con la stessa impronta per riprodurre esattamente il risultato. Per il confronto numerico usare le asserzioni del test.

### Formati scaricabili

- `rete.json.gz` contiene coordinate WGS84 alternate (longitudine meno 16 e latitudine meno 38, scalate di 100.000), archi in gruppi di quattro valori (origine, fine, decimetri, maschera di direzione con 1 avanti e 2 indietro), contesto, confine e dizionario dei luoghi.
- `sezioni.json.gz` contiene per sezione ID, P1 o null, contorno e gruppi di cinque valori (due estremi dell’arco, distanze in metri dai due estremi, peso in centimetri).
- `orari.json` contiene linea, profili applicabili e coppie luogo/minuto da mezzanotte. I ed E sono i feriali invernale ed estivo, F e D i festivi ordinari invernale ed estivo.
