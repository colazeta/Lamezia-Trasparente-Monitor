# Lettura locale delle sedute

È uno strumento di chi prepara il testo, non di chi legge il sito. Si apre aggiungendo `?anteprima` all’indirizzo della scheda di una seduta con registrazione, per esempio `/convocazioni/SEDUTA?anteprima#rivedi`. Nessuna pagina lo collega (#2778). Si può

- incollare la trascrizione copiata da YouTube, minuti compresi
- aprire un file SRT, VTT o TXT con i tempi
- aprire un file lt-reading-1 prodotto dal convertitore qui sotto
- aprire `testo.json`, il testo pronto per la firma, per vederlo com’è prima di pubblicarlo

`src/lib/sessionWords.ts` raccoglie i sottotitoli in capoversi di circa un minuto e finestre di quindici, senza dedurre oratori, punti o presenze. La ricerca elenca i passaggi con il minuto. Il minuto sposta il video già nella pagina. Il componente mostra testo semplice, senza HTML, persistenza o invio al servizio. Il lettore di YouTube si carica solo dopo un clic.

Se il testo firmato della seduta è pubblicato, la scheda mostra quello, anche dentro ogni punto. Lo chiede una volta sola, all’apertura della pagina, a `/api/archivio-sedute/SEDUTA`.

Le registrazioni elencate stanno in `src/data/sessionRecordings.ts`: solo video già revisionati nelle schede, con la durata scritta nella nota. Un test controlla la corrispondenza.

Nessun testo integrale è pubblicato finora. Il titolare ha deciso come farlo il 29 dicembre 2026: vedi [governance](governance.md) e [procedura](testo-nella-scheda.md). La pubblicazione resta distinta dal merge.

 Non aprire materiali riservati in una pagina con estensioni o strumenti di analisi non controllati. Per richiudere la copia usare Chiudi testo.

## Conversione offline

Dalla radice del progetto, con Python 3.11 o successivo, eseguire

    python scripts/archivio_sedute/council_reader.py draft.json 2026-05-19 libro.json --register atti.json
    python scripts/archivio_sedute/test_council_reader.py

Il file di destinazione deve essere nuovo. Omettere --register per una prima lettura senza atti. Il Comune predefinito è 079160 e l’organo CC. Cambiarli con --authority e --organ. Non aggiungere input o output al repository.

Il JSON di ingresso contiene url di YouTube in forma watch?v=, timingUnit ms, segments ordinati con start in millisecondi e text, gapsMs opzionale come coppie in millisecondi. Senza agenda il testo è automatico e diviso per finestre di 15 minuti, senza inferire punti, presenze o oratori. Con agenda, assegnare point a ciascun segmento e usare come chiave nell’oggetto agenda il corrispondente numero in stringa. Ogni voce contiene title ed eventualmente proposal numerico e proposed in GG/MM/AAAA. label ed evidence del segmento servono per indicare la voce e i limiti dell’attribuzione. Le voci devono essere contigue. Conservare la provenienza e controllare le omissioni prima della lettura.

## Collegamenti documentali

Usare estratti minimizzati dei registri semestrali pubblici del Comune, sezione Provvedimenti organi di indirizzo politico. Aggiornare ad ogni semestre e conservare l’impronta del CSV. La lista normalizzata contiene authority (codice ISTAT), organ, date dell’atto e proposed in GG/MM/AAAA, number e proposal interi, title, register, record (riga logica con intestazione), sha256 e publication opzionale in AAAA/numero. Si confrontano ente, organo, data della seduta, numero e data della proposta e parole del tema. Ambiguità o oggetti discordanti restano senza collegamento. Il numero di pubblicazione non è un UUID.

Le etichette lt:InstitutionalSession, lt:SessionItem e lt:AdministrativeDecision rimandano al profilo in docs/SEMANTIC_MODEL.md. I candidati sono privati e non costituiscono una proiezione RDF validata. Il convertitore non rilascia UUID. Gli intervalli automatici e i testi senza attribuzione non provano interventi individuali. Il file è limitato a 4 MB. Il lettore non modifica il contratto delle edizioni firmate né autorizza il rilascio. Per eventuali pubblicazioni ripartire dal registro riservato e dai controlli descritti nel manuale. Trattare solo materiale lecitamente disponibile per la specifica finalità. Nessuna copia di sottotitoli o atti viene distribuita col codice.

## Esportazione JSON-LD riservata

Con --graph copia.jsonld il convertitore produce anche un grafo locale con nodi anonimi. Impostare onAgenda a false per capitoli editoriali come la chiusura. Le finestre automatiche non diventano punti dell’ordine del giorno. I collegamenti candidati tra seduta e decisione sono descritti da rdf:Statement, senza asserire la relazione. Non importare direttamente nel grafo pubblico. La convalida documentale, la risoluzione delle identità e i controlli sulla pubblicazione restano separati.

Oltre 2.000 blocchi, il lettore riceve più pagine per lo stesso punto. Solo la prima rappresenta il punto e la sua eventuale decisione. Limiti per volume: 500 capitoli e 4 MB.
