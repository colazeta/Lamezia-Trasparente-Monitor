# Homepage e navigazione civica

Le cinque destinazioni primarie sono le stesse sul telefono e sul computer. Partecipa e la ricerca restano nella testata.

| Destinazione | Indirizzo | Contenuto |
| --- | --- | --- |
| Oggi | `/` | Vita cittadina, avvisi e stagioni |
| Atlante | `/esplora/mappe` | Mappe e percorsi tematici |
| Archivio | `/esplora` | Decisioni, Spesa, Chi governa, Tradizioni e Legalità |
| Osservatorio | `/esplora/osservatorio` | Ricerche, Monitor civico, programma del sindaco, risultati, incarichi e PIAO |
| Dati | `/opendata` | Catalogo e pacchetti di ricerca. La guida in `/esplora/dati` raccoglie fonti, metodi, feed e API |

Le sezioni sono definite in [branches.ts](../artifacts/lamezia-trasparente/src/components/layout/branches.ts). La barra, le raccolte, le pagine vicine e la mappa del sito leggono quel registro. La selezione delle cinque destinazioni è in [navState.ts](../artifacts/lamezia-trasparente/src/components/layout/navState.ts).

- I segnalibri dell’Archivio con `?raccolta=mappe`, `?raccolta=dati` e `?raccolta=osservatorio` aprono la rispettiva destinazione, mantenendo gli altri parametri e l’ancora.
- Il [controllo dei percorsi](navigation-audit-2523.md) verifica la copertura del menu, della ricerca e degli accessi contestuali.
- Nella pagina di una sezione la fila sotto la testata riporta al ramo e alle sezioni vicine. Gli atlanti a tutto schermo e le schede di dettaglio non la mostrano.
- I colori dei rami stanno in `branches.css`, con l’attributo `data-ramo`.

## Dalla prima pagina agli atti

Da Oggi si arriva in un tocco ai Contratti, all’Albo e alla Guida alle verifiche. La guida in Legalità porta ai passaggi dei Presìdi già documentati. Le eventuali valutazioni della redazione restano separate.

Le pagine di consultazione usano `SectionCover` nel colore della raccolta. Le tre scene dedicate di Contratti, Albo e Guida sono illustrazioni di fantasia realizzate con IA. Non descrivono persone, progetti o luoghi di lavoro reali. Il titolo e i comandi restano leggibili senza immagini. La luce si accende una volta sola e rispetta la pausa e la preferenza di movimento ridotto.

## Preferiti

`/preferiti` raccoglie ciò che chi legge ha salvato con il cuore: parole, proverbi, modi di dire, poesie, testi e leggende. Si apre da Esplora e dalla fila di Tradizioni.

- Nel browser restano solo i codici (`src/lib/favorites.ts`, chiave `lt-preferiti-v1`). Titoli e significati arrivano ogni volta dalle raccolte, quindi seguono le correzioni. Nessun dato arriva al sito.
- Una poesia ha un solo posto, che sia stata salvata dal Vocabolario o dalle Poesie.
- «Condividi l’elenco» mette i codici in un link. Chi lo apre vede l’elenco e decide se salvarlo: i suoi preferiti non cambiano da soli. Serve anche a passare da un dispositivo all’altro, perché alcuni browser cancellano questi dati dopo giorni senza visite.
- La pagina non entra nella mappa per i motori di ricerca (`PERSONAL_PATHS` in `publicRoutes.ts`).
- Per aggiungere un tipo di contenuto: una lettera in `FavoriteKey`, la sua voce in `src/lib/favoriteItems.ts` e un `SaveButton` nella scheda.

## Fuori dal menu

`OFF_MENU` elenca le pagine pubbliche senza una voce, con il ramo a cui appartengono e il motivo: sono ancora vuote o ripetono un’altra sezione. L’indirizzo resta attivo e la ricerca le trova. Quando una pagina si riempie, passa nel suo ramo.

## Aggiungere una sezione

1. Registrare la pagina come le altre (rotta, `publicRoutes.ts`, `_redirects`, sitemap, registro dei dati, `navSections.ts`).
2. Metterla in un ramo di `branches.ts`, con un nome breve e una descrizione di poche parole.

`src/test/branches.test.ts` fallisce se una pagina pubblica non ha un ramo, ne ha due o manca di un motivo per restare fuori.

## Stati delle sezioni

Il modello di navigazione usa quattro stati espliciti:

| Stato | Rendering atteso |
| --- | --- |
| `available` | Sezione pienamente attiva, colore pieno, link abilitato. Usare solo quando pagina, fonti, copy, caveat e QA sono stati lavorati e verificati. |
| `in_progress` | Sezione grigia/neutra con badge "In lavorazione". Il link resta abilitato solo se la pagina contiene contenuto utile, non un placeholder ingannevole. |
| `planned` | Sezione attenuata con badge "Prevista" o "In arrivo". Non e navigabile dalla homepage o dal menu primario. |
| `hidden` | Non compare in homepage, menu primario o command palette. Puo restare come route legacy, supporto tecnico, footer o redirect. |

La command palette deriva dalla stessa registry della navigazione e mostra solo voci navigabili. Non deve reintrodurre voci legacy come sezioni primarie.

## Mapping legacy

| Vecchia voce/percorso | Canonico attuale | Regola |
| --- | --- | --- |
| Bandi e avvisi `/bandi` | Contratti pubblici `/contratti` | Redirect 301 e voce `hidden` nella registry |
| Confronto performance `/performance/confronta` | Performance `/performance` | Redirect/alias e rimozione dalle CTA primarie |
| Nuova segnalazione `/monitoraggio/nuovo` | Segnalazioni `/segnalazioni` | Azione non primaria; il percorso resta supportato per compatibilita dei flussi contestuali |
| Segnalazioni / luoghi `/segnalazioni-luoghi` | Criticita e luoghi della citta | Voce prevista e non navigabile finche non esiste una vista territoriale utile |
| Archivio proposte `/archivio-proposte` | Proposte civiche `/proposte-civiche` | Redirect 301 e nuova route canonica |
| DEMI | Proposte civiche `/proposte-civiche` | Da trattare come contenuto o fonte interna della sezione, non come card autonoma |
| Timeline legalita `/legalita/timeline` | Legalita e memoria `/legalita` | Redirect/alias e rimozione come card autonoma |
| Fonti dati, qualita dati, roadmap, API, feed | Stato/fonti o footer tecnico | Non devono competere come sezioni civiche autonome |
| Incarichimetro `/incarichimetro` | Incarichi e consulenze `/incarichimetro` | Alias tecnico mantenuto nella registry come `hidden` per evitare una seconda card sullo stesso percorso |

## Promozione a `available`

Una sezione puo passare da `planned` o `in_progress` ad `available` solo quando:

- la pagina pubblica ha contenuto utile e non solo placeholder;
- fonti, limiti, stato dati e ultimo controllo sono visibili dove servono;
- non presenta indicatori, segnalazioni o demo come prove o dati completi;
- route, sitemap, redirect e command palette sono allineati;
- mobile, accessibilita di base, typecheck, test e build sono verificati;
- il contenuto sensibile ha copy prudente, fonte e caveat metodologici.

Se uno di questi criteri manca, la sezione resta `in_progress` o `planned` anche se la route esiste.
