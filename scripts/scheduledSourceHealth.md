# Registro dei controlli programmati

Il [registro #2289](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2289) raccoglie i diciassette flussi pianificati controllati su main. Il workflow Source health monitor lo verifica ogni tre ore anche senza URL o file di audit. I controlli dell’endpoint e del file, se configurati, restano indipendenti.

La verifica usa i metadati pubblici di GitHub Actions e le copie locali del repository. Non richiede chiavi aggiuntive e non copia log o documenti. Il token del workflow serve per leggere e aggiornare la sola sezione delimitata del registro. Lasciare intatti i due marcatori. Annotare diagnosi e interventi nei commenti.

Per riprodurre il controllo senza scritture, dalla radice eseguire `pnpm --dir scripts run check-source-health --scheduled-report`.

## Interpretazione

- Un errore resta visibile durante il tentativo successivo. Aprire il collegamento al ciclo per verificare la causa. Il passo che ha segnalato un errore può essere successivo al problema originario.
- Il monitor considera dieci esecuzioni pianificate per flusso. Esclude prove, avvii manuali e verifiche delle PR. Le date dei cicli sono in UTC. Le date della copia sono quelle dei singoli dataset e possono restare invariate anche dopo una lettura riuscita.
- La soglia senza avvii è di 24 ore per Albo e PNRR, 36 per ANAC e 48 per i flussi giornalieri. Sono margini operativi per ritardi e finestre orarie. Un flusso nuovo beneficia dello stesso intervallo per il primo avvio. Un ciclo aperto da più di due ore richiede verifica.
- Un’esecuzione riuscita non garantisce il rilascio. Per l’Albo il monitor controlla anche se il passo di lettura è stato saltato. Un rinvio notturno attestato dal controllo orario non è una lettura: è neutro solo se l’ultima lettura effettiva è recente e non ci sono errori successivi. Per le delibere la data indica l’ultima aggiunta osservata. Per Open Data il riferimento locale riguarda solo la serie dei residenti ISTAT.
- Se le API di GitHub non rispondono per nessun flusso il monitor fallisce e preserva il registro. Se manca un singolo riscontro, la riga indica che non è verificabile. Il riepilogo del workflow elenca gli avvisi. Nessuna issue viene chiusa automaticamente.

Gli orari dei flussi aggiunti includono margini per code e calendari di pubblicazione. Le soglie sono 12 ore per Cronache e Ambiente, 24 per il registro Albo, 36 per le determine, 48 per i carburanti, 96 per l’agenda, nove giorni per Atlante e immagini, 35 giorni per l’aeroporto. Almeno due errori nelle dieci esecuzioni osservate restano visibili anche dopo un successo. La copia PNRR genera un avviso autonomo se la copertura OpenCUP è parziale o incoerente.

La sezione collegata a #2413 e #2590 conta le PR aperte con paginazione. Distingue bozze, conflitti, valutazioni Git ancora incerte e proposte fuori bozza senza attività da almeno 72 ore. Queste categorie possono sovrapporsi. Confronta la revisione completa di main con il marcatore di produzione, rifiutando reindirizzamenti o identità diverse. La data di build non attesta la pubblicazione di ciascun dataset. Le verifiche usano letture separate, senza trasmettere il token a Pages. Una divergenza durante il deploy va ricontrollata a pubblicazione conclusa. Rimuovere questi cambiamenti insieme in caso di regressione.

Per ogni nuovo flusso programmato aggiungere la relativa voce in `feeds` e valutare quale metadato locale mostrare. Il monitor non può rilevare autonomamente la sospensione della propria pianificazione.

## Provenienza delle date

Sotto gli avvii dei flussi, il registro mostra le date attestabili per 14 copie. La modifica di una risorsa comunale proviene da `resource_last_modified`. La generazione di un file e l’ultimo giorno misurato restano separati dalla data di acquisizione. Per OpenCUP si considera la più recente acquisizione effettiva di una scheda, anche se la verifica della copia è successiva. Una rilettura senza modifica può essere documentata nei log senza cambiare questi metadati.

Si cerca un deploy concluso con successo per lo SHA restituito da Pages. L’ora indicata è quella di completamento della verifica del rilascio, non la prima pubblicazione del contenuto. Solo per i file identici tra revisione online e checkout è riportata questa conferma. Se il confronto è incompleto, divergente o non disponibile, la conferma rimane assente. Le altre sezioni del monitor restano disponibili. Il controllo delle pagine resta distinto dalla presenza dei file nel commit.
