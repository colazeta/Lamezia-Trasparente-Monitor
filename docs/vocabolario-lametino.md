# Vocabolario lametino

[Progetto #2351](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2351) · [Registro delle voci, dei testi e delle fonti](../artifacts/lamezia-trasparente/src/data/vocabolario.ts) · [Pagina](../artifacts/lamezia-trasparente/src/pages/Vocabolario.tsx)

La ricerca parte da una domanda familiare. Come si diceva a casa tua e in quale occasione? Una scheda raccoglie le forme documentate di una parola in una particolare accezione. Si può partire anche dall’italiano, da una grafia senza accenti oppure dai testi in cui la parola compare.

## Prima raccolta del 19 dicembre 2026

Il registro comprende 50 schede, tra cui tre nomi di luogo, e 12 testi con schede di lettura. I 19 riferimenti bibliografici includono due voci della stessa enciclopedia collaborativa. Si tratta di una selezione redazionale. Il numero di fonti elencate non misura quante testimonianze indipendenti esistano per una forma.

| Dato | Come leggerlo |
| --- | --- |
| 14 voci con riscontro per Nicastro, 12 per Sambiase | Un testo, un uso locale circostanziato o una risposta al questionario documentano la forma. La stessa scheda può avere più aree. |
| 34 voci con almeno un riscontro di area più ampia o da verificare | Il codice `lametino` conserva la provenienza generale. Non si può estendere la forma a tutti i centri. |
| Sant’Eufemia | Mancano ancora attestazioni lessicali localizzabili con precisione. Le grafie del toponimo hanno stato «Da verificare». Nodari, p. 129, riporta un esito fonetico locale per il nesso latino -LL-. Da questo dato non si ricavano singole parole. |
| 12 voci con note etimologiche | Ogni proposta ha un riferimento. L’origine resta aperta quando le fonti non consentono di scegliere. |

### Esempi di classificazione

- In `?voce=atu` il confronto con *autu* proviene dalla risposta di una persona. L’analisi linguistica ha un rinvio distinto. Le due forme non descrivono ogni parlante.
- *Ninnu* e *picirillo* sono due voci con un rinvio reciproco, entrambe associate al significato italiano «piccolo». Una grafia alternativa della stessa voce, come *ciangia* e *ciangìa*, si conserva nella stessa scheda.
- *Buffetta* e *buffetti* distinguono singolare e plurale. Nel passaggio da `?testo=santo` alla scheda compare la forma usata nel testo.
- *Santafhémia* rimanda al luogo indicato. Il luogo descritto, la residenza di un autore e la sede di una lettura pubblica non bastano a stabilire la provenienza di un uso.
- In `?voce=pignata` la proposta latina e quella spagnola sono attribuite ai rispettivi autori o repertori. Il confronto di Treccani riguarda la voce italiana. Non stabilisce la direzione di un prestito.

## Criteri e fonti

Il registro contiene autore, titolo, sede di pubblicazione e collegamento. Il campo `locator` indica una pagina e una nota, un paragrafo, un incipit o il punto del testo da controllare. Gli anni dei testi storici si distinguono dalla data della ripubblicazione e dal controllo della raccolta.

| Materiale | Uso e limiti |
| --- | --- |
| [Rosalba Nodari, Scuola Normale Superiore](https://ricerca.sns.it/retrieve/e3aacdfe-ad1e-4c98-e053-3705fe0acb7e/Nodari-PhD-Lettere-definitivo.pdf#page=170) | Pagine 129, 170, 184 e 185. Distinguere le osservazioni della studiosa dalle percezioni degli intervistati. Non pubblicare identificativi dei partecipanti. |
| [Gaia Materazzo, Il Sileno Edizioni](https://www.ilsileno.it/edizioni/wp-content/uploads/2022/09/Materazzo_Il-Sileno.pdf#page=65) | Pagine 65–68. La poesia di T. Cianflone del 1923 è consultata nella trascrizione del 2022. Le glosse e le proposte di etimo sono rintracciabili nelle note. |
| [Riti e tradizioni funerarie a Sambiase](https://www.sambiase.com/index.php?id=52:riti&option=com_content&view=article) e memorie di Francesco Gaspare La Scala | Distinguere la voce del raccoglitore dai versi di Salvatore Borelli. Un uso in una poesia rappresenta anzitutto la lingua di quel testo. |
| [Elenco di termini del Lametino](https://www.sambiase.com/documenti/dialettus.pdf) | La sede web non autorizza una localizzazione a Sambiase. L’elenco suggerisce ipotesi da vagliare con repertori specialistici. |
| [Filastrocche](https://www.lameziaterme.it/filastrocche-elementari/), [memorie](https://www.lameziaterme.it/cumu-jiamu-alla-praja-navota/), poesie e altre pubblicazioni locali | Verificare sempre il singolo testo. Distinguere la voce dell’autore, l’attribuzione a una tradizione e il luogo evocato. I titoli redazionali sono indicati nel rinvio. |
| Fonti di confronto e pagine collaborative | Verificare su fonti indipendenti le ipotesi sulla storia di una parola e le grafie dei nomi di luogo. |

## Ampliare il censimento

1. Raccogliere una forma per volta. Chiedere il significato, un esempio spontaneo, il rione o la frazione dove la si è sentita, in quale periodo e in quale situazione. A Sant’Eufemia distinguere, quando documentabile, il centro sorto intorno alla stazione e Sant’Eufemia Vetere. Evitare di suggerire ai parlanti la risposta attesa.
2. «Proponi una voce» produce un file di testo locale. La pagina non trasmette le risposte. Per l’invio volontario si può usare il recapito del progetto. Tenere separati i dati di contatto, omettere nomi di privati e indirizzi. Una testimonianza orale richiede l’accordo del parlante alla diffusione della forma e del contesto. Non pubblicare registrazioni in questa sezione.
3. Per una fonte scritta registrare la pagina o il passo controllato. Conservare accenti, apostrofi, consonanti e maiuscole in `forms[].spelling`. Usare `detail` per il tipo di variante o di flessione. La normalizzazione serve soltanto alla ricerca. Per una nuova accezione usare un identificativo distinto. Mantenere i precedenti identificativi così da preservare gli indirizzi condivisi.
4. Registrare separatamente il luogo d’uso e il referente geografico. I collegamenti all’Atlante usano le chiavi del registro geografico comune. I punti di navigazione non tracciano confini dialettali. Per le varianti lessicali usare il rinvio reciproco `compare`. Annotare ciascuna proposta di etimologia in `origins`, con lingua, termine, livello e riferimento. Lasciare assente il campo se mancano riscontri.
5. Per i testi usare una sintesi originale, un riferimento verificabile e, quando appropriato, un breve estratto a commento. Collegare solo le voci effettivamente rintracciate nella fonte. Il percorso inverso si ricava dagli identificativi. La disponibilità sul web non implica una licenza aperta. Evitare copie integrali, immagini, audio e importazioni massive. Verificare le condizioni di riuso prima di ogni ampliamento.
6. Il controllo è redazionale a ogni revisione in Git. Verificare i rinvii, annotare eventuali varianti o rettifiche e aggiornare la data di controllo solo dopo la verifica della raccolta. Nessuna estrazione automatica al caricamento della pagina. Prima delle prossime integrazioni, confrontare con gli esemplari del repertorio di Santo Sesto e di [Parole come segni di Domenico Mete](https://www.lameziaterme.it/parole-come-segni-un-viaggio-nel-dialetto-del-lametino/). Le presentazioni editoriali non sostituiscono le voci dei volumi.

## Controlli dalla radice

```sh
pnpm --filter @workspace/lamezia-trasparente run test src/test/vocabolario.test.tsx src/test/section-architecture.test.ts src/test/nav-sections.test.ts src/test/public-routes-sitemap.test.ts
node scripts/architecture/renderConceptualCatalog.mjs
pnpm run architecture:audit
pnpm run typecheck
pnpm run build
```

Dopo una modifica ai percorsi, rigenerare il catalogo con `node scripts/architecture/renderConceptualCatalog.mjs --write`. Verificare in browser la ricerca, i collegamenti di ritorno, il filtro per area, la tastiera e lo scaricamento della scheda.
