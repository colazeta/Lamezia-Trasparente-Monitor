# Amministratori · Preferenze e proposte

Le [schede](../../artifacts/lamezia-trasparente/src/pages/OfficialMandate.tsx) indicano il totale individuale e le 78 sezioni del primo turno delle comunali del 25 e 26 maggio 2025. Ogni riga apre la sezione nell’[atlante elettorale](atlante-elettorale-2025.md) per consultare i risultati territoriali. La lunghezza della barra è proporzionale al massimo individuale nella città. La scala rimane costante con ricerca, ordinamento e paginazione. Una sezione con zero preferenze ha una riga e un conteggio esplicito.

## Associazioni elettorali

Si usano i dati ufficiosi pubblicati dal [Comune di Lamezia Terme](https://www.comune.lamezia-terme.cz.it/it/page/elezioni-comunali-del-25-e-26-maggio-2025) su Maggioli. I risultati riguardano il voto aggregato per sezione. La pubblicazione si limita alle candidature pubbliche abbinate a persone del registro istituzionale. Nessuna attribuzione di voto individuale agli elettori, inferenza sull’indirizzo o ricostruzione del consenso per abitazione.

Il [registro istituzionale](../../lib/db/src/institutional-officials-data.ts) associa le persone alle candidature tramite `CURRENT_2025_ELECTORAL_CONTEXT`. Le schede richiedono corrispondenza di nome e identificativo. Per le candidature al Consiglio si mostrano le preferenze personali e la lista all’elezione. Per Doris Lo Moro e Mario Murone si riportano i voti a sindaco al primo turno. Carica attuale e mandato derivano dai dati istituzionali. Le candidature da sole non documentano un’elezione o un incarico.

Per rigenerare il file con le dipendenze del progetto installate, eseguire dalla radice del repository

```sh
python3 scripts/extract-council-preferences.py
```

Lo [script](../../scripts/extract-council-preferences.py) legge il [catalogo delle fonti](../../data/processed/source_documents.csv) e confronta l’impronta SHA-256 dei file XML archiviati. Verifica lista e nome della candidatura, estrae `VOTIVALIDI_C1` da ogni sezione, controlla unicità e completezza dei numeri da 1 a 78 e confronta la somma con il totale individuale del blocco `TV`. In caso di discordanza interrompe la generazione. Le 28 candidature dell’edizione iniziale coprono 26 candidati al Consiglio e 2 candidati a sindaco. Tutte le 23 schede dei consiglieri in carica hanno una serie. Se cambiano archivi o associazioni, rigenerare e riesaminare il risultato prima della pubblicazione.

## Proposte

La [selezione](../../artifacts/lamezia-trasparente/src/lib/officialProposals.ts) interroga direttamente il [registro delle proposte](../../artifacts/lamezia-trasparente/src/data/propostePubbliche.ts). Una proposta appare una volta per ogni persona identificata come promotrice o co-promotrice. I conteggi per persona possono sovrapporsi. Si includono tutte le annualità e gli incarichi documentati. Data, stato e tipo di evidenza permettono di distinguere una richiesta pubblica da una presentazione formale o da un esito. Aprire il dossier per consultare cronologia e fonti.

Il promotore singolo deve corrispondere per nome e identificativo. I co-promotori devono essere nominati integralmente e avere un nome univoco nella rubrica. Le varianti nominative, i promotori congiunti e le due iniziative del gruppo PD su stadi e rete idrica sono gestiti con associazioni esplicite e circoscritte. Prima di aggiungerne altre, verificare nel dossier l’identità e il ruolo della persona. Una semplice menzione o un’appartenenza politica non bastano. La mancanza di proposte collegate indica un limite di copertura del registro.

La [suite di verifica](../../artifacts/lamezia-trasparente/src/test/official-mandate.test.tsx) copre i risultati individuali, le attribuzioni, la ricerca per sezione, la navigazione e le distinzioni fra tipologie di candidatura.
