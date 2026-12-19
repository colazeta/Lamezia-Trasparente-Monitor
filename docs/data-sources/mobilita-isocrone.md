# Lamezia senza auto · Atlante della mobilità

Studio sperimentale del 18 dicembre 2026 per [#2321](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2321). La pagina `/atlante-mobilita?vista=isocrone` stima dove si può arrivare partendo all’ora impostata. Lo schema delle 18 linee resta in `?vista=schema`. Le coordinate si usano solo nella vista geografica. Calcolo locale nel browser, senza registrare la partenza o interrogare un servizio cartografico esterno.

Il collegamento a [Lamezia ciclabile](../geo/ciclabilita.md) conserva il percorso `/lamezia-ciclabile`. Le due stime rispondono a domande diverse. Per bici e servizi si contano i residenti che possono raggiungere un servizio partendo dalla propria sezione. Per autobus e cammino si stimano i residenti nelle zone raggiungibili da una partenza scelta. Le percentuali non sono direttamente confrontabili.

## Fonti e copertura

- [Lamezia Multiservizi](https://www.lameziamultiservizi.it/trasporti/orari-e-linee/), 18 schede di linea consultate il 18 dicembre. 348 colonne di servizio o viaggi direzionali, compresi quelli stagionali, 3.306 passaggi con orario. Non sommare questi viaggi per ricavare le corse giornaliere. Per il feriale invernale si contano 217 corse su 17 linee, per quello estivo 212 su 15, per i festivi ordinari rispettivamente 81 su 4 e 90 su 5. Ogni corsa ha almeno due località distinte utilizzabili nella configurazione estesa. I dati orari sono una trascrizione sperimentale dei fatti contenuti nelle schede, senza grafica, loghi o PDF. Vedi [riuso degli orari](#riuso-degli-orari).
- [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap contributors, estratto [Geofabrik Sud](https://download.geofabrik.de/europe/italy/sud.html) del 17 dicembre 2026, ore 21:20:51 UTC. Rete e supporti derivati resi disponibili sotto [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), scaricabili dalla pagina. L’estratto viene ritagliato sul comune più una fascia di 600 m. Il margine permette brevi uscite dal confine. Sono conteggiati solo i residenti di Lamezia Terme.
- [ANNCSU, Agenzia delle Entrate e ISTAT](https://www.dati.gov.it/node/view-dataset/dataset?id=c069fc68-1d79-4eb4-a01f-c78da6bd053f), stradario e indirizzario Calabria, estrazione del 2 giugno 2026 nel [repertorio territoriale](../../data/raw/geo/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it). Si usano identificativi degli odonimi e riscontri aggregati, senza pubblicare elenchi di civici. Le coordinate possono essere assenti o incoerenti. L’omonimia da sola non conferma alcuna fermata.
- Elaborazione su dati [ISTAT per sezioni](https://www.istat.it/notizia/dati-per-sezioni-di-censimento/) e [basi territoriali](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it) salvo diversa indicazione. P1 del 2023 dal [livello già verificato](istat-sezioni-censimento-lamezia-qa.md). Si usano le geometrie originali 2021 della Calabria, identificativo SEZ21_ID a 13 cifre, PRO_COM 79160. Escluso il codice fittizio 8888888. Dopo la trasformazione da EPSG:32632 a 32633 si ripara l’auto-intersezione della sezione 12 senza differenza apprezzabile di superficie. Si semplifica a 5 m solo per visualizzare i contorni. Il tocco è indicativo vicino ai confini.

## Posizioni e verifica

In [fermate.json](../../scripts/mobilita/fermate.json) ogni riga riporta nome, identificativo e qualità. I prefissi n e w indicano nodo e via OSM. [Riscontri](../../scripts/mobilita/riscontri.json) documenta ciascuna stima e le sospensioni. Nel sito, aprire «Copertura delle 18 linee e orari originali» e selezionare un numero.

| Tipo di posizione | Luoghi | Passaggi con orario |
| --- | ---: | ---: |
| Fermata OSM identificata | 32 | 2.356 |
| Riferimento indicativo | 60 | 920 |
| Senza posizione | 2 | 30 |
| Totale | 94 | 3.306 |

I 43 riferimenti iniziali sono stati riesaminati. Nessuno è stato promosso a fermata identificata. Dei 18 senza coordinate, 16 hanno ora un riferimento indicativo. La distinzione fra due punti di via Murat porta i luoghi da 93 a 94. L’elenco online LMS indica esplicitamente l’incrocio con viale S. Raffaele per la 3. Per la 211 si conserva il tratto nord di via Murat fra Gronchi e Foderaro. I due punti distano circa 2,9 km. Per via del Mare le schede 5 e 10 indicano la stazione, mentre il riepilogo online della 5 cita Bastioni-Coraci. Il calcolo segue le schede con orario.

- La 17 bis passa da 3 a 8 località posizionate su 8. Mercuri e Difesa Zito sono riferimenti nel comune di Platania (ANNCSU 079099, odonimi 1016534 e 1016508). Per Mercuri Tedesco si considera l’accesso alla località ISTAT 07909920006. Per Difesa Zito il riferimento è la mediana delle coordinate degli accessi georiferiti, arrotondata a cinque decimali e proiettata sulla strada verso Mercuri. Non si aggiungono residenti di Platania.
- Per le località si verifica che il toponimo OSM ricada nel poligono ISTAT 2021 oppure si proietta il centro geometrico delle sezioni con lo stesso LOC21_ID sul tratto stradale scelto. Si richiede una distanza di proiezione entro 150 m. Un riferimento può risultare esterno al poligono, come a Muretto. Questa soglia è indipendente dai raccordi a piedi.
- Per le vie si usa il centro del tratto scelto lungo la geometria. Per gli incroci è richiesto un unico nodo OSM in comune. Per viale Raffaele si usa il punto a metà del percorso fra i due innesti. Il [documento comunale sui centri abitati](https://lamezia-terme-api.municipiumapp.it/system/attachments/attachment/attachment/1/9/4/0/7/5/AttoPubblicato_2021_n._46.pdf) collega Barbuto a via Reillo e Scinà a via del Progresso. Il [Centro agroalimentare](https://www.arsai.it/contatti) è riferito all’area industriale, con una stima sulla viabilità della Zona Industriale II. Per la 91 si conserva il [punto della sede INAIL](https://www.inail.it/content/dam/inail-hub-site/documenti/eventi/2025/03/progr-evento-Patronati-lamezia.pdf#page=3). Le fonti documentano i luoghi, la scelta del tratto resta un’ipotesi geografica.
- Piazza Borelli, piazza 5 Dicembre e via Reillo sono associate a tre piattaforme bus OSM senza nome entro 20 m dal tratto omonimo. La vicinanza non identifica la linea o la direzione. Il filtro «Solo fermate OSM identificate» esclude queste tre e ogni altra stima da salite e discese. Con il filtro attivo le linee 17 bis e 91 hanno un solo riferimento utilizzabile ciascuna.
- Sospesi Azienda Daniele (5) e Strada statale 18 (91). Mancano il chilometro, un accesso o un’identificazione univoca. Si conservano gli orari, senza consentire salite o discese. Le altre 16 linee hanno almeno una posizione indicativa o identificata per ogni località con orario.

Le verifiche sono documentali e geografiche. Anche una fermata OSM non certifica banchina, verso di servizio o accessibilità. A ogni nuova edizione controllare i toponimi, gli incroci, le eventuali coordinate del gestore e le distanze. Richiedere un riscontro di linea e direzione prima di promuovere una palina senza nome. Le soglie sono scelte di modellazione.

## Riuso degli orari

Verifica del 18 dicembre 2026. La [pagina degli orari](https://www.lameziamultiservizi.it/trasporti/orari-e-linee/) riporta il copyright generale del sito. Non è stata individuata una licenza specifica per i dati orari nelle 18 schede o nella pagina. La [relazione sulla gestione 2024](https://www.lameziamultiservizi.it/wp-content/uploads/Relazione_sulla_gestione_2024_x30.05.2025xrev.pdf) descrive il trasporto pubblico urbano in concessione comunale.

Per i dati non personali relativi a tale servizio, l’Atlante si basa sugli artt. 2, comma 2, lettera b, e 52, comma 2, del [Codice dell’amministrazione digitale](https://docs.italia.it/media/pdf/codice-amministrazione-digitale-docs/v2026-04-20/codice-amministrazione-digitale-docs.pdf). La prima disposizione include i gestori per i servizi di interesse pubblico. La seconda prevede il rilascio come dati aperti in assenza di licenza espressa. Si tiene conto del d.lgs. 36/2006, artt. 1, 3 e 8, come [modificato dal d.lgs. 200/2021](https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticoloDefault/originario?atto.codiceRedazionale=21G00213&atto.dataPubblicazioneGazzetta=2021-11-30&atto.tipoProvvedimento=DECRETO+LEGISLATIVO), inclusi i limiti relativi alle attività delle imprese pubbliche e ai diritti di terzi.

Le [linee guida AgID](https://www.agid.gov.it/sites/agid/files/2024-05/lg-open-data_v.1.0_1.pdf) richiamano [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it) per i nuovi dati aperti nativi e l’apertura per difetto. L’Atlante applica l’attribuzione e indica le modifiche. Si tratta di una valutazione editoriale del riuso dei dati, senza una licenza espressa sui PDF né un avallo del gestore. Non si ridistribuiscono grafica, marchi o PDF. A ogni modifica delle schede ricontrollare condizioni, eventuali riserve specifiche, diritti di terzi e validità del servizio prima di rigenerare.

Attribuzione da conservare per `orari.json` — Fonte [Lamezia Multiservizi S.p.A., Orari e Linee](https://www.lameziamultiservizi.it/trasporti/orari-e-linee/), consultazione del 18 dicembre 2026. Trascrizione e rielaborazione di Lamezia Trasparente, con normalizzazione di orari e luoghi, separazione dei profili di servizio e integrazione della cella grafica della 90 descritta sotto.

Il [catalogo regionale](https://www.dati.gov.it/node/view-dataset/dataset?id=026ab3aa-8646-45f6-afcd-8948e12ed536) espone CC BY 4.0 per le distribuzioni censite. Nel [GTFS regionale](https://mobilita.regione.calabria.it/gtfs/otp_gtfs.zip) del 18 dicembre 2026, ore 04:00:24 CET (SHA-256 `16803ed859bf72e357eecc16875da6334b2d613c29546450266088015391d170`), filtrando `agency_id=26` si ottengono solo le route 8347 e 8348 della navetta aeroporto–stazione, con 36 identificativi di viaggio e tre codici di fermata. Il confronto non copre le altre 17 linee. Il feed non alimenta il calcolo e la sua licenza non è estesa alle schede LMS. Per ripetere la verifica incrociare `agency.txt`, `routes.txt`, `trips.txt`, `stop_times.txt` e `stops.txt`, ricontrollando prima l’identificativo del gestore.

## Metodo

Il grafo comprende 29.726 nodi stradali e 31.036 archi geometrici. Si escludono autostrade, strade riservate ai veicoli, accessi vietati, privati o condizionati, aree chiuse e barriere codificate nello script. Per i raccordi, le ciclabili e i percorsi equestri si richiede un’indicazione pedonale. Sulle strade principali si considerano accesso esplicito, marciapiedi e alcuni contesti urbani a velocità ridotta o con odonimo urbano. Si rispettano i sensi di percorrenza pedonali espliciti. Scale e sentieri possono rientrare nel grafo. I dati non attestano percorribilità, sicurezza o assenza di barriere.

Si aggiungono 92 nodi di riferimento e 89 raccordi rettilinei fino al nodo più vicino entro 100 m, valorizzati come cammino. Gabella, Caria e Mercuri restano punti isolati utilizzabili in bus. La partenza libera è il nodo stradale indicato dopo il tocco, entro 100 m. La distanza di aggancio del tocco è esplicitata e non entra nel tempo. I raccordi approssimano l’accesso e possono ignorare ostacoli fisici. Il modello non considera pendenze o ritardi.

Un cammino minimo iniziale calcola l’accesso a piedi. Ogni passaggio sulle corse parte dai tempi fissati nel passaggio precedente. Dopo ogni discesa si rilassano gli archi con Dijkstra a più sorgenti. Sono ammesse al massimo due salite con cinque minuti di margine oltre all’eventuale cammino di cambio. Attesa inclusa, passo iniziale di 4,5 km/h, orizzonte di 90 minuti. L’algoritmo può proseguire a bordo oltre le località senza coordinate. Nessuna interpolazione delle celle prive di orario. Le fasce 15, 30, 45, 60 e 90 minuti sono intervalli sulle strade raggiungibili, interpolati lungo ciascun arco dai soli estremi consentiti. Il rientro è una ricerca distinta dopo la sosta. Una corsa ipotetica copia solo il tratto residuo di un viaggio, traslato nel tempo.

Salvo riferimenti distinti negli itinerari, i nomi uguali sono aggregati anche al ritorno. Alcuni tempi tra località sono molto brevi rispetto alle distanze dei riferimenti, ad esempio fra Vetere e Marinella. Non dedurre da questi punti la velocità o il tracciato effettivo del mezzo. Verificare le varianti e i trasbordi scolastici. Si usano le singole schede anche quando il prospetto festivo separato riporta differenze. La 10 è estiva anche nei festivi. La corsa serale delle 23:00 arriva dopo la mezzanotte, quella delle 00:15 vale anche come prosecuzione del servizio della sera precedente. Mancano un calendario con date di validità e le eccezioni delle festività speciali. Per cautela le corse via Sirio sono escluse nei festivi, benché il titolo della navetta indichi sette giorni su sette. La quinta riga della 90 contiene graficamente 08:00 per la partenza delle 07:50, il testo estraibile manca dell’orario. Questa unica integrazione manuale è vincolata all’impronta del PDF.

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

- `rete.json.gz` contiene coordinate WGS84 alternate (longitudine meno 16 e latitudine meno 38, scalate di 100.000), archi in gruppi di quattro valori (origine, fine, decimetri, maschera di direzione con 1 avanti e 2 indietro), contesto, confine e dizionario dei luoghi. Per i riferimenti stimati o sospesi il campo `check` conserva metodo, nota e, dove disponibili, fonti geometriche. `offset` misura in metri la distanza fra fonte e riferimento, `gap` quella dal nodo pedonale più vicino.
- `sezioni.json.gz` contiene per sezione ID, P1 o null, contorno e gruppi di cinque valori (due estremi dell’arco, distanze in metri dai due estremi, peso in centimetri).
- `orari.json` contiene linea, profili applicabili e coppie luogo/minuto da mezzanotte. I ed E sono i feriali invernale ed estivo, F e D i festivi ordinari invernale ed estivo.
