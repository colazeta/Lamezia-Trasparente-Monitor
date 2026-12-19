# Vocabolario lametino

[Progetto #2351](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2351) · [Registro delle voci, dei testi e delle fonti](../artifacts/lamezia-trasparente/src/data/vocabolario.ts) · [Pagina](../artifacts/lamezia-trasparente/src/pages/Vocabolario.tsx)

La ricerca parte da una domanda familiare. Come si diceva a casa tua e in quale occasione? Una scheda raccoglie le forme documentate di una parola in una particolare accezione. Si può partire anche dall’italiano, da una grafia senza accenti oppure dai testi in cui la parola compare.

## Consultazione

La home introduce il confronto tra *atu* e *autu*. Nella pagina del Vocabolario si può scegliere una voce o un testo a caso fra i risultati filtrati. I nomi dei centri aprono le rispettive schede nell’Atlante. Il pulsante «Fonti» porta ai criteri di lettura e alla bibliografia senza perdere la ricerca.

Le letture illustrate sono scelte dalla redazione tramite gli identificativi `rosa-costabile`, `vendemmia` e `trottole`. Titoli, autori, luoghi e conteggi vengono dal registro. Il panorama ispirato a Nicastro e le tre vignette sono illustrazioni decorative generate per questa pagina. Non hanno valore di ricostruzione storica o di fonte linguistica.

## Prima raccolta del 19 dicembre 2026

Il registro comprende 71 voci, tra cui tre nomi di luogo, e 122 occorrenze registrate, incluse due grafie toponimiche da verificare. Le 20 schede di lettura comprendono 19 testi con attestazioni e un confronto con una poesia in italiano. I 25 riferimenti bibliografici includono due voci della stessa enciclopedia collaborativa. Si tratta di una selezione redazionale. Il numero di fonti elencate non misura quante testimonianze indipendenti esistano per una forma.

| Dato | Come leggerlo |
| --- | --- |
| 19 voci con riscontro per Nicastro, 21 per Sambiase | Un testo, un uso locale circostanziato o una risposta al questionario documentano la forma. La stessa scheda può avere più aree. |
| 45 voci con almeno un riscontro di area più ampia o da verificare | Il codice `lametino` conserva la provenienza generale. Non si può estendere la forma a tutti i centri. |
| Sant’Eufemia | Mancano ancora attestazioni lessicali localizzabili con precisione. Le grafie del toponimo hanno stato «Da verificare». Nodari, p. 129, riporta un esito fonetico locale per il nesso latino -LL-. Da questo dato non si ricavano singole parole. |
| 12 voci con note etimologiche | Ogni proposta ha un riferimento. L’origine resta aperta quando le fonti non consentono di scegliere. |

### Esempi di classificazione

- In `?voce=atu` il confronto con *autu* proviene dalla risposta di una persona. L’analisi linguistica ha un rinvio distinto. Le due forme non descrivono ogni parlante.
- *Ninnu* e *picirillo* sono due voci con un rinvio reciproco, entrambe associate al significato italiano «piccolo». Una grafia alternativa della stessa voce, come *ciangia* e *ciangìa*, si conserva nella stessa scheda.
- *Buffetta* e *buffetti* distinguono singolare e plurale. Nel passaggio da `?testo=santo` alla scheda compare la forma usata nel testo.
- *Santafhémia* rimanda al luogo indicato. Il luogo descritto, la residenza di un autore e la sede di una lettura pubblica non bastano a stabilire la provenienza di un uso.
- In `?voce=pignata` la proposta latina e quella spagnola sono attribuite ai rispettivi autori o repertori. Il confronto di Treccani riguarda la voce italiana. Non stabilisce la direzione di un prestito.
- In `?testo=canto-francesco` la forma riportata dal canto è *piccirillu*. La scheda `?voce=picirillo` conserva la risposta al questionario accanto alla grafia del canto. Da questa differenza non si deduce la pronuncia.
- In `?testo=rosa-costabile` una parola italiana come *spiaggia* conduce a *praja* e quindi alle memorie di Mete. Le attestazioni di *praja* restano quelle delle fonti dialettali. La scheda di Costabile è consultabile tra i testi e fuori dai filtri per area.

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

## Poesia, detti e canti

| Raccolta esaminata | Trattamento |
| --- | --- |
| [Canti popolari religiosi](https://www.sambiase.com/index.php?Itemid=15&catid=53&id=57%3Aalcuni-dei-canti-popolari-religiosi&option=com_content&view=article) | La presentazione attribuisce la trasmissione orale a Sambiase. Il rosario e il canto biografico sono due opere. Si indicizzano le trascrizioni pubblicate, senza inferire la pronuncia o riprodurre le strofe. |
| [Franco Davoli, Si cci piansu](https://www.sambiase.com/index.php?Itemid=24&catid=57&id=103%3Adavoli-francesco&option=com_content&view=article) | La pagina distingue la poesia sul patrono e il canto folk firmato. In entrambi si legge *fhatigatùri*, al singolare e al plurale rispettivamente. Il testo su Sambiase resta classificato nel Lametino, senza una localizzazione di tutti gli usi linguistici. |
| [Dario Galli, trascrizione del 29 marzo 2010](https://dialettoconflentese.blogspot.com/2010/03/) | La rubrica attribuisce esplicitamente le due strofe al nicastrese. La data è quella della pubblicazione sul blog. Usato un titolo redazionale, in attesa di collazione con la stampa. |
| [La festa della Bella](https://www.lameziaterme.it/lamezia-marricuardu-a-fhesta-da-bella/) e [il detto attribuito a Giovanni Costa](https://www.lameziaterme.it/qualche-nome-proverbiale-bella-nicastro-fino-sambiase/) | Il racconto di Muraca evoca un quartiere. Polopoli attribuisce un detto a un parlante di Sambiase. Si distingue il primo caso dal secondo. |
| [Franco Costabile, La rosa nel bicchiere](https://www.omaggioafrancocostabile.it/calabritudine-e-poesia-in-franco-costabile-antonio-iacopetta-piccola-antologia-delle-poesie/rosa-bicchiere/) | Sette parole italiane rimandano a voci già documentate. La poesia ha una sintesi originale. Non si inseriscono versi o traduzioni attribuite al poeta. |

### Aggiornamenti successivi

Controllare la versione su `main` e la PR in revisione prima di ampliare il registro. Verificare sempre i testi, anche se una fonte è già censita. Confrontare le nuove grafie con le voci e i significati esistenti prima di aggiungere un lemma. Segnalare le correzioni e gli incrementi netti insieme ai riscontri nella PR. Il conteggio delle occorrenze è la somma delle schede di forma (`forms`), comprese varianti e attestazioni ripetute con riferimenti distinti.

- Usare `readingId` su ciascuna forma quando due opere nella stessa fonte e nella stessa area usano la medesima voce. Il test richiede un riferimento alla singola opera. Se una scheda descrive un confronto letterario in italiano usare `area: null` e `parallels` con le parole italiane esatte indicizzate per identificativo della voce. Il tipo esclude la lista di attestazioni dialettali.
- Distinguere le trascrizioni dai documenti sonori. Per questi ultimi verificare il minuto di ascolto, attribuire raccolta, esecuzione e rielaborazione separatamente. Conservare il riferimento all’originale, senza caricare la registrazione. Evitare di ricavare lemmi dal solo titolo di un brano.
- Nel prossimo ciclo cercare edizioni a stampa di Galli e confrontare le [rielaborazioni del coro Madonna di Dipodi](https://www.lametino.it/eventi/lamezia-tra-jiocarialli-e-cartuzzi-i-giu-giu-la-poesia-di-dario-galli-diventa-musica-il-26-aprile-a-santa-maria-maggiore.html). Verificare la disponibilità effettiva dei brani segnalati da [Giuseppe Ruberto](https://www.sambiase.com/index.php?Itemid=6&catid=40&id=17%3Asambiase-attraverso-la-canzone-popolare&option=com_content&view=article), a partire dagli arrangiamenti del 1974. Cercare testimonianze specifiche sul lessico ferroviario e agricolo di Sant’Eufemia, distinguendo gli insediamenti. Queste piste restano fuori dai conteggi delle fonti utilizzate.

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
