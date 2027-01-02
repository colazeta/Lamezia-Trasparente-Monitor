# Feed statico PNRR di Lamezia Terme

## Obiettivo

La pagina pubblica `/pnrr` deve restare consultabile anche quando il servizio API
non è collegato alla pubblicazione statica Cloudflare. Il feed minimo usa soltanto
fonti ufficiali già pubbliche e conserva per ogni dato il collegamento puntuale
alla fonte.

Il perimetro non è presentato come censimento nazionale completo: descrive le
schede presenti nella sezione **Attuazione Misure PNRR** del Comune di Lamezia
Terme al momento dell'acquisizione. Un campo assente non viene trasformato in
zero e non dimostra assenza amministrativa, ritardo o criticità.

Il livello di pubblicazione è il singolo progetto identificato dal CUP. Missione,
componente e misura/investimento sono invece classificazioni gerarchiche
condivise: la loro ripetizione tra schede diverse non costituisce duplicazione
quando i CUP sono distinti. Il validatore rifiuta due schede comunali con lo
stesso CUP.

## Flusso di alimentazione

1. Il job, eseguito automaticamente ogni sei ore, legge l'indice PNRR ufficiale
   del Comune e ricava gli URL puntuali delle schede progetto. La fonte comunale
   non espone webhook: il rilevamento è quindi periodico, con una latenza massima
   nominale di sei ore oltre agli eventuali ritardi del servizio GitHub Actions.
2. Ogni scheda viene acquisita integralmente prima di produrre un nuovo output.
   Il parser conserva titolo, Missione, Componente, investimento, intervento,
   soggetti, CUP, importo, eventuali date/stato e allegati esposti dalla pagina.
3. Ogni CUP non presente nell'ultima versione valida viene classificato come
   nuovo. La scheda comunale entra subito nel feed e, nello stesso ciclo, viene
   acquisita la relativa pagina pubblica OpenCUP. Il corredo conserva
   denominazione e descrizione, anno della decisione, stato del CUP, costo e
   finanziamento pubblico previsti, titolare, localizzazione, classificazione,
   data di generazione, strumento di programmazione, eventuale CUP
   master/collegati e dati finanziari presenti. I campi OpenCUP restano in un
   oggetto separato e non sovrascrivono i valori comunali.
4. Ogni scheda con CUP conserva lo stato dell'acquisizione OpenCUP:
   `fresh` quando l'ultima richiesta è riuscita, `stale` quando viene mostrato
   l'ultimo corredo valido dopo un errore temporaneo, `pending` quando un nuovo
   CUP è stato pubblicato dal Comune ma il corredo OpenCUP non è ancora
   acquisibile. I record `pending` e `stale` vengono ritentati a ogni ciclo.
5. Gli allegati della scheda mantengono titolo, URL e ordine della fonte. Il
   titolo viene classificato in una fase documentale e può fornire una data o
   un anno soltanto quando questi sono espressi in modo esplicito. Il parser non
   legge il PDF e non usa la classificazione per dedurre avanzamento, ritardi o
   completamento del progetto.
6. I record pubblici dell'Albo Pretorio sono ammessi solo se hanno
   `public_visibility=publishable`, `privacy_risk=low` e provenienza ufficiale
   acquisita.
7. Un atto Albo viene collegato a una scheda progetto **soltanto** quando i due
   record condividono lo stesso CUP normalizzato. Un richiamo testuale al PNRR
   senza CUP resta un'evidenza non associata.
   Le evidenze già osservate restano nello storico descrittivo, ma ogni record
   ancora presente negli output correnti — inclusi quelli esclusi — viene
   rivalutato con la policy pubblica/privacy più recente.
8. Il dataset viene validato e scritto in
   `artifacts/lamezia-trasparente/src/data/generated/lameziaPnrrProjects.json`.
   Se una pagina non è acquisibile, il numero di schede scende sotto la soglia
   di sicurezza o una relazione non supera i controlli, il job fallisce senza
   sostituire l'ultima versione valida.
9. La pagina usa il feed comunale come base sempre disponibile. Se l'API PNRR è
   attiva, i record vengono arricchiti e uniti esclusivamente per CUP; le schede
   comunali non presenti nell'API restano consultabili.

## Archivio documentale delle schede

Gli allegati ufficiali non sono più presentati come un elenco indistinto. Ogni
scheda espone un archivio richiudibile, ordinato come la pagina comunale e
raggruppato secondo la tassonomia `pnrr-attachment-phase.v1`:

