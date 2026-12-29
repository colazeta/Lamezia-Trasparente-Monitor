# Zone di analisi

Trentuno zone coprono tutto il comune. Sono l’unità con cui il sito somma e confronta: Atlante, schede, atti ed eventi. Pagine: `/zone` e `/zone/:id`.

**Stato: proposta.** Nomi e confini sono del progetto, non del Comune. Edizione 1.0, 29 dicembre 2026.

## Perché un catalogo nostro

Non abbiamo trovato una suddivisione ufficiale in quartieri con i confini.

- Lo [Statuto comunale](https://dait.interno.gov.it/documenti/statuti/statuto-comune-cz-lamezia-terme.pdf) prevede le circoscrizioni. Nella parte letta, fino all’articolo 77, non ne indica nomi o confini.
- La [sintesi del Piano strutturale](https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/documenti-psc/ra_sintesi_non_tecnica_dic_2012.pdf), a pagina 16, riconosce sette centri storici: Nicastro, Sambiase, Bella, Sant’Eufemia, Sant’Eufemia Vetere, San Pietro Lametino e Zangarona. Non disegna quartieri.
- Le zone OMI dell’Agenzia delle Entrate servono alle quotazioni e sono troppo larghe per descrivere la città.

Se il Comune pubblica una suddivisione, diventa il riferimento e questo catalogo si adegua.

## Tre livelli

1. **Comune storico.** Nicastro, Sambiase e Sant’Eufemia Lamezia, uniti nel 1968. I confini sono le sezioni catastali A, B e C.
2. **Zona.** L’unità di analisi. Una sola per ogni punto del territorio.
3. **Luogo.** Vie, piazze, edifici, contrade e quartieri del repertorio. Un luogo può stare in più zone, con una quota per ciascuna.

Un quartiere non è sempre una zona. Bella, Savutano e Capizzaglie coincidono. San Teodoro sta dentro il centro storico di Nicastro. «Nicastro» copre dodici zone.

## Regole

- **Sezioni intere.** Una zona unisce sezioni di censimento ISTAT 2021 e non ne taglia nessuna. Così residenti, famiglie, case e auto si sommano senza stime.
- **Partizione.** Le 317 sezioni stanno ognuna in una zona sola. La costruzione si ferma se una manca o si ripete.
- **Un pezzo solo.** Ogni zona è un poligono continuo, senza buchi.
- **Confini riconoscibili.** Dove possibile seguono ferrovia, strade principali e margine dell’abitato.
- **Taglia confrontabile.** In città fra 2.000 e 5.500 residenti. Le frazioni possono averne meno.
- **Comune storico.** La zona segue il vecchio confine quando le sezioni lo consentono. Cinque zone restano sotto il 95%: Carrà Cosentino (57% a Nicastro), Capizzaglie (76%), Municipio e ospedale (88%), Piana dell’Amato (90%), Sant’Eufemia Lamezia (91%).
- **Nome.** Prima il quartiere attestato, poi la località, poi la strada o la funzione. Il campo `nomeDa` dice quale.
- **Identificativo stabile.** Se un confine cambia, cambia l’edizione. Un `id` tolto non si riusa.

## Le zone

| Comune storico | Zona | Identificativo | Sezioni | km² | Residenti 2023 |
| --- | --- | --- | ---: | ---: | ---: |
| Nicastro | Nicastro, centro storico | `nicastro-centro-storico` | 13 | 0,4 | 3.141 |
| Nicastro | Nicastro centro | `nicastro-centro` | 14 | 0,5 | 5.424 |
| Nicastro | Stazione e via Indipendenza | `stazione-nicastro` | 9 | 0,6 | 3.080 |
| Nicastro | Bella | `bella` | 8 | 0,5 | 3.528 |
| Nicastro | Stadio e via Miceli | `stadio` | 8 | 0,7 | 3.252 |
| Nicastro | Nicastro alta | `nicastro-alta` | 7 | 3,5 | 2.337 |
| Nicastro | Fronti, Zangarona e Magolà | `fronti` | 15 | 11,2 | 2.464 |
| Nicastro | Via Scarpino | `via-scarpino` | 2 | 0,8 | 2.573 |
| Nicastro | Misà e via del Progresso | `misa` | 3 | 2,2 | 3.432 |
| Nicastro | Via Murat e via Guiscardo | `via-murat` | 2 | 1,7 | 2.817 |
| Nicastro | Via dei Bizantini | `via-dei-bizantini` | 3 | 0,5 | 2.555 |
| Nicastro | Municipio e ospedale | `ospedale` | 8 | 1,2 | 3.391 |
| Nicastro | Capizzaglie | `capizzaglie` | 5 | 6,7 | 3.022 |
| Nicastro | Verità e Lagani | `verita` | 6 | 5,5 | 1.216 |
| Nicastro | Carrà Cosentino | `carra-cosentino` | 10 | 12,1 | 1.413 |
| Nicastro | Piana dell’Amato | `piana-amato` | 17 | 14,5 | 75 |
| Sambiase | Savutano | `savutano` | 5 | 1,2 | 2.881 |
| Sambiase | Rettifilo | `rettifilo` | 4 | 0,9 | 2.175 |
| Sambiase | Sambiase, centro storico | `sambiase-centro-storico` | 5 | 0,4 | 2.786 |
| Sambiase | Sambiase centro | `sambiase-centro` | 8 | 0,5 | 3.397 |
| Sambiase | Sambiase ovest | `sambiase-ovest` | 7 | 0,6 | 2.884 |
| Sambiase | Caronte e Bagni | `caronte` | 9 | 8,8 | 805 |
| Sambiase | Gabella e Bucolia | `gabella` | 13 | 7,2 | 936 |
| Sambiase | Acquafredda e San Minà | `acquafredda` | 13 | 14,9 | 848 |
| Sambiase | Acquadauzano e Mitoio | `acquadauzano` | 21 | 11,2 | 551 |
| Sant’Eufemia Lamezia | Sant’Eufemia Lamezia | `sant-eufemia` | 26 | 2,2 | 3.042 |
| Sant’Eufemia Lamezia | Marinella e Bellafemmina | `marinella` | 20 | 9,6 | 1.677 |
| Sant’Eufemia Lamezia | Sant’Eufemia Vetere e Bosco Amatello | `sant-eufemia-vetere` | 23 | 7,5 | 1.011 |
| Sant’Eufemia Lamezia | Aeroporto | `aeroporto` | 4 | 5,3 | 47 |
| Sant’Eufemia Lamezia | Area industriale | `area-industriale` | 15 | 17,8 | 98 |
| Sant’Eufemia Lamezia | San Pietro Lametino | `san-pietro-lametino` | 14 | 10,3 | 382 |

La definizione, con la descrizione e l’elenco delle sezioni, è in [`zone_analisi_lamezia.json`](../../data/processed/territorio/zone_analisi_lamezia.json). È l’unico file da modificare a mano.

## Come si leggono i dati

- **Censimento.** Somme esatte delle sezioni. Le quote si calcolano sulle somme, non sulla media delle sezioni.
- **Sotto i 300 residenti** le percentuali non compaiono: Aeroporto, Area industriale, Piana dell’Amato.
- **Variazione 2021–2023.** Alcuni salti sono ampi, come Marinella e Bellafemmina (+29%). Il censimento permanente unisce registri e indagini campionarie: su aree piccole il valore oscilla.
- **Atti, cronaca, incidenti.** Ogni fatto vale uno. Si divide fra i luoghi che nomina, poi ogni luogo fra le sue zone: superficie per le aree, lunghezza per le vie.
- **Nelle schede** un fatto è della zona se il suo luogo ci sta almeno per metà. Gli altri vanno sotto «Anche in altre zone». Una via conta se almeno il 5% del tracciato è nella zona.
- **Tutta la città.** Gli atti che riguardano l’intero comune, o un luogo senza perimetro, non compaiono nelle schede.
- **Fuori.** Quotazioni OMI, sezioni elettorali e luce notturna hanno tessere proprie. Non si riportano sulle zone.

## Le vie seguono il tracciato

Le coordinate dei civici nell’ANNCSU non bastano. Nell’edizione del 2 giugno 2026 le 329 vie con lo stesso identico nome in OpenStreetMap hanno 11.796 accessi con coordinate: solo il 45% cade entro 150 m dalla via. Via delle Terme risultava per il 42% nella zona di via Murat.

Ora, in ordine:

1. il tracciato OpenStreetMap con lo stesso nome (409 vie, anche con un nome abbreviato);
2. il perimetro della piazza;
3. i civici dentro l’inquadratura verificata della via;
4. i civici, se sono almeno otto e nove su dieci stanno vicini. Sulle vie controllabili questa regola indovina tre volte su quattro;
5. nessuna posizione.

Il confronto fra i nomi ignora accenti e differenze fra via e viale. Un nome abbreviato vale solo se in città ce n’è uno soltanto.

## File pubblici

- [`zone-di-analisi.geojson`](../../artifacts/lamezia-trasparente/public/data/atlante/zone-di-analisi.geojson): confini e dati sommati, WGS84.
- [`zone-sezioni.csv`](../../artifacts/lamezia-trasparente/public/data/atlante/zone-sezioni.csv): la zona di ogni sezione ISTAT.
- `zone.json`: la versione leggera usata dalle pagine, con la quota di ogni luogo.

Ontologia: `lt:AnalysisZone`, sottoclasse di `lt:PlaceIdentity`, in [`territory.ttl`](../../artifacts/lamezia-trasparente/public/semantic/territory.ttl). `lt:composedOfCensusSection` lega la zona alle sue sezioni, `lt:analysisZone` un luogo alle sue zone.

## Aggiornare

```bash
node scripts/build-atlante.mjs
```

Test: `src/lib/atlante/zone.test.ts`, `src/pages/zone/zone.test.tsx`.
