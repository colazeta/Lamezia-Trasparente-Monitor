# Stato del frontend

Punto di ripresa per chi lavora sull’aspetto e sull’esperienza di ’a Lumera. Dice che cosa è deciso, che cosa è stato guardato e che cosa manca. Le singole scelte grafiche stanno nel [registro](README.md), le regole in [interfaccia](../interfaccia.md) e [leggerezza](../leggerezza.md), il coordinamento in [#2590](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2590) e gli obiettivi in [#2413](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2413). Qui non si copiano.

Ultimo aggiornamento: 29 dicembre 2026, base `2724885`.

## Chi fa che cosa

| Ambito | Cura |
|---|---|
| Qualità visiva, componenti comuni, archivi, schede, temi, mobile | Claude, su mandato del responsabile del 28 dicembre 2026 |
| Aperture delle raccolte, compresi Vivere Lamezia A (#2684) e Legalità C8 (#2682) | Claude, su indicazione diretta del responsabile del 29 dicembre 2026 |
| L’Atlante unico (#2722), che prende il posto dei nove livelli B5 (#2687) | Claude, su indicazione diretta del responsabile del 29 dicembre 2026 |
| Acquisizione dei dati, pubblicazione, automazioni | Codex, #2590 e #2289 |

La logica di confronto di Legalità C8 viene dalla PR #2688 di Codex e si riusa così com’è.

## Direzione artistica

- Illustrazione notturna del Lametino, una scena per raccolta. L’immagine apre la pagina, i dati la seguono.
- Inter per testi, titoli e codici, atlanti compresi. Georgia per gli accenti in corsivo delle testate (*a Lamezia*, *di Lamezia*, *del sindaco*), per i numeri grandi e per le pagine di Memorie. Dove il sistema non ha Georgia, come su Android, il sito fornisce Gelasio, che ha le stesse larghezze. I file stanno in `src/assets/fonts`, le dichiarazioni in `src/fonts.css`.
- Dentro una pagina due gradini di titolo, `--title-section` e `--title-block` in `civicService.css`, con le classi `title-section` e `title-block`. Una pagina nuova usa questi. Fuori dalla regola i titoli delle raccolte e le pagine di Memorie.
- Gerarchia affidata a filetti, allineamenti e peso del carattere. Le schede con bordo servono quando contengono un grafico da confrontare, come in Open Data.
- Un solo raggio per comandi e campi, `var(--radius)`. Le pillole restano solo nelle pagine con un’opera propria e nei prototipi approvati.
- Cercare, cambiare vista, scegliere e aprire hanno un disegno solo, in `components/layout/controls.css`. Corpi, raggi, bordi dei campi e durate vengono da `index.css`. Quando usarli: [`interfaccia.md`](../interfaccia.md). (#2737, [confronto](confronti/comandi-comuni.webp))
- Un colore per ramo (`branches.css`), blu per le azioni, vermiglio per Segnala e per le eccezioni.
- Sul telefono una barra sola, al bordo in ogni pagina: Oggi, Cerca, Esplora. In testata restano la lampada e il nome a ogni larghezza. Segnala sta in testata dal computer e in Partecipa dal telefono, finché l’invio non è attivo.
- Un foglio di stile per pagina, con nomi che nessun’altra pagina usa: i fogli restano caricati quando si passa dall’una all’altra. `fogli-stile.test.ts` controlla le coppie che si sono già scontrate.
- Righe apribili come impianto comune degli elenchi: Fonti, Stato delle fonti, Feed, API.

## Aperture delle raccolte

Decisioni è il modello comune, approvato il 29 dicembre 2026 ([scheda](versions/aperture-raccolte.json)). L’impianto sta in `pages/Opening.tsx` e `pages/opening.css`, le anteprime in `pages/openings/`. Manifesto a sinistra, anteprima viva a destra, poi le strade. Una raccolta nuova sceglie manifesto, colore del cielo e anteprima, senza ridisegnare la gabbia.

## Pagine di sezione

(#2698, [confronto](confronti/fasce-sezioni.webp)) La fascia in testa è un particolare del manifesto della raccolta, da bordo a bordo: chi arriva da un’apertura riconosce la scena, chi cambia pagina ne vede un altro punto. Un file di 1024×430 px per percorso in `assets/particolari`, scelto da `SectionCover` con il primo tratto dell’indirizzo. Una pagina nuova aggiunge il suo ritaglio, altrimenti usa quello di riserva della raccolta. Fuori dalla regola le pagine con un’opera propria: Zone (una [veduta](../geo/zone-di-analisi.md#le-aperture) per zona, [confronto](confronti/aperture-zone.webp)), Programmazione, Programma del sindaco, Leggende, Vocabolario, Grammatica, Poesie, Tracce, Natale, Stagioni.

Sotto la fascia i blocchi si separano con filetti: `Card` nel sito pubblico è una sezione, non un riquadro, e gli stati vuoti (`Empty`) non hanno icone. Le etichette sono in minuscolo, 12 px almeno. Un elenco che non si può mostrare dice il motivo una volta e propone altre pagine (`ListUnavailable`). Una scheda che non si può mostrare tiene la fascia della sua raccolta e il ritorno all’elenco (`RecordUnavailable`). Una pagina che non si apre ha una scena propria (`LumeraSpenta`): indirizzo inesistente, errore, file mancante, rete assente. La testata e il menu restano, e cambiare pagina toglie l’errore. Figura, fiamma e finestre sono ricavate dal manifesto `progetto-lumera`. Il testo è un titolo e un comando. Chi apre il sito senza rete trova la stessa scena: [`senza-rete.md`](senza-rete.md). In un elenco viene prima che cosa è, poi il codice: «Servizi di assistenza sociale», poi il CIG. Il titolo di una pagina è il nome che ha nel menu: chi sceglie «Personale e assunzioni» trova una pagina con quel titolo.

**Schede (#2700, [confronto](confronti/schede-dettaglio.webp)).** Un atto, una seduta, un contratto, un progetto, una persona usano la stessa fascia con `back` e `kicker`: il ritorno all’elenco in alto, che cosa si legge in oro, poi il titolo, più piccolo perché può essere lungo. Tutte le schede sono larghe 66rem. Le azioni sulla scheda stanno in `lumera-tools`.

**Corpo delle schede (#2702, [confronto](confronti/corpo-schede.webp)).** Prima l’atto e i suoi dati, poi ciò che lo collega al resto. In Albo e Delibere il foglio sta a sinistra, i collegamenti accanto. Se il sito ha letto l’atto per intero, apre il dossier con gli importi. Nessuna icona accanto a un titolo se non dice qualcosa che il titolo non dice. Lo stato di una proposta è una parola in grassetto, non un’etichetta colorata. `SectionCover` toglie il punto finale dal titolo, perché aggiunge il suo.

**Sedute (#2716, [confronto](confronti/che-cosa-si-e-detto.webp)).** Se c’è una registrazione, la scheda comincia da «Che cosa si è detto»: il video a richiesta e accanto le parole. Con il testo aperto il video resta fermo in alto e segue il minuto scelto. In `/convocazioni` le registrazioni stanno prima del calendario, due sul telefono e tutte dal computer.

**Sette sezioni riviste (29 dicembre 2026, su richiesta del responsabile).** Pubblicate il 29 e il 30 dicembre con i comandi e la scala comuni della #2737.

| Sezione | Regola che ne esce | PR |
|---|---|---|
| Delibere | Le righe occupano tutta la larghezza, il titolo non si spezza in colonna | #2733, [confronto](confronti/delibere-righe.webp) |
| Cronache | Una vista, un compito: Ultime legge, Mappa colloca, Statistiche conta. L’elenco sta solo nella prima | #2746, [confronto](confronti/cronache-viste.webp) |
| Statistiche dell’Albo | Ogni grafico ha una domanda per titolo e porta agli atti che conta | #2735, [confronto](confronti/albo-statistiche.webp) |
| Beni confiscati | Una figura per bene, il testo a richiesta | #2736, [confronto](confronti/beni-confiscati.webp) |
| Sedute | Un elenco solo. Nella scheda prima il riassunto, poi gli interventi per punto e per persona, poi il video. Chi amministra risponde: la sua riga rientra. Un punto si apre in sintesi o nel dettaglio, sul posto. Mai un campo che chiede un file a chi legge | #2738, [regole](../archivio-sedute/interventi.md) |
| Dataset | Stesso ordine per tutti: copertina e file, grafico, cifre, tabella, fonte, altri dataset. I pezzi stanno in `components/opendata/sheet/` | #2740, [confronto](confronti/dataset.webp) |
| Legami fra i dati | `/semantic/` è una mappa da toccare con esempi veri. Le definizioni stanno in fondo | #2741, [confronto](confronti/legami.webp) |

I registri su fondo carta (Albo, Delibere, Cronache) hanno due palette: carta di giorno, blu notte con inchiostro chiaro di sera. La colonna petrolio resta in entrambe.

## Scelte approvate

| Pagina | Variante | Prova | Stato |
|---|---|---|---|
| `/` | Home animata | Approvata nel dicembre 2026, [regole](../home-animata.md) | Online |
| `/esplora/spesa` | A su mobile, B su desktop, sull’impianto comune | #2650 | Online |
| `/esplora/chi-governa` | D, sull’impianto comune | #2662 | Online |
| `/esplora/decisioni` | C, modello delle altre aperture | #2659, approvata il 29 dicembre 2026 | Online |
| `/esplora/tradizioni` | Impianto comune. Restano le tre letture del giorno e i tre gruppi della B | #2655 | Online |
| `/esplora/osservatorio` | D2, con filetti al posto dei riquadri | #2674, [scheda](versions/osservatorio-d2.json) | Online |
| `/esplora/legalita` | C8, sull’impianto comune | #2682, [scheda](versions/legalita-c8.json). Confronto dei dati da #2688 | Online |
| `/esplora/oggi` | A | #2684, [scheda](versions/vivere-lamezia-a.json) | Online |
| `/esplora/mappe` | B5 rivista il 29 dicembre 2026 su indicazione del responsabile: nove temi, una statistica alla volta, un secondo tema come cerchi o linee. Le zone sono l’unità di partenza di ogni statistica, su indicazione del responsabile del 30 dicembre 2026 | #2722, [metodo](../geo/atlante-unico.md) | Online, le zone in revisione |
| `/zone` | Catalogo delle zone di analisi e una scheda per zona. Mappa dell’Atlante, confronti a tacche, elenchi con righe intere | [metodo](../geo/zone-di-analisi.md), #2745 | Online |
| `/cronaca/` | Registro v2, Scheda, Statistiche v3, mappa dell’Atlante unico | [prototipi](riferimenti-2026-12-28/README.md), #2713, [confronto](confronti/cronache-viste.webp) | Online, mappa e statistiche in revisione |
| `/esplora/dati`, `/esplora/partecipa`, `/esplora/progetto` | Impianto comune | [scheda](versions/aperture-raccolte.json) | Online |

**Materiali assenti dal repository.** I prototipi di Spesa, Memorie, Decisioni, Chi governa e Osservatorio D2 sono citati nelle PR ma non archiviati. La fedeltà si può verificare solo per C8, Vivere A e B5, che hanno un ramo `design/`.

## Percorsi pubblici

86 percorsi in `Router.tsx`, 69 fissi e 17 con parametro, contati con la stessa regola di `scripts/public-screenshots.cjs`. Il flusso [Public screenshots](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/workflows/public-screenshots.yml) li riprende ogni lunedì a 390 e 1440 px in tema chiaro. Le riprese automatiche provano che la pagina si apre, non che qualcuno l’abbia guardata.

## Che cosa è stato guardato

29 dicembre 2026, Chromium. 84 indirizzi: tutte le pagine fisse pubbliche e una scheda per ogni tipo che ha dati in questa edizione. Aperti in locale con il codice del ramo e le stesse risposte del servizio Cloudflare, a 1440 px (chiaro e scuro), 390 e 320 px.

| Prova | Esito dopo le correzioni |
|---|---|
| Scorrimento orizzontale, errori JavaScript, un solo H1 | Nessun caso |
| Contrasto del testo su fondo pieno | Nessun caso sotto 4,5:1. Il testo sopra immagini e mappe si guarda a occhio |
| Testo sotto 12 px | Solo etichette dentro mappe e grafici SVG |
| Comandi sotto 24 px di altezza al tocco | Nessuno fuori dalle righe di testo |
| Riquadri chiari in tema scuro | Solo le mappe con tasselli OpenStreetMap |
| Impaginazione e gerarchia | Guardate su tavole a 1440 px, una per una |

**Giro da visitatore (29 dicembre 2026, pomeriggio).** 96 indirizzi guardati uno per uno a 390 e 1440 px e tutti i collegamenti interni seguiti, con la domanda: chi arriva qui capisce dove si trova, che cosa legge e dove andare? Ne sono nate #2721, #2723 e le due successive. Restano aperti i punti qui sotto.

**Comandi comuni (29 dicembre 2026, sera, #2737).** Anteprima Cloudflare del ramo guardata a occhio, pagina per pagina:

| Larghezza | Chiaro | Scuro |
|---|---|---|
| 320 | Albo, Contratti, Sedute, PNRR, Open Data | |
| 390 | Temi, Monitor civico, Contratti | |
| 500 | Sedute, Presìdi, PNRR, Proposte, Mappa del sito, Fornitori | Contratti, Sedute, Open Data, PNRR, Esplora, Amministratori, Segnalazioni |
| 768 e 1024 | Contratti, Open Data, PNRR, Albo, Monitor civico | |
| 1440 | Home, Albo, Contratti, Sedute, Fornitori, Temi, Monitor civico, Cronache, Vivere, Regolamenti, Terzo settore, PIAO, Risultati | Open Data, Albo, Fornitori, Proposte, Segnalazioni, Regolamenti, Atlante territoriale |
| 1920 | Monitor civico, Terzo settore, Novità | |

Provati: ricerca del sito, cambio di tema, viste e filtri dei contratti, attesa durante il caricamento. Le altre pagine ricevono gli stessi pezzi ma non sono state riguardate una per una.

Le pagine già verificate in produzione: aperture delle raccolte, Cronache, Open Data, PNRR, Risultati, Beni confiscati, Carburanti. Da tastiera: 30 pagine percorse con Tab a 1440 e 390 px, il punto in cui ci si trova è sempre visibile. Restano da provare Firefox, Safari, un telefono vero e un lettore di schermo.

## Problemi aperti

| Priorità | Problema | Dove | Seguito |
|---|---|---|---|
| P2 | Perimetri documentati per Timpone, i torrenti e le piste in progetto, oggi senza una forma sulla mappa | `/esplora/mappe` | #2687 |
| P2 | Le mappe si cambiano da un menu a tendina, tutte le altre sezioni da una fila di nomi | Atlanti, salvo `/temi` | Con #2687 |
| P3 | Cinque righe di comandi sopra la mappa sul telefono | `/atlante-territoriale?tema=casa` | Con #2687 |
| P2 | Dopo una pubblicazione, chi apre una pagina nel minuto in cui i file cambiano può restare su «Questa pagina non si apre» anche ricaricando. Visto due volte sull’anteprima, dal browser e da un secondo servizio. Il 29 dicembre anche in produzione, con pagina vuota. Causa: un file mancante in `/assets/` rispondeva 200 con la pagina iniziale, e `_headers` la fa conservare un anno. `_worker.js` non può intervenire: `_routes.json` esclude `/assets/*` | `public/assets/404.html`, [regola di Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/) | Ora risponde 404. Da verificare per quanto il browser conserva il 404 |
| P3 | Righe di Delibere spezzate sul telefono, corpi e raggi di Albo e Delibere ancora scritti a mano | `delibereRegistro.css`, `alboRegistro.css` | #2733, poi l’eccezione in `interfaccia.test.tsx` si toglie |
| P3 | Trenta progetti in fila, circa quattordici schermate di telefono | `/pnrr` | |

**Risolti.** Con #2737 ([confronto](confronti/comandi-comuni.webp)): ventisette campi di ricerca disegnati ciascuno a modo suo, viste e interruttori diversi da pagina a pagina, 86 corpi e oltre 50 raggi scritti a mano, frecce e triangoli del sistema nelle tendine e nei sommari, attesa che lampeggiava bianca fra una sezione e l’altra, «Dato assente» mostrato mentre il registro si stava leggendo, titoli e contenuti fuori griglia in Terzo settore, Novità, Preferiti e Sapori, pagine corte spostate di mezza barra di scorrimento, 1203 accanto a 12.030, conteggi spezzati nelle fasi dei contratti. Con #2732 ([confronto](confronti/senza-rete.webp)): pagina del browser per chi apriva o ricaricava il sito senza rete, spiegazioni lunghe nelle pagine che non si aprono. Con #2730 ([confronto](confronti/pagina-non-trovata.webp)): 404 senza carattere proprio, errore di una pagina che toglieva testata e menu, messaggio unico anche quando mancava la rete. Con #2725 ([confronto](confronti/ultimi-ritocchi.webp)): nomi diversi fra menu e mappa del sito, `/calendario-civico` senza la fascia della sua raccolta, 194 enti in fila in `/terzo-settore`, comandi a pillola accanto a comandi rettangolari, parole spezzate nei titoli sul telefono, lo stesso gruppo di schede con due colori diversi in `/presidi`. Con #2724 ([confronto](confronti/codici-e-numeri.webp)): dodici contratti chiamati «Servizi, oggetto da leggere nell’atto», ora con l’argomento dell’atto nel registro dell’Albo, fascicoli del Monitor intitolati con il solo codice CIG, 59 caselle numerate senza spiegazione in `/presidi`, gli stessi quattro gruppi con nomi diversi fra Legalità e Presìdi, stati delle fonti in gergo, nota tecnica al posto della descrizione in `/pnrr`. Con #2723 ([confronto](confronti/pagine-chiare.webp)): otto pagine con un titolo diverso dalla voce di menu, dati simulati accanto a quelli del Comune in `/macchina-comunale`, incarichi cessati mescolati a chi governa e due filtri sempre vuoti in `/amministratori`, collegamenti a un registro non collegato da `/segnalazioni` e `/monitoraggio`, sezione mappa senza mappa in `/beni-confiscati`, schede non consultabili e pagina 404 senza fascia. Con #2721 ([confronto](confronti/una-scala-titoli.webp)): 63 combinazioni di carattere, corpo e peso per i titoli di sezione, atlanti con un carattere e un fondo diversi dal resto del sito, testi in Arial nell’atlante della mobilità. Con #2717: numeri a quattro cifre senza separatore accanto a numeri che lo hanno, in Open Data e in «Lamezia in numeri», e vuoto in testa a Open Data sul telefono. Con #2713: titolo della scheda di Cronache scuro su fondo scuro, mappa e statistiche attaccate al bordo dello schermo sul telefono, aree chiare illeggibili di sera nel profilo dei luoghi, colori dei comandi estranei alla palette della sezione. Con #2702: «0 giorni rilevati» durante il caricamento, fuoco perso dopo «Riprova», otto sagome di attesa in `/beni-confiscati`, due elementi `main` in `/opendata/carburanti`, salto da H1 a H3 in `/atlante-elettorale`, doppio punto nei titoli che ne avevano già uno, «eventi di natale» in minuscolo, barra in basso che copriva il comando raggiunto con Tab, grafico della Home coperto dagli anni per chi arrivava da Open Data, elenco di Open Data che saltava in basso all’arrivo dell’atlante. Con #2701: caratteri ospitati dal sito e Gelasio dove manca Georgia. Con #2699: testo sotto 12 px, etichette in maiuscoletto spaziato, 189 riquadri annidati, bersagli piccoli al tocco, importi senza separatore, tema scuro dell’atlante della mobilità, tre pagine che ripetevano «Non disponibile», salti nei livelli dei titoli. Titoli dello stesso tono del fondo e pulsante Segnala alto 26 px (#2690). Con #2692: schede che dichiaravano inesistente un contenuto solo non collegato, otto tipi di scheda senza titolo proprio, attesa inutile quando il servizio non è collegato. Filtri a tutta altezza e colonna vuota in `/opendata`, scorrimento orizzontale in `/feeds` (#2691). Scorrimento orizzontale, venti schede e note interne visibili in `/sviluppatori` (#2693, chiude #2294). Con #2694: contenuto fermo al 60% in `/performance`, schede disallineate in `/beni-confiscati`, modelli di indirizzo illeggibili nell’API, tema scuro assente nella pagina dei carburanti, motivo sbagliato per sedute e atti fuori registro, guasto dei contratti scambiato per servizio assente.

## Revisione indipendente

Il 28 dicembre un revisore che non aveva scritto il codice ha letto #2692 e #2694. Dodici rilievi: undici corretti in #2694, uno fra i problemi aperti. Ha letto il codice, non ha usato il sito né lanciato test.

## Accessibilità e prestazioni

Nessuna misura nuova in questo ciclo. I test con axe girano in CI su componenti e pagine simulate. Le misure di laboratorio e gli obiettivi di campo sono in [#2581](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2581). Non esistono dati reali degli utenti: i Core Web Vitals non sono dichiarati raggiunti.

## Prossimo passo

0. Decisione del titolare sulla pubblicazione delle trascrizioni del Consiglio (G01–G07). Fino ad allora la scheda mostra i resoconti dei giornali, in sintesi o nel dettaglio, e nessun campo da compilare.
1. Prova con lettore di schermo sulle pagine principali.
2. Misure di laboratorio su `/`, `/contratti` e `/esplora/decisioni` prima e dopo i caratteri ospitati, in #2581.

## Come aggiornare

Una riga nella tabella quando una pagina è stata guardata davvero, con il numero della PR se è cambiata. Un ✓ senza osservazione non si scrive. I confronti prima e dopo stanno in [confronti](confronti/), uno per PR.
