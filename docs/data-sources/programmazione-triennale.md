# Programma triennale 2026-2028: lavori e acquisti

Il file `data/curated/programmazione/programmazione-2026-2028.json` riporta i
lavori pubblici e gli acquisti di beni e servizi che il Comune di Lamezia Terme
prevede per il 2026-2028. Lo legge la pagina `/programmazione/`.

- **Stato:** verificato sulle fonti indicate, con i limiti descritti sotto.
- **Ultima verifica:** lavori 24 dicembre 2026; acquisti 29 dicembre 2026.
- **Contenuto:** 57 lavori e 22 acquisti, uno per codice CUI.

## Fonti

| Contenuto | Documento | Atto |
| --- | --- | --- |
| Lavori, versione corrente | [Albo pretorio, allegato LP003013907952026002](https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/296233), scheda D | Giunta 316 del 21/12/2026 |
| Lavori, versione di aprile | [LP003013907952026001](https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/lavori-pubblici/lp003013907952026001.pdf), scheda D | Giunta 43 del 13/02/2026, [Consiglio 34 del 15/04/2026](https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2026/1094/) |
| Acquisti, versione integrata | [Piano degli acquisti](https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2026/987/DOC_2026_987_Piano_degli_acquisti2026_2028.pdf), scheda H | Giunta 110 del 13/04/2026 |
| Acquisti, prima versione | [Delibera 45](https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/dup/2026-2028/dg-45_2026_.pdf), scheda H | Giunta 45 del 13/02/2026 |

La pagina dell'albo con la variazione è pubblicata fino al **5 gennaio 2027**.
Il PDF non è nel repository. La copia originale dei lavori è stata conservata
separatamente il 24 dicembre 2026 (11 pagine, 96.074 byte, SHA-256
`af47afc0ac4b91b2196f02f7bebf260cbe517a0836fe68a9d95191f9a7f393a8`).

## Totali ufficiali

Importi in euro. La somma delle righe coincide al centesimo.

| | 2026 | 2027 | 2028 | Dopo il 2028 | Totale |
| --- | ---: | ---: | ---: | ---: | ---: |
| Lavori | 95.835.167,51 | 96.584.165,79 | 4.819.605,08 | – | 197.238.938,38 |
| Acquisti | 15.654.621,28 | 4.688.812,68 | 6.777.076,68 | 552.500,00 | 27.673.010,64 |

## Che cosa cambia con la variazione di dicembre

Rispetto al programma di aprile i lavori passano da 54 a 57 e il totale sale di
4.530.418,51 euro.

- `202600006`: percorsi e aree pedonali collegati al trasporto pubblico,
  4.000.000 euro.
- `202600009` e `202600010`: opere supplementari per gli asili nido Estia e
  Nike, 267.779,01 e 262.639,50 euro. Codici e importi coincidono con quelli già
  registrati in `pnrrNurseryExteriorProjects.ts` (Giunta 302 e 303 del 7/12/2026).
- `202400003` e `202400004`: cambia il responsabile del progetto.

Il campo `change` vale `nuovo` o `responsabile`. Le schede ufficiali hanno una
colonna per gli interventi aggiunti o variati, ma è vuota: il campo deriva dal
confronto fra le due versioni.

## Come sono state verificate le righe

- **Lavori:** codici, responsabili, anni e importi letti sulle pagine originali.
  L'elenco annuale 2026 (scheda E) conferma i 26 lavori con avvio nel 2026.
- **Acquisti con `check: "originale"`:** tutte le 22 righe lette sulle pagine
  originali 6 e 7 della scheda H, recuperata il 29 dicembre 2026 (8 pagine,
  633.525 byte, SHA-256
  `35917e7496c8683b5be32645be0fb1e2798368e998553bf57ac2e955ff972f0d`).
  Gli otto lotti Digital Land da 6.668.380,60 euro, prima a doppio riscontro,
  hanno ora conferma diretta di CUI, CUP, CPV, titolo sintetico, anni e importi.
  Le 22 righe coincidono al centesimo con il totale originale della scheda.
  Il refuso `CUC REGGIO CALBRIA` al lotto 7 è riconciliato dal codice AUSA
  `0000235089`, senza alterare la denominazione normalizzata. La differenza
  di un centesimo tra testo della delibera e scheda per il lotto 10 resta
  segnalata. Nessun campo economico o collegamento è stato modificato.

## Campi da leggere con attenzione

- `title` è una sintesi redazionale. Il testo ufficiale è alla pagina `page` del
  documento: variazione di dicembre per i lavori, versione integrata per gli
  acquisti.
- `projectLead` è il responsabile unico del progetto indicato nelle schede, cioè
  un ruolo d'ufficio. Non indica responsabilità per ritardi o esiti.
- `cup` manca in 18 lavori e 10 acquisti: la scheda non lo riporta.
- `links.cigs` collega i contratti tramite il CUP. Lo stesso CUP può riguardare
  più lotti: non attribuisce un CIG a una singola riga.
- `links.relatedProjectCup` indica un progetto collegato con un CUP diverso.

## Limiti

