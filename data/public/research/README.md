# Edizioni di ricerca conservate

Le copie verificate appartengono al layer esistente `data/public` (esportazioni pubbliche versionate); non introducono uno strato dati o una nuova fonte. Il registro è append-only: ogni directory contiene una singola edizione con i sette file e una ricevuta, indirizzata dalla SHA-256 dell'intero descrittore. Non sostituire né eliminare un'edizione per aggiornare la copia corrente.
Le prime quattro edizioni sono state generate dagli input canonici e confrontate con i download pubblici effettivi il 2 gennaio 2027: 12 file esterni, 16 distribuzioni interne, tutte le 28 impronte concordi. La data indica il riscontro, non quella di pubblicazione ufficiale ISTAT. I periodi e le licenze restano nelle ricevute.
Nessun dato personale aggiunto; si conservano soltanto i quattro estratti aggregati già ammessi alla pubblicazione.

Per una nuova edizione già verificata, eseguire dalla directory dell'app:
```sh
pnpm run ricerca
node scripts/retain-research-editions.mjs retain public ../../data/public/research/retained
pnpm run ricerca
node --test scripts/check-retained-research-editions.mjs
```
Confrontare i file e i metadati con la fonte e con la copia pubblica prima di proporre il nuovo commit. La build non crea automaticamente delle nuove edizioni: materializza solo quelle già approvate nel repository. La normale revisione e le verifiche di build rimangono obbligatorie. I link alla copia corrente non cambiano. Nella ricevuta, `entry` conserva il descrittore originale di quella copia; `immutableDistributions` contiene i riferimenti stabili all’edizione conservata.

Impronta del manifesto generato confrontato il 2 gennaio 2027: `b4c8574b05578aece373622e57002dc3c61153bd5429fa474a473f1365b16ae0`. Riscontro documentato in #2523.
