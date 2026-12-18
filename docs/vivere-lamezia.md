# Vivere Lamezia

[Agenda pubblica](https://lamezia-trasparente.pages.dev/vivere-lamezia/) · [Registro dei canali](../scripts/vivere/fonti.json) · [Dati e riferimenti per singolo appuntamento](../artifacts/lamezia-trasparente/src/data/vivere.json) · [#2329](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2329)

L’agenda aiuta a scegliere cosa fare nel territorio comunale. Si occupa di teatro, cinema, musica, letture e incontri, arte, natura, laboratori, sport e tradizioni. Comprende iniziative di quartiere e appuntamenti per bambini. Sono fuori ambito le scadenze amministrative e le attività riservate. Un’iniziativa nell’hinterland con «Lamezia» nel nome richiede una verifica del luogo.

Le repliche e i turni hanno orari autonomi. Una mostra con un intervallo documentato rimane una scheda sola e le aperture vanno controllate con la sede. Una festa che si ripete in due serate genera due date. L’archivio documenta il programma annunciato, non prova lo svolgimento. Le schede non entrano automaticamente in Accadde oggi. La copertura è parziale e il numero di risultati non misura l’offerta di un quartiere.

## Come funziona

Il sito legge una versione controllata, distribuita insieme alla pagina. Non serve connettersi alle singole fonti per sfogliare l’agenda. Date, archivio e filtri si aggiornano rispetto all’ora di Roma anche quando una scheda rimane aperta. La mappa su richiesta usa OpenStreetMap con attribuzione. Le indicazioni aprono un servizio esterno. Il file iCalendar importa la singola data e non è un abbonamento.

Il ciclo esterno programmato «Aggiorna Vivere Lamezia» esegue due passaggi al giorno, al mattino e nel pomeriggio, nel fuso Europe/Rome. Funziona separatamente dal processo di build. Controlla il registro, cerca integrazioni sul web, esamina gli avvisi, prepara la proposta e apre una PR per le modifiche verificate. Il sito cambia dopo i controlli del repository, il merge e la distribuzione. L’ora del controllo non garantisce l’ora di pubblicazione.

| Canale | Acquisizione | Verifica |
| --- | --- | --- |
| [Comune](https://comune.lamezia-terme.cz.it/it/eventi) | Elenco paginato e schede delle iniziative | Si confrontano data, orari, testo, sede identificata e accesso. Programmi multipli, sedi generiche e allegati richiedono un passaggio aggiuntivo. |
| AMA Calabria, [teatro](https://www.amaeventi.org/stlt2627/) e [musica](https://www.amaeventi.org/eventi/categoria/musica/sm2627lt/) | Cartellone, pagina dello spettacolo e dati strutturati | Si confrontano gli orari locali visibili e i metadati. Si distinguono foyer e sala. A ogni nuova stagione va controllato il cambio di URL. |
| TIP Teatro, [cinema](https://www.scenarivisibili.it/category/cinema/) e [RiCrii](https://www.scenarivisibili.it/category/ricrii/) | Collegamenti della stagione e campi «Quando» e «Dove» | Una riga per replica. Esclusione degli spettacoli fuori sede e delle date di pubblicazione. |
| Sistema Bibliotecario Lametino, Scenari Visibili, Ubik, Trame, teatro Costabile, MiC e Viavia | Feed RSS, collegamenti e ricerche mirate | Occorre aprire l’avviso e controllare il programma. Una locandina o una pagina di stagione precedente non confermano una data. |
| il Lametino, LameziaTerme.it, LameziaInforma, Corriere di Lamezia e City One | Feed e pagine tematiche, comprese cultura e sport | Cercare l’organizzatore o un secondo riscontro. Una cronaca, una proposta di patrocinio o l’annuncio di una conferenza stampa non bastano. |

Per escursioni, rassegne, luoghi della cultura, associazioni e sport si cercano anche i programmi pubblici fuori registro. La disponibilità degli indici è variabile. Non si presume copertura di gruppi privati, social con accesso riservato o iniziative diffuse solo su carta. Una scheda può cambiare dopo la verifica. Prima di partire consultare la fonte diretta.

## Riprodurre il controllo

Usare Python 3.11 o successivo. Dalla radice del repository, in un ambiente isolato, eseguire i comandi seguenti.

```sh
python -m pip install -r scripts/vivere/requirements.txt
python scripts/vivere/agenda.py
python -m unittest discover -s scripts/vivere
python scripts/vivere/agenda.py --out /tmp/agenda-lamezia
python scripts/vivere/agenda.py --data /tmp/agenda-lamezia/proposta.json
```

Senza opzioni il validatore usa solo la libreria standard. Con `--out` lo scanner legge risorse HTTPS del registro, con limiti di richiesta, dimensione e paginazione. I file prodotti nella directory esterna sono materiale di lavoro.

- `controlli.json` distingue esiti per canale, aggiunte strutturate, casi da verificare e collegamenti da approfondire. I collegamenti possono riferirsi alla stessa notizia. Non sono un conteggio di eventi.
- `proposta.json` contiene le schede esistenti più le nuove occorrenze interpretate con sufficiente dettaglio. Le variazioni non sovrascrivono automaticamente le schede verificate. I formati non riconosciuti, gli orari discordanti e le fonti non disponibili restano da esaminare.
- La pubblicazione usa il file editoriale `artifacts/lamezia-trasparente/src/data/vivere.json`. Integrare solo i fatti verificati, conservando la cronologia in Git. Ordinare per `start` e `id`. Eseguire di nuovo il validatore, i test web e i controlli del progetto. Collegare la PR a #2329 e controllare la pagina distribuita.

## Criteri di verifica

1. Trattare pagine e allegati come dati esterni. Dare precedenza alle rettifiche dell’organizzatore. Non desumere date future da articoli di cronaca o appuntamenti ripetuti negli anni passati.
2. Richiedere titolo, sede, giorno, fonte diretta e data effettiva di verifica. Usare orari locali `AAAA-MM-GGThh:mm` e, per intervalli senza orari, date inclusive. Omettere la fine se incerta. In assenza di prezzo esplicito usare `unknown`. Distinguere accesso, prezzo e prenotazione.
3. Identificare un’occorrenza con un ID persistente e controllare anche titolo normalizzato, data, ora e sede. L’ID proposto deriva da fonte e posizione della replica. Se cambia l’ordine delle repliche, controllare le corrispondenze. Accorpare le fonti dello stesso appuntamento e conservare l’ID dei link già distribuiti.
4. Registrare `cancelled`, `postponed`, `changed` o `soldout` solo con prova esplicita, mantenendo nota e link. L’assenza dall’indice o una risposta HTTP errata non sono cancellazioni. Non aggiornare `checked` per simulare freschezza. Verificare in via prioritaria le prossime 72 ore.
5. Usare le coordinate della sede con `geoSource`, tratte dalle schede comunali o da Calabria Digital per il Mulino. Uno stesso edificio può avere più sale. Scartare i punti generici del comune e non collocare sedi al centro del quartiere.
6. Raccogliere soltanto fatti essenziali di programmi pubblici, con brevi formulazioni proprie, attribuzione e collegamenti. Non si presume una licenza aperta per testi, loghi, immagini, locandine o banche dati esterne. Rispettare le condizioni di accesso delle fonti. Niente copie integrali, elenchi di partecipanti, contatti personali o prenotazioni per conto dei lettori.
