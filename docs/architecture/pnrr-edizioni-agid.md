# PNRR · confronto delle edizioni AgID / ReGiS

Il [Cruscotto Italia](https://cruscotto-italia.dati.gov.it/data/pnrr/079160.json) di AgID (CC BY 4.0, fonte Italia Domani / Sistema ReGiS) il 29 dicembre 2026 espone l'estratto comunale ISTAT 079160 del **16 novembre 2026**. L'originale JSON restituito con HTTP 200 misura 18.089 byte; SHA-256 `34629397bd87f26d749c327fbd4c6304e786a47b6cf59b5aaead304e777ec6ca`. Il confronto usa anche la copia originale del 13 giugno, già verificata il 24 dicembre (18.066 byte; SHA-256 `84731557b08a6053988e2a2b362754be5c58b71c1eaab2bd15a3c898474b320c`).

| Indicatore della fonte | 13 giugno | 16 novembre |
|---|---:|---:|
| CUP univoci | 20 | 20 |
| Stati indicati come conclusi | 3 | 5 |
| Stati indicati come in corso | 17 | 15 |
| Quota finanziamento PNRR | €46.385.340 | €42.370.763 |
| Finanziamento complessivo | €57.879.654 | €54.506.681 |

Riscontrati tutti i CUP, soggetto attuatore Comune e quadrature di stati e importi con i KPI della fonte. Nessun CUP aggiunto o rimosso; 13 CUP hanno almeno un campo mutato. Due sono ora indicati dalla fonte come conclusi: C83I22000170006 (data fine effettiva 13 agosto 2026) e C88C22000350006 (26 agosto 2026). Non è una verifica indipendente di conclusione dei lavori o collaudo.

Le variazioni economiche riportate dalla fonte riguardano C81B21003520001 (quota PNRR da €8.645.132 a €4.630.555; globale da €10.374.159 a €6.359.581) e C82C22000050006 (globale da €2.568.500 a €3.210.105). Altri cambiamenti riguardano date e fasi, tra cui due iter che la fonte indica ora come stipula da avviare. Non inferire cause, revoche o regressioni amministrative; non sovrascrivere le schede comunali.

**Perimetri distinti.** Al controllo del 29 dicembre i 20 CUP dell'estratto coincidono con quelli di giugno; 18 sono nel feed comunale da 30, mentre C34H22000290006 e C51J25003200006 sono presenti solo nell'estratto AgID. Il [confronto perimetri precedente](pnrr-perimetri.md) resta datato 13 giugno perché usa anche l'archivio nazionale originario per la verifica. I [pagamenti](pnrr-pagamenti.md) sono ancora dell'edizione 13 giugno e non sono aggiornati da questo nuovo estratto. Non cambiano i valori pubblicati dei pagamenti, gli importi delle schede comunali, i dati OpenCUP, lo stato degli atti e le date di verifica delle altre fonti. I 20 CUP sono quelli dell'ente attuatore, non un censimento territoriale completo.

Il file `artifacts/lamezia-trasparente/src/data/generated/pnrrAgidEdition.json` conserva la proiezione delle due edizioni, i 20 CUP e gli scostamenti per campo. La pagina PNRR indica la data della fonte separata e quanti progetti essa classifica come conclusi quando segnala le schede OpenCUP non aggiornate. Il collegamento JSON AgID rimanda alla copia corrente del fornitore e può cambiare dopo la data documentata; verificare l'edizione prima di usarla.

Rigenerazione con le due copie originali locali:

```sh
python3 scripts/pnrr/confronta_edizioni_agid.py giugno.json novembre.json > artifacts/lamezia-trasparente/src/data/generated/pnrrAgidEdition.json
python3 scripts/pnrr/test_confronta_edizioni_agid.py
```

Per una nuova edizione, verificare provenienza, data, perimetro, identificativi, somme, stati e differenze rispetto alla precedente prima di sostituire la proiezione. La pubblicazione non implica un aggiornamento automatico della sorgente.
