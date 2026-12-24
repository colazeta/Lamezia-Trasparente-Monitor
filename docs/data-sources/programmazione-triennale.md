# Programma triennale 2026-2028: lavori e acquisti

Il file `data/curated/programmazione/programmazione-2026-2028.json` riporta i
lavori pubblici e gli acquisti di beni e servizi che il Comune di Lamezia Terme
prevede per il 2026-2028. Nessuna pagina del sito lo usa ancora.

- **Stato:** verificato sulle fonti indicate, con i limiti descritti sotto.
- **Ultima verifica:** 24 dicembre 2026.
- **Contenuto:** 57 lavori e 22 acquisti, uno per codice CUI.

## Fonti

| Contenuto | Documento | Atto |
| --- | --- | --- |
| Lavori, versione corrente | [Albo pretorio, allegato LP003013907952026002](https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/296233), scheda D | Giunta 316 del 21/12/2026 |
| Lavori, versione di aprile | [LP003013907952026001](https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/lavori-pubblici/lp003013907952026001.pdf), scheda D | Giunta 43 del 13/02/2026, [Consiglio 34 del 15/04/2026](https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2026/1094/) |
| Acquisti, versione integrata | [Piano degli acquisti](https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2026/987/DOC_2026_987_Piano_degli_acquisti2026_2028.pdf), scheda H | Giunta 110 del 13/04/2026 |
| Acquisti, prima versione | [Delibera 45](https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/dup/2026-2028/dg-45_2026_.pdf), scheda H | Giunta 45 del 13/02/2026 |

La pagina dell'albo con la variazione è pubblicata fino al **5 gennaio 2027**.
Il PDF non è nel repository: va salvato prima di quella data.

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
- **Acquisti con `check: "originale"`:** 14 righe lette sulla pagina originale.
- **Acquisti con `check: "doppio riscontro"`:** 8 righe Digital Land confrontate
  fra testo della delibera, scheda e totali, non sulla pagina originale.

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
- La variazione è adottata dalla Giunta. Non è stato verificato se il Consiglio
  l'abbia approvata. L'aggiornamento 2025-2027 seguì entrambi i passaggi: Giunta
  244 del 15/09/2025 e Consiglio 80 del 07/11/2025.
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
