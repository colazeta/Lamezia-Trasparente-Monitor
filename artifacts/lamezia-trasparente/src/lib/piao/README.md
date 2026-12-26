# Presìdi del PIAO di Lamezia Terme

La pagina pubblica `/piao` legge il registro editoriale in `registro.ts`. I collegamenti alle versioni originali sono in `fonti.ts`. Il percorso `/piao?scheda=MS10` apre una misura specifica. La ricerca riguarda le schede e i loro riferimenti, senza indicizzare i testi integrali.

## Fonti e perimetro

Consultazione del 21 dicembre 2026 sul [Portale PIAO](https://piao.dfp.gov.it/), Comune di Lamezia Terme, IPA `c_m208`.

- Pubblicazione 43099 del 1 ottobre, delibera di Giunta 241 del 30 settembre 2026. Si usano gli allegati iniziali, inclusi quelli che confermano materiali del 2025–2027.
- Pubblicazione 44049 del 4 dicembre, delibera 301, variazione della sottosezione 3.3. Il testo di dicembre è il riferimento per i rinvii al piano aggiornato. Le pagine PDF 52–69 corrispondono alle 53–70 di ottobre dopo normalizzazione degli spazi e rimozione dei numeri di pagina.
- Per la funzione di gestore si consultano anche le pubblicazioni 16621, 14683 e 33483, rispettivamente alle pagine PDF 49, 46 e 45. La citazione del decreto del 2022 è indiretta.

I numeri indicano sempre pagine fisiche del PDF. Per i fogli elettronici il rimando usa il nome del foglio o il numero della misura nella prima colonna, indipendentemente dalla riga di intestazione. La ricerca testuale ha orientato la lettura delle sezioni e delle celle. Errori di estrazione, allegati non esaminati o atti esterni possono modificare la valutazione.

## Come aggiornare

1. A ogni nuova pubblicazione confrontare delibera, oggetto e indice degli allegati. Conservare il collegamento storico dei materiali confermati. Registrare la nuova chiave, la data di consultazione e il numero delle pagine consultabili.
2. Verificare insieme ruolo e responsabilità (allegato 2), aree di rischio (4), misure generali e specifiche (8 e 9), pubblicazioni (10) e formazione (22). Un rinvio alla nomina, una piattaforma generica e un obiettivo formativo non dimostrano rispettivamente incarico vigente, abilitazione UIF e corsi svolti.
3. Per D1–D7 classificare la risposta in base all’oggetto preciso della domanda. La dimensione trasversale della pianificazione è documentata dai rimandi, senza sommarla alle altre. Le schede MS seguono tutte le voci numerate dell’allegato 9. Le MG sintetizzano famiglie dell’allegato 8 e selezionano gli indicatori, senza enumerare tutte le fasi.
4. Aggiornare la scheda in evidenza e gli eventuali rinvii al repertorio in `../presidi/documenti.json`. Separare sempre programmazione, dichiarazioni storiche e verifiche autonome. Controllare i test del registro e della pagina e la generazione del repertorio con `pnpm --filter @workspace/lamezia-trasparente run presidi`.

Il riuso riguarda sintesi di documenti amministrativi ad accesso pubblico per finalità di monitoraggio civico. Non si ripubblicano documenti integrali, nominativi, informazioni di accesso, numero o contenuto delle comunicazioni riservate. Le domande e le associazioni con il repertorio sono redazionali. Nessun aggiornamento automatico e nessun punteggio di conformità.

## Verifica del 26 dicembre 2026

Il registro di base conserva la data del 21 dicembre. Il riesame riguarda la sezione 2.3 e gli allegati 1, 2, 2a, 4–10 e 22. In particolare il piano iniziale della performance (allegato 1, pp. 6–7, obiettivo 3 della Segreteria generale) indica un monitoraggio annuale con risposta binaria. Lo stato iniziale non è un consuntivo. Per verificare la misura 10 servono il piano di monitoraggio annuale, il perimetro del controllo, l’eventuale metodo di campionamento e una risultanza aggregata (PIAO aggiornato, pp. 66–68). Non si inferiscono né si richiedono dati sulle comunicazioni alla UIF.

Il confronto esterno usa lo [schema di DUP 2026–2028](https://www.comune.lamezia-terme.cz.it/it/news/schema-dup-2026-2028), deliberazione di Giunta n. 65 del 27 febbraio, pubblicato il 4 marzo. A p. 84 si distinguono gestione finanziaria e accertamenti tributari. A p. 123 si distinguono gli uffici di supporto e il programma POP_0103. La scheda OOP_0103 a p. 124 prevede azioni antiriciclaggio nei tre anni. Non si prolunga per analogia il periodo di MS10. Verificare nuovamente lo schema alla disponibilità di una versione consiliare o di una variazione. Si riusano riferimenti e sintesi di atti pubblici per la verifica civica, senza nominativi.

Il calendario raggruppa le fasi della stessa misura con identica scadenza esplicita nella colonna tempi dell’allegato 9. Il 2027 per la mappatura completa viene dal testo aggiornato, p. 52. Non si trasforma un intervallo o una frequenza in una data. I documenti suggeriti sono esempi editoriali, non obblighi di pubblicazione.

### Confronto fra allegati 6 e 7

Si utilizzano le due tabelle confermate dal ciclo 2025–2027 e richiamate nella pubblicazione 43099. Il pilota RPCT dell’allegato 5 è separato. Dai file XLSX indicati in fonti.ts sono state lette le estrazioni tabellari in Markdown del 26 dicembre. I conteggi si riferiscono a tali estrazioni e possono risentire della conversione. Le etichette delle aree sono abbreviate. Le valutazioni sono quelle del Comune sul rischio di corruzione.

Dalla radice del progetto, con le due estrazioni locali (una riga per riga del foglio, celle separate da barre verticali), eseguire

```sh
python3 scripts/piao/confronta.py a6.md a7.md > aree-verifica.json
diff -u artifacts/lamezia-trasparente/src/lib/piao/aree.json aree-verifica.json
python3 scripts/piao/confronta.py a6.md a7.md --residui
python3 -m unittest discover -s scripts/piao
```

Per una seconda verifica sui file originali il lettore accetta anche XLSX con openpyxl. Controllare eventuali differenze di celle, codifica e intestazioni prima di sostituire i dati. Non pubblicare le estrazioni integrali. Rivedere sempre i residui in confronto.ts e i test a ogni nuova versione.

La chiave è la terna ufficio, area di rischio e titolo del processo senza il numero locale. Si uniformano solo gli spazi. Le occorrenze ripetute sono abbinate fino alla frequenza minore fra le due fonti. Ad esempio i processi trasversali n. 24 e 25 hanno lo stesso titolo e restano separati. Le 896 corrispondenze non sono altrettanti processi unici. Delle 901 schede della mappa e 902 righe del registro restano rispettivamente cinque e sei voci. I due possibili abbinamenti per welfare e privacy richiedono controllo della codifica e della denominazione dell’ufficio. Tre schede senza area leggibile e quattro righe sul reclutamento PNRR non sono forzate in coppie.

## Lettura critica del 26 dicembre 2026

La pagina si apre sui rilievi. Per esempio, `/piao?rilievo=fabbisogno` apre il confronto tra profili e subtotali. `/piao?vista=presidi` conserva la lettura del registro, raggiungibile anche dai precedenti parametri scheda, gruppo, stato e q.

Selezione redazionale sul PIAO aggiornato (44049), deliberazioni 241 e 301 e allegati 1, 2, 8 e 9 della pubblicazione iniziale. Le pagine sono quelle fisiche del PDF, non i numeri a piè di pagina. Ogni rilievo espone dato, limite interpretativo, correzione proposta o atto da acquisire. Le categorie separano contraddizioni interne, limiti degli indicatori e dubbi da chiarire. Il numero di rilievi dipende dal perimetro di lettura e non è una misura comparativa di qualità o conformità.

- Fabbisogno 2026, pp. 92–96. Sommare i profili dei funzionari per struttura, poi confrontare i parziali con i subtotali stampati. Il test in rilievi.test.ts riproduce i dati trascritti dalle cinque pagine. La somma 49 verifica l’aritmetica delle righe, senza decidere quale consistenza fosse voluta.
- Organico al 31 dicembre 2025, pp. 81–84. A sinistra 7 + 63 + 46 + 36 + 12, a destra 7 + 63 + 71 + 53 + 12. Il dettaglio distingue 6 dirigenti e 1 segretario.
- Performance. Eseguire `python3 scripts/piao/verifica_fasi.py a1.pdf` sull’allegato 1 con pdftotext disponibile. Ogni fase ha peso unitario nel conteggio. Le cinque fasi con data coincidente sono separate dalle 21 anteriori. Non si presume che la data del PIAO sia quella di assegnazione degli obiettivi.
- Valore pubblico. Nelle sette schede alle pp. 22–34, per le cinque basi positive la formula (traguardo meno valore iniziale) diviso valore iniziale restituisce 150%, 150%, 100%, 33,33% e 50%, arrotondando a due decimali. Alle pp. 22 e 34 la regola speciale per la base nulla è dichiarata. La critica riguarda la comparabilità e l’interpretazione.

A ogni aggiornamento verificare gli atti originali e le eventuali rettifiche prima di riutilizzare i rilievi. Se il Comune chiarisce un passaggio, conservare la versione interessata e il riferimento alla risposta. Non attribuire al Comune gli esempi ipotetici né trasformare le correzioni proposte in obblighi.
