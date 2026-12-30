# Sapori del Lametino

La pagina `/sapori/` raccoglie dieci ricette con le dosi, i cinque piatti votati nel 2017 per il menù tipico, che cosa si mangiava nelle occasioni dell’anno e del lavoro, e sei prodotti. La raccolta è parziale. Le regole comuni sono in [`memorie.md`](memorie.md).

## Ricette

I dati sono in `src/data/sapori.ts`. Ogni ricetta ha un indirizzo permanente, `?ricetta=ID`.

- Le dosi sono quelle della fonte. I passaggi sono riscritti da noi. Se la fonte tace su una temperatura o un tempo, la nota lo dice e non si inventa.
- `story` racconta quando si fa e chi la fa, senza superlativi.
- Se un ingrediente richiede cautela, come le mandorle amare, l’avvertenza sta nella ricetta.
- Una ricetta di famiglia si pubblica con il consenso di chi la racconta.

Il collegamento preciso alla fonte è in fondo a ogni ricetta. Il menù votato viene dal [Lametino, 3 aprile 2017](https://www.lametino.it/ultimora/menu-tipico-lametino-decretati-i-piatti-della-tradizione.html).

## Prodotti e occasioni

- **Olio Lametia DOP**: valori dal disciplinare consolidato nel [decreto 22 luglio 2026](https://www.gazzettaufficiale.it/eli/gu/2026/07/30/175/sg/pdf), Gazzetta Ufficiale n. 175 del 30 luglio 2026, 26A03786. Il testo non evidenzia le differenze dal precedente. La pagina riporta i valori vigenti e non parla di modifiche.
- **Vino Lamezia DOC**: dal [disciplinare riprodotto da AIS Italia](https://aisitalia.it/Disciplinari/Calabria/Lamezia.pdf). Riproduzione di terzi, da confrontare con il testo ministeriale a ogni revisione.
- **Clementine di Calabria IGP**: dall'[opuscolo ARSAC](https://www.arsacweb.it/wp-content/uploads/2023/09/Opuscolo-DOP-IGP-PAT_web.pdf). La denominazione è regionale.
- **Occasioni**: le parole rinviano al Vocabolario lametino, che conserva grafie e citazioni. I testi riportano ciò che dicono le fonti, non la diffusione di una ricetta.
- **Pastìlli** (26 dicembre 2026). Il verso 12 di [Antonella Muraca](https://www.lameziaterme.it/a-vijilia-i-natali/) li colloca sulla tavola della Vigilia. Ai versi 15–16 la collana è di turduni. [Michele De Luca, p. 11](https://www.tropeaedintorni.it/FotoVarie/2012_12.pdf#page=11) registra la forma accentata per Lamezia Terme e descrive la lavorazione a Serrastretta. Le schede di Sapori, Natale e Vocabolario rimandano alle fonti pubbliche con sintesi originali. Verifica manuale a ogni modifica, senza riprodurre testi o immagini delle fonti.

`places` e `specification` dicono all’ontologia quali comuni nomina un disciplinare. Gli `id` di prodotti e occasioni sono anche ancore della pagina (`#prodotto-olio`, `#festa-pasqua`): non rinominarli.

## Regole editoriali

Nessuna classifica e nessuna promozione di aziende. Prima di aggiungere un prodotto verificare il legame con il Lametino su una fonte leggibile. Se si cita una parola in dialetto, individuare o creare prima la voce del Vocabolario: il test controlla che esista.

## Aggiornamento

L'aggiornamento è manuale. Dati in `src/data/sapori.ts`. Ricontrollare i disciplinari a ogni nuova modifica pubblicata in Gazzetta Ufficiale.
