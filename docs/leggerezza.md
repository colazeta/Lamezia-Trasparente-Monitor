# Regola di leggerezza

Una didascalia serve solo se cambia ciò che il lettore capisce o fa. Altrimenti si toglie.

## La regola

1. **Prova del togli.** Copri il testo. Se il dato si legge bene lo stesso, il testo non serve.
2. **Una riga.** Sotto un titolo o un grafico, al massimo 20 parole visibili.
3. **Un solo limite.** Resta visibile quello che cambia la lettura del numero. Gli altri vanno in «Fonti e metodo», chiuso.
4. **Niente cucina.** Il lettore non deve sapere come funziona il sito: niente payload, endpoint, pipeline, JSON, batch, locator, record, corpus, null, «materializzato», «versionato».
5. **Una volta per pagina.** La stessa cautela non si ripete in ogni riquadro.
6. **Il vuoto non si annuncia.** Se un dato manca, la riga non c'è: niente «Data da verificare», «Non acquisito», «Nessun documento disponibile».

Il vuoto si scrive solo in quattro casi:

- qualcuno ha cercato o filtrato e aspetta una risposta;
- un servizio è fermo e la pagina resta incompleta;
- manca un importo, un operatore o un esito: lì il vuoto è l'informazione;
- senza una parola sembrerebbe uno zero o un'accusa.

## Che cosa non si tocca

Accorciare non vuol dire togliere una cautela. Restano sempre visibili, vicino al dato:

- stato, fonte e data quando si conoscono, anche in una riga sola: «Parziale · ISTAT · 21 dic 2026»;
- la frase che impedisce di leggere un segnale come un'accusa;
- la differenza tra valore del lotto, importo aggiudicato e spesa pagata;
- scadenze, requisiti e istruzioni di servizio, con tutte le condizioni.

I sei campi di [`public-copy-safety.md`](public-copy-safety.md) restano obbligatori: questa regola dice come scriverli, non se scriverli.

Le pagine di lettura (note legali, metodologia, chi siamo, manuale) non hanno il limite delle 20 parole. La regola 4 vale anche lì.

## Prima e dopo

| Prima | Dopo |
|---|---|
| I campi non acquisiti restano null e non vengono interpretati come zero. | I campi mancanti restano vuoti: non valgono zero. |
| Il servizio dati PNRR non risponde con un payload verificabile. Schede, importi e indicatori restano nascosti finché la fonte non viene collegata; questo stato non significa che non esistano progetti. | Il servizio dati PNRR non risponde: schede e importi sono nascosti. Non significa che non esistano progetti. |
| Data da verificare · Stato della seduta non verificato. Solo fonti editoriali. Convocazione ufficiale non acquisita. | Solo fonti editoriali |
| Se ISTAT rivede un'annualità, la nuova release non cancella quella acquisita in precedenza. | Se ISTAT corregge un anno, conserviamo anche il valore precedente. |

## Controllo

```bash
node scripts/check-leggerezza.mjs
```

Elenca i testi visibili oltre le 20 parole e quelli con parole di cucina, pagina per pagina. Segnala e non blocca. Con `--severo` esce con errore; con `--file <parte del percorso>` guarda solo quei file.
