# Grafo e verifiche civiche

## Incroci a ogni build

Da radice, `node scripts/albo-registro-grafo.mjs` produce l'indice `/data/incroci-archivi.json` e il grafo `/data/albo-registro.jsonld`. La CI controlla anche la conformità SHACL. Il registro conserva l'identità di ogni pubblicazione. Una pubblicazione può rinviare a una procedura e un progetto può avere più procedure. I conteggi per numero di pubblicazione, CIG e CUP restano separati.

Le fonti sono `data/public/albo/registro.json`, le schede `cigDetails` di `data/public/contracts/anac-bdncp/latest.json` e i progetti comunali di `data/public/canonical/civic-snapshot.json`. Le schede hanno una data di acquisizione propria. L'indice ANAC è parziale. Solo un CUP valido in una scheda univoca consente di risalire al progetto. Il collegamento alla pagina comunale PNRR non certifica il finanziamento del singolo lotto.

Un CIG letto nella copia pubblica può integrare una lacuna solo dopo verifica documentale. La lista `scripts/civic/reviewedCigs.mjs` registra numero, atto, data, pagina e SHA-256. A ogni rigenerazione il collegamento è subordinato all'identità dell'atto, alla corrispondenza del documento archiviato e alla decisione favorevole nel manifest. In caso di discordanza con il CUP in ANAC si sospende il collegamento al progetto. Non modificare manualmente il registro generato.

### Identità collegate

L'indice contiene anche `entities`. La chiave già pubblica dell'Incarichimetro collega l'aggiudicatario al CIG alla data dell'aggiudicazione. Controllare gara comunale, esito, data, ruoli e intero raggruppamento nei dati ANAC su aggiudicatari, stazioni appaltanti, schede, aggiudicazioni ed esecuzione (CC BY-SA 4.0). I casi sospesi, discordanti o trattenuti restano esclusi. Non dedurre l'esecutore e non fondere imprese per nome.

L'Atlante deve avere la stessa impronta del quadro civico. Le citazioni locali dirette ad alta confidenza restano attribuite alla singola scheda di gara o di progetto. Non si trasferiscono agli altri lotti. Si collegano solo interventi del piano con identificativo e CUP coerenti. La proposta non documenta l'avvio. Se manca l'Atlante, `atlas: false` indica copertura non valutabile. Nella build pubblica viene generato prima del grafo.

## Lettura separata degli atti

Operare su un checkout completo dell'edizione pubblicata, con Node 24, dipendenze pnpm e Poppler. L'analisi è locale, separata dalla raccolta, dalla conservazione e dal deploy. La policy di acquisizione rimane invariata. Usare una directory temporanea privata fuori dall'albero web.

```sh
node --import tsx scripts/civic/auditLinks.mjs
node --import tsx scripts/civic/auditLinks.mjs --review
node --import tsx --test scripts/civic/*.test.mjs scripts/albo-registro.test.mjs
```

Il primo comando emette solo aggregati. Il secondo espone per revisione i riferimenti puntuali e i confronti. Nessun dato di revisione è parte della build. Non conservare né pubblicare l'output privato. Se la policy non è verificabile il comando termina con codice 1. Copertura parziale, archivio vuoto o testo non rilevato producono codice 2 con i conteggi disponibili. Un esito tecnico 0 non implica lettura completa né assenza di anomalie.

Il lettore usa solo i file esposti da `alboDocumentServingFiles`. Controlla percorso, dimensione, impronta, firma PDF e revoche. La deduplicazione avviene per impronta. `readDocuments` richiede almeno tre lettere consecutive in una pagina, anche se le altre non sono leggibili. Nessun OCR. Per un insieme separato di atti pubblici verificati, usare `node scripts/civic/readActs.mjs manifest.json` su un manifesto locale nella forma seguente.

```json
{"documents":[{"id":"atto1","path":"atti/atto1.pdf"}]}
```

Allegare `sha256` quando disponibile. Le pagine estratte in precedenza possono essere passate come array `pages` al posto di `path`. Una citazione nel testo non equivale al contratto dell'atto. Privilegiare l'intestazione, separare accordo quadro, contratto specifico e altri affidamenti citati. Le pubblicazioni che condividono il CIG sono riferimenti da consultare. L'identità delle pubblicazioni richiede il numero dell'Albo.

### Copertura, calcoli e controlli incrociati

