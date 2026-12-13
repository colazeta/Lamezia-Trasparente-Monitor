# Contracts ingestion

This directory contains the source acquisition, normalisation and QA layers used to enrich the civic contract dossiers with public procurement data.

Current source-backed layers include:

- ANAC/BDNCP CIG acquisition for the monitored contract perimeter;
- ANAC `Aggiudicazioni` enrichment for award outcome fields and reported tenderer counts;
- OCDS Cardinal readiness checks that remain gated until their minimum source fields are available;
- ANAC `Partecipanti` and `Aggiudicatari` operator-identity ingestion, kept as separate datasets and relations;
- fixture-based and dry-run utilities retained for parser and source-discovery validation.

The operator sync is available through:

```bash
pnpm run contracts:anac-operators-sync
```

It discovers the official ANAC dataset resources through CKAN, falls back only to the canonical ANAC HTTPS archive path, streams the CSV, keeps only tracked CIGs and writes separate snapshots under:

- `data/public/contracts/anac-participants/latest.json`
- `data/public/contracts/anac-awardees/latest.json`

Operator identity rules are intentionally conservative: a valid source-backed fiscal identifier can form an `operatorKey`; a company name alone cannot. Participant and awardee roles are never merged, and group membership/role information is retained when published by ANAC.

See `docs/contracts/anac-operator-identity.md` for the detailed contract, provenance and limitations.

Out of scope for these scripts:

- no scraping of dynamic ANAC pages;
- no inference of absent operator identifiers, bids, bid prices or bid statuses;
- no automatic equivalence between the local `Contract.supplier` field and an ANAC awardee;
- no public risk score derived from operator recurrence;
- no claim that CIG-level open data complete the procurement or public-works lifecycle.

New source integrations should preserve source provenance, fail closed on incompatible schemas, keep missing values explicit and avoid presenting screening signals or descriptive recurrence as evidence of wrongdoing.

## Municipal CIG register

