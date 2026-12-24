# La home animata

Il movimento sta in `artifacts/lamezia-trasparente/src/components/home/` e in `src/pages/homeMotion.css`.

## Regole

- **La pagina ferma è già completa.** Ogni animazione CSS sta sotto `[data-motion]`. Senza JavaScript, senza WebGL o con un file che non arriva restano le immagini statiche e l'elenco degli atlanti.
- **Si può fermare.** Il pulsante sul paesaggio ferma tutto e la scelta resta salvata nel browser. Con «riduci movimento» nulla parte da solo.
- **I numeri non cambiano.** Gli importi scorrono e si fermano sul valore esatto; chi usa un lettore di schermo riceve solo il valore finale.
- **Le mappe dicono che cosa mostrano.** Ogni didascalia riporta fonte, periodo e limiti. Gli autobus in movimento sono illustrativi, non in tempo reale.

## Mappe

`public/data/home/mappe.json` si ricava dai dati già pubblicati negli atlanti, senza fonti nuove. Le geometrie sono semplificate e servono solo al disegno.

```sh
node scripts/build-home-maps.mjs          # rigenera
node scripts/build-home-maps.mjs --check  # confronta con i dati
```

Va rifatto quando cambiano sezioni ISTAT, quotazioni OMI, luce notturna, linee, piste, incidenti o sezioni elettorali. Il semestre OMI è scritto nello script e nella didascalia (`motion/atlasMaps.ts`): vanno aggiornati insieme.

## Immagini

`public/lamezia-incisione-paesaggio.webp` è `lamezia-incisione.webp` senza sole, nuvole e rondini, che sono in `src/assets/home/` insieme alla maschera del vento e del cielo. `src/assets/golfo.json` contiene i livelli di `src/assets/lamezia.svg`. La separazione è stata fatta una volta sola: se cambia un originale va ripetuta.

## Sedute e contratti

`HomeScenes.tsx` e `homeScenes.css` portano nella home due scene illustrate nello stile del [Natale lametino](natale-lametino.md): il palazzo del Comune sopra le sedute, il cantiere accanto alla scuola sopra i contratti. Sugli schermi larghi formano un’unica piazza, sul telefono ciascuna sta sopra il proprio elenco.

- **L’orologio è un dato.** Segna l’ora di Roma della prima seduta in elenco. Se la fonte non dà un’ora, le lancette non ci sono.
- **La vignetta segue l’ambito di spesa** già scritto accanto al contratto. Ogni etichetta di `contractSpending.ts` deve avere la sua in `src/assets/home-piazza/ambiti/`: lo controlla `home-scenes.test.tsx`.
- **Nessuna seduta in corso.** Le persone vanno verso il palazzo, perché una convocazione non prova che la seduta si sia svolta.
- **Decorazione.** Le scene sono nascoste ai lettori di schermo. Il pulsante di pausa è lo stesso del paesaggio in alto. Fuori dallo schermo tutto si ferma.

Le immagini sono originali, disegnate via codice con IA, in livelli WebP mossi via CSS. Le posizioni sono percentuali della scena, 1500 per 1064. Palazzo, scuola e cantiere sono di fantasia e non rappresentano edifici, imprese o lavori reali. Camminate, bandiere e betoniera sono strisce di fotogrammi affiancati: se cambia il loro numero, va cambiato anche `steps()`.
