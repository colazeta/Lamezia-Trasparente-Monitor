# Cruscotto Italia · confronto contratti e opere (29 dicembre 2026)

Primo estratto di audit per #430, separato dai registri locali. [Dashboard comunale AgID, ISTAT 079160](https://cruscotto-italia.dati.gov.it/comune.html?istat=079160) e relativo [JSON](https://cruscotto-italia.dati.gov.it/data/dashboard/079160.json), HTTP 200, 552.729 byte, SHA-256 `6eb3feb2ccb8c38e04fa7e1f6837544b97ef65e3a37e46820f8144bf10a053cd`, generazione dashboard 29 dicembre 2026 10:06:38 UTC, ETL 0.3.0. Questa data non è la data delle fonti originarie. La pagina del fornitore attribuisce sia BDNCP sia BDAP MOP con licenza CC BY 4.0.

## Contratti: benchmark aggregato, non elenco CIG

Fonte primaria ANAC / BDNCP, dataset aggiudicazioni e CIG, aggregazione AgID. Comune di Lamezia Terme come stazione appaltante. Finestra 1 dicembre 2025–30 novembre 2026, prima aggiudicazione rappresentata 2 dicembre 2025, ultima 25 novembre 2026.

- 91 aggiudicazioni incluse, €17.242.804,12, 64 CPV. Verificate le somme delle 64 categorie (conteggio e importo).
- Zero esclusioni secondo la regola di soglia propria del fornitore: non significa assenza di irregolarità o anomalie.
- Non sono disponibili i singoli CIG nel sottoinsieme aggregato; non è possibile certificare le schede locali o completare il censimento. Le fonti, la finestra, il perimetro e le fasi dei contratti locali restano distinti; non confrontare direttamente i totali con pagamenti o importi di gara. L'origine federata non ripristina la fonte ANAC individuale degradata.

## Opere: audit per identità CUP

Fonte primaria [BDAP MOP — Progetti Opere Pubbliche - Totale](https://bdap-opendata.rgs.mef.gov.it/), copia del fornitore scaricata il 5 novembre 2026. Comune titolare secondo codice fiscale dell'ente e ISTAT: 93 righe, 87 CUP distinti, 6 CUP con due righe differenti nei campi finanziari. Tutte le 93 righe riportano stato CUP ATTIVO. 93 date di fine validità sono `9999-12-31`, 81 valori di costo effettivo e 69 di costo previsto sono zero.

Nel [codice ETL AgID](https://github.com/AgID/cruscotto-italia/blob/250df04201aadb378a77f5893cdbbdc6bc5a67ea/etl/sources/bdap.py) consultato, il filtro storico denominato `only_2025` include CUP attivi di ogni anno e quelli non attivi con inizio validità dal 2023; estrae *stato e date di validità CUP*, non lo stato di cantiere, conserva righe multiple e converte i null economici in zero. La versione live non ha un commit esplicitato, quindi questa è la semantica del codice esaminato, non una certificazione dell'intera ETL storica. Non sommare € o interpretare le righe multiple senza riconciliare il significato dei dati originari.

Confronto con main `6a32fbc378f1d6ec0e540b70dcfc5f6e77a81ced`: 39 CUP valorizzati nelle 57 opere del programma 2026–2028, 5 nelle 22 voci acquisti, 30 CUP nel censimento PNRR comunale. Risultato: 7 associazioni esatte CUP–CUI con le opere del programma, nessuna con gli acquisti o le 30 schede PNRR. Gli altri 80 CUP non compaiono **nei tre insiemi confrontati**; non significa che siano assenti dall'intero portale. Non inferire lacune amministrative o nuove opere autorizzate.

| CUP | CUI nel programma locale |
|---|---|
| C81B21012030001 | L00301390795202100002 |
| C81H14000220001 | L00301390795201900008 |
| C84J22000090009 | L00301390795202200003 |
| C85E22000260009 | L00301390795202200005 |
| C86F22000160009 | L00301390795202200004 |
| C87B22000120009 | L00301390795202200002 |
| C87G24001540001 | L00301390795202500004 |

Il file di audit conserva i 64 aggregati CPV e gli 87 identificativi con molteplicità, campi in disaccordo e associazioni CUP–CUI. Nessuna importazione di descrizioni, costi, informazioni individuali, geografie o stati operativi BDAP; nessuna modifica dei dati locali o del frontend. Limite strutturale da risolvere prima di aggregare o esporre nuovi indicatori. Riuso attribuito al fornitore e alle fonti originarie.

Riproduzione con le copie JSON originali e i due registri al commit sopra:

```sh
python3 scripts/cruscotto/confronta_contratti_opere.py dashboard-079160.json programma.json pnrr-comune.json > data/curated/cruscotto/contratti-opere-2026-12-29.json
python3 scripts/cruscotto/test_confronta_contratti_opere.py
```

Per una nuova edizione controllare i dati originari, non solo il timestamp di generazione del dashboard. Il prossimo passaggio è riconciliare i 6 CUP multi-riga con la fonte BDAP primaria, poi analizzare le 80 identità non comprese nei registri confrontati. Nessun aggiornamento automatico o pubblicazione UI è implicato da questo audit.

Riconciliazione tecnica del 31 dicembre 2026: il confronto è stato riprodotto sulla proposta di aggiornamento delle evidenze del programma 2026–2028 (22 acquisti, otto riscontri divenuti diretti), senza una nuova acquisizione del dashboard. L'unica differenza nel JSON di audit è l'impronta del programma locale, `3901b17942811aa672aae83fffb8edc8911bdcfa354be3750dde91ab4097f7ed`. Restano identici tutti i risultati e i limiti dell'audit; la proposta non attesta una pubblicazione o una verifica delle fonti BDAP originarie.
