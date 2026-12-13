# Atlante civico di Lamezia Terme

Un riferimento pubblico ha una sola identità. La scheda di un atto, la ricerca, l’Atlante dei temi e la mappa possono aprire la stessa selezione con `/temi?rif=<id>`. Per esempio, `/temi?rif=delibera%3Aalbo-2026-3900` mostra la delibera di Giunta 286 e le proposte che la citano. Il collegamento documenta la relazione. Da solo non dimostra che la proposta abbia determinato la decisione.

## Come si legge un conteggio

Il conteggio misura quanti riferimenti distinti citano un luogo. Ripetere tre volte «Nicastro» in un atto conta una volta. Un atto su Nicastro e Sambiase è reperibile in entrambi i quartieri e conta una sola volta nella località ISTAT comune. Le somme per luogo e per tema possono perciò superare il totale.

Ogni scheda espone il tipo di documento, la data disponibile, l’eventuale organo, i temi e i luoghi con la confidenza, la fase con il riscontro e le fonti pubbliche. Il tempo è quello del singolo riferimento. Può indicare la data dell’atto, la prima emersione di una proposta, l’aggiornamento della scheda o l’ultimo riscontro sul contratto. Le date non disponibili rimangono in un gruppo separato. Le serie risentono della copertura delle fonti.

| Fase | Criterio di lettura |
| --- | --- |
| Menzione | Presenza documentata, con esito non stabilito. Include discussioni documentate e punti iscritti all’ordine del giorno, distinguibili nella motivazione. |
| Proposto | Richiesta, impegno di programma, mozione o intervento nella programmazione. |
| Deliberato | Testo che attesta la decisione. Una convocazione o la parola «delibera» da sola sono insufficienti. |
| Finanziato | Assegnazione esplicita o riscontro finanziario verificato per il progetto e il soggetto attuatore. |
| Realizzato | Evidenza di ultimazione o regolare esecuzione per l’oggetto indicato. Il completamento di un lotto vale esclusivamente per quel CIG. |

Le fasi qualificano il singolo riferimento. Un progetto può avere più atti con fasi e date diverse. Una liquidazione, la risoluzione di una segnalazione o l’assenza di aggiornamenti non certificano la fine dei lavori.

## Fonti e responsabilità

- `scripts/civic-publications.ts` nel frontend proietta la vista pubblica dell’Albo, l’archivio delle delibere, i riscontri pubblici aggiuntivi e i progetti PNRR. Per gli oggetti oscurati conserva i soli dati di presentazione ammessi. I collegamenti temporanei dell’Albo cedono il posto al registro e agli estremi dell’atto.
- `scripts/civic-acts.ts` collega le fonti comunali, i fascicoli ANAC, lo schema del programma triennale, i riscontri PNRR, gli impegni di mandato e le schede dell’Atlante notturno. La selezione dei tratti stradali documenta una priorità di osservazione.
- `scripts/civic-sessions.ts` legge le schede pubbliche verificate delle sedute e i dossier pubblici delle proposte. Mantiene separati i punti ufficiali, le ricostruzioni redazionali e le discussioni riportate con fonte. Una convocazione non trasferisce il suo esito ai punti. Restano esclusi bozze, allegati riservati, trascrizioni temporanee e dossier interni.
- `src/lib/civicLive.ts` interroga i servizi pubblici disponibili sul sito. Aggiorna segnalazioni, monitoraggi pubblicati, temi redazionali e atti fondamentali manuali. Gli atti automatici rimangono nel flusso dell’Albo. Nessun campo autore, allegato, descrizione libera o nota di moderazione entra nell’indice. Un aggiornamento della vista canonica Albo e PNRR richiede la verifica dell’impronta SHA-256. Se un servizio manca, resta consultabile l’edizione statica.
- `lib/civic-atlas/src/geo-registry.mjs` compila le località e sezioni ISTAT 2021, lo stradario ANNCSU e i fogli catastali INSPIRE già disponibili nel progetto. La data di `atlas-streets.json` identifica l’edizione dello stradario. I luoghi pubblici e gli altri nomi locali hanno fonti in `geo-landmarks.ts`. I nomi ambigui e gli indirizzi sensibili non generano una collocazione puntuale.

