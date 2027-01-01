# Scadenze dei contenuti

Ogni contenuto a tempo dichiara fino a quando vale, e la data segue ciò che il contenuto dice. Il giorno dopo sparisce da solo, senza un nuovo rilascio.

| Contenuto | Ultimo giorno | Poi |
|---|---|---|
| Domanda, bando, pagamento o consultazione | Il termine indicato, anche l’ora italiana se espressa | L’avviso sparisce |
| Divieto, lavori, orari speciali | L’ultimo giorno previsto | L’avviso sparisce |
| Link a un atto dell’Albo | La fine della pubblicazione, letta nella scheda | Resta il riferimento con «pubblicazione conclusa» |
| Nota su un atto che si legge solo all’Albo | La fine della pubblicazione | La nota sparisce |
| Previsione («a fine dicembre») | La data prevista | Sparisce la previsione, restano i fatti |
| Controllo datato («al 12 dicembre non risulta») | 30 giorni dal controllo | Si rifà o sparisce |
| Proposta «In arrivo» nelle Novità | 30 giorni dall’apertura | Si aggiorna o sparisce |
| Notizia mai confermata da una fonte ufficiale | 180 giorni dalla pubblicazione | Si conferma o sparisce |

Non scadono atti, importi, serie storiche, sedute e proposte: portano la loro data e restano in archivio.

## Come si scrive

- `isCurrent({ from, until })` in `src/lib/scadenze.ts`. L’ultimo giorno è compreso, con il calendario italiano. Con un orario esplicito usa anche `untilAt` in formato ISO con offset: il limite è puntuale e deve ricadere nel giorno italiano indicato.
- La data sta accanto al contenuto, con una riga che dice da dove viene. Se il Comune non stabilisce un termine, l’eventuale finestra editoriale non è una scadenza e non appare fra le date utili.
- Un nuovo atto dell’Albo si aggiunge a `ALBO_PUBLICATION_ENDS`. Il link passa da `SourceLink`.
- `src/test/scadenze.test.tsx` ferma un atto senza data di fine e una pagina che scrive un termine senza scadenza.
