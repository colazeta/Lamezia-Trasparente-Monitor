# Aggiornamenti senza account · PR #2600

La campanella apre /aggiornamenti. In Seguiti si possono modificare o togliere interessi. Per interrompere gli invii selezionare «Solo su ’a Lumera» per ogni voce o rimuoverle prima di cancellare i dati del browser.

## Perimetro

A ogni build pubblica Vite genera data/aggiornamenti.json. L’API legge solo l’asset pubblico di Pages. Contiene al massimo 500 atti e 500 contratti recenti, senza record classificati personali. Niente nomi o oggetti sulla schermata di blocco. Gli atti scaduti e gli eventi fuori dagli ultimi sette giorni italiani sono esclusi dalla timeline. L’ID combina scheda e giorno. Un cambio di giorno del processo contrattuale è una nuova osservazione. Luoghi e argomenti sono filtri lessicali sui titoli e non attestano una localizzazione certa.

## Operazioni

- GET /api/device-push fornisce topics, items e chiave VAPID pubblica. POST sullo stesso percorso registra subscription, token casuale e prefs. POST /test richiede il token e consente una prova al minuto. POST /remove cancella la registrazione. Richieste JSON da origini abilitate, senza cookie di login. Nessuna chiave nei log.
- Solo le scelte push vengono trasmesse. Il server conserva la sottoscrizione, hash del token, interessi e ID elaborati in lumera_private. Rimozione dopo 365 giorni dall’ultima modifica o errore 404/410 del provider. Conservare le chiavi VAPID nei backup riservati. La loro perdita comporta una nuova iscrizione.
- Il salvataggio prende come riferimento le voci già presenti, senza invii retroattivi. Invio ogni cinque minuti a processo attivo. Finestra riepilogo dalle 19 alle 19.59 Europe/Rome. Lock PostgreSQL tra istanze. L’accettazione del provider aggiorna gli ID elaborati. Il controllo orario GitHub al minuto 17 UTC verifica il feed pubblico e non richiede segreti. La sospensione del servizio o un ritardo del controllo possono ritardare la consegna.
- Dopo il deploy verificare le risposte di manifest, service worker, asset e API. Su Chrome Android e su iPhone da iOS 16.4 aperto dalla Home attivare un interesse e usare Seguiti → Invia una notifica di prova. Verificare arrivo a schermo bloccato, apertura, revoca e nuova iscrizione. Una risposta 202 certifica la presa in carico del provider, non la visualizzazione.
- Per rollback ripristinare il codice precedente, fermare il dispatcher e conservare lo schema protetto. Non esporre lo schema in esportazioni pubbliche.