- Il programma indica una previsione. Non prova gara, contratto o spesa.
- La variazione è adottata dalla Giunta. Al 1° gennaio 2027 la delibera
  consiliare di approvazione non risulta pubblicata all'albo pretorio. Due
  resoconti di stampa del 28 dicembre 2026 riferiscono l'approvazione della
  proposta n. 2811 nella seduta del Consiglio dello stesso giorno, senza
  indicarne il numero di delibera. Lo stato resta adottata. L'aggiornamento
  2025-2027 seguì entrambi i passaggi: Giunta 244 del 15/09/2025 e Consiglio
  80 del 07/11/2025.
- Per San Teodoro, lotti 4 e 8, gli importi differiscono dalla pagina PNRR del
  Comune. La differenza è nel campo `note` e va verificata.
- L'elenco può non comprendere tutti i lavori sotto 150.000 euro e gli acquisti
  sotto 140.000 euro: la legge non obbliga a inserirli.

## Aggiornamento

L'aggiornamento è manuale. Va fatto quando il Comune pubblica una nuova delibera
sul programma, di solito in Amministrazione trasparente o all'albo pretorio.

1. Confronta la nuova scheda con il file, codice CUI per codice CUI.
2. Aggiorna `works` o `purchases`, `officialTotals`, `sources` e `verifiedAt`.
3. Verifica che le somme per anno coincidano con i totali ufficiali.

## Affidamenti del 2026 e programma

Il file `data/curated/programmazione/affidamenti-2026.json` confronta le gare e
gli affidamenti del Comune con data 2026 con i programmi dal 2024. Alimenta la
vista «Fuori programma» di `/programmazione/`.

- **Dati ANAC:** `data/public/contracts/anac-bdncp/latest.json`, letto fino al
  21 dicembre 2026. Non copre tutti gli affidamenti del Comune.
- **Programmi letti:** lavori 2024-2026, 2025-2027 e 2026-2028; acquisti
  2024-2026 (versione iniziale adottata dalla Giunta 93 del 21/03/2024),
  2025-2027 e 2026-2028. Per l’edizione adottata del 2024, si vedano la
  [verifica documentale](fonti-affidamenti-2026.md) e le
  [21 voci normalizzate](../../data/curated/programmazione/acquisti-2024-2026-originale.json).
  L'elenco ufficiale delle deliberazioni attesta l'approvazione del DUP (Consiglio 8 del 22/04/2024), ma non l'identità delle schede acquisti con quelle adottate. Il repertorio lavori indica una prima variazione approvata il 30/07/2024 e una seconda adottata il 20/12/2024. [Fonti, riferimenti e limiti di questa verifica](fonti-affidamenti-2026.md#variazioni-del-programma-lavori-20242026): il testo consiliare finale, gli allegati degli acquisti e le schede delle variazioni lavori non sono stati verificati in questo confronto.
  Non sono emersi CUI o CUP esatti comuni alle 65 voci fuori programma;
  il confronto non dimostra l’assenza da tutte le edizioni. Il 1° gennaio 2027
  la rilettura dell’allegato dalla pagina municipale ha confermato i tre
  SHA-256 già documentati e tutte le 21 righe: nessuna nuova edizione.

| Esito del confronto | CIG |
| --- | ---: |
| Collegati a un programma per CUP, CUI o oggetto | 44 |
| Senza una voce nel programma | 65 |
| Con collegamento da verificare, esclusi dalla pagina | 2 |
| Annullati | 2 |
| **Totale nei dati letti** | **113** |

Le 65 voci valgono 5.159.432,98 euro:

| Gruppo | Voci | Valore dei lotti |
| --- | ---: | ---: |
| Oltre soglia | 2 | 3.123.043,96 |
| Sotto soglia | 59 | 1.767.290,63 |
| Somma urgenza | 4 | 269.098,39 |

### Regole usate

- **Soglie:** 150.000 euro per i lavori e 140.000 per servizi e forniture, IVA
  esclusa (art. 37 e art. 50, comma 1, d.lgs. 36/2023). Sotto queste soglie il
  programma non è obbligatorio.
- **Somma urgenza:** un lavoro non programmato è ammesso quando dipende da eventi
  imprevedibili o calamitosi (allegato I.5, art. 5, comma 11). Il gruppo contiene
  solo gli affidamenti che la citano nell'oggetto.
- **In house:** la manutenzione degli immobili comunali (`B9DAB540E8`) risulta
  collegata al piano acquisti 2025-2027.
- **Collegamento per oggetto:** usato solo quando mancano CUP e CUI. Riguarda otto
  CIG, elencati in `coverage.linked` con il codice della voce corrispondente.

### Limiti

- L'assenza dal programma non prova un'irregolarità.
- Un affidamento piccolo può dipendere da una voce più grande senza dichiararlo.
- `lotValue` è il valore del lotto o dell'affidamento, non la spesa pagata.
- `lotValue` è vuoto per piazza Mazzini (`BDE48B3FEE`): ANAC riporta 4,20 euro.
- `title`, `field` e `group` sono classificazioni redazionali.

### Come aggiornarlo

L'aggiornamento è manuale. I nuovi CIG acquisiti dai dati ANAC non entrano da soli
nella pagina.

1. Estrai dai dati ANAC i CIG con data 2026 non ancora presenti nel file.
2. Cerca CUP, CUI e poi l'oggetto nei programmi letti.
3. Aggiungi ogni CIG a uno solo fra `linked`, `outsideProgramme`, `toVerify` e
   `cancelled`, poi aggiorna `records` e `readUntil`.
4. Esegui `programmazione.test.tsx`: controlla totali, gruppi e titoli della pagina.