Distinguere `pagesWithText` da `totalPages`, documenti misti (`partiallyReadable`) e scansioni intere (`needsOcr`). La qualità del testo non è garantita. Per un esperimento separato e facoltativo, dopo la pubblicazione, usare `node --import tsx scripts/civic/reviewScans.mjs --lang ita` con Poppler e Tesseract locali. Le sole pagine senza testo utile sono esaminate in memoria. Non integrare la prova in raccolta, conservazione, CI o deploy. Dichiarare la lingua. Nessuna diffusione degli indizi da `--review`. Riscontrare visivamente lettera per lettera e pagina prima di qualsiasi uso.

Per i buoni pasto si cercano insieme nella stessa pagina quantità, prezzo netto e spesa presunta senza IVA. Moltiplicare in millesimi prima di arrotondare ai centesimi. Il prezzo nominale, il lordo e il consuntivo hanno significati diversi. Il conteggio `withPriorDocumentReview` indica lo stesso documento già citato nel fascicolo. Rileggere l'esito anche se il segnale ricompare.

`contractAudit` confronta le schede ANAC con le aggiudicazioni e gli eventi disponibili. Distingue l'invito successivo al termine riportato dalle gare con cancellazione e aggiudicazione. Per le procedure ristrette verificare candidature e offerte separatamente. Gli altri ordini comunali su stessa convenzione e CPV vanno confrontati con revoche, rettifiche e atti di esecuzione prima di qualsiasi conclusione. La loro presenza non dimostra sostituzione o duplicazione.

## Riscontro, fascicoli e territorio

1. Calcolare copertura e differenze rispetto all'edizione precedente. Dai codici non risolti risalire alle fonti ammesse.
2. Verificare di persona le pagine e l'impronta prima di proporre un nuovo collegamento. Se le versioni non concordano conservare il dubbio.
3. Per più capitoli in un atto verificare prima il ruolo delle somme, gli impegni e le eventuali ripartizioni. La consegna precedente alla firma può trovare riscontro nell'autorizzazione e nel verbale. Conservare le controprove. Un impegno o una liquidazione non prova il pagamento.
4. Aggiornare la cronologia nel Monitor sotto la stessa chiave, con date dei fatti, pagina, fonte, limite e prossimo controllo. Mantenere i passaggi precedenti anche dopo un chiarimento. Le modifiche sono visibili tra i seguiti alla visita successiva, con gli indici disponibili.
5. Per acqua, illuminazione, strade, nidi e urbanistica distinguere il luogo dal singolo intervento. Contare avvisi, decisioni e risultati separatamente. Una nuova fonte può spiegare un segnale precedente. Nessuna inferenza di irregolarità.

### Primo caso verificato

[Albo 2026/2746](https://lamezia-trasparente.pages.dev/albo/albo-2026-2746), RG 1349, 21 agosto 2026. A pagina 1 risultano CIG BCBA16AF4C e CUP C84H24000630005. Il richiamo al cofinanziamento a pagina 2 riguarda capitoli diversi dai servizi tecnici descritti alle pagine 6–7. A pagina 8 il capitolo base 4604 e l'importo di 25.122,24 euro coincidono con l'impegno 648, progressivo 1. Il visto non espone l'articolo. La coesistenza dei capitoli è spiegata.

### Storico delle letture verificate

Dopo un riscontro aggiornare `cronologie.ts` e lanciare dalla radice `node --import tsx scripts/civic/recordHistory.mjs --update AAAA-MM-GG` con la data locale della revisione. Il comando aggiunge solo nuove versioni e conserva anche le rettifiche nello stesso giorno. Il test esige l'allineamento all'ultima lettura. Controllare il diff di `storico.json`, senza modifiche manuali alle revisioni già archiviate. Per una revoca di pubblicazione prevalgono le regole di rimozione, incluse le copie storiche. Le revisioni sono condivise tra dispositivi. I preferiti restano locali. Lo storico copre le cronologie verificate, non gli indicatori dinamici né le segnalazioni private.

## Criterio di integrazione

Ogni iterazione ha test, fonti e perimetro espliciti. Verificare l'ultima revisione della PR, l'assenza di conflitti e richieste bloccanti e l'esito positivo dei controlli applicabili prima del merge. Controllare separatamente il commit su main e la pubblicazione del grafo, dell'indice e dei percorsi del Monitor.
