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