The existing ANAC BDNCP sync workflow checks the tracked CIGs and then runs
`pnpm contracts:anac-authority-sync` twice a day. The latter discovers procedures
independently of the historical Albo, matching the contracting authority's tax
identifier `00301390795` against public procurement data released for reuse by
[ANAC](https://dati.anticorruzione.it/opendata/dataset/cig).
It reads only official HTTPS archives, preferring CSV resources in the catalogue.
For missing catalogue entries it also tries the official monthly download
`https://dati.anticorruzione.it/opendata/download/dataset/cig/filesystem/YYYYMM01-cig_csv.zip`
through the current month, carrying the refresh window across New Year.
An update file may contain older procedures. A missing file, unavailable catalogue
or unsuccessful acquisition cannot certify a year or erase previously acquired CIGs.
The initial catch-up used 12 attempted months for the municipality and nine
successful archives for the tracked CIGs. Normal runs revisit recent archives
and use the remaining per-run allowance for gaps.

Each CIG retains the archive URL, period and acquisition time. The public projection
links the municipal acts by exact CIG and shows the value of the lot separately
from awards and expenditure. The register and the three home links are generated
from the same dataset during the web build. The authority scan excludes names and
identifiers of individual tenderers as dedicated fields. Check free-text subjects
for extraneous personal information before publication.

A successful scan with material changes proposes the two validated snapshots
on a dedicated `data/refresh-anac-census-*` branch. A failed PR request leaves
the proposal for review. Check the run, its diff against main, municipality,
coverage, fiscal identifiers, titles and test results before opening or merging
the corresponding PR. Preserve the last valid data if verification fails.
Never replace the register with an older diagnostic snapshot.

## Schede per singolo CIG e atti precedenti

Il registro parte dai CIG dell’Albo pretorio. Il censimento dei contratti comunali integra l’elenco. `pnpm contracts:anac-sync` legge anche le [schede ANAC](https://api.anticorruzione.it/apicig/1.0.0/getSmartCig/9149490DFD) mediante `getSmartCig/{CIG}`. L’acquisizione interroga al massimo 48 codici per ciclo, alternando le nuove schede e quelle già raccolte. Si ferma in caso di limitazione delle richieste. I CIG rilevati per la prima volta dal censimento successivo entrano dal ciclo seguente. I risultati passano per la normale proposta di aggiornamento e revisione. La pubblicazione richiede anche il superamento dei controlli sul censimento comunale.

La prima acquisizione del 12 dicembre 2026 ha coperto tutto l’elenco disponibile. Per le acquisizioni successive `cigDetails.records` in `anac-bdncp/latest.json` conserva la data della versione acquisita che ha modificato i dati. Un tentativo a vuoto non aggiorna questa data. La disponibilità del servizio e la completezza delle schede possono variare. Un codice non trovato resta ricercabile tramite gli atti disponibili. La risposta HTTP da sola non basta. `OK` e `NOKSN` devono contenere il bando del CIG richiesto, il Comune come stazione appaltante o una delega verificata. Per Calvario, in assenza del campo di delega, la combinazione di stazione, CIG e CUP deve coincidere con quella del [bando pubblicato per conto del Comune](https://amministrazionetrasparente.cittametropolitana.rc.it/page/524/details/402736/pn-per-conto-del-comune-di-lamezia-terme-pnrr-m2c4-inv-22-intervento-di-messa-in-sicurezza-del-territorio-a-rischio-idrogeologico-mediante-regimentazione-idraulica-della-localita-calvario-cup-c87b20000610001.html) e dell’[avviso comunale](https://comune.lamezia-terme.cz.it/it/news/2027584). Il collegamento è circoscritto a questa gara. Le difformità negli atti sono segnalate nella scheda.

Sono trattati come dati pubblici di gara solo i campi tecnici selezionati, per consentire di verificare le decisioni di spesa. Non si pubblicano risposte grezze, incaricati, recapiti o identificativi fiscali personali. I documenti restano consultabili presso chi li pubblica o nell’archivio comunale già disponibile. Il CPV deve essere contrassegnato come prevalente. I codici convenzionali 99999999 e 00000000 non identificano un oggetto. I CPV secondari sono ricercabili separatamente. La categoria di spesa è una classificazione orientativa. Valore del lotto, aggiudicazione, liquidazione e pagamento hanno significati distinti.

Le date di creazione e perfezionamento riguardano il CIG. La pubblicazione può seguire l’affidamento. La scadenza per le offerte è un termine previsto. Gli atti precedenti sono verificati sul CIG e, per le gare plurilotto, sul lotto. Il solo CUP dà contesto al progetto. Il CUI non trasferisce eventi ad altri contratti.

- `contractEarlierPdf.ts` identifica le determine dell’Albo con numero, impronta e pagina. Per gli altri PDF comunali si veda [la verifica degli atti](contractPriorActs.md).
- `cd scripts && node --import tsx contracts/verifyBuyerActs.ts` confronta le schede pubbliche TuttoGare di Lamezia Multiservizi e Città metropolitana di Reggio Calabria con i lotti in `contractBuyerActs.ts`. Un errore richiede di verificare la pagina. Il controllo non riscrive il registro.
- Per gli affidamenti delegati di Bagni e Calvario sono indicati il fascicolo o il documento, le date dei singoli passaggi e le pagine. La lettura di determine, allegati e atti richiamati va ripetuta manualmente quando la documentazione cambia. I riferimenti storici non costituiscono un inventario completo.

## Importi di aggiudicazione e soglie

La proiezione delle schede CIG memorizza anche `IMPORTO_COMPLESSIVO_GARA` e un indicatore congiunto ricavato da settore, modalità, stato e flag di esclusione. Lo script di sincronizzazione aggiorna questi campi ad ogni acquisizione valida. Per il primo popolamento sono state riproiettate le 285 risposte ANAC verificate, mantenendo le date di acquisizione. Le risposte integrali restano fuori dal repository.

La pagina distingue gli importi aggiudicati per CIG dalla stima per numero di gara. Se almeno un lotto è visibile, l’istogramma delle soglie conta l’intero importo una sola volta, dopo aver verificato nella base completa consistenza, numero di lotti e classificazione. Vengono esclusi dati incompleti, importi mancanti, esiti negativi riconosciuti, deleghe, accordi quadro e categorie non coperte. L’elenco positivo di famiglie CPV e servizi specifici è in `lib/contractDistribution.ts`. Un nuovo codice richiede verifica prima di estendere il perimetro. I limiti dei bienni sono espliciti e non si estendono automaticamente oltre il 2027.

Il grafico confronta la distanza percentuale (valore / soglia − 1) in dieci classi della stessa ampiezza, con limite sinistro incluso. Sono consultabili anche le due code. La stima ANAC e la pubblicazione sono approssimazioni. Per accertare valore netto, opzioni, rinnovi, data di avvio e disciplina occorrono gli atti. Il quadro non attribuisce irregolarità, non testa la significatività statistica e non misura pagamenti.

Riferimenti pubblici per la lettura civica dei dati aggregati, consultati il 12 dicembre 2026.

- [Direttiva 2014/24/UE, articoli 4 e 5 e allegato XIV](https://eur-lex.europa.eu/eli/dir/2014/24/oj/ita)
- [Regolamento delegato 2023/2495](https://eur-lex.europa.eu/eli/reg_del/2023/2495/oj/ita) e [regolamento delegato 2025/2152](https://eur-lex.europa.eu/eli/reg_del/2025/2152/oj/ita)
- [Articolo 50 del D.Lgs. 36/2023](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2023-03-31;36) per il confronto nazionale separato.
