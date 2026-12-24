# Regole dell’interfaccia

Dieci regole per non avere una pagina che sembra generata. Valgono per ogni schermata nuova o modificata del sito pubblico.

| # | Regola | Come si applica qui |
|---|---|---|
| 1 | **Niente barre colorate a sinistra** | Un avviso ha uno sfondo leggero, una voce scelta anche. Restano le linee che disegnano qualcosa: una fermata, una cronologia, la chiave di un grafico. |
| 2 | **Togli il testo in più** | Un soprattitolo che ripete il titolo si cancella. Vedi [`leggerezza.md`](leggerezza.md). |
| 3 | **Una finestra alla volta** | Una finestra non ne apre un’altra. Le scorciatoie da tastiera non fanno nulla finché una è aperta. |
| 4 | **Scrivi semplice** | Le parole di chi legge, non quelle del codice. |
| 5 | **Rileggi e togli ancora** | Finita la pagina, si riguarda dal telefono e si toglie almeno una cosa. Mai una cautela. |
| 6 | **Il badge è un’eccezione** | Se l’etichetta compare in ogni riga è testo: `outline` o `secondary`. La forma piena spetta a ciò che è nuovo, sbagliato o da verificare. |
| 7 | **La pagina non salta** | Ciò che arriva dopo ha già il suo posto, con la stessa altezza. |
| 8 | **Tutta la riga si apre** | `row-target` sulla riga, `row-open` sul collegamento principale. Fonte, PDF e dettagli restano comandi a parte. |
| 9 | **Guarda servizi veri** | Prima di disegnare una schermata, confrontala con due servizi reali che risolvono lo stesso problema e annota nella pull request che cosa ne hai preso. |
| 10 | **Una sola attesa** | `PageSkeleton`, `ListSkeleton` e `MapSkeleton` in `components/layout/LoadingSkeleton.tsx`. Niente rotelle a tutta pagina. |

Un avviso, una previsione o un link all’Albo ha una scadenza: vedi [`scadenze.md`](scadenze.md).

Le cautele di [`public-copy-safety.md`](public-copy-safety.md) vengono prima di queste regole.

Le regole 1, 6 e 10 sono controllate da `src/test/interfaccia.test.tsx`, la 3 da `src/test/command-palette-civic-search.test.tsx`, la 2 e la 4 da `scripts/check-leggerezza.mjs`.

Spunto: «How to unslop your UI, part 1», @gkurttech su X.
