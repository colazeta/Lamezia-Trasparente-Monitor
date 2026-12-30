# Ontologia universale — federazione operativa v1.0

Issue #2254. L'unità dell'ontologia è semantica, non fisica. Il registro
`architecture/data-domain-registry.v1.json` rimane il catalogo concettuale;
`canonical_subjects` e `legacy_subject_map` sono il registro delle identità.
Non introdurre un secondo database di entità o URI alternative per soggetti
già riconciliati. Il profilo RDF 1.3.0 resta la base. Il modulo
`public/semantic/universal.ttl` aggiunge due concetti senza modificare le
classi esistenti: memoria civica e definizione di requisito di controllo.

## Regole universali

| Dimensione | Entità e identità | Relazioni e attributi |
| --- | --- | --- |
| Identità | UUID canonico, identificatore qualificato, alias comprovato | risoluzione, fonte, esito; mai fusione per nome |
| Amministrazione | atto, documento, pubblicazione, seduta, voto, ruolo, mandato | autorità, numero, data, allegati, oggetto, intervallo e fonte |
| Economia | organizzazione, procedura, lotto, contratto, progetto, bene, pagamento | CIG qualificato del lotto/procedura, CUP del progetto, partecipazione con ruolo, importo e valuta |
| Territorio | luogo, indirizzo, geometria e versione geografica | codice ISTAT/ANNCSU o ID qualificato; livello, metodo, precisione, evidenza; non usare un centroide come prova |
| Tempo | evento, osservazione, mandato, release, giorno ricorrente | data del fatto distinta da pubblicazione, acquisizione e validità; anno nullo per tradizione |
| Temi | concetto, schema SKOS, assegnazione | mappatura con evidenza e confidenza; nessuna equivalenza implicita |
| Società e storia | osservazioni, memorie, eventi documentati, patrimonio | fonti, luogo, periodo, unità, denominatore, limiti; memoria distinta da atto e da LTCEDS |
| Monitoraggio | requisito, caso, evidenza, valutazione, intervento | obbligo/pratica/facoltà, ambito temporale, metodo, risultato ed eventuale seguito separati |

Riferimenti di interoperabilità: OntoPiA e SEMIC per identità, ruoli e PA;
PROV-O per derivazione; SKOS per vocabolari; DCAT per cataloghi; GeoSPARQL
per rappresentazioni geografiche; OWL-Time per intervalli; ePO e OntoPiA per
procurement; Data Cube per osservazioni. Un mapping non certifica conformità.
Il catalogo concettuale contiene le definizioni, proprietà di identità,
cardinalità e responsabilità di persistenza di tutti i domini censiti.

## Prima federazione effettiva

L'export già prodotto a ogni build, `/data/atlante-civico.jsonld`, è esteso
in modo additivo. Rimangono invariati gli IRI e i nodi precedenti; nessuna
modifica a `atlante-civico.json`, alle query degli indicatori amministrativi,
alle tabelle o alle API. Il giorno del calendario non entra nell'identità
della memoria; la correzione di una data non crea una nuova scheda.
Le associazioni territoriali usano esclusivamente gli ID già attestati in
`atlasIds` e LOC21 quando presenti nel repertorio geografico effettivo.
Rinvii mancanti sono elencati, non sostituiti per somiglianza del nome.
Le memorie hanno un proprio schema SKOS; non si inferiscono corrispondenze
con i temi amministrativi. Per i presìdi si proiettano le sole definizioni
pubbliche, mai fascicoli, dati riservati, esiti o valutazioni individuali.
Le fonti normative sono riferimenti testuali del repertorio, non un audit legale.

`/data/knowledge-coverage.json` viene rigenerato nella stessa pipeline.
Confronta le route esplicite del Router con tutte le sezioni del catalogo,
espone classi dichiarate, tipi di nodi effettivamente proiettati e lacune.
Il conteggio per tipo è un conteggio nel grafo, non la copertura della
singola pagina; i tipi possono essere condivisi. Le route editoriali,
riservate o di servizio sono classificate, ma non alimentano fatti civici.
Un nuovo percorso non classificato compare in `routeAudit.unmapped`.
Il profilo e il grafo sono accessibili dalla pagina `/semantic/`.

