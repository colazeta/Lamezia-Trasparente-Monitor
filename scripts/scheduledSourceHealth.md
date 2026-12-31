# Registro dei controlli programmati

Il [registro #2289](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2289) raccoglie i diciotto flussi pianificati controllati su main. Il workflow Source health monitor lo verifica ogni tre ore anche senza URL o file di audit. I controlli dell’endpoint e del file, se configurati, restano indipendenti.

La verifica usa i metadati pubblici di GitHub Actions e le copie locali del repository. Non richiede chiavi aggiuntive e non copia log o documenti. Il token del workflow serve per leggere e aggiornare la sola sezione delimitata del registro. Lasciare intatti i due marcatori. Annotare diagnosi e interventi nei commenti.

Per riprodurre il controllo senza scritture, dalla radice eseguire `pnpm --dir scripts run check-source-health --scheduled-report`.

## Interpretazione

- Un errore resta visibile durante il tentativo successivo. Aprire il collegamento al ciclo per verificare la causa. Il passo che ha segnalato un errore può essere successivo al problema originario.
- Il monitor considera dieci esecuzioni pianificate per flusso. Esclude prove, avvii manuali e verifiche delle PR. Le date dei cicli sono in UTC. Le date della copia sono quelle dei singoli dataset e possono restare invariate anche dopo una lettura riuscita.
- La soglia senza avvii è di 24 ore per Albo e PNRR, 36 per ANAC e 48 per i flussi giornalieri. Sono margini operativi per ritardi e finestre orarie. Un flusso nuovo beneficia dello stesso intervallo per il primo avvio. Un ciclo aperto da più di due ore richiede verifica.
- Un’esecuzione riuscita non garantisce il rilascio. Per Coordinamento civico attesta soltanto il ciclo del coordinator: la data locale deriva da `scripts/operations/civic-cycles.json`, mentre acquisizione, PR draft e pubblicazione restano stati separati. Per l’Albo il monitor controlla anche se il passo di lettura è stato saltato. Un rinvio notturno attestato dal controllo orario non è una lettura: è neutro solo se l’ultima lettura effettiva è recente e non ci sono errori successivi. Per le delibere la data indica l’ultima aggiunta osservata. Per Open Data il riferimento locale riguarda solo la serie dei residenti ISTAT.
- Se le API di GitHub non rispondono per nessun flusso il monitor fallisce e preserva il registro. Se manca un singolo riscontro, la riga indica che non è verificabile. Il riepilogo del workflow elenca gli avvisi. Nessuna issue viene chiusa automaticamente.

Gli orari dei flussi aggiunti includono margini per code e calendari di pubblicazione. Le soglie sono 2 ore per Coordinamento civico, 12 ore per Cronache e Ambiente, 24 per il registro Albo, 36 per le determine, 48 per i carburanti, 96 per l’agenda, nove giorni per Atlante e immagini, 35 giorni per l’aeroporto. Almeno due errori nelle dieci esecuzioni osservate restano visibili anche dopo un successo. La copia PNRR genera un avviso autonomo se la copertura OpenCUP è parziale o incoerente.

La sezione collegata a #2413 e #2590 conta le PR aperte con paginazione. Distingue bozze, conflitti, valutazioni Git ancora incerte e proposte fuori bozza senza attività da almeno 72 ore. Queste categorie possono sovrapporsi. Confronta la revisione completa di main con il marcatore di produzione, rifiutando reindirizzamenti o identità diverse. La data di build non attesta la pubblicazione di ciascun dataset. Le verifiche usano letture separate, senza trasmettere il token a Pages. Una divergenza durante il deploy va ricontrollata a pubblicazione conclusa. Rimuovere questi cambiamenti insieme in caso di regressione.

Per ogni nuovo flusso programmato aggiungere la relativa voce in `feeds` e valutare quale metadato locale mostrare. Il monitor non può rilevare autonomamente la sospensione della propria pianificazione.

## Provenienza delle date

Sotto gli avvii dei flussi, il registro mostra le date attestabili per 14 copie. La modifica di una risorsa comunale proviene da `resource_last_modified`. La generazione di un file e l’ultimo giorno misurato restano separati dalla data di acquisizione. Per OpenCUP si considera la più recente acquisizione effettiva di una scheda, anche se la verifica della copia è successiva. Una rilettura senza modifica può essere documentata nei log senza cambiare questi metadati.

Si cerca un deploy concluso con successo per lo SHA restituito da Pages. L’ora indicata è quella di completamento della verifica del rilascio, non la prima pubblicazione del contenuto. Solo per i file identici tra revisione online e checkout è riportata questa conferma. Se il confronto è incompleto, divergente o non disponibile, la conferma rimane assente. Le altre sezioni del monitor restano disponibili. Il controllo delle pagine resta distinto dalla presenza dei file nel commit.

## Ripresa indipendente e passaggio di consegne · #2590

Per ricostruire il quadro anche quando le letture anonime di Actions non riescono, usare un checkout aggiornato, Node 24, dipendenze del workspace installate e GitHub CLI autenticata in lettura su repository, issue, PR e Actions. Dalla radice eseguire in locale

```sh
(cd scripts && node --import tsx continuity.test.mjs)
(cd scripts && node --import tsx continuity.mjs)
node scripts/check-public-parity.mjs
```

Il secondo comando produce Markdown tecnico su stdout. Conservare il risultato fuori dal repository. Può contenere percorsi e numeri di PR. Non pubblicarlo in blocco. La CLI interroga solo GitHub.com per questo repository. Il controllo della ricevuta Pages usa separatamente il dominio verificato, senza credenziali GitHub. Non usare il token del workflow delle issue. Nessun aggiornamento di #2289, riavvio di acquisizioni o secondo scheduler. Il controllo non gira in GitHub Actions.

- Leggere separatamente esiti per evento nelle ultime 30 esecuzioni del routing. Un push riuscito non prova l'avvio su PR. Per verificare l'automerge seguire [la policy](../docs/automation/trusted-auto-merge.md) e i check obbligatori sulla testa corrente. Non inferire l'integrabilità dalla sola assenza di conflitti.
- L'inventario pagina le PR aperte e mostra i primi 15 percorsi per numero di rami sovrapposti, bozze incluse. Oltre 100 file integra l'elenco via REST se le revisioni coincidono. Segnala risultati parziali anche oltre il limite di 3.000 file. Le rinomine contano sul percorso nuovo. Le sovrapposizioni indicano dove coordinarsi, non dimostrano un conflitto. Confrontare anche import, generatori e destinazioni comuni.
- Per le fonti riutilizza le soglie, le pause e le date del registro. Il campione di dieci cicli è distinto dalla finestra di [schedule-health](../docs/automation/schedule-health.md). I dati sono del checkout locale. Una lettura indisponibile non dimostra l'assenza di aggiornamenti. Il comando esce con errore se una sezione non è verificabile o mancano metadati di un flusso. Gli avvisi operativi e gli elenchi parziali sono informativi. Leggere il rapporto anche con codice zero.
- Il controllo locale osserva anche le ultime dieci esecuzioni programmate di `source-health.yml` su main. Distingue ultimo avvio e ultimo successo. Dopo tre ore senza avvii invita a verificare la coda, perché GitHub può ritardare un ciclo.
- Per ciascuna fonte confronta gli identificativi della colonna «Ultimo avvio» del rapporto locale e del riquadro automatico di [#2289](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2289). I commenti manuali e la data di modifica della issue non attestano un nuovo ciclo. Gli avvii diversi possono dipendere anche da una lettura intervenuta fra i due controlli. Verificare le esecuzioni prima di intervenire. Il denominatore include solo le righe con un riferimento valido da entrambi i lati. Righe mancanti, duplicate o senza riferimento sono elencate a parte. Se mancano delimitatori univoci o tutti i confronti, la sezione risulta non verificabile.
- La ricevuta confronta main con la produzione nel momento osservato. Per la verifica dei contenuti applicare anche [il confronto Git](../docs/deploy/cloudflare-pages.md) e ripetere il percorso utente. Le letture non sono atomiche. Ricontrollare prima del merge.

### Procedura per la prossima sessione

Mantenere ’a Lumera gratuita, accessibile e documentale. Conservare fonti, date, grado di verifica e ultima versione valida. Non trasformare lacune in zeri o segnali in accuse. Il [catalogo architetturale](../docs/architecture/README.md) collega modelli, database e decisioni. Per la pubblicazione usare il runbook Cloudflare, per l'interfaccia [le convenzioni condivise](../docs/interfaccia.md). Non sostituire i registri settoriali con un file di stato comune.

1. Partire da AGENTS.md e dal checkpoint #2590. Verificare anche #2413 e [i confini di competenza](../docs/automation/schedule-health.md). Confrontare branch, run attive, PR e modifiche recenti. L'assenza di PR non libera un'attività esterna.
2. Dare precedenza a perdita di dati, pubblicazione errata o interrotta e conflitti tra processi. Poi riprendere controlli falliti, qualità delle fonti, integrazione semantica e accessibilità. Per studi e proposte, confrontare ID e versioni prima della deduplicazione. Isolare i contributi e validarli uno alla volta sul nuovo main.
3. Per ogni passaggio registrare nella PR modulo, responsabile, ora UTC, obiettivo, branch, base e testa, percorsi, test, blocchi, risultato e prossima azione. Non rilevare uno scheduler attivo. Riprodurre prima il risultato in lettura, poi verificare il recupero su copia isolata.
4. Verificare i controlli richiesti, il commit integrato, la CI su main e la versione servita. Riportare una sola variazione sostanziale nel tracker con i collegamenti alle prove. Per regressioni usare una PR di ripristino verificata e preservare le copie valide.
