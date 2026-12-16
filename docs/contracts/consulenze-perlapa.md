# Incarichi di collaborazione e consulenza

L'estratto riprende i dati comunicati dal Comune di Lamezia Terme al Dipartimento della funzione pubblica, [Consulenti Pubblici, PerlaPA](https://consulentipubblici.dfp.gov.it/?ente=DFP00011199&tipologiasoggetto=CCE&anno=2024). I titoli sono sintesi redazionali. Si applicano le [note della fonte](https://www.perlapa.gov.it/cd-note-legali.html) e, per la rielaborazione dei contenuti coperti dalla licenza, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Il 12 dicembre 2026 la ricerca per ente `DFP00011199`, tipologia `CCE` e anno di conferimento ha restituito 2 schede nel 2022, 4 nel 2023, 6 nel 2024 e nessuna nel 2025 e nel 2026. Si tratta di un campione delle comunicazioni visibili. L'assenza di schede non dimostra l'assenza di incarichi. La [sezione comunale](https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/pas/-/pas/igrid/4713) pubblica anche atti relativi ai revisori. Questi richiedono una verifica distinta prima di qualsiasi confronto.

## Lettura e riscontro

- Ogni riga corrisponde a un `idIncarico` distinto. Un atto può riguardare più incarichi. Sul portale il link apre l'annualità, dove verificare la singola riga mediante estremi, data di conferimento, oggetto e dicitura del percettore.
- La data di conferimento può differire dalla data dell'atto. Il compenso deriva dal campo `compenso`. Mancano dati sufficienti sulla periodicità, anche per i valori di 90 e 150 euro del 2023. Non sommare questi valori né interpretarli come pagamenti.
- Le diciture dei percettori sono riportate per verificare gli incarichi pubblici comunicati, limitatamente alle schede che la fonte rende nominative. Il riuso presuppone che resti compatibile con questa finalità, con i diritti degli interessati e con la durata della pubblicazione. La licenza sui contenuti non costituisce di per sé autorizzazione al trattamento dei dati personali.
- Due diciture coincidono tra 2022 e 2024. Rimane possibile l'omonimia. L'estratto lascia `operatorKey` nullo e non consente di collegare automaticamente i percettori ad altre banche dati. Sono esclusi recapiti, codici fiscali, curriculum e allegati.

## Aggiornamento

Eseguire dalla radice `python3 scripts/contracts/verify-consulenze-perlapa.py` prima di aggiornare l'estratto e negli ulteriori controlli di pubblicabilità. Lo script consulta tutte le pagine delle annualità elencate nel JSON, segnala differenze su ID, data, estremi, dicitura e compenso e termina con errore se il confronto fallisce. Non conserva risposte integrali. Verificare anche la sintesi dell'oggetto sulla fonte.

L'aggiornamento è manuale. Per aggiungere un'annualità inserirla in `years` del file `artifacts/lamezia-trasparente/src/lib/incarichiConsulenze.perla.json`. Esaminare le variazioni prima di aggiornare `rows` e `checkedOn`. In caso di anonimizzazione eliminare tempestivamente il nome, in caso di ritiro rimuovere la scheda e rigenerare il sito. Una risposta indisponibile o incompleta richiede un nuovo controllo.
