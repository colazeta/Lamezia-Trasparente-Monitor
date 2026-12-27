# Pagamenti PNRR per progetto

## Cosa riportano gli importi

L’edizione consultata il 12 dicembre 2026 incrocia le 30 schede pubbliche del Comune con gli archivi nazionali **Progetti** e **Pagamenti di progetto** di Italia Domani, tratti da ReGiS. I pagamenti sono cumulati per progetto e possono includere anticipi. La quota PNRR è compresa nel totale e soggetta a verifica. L’importo non misura l’avanzamento dei lavori. Non sommarlo a importi aggiudicati o liquidati, che possono riguardare le stesse operazioni.

| Perimetro con pagamenti abbinati | CUP | Finanziamento complessivo | Quota PNRR finanziata | Pagamenti complessivi | Di cui PNRR |
| --- | ---: | ---: | ---: | ---: | ---: |
| Comune di Lamezia Terme | 16 | 54.073.924,18 € | 42.579.609,52 € | 16.680.999,01 € | 15.563.187,44 € |
| Regione Calabria | 1 | 308.817,67 € | 308.817,67 € | 51.160,35 € | 51.160,35 € |
| Insieme | 17 | 54.382.741,85 € | 42.888.427,19 € | 16.732.159,36 € | 15.614.347,79 € |

La Regione è soggetto attuatore del progetto di facilitazione digitale C83J23000100006. La scheda comunale indica l’ATS di Lamezia Terme come subattuatore. I dati sono del progetto, senza riparto territoriale. Per altri due CUP (C34H22000300006 e C81E23000070006) esiste la scheda nazionale senza una riga di pagamento. Undici CUP comunali non compaiono nell’edizione nazionale consultata. Un dato mancante resta tale. Da questa assenza non si possono dedurre revoche, ritardi o mancati pagamenti.

Le quote usano solo i CUP con un pagamento abbinato, confrontando i pagamenti PNRR con il finanziamento PNRR degli stessi progetti. I calcoli si fanno in centesimi. Gli importi delle schede comunali rimangono separati. Per C85E22000130006, C81B21003520001 e C84E21000290001 differiscono dal finanziamento totale indicato nell’edizione nazionale.

## Provenienza e data

- [Catalogo Italia Domani](https://www.italiadomani.gov.it/content/sogei-ng/it/it/catalogo-open-data.html), file [Progetti](https://www.italiadomani.gov.it/content/dam/sogei-ng/opendata/PNRR_Progetti.csv) e [Pagamenti](https://www.italiadomani.gov.it/content/dam/sogei-ng/opendata/PNRR_Pagamenti_di_Progetto.csv).
- Il download diretto dei pagamenti ha restituito HTTP 403. La proiezione si basa sulle copie pubbliche di [DataCivicLab](https://github.com/dataciviclab/open-pnrr/tree/fbe04c24bc4bfe0ec4bf4b85dab93ae964638148/datasets), elaborate il 2 dicembre 2026. Gli identificativi di versione e le impronte dei metadati sono nello script. I metadati di [Progetti](https://storage.googleapis.com/dataciviclab-clean/open-pnrr/pnrr_progetti/2026/metadata.json?generation=1796174641570134) e [Pagamenti](https://storage.googleapis.com/dataciviclab-clean/open-pnrr/pnrr_pagamenti/2026/metadata.json?generation=1796174641652097) riportano le impronte dei CSV originari e dei file Parquet. Lo script verifica le impronte dei metadati e dei due Parquet. I CSV originali non sono stati verificati direttamente.
- Il **13 giugno 2026** è la data di estrazione registrata nelle 291.398 righe di Progetti e dichiarata nella [nota tecnica di Pagamenti](https://github.com/dataciviclab/open-pnrr/blob/fbe04c24bc4bfe0ec4bf4b85dab93ae964638148/datasets/pnrr-pagamenti/notes.md). Nel Parquet di Pagamenti il campo è nullo in tutte le 211.901 righe. Per questa tabella la data proviene quindi dalla nota. Mancano le date dei singoli mandati. Il [dizionario delle variabili in copia pubblica](https://github.com/ValentinaLauretti/Progetto_PNRR/tree/12fb51fbc14aba77018d1807e9778cb46dfbaa16/metadati/PNRR_Pagamenti_di_Progetto_Metadati) chiarisce cosa comprendono le voci di spesa.
- Si pubblicano fatti di interesse civico limitati ai progetti del registro, senza riprodurre le basi nazionali o identificativi fiscali. DataCivicLab non indica una licenza verificata per gli archivi di origine. Questa selezione non conferisce diritti di riuso sull’intero archivio. Per redistribuirlo occorre verificare le condizioni del titolare.

## Verifiche e aggiornamento

Il collegamento richiede CUP univoco, attuatore coerente con nome e codice fiscale dell’ente, missione e componente corrispondenti. Progetti e Pagamenti devono concordare su CUP, codice locale, codice univoco della submisura ed entrambi gli importi finanziati. Ambiguità, scarti anche di un centesimo, importi incoerenti e nuove date richiedono revisione prima di sostituire l’estratto. Le righe di pagamento assenti producono due campi nulli, mentre uno zero esplicito è conservato.

Dalla radice del repository con Python 3.11 o successivo, installare DuckDB in un ambiente temporaneo solo per rigenerare o verificare la proiezione. I test si eseguono anche senza DuckDB e senza rete.

```sh
python -m venv /tmp/lt-pnrr
/tmp/lt-pnrr/bin/python -m pip install duckdb==1.4.3
/tmp/lt-pnrr/bin/python scripts/pnrr/project_payments.py --check
python scripts/pnrr/test_project_payments.py
```

Per una nuova edizione verificare manualmente date, significato delle colonne, licenza, attuatori e perimetro. Aggiornare le versioni, le impronte e i controlli in `scripts/pnrr/project_payments.py`, poi eseguirlo senza `--check`. Confrontare gli scostamenti prima di aggiornare test, conteggi e nota metodologica. Se le versioni pubbliche vengono sostituite, `--sources CARTELLA` accetta una copia locale dei quattro file verificati con nomi `pagamenti.json`, `pagamenti.parquet`, `progetti.json`, `progetti.parquet`. La compilazione del sito usa la proiezione già verificata. Il controllo periodico delle schede comunali non aggiorna questo estratto nazionale.
