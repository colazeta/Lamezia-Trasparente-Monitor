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

## I pezzi comuni

Prima di scrivere un comando nuovo si usa uno di questi. Il disegno sta in `components/layout/controls.css`, la pagina decide solo dove metterlo.

| Serve a | Si usa | Note |
|---|---|---|
| Cercare in un elenco | `civic-search` sull’etichetta che contiene icona e campo | Uno solo in tutto il sito, alto `--control-height` |
| Cambiare vista degli stessi contenuti | `civic-views`, voci con `aria-pressed` o `aria-current` | Riga con la voce scelta sottolineata |
| Scegliere una misura o un modo fra pochi | `civic-switch`, bottoni con `aria-pressed` | Dentro una vista, mai al posto delle viste |
| Scegliere da un elenco lungo | `select` | La freccia arriva da sola |
| Aprire un dettaglio | `details` e `summary` | La freccia arriva da sola, mai il triangolo del browser o un + |

Le misure sono in `index.css`:

- **Corpi**: `--type-12`, 13, 14, 15, 16, 17, 18, 20, 22, 24, 28, 32. Per i titoli restano `--title-section` e `--title-block`.
- **Raggi**: `--radius` per comandi e campi, `--corner-panel` e `--corner-sheet` per i riquadri, `--corner-mark` per i segni piccoli.
- **Bordo dei campi**: `--input`, uguale per campi, tendine e filtri.
- **Movimento**: `--motion-quick` per un segno che cambia, `--motion-panel` per un pannello, con `--motion-ease`.
- **Grassetto**: uno, 700. `strong` dentro un testo già marcato non diventa più nero.
- **Griglia**: la testata sta sulla larghezza di `civic-wrap`. Se la lettura ha una misura più corta, si stringe il contenuto e non la pagina.
- **Numeri**: `useGrouping: "always"` in `Intl.NumberFormat`, così 1.203 si legge come 12.030.

Una pagina con un’opera propria e un prototipo approvato tengono il loro disegno: l’elenco è in [`design/stato-frontend.md`](design/stato-frontend.md).

Un avviso, una previsione o un link all’Albo ha una scadenza: vedi [`scadenze.md`](scadenze.md).

Le cautele di [`public-copy-safety.md`](public-copy-safety.md) vengono prima di queste regole.

I corpi, i raggi e il campo di ricerca comuni, con le regole 1, 6 e 10, sono controllati da `src/test/interfaccia.test.tsx`, la 3 da `src/test/command-palette-civic-search.test.tsx`, la 2 e la 4 da `scripts/check-leggerezza.mjs`.

Spunto: «How to unslop your UI, part 1», @gkurttech su X.
