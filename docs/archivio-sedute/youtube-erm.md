# YouTube–ERM · edizioni progressive del Consiglio di Lamezia Terme

**Modello di riferimento.** Per ogni seduta usare il [contratto di output YouTube–ERM](contratto-erm.md). Modificare sempre quel contratto e registrarne la versione.

Protocollo editoriale 1.0 · 30 dicembre 2026 · #2232 e #342

Il titolare adotta la pubblicazione progressiva e versionata. L’unità di lavoro è una giornata di una seduta, identificata da scheda, data e video. È possibile iniziare da pochi passaggi. La decisione sul metodo non autorizza la diffusione di una copia concreta. Restano applicabili [governance](governance.md), [lettura](lettura.md) e [continuità](continuita.md). Alle fonti ammesse in istruttoria si aggiungono espressamente i sottotitoli automatici italiani di YouTube sottoposti a revisione. Per distribuirli occorre documentare il titolo di riuso e aggiornare le condizioni di attivazione. La verifica del modello WhisperX rimane pertinente alle produzioni che lo usano.

## Dal video alla revisione

1. **Identificare.** Confrontare avviso, data effettiva, sospensioni, editore e durata. Registrare URL, ID, lingua, tipo ASR, data di acquisizione, eventuale traduzione e impronta. Una nuova registrazione ha una propria origine dei tempi. Una replica non sostituisce la fonte senza confronto.
2. **Conservare.** Usare il deposito privato fuori da Git. Nessun testo reale, video, registro di lavoro o chiave in repository, CI, log o build. Acquisire nei limiti del titolo disponibile. Per VTT italiano a scorrimento usare `tools/whisperx/caption_draft.py`. Per JSON paginato verificare ID, lingua, assenza di traduzione, tutte le pagine e totale. Conservare separatamente i file originali e la rappresentazione ordinata in millisecondi.
3. **Controllare la copertura.** Calcolare con `session_review.coverage` l’unione degli intervalli, comprese sovrapposizioni, testa e coda. Registrare i vuoti di almeno dieci secondi e le stasi di almeno trenta secondi. Il tempo di visualizzazione non misura la quota di parlato acquisita. Mantenere i ritorni ai punti, le interruzioni e le autocorrezioni. Non dedurre presenze. Il simbolo iniziale `>>` è un indizio di separazione, mai un’identità.
4. **Rivedere.** Annotare ID sorgente, originale, proposta, fonte puntuale, motivazione, revisore e data. Usare l’audio per le parole e gli atti per i fatti. Se divergono, separare le due letture. Sospendere la frase quando una negazione, un nome, una cifra o un’interruzione ne cambia il senso. Evitare di pubblicare porzioni prive del contesto necessario.
5. **Collegare.** Mantenere la relazione fra seduta, giornata, punti, interventi, proposte e deliberazioni. Un capitolo di lettura può avere zero o più punti. Un intervento collegato a più punti mantiene lo stesso identificativo. Confrontare ente, organo, numero e data della proposta, oggetto e seduta di decisione. Registrare una proposta rinviata sia all’origine sia alla ripresa. Numero di Albo, protocollo, proposta e delibera sono distinti.
6. **Attribuire.** Richiedere elementi testuali o documentali espliciti, confini verificati, nome e carica alla data. In caso di dubbio usare «Voce da riconoscere». Mai riconoscimento dalla voce. Distinguere commissione, Consiglio, rinvio, emendamenti, testo ed eseguibilità. Registrare voti nominali solo da atti pubblicati e inequivoci. Escludere votazioni segrete e deduzioni per differenza. Nessun UUID o esito da un semplice candidato.

## Stato per passaggio

| Stato | Prova minima nel registro | Regola di lettura |
| --- | --- | --- |
| automatico | Traccia, minuto e lingua | «Sottotitoli automatici». Pubblicabile solo se ammesso dalla decisione editoriale e dopo controllo dei rischi. |
| documenti | Identificativo atto e localizzatore conservati nella scheda | «Riscontro documentale». Esplicitare quali elementi sono confermati. Nessuna attestazione sul parlato. |
| audio | Ascolto effettivo della stessa registrazione, intervallo e revisore | «Verificato sull’audio». Limitare l’attestazione all’intervallo ascoltato. |
| trattenuto | Dubbio, rischio, revisione pendente o ritiro | Nessun testo, nome, chiave interna o spiegazione sensibile nel pubblico. |

Una decisione riguarda un intervallo contiguo e una sola versione. Dividere al cambio di evidenza. La verifica documentale di un titolo non si estende alle dichiarazioni che seguono. Prevale sempre la sospensione editoriale. La rilettura di un cittadino è una segnalazione da verificare.

## Versioni e controllo locale

