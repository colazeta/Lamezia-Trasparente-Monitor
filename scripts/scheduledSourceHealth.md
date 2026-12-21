# Registro dei controlli programmati

Il [registro #2289](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2289) raccoglie i sette flussi dati pianificati su main. Il workflow Source health monitor lo verifica ogni tre ore anche senza URL o file di audit. I controlli dell’endpoint e del file, se configurati, restano indipendenti.

La verifica usa i metadati pubblici di GitHub Actions e le copie locali del repository. Non richiede chiavi aggiuntive e non copia log o documenti. Il token del workflow serve per leggere e aggiornare la sola sezione delimitata del registro. Lasciare intatti i due marcatori. Annotare diagnosi e interventi nei commenti.

Per riprodurre il controllo senza scritture, dalla radice eseguire `pnpm --dir scripts run check-source-health --scheduled-report`.

## Interpretazione

- Un errore resta visibile durante il tentativo successivo. Aprire il collegamento al ciclo per verificare la causa. Il passo che ha segnalato un errore può essere successivo al problema originario.
- Il monitor considera dieci esecuzioni pianificate per flusso. Esclude prove, avvii manuali e verifiche delle PR. Le date dei cicli sono in UTC. Le date della copia sono quelle dei singoli dataset e possono restare invariate anche dopo una lettura riuscita.
- La soglia senza avvii è di 24 ore per Albo e PNRR, 36 per ANAC e 48 per i flussi giornalieri. Sono margini operativi per ritardi e finestre orarie. Un flusso nuovo beneficia dello stesso intervallo per il primo avvio. Un ciclo aperto da più di due ore richiede verifica.
- Un’esecuzione riuscita non garantisce il rilascio. Per l’Albo il monitor controlla anche se il passo di lettura è stato saltato. Un rinvio notturno attestato dal controllo orario non è una lettura: è neutro solo se l’ultima lettura effettiva è recente e non ci sono errori successivi. Per le delibere la data indica l’ultima aggiunta osservata. Per Open Data il riferimento locale riguarda solo la serie dei residenti ISTAT.
- Se le API di GitHub non rispondono per nessun flusso il monitor fallisce e preserva il registro. Se manca un singolo riscontro, la riga indica che non è verificabile. Il riepilogo del workflow elenca gli avvisi. Nessuna issue viene chiusa automaticamente.

Per ogni nuovo flusso programmato aggiungere la relativa voce in `feeds` e valutare quale metadato locale mostrare. Il monitor non può rilevare autonomamente la sospensione della propria pianificazione.
