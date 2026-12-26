# Novità

La pagina `/novita` tiene il conto delle funzioni principali del sito: che cosa è uscito e che cosa è in arrivo. Ha preso il posto della Roadmap. `/roadmap` porta lì. Le schede della vecchia Roadmap restano consultabili da `/novita?vista=sezioni`, anche con i precedenti filtri `?stato=`.

## Aggiungere una novità

Una riga in `artifacts/lamezia-trasparente/src/data/novita.ts`, nella stessa pull request che porta la novità.

- In cima a `RELEASES`, con la data dell’unione a `main` e il numero della pull request.
- Se era già in `UPCOMING`, la riga si sposta: non resta in due elenchi.
- `text` dice che cosa cambia per chi legge, in venti parole al massimo.

| `kind` | Quando |
|---|---|
| `section` | Una pagina o una sezione che prima non c’era |
| `addition` | Contenuti o funzioni in più in una sezione che c’era |
| `revision` | La stessa sezione, ripensata |
| `start` | Solo la prima versione |

Restano fuori correzioni, aggiornamenti dei dati, test e lavori interni.

## In arrivo

`UPCOMING` contiene le proposte aperte, non promesse: niente date di uscita. Una proposta sparisce da sola dopo 30 giorni, come un controllo datato (vedi [`scadenze.md`](scadenze.md)). Se è ancora viva, si aggiorna `on`.

## Controllo

```bash
node scripts/check-novita.mjs
```

Confronta la pagina con la cronologia di `main`. Elenca le proposte già unite ma ancora in arrivo e le pull request unite dopo l’ultima novità. Segnala e non blocca.

## Come si legge il grafo

- La linea scura è il sito. Un ramo del menu ha il suo colore e si stacca quando esce qualcosa.
- Il cerchio con il segno del ramo è una sezione nuova, il punto un’aggiunta o una revisione.
- Una linea tratteggiata è una proposta. Parte dal giorno in cui è stata aperta: più è lunga, più aspetta.

La disposizione è in `src/lib/newsLanes.ts`, il disegno in `src/components/novita/NewsGraph.tsx`. Per i lettori di schermo c’è l’elenco, che dice le stesse cose.
