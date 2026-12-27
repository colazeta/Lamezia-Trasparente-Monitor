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

## Da Esplora al rilascio

Novità è accanto a Preferiti. La ricerca riconosce anche «timeline» e «aggiornamenti».
Ogni build di produzione rigenera novita-build.json prima di Vite. Nessuna chiamata a GitHub nel browser.
La copia vuota nel repository permette di costruire il sito offline.

- Prevista indica una issue aperta. In lavorazione indica una PR aperta verso main.
- Le PR interne dei manutentori con una nuova riga completa in RELEASES compaiono già in lavorazione, senza etichette. Si legge il diff dei primi 100 file per le 20 PR interne non censite più recentemente aggiornate fra le prime 100. Senza diff completo resta la riga editoriale al rilascio. Il codice dei rami non viene eseguito.
- Per le altre iniziative applicare l’etichetta `novita` a issue o PR di proprietari, membri o collaboratori, con titolo pubblico di massimo 20 parole e 120 caratteri. Chiudere la proposta quando le subentra una PR o spostare l’etichetta. Mantenere l’etichetta sulle PR integrate.
- Le iniziative precedenti sono selezionate in tracked. Per Piazza Mazzini vale solo il punto 5 ancora da fare di #2606.
- Il giorno mostrato per le proposte è quello dell’ultimo aggiornamento GitHub in Italia. Scadono dopo 30 giorni. Le PR chiuse senza merge spariscono.
- Una PR integrata compare tra le pubblicate se il commit è incluso nella revisione distribuita. Le righe redazionali in RELEASES hanno priorità e conservano i testi e i percorsi stabili.
- Fonte pubblica GitHub REST, sola lettura di contenuti, issue e PR. Nessun autore, commento o corpo della proposta nel sito. Con API indisponibile o oltre 25 secondi resta la cronologia redazionale. Il prossimo deploy riprova. Nessun aggiornamento diretto di main.

Verifica con `node --test scripts/build-novita.test.mjs` e con i test della pagina.

### Integrazione Git nativa di Cloudflare

Se Wrangler è disattivato, Pages ricostruisce il sito dal repository. In produzione, prima di Vite, il comando con `--pages` usa CF_PAGES_COMMIT_SHA e le API pubbliche senza token. Per contenere le richieste anonime esamina fino a cinque diff recenti oltre alle iniziative censite e alle etichette. In anteprima, in locale e in Actions questo passaggio non modifica i dati. Restano validi il limite di tempo e la copia editoriale in caso di indisponibilità o limite di richieste.
