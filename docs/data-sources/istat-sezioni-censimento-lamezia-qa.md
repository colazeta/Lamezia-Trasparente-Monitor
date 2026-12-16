# QA ISTAT sezioni censuarie - Lamezia Terme

Data controllo: 2026-06-20.
Aggiornamento audit pubblico: 2026-06-26.
Aggiornamento indicatori: 2026-06-29.
Aggiornamento rapporti e densita': 2026-07-04.

Nuova acquisizione e verifica topologica del 12 dicembre 2026. La [verifica incrociata](#verifica-incrociata-delle-sezioni-nel-2021-e-nel-2023) documenta anche il 2021.

## File controllati

- GeoJSON processato: `data/processed/territorio/istat_sezioni_censimento_lamezia.geojson`.
- Metadati: `data/processed/territorio/istat_sezioni_censimento_lamezia.metadata.json`.
- Dizionario indicatori: `data/processed/territorio/istat_indicator_dictionary.json`.

## Sintesi degli indicatori 2023

- Sezioni censuarie ISTAT di Lamezia Terme nel GeoJSON pubblico: 317.
- Sezioni con valore `P1` / popolazione residente disponibile: 246, pari al 77,60%.
- Sezioni con valore indicatore `null`: 71, pari al 22,40%.
- Sezioni con `P1` uguale a zero reale: 22. Questi valori restano `0` e non vanno confusi con `null`.
- Popolazione totale sommata sulle sole sezioni con `P1` disponibile: 67.240 residenti.
- Tutte le feature mantengono `istat_municipal_code` uguale a `079160`.
- Tutte le geometrie sono `Polygon`; il controllo tecnico non rileva anelli aperti, coordinate non finite o geometrie mancanti.
- Il dizionario indicatori abilita 15 indicatori pubblici ricavati da campi verificati nel tracciato ufficiale ISTAT 2023 o dalla geometria ISTAT per la sola densita' cartografica. Percentuali e rapporti restano `null` quando il denominatore e' zero, nullo o mancante.

## Null, missing e zero

Nel file processato la differenza e' intenzionale:

- `null`: la sezione ha geometria ufficiale ISTAT, ma non ha un valore 2023 agganciato per l'indicatore pubblicato. Nel frontend deve apparire come "dato non disponibile".
- missing: il campo atteso non esiste nel contratto dati. Questa condizione deve essere trattata come errore di struttura o indicatore non attivabile.
- `0`: il valore e' presente e pari a zero. Nel frontend deve apparire come `0`, non come dato assente.

Per l'indicatore pubblico `popolazione-residente`, i campi controllati sono `indicators_istat_2023.p1` e `indicators_istat_2023.popolazione_totale`. Per gli indicatori percentuali e di rapporto, `null` puo' derivare anche da denominatore pari a zero: in quel caso il numeratore puo' essere presente, ma la quota o il rapporto non vengono calcolati.

## Audit 2021/2023 delle 71 sezioni null

Il controllo pubblico confronta due passaggi distinti della materializzazione:

- base geometrica ISTAT 2021 filtrata sul Comune di Lamezia Terme (`istat_municipal_code: 079160`): 317 sezioni censuarie ufficiali;
- join con le variabili ISTAT 2023 per sezione: 246 sezioni con `matched_istat_2023_variables: true` e valore `P1` disponibile, 71 sezioni con `matched_istat_2023_variables: false` e valore `P1` mantenuto a `null`.

Le 71 sezioni null non sono rimosse dal layer perche' la loro geometria censuaria 2021 resta ufficiale e utile alla lettura territoriale. La mancanza riguarda il valore 2023 agganciato all'indicatore, non la presenza della geometria. Nel GeoJSON pubblico queste sezioni mantengono:

- identificativo di sezione censuaria ISTAT;
- codice comunale ISTAT `079160`;
- geometria `Polygon` valida per il rendering web;
- campi indicatore `p1` / `popolazione_totale` pari a `null`.

Il solo controllo del 2023 non attribuiva una causa ai null. La verifica del 12 dicembre sui file originali è riportata più avanti. Dal solo output pubblico non si puo' stabilire se la mancata corrispondenza derivi da differenze di tracciato, aggiornamenti territoriali, modalita' di pubblicazione delle variabili 2023 o altre scelte statistiche ufficiali. Ogni causa dovra' essere verificata sui file raw ISTAT e, se necessario, con documentazione metodologica ISTAT.

Le 22 sezioni con `P1 = 0` sono un caso diverso: hanno un valore numerico presente e pari a zero. Nel frontend devono apparire come `0`, mentre le 71 sezioni null devono apparire come "dato non disponibile". Null non significa zero.

## Distribuzione delle sezioni senza valore 2023

Le 71 sezioni senza valore `P1` hanno tutte:

- `matched_istat_2023_variables: false`;
- `indicators_istat_2023.p1: null`;
- `indicators_istat_2023.popolazione_totale: null`;
- geometria `Polygon`, come il resto del layer.

Non risultano concentrate in un tipo geometrico specifico, perche' tutte le geometrie del layer sono `Polygon`. Sugli id, invece, molte sezioni senza valore sono in suffissi alti della numerazione censuaria. I principali intervalli consecutivi osservati sono:

- `0791600000393`-`0791600000397` (5 sezioni);
- `0791600000403`-`0791600000406` (4 sezioni);
- `0791600000425`-`0791600000430` (6 sezioni);
- `0791600000434`-`0791600000444` (11 sezioni);
- `0791600000479`-`0791600000482` (4 sezioni);
- `0791600000484`-`0791600000489` (6 sezioni).

Questa concentrazione per id non basta, da sola, a spiegare la causa territoriale o statistica dei null. La verifica dei fogli statistici regionali è documentata più avanti.

## Sezioni fittizie

Le sezioni fittizie con codici del tipo `888888x` e `999999x` non sono presenti nel GeoJSON pubblico. I metadati registrano una geometria fittizia esclusa e una riga fittizia intercettata tra le variabili 2023, entrambe non portate nell'output predefinito.

## Separazione da layer non censuari

Il GeoJSON ISTAT controllato non contiene proprieta' o riferimenti a Zornade, catasto, OMI, CAP, IRPEF o altre basi non censuarie. La base pubblica dell'Atlante resta la sezione di censimento ISTAT. Eventuali layer accessori/non censuari devono restare separati e non possono essere usati per indicatori censuari ISTAT.

## Stato indicatori

Indicatori abilitati nel dizionario pubblico:

- `popolazione-residente`: campo ISTAT `P1`, campo pubblico `popolazione_totale`, unita' `persone`, 246 valori disponibili e 71 `null`.
- `residenti-per-kmq`: formula `P1 / superficie_kmq`, campo pubblico `residenti_per_kmq`, unita' `residenti/kmq`, 246 valori disponibili e 71 `null`. La superficie e' calcolata dalla geometria ISTAT per lettura cartografica web, non da fonti catastali.
- `quota-0-14`: formula `(P14 + P15 + P16) / P1 * 100`, campo pubblico `quota_0_14`, unita' `percentuale`, 224 valori disponibili e 93 `null`.
- `quota-anziani`: formula `(P27 + P28 + P29) / P1 * 100`, campo pubblico `quota_65_piu`, unita' `percentuale`, 224 valori disponibili e 93 `null`.
- `quota-stranieri`: formula `ST1 / P1 * 100`, campo pubblico `quota_stranieri`, unita' `percentuale`, 224 valori disponibili e 93 `null`.
- `famiglie`: campo ISTAT `PF1`, campo pubblico `famiglie_totale`, unita' `famiglie`, 246 valori disponibili e 71 `null`.
- `residenti-per-famiglia`: formula `P1 / PF1`, campo pubblico `residenti_per_famiglia`, unita' `residenti/famiglia`, 221 valori disponibili e 96 `null`.
- `famiglie-per-100-residenti`: formula `PF1 / P1 * 100`, campo pubblico `famiglie_per_100_residenti`, unita' `per 100 residenti`, 224 valori disponibili e 93 `null`.
- `abitazioni`: campo ISTAT `A8`, campo pubblico `abitazioni_totali`, unita' `abitazioni`, 246 valori disponibili e 71 `null`.
- `abitazioni-per-100-famiglie`: formula `A8 / PF1 * 100`, campo pubblico `abitazioni_per_100_famiglie`, unita' `per 100 famiglie`, 221 valori disponibili e 96 `null`.
- `automobili`: campo ISTAT `NA1`, campo pubblico `automobili_totale`, unita' `automobili`, 246 valori disponibili e 71 `null`.
- `auto-per-100-residenti`: formula `NA1 / P1 * 100`, campo pubblico `auto_per_100_residenti`, unita' `per 100 residenti`, 224 valori disponibili e 93 `null`.
- `quota-titoli-terziari`: formula `P90 / P83 * 100`, campo pubblico `quota_titoli_terziari`, unita' `percentuale`, 224 valori disponibili e 93 `null`.
- `occupati-15-64`: campo ISTAT `P101`, campo pubblico `occupati_15_64`, unita' `persone`, 246 valori disponibili e 71 `null`.
- `occupati-15-64-per-100-residenti`: formula `P101 / P1 * 100`, campo pubblico `occupati_15_64_per_100_residenti`, unita' `per 100 residenti`, 224 valori disponibili e 93 `null`. Non e' un tasso di occupazione perche' il denominatore e' la popolazione totale, non la popolazione 15-64.

Il candidato `quota-minori` resta disabilitato: il tracciato ISTAT 2023 usato espone classi quinquennali e non isola la fascia 15-17 anni, quindi una quota minori `<18` non e' materializzata. La quota pubblicata come sicura e' `quota-0-14`.

## Verifica incrociata delle sezioni nel 2021 e nel 2023

Il 12 dicembre 2026 sono stati confrontati i dati ISTAT al 31 dicembre 2021 e al 31 dicembre 2023. Entrambe le rilevazioni usano la geografia 2021. L'unità di confronto è il codice nazionale `SEZ21_ID` su 13 cifre, con prefisso comunale `079160`. Dopo il ripristino degli zeri iniziali e l'esclusione della riga fittizia di ciascun anno, ogni codice è univoco e trova riscontro in una delle 317 geometrie. Nessun dato comunale è stato ripartito fra le sezioni.

### Fonti e tracciati verificati

- [ISTAT, basi territoriali della Calabria](https://www.istat.it/storage/cartografia/basi_territoriali/2021/R18_21.zip) e [dizionario geografico, p. 10](https://www.istat.it/wp-content/uploads/2024/07/Descrizione-dei-dati-Basi-territoriali.pdf#page=10).
- [ISTAT, variabili regionali 2021](https://esploradati.istat.it/databrowser/DWL/PERMPOP/SUBCOM/Dati_regionali_2021.zip). Il file `R18_indicatori_2021_sezioni.xlsx` ha SHA-256 `5d001b25656ce9a284b76567171cf2cb37abe2936c4e4963751f8c3563574233`.
- [ISTAT, variabili regionali 2023](https://esploradati.istat.it/databrowser/DWL/PERMPOP/SUBCOM/Dati_regionali_2023.zip). Il file `Dati_regionali_2023/R18_Calabria_2023_sezioni.xlsx` ha SHA-256 `40de6162994478f85773e71829dd7ec49badbef472e285ce4de855793eb1fa28`.
- I due archivi includono il dizionario `TRACCIATO FILE REGIONALI.xlsx`. La [nota del 9 giugno 2026](https://www.istat.it/wp-content/uploads/2026/03/Nota-Informativa-sezioni-censimento-2023.pdf) conferma la base 2021 e distingue i codici fittizi. Elaborazione Lamezia Trasparente su dati ISTAT, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it) salvo [diversa indicazione](https://www.istat.it/note-legali/).

### Perché le sezioni disponibili cambiano

La [nota ISTAT sulle basi territoriali, § 2.3, p. 5](https://www.istat.it/wp-content/uploads/2024/07/Nota-informativa-Basi-territoriali-2021-1.pdf#page=5) distingue la copertura continua della cartografia dalla diffusione delle righe statistiche, presenti solo quando almeno una variabile è valorizzata. Nel file geografico 2021, 68 sezioni hanno contemporaneamente zero nei quattro campi. Sono esattamente le 68 senza riga nel foglio regionale 2021. L'Atlante conserva le geometrie e restituisce `null` per le quattro misure in assenza della riga statistica. Questa scelta prudenziale usa la corrispondenza dei codici, senza inferire l'assenza di una riga dai numeri riportati nel DBF.

Sulle 249 righe reali del foglio 2021 i quattro campi corrispondono esattamente ai valori del DBF, inclusi gli zeri. Nel 2023 sono disponibili 246 righe reali e 71 geometrie senza riga. Anche per queste ultime il valore resta sconosciuto. Le somme della tabella riguardano le righe disponibili in ciascun anno, esclusa la sezione fittizia.

| Misura | Campo geografico 2021 | Campo statistico | Somma 2021 | Zeri 2021 | Somma 2023 | Zeri 2023 |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Residenti | `POP21` | `P1` | 67.409 | 30 | 67.240 | 22 |
| Famiglie residenti | `FAM21` | `PF1` | 27.302 | 33 | 27.591 | 25 |
| Abitazioni totali | `ABI21` | `A8` | 36.269 | 2 | 36.890 | 4 |
| Edifici a uso residenziale | `EDI21` | `E3` | 15.451 | 2 | n.d. | n.d. |

Il tracciato regionale 2023 verificato non include `E3`. Un edificio può comprendere più abitazioni. I due conteggi non sono intercambiabili.

### Confronti ammessi

Fra le 317 sezioni, 242 hanno una riga in entrambi gli anni, 7 solo nel 2021, 4 solo nel 2023 e 64 in nessuno dei due. Per la differenza assoluta si sottrae il conteggio 2021 da quello 2023 solo quando entrambi sono presenti. Una variazione percentuale richiede inoltre un valore iniziale positivo.

| Misura sulle 242 sezioni comuni | 2021 | 2023 | Differenza | Aumenti | Diminuzioni | Invariate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Residenti | 67.407 | 66.833 | −574 | 88 | 121 | 33 |
| Famiglie residenti | 27.301 | 27.494 | +193 | 82 | 113 | 47 |
| Abitazioni totali | 36.261 | 36.884 | +623 | 115 | 78 | 49 |

Queste differenze descrivono soltanto le sezioni comuni. Per esempio, la sezione `0791600000470` ha 404 residenti nel 2023 e nessuna riga nel foglio 2021. Una crescita di 404 persone sarebbe una deduzione infondata.

La [nota metodologica ISTAT, pp. 2–3](https://www.istat.it/wp-content/uploads/2025/12/Nota-Metodologica-sezioni-censimento-2023_6marzo2026.pdf#page=3) documenta cambiamenti negli archivi catastali e nell'associazione fra famiglie, indirizzi ed edifici. Le differenze possono perciò riflettere anche una diversa localizzazione statistica. Da sole non misurano i trasferimenti di residenza, lo spopolamento o le nuove costruzioni.

## Verifica topologica del 12 dicembre 2026

Il precedente GeoJSON generalizzato superava i controlli di chiusura degli anelli. Con GEOS presentava otto poligoni non validi, corrispondenti alle sezioni 8, 12, 167, 344, 362, 405, 409 e 444. Fra i soli 309 poligoni validi risultavano 395 coppie con area di intersezione superiore a 10⁻¹⁴ gradi quadrati, escludendo contatti di bordo. Questi risultati riguardano il prodotto web, non lo shapefile ISTAT.

Dalla nuova acquisizione dell'archivio Calabria, SHA-256 `7247e32a7ebe691db1cca82091fc04871be5b42f4a53f01b0ec1ea6ce6b3a2b1`, sono state estratte 318 sezioni del comune. È stata esclusa una sezione fittizia. Nelle altre 317, la sezione 12 presenta un vertice condiviso fra anello esterno e anello interno. La ricostruzione degli anelli con `make_valid(method="linework")` è ammessa solo per auto-contatti dell'anello, a tipo di geometria invariato, bordo geometricamente identico e area invariata entro una tolleranza relativa di 10⁻¹². Qualunque altro incrocio blocca il processo.

La semplificazione lavora sul mosaico in EPSG:32633. Un bordo condiviso viene semplificato una sola volta. Il limite esterno è preservato, salvo l'arrotondamento finale a sette decimali. Il controllo operativo richiede una differenza simmetrica fra ciascuna sezione in ingresso e in uscita inferiore o uguale allo 0,5% dell'area originale. Si prova con tolleranza di 2 m, poi 1 m e infine senza semplificazione. È un limite di trasformazione per la visualizzazione, non un'indicazione di precisione degli oggetti a terra.

La prima prova a 2 m è riuscita. Il massimo scarto relativo è dello 0,238%. Il file pubblicabile contiene 317 poligoni validi, 367 anelli, nessun bordo condiviso incoerente e zero coppie sovrapposte. L'unione delle geometrie di partenza presenta una sola lacuna interna corrispondente esattamente alla sezione fittizia esclusa. Le sezioni non vanno utilizzate per ricostruire localizzazioni individuali.

Tutti i campi statistici 2023 coincidono con la precedente versione. La superficie, calcolata prima della semplificazione con lo stesso metodo sferico del materializzatore, differisce di 0,0001 km² in 35 sezioni rispetto alla lavorazione precedente. Cambiano di conseguenza 20 valori di densità. Per misure metriche e attribuzioni di punti usare il dato geografico originale, con il controllo degli anelli e una gestione esplicita dei punti sul confine.

Il controllo di copertura è eseguito sia sul mosaico a pieno dettaglio sia sulle geometrie finali rilette dal GeoJSON. I comandi di riproduzione sono nella [scheda della fonte](istat-sezioni-censimento-lamezia.md).
