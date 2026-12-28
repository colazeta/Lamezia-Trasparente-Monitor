# Stato del frontend

Punto di ripresa per chi lavora sull’aspetto e sull’esperienza di ’a Lumera. Dice che cosa è deciso, che cosa è stato guardato e che cosa manca. Le singole scelte grafiche stanno nel [registro](README.md), le regole in [interfaccia](../interfaccia.md) e [leggerezza](../leggerezza.md), il coordinamento in [#2590](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2590) e gli obiettivi in [#2413](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2413). Qui non si copiano.

Ultimo aggiornamento: 28 dicembre 2026, base `67df76d`.

## Chi fa che cosa

| Ambito | Cura |
|---|---|
| Qualità visiva, componenti comuni, archivi, schede, temi, mobile | Claude, su mandato del responsabile del 28 dicembre 2026 |
| Legalità C8 (#2682, PR #2688), Vivere Lamezia A (#2684), Atlante B5 (#2687) | Codex, in quest’ordine perché condividono `Esplora.tsx` |
| Studio grafico di Memorie di Lamezia | Work |
| Acquisizione dei dati, pubblicazione, automazioni | Codex, #2590 e #2289 |

Finché quelle PR sono aperte non si interviene su `Esplora.tsx` e sulle quattro raccolte.

## Direzione artistica

- Illustrazione notturna del Lametino, una scena per raccolta. L’immagine apre la pagina, i dati la seguono.
- Inter per testi e titoli. Georgia corsivo solo negli accenti delle aperture (*a Lamezia*, *di Lamezia*, *del sindaco*).
- Gerarchia affidata a filetti, allineamenti e peso del carattere. Le schede con bordo servono quando contengono un grafico da confrontare, come in Open Data.
- Un colore per ramo (`branches.css`), blu per le azioni, vermiglio per Segnala e per le eccezioni.
- Righe apribili come impianto comune degli elenchi: Fonti, Stato delle fonti, Feed, API.

## Scelte approvate

| Pagina | Variante | Prova | Stato |
|---|---|---|---|
| `/` | Home animata | Approvata nel dicembre 2026, [regole](../home-animata.md) | Online |
| `/esplora/spesa` | A su mobile, B su desktop | #2650 | Online |
| `/esplora/chi-governa` | D | #2662 | Online |
| `/esplora/tradizioni` | B | #2655 | Online, nuovo studio in corso a cura di Work |
| `/esplora/osservatorio` | D2 | #2674, [scheda](versions/osservatorio-d2.json) | Online |
| `/esplora/legalita` | C8 | #2682, [scheda](versions/legalita-c8.json) | PR #2688 |
| `/esplora/oggi` | A | #2684, [scheda](versions/vivere-lamezia-a.json) | Da implementare |
| `/esplora/mappe` | B5, nove livelli sovrapponibili | #2687 | Da implementare |

**Da confermare.** `/esplora/decisioni` è online con la «proposta C» (#2659), ma la PR non riporta un’approvazione esplicita. Per `/esplora/dati` e `/esplora/partecipa` non risulta una variante scelta: restano sull’impianto comune di #2565.

**Materiali assenti dal repository.** I prototipi di Spesa, Memorie, Decisioni, Chi governa e Osservatorio D2 sono citati nelle PR ma non archiviati. La fedeltà si può verificare solo per C8, Vivere A e B5, che hanno un ramo `design/`.

## Percorsi pubblici

86 percorsi in `Router.tsx`, 69 fissi e 17 con parametro, contati con la stessa regola di `scripts/public-screenshots.cjs`. Il flusso [Public screenshots](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/workflows/public-screenshots.yml) li riprende ogni lunedì a 390 e 1440 px in tema chiaro. Le riprese automatiche provano che la pagina si apre, non che qualcuno l’abbia guardata.

## Che cosa è stato guardato

Produzione o anteprima Cloudflare, Chromium, 28 dicembre 2026. ✓ osservata, — da fare.

| Percorso | Desktop chiaro | Desktop scuro | Mobile chiaro | Mobile scuro | Esito |
|---|---|---|---|---|---|
| `/` | ✓ | — | — | — | Coerente |
| `/esplora/osservatorio` | ✓ | — | — | ✓ | Titolo illeggibile in chiaro, #2690 |
| `/esplora/oggi` | ✓ | — | — | — | Titolo corretto con #2690, osservato in anteprima |
| `/esplora/mappe` | ✓ | — | — | — | Titolo illeggibile in chiaro, #2690 |
| `/esplora/dati` | ✓ | — | — | — | Titolo illeggibile in chiaro, #2690 |
| `/cronaca` | ✓ | — | — | — | Titolo e mese illeggibili in chiaro, #2690 |
| `/vivere-lamezia` | — | — | ✓ | ✓ | Titolo illeggibile in scuro, #2690 |
| `/opendata` | ✓ | ✓ | — | ✓ | Rifatta su desktop, #2691. Verificata in produzione |
| `/feeds` | ✓ | ✓ | ✓ 320 | — | Da schede a righe, #2691 |
| `/sviluppatori` | ✓ | — | ✓ 320 | — | Da schede a righe, #2693. Prova degli endpoint non verificabile senza servizio |
| `/fonti-dati`, `/stato-monitoraggio` | ✓ | — | — | — | Coerenti, impianto di riferimento |
| `/albo`, `/delibere` | ✓ | — | — | — | Coerenti |
| `/contratti` | ✓ | — | — | — | Coerente. Importi, vedi sotto |
| `/contratti/:id` | ✓ | — | — | — | Titolo della scheda del browser mancante |
| `/monitoraggio`, `/piao`, `/organi`, `/stagioni`, `/proposte-civiche`, `/segnalazioni`, `/legalita` | ✓ | — | — | — | Coerenti |
| `/promessometro` | ✓ | — | ✓ | — | Coerente |
| `/performance` | ✓ | — | — | — | Un terzo della larghezza vuoto |
| `/beni-confiscati` | ✓ | — | — | — | Allineamento fra le due schede |
| `/temi`, `/atti-fondamentali` | ✓ parziale | — | — | — | Viste solo durante l’attesa |

25 percorsi su 86 guardati in almeno una configurazione, contando una volta sola `/esplora/:ramo`. Nessuno ancora in tutte e quattro. Mobile vuol dire 500 px nel browser, 320 px dove indicato. Firefox, Safari, lettore di schermo e telefoni reali non sono stati provati.

## Problemi aperti

| Priorità | Problema | Dove | Seguito |
|---|---|---|---|
| P0 | Titoli dello stesso tono del fondo | Raccolte, Osservatorio, Cronache, Open Data, Vivere | #2690 |
| P1 | Segnala disallineato e alto 26 px | Testata desktop di tutte le pagine | #2690 |
| P1 | Nessun titolo proprio della pagina | `/contratti/:id` | Corretto insieme a questo documento |
| P2 | Stesso difetto su `/temi/:id`, `/monitoraggio/:id`, `/opendata/:id`, `/performance/:id`, `/pareri/:id`, `/beni-confiscati/:slug` | Schede senza dati in produzione | Da fare |
| P2 | Attesa inutile quando il servizio non è collegato | Temi, Atti fondamentali, Legalità, Feed, Beni confiscati | Corretto insieme a questo documento |
| P2 | «4500 €» accanto a «61.874,64 €» nella stessa colonna: separatore e decimali non uniformi | Contratti e Open Data. 94 file formattano i numeri per conto proprio | Proposta: separatore sempre presente nelle colonne numeriche |
| P2 | Contenuto fermo al 60% della larghezza | `/performance` desktop | Da fare |
| P3 | Elenco attaccato alla ricerca | `/cronaca` | Dopo #2624 e #2633 |
| P3 | Schede affiancate con piedi a quote diverse | `/beni-confiscati` | Da fare |
| P3 | Collegamenti ripetuti sotto i sette strumenti | `/esplora/osservatorio` | Da valutare con la scheda D2 |

**Risolti.** Filtri a tutta altezza e colonna vuota in `/opendata`, scorrimento orizzontale in `/feeds` (#2691). Scorrimento orizzontale, venti schede e note interne visibili in `/sviluppatori` (#2693, chiude #2294).

## Accessibilità e prestazioni

Nessuna misura nuova in questo ciclo. I test con axe girano in CI su componenti e pagine simulate. Le misure di laboratorio e gli obiettivi di campo sono in [#2581](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2581). Non esistono dati reali degli utenti: i Core Web Vitals non sono dichiarati raggiunti.

## Prossimo passo

1. Integrare #2690 e verificarla sul dominio in entrambi i temi.
2. Completare tema scuro e mobile per le pagine già viste su desktop.
3. Guardare i 61 percorsi mancanti, cominciando da Vocabolario, Sedute, Amministratori, PNRR e Presìdi.

## Come aggiornare

Una riga nella tabella quando una pagina è stata guardata davvero, con il numero della PR se è cambiata. Un ✓ senza osservazione non si scrive. I confronti prima e dopo stanno in [confronti](confronti/), uno per PR.
