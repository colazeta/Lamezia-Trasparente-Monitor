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

Nelle schede dei luoghi, i rimandi «Incarichimetro · gare» aprono il
riferimento puntuale `/temi?rif=contratto:<CIG>`, non l’elenco generale.
Si usano soltanto identità esplicitamente riconciliate del tipo contratto;
il collegamento alla scheda di origine rimane disponibile. Un CIG assente dal
repertorio o citato soltanto in un atto non acquisisce un nuovo luogo.
Il conteggio degli atti e gli importi non cambiano.
La copertura cittadina distingue per gare e pagamenti: luogo da localizzare,
ambito comunale, assenza di sede specifica, localizzazione limitata,
identità assente, tipo diverso, finanziamento non riconciliato o rimando
non pubblicabile. I motivi sono disgiunti e si sommano esattamente agli
identificativi esaminati senza collegamento; si pubblicano solo aggregati.
Le ambiguità degli altri archivi rimangono un conteggio separato. Per le
76 posizioni CIG e le 5 CUP da localizzare dell’edizione del 2 gennaio 2027
servono fonti sul luogo dell’intervento, non la sede dell’operatore. Un
documento di un singolo lotto non localizza l’intero progetto multisito.

Per il CUP `C81C22001090006`, la scheda comunale 3226 mantiene il riferimento
alla determina R.G. 1159 del 7 novembre 2023, [pagina 1](https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/digitale/attopubblicato_2023_3_1159.pdf#page=1).
Originale verificato il 2 gennaio 2027, SHA-256
`97bbe16da60b838781bf227ece5c0852c402d4f12477da0ba28d83c8f613003b`.
La domanda documenta la migrazione di 18 servizi dell’amministrazione: ambito
funzionale comunale, non posizione di un datacenter o sede di un operatore.
Il rimando alla fonte resta valido soltanto per CUP, scheda, attuatore,
titolo e allegato corrispondenti. Nessuna attestazione di completamento.
La copia OpenCUP stale non viene usata né citata come nuova prova di ambito.

Per il CUP `C81E23000070006`, la scheda comunale 3311 rimanda alla D.G.C. 190
del 4 giugno 2025, [pagina 2](https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/miglioramento-raccolta-differenziata-citt-di-lamezia-terme-attraverso-strutture-intelligenti/copia_delibera_n_190_prop_2025_1657_1.pdf#page=2),
con CUP e approvazione del progetto a pagina 4. Originale verificato il 2 gennaio
2027, SHA-256 `bb5c4e298fc56600d156f0864da70bef3a59a1f9f84ed3f944a9abb52bfe1606`.
L'atto descrive una rete di isole intelligenti, soprattutto nelle aree periferiche,
e il miglioramento del servizio sul territorio comunale: non attesta siti di
installazione puntuali, estensione a tutte le strade o avvenuta consegna.
I criteri di corrispondenza e revoca del rimando sono gli stessi del cloud.


Le fasi qualificano il singolo riferimento. Un progetto può avere più atti con fasi e date diverse. Una liquidazione, la risoluzione di una segnalazione o l’assenza di aggiornamenti non certificano la fine dei lavori.

## Memoria amministrativa ed equità territoriale

Ogni luogo del repertorio ha una scheda, anche senza riferimenti. Lo zero indica ciò che risulta dalle fonti selezionate. `lib/civic-atlas/src/memory.ts` confronta luoghi dello stesso livello mantenendo i filtri documentali e togliendo solo `luogo` dal calcolo della base di confronto.

| Misura | Calcolo |
| --- | --- |
| Atti e sedute | Un’unità per delibera, determina o altro atto. Ogni seduta di Consiglio o commissione con punti ufficiali o discussioni documentate conta una volta. L’ordine del giorno non prova la discussione. Sono escluse semplici convocazioni e ricostruzioni redazionali. |
| Richieste civiche | Proposte e segnalazioni pubbliche distinte. Restano separati monitoraggi, impegni di mandato e rilevazioni dell’Atlante notturno. |
| Attenzione e richieste | Quota di atti e sedute meno quota di richieste. Servono almeno due aree, cinque unità per ciascuna serie nel livello e almeno un atto, seduta o richiesta nell’area. |
| Attenzione e residenti | Quota di atti e sedute meno quota di residenti. Entrambe le quote usano le stesse aree con popolazione osservata positiva, almeno due. |
| Atti e sedute per 1.000 residenti | Attenzione ponderata dell’area × 1.000 / residenti osservati. Minimo 100 residenti nell’area. |

Attenzione e richieste richiedono una localizzazione diretta. La scheda conserva ogni riferimento per intero. Per quote e tassi, un’unità che riguarda tre luoghi dello stesso livello pesa un terzo in ciascuno. Le due misure demografiche richiedono almeno cinque unità ponderate nelle aree con residenti. Le soglie limitano l’instabilità. Le quote con denominatore disponibile restano consultabili.

Gli scarti sono in punti percentuali. Un valore positivo indica una quota di attenzione documentata superiore alla quota di confronto. La partecipazione e la copertura delle fonti possono variare tra aree. Lo scarto da solo non dimostra disparità nei servizi, fabbisogni insoddisfatti o esiti favorevoli.

### Residenti e risorse

`scripts/civic-population.ts` aggrega i [dati ISTAT](https://www.istat.it/notizia/dati-per-sezioni-di-censimento/) per sezione e località sui confini 2021. La base 2023 resta fissa anche filtrando gli atti per anno. Copre 246 sezioni su 317, con 67.240 residenti osservati, incluse le fasce 0–14 e 65+. I valori mancanti restano distinti dallo zero. Il confronto con il 2021 usa le 242 sezioni presenti in entrambe le edizioni. Le case sparse concorrono solo alle sezioni e al totale osservato comunale. Il dato congiunto di Nicastro e Sambiase resta alla località ISTAT. Si vedano i [controlli di copertura](../data-sources/istat-sezioni-censimento-lamezia-qa.md).

Per i progetti comunali verificati, il CUP univoco e il soggetto attuatore collegano le quote PNRR ai [pagamenti cumulati di Italia Domani](https://www.italiadomani.gov.it/content/sogei-ng/it/it/catalogo-open-data/pagamenti-dei-progetti-del-pnrr.html). Si somma una volta per CUP a parità di data di riferimento, indicando quanti progetti hanno pagamenti disponibili. Il filtro temporale seleziona schede, senza ricostruire flussi di cassa. Ogni luogo mostra l’intero importo del progetto multisito. Sommare gli importi tra luoghi duplicherebbe le risorse. I lotti conclusi si contano separatamente per CIG.

### Incroci cartografici con i fogli

Usiamo i [237 perimetri INSPIRE già disponibili](../geo/casa/FOGLI.md), Agenzia delle Entrate tramite AgID, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Intersezioni e semplificazione di Lamezia Trasparente. Il generatore confronta i soli punti di strutture pubbliche e punti di osservazione dei dossier notturni con i poligoni, inclusi gli anelli interni. Esclude sovrapposizioni, punti esterni e punti a circa 10 metri o meno da un bordo qualsiasi, come margine prudenziale per la semplificazione della cartografia web. Ricalcola le associazioni a ogni edizione. Il foglio attuale può differire da quello storico.

Il metodo `intersezione` ha confidenza media. Identifica la posizione indicativa del punto e resta separato dalle citazioni testuali in JSON-LD. Non si estende al tracciato di una strada, a una particella o a una proprietà. Centroidi, inquadrature e collegamenti tramite CUP o CIG non generano intersezioni. Le osservazioni notturne rimangono escluse dalle richieste civiche. Nella verifica del 13 dicembre 2026 sono ammissibili 38 punti di osservazione su 60 e tre punti di strutture pubbliche.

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
| `/data/atlante-civico.json` | Indice per applicazioni con versione, impronta della vista canonica, riferimenti, luoghi, sezioni, copertura demografica e dati PNRR. |
| `/data/atlante-civico.jsonld` | Grafo con identità pubbliche, concetti SKOS, fonti PROV, luoghi e asserzioni qualificate. |
| `/temi?luogo=quartiere%3Anicastro` | Memoria amministrativa, riferimenti e distribuzioni del quartiere. |
| `/temi?vista=territori&livello=localita&misura=populationGap` | Confronto tra quote di attenzione e di residenti nelle località ISTAT. |
| `/atlante-territoriale?menzioni=1&luogo=quartiere%3Anicastro` | Stesso luogo nella mappa. Entrambi gli atlanti accettano anche `argomento`, `tipo`, `anno`, `mese`, `fase`, `q` e `rif`. |

### Rigenerazione e controlli dalla radice

Per aggiornare la popolazione, verificare insieme GeoJSON e metadati in `data/processed/territorio/` e le annualità in `civic-population.ts`. Per i fondi seguire la [procedura di riconciliazione PNRR](pnrr-pagamenti.md). Il comando `atlante` ricostruisce repertori, indice e grafo su tutto lo storico disponibile. Il sito ricalcola gli indicatori anche al cambio dei filtri o dei dati pubblici in linea.

```sh
pnpm --filter @workspace/lamezia-trasparente run atlante
node lib/civic-atlas/src/geo-registry.mjs --check
node lib/civic-atlas/src/generate-geo-frames.mjs --check
pnpm --filter @workspace/civic-atlas run test
pnpm --filter @workspace/lamezia-mobile run test
pnpm --filter @workspace/lamezia-trasparente run test src/test/civic-themes.test.tsx src/test/civic-live.test.ts src/test/civic-sessions.test.ts src/test/atlante-riferimenti.test.tsx
pnpm run typecheck
pnpm run build
```

La generazione si interrompe se perde un identificativo, incontra un’identità duplicata dopo la riconciliazione o un riferimento privo di fonte, fase motivata o classificazione. I file derivati si ricostruiscono dalle fonti del progetto.
