# Il testo di una seduta, dal file audio alla pagina

**Edizione 2 · 29 dicembre 2026.** Il titolare ha deciso fonte, nomi, rilettura
e durata: la tabella è in [governance.md](governance.md). Qui c'è come si fa.
Nessun testo reale è stato ancora prodotto o pubblicato.

## Che cosa vede chi legge

Dentro il punto all'ordine del giorno, «Parola per parola»: chi parla e che cosa dice, senza cambiare pagina ([interventi](interventi.md)). Tutta la seduta sta accanto al video:

- il testo diviso per punto all'ordine del giorno
- accanto al punto, il voto nominale scritto nella delibera, emendamenti compresi
- chi parla, con il collegamento al suo profilo
- «Ascolta», che sposta il video. I minuti non si leggono nella pagina
- ricerca per parola e per voce
- «Correggi» su ogni passaggio: apre una lettera già pronta con seduta, minuto e frase
- quanti passaggi sono stati riletti

I voti ci sono già, anche senza testo: `data/public/consiglio/voti.json`, letto
dalle delibere archiviate con `scripts/civic/councilVotes.mjs`.

## I cinque passi

Dalla radice del progetto, su un computer con ffmpeg e i requisiti di
[`tools/whisperx`](../../tools/whisperx/README.md). `SEDUTA` è l'identificativo
nell'indirizzo della scheda. Tutto resta sul computer fino al passo 5.

1. **Trascrivere.** Prima quindici minuti di prova, poi il file intero.

       python tools/whisperx/session_draft.py SEDUTA registrazione.mp4 --reviewed-source
       python tools/whisperx/session_draft.py SEDUTA registrazione.mp4 --reviewed-source --full --model large-v3

2. **Prendere la scheda.** Ordine del giorno, Consiglio e video, già pubblici.

       cd scripts && node --import tsx civic/sessionCard.mjs SEDUTA > /percorso/privato/scheda.json

3. **Comporre.** Un `--parte` per ogni giorno della seduta.

       python -m scripts.archivio_sedute.session_text prepara scheda.json fuori --parte 2026-12-28=audio.whisperx.json

   Nella cartella `fuori` nascono `testo.json` e `da-rileggere.json`. Il primo
   si guarda com'è aggiungendo `?anteprima` all'indirizzo della scheda: solo lì
   compare il lettore che apre un file. Nessuna pagina lo collega.

4. **Firmare**, dopo aver letto. Sulla postazione che custodisce la chiave.

       python -m scripts.archivio_sedute.session_text firma testo.json --chiave editor.ltkey

5. **Pubblicare o ritirare.** Sulla postazione di distribuzione.

       node scripts/publish-session-edition.mjs testo.ltrelease --publish
       node scripts/publish-session-edition.mjs --withdraw SEDUTA

## Come si riconosce chi parla

Il programma non ascolta le voci. Dà un nome solo se la presidenza dà la parola
a una persona e poi ringrazia la stessa. Se in mezzo qualcuno ringrazia un
collega, il nome cade: può voler dire che la parola è cambiata. Muraca, Raso,
Caruso, Mastroianni e Vescio sono cognomi doppi: serve anche il nome. Negli
altri casi la pagina scrive «Voce da riconoscere».

Il punto cambia quando la presidenza lo dice («passiamo al punto numero tre») o
cita la proposta. Se non basta, scrivere il minuto a mano nella scheda, in
millisecondi: `"from": 754000`.

## Rilettura e correzioni

Un passaggio si ferma da solo se parla di salute, minori, reati, accuse, dati
privati, o se nomina qualcuno che non siede in Consiglio o in Giunta. La pagina
mostra «Passaggio in attesa di rilettura», senza dire altro.

Chi rilegge scrive le decisioni in un file, usando gli `id` di
`da-rileggere.json`, e ripete il passo 3 con `--rilettura rilettura.json`:

    [{"id": "a1b2c3d4e5f6", "ok": true, "text": "Frase corretta.", "who": "nome-cognome"},
     {"id": "0f9e8d7c6b5a", "ok": true, "reason": "G06-1"}]

- `text` corregge le parole, `who` la voce (`"presidenza"` o `null` se non si sa).
- `reason` serve per far uscire un passaggio fermato: il codice della scheda G07.
- Le parti riservate, gli indirizzi, i telefoni e i codici fiscali non escono mai.

Le segnalazioni dei cittadini arrivano alla casella dell'archivio e si applicano
allo stesso modo. Se la bozza cambia, le riletture rimaste senza passaggio
fermano il programma invece di perdersi.

## Quando escono le delibere

Il voto compare accanto al punto quando la delibera è archiviata all'Albo:

    cd scripts && node --import tsx civic/councilVotes.mjs

poi una riga con il titolo breve in `src/data/sessionVotes.ts` e, se l'avviso
riporta la proposta, il suo numero. Nella scheda del passo 2 il punto prende
così il campo `act`. Il programma si ferma se nomi, totali e presenti non
coincidono.

## Che cosa manca

- **La registrazione.** Serve il file, acquisito lecitamente. YouTube blocca lo scaricamento automatico e il progetto non lo aggira. Le riprese sono di City One: chiedere il consenso o la copia del Comune ([ricerca](comune.md)).
- **La prova di qualità** di WhisperX su audio di Lamezia, mai fatta (#874).
- **Le verifiche di legge** elencate in [governance.md](governance.md).
- **Chiave e spazio KV** sul servizio pubblico ([distribuzione](distribuzione.md)).

## Limiti

- I nomi di privati scritti in minuscolo o con il solo cognome possono sfuggire al controllo. Leggere prima di firmare.
- Il testo non entra nella ricerca del sito, nei motori e nell'assistente. È una scelta di prudenza, da confermare.
- Un ritiro di solito si vede entro un minuto, il tempo con cui Cloudflare aggiorna le sue copie. Può servirne di più.

## Regole per «In breve»

- Al massimo cinque punti di venti parole. Fatti, non giudizi.
- Solo fonti già revisionate nella stessa scheda. Una prova automatica lo controlla.
- Nessun nome, nessun virgolettato. I voti vengono dalle delibere.
- La pagina dice che il riassunto viene dai giornali e non dal verbale.
