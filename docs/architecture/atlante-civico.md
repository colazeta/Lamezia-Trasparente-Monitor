# Atlante civico di Lamezia Terme

Un riferimento pubblico ha una sola identità. La scheda di un atto, la ricerca, l’Atlante dei temi e la mappa possono aprire la stessa selezione con `/temi?rif=<id>`. Per esempio, `/temi?rif=delibera%3Aalbo-2026-3900` mostra la delibera di Giunta 286 e le proposte che la citano. Il collegamento documenta la relazione. Da solo non dimostra che la proposta abbia determinato la decisione.

## Come si legge un conteggio

Il conteggio misura quanti riferimenti distinti sono associati a un luogo. Il filtro di localizzazione separa le fonti dirette dai rinvii tramite codice. Ripetere tre volte «Nicastro» in un atto conta una volta. Un atto su Nicastro e Sambiase è reperibile in entrambi i quartieri e conta una sola volta nella località ISTAT comune. Le somme per luogo e per tema possono perciò superare il totale.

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

## Provenienza della localizzazione

Il filtro **Localizzazione** funziona anche con anno, fase, argomento e tipo di atto. Il parametro `ambito` si conserva passando da un atlante all’altro.

| Valore | Che cosa seleziona |
| --- | --- |
| `diretto` | La scheda, un documento pubblico riferito alla stessa voce o un repertorio verificato identificano il luogo. |
| `collegato` | Il luogo si ricava dal progetto o dal contratto collegato tramite CUP o CIG. |
| `comunale` | La misura ha portata cittadina, ad esempio un regolamento o un servizio digitale comunale. |
| `generale` | Atto amministrativo senza una sede di intervento specifica o avviso di un altro Comune. |
| `limitato` | Le regole di pubblicazione escludono la localizzazione. |
| `da_verificare` | Mancano riscontri sufficienti. Include proposte prive di una sede già individuata. |

Le sei categorie si escludono a vicenda. I filtri cartografici suddividono le prime due. `mappa` richiede almeno un luogo con coordinate, centroide o inquadratura. `senza_mappa` seleziona i riferimenti localizzati soltanto per nome. La presenza di una mappa per il quartiere di appartenenza non basta a localizzare una struttura. Il filtro storico `luogo=nd` include tutti i riferimenti senza luogo specifico. L’ambito comunale non genera segnaposti e non aumenta il conteggio dei quartieri.

Per ogni coppia riferimento–luogo, `placeEvidence` conserva metodo, fonte e identificativo dell’eventuale rinvio. `placeConfidence` descrive l’identificazione del nome. `precision` qualifica la geometria. `frameSource` e `frameSourceUrl` documentano il riferimento cartografico aggiuntivo. Un sito può appartenere a un quartiere e affacciarsi su una strada documentata. Entrambi consentono di ritrovare la scheda. Solo un punto pubblico verificato associato direttamente all’edificio può aggiungere una sezione censuaria mediante intersezione univoca. Un’inquadratura può riferirsi al tratto di accesso o all’area circostante. Non delimita la proprietà o il cantiere.

`geo-links.ts` usa il CIG del lotto o il CUP del progetto solo in assenza di una localizzazione propria. Esclude codici multipli dello stesso tipo, conflitti tra progetto e lotto, contratti multisito individuati in revisione e dati limitati. L’associazione ha confidenza media e si ferma dopo un passaggio. Non trasferisce date, esiti o finanziamenti. Per esempio, un elenco di scuole allegato alla gara di refezione resta sul contratto. Una fattura non localizza il servizio in tutti i plessi. Il rinnovo dell’edizione rimuove e ricalcola i rinvii, anche in caso di ritiro della fonte. Nel grafo JSON-LD le localizzazioni sono asserzioni qualificate con la rispettiva fonte. I rinvii per codice restano esclusi da `schema:mentions`.

### Fonti aggiuntive e manutenzione