Le 16 aree degli studi di valutazione sono collegate ai temi locali attraverso `src/lib/civicEvidence.ts`. Un confronto con interventi sperimentati altrove non entra nei conteggi locali.

La confidenza geografica misura la qualità dell’abbinamento al repertorio. Una strada può essere identificata senza avere coordinate. Le inquadrature e i centroidi servono alla navigazione. Per attribuire un punto a una sezione si verifica l’appartenenza a un unico poligono, inclusi i fori. Una menzione generica di quartiere non si distribuisce sulle sue sezioni. I riferimenti senza luogo e quelli senza tema verificabile sono filtrabili.

## Identità, riuso e aggiornamenti

Il contratto di ingresso è `CivicInput` in `lib/civic-atlas/src/types.ts`. Per aggiungere una fonte, proiettare soltanto campi autorizzati nella vista pubblica, assegnare un identificativo stabile con prefisso e fornire almeno una fonte e una scheda navigabile. Usare `aliases` soltanto per identificativi equivalenti dello stesso documento. Usare `relations` per altri documenti, sedute, protocolli, CUP e CIG. Identità e legami sono distinti anche quando il titolo coincide.

Il campo `text` alimenta l’estrazione senza essere ripubblicato. `themeIds` riusa le categorie esistenti, `geoIds` collega identificativi espliciti e `noGeo` esclude l’intera identità dalla geolocalizzazione. Per fornire una fase già verificata, specificare anche `phaseEvidence`. Aggiungere l’adattatore alla generazione o al caricamento delle fonti pubbliche in linea. Verificare con test duplicati, revoche, visibilità, nomi ambigui e confini tra le fasi.

Il sito ricostruisce tutto il corpus disponibile a ogni compilazione. Anche una correzione del repertorio riclassifica le edizioni precedenti ancora presenti nelle fonti. I servizi web vengono ricontrollati all’apertura e, a pagina attiva, a intervalli di cinque minuti con cache condivisa. La versione mobile e i due file scaricabili leggono l’edizione statica. I dati pubblicati unicamente dalle API sono disponibili sul sito quando tali servizi rispondono.

| Risorsa | Uso |
| --- | --- |
| `/data/atlante-civico.json` | Indice per applicazioni con versione, impronta della vista canonica, riferimenti, luoghi e sezioni. |
| `/data/atlante-civico.jsonld` | Grafo con identità pubbliche, concetti SKOS, fonti PROV, luoghi e asserzioni qualificate. |
| `/temi?luogo=quartiere%3Anicastro` | Riferimenti e distribuzioni del quartiere. |
| `/atlante-territoriale?menzioni=1&luogo=quartiere%3Anicastro` | Stesso luogo nella mappa. Entrambi gli atlanti accettano anche `argomento`, `tipo`, `anno`, `mese`, `fase`, `q` e `rif`. |

### Rigenerazione e controlli dalla radice

```sh
pnpm --filter @workspace/lamezia-trasparente run atlante
node lib/civic-atlas/src/geo-registry.mjs --check
pnpm --filter @workspace/civic-atlas run test
pnpm --filter @workspace/lamezia-trasparente run test src/test/civic-themes.test.tsx src/test/civic-live.test.ts src/test/civic-sessions.test.ts src/test/atlante-riferimenti.test.tsx
pnpm run typecheck
pnpm run build
```

La generazione si interrompe se perde un identificativo, incontra un’identità duplicata dopo la riconciliazione o un riferimento privo di fonte, fase motivata o classificazione. I file derivati si ricostruiscono dalle fonti del progetto.
