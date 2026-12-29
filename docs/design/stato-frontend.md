# Stato del frontend

Punto di ripresa per chi lavora sull’aspetto e sull’esperienza di ’a Lumera. Dice che cosa è deciso, che cosa è stato guardato e che cosa manca. Le singole scelte grafiche stanno nel [registro](README.md), le regole in [interfaccia](../interfaccia.md) e [leggerezza](../leggerezza.md), il coordinamento in [#2590](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2590) e gli obiettivi in [#2413](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2413). Qui non si copiano.

Ultimo aggiornamento: 29 dicembre 2026, base `0635041e`.

## Chi fa che cosa

| Ambito | Cura |
|---|---|
| Qualità visiva, componenti comuni, archivi, schede, temi, mobile | Claude, su mandato del responsabile del 28 dicembre 2026 |
| Aperture delle raccolte, compresi Vivere Lamezia A (#2684) e Legalità C8 (#2682) | Claude, su indicazione diretta del responsabile del 29 dicembre 2026 |
| I nove livelli dell’Atlante B5 (#2687) | Codex |
| Acquisizione dei dati, pubblicazione, automazioni | Codex, #2590 e #2289 |

La logica di confronto di Legalità C8 viene dalla PR #2688 di Codex e si riusa così com’è.

## Direzione artistica

- Illustrazione notturna del Lametino, una scena per raccolta. L’immagine apre la pagina, i dati la seguono.
- Inter per testi e titoli. Georgia corsivo solo negli accenti delle aperture (*a Lamezia*, *di Lamezia*, *del sindaco*).
- Gerarchia affidata a filetti, allineamenti e peso del carattere. Le schede con bordo servono quando contengono un grafico da confrontare, come in Open Data.
- Un colore per ramo (`branches.css`), blu per le azioni, vermiglio per Segnala e per le eccezioni.
- Righe apribili come impianto comune degli elenchi: Fonti, Stato delle fonti, Feed, API.

## Aperture delle raccolte

Decisioni è il modello comune, approvato il 29 dicembre 2026 ([scheda](versions/aperture-raccolte.json)). L’impianto sta in `pages/Opening.tsx` e `pages/opening.css`, le anteprime in `pages/openings/`. Manifesto a sinistra, anteprima viva a destra, poi le strade. Una raccolta nuova sceglie manifesto, colore del cielo e anteprima, senza ridisegnare la gabbia.

## Pagine di sezione

(#2698, [confronto](confronti/fasce-sezioni.webp)) La fascia in testa è un particolare del manifesto della raccolta, da bordo a bordo: chi arriva da un’apertura riconosce la scena, chi cambia pagina ne vede un altro punto. Un file di 1024×430 px per percorso in `assets/particolari`, scelto da `SectionCover` con il primo tratto dell’indirizzo. Una pagina nuova aggiunge il suo ritaglio, altrimenti usa quello di riserva della raccolta. Fuori dalla regola le pagine con un’opera propria: Programmazione, Programma del sindaco, Leggende, Vocabolario, Grammatica, Poesie, Tracce, Natale, Stagioni.

Sotto la fascia i blocchi si separano con filetti: `Card` nel sito pubblico è una sezione, non un riquadro, e gli stati vuoti (`Empty`) non hanno icone. Le etichette sono in minuscolo, 12 px almeno. Un elenco che non si può mostrare dice il motivo una volta e propone altre pagine (`ListUnavailable`).

**Schede (#2700, [confronto](confronti/schede-dettaglio.webp)).** Un atto, una seduta, un contratto, un progetto, una persona usano la stessa fascia con `back` e `kicker`: il ritorno all’elenco in alto, che cosa si legge in oro, poi il titolo, più piccolo perché può essere lungo. Tutte le schede sono larghe 66rem. Le azioni sulla scheda stanno in `lumera-tools`.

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
| `/esplora/mappe` | B5, nove livelli sovrapponibili | #2687 | Apertura online, livelli da implementare |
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

Le pagine già verificate in produzione: aperture delle raccolte, Cronache, Open Data, PNRR, Risultati, Beni confiscati, Carburanti. Restano da provare Firefox, Safari, un telefono vero e un lettore di schermo.

## Problemi aperti

| Priorità | Problema | Dove | Seguito |
|---|---|---|---|
| P2 | Caratteri con grazie scritti a mano come Georgia, senza riserva comune: su Android il disegno cambia | Circa 40 dichiarazioni in 20 fogli di stile | Un solo token e una riserva ospitata dal sito |
| P2 | Inter e Space Grotesk caricati da Google Fonts prima della prima schermata | Tutte le pagine | Ospitarli sul sito, con misure prima e dopo. Vedi #2581 |
| P2 | «0 giorni rilevati» mentre i prezzi si caricano: uno zero che non è un dato | `/opendata/carburanti` | Da fare |
| P3 | Dopo «Riprova» il pulsante sparisce e il fuoco si perde | Schede di dettaglio | Da fare, con prova da tastiera |
| P3 | Fino a otto sagome di attesa per una mappa che poi non c’è | `/beni-confiscati` | Da fare |

**Risolti.** Con #2699: testo sotto 12 px, etichette in maiuscoletto spaziato, 189 riquadri annidati, bersagli piccoli al tocco, importi senza separatore, tema scuro dell’atlante della mobilità, tre pagine che ripetevano «Non disponibile», salti nei livelli dei titoli. Titoli dello stesso tono del fondo e pulsante Segnala alto 26 px (#2690). Con #2692: schede che dichiaravano inesistente un contenuto solo non collegato, otto tipi di scheda senza titolo proprio, attesa inutile quando il servizio non è collegato. Filtri a tutta altezza e colonna vuota in `/opendata`, scorrimento orizzontale in `/feeds` (#2691). Scorrimento orizzontale, venti schede e note interne visibili in `/sviluppatori` (#2693, chiude #2294). Con #2694: contenuto fermo al 60% in `/performance`, schede disallineate in `/beni-confiscati`, modelli di indirizzo illeggibili nell’API, tema scuro assente nella pagina dei carburanti, motivo sbagliato per sedute e atti fuori registro, guasto dei contratti scambiato per servizio assente.

## Revisione indipendente

Il 28 dicembre un revisore che non aveva scritto il codice ha letto #2692 e #2694. Dodici rilievi: undici corretti in #2694, uno fra i problemi aperti. Ha letto il codice, non ha usato il sito né lanciato test.

## Accessibilità e prestazioni

Nessuna misura nuova in questo ciclo. I test con axe girano in CI su componenti e pagine simulate. Le misure di laboratorio e gli obiettivi di campo sono in [#2581](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2581). Non esistono dati reali degli utenti: i Core Web Vitals non sono dichiarati raggiunti.

## Prossimo passo

1. Prova da tastiera e con lettore di schermo sulle pagine principali.
2. Un solo carattere con grazie e font ospitati dal sito, con misure prima e dopo.

## Come aggiornare

Una riga nella tabella quando una pagina è stata guardata davvero, con il numero della PR se è cambiata. Un ✓ senza osservazione non si scrive. I confronti prima e dopo stanno in [confronti](confronti/), uno per PR.
