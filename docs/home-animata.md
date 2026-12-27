# La home animata

Il movimento sta in `artifacts/lamezia-trasparente/src/components/home/` e in `src/pages/homeMotion.css`.

La pagina «Oggi» si apre con il paesaggio inciso e, dall’Immacolata all’Epifania, con il Natale lametino (`HomeNatale.tsx`). Gli atlanti, le sedute, i contratti e il vocabolario animati stanno nelle raccolte di Esplora (`src/pages/Esplora.tsx`): vedi [`homepage-navigation-architecture.md`](homepage-navigation-architecture.md).

## Regole

- **La pagina ferma è già completa.** Ogni animazione CSS sta sotto `[data-motion]`. Senza JavaScript, senza WebGL o con un file che non arriva restano le immagini statiche e l'elenco degli atlanti.
- **Si può fermare.** Il pulsante sul paesaggio ferma tutto e la scelta resta salvata nel browser. Con «riduci movimento» nulla parte da solo.
- **I numeri non cambiano.** Gli importi scorrono e si fermano sul valore esatto; chi usa un lettore di schermo riceve solo il valore finale.
- **Le mappe dicono che cosa mostrano.** Ogni didascalia riporta fonte, periodo e limiti. Gli autobus in movimento sono illustrativi, non in tempo reale.

## Neve

Dall’Immacolata all’Epifania nevica su tutte le pagine (`src/lib/snow.ts`, `src/components/season/`). Dal 7 gennaio smette da sola, senza un nuovo rilascio.

- Il fiocco nella testata ferma la neve e la fa ripartire. La scelta resta salvata nel browser. Con «riduci movimento» parte spenta.
- I fiocchi stanno sotto la testata, la barra e le finestre, e non prendono i tocchi. Non si stampano.
- Non nevica in Mappe, dove un fiocco sembrerebbe un dato, in «Che tempo fa di solito», dove sembrerebbe un’informazione, e in Legalità, che comprende la cronaca.
- Le scene di Natale hanno già la loro neve e il loro pulsante: restano davanti a quella della pagina.

## Mappe

`public/data/home/mappe.json` si ricava dai dati già pubblicati negli atlanti, senza fonti nuove. Le geometrie sono semplificate e servono solo al disegno.

```sh
node scripts/build-home-maps.mjs          # rigenera
node scripts/build-home-maps.mjs --check  # confronta con i dati
```

Va rifatto quando cambiano sezioni ISTAT, quotazioni OMI, luce notturna, linee, piste, incidenti o sezioni elettorali. Il semestre OMI è scritto nello script e nella didascalia (`motion/atlasMaps.ts`): vanno aggiornati insieme.

## Immagini

`public/lamezia-incisione-paesaggio.webp` è `lamezia-incisione.webp` senza sole, nuvole e rondini, che sono in `src/assets/home/` insieme alla maschera del vento e del cielo. `src/assets/golfo.json` contiene i livelli di `src/assets/lamezia.svg`. La separazione è stata fatta una volta sola: se cambia un originale va ripetuta.

## Le scene di Decisioni e Spesa

`PlaceScenes.tsx` e `placeScenes.css` aprono due raccolte di Esplora su una scena illustrata, nello stile del [Natale lametino](natale-lametino.md): il palazzo del Comune per Decisioni, il cantiere accanto alla scuola per Spesa. Vengono dalla #2465, pensata per la home di prima.

- **L’orologio è un dato.** Segna l’ora di Roma della prossima seduta. Se non ce n’è una con l’ora, le lancette non ci sono.
- **Nessuna seduta in corso.** Le persone vanno verso il palazzo, perché una convocazione non prova che la seduta si sia svolta.
- **Decorazione.** Le scene sono nascoste ai lettori di schermo. Il pulsante di pausa è lo stesso della home. Fuori dallo schermo tutto si ferma.

Le immagini sono originali, disegnate via codice con IA, in livelli WebP mossi via CSS. Stanno in `src/assets/piazza/`. Palazzo, scuola e cantiere sono di fantasia e non rappresentano edifici, imprese o lavori reali. Camminate, bandiere e betoniera sono strisce di fotogrammi affiancati: se cambia il loro numero, va cambiato anche `steps()`.