Separare le bozze R, il registro di istruttoria e le edizioni pubbliche E. Il contatore pubblico parte da E1 solo dopo la verifica della prima uscita. Conservare in privato l’intera sequenza di revisioni, gli input, le decisioni e la copia esatta approvata. Il registro è per video. Una pubblicazione per seduta deve ricomporre anche le giornate già pubblicate, per evitare la loro perdita.

La funzione offline `scripts.archivio_sedute.youtube_erm.revision` controlla una partizione esaustiva delle righe, calcola le impronte e collega la revisione precedente. Non legge file, non certifica le prove e restituisce sempre `publish=False`. Il chiamante conserva il registro nel deposito protetto e controlla che il predecessore sia l’ultima revisione. Le impronte non sostituiscono la firma. Esempio sintetico da eseguire dalla radice con Python 3.11 o successivo.

```python
from scripts.archivio_sedute.youtube_erm import prepare_rows, revision

rows = [dict(start=0, text=">> Apertura."), dict(start=2000, text="Pausa.")]
clean = prepare_rows(rows)
decisions = [
    dict(first=1, last=1, state="automatico", evidence=""),
    dict(first=2, last=2, state="trattenuto", evidence="dubbio"),
]
record = revision("albo-prova", "2026-01-02", "abcdefghijk", rows, decisions,
                  number=1, reason="inizio", snapshot=b"anteprima sintetica")
assert record["publish"] is False
```

Gli estremi sono inclusivi, numerati da uno. Usare come prova una stringa vuota per automatico, `atto:registro/numero` per documenti e `IDVIDEO@millisecondi` per audio. Per trattenuto usare `dubbio`, `riservato`, `da-rivedere` o `ritiro`. Conservare i dettagli della verifica separatamente. La copia normalizzata non sostituisce la sorgente. Verificare sempre confini e tempi prima di ricomporre il testo.

A ogni integrazione o rettifica incrementare number di uno, passare previous e i byte esatti della nuova copia in snapshot. Ripetere le verifiche di contenuto, anche se il minuto è invariato. Usare i motivi integrazione, rettifica o ritiro. Per ritiro trattenere tutto, revocare la pubblicazione separatamente e chiudere la serie. Non ripristinare automaticamente una copia precedente. Un’eventuale riapertura richiede una nuova decisione e una serie distinta nel registro editoriale.

Prove locali con `python -m unittest discover -s tests -p test_archivio_youtube_erm.py`.

## Prima di rendere visibile un’edizione

- Verificare riuso della fonte, informativa G02, G04–G05, minimizzazione G06, decisione e scadenza G07–G08. Controllare anche soggetti esterni, citazioni indirette e combinazioni identificanti. Tenere fuori dal sito materiale riservato. Mantenere rettifica, ritiro e gestione incidenti G09–G10.
- Separare anteprima privata e copia pubblica. Mostrare editore e origine automatica, giornata, intervalli coperti, limiti, stato per passaggio, versione, aggiornamento e correzione. Usare «Estratti» per una copertura parziale. Rendere esplicito il denominatore dei conteggi. Non presentare la trascrizione come verbale ufficiale.
- Attivare nel contratto API, nel firmatario, nel Worker e nel lettore un formato compatibile con queste informazioni prima di usarle. Non aggiungere campi arbitrari a un formato con controllo esatto. Non convertire il flag di rilettura in prova di ascolto. Il registro privato non è un formato di distribuzione.
- Un solo responsabile alla volta verifica l’edizione pubblica corrente e l’impronta approvata, firma sulla postazione prevista, prova senza invio, poi sostituisce la copia. Tenere online solo la versione vigente. In caso di conflitto fermare l’invio. Verificare dall’esterno versione, intervalli, ricerca, link al minuto, assenza dei passaggi esclusi e disponibilità del canale di correzione.
- Registrare nel diario di pubblicazione numero E, predecessore, data, impronta, motivo, scadenza, operatore e verifica esterna. Il diario pubblico non ripete contenuti rimossi. In caso di errore ritirare e verificare anche cache e indici. Un errore del servizio non prova il ritiro.

## Pilota e audit del 30 dicembre 2026

