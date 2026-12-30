# Contratto di output editoriale YouTube–ERM

**Riferimento unico per tutte le sedute e per chi integra i dati in a Lumera.** Il [contratto JSON Schema](../../scripts/semantic/erm/contratto.schema.json) stabilisce campi, tipi, cardinalità e destinazioni dei collegamenti. [Il validatore](../../scripts/semantic/erm/verifica.py) applica i vincoli tra record. Il [registro delle versioni](../../scripts/semantic/erm/VERSIONI.md) conserva le modifiche.

Questo profilo applica l’[ontologia di a Lumera](../../artifacts/lamezia-trasparente/public/semantic/ontology.ttl). Le classi indicate da `x-lt` esistono nell’ontologia. I campi senza corrispondenza esplicita sono editoriali. Ogni eventuale estensione RDF passa dal modello semantico del progetto. Evitare vocaboli pubblici locali inventati per una singola seduta.

## Come si modifica

1. Aprire una modifica sullo **stesso percorso**. Per aggiungere una relazione, proporre il caso d’uso e verificare prima l’ontologia. Niente schemi autonomi per data, interfaccia o fornitore. I file consegnati a collaboratori sono copie di consultazione.
2. Aggiornare insieme schema, vincoli, esempi sintetici, test, questa guida e registro. Cambiare `modello` e `$id` nello schema. Versione maggiore per incompatibilità, minore per estensioni compatibili, correzione per precisazioni che non cambiano la compatibilità. Specificare campi precedenti, trasformazione e trattamento degli sconosciuti.
3. Aggiungere una riga al registro senza riscrivere le vecchie. Impronta calcolata in Python con `hashlib.sha256(json.dumps(schema, sort_keys=True).encode()).hexdigest()`. Il controllo semantico confronta versione, impronta e classi. La revisione della PR verifica la compatibilità e la conservazione dello storico. Per riprodurre una versione usare il commit corrispondente.
4. Per correggere una singola attribuzione mantenere il modello e gli identificativi. Incrementare solo `revisione`, citare `precedente`, registrare motivazione ed evidenza nel fascicolo riservato. Versionare separatamente il protocollo di lavoro.

## Identità e relazioni

Un file descrive una seduta logica. L’identità locale è la terna seduta, raccolta, chiave. Le chiavi sono stabili anche se cambiano ordine, denominazione e minutaggio. I rimandi `x-ref` puntano alle chiavi della raccolta indicata. Ogni raccolta è presente anche quando vuota. Omettere un dato facoltativo sconosciuto. Zero vuol dire zero verificato.

| Origine | Relazione e cardinalità | Significato |
|---|---|---|
| Seduta | 1..n giorni, 1..n punti, 1..n fonti | Ente e organo identificano il contesto. Ogni registrazione appartiene a un solo giorno. |
| Punto | 0..n riprese, proposte, discussioni e decisioni | Conservare numero iniziale, contesto e conseguenze documentate. Ogni ripresa conserva giorno e numero locale. |
| Discussione | 1 giorno, 1..n punti, 0..n interventi e posizioni | Un dibattito condiviso mantiene una sola identità. Una comunicazione può restare senza dibattito. |
| Intervento | 1 soggetto, 0..1 incarico, 1 discussione | La carica vale alla data del dibattito. Il frammento dei sottotitoli da solo non identifica l’oratore. |
| Posizione | 0..n soggetti, interventi, argomenti e repliche | Una sintesi può riunire più interventi. Con solo il ruolo lasciare vuoti i soggetti. Collegare la replica alla posizione contestata. |
| Emendamento | 1 punto, 0..1 proposta, 0..n autori | Conservare emendamenti distinti se documentati. Per una serie indistinta registrare la quantità e spiegare la votazione comune. |
| Votazione | 1 punto, 1 giorno, 0..n emendamenti | Separare rinvio, emendamenti, testo finale, elezione e immediata eseguibilità. |
| Voto individuale | 1 persona, 1 votazione nominale, fonte comune | Solo questo record corrisponde a InstitutionalVote. La posizione dichiarata non certifica il voto. |
| Decisione | 1 punto, 0..1 votazione, 0..1 atto | Distinguere nota di pubblicazione, atto e risultato proclamato. Un’interrogazione può concludersi con una risposta senza decisione. |
| Impegno | 1 punto, eventuale responsabile, scadenza e decisione, 0..n sviluppi | Ogni aggiornamento ha data, fonte ed eventuale atto. Non inferire attuazione da una promessa. |

La seduta comprende i punti tramite `hasAgendaItem`, gli interventi documentati tramite `hasSessionIntervention` e i voti individuali tramite `hasSessionVote`. Per `isRecordedIn` individuare il resoconto preciso. Non esportare automaticamente tutti i riferimenti come fatti RDF.

## Fonti e pubblicazione

Ogni record editoriale riporta fonti e livello di verifica. Usare il livello pertinente alla singola affermazione. I collegamenti dubbi restano nel registro privato. Gli intervalli in millisecondi appartengono alla registrazione e servono al riascolto. Presentare al lettore la domanda, le ragioni, le repliche e l’esito. Non esporre minutaggi nell’indice del dibattito.

Prima di attribuire voti controllare appello completo, identità, presenze e totali sull’atto o verbale con la procedura del [protocollo](youtube-erm.md). In assenza di prova nominativa conservare solo aggregati, senza desumere assenze. Non associare votanti allo scrutinio segreto. La convalida strutturale non autentica le fonti e non autorizza la pubblicazione. Restano applicabili governance, controlli di riservatezza e firma.

## Migrazione e verifica

R03 conserva candidati privati in JSON-LD. Importare solo relazioni verificate. Per R05 mantenere punti e riprese facendo coincidere numero e data di proposta o protocollo, estrarre soggetti e fonti, conservare le posizioni senza trasformarle automaticamente in interventi o voti. Eseguire la conversione su copia, confrontare con gli originali, conservare il registro delle rettifiche. I formati di lavoro, lettura e firma esistenti conservano la propria funzione.

Caso del 9 e 12 ottobre 2026. I punti 4–7 condividono la discussione del 9 e riappaiono come punti 1–4 il 12. Collegare quattro decisioni distinte. Al punto 3 il rinvio e il testo finale hanno conteggi diversi. I nove emendamenti dei consiglieri hanno un risultato comune. Conservare una sola evidenza del conteggio. Il fascicolo reale resta fuori da Git.

Dalla radice del progetto, con le dipendenze in `scripts/semantic/requirements.txt`:

```sh
python3 scripts/semantic/erm/verifica.py /percorso/privato/esempio.json
python3 scripts/semantic/validate.py
```

Per l’integrazione eseguire sia JSON Schema sia i controlli relazionali. Non caricare l’esempio riservato in CI né nella build pubblica.
