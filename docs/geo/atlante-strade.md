# Ricerca strade nell’Atlante territoriale

L’indice `anncsu-079160-20260602-v1` consente di orientare la mappa verso **439 voci su 1.320** dello stradario di Lamezia Terme. L’assenza di una via dai risultati può dipendere dalla copertura o dai filtri. La vista approssimativa può comprendere più strade e più sezioni. Da questa inquadratura non si può dedurre la posizione di un civico, il percorso della strada, la sua lunghezza o la sezione di appartenenza.

## Fonte e riuso

Agenzia delle Entrate / ISTAT, [ANNCSU, stradari e indirizzari regionali](https://www.dati.gov.it/node/view-dataset/dataset?id=c069fc68-1d79-4eb4-a01f-c78da6bd053f), Calabria, file del **2 giugno 2026**, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Elaborazione di Lamezia Trasparente. Il [servizio ufficiale](https://www.anncsu.gov.it/it/consultazione-dellarchivio/open-data/) aggiorna gli archivi mensilmente. La data del file indica l’edizione di origine. Questa fotografia non segue in tempo reale le variazioni dello stradario.

I due estratti comunali per il codice ISTAT 079160 sono già conservati in [data/raw/geo](../../data/raw/geo). Il [rapporto di estrazione](../../data/interim/qa/anncsu_lamezia_preflight_report.md) registra nomi dei file e impronte degli ZIP. Dei 1.320 identificativi nazionali, 1.118 hanno almeno un accesso nell’indirizzario e 202 ne sono privi. Gli accessi totali sono 22.757. La copertura dell’indice riguarda le voci di stradario, non la percentuale di chilometri di rete o di residenti.

## Metodo e limiti

1. Si controllano impronte dei tre input testuali, codice ISTAT, corrispondenza di identificativo e denominazione, unicità degli accessi e totali dichiarati per ciascuna voce. Dal [controllo di qualità](../../data/interim/qa/anncsu_coordinate_quality_report_2025.md) si usa **solo** la lista di 345 identificativi di accessi da escludere. Non si caricano geometrie censuarie o elettorali. Si scartano anche le coordinate fuori dalla finestra di plausibilità 38,84–39,03° N e 16,20–16,38° E.
2. Per ogni identificativo nazionale si considerano le sole posizioni distinte. Due punti si collegano se distano al massimo 200 m in approssimazione piana locale (111 km per grado di latitudine, 86,5 km per grado di longitudine). Per limitare gli errori dovuti a gruppi dispersi si richiedono almeno cinque posizioni distinte collegate, anche indirettamente, e almeno il 75% di tutte le posizioni distinte originarie della voce, incluse quelle scartate. La diagonale del riquadro di questo gruppo deve restare entro 3 km.
3. I limiti si arrotondano verso l’esterno a 0,001° con una cella aggiuntiva di margine su ogni lato. Il [file per la ricerca](../../artifacts/lamezia-trasparente/src/data/atlas-streets.json) espone per ogni voce soltanto il nome e i limiti `[[sud, ovest], [nord, est]]` in gradi per la funzione di inquadratura di Leaflet. Nessun civico, punto, percorso o dato di voto è presente nell’indice.
4. Le soglie sono scelte editoriali conservative. La concentrazione degli accessi non dimostra l’esattezza della loro posizione. Vie estese, località rurali e strade con pochi accessi possono essere escluse più frequentemente. Un gruppo secondario può rimanere fuori dall’inquadratura. L’indice serve solo alla navigazione.

## Riproduzione

Dalla radice del progetto, con Python 3.11 o successivo e la sola libreria standard, si può verificare il file pubblicabile senza riscriverlo.

```sh
python -B scripts/territorio/atlas_streets.py --check
python -B scripts/territorio/atlas_streets_test.py
```

Per rigenerare il file su un ramo di lavoro, omettere `--check`. Lo script prepara il risultato in una directory temporanea e lo sostituisce atomicamente solo dopo i controlli. Impronte inattese o anomalie di coerenza bloccano la scrittura. Per aggiornare l’edizione conservare le fonti precedenti, estrarre nuovamente entrambe le tabelle dello stesso mese, ripetere il controllo delle coordinate, verificare la licenza e adeguare percorsi, impronte, identificativo, data e test prima della revisione. Confrontare anche le voci perse e acquisite prima del rilascio.

## Contesti dall’estratto successivo: verifica del 1° gennaio 2027

L’[estratto municipale ANNCSU diffuso da AgID](https://cruscotto-italia.dati.gov.it/data/anncsu_full/079160.json) del **1° dicembre 2026** (22.757 accessi, SHA-256 `38627ed4eebb1ea9b60995d6e3d853d9e1ac81919e5eb4f7cda8b3cf44f52e49`) è stato riletto e trovato identico alla fonte già usata nell’indice casa [MICRO](casa/MICRO.md). Il download regionale dell’Indirizzario da ANNCSU non era accessibile (HTTP 403); non è attestata una nuova edizione. Il rilievo giugno rimane separato e invariato.

Per le sole strade tuttora prive di associazione e con coordinate del rilievo precedente disconnesse si richiedono: nome esatto univoco nello stradario, stessi identificativi di accesso per civico/esponente e conteggi tra giugno e dicembre, tutte le osservazioni presenti nell’aggregato MICRO, almeno tre posizioni distinte, ogni posizione all’interno di un’unica sezione ISTAT con margine di 5 m, concordanza delle sezioni con l’aggregato pubblicato. Si aggiunge il contesto di sezione solo quando tutte le posizioni ricadono nella stessa sezione, o quello di località statistica quando tutte le sezioni appartengono alla stessa località non sparsa. Nessuna assegnazione catastale, ponti fra strade o dato elettorale è inferito. Il risultato indica il contesto degli accessi osservati in quell’estratto, non l’estensione della strada né una verifica sul campo. I disaccordi di coordinate con giugno restano visibili nel metodo.

Il controllo ha individuato 22 possibili strade; 5 sono state escluse al controllo delle geometrie/margini. Restano 17 strade e 28 relazioni, su 357 accessi riconciliati: confrontando i medesimi civici/esponenti, 246 posizioni differiscono per oltre 250 m tra i due estratti. È un riscontro di variazione tra fonti datate, non una conferma che la nuova posizione sia esatta sul campo. Solo l’identità della strada, i contesti e la fascia di supporto entrano nell’atlante. Il [riscontro aggregato](../../data/curated/territorio/anncsu-context-20261201.json) conserva impronte e conteggi di qualità senza numeri civici o coordinate individuali. L’emissione è verificata dal generatore con impronte dell’indice MICRO, del reticolo e dello stradario. In caso di modifica delle fonti si rigenera e rivede il riscontro prima di pubblicare. Offline, con la copia ufficiale dell’estratto e il JSON dell’atlante generato, eseguire:

```sh
node scripts/territorio/reconcile_anncsu_recent_context.mjs /percorso/anncsu.json /percorso/atlante-civico.json 2027-01-01
```

Fonte: Agenzia delle Entrate / ISTAT — ANNCSU, AgID, ISTAT Basi territoriali 2021, CC BY 4.0; elaborazione 'a Lumera.