Il [9 ottobre](https://lamezia-trasparente.pages.dev/convocazioni/albo-2026-3221-consiglio-comunale-2026-10-09?video=36nih-4G2GA#rivedi) e il 12 hanno tracce separate. Confrontare gli avvisi 3221 e 3263 del 2026. Non assegnare alla prima giornata le decisioni della seconda. Partire da brevi introduzioni ai punti con riscontro documentale. Trattenere il resto fino a revisione. Nessun testo reale è incluso in questa modifica.

| Controllo | Evidenza | Azione |
| --- | --- | --- |
| Produzione al primo rilievo | `e11638f50eb840ac80746e634299f4a20068de68`. Elenco e scheda rispondono 200, servizio per la seduta 503 con source-unavailable. | Ripetere sullo SHA effettivamente distribuito. Il 503 non indica archivio vuoto. |
| Integrazione | #2757 a `9f2e19e6de9b4062278dae7d31a730b2ecf6d7f2` incorpora #2738. | Evitare una doppia integrazione. Controllare la CI e il deploy della revisione scelta. |
| Conversione | `session_text.py` accetta tempi in ms e riconosce le didascalie senza processor. Un marcatore iniziale può trattenere l’intero blocco. | Applicare prepare_rows prima della composizione e conservare l’originale. Verificare i confini. Non indebolire i controlli del Worker. |
| Servizio proposto | `lt-seduta-1` ammette read, maker e updated. Un valore firmato per scheda in KV. | Distinguere lo stato di verifica da read e il numero di edizione dalla data. Verificare chiave pubblica, binding SEDUTE e configurazione del distributore. |
| Lettore proposto | `sessionText.ts` riduce risposte diverse da 200 a null. | Distinguere 204 senza copia, 503 indisponibile ed errore di validazione. Non mostrare dati obsoleti. |
| Rilascio | Il distributore effettua PUT e rilettura. Il formato non impone un predecessore. | Controllare la successione prima della scrittura ed evitare invii concorrenti. Verificare anche la pagina pubblica dopo PUT e DELETE. |

Le sette prove di `tests/test_archivio_session_text.py` della revisione integrata sono state eseguite localmente con dati sintetici, inclusa la prova Node con chiave effimera e trasporto simulato. Il risultato non attesta configurazione o pubblicazione in produzione.

## Dall’ordine del giorno agli interventi

1. **Numerazione.** Conservare l’ordine della convocazione iniziale. Per ogni prosecuzione confrontare gli oggetti e gli identificativi delle proposte nei due avvisi. Registrare entrambe le posizioni. Il 9 ottobre i punti 4–21 dell’avviso 3221 corrispondono ai punti 1–18 dell’avviso 3263 del 12 ottobre. Il giorno del dibattito può precedere quello del voto.
2. **Esito.** Distinguere le comunicazioni, le interrogazioni, i rinvii e le decisioni. Separare voto procedurale, emendamenti, testo finale e immediata eseguibilità. Un resoconto di stampa può dare un esito attribuito alla testata con collegamento. Una nota di pubblicazione documenta l’atto e il suo oggetto. Per certificare il risultato acquisire il testo della deliberazione.
3. **Voto individuale.** Verificare organo, data, proposta, deliberazione e appello. Usare solo appelli pubblici espliciti verificati contro i totali con `scripts/civic/councilVotes.mjs`. Tenere separati favorevoli, contrari, astenuti e assenti per ciascun appello. In caso di voto segreto o di soli totali omettere le attribuzioni. Una dichiarazione di voto non prova il voto espresso.
4. **Interventi.** Indicare registrazione, giornata, inizio e fine nel registro privato. Verificare sull’audio i confini. Etichettare i rimandi provvisori come minuti indicativi. Collegare un dibattito comune a tutti i punti interessati senza moltiplicare le votazioni. Conservare separatamente il testo e le attribuzioni secondo le regole di firma.
5. **Pagina.** Per un punto con appello usare la data e il numero dell’atto per trovare il capitolo firmato. In assenza di atto usare la chiave del punto solo nella giornata dell’avviso originale. Nelle prosecuzioni con numerazione diversa occorre una corrispondenza esplicita. Un capitolo interamente trattenuto non genera un pulsante di lettura.
6. **Collaudo.** Provare il salto partendo dalla giornata sbagliata, un emendamento seguito dal voto finale, la ricerca per nome e la pagina senza archivio. Verificare il risultato su telefono e desktop. A ogni nuova edizione controllare i collegamenti dopo una rettifica o un ritiro.

### Restituire il dibattito per punto

Conservare il numero e il titolo della prima convocazione. In caso di rinvio verificare il collegamento per oggetto e atto, indicando la data effettiva. Per ogni punto documentato:

1. Formulare la questione concreta su cui si è discusso.
2. Attribuire proposta, ragioni, obiezioni e repliche alle persone o ai gruppi esplicitamente identificati dalla fonte. Distinguere il ruolo della Giunta da quello dei consiglieri. Segnalare le discussioni comuni a più punti.
3. Chiudere con la decisione o, per le interrogazioni, la risposta e gli eventuali impegni. Distinguere le scadenze dichiarate da quelle mancanti.
4. Citare la fonte. Etichettare le sintesi di stampa come tali. Non usarle come trascrizioni verificate né dedurre voti dalle posizioni espresse. Se manca un riscontro, omettere l’attribuzione.
5. Conservare i tempi per la sincronizzazione del video. Offrire il riascolto senza esporre minutaggi nell’indice del dibattito. Il filtro per persona deve mantenere anche le repliche degli altri partecipanti.

A ogni revisione ricontrollare nomi, date, fonti ed esiti. La sintesi non modifica i requisiti ERM per pubblicare la trascrizione.