## Legami fra gli archivi

Dal 29 dicembre 2026 il grafo unisce archivi che pubblicavano già i due capi di
un legame. `artifacts/lamezia-trasparente/scripts/civic-knowledge.ts` legge le
schede, `lib/civic-atlas/src/knowledge-links.ts` crea nodi e legami, dopo le
sedute e gli atti e prima della verifica del modello.

| Legame | Prova |
| --- | --- |
| Organo → seduta | Tipo di seduta e numero della commissione nel titolo. Una seduta congiunta non ha un solo organo e resta fuori |
| Organo → atto | Tipo di delibera nel registro dell'Albo o nella scheda. Un atto ha un solo organo |
| Seduta → atto | Atto del Consiglio, stessa data, una sola seduta quel giorno. La prova è scritta nel grafo come `lt:EvidenceBackedRelation` |
| Atto → luogo, atto → progetto | Luogo nominato nel testo o in un documento, CUP citato. Un luogo ricavato da un CIG non passa all'atto |
| Regolamento → testo → documento, atto → testo | `data/public/norme`: atto che introduce il testo e impronta del documento |
| Bene → progetto, bene → atto | Registro dei beni riusati: CUP, numero e data della delibera di Giunta. La posizione resta esclusa finché è in verifica |
| Fonte → dataset → file | Registro degli Open Data |
| Tradizione → parole, versi, ricordi, appuntamenti | Collegamenti già scelti a mano nelle pagine. Un appuntamento finito esce dal grafo |
| Testo → parole → aree, lezione → parole | Vocabolario. Per le lezioni serve la stessa grafia nello stesso documento |
| Prodotto → territorio, disciplinare | Comuni nominati dal disciplinare |

Non vale come prova la somiglianza fra due nomi. La regola delle date riguarda
solo gli atti, che il Consiglio adotta in seduta: non lega una discussione o una
notizia a una seduta. Persone, versi, testimonianze ed eventi di cronaca non
entrano da questi archivi.

`relazioni.json` riporta per ogni legame il conteggio e fino a tre esempi, scelti
con una regola fissa (`model-examples.ts`): due titoli, due pagine da aprire. La
pagina `/semantic/` li mostra e nasconde i nodi che servono solo al grafo.

## Integrazioni successive e criteri di accettazione

1. Persone, organi, fornitori, incarichi, mandati: risolvere nel registro
   canonico con prove; pubblicare solo ruoli e attributi ammessi.
2. Appalti e progetti: collegare procedura, lotto, contratto, CUP/CIG,
   pagamenti, atti, soggetti e luoghi mediante identificativi qualificati;
   non trasformare un record ANAC in un contratto stipulato.
3. Serie e atlanti: proiettare osservazioni di demografia, clima, elezioni,
   immobili, luce/traffico e altri indicatori con release, periodo,
   unità, denominatore, copertura e precisione; niente profili individuali.
4. Presìdi: collegare definizioni, osservazioni, evidenze pubblicabili,
   attribuzione ai mandati ed esiti separati; non dedurre inadempimenti
   dall'assenza di fonti.
5. Legalità, beni, proposte e accesso civico: riconciliare soggetti e
   documenti con minimizzazione, pubblicabilità, correzioni e revoche.
6. Rendere ogni vista web/mobile/API/MCP una proiezione della stessa
   identità e delle relazioni; verificare query trasversali e totali.

Per ogni adattatore: sorgente autorizzata, identità, granularità, mapping
semantico, evidenza, validazione, risoluzione, test di duplicati e
ritiri, conteggi prima/dopo e compatibilità pubblica. Il catalogo è
completo come inventario delle sezioni censite, non come popolamento
universale. Nessuna dichiarazione di completezza finché le verifiche di
copertura e di riconciliazione non la supportano.