| Fase                           | Contenuti indicativi                                                        |
| ------------------------------ | --------------------------------------------------------------------------- |
| Programmazione e finanziamento | Avvisi, candidature, decreti di finanziamento, graduatorie e convenzioni    |
| Progettazione e autorizzazioni | Progetti, studi, indagini, conferenze di servizi, pareri e nomine tecniche  |
| Affidamenti e contratti        | Gare, decisioni a contrarre, affidamenti, aggiudicazioni e subappalti       |
| Esecuzione e spesa             | SAL, liquidazioni, anticipazioni, varianti e altri atti esecutivi/contabili |
| Collaudo e chiusura            | Collaudi, ultimazioni, regolare esecuzione e verifiche conclusive           |
| Altri documenti                | Titoli che non consentono una classificazione prudente                      |

La tassonomia è uno strumento di navigazione. Le fasi non sono mutuamente
esclusive sul piano amministrativo e l'assegnazione automatica usa soltanto il
titolo. Il dataset conserva inoltre `classification_basis`, `date_precision` e
`date_basis`, così l'interfaccia può distinguere una data completa da un semplice
anno presente nel nome del file.

## Provenienza e priorità

| Livello               | Fonte                                                                                                                | Uso                                                                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Base pubblicabile     | [Comune di Lamezia Terme — Attuazione Misure PNRR](https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr) | Schede, CUP, importi e allegati comunali                             |
| Arricchimento CUP     | [OpenCUP — Sistema CUP](https://www.opencup.gov.it/portale/web/opencup/home)                                         | Anagrafica della decisione di investimento, localizzazione e classi  |
| Evidenza documentale  | Albo Pretorio del Comune, output pubblico sanificato                                                                 | Atti collegati con CUP identico                                      |
| Arricchimento runtime | API interna con Italia Domani/OpenPNRR e fonti comunali                                                              | Censimento e metadati aggiuntivi quando il servizio è disponibile    |
| Evoluzione prevista   | ReGiS/Italia Domani                                                                                                  | Riconciliazione del perimetro nazionale e degli stati di avanzamento |

La scheda comunale resta la fonte puntuale dei campi comunali. OpenCUP è una
seconda fonte ufficiale: costo previsto, finanziamento pubblico previsto e stato
del CUP sono mostrati con la propria etichetta anche quando non coincidono con
l'importo o lo stato comunale. Nessuna delle due fonti viene promossa
automaticamente a valore più aggiornato. Un eventuale valore runtime non cancella
i documenti comunali collegati; il merge mantiene gli identificatori API
necessari al monitoraggio civico soltanto per i record effettivamente presenti
nel database.

## Aggiornamento e controlli

- Esecuzione automatica ogni sei ore, al minuto 17 UTC, e avvio manuale
  disponibile.
- Tre tentativi HTTPS per ciascuna pagina, timeout per richiesta e concorrenza
  limitata.
- Soglia minima di schede, URL ufficiali obbligatori, CUP canonici e univoci,
  importi positivi e identificatori di fonte univoci.
- Verifica che la scheda OpenCUP confermi esattamente il CUP richiesto, che gli
  importi siano non negativi e che date, CUP master e conteggi siano coerenti.
- Rilevamento dei CUP nuovi rispetto all'ultima versione valida e acquisizione
  OpenCUP nello stesso ciclo. In assenza temporanea del corredo, la scheda
  comunale resta pubblicata con stato `pending` e viene ritentata
  automaticamente.
- Se OpenCUP è temporaneamente indisponibile per un CUP già acquisito,
  conservazione dell'ultimo corredo valido con data originaria e stato `stale`;
  la regressione di copertura oltre soglia blocca la scrittura.
- I tentativi restano nei log del workflow; il feed conserva la data di
  acquisizione valida e quella in cui lo stato `fresh`, `stale` o `pending` è
  stato registrato. Un controllo senza cambiamenti non produce un commit,
  evitando pubblicazioni ridondanti.
- Verifica di tassonomia, ordine di fonte, precisione temporale e coerenza dei
  conteggi degli allegati.
- Verifica che ogni relazione progetto–atto condivida davvero il CUP.
- Rimozione del collegamento alla copia PDF locale quando il file non è più
  autorizzato dal manifest corrente o dalla allowlist revisionata; i metadati
  storici non rendono automaticamente servibile un allegato.
- Nessuna riscrittura se contenuti e relazioni non sono cambiati.
- Commit automatico solo sul branch `main`; le pull request eseguono i controlli
  senza scrivere sul repository.

## Limiti residui

- La data di pubblicazione della scheda non è trattata come data di aggiornamento
  o stato di avanzamento.
- L'inclusione nella sezione comunale identifica il perimetro del feed, non
  necessariamente l'ubicazione puntuale dell'intervento.
- Contratti, affidamenti e atti senza un CUP condiviso non vengono associati per
  somiglianza di titolo, importo o parole chiave.
- Lo storico degli atti inizia dalla prima materializzazione del feed e dagli
  archivi pubblici già presenti nel repository; gli snapshot precedenti non
  disponibili non vengono ricostruiti per inferenza.
- Gli allegati mantenuti nelle schede comunali possono documentare annualità
  precedenti alla prima materializzazione; ciò non li trasforma in uno storico
  completo delle pubblicazioni dell'Albo.
- I PDF presenti nell'albero di archivio ma non più referenziati dal manifest
  corrente o dalla allowlist revisionata non vengono recuperati, analizzati o
  pubblicati automaticamente. Servono una riconciliazione documentale e una
  revisione separata.
- La copertura nazionale e gli stati ReGiS/Italia Domani richiedono un successivo
  flusso di riconciliazione con pari garanzie di provenienza.
- Lo stato `ATTIVO` in OpenCUP riguarda il codice nel Sistema CUP: non è uno
  stato di avanzamento fisico o procedurale dei lavori.
- OpenCUP avverte che l'associazione di un intervento al PNRR può riflettere
  quanto indicato dal soggetto titolare in fase di generazione e non prova da
  sola l'ammissione definitiva al finanziamento.
- Le API REST OpenCUP richiedono registrazione e credenziali. Il flusso corrente
  acquisisce le schede pubbliche e non introduce segreti nel frontend o nel
  repository; i dati OpenCUP sono attribuiti al portale con licenza CC-BY.

## Verifica puntuale delle schede pubblicate

Per confrontare una nuova lettura delle pagine del Comune e di OpenCUP con
l’edizione canonica pubblicata, eseguire dalla radice del repository

```sh
node scripts/build-lamezia-pnrr-static-data.mjs --verify-public
```

Il comando usa gli stessi parser e controlli del flusso ordinario. La verifica
è seriale per impostazione predefinita. Il controllo si interrompe se manca
una scheda, se un’acquisizione OpenCUP richiede dati di riserva o se i campi
estratti differiscono dall’edizione pubblicata. Sono applicate le stesse
normalizzazioni del flusso ordinario, compreso l’ordinamento dei comuni
associati a un CUP. Non vengono ricontrollati il contenuto dei PDF, le fonti
dell’Albo, i dati ReGiS o i pagamenti.

Solo dopo un confronto completo e positivo si rigenera
`artifacts/lamezia-trasparente/src/data/generated/lameziaPnrrVerification.json`.
Il rapporto riporta l’istante di conclusione UTC, l’edizione verificata, le
impronte dei due insiemi di schede e il numero di progetti, corredi OpenCUP
e collegamenti agli allegati. Non sostituisce le date di acquisizione o di
materializzazione. La pagina lo mostra solo per l’edizione corrispondente,
con le stesse impronte e coperture. Un errore successivo lascia il riscontro
storico alla sua data. Se cambia la fonte, prima aggiornare e riconciliare il
feed secondo il [flusso canonico](canonical-public-albo-pnrr.md).

Il rapporto è aggiornato su richiesta. Il job periodico continua a verificare
le fonti senza aprire una proposta per ogni sola variazione di orario.

### Primo riscontro del 12 dicembre 2026

Il [controllo programmato](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48938305425)
si è concluso alle 06:50 italiane senza variazioni. Un secondo controllo
completo, eseguito con il medesimo script in una copia isolata, è terminato
alle 17:29:47 italiane con 30 schede comunali e 30 schede OpenCUP invariate,
nessun dato di riserva e nessun CUP in attesa. Il primo rapporto è stato
generato con `buildPnrrVerification` usando l’ora di chiusura del registro di
questo secondo controllo, dopo aver verificato l’identità byte per byte del
feed controllato con il feed conservato e il confronto con l’edizione pubblica.
Ulteriori richieste al Comune hanno restituito HTTP 429 e non sono conteggiate
come verifiche positive.

### Formato monetario scientifico · 1 gennaio 2027

Il testo indicizzato della [scheda OpenCUP C81B21003540001](https://www.opencup.gov.it/portale/web/opencup/home/progetto/-/cup/C81B21003540001), consultato il 1 gennaio, mostra costo e finanziamento pubblico previsto come `1.8618952E7 €`. Il parser precedente non riconosceva l'esponente e lasciava i valori nulli. Il nuovo test riproduce il formato della fonte (18.618.952 euro, senza dedurre i centesimi) e il parser accetta solo notazione scientifica completa, finita, non negativa e rappresentabile, senza interpretare separatori locali o valori malformati come numeri.

La pagina indicizzata non costituisce una nuova acquisizione della scheda ufficiale: l'estratto pubblico conserva 30 corredi non aggiornati, 28 costi e 28 finanziamenti, l'ultimo dato comunale e le sue date. Non si presume che la stessa causa spieghi l'altro CUP con campi mancanti. Il normale flusso aggiornato potrà valorizzare i campi soltanto dopo una nuova lettura valida con i controlli previsti. Nessuna modifica manuale al feed, nessuna richiesta extra a OpenCUP e nessun confronto improprio tra costo previsto e importo finanziato del Comune.
