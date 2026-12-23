# Segnali sui contratti

Refs #2459. La pagina `/contratti` e il Monitor civico usano le stesse regole (`src/pages/contracts/contractChecks.ts`) e le stesse parole (`signalGuide.ts`).

Un segnale indica che cosa verificare. **Non dimostra irregolarità, favoritismi o responsabilità.** Non esiste un punteggio di rischio: «Con più segnali» conta solo quante regole diverse trovano un riscontro, e i riscontri possono dipendere l’uno dall’altro.

## Regole

I contratti con fonti discordanti, CIG annullato, esito senza aggiudicazione o date sospese restano fuori da tutti i confronti e compaiono solo nella prima regola quando pertinente.

| Codice | Che cosa cerca | Su quali contratti | 21 dic 2026 |
|---|---|---|---|
| `fonti` | Fonti che non concordano, CIG annullati, procedure annullate o revocate | Tutti | 4 su 301 |
| `offerte` | Un solo offerente | Procedure aperte, ristrette e negoziate con numero di offerenti noto | 13 su 21 |
| `termine` | Al massimo 15 giorni tra pubblicazione ANAC e termine per le offerte | Procedure aperte con date note | 8 su 31 |
| `limite` | Valore di gara dal 90% del limite in su | Affidamenti diretti ordinari dal 1° luglio 2023, senza accordi quadro | 14 su 188 |
| `impresa` | Stessa impresa, stessa divisione CPV, gare diverse entro 12 mesi, almeno 40.000 € in tutto | Affidamenti diretti da 5.000 € con impresa identificata | 26 su 100 |
| `ravvicinati` | Stesso CUP, gare diverse entro 30 giorni | Affidamenti diretti con CUP. Lavori con lavori, servizi con servizi e forniture | 7 su 51 |
| `modifiche` | Varianti, modifiche o proroghe datate | Contratti con firma o esecuzione documentata | 12 su 103 |
| `avvio` | Avvio o consegna oltre 60 giorni prima della firma | Contratti con entrambe le date | 9 su 19 |
| `importi` | Stesso importo in due gare dello stesso giorno, o alla stessa impresa entro 30 giorni. Importi sotto 100 € | Aggiudicazioni con importo | 9 su 212 |
| `valore` | Valore statisticamente fuori scala | Almeno 10 lotti confrontabili per CPV, anno e procedura | nessun gruppo confrontabile |

In tutto 83 contratti hanno almeno un segnale, 18 ne hanno più di uno.

## Riferimenti normativi

Verificati il 23 dicembre 2026 sul testo vigente del D.Lgs. 36/2023.

- **Limite**: art. 50, comma 1, lettere a) e b). Affidamento diretto sotto 150.000 € per i lavori e sotto 140.000 € per servizi e forniture.
- **Impresa**: art. 49. Rotazione degli affidamenti, con deroghe motivate (comma 4) e senza obbligo sotto 5.000 € (comma 6).
- **Termine**: art. 71. Trenta giorni, che possono scendere a quindici per urgenza motivata.

Le soglie del 90%, dei 60 giorni, dei 12 mesi e dei 40.000 € sono scelte editoriali per limitare il rumore. Non sono limiti di legge.

## Imprese

I nomi vengono dagli archivi ANAC degli aggiudicatari già usati nella pagina Fornitori (`incarichimetroAwards.json`, vedi [riscontri-fornitori.md](riscontri-fornitori.md)). Un nome si mostra solo se la data di aggiudicazione coincide con quella corrente. Copre 138 contratti su 301. Restano fuori professionisti e ditte individuali: un nome assente non è un’anomalia. Nel file pubblico `segnali.json` non compaiono nomi.

## Correzione degli importi

- In due gare ANAC riporta su ogni lotto il totale aggiudicato (`CONSIP_RDO_5503882`, 7 lotti; `CONSIP_RDO_5638614`, 3 lotti). Se tutti i lotti sono noti e la somma dei loro valori coincide con quel totale, ogni lotto conta per il proprio valore. La scheda lo dichiara.
- I CIG annullati non entrano nelle somme. Uno di essi era stato sostituito da un nuovo CIG per lo stesso acquisto.

Il totale delle aggiudicazioni passa da 55.509.782,20 € a 51.769.029,58 €: 859.905,50 € per i lotti ripetuti e 2.880.847,12 € per i CIG annullati.

## Limiti noti

- Dati ANAC parziali e in ritardo. Il numero di offerenti è noto per poche gare.
- La pubblicazione registrata da ANAC può seguire quella del bando: i giorni disponibili possono essere di più.
- Avvio e firma possono riguardare prestazioni diverse dello stesso CIG, soprattutto negli accordi quadro.
- Varianti e proroghe si vedono solo se l’atto è stato raccolto.
- La pagina Fornitori somma ancora i CIG annullati.

## Prima di cambiare una regola

Rigenerare l’indice, leggere uno per uno i nuovi riscontri confrontandoli con la scheda ANAC e l’atto, aggiornare questa tabella. Aggiungere un test per il caso che deve scattare e per quelli che non devono.