- La generazione di `geo-frames.generated.ts` legge soltanto dati aggregati già pubblicati. Per le strade richiede un nome univoco nello stradario e almeno due celle da 50 m connesse entro 250 m, con almeno il 75% delle celle e del peso. Esclude inquadrature con diagonale superiore a 3 km. Per i dossier notturni usa il solo tratto osservato. Riferimenti e limiti in [MICRO.md](../geo/casa/MICRO.md). I dati ANNCSU sono attribuiti ad Agenzia delle Entrate e ISTAT, CC BY 4.0.
- Le inquadrature di siti pubblici in `geo-frames.ts` si basano sui riscontri citati per singola voce, inclusi ISTAT, Piano comunale di protezione civile e [OpenStreetMap](https://www.openstreetmap.org/copyright) consultato anche tramite Mapcarta. Le geometrie derivate da OpenStreetMap mantengono l’attribuzione ai contributori e la licenza ODbL 1.0. Sono esclusi indirizzi residenziali individuali e dati di voto. Le coordinate del piano comunale sono riferimenti storici per orientarsi. Le corrispondenze discordanti vengono sospese o circoscritte al tratto verificato.
- Le integrazioni documentali usano singoli fatti verificabili da fonti pubbliche. OpenCUP richiede corrispondenza del progetto, fonte aggiornata e località coerente per i lavori pubblici. La sede dell’ente non identifica il sito di un servizio. Per gli sportelli di facilitazione digitale si usa l’elenco della Regione Calabria. Gli altri rinvii riportano gli estremi di atti comunali, ANAC, TuttoGare, Gazzetta Ufficiale, PN Metro Plus, Ministero della Cultura, programmi pubblici o fonti locali. La sede prevista di un evento non prova che si sia svolto.
- Le verifiche puntuali del 13 dicembre 2026 in `geo-landmarks.ts`, `geo-frames.ts`, `geo-links.ts`, `geo-events.ts` e negli adattatori sono versionate. La compilazione riapplica regole e repertori all’intero corpus senza interrogare nuovamente ciascun sito esterno. Alla revisione di una fonte, aggiornare o rimuovere i corrispondenti riscontri e rigenerare. Per gli eventi devono coincidere identità, data e oggetto. Per le sedute occorre risalire al singolo punto. Le schede mantengono solo riferimenti bibliografici e dati localizzativi di interesse pubblico. Gli allegati temporanei, i testi riservati e le indicazioni su singole persone restano esclusi.

## Identità, riuso e aggiornamenti

Il contratto di ingresso è `CivicInput` in `lib/civic-atlas/src/types.ts`. Per aggiungere una fonte, proiettare soltanto campi autorizzati nella vista pubblica, assegnare un identificativo stabile con prefisso e fornire almeno una fonte e una scheda navigabile. Usare `aliases` soltanto per identificativi equivalenti dello stesso documento. Usare `relations` per altri documenti, sedute, protocolli, CUP e CIG. Identità e legami sono distinti anche quando il titolo coincide.

`geoHints` aggiunge prove geografiche con fonte propria. Non modifica titolo, temi o fase. `citywide` richiede un riscontro per l’ambito comunale. Il campo `text` alimenta l’estrazione senza essere ripubblicato. `themeIds` riusa le categorie esistenti, `geoIds` collega identificativi espliciti e `noGeo` esclude l’intera identità dalla geolocalizzazione. Per fornire una fase già verificata, specificare anche `phaseEvidence`. Aggiungere l’adattatore alla generazione o al caricamento delle fonti pubbliche in linea. Verificare con test duplicati, revoche, visibilità, nomi ambigui e confini tra le fasi.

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
node lib/civic-atlas/src/generate-geo-frames.mjs --check
pnpm --filter @workspace/civic-atlas run test
pnpm --filter @workspace/lamezia-trasparente run test src/test/civic-themes.test.tsx src/test/civic-live.test.ts src/test/civic-sessions.test.ts src/test/atlante-riferimenti.test.tsx
pnpm run typecheck
pnpm run build
```

La generazione si interrompe se perde un identificativo, incontra un’identità duplicata dopo la riconciliazione o un riferimento privo di fonte, fase motivata o classificazione. I file derivati si ricostruiscono dalle fonti del progetto.
