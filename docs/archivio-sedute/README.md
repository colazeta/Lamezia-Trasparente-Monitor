# Archivio consiliare · Manuale operativo

**Modello di riferimento.** Per ogni seduta usare il [contratto di output YouTube–ERM](contratto-erm.md). Modificare sempre quel contratto e registrarne la versione.

**Versione 1.1 · 13 dicembre 2026 · [#2232](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2232)**

Il sito può mostrare da subito gli avvisi già revisionati. Per i nuovi documenti il servizio è chiuso all’origine. Nessun originale, chiave, registro compilato o edizione è incluso nel repository. La pubblicazione richiede un’autorizzazione organizzativa distinta dal merge.

**[Parti da qui · Attivazione locale e criteri di arresto](attivazione.md)**

- [Pacchetto offline](installer.md), [controllo del computer](postazione.md) e [due pratiche in bozza](kit.md).
- **[Gli interventi in aula, per punto e per persona](interventi.md)**
- **[Il testo di una seduta, dal file audio alla pagina](testo-nella-scheda.md)**
- [Valutazione del primo lotto](pilota.md) e [verifica pubblicazione e ritiro](distribuzione.md).
- [Audit UE e Italia](audit.md) e [fonti comunali, regolamenti e CIG](comune.md).
- [Informativa, registro dei trattamenti, LIA, DPIA, scadenze, diritti e incidenti](governance.md).
- [Prima bozza per le clausole dei due affidamenti](istanza-contratto.md) e [seconda bozza eventuale per due estratti](istanza.md). Nessun invio.
- [Schema del registro privato](../../scripts/archivio_sedute/schema.sql) e [contratto pubblico di lettura](../../lib/api-spec/archivio-sedute.openapi.yaml).

## Cosa passa tra i cinque livelli

| Livello | Operazione e stato | Condizione per proseguire |
| --- | --- | --- |
| 1 · Acquisizione | `inventory.mjs`, `sync`, `request`, `import`. Identificativo casuale del documento, ID seduta v0, provenienza, titolo del trattamento, ricezione UTC, termine, formato, classe, SHA-256 | Corrispondenza col manifesto. Un errore invalida il lotto. Un hash autoprodotto attesta continuità dei byte, non autenticità o approvazione comunale. |
| 2 · Archivio riservato | `state.ltvault` e un `.ltblob` per documento. SQLite v2 in memoria con vincoli relazionali, scrittura esclusiva e sostituzione atomica del catalogo cifrato. Originali cifrati in blocchi da 1 MiB con una chiave per documento. | Operatore locale, directory privata fuori da Git, passphrase, integrità AES-256-GCM. Chiave del catalogo da scrypt con sale casuale e parametri N=65536, r=8, p=1. Nessuna migrazione del database web. |
| 3 · Trattamento | `inspect` e `prepare`. Estrazione UTF-8 o PDF testuale, segnalazioni contestuali e oscuramenti manuali nel registro cifrato. Stato `pending`. | Regime pubblico documentato, fonte in corso di validità, data e organo verificabili. Si ricostruiscono solo caratteri ammessi. Nessun PDF annotato, metadato nascosto, audio o immagine passa al sito. |
| 4 · Redazione | `preview`, `approve`, `reject`, `withdraw`. In produzione servono inoltre `allow-receipt` prima della ricezione e `allow-web` per ogni copia. Il revisore confronta la fonte, controlla il contesto, registra le verifiche di G06–G07 e firma. | Stato `approved`, firma Ed25519 valida riferita all’impronta dell’esatto contenuto, comprese provenienza, regole, maschere e relazioni. Incertezza o classificazione incompleta bloccano. |
| 5 · Consultazione | `release` rigenera l’intera edizione e ricontrolla ogni originale incluso. Una seconda postazione verifica le firme e può sostituire la sola chiave `current`. Il Worker esistente serve `/api/archivio-sedute` e React presenta `/archivio-sedute`. | Firma, schema chiuso, ambiente, scadenza, validità dei collegamenti. Senza configurazione o in errore il Worker restituisce 503 senza corpo, la pagina mantiene gli avvisi e scarta gli estratti. |

La chiave di collegamento è quella delle [schede revisionate](../../artifacts/lamezia-trasparente/src/data/councilSessionV0Reviewed.ts). Separare gli eventuali record solo editoriali, con data ignota e di dimostrazione. Al primo controllo su `4ecdc358` risultano 87 schede con provenienza istituzionale, 3 del Consiglio e 84 delle commissioni. Di queste, 86 hanno data verificata e 1 è un’integrazione senza data. Le 6 schede di contesto prive di provenienza istituzionale sono escluse. `not_acquired` riguarda il deposito locale. L’assenza di un file non attesta che non esista o che il Comune sia inadempiente.

La vecchia scrittura `POST /api/convocazioni/:id/report` risponde 410 prima dei parser. Le risposte storiche escludono resoconti, interventi e voti individuali. Il conteggio vuoto con `votesAvailable=false` è indisponibilità. I client devono aggiornarsi. Nessuna cancellazione delle tabelle storiche e nessuna importazione da esse. Il deploy delle API è distinto da quello delle pagine. Verificare anche la dismissione delle versioni precedenti prima di usare dati reali.

## Collaudo riproducibile, interamente sintetico

Usare Linux, Python 3.12 o 3.13 con SQLite ≥ 3.37 e supporto serialize/deserialize, Poppler aggiornato in `/usr/bin/pdftotext`, Node 24, pnpm 10.28.1. Installare il software in un ambiente pulito prima di isolare la postazione. I test usano directory temporanee e chiavi effimere. La prova del Worker esercita anche il contratto di produzione solo su una simulazione locale con chiave usa e getta. Non caricare i file di prova nel servizio reale.

```sh
python3 -m pip install -r scripts/archivio_sedute/requirements.txt
pnpm install --frozen-lockfile
python3 -m unittest discover -s tests -p 'test_archivio_*.py'
python3 scripts/archivio_sedute/guard.py --git
pnpm run architecture:audit
pnpm run typecheck
pnpm run build
node scripts/check-v0-static-fallback.mjs
```

Per provare anche la console, dalla radice del progetto aprire un terminale senza registrazione e usare una directory temporanea separata. Il comando `demo` genera solo un testo segnaposto identificato come sintetico, un inventario e tre modelli. La console rifiuta input e output rediretti. Ogni comando richiede la passphrase senza mostrarla. Usare due segreti diversi di almeno 16 caratteri, senza passarli sulla linea di comando.

```sh
umask 077
D=$(mktemp -d)
mkdir "$D/vault" "$D/editor" "$D/inbox" "$D/out"
python3 -m scripts.archivio_sedute.demo "$D/inbox"
python3 -m scripts.archivio_sedute keygen "$D/editor" --actor revisore
python3 -m scripts.archivio_sedute init "$D/vault" --actor custode --mode synthetic
python3 -m scripts.archivio_sedute sync "$D/vault" --actor custode --input "$D/inbox/sessions.ltin"
python3 -m scripts.archivio_sedute request "$D/vault" --actor custode --input "$D/inbox/request.ltin"
python3 -m scripts.archivio_sedute requests "$D/vault" --actor custode
python3 -m scripts.archivio_sedute import "$D/vault" --actor custode --input "$D/inbox/batch.ltin"
python3 -m scripts.archivio_sedute inventory "$D/vault" --actor custode
```

All’inizializzazione inserire la chiave **pubblica** base64 prodotta da `keygen`. Per `DOC` usare l’ID restituito da `import`. Sostituire `INSERIRE_ID_DOCUMENTO` nella copia locale di `draft.ltin` con lo stesso ID. La prova deve mostrare due omissioni e nessun indirizzo nella proposta. `inspect` mostra invece il testo privato e le posizioni in chiaro nel terminale.

```sh
read -r DOC
python3 -m scripts.archivio_sedute verify "$D/vault" --actor custode --id "$DOC"
python3 -m scripts.archivio_sedute inspect "$D/vault" --actor custode --id "$DOC"
python3 -m scripts.archivio_sedute prepare "$D/vault" --actor custode --input "$D/inbox/draft.ltin"
```

Per `ITEM` usare il nuovo ID della proposta. La persona che decide rilegge l’anteprima e deve confermare ciascun controllo applicabile, inclusa l’assenza di dati per le categorie non presenti. Annotare l’impronta, il riferimento alla motivazione e la durata. In caso di dubbio interrompere o utilizzare `reject` con il codice del fascicolo. Un rifiuto è definitivo per la proposta.

```sh
read -r ITEM
python3 -m scripts.archivio_sedute preview "$D/vault" --actor revisore --id "$ITEM"
python3 -m scripts.archivio_sedute approve "$D/vault" --actor revisore --key "$D/editor/editor.ltkey" --id "$ITEM"
python3 -m scripts.archivio_sedute release "$D/vault" --actor revisore --key "$D/editor/editor.ltkey" --outbox "$D/out"
python3 -m scripts.archivio_sedute withdraw "$D/vault" --actor custode --id "$ITEM"
python3 -m scripts.archivio_sedute release "$D/vault" --actor revisore --key "$D/editor/editor.ltkey" --outbox "$D/out"
python3 -m scripts.archivio_sedute delete "$D/vault" --actor custode --id "$DOC"
python3 -m scripts.archivio_sedute purge "$D/vault" --actor custode
python3 -m scripts.archivio_sedute ledger "$D/vault" --actor custode
```

La seconda edizione deve contenere zero elementi. Entrambe devono essere rifiutate dal canale di distribuzione perché sintetiche. Eliminare l’ambiente temporaneo dopo il collaudo.

## Prima di ricevere materiale reale

Completare [G01–G05](governance.md), incluse la verifica del recapito privato e le condizioni del singolo lotto. La console è riservata al titolare o agli incaricati autorizzati. È un’interfaccia locale a utente singolo. Il codice operatore documenta la sessione, senza autenticare da solo la persona. Usare identità OS nominative, volume cifrato e swap disattivato, postazione isolata senza rete, registrazione terminale, backup automatici, telemetria, indicizzazione o sincronizzazione. Tenere il supporto di firma separato. Non riusare chiavi o directory di collaudo. Non usare il dev server sulla postazione riservata. Tenere aggiornati sistema e parser e isolare l’apertura di file non fidati. Non usare Docling, le pipeline Albo, notebook online, embedding o modelli esterni per il materiale. WhisperX è ammesso solo in locale, su registrazioni di sedute pubbliche, con la [procedura del testo](testo-nella-scheda.md).

Seguire la [procedura di attivazione](attivazione.md). Il deposito nasce senza autorizzazioni. In produzione occorrono una postazione verificata, una chiave dedicata e riferimenti a decisioni firmate con scadenza. Directory dell’utente 0700, file 0600, nessun link, nessun albero Git. Preparare sulla postazione pubblica l’inventario minimo usando una revisione verificata del repository.

```sh
umask 077
(cd scripts && node --import tsx archivio_sedute/inventory.mjs) > "$D/inbox/sessions.ltin"
```

Trasferire il solo inventario alla postazione privata. Controllare integrità e numero di righe, quindi usare `sync` con il percorso privato. Ogni sincronizzazione sostituisce l’elenco attivo. Un avviso scomparso o modificato impone il riesame delle proposte interessate. Per aggiungere nuove sedute aggiornare prima le schede v0 con il [metodo esistente](../data-sources/council-and-commission-sessions.md). Evitare inferenze dalla sola data dell’Albo.

## Formati privati

Per il pilota usare il [kit guidato](kit.md). Per le altre pratiche usare i formati seguenti, senza riciclare le copie del collaudo. JSON UTF-8 con chiavi univoche, dimensione massima 4 MiB. Le causali sono codici di fascicoli separati, mai generalità o motivazioni in chiaro. Dopo l’importazione verificata rimuovere le copie d’ingresso e gli appunti di lavorazione.

- **Pratica.** `id`, `reference`, `state`, `due` (data ISO o null) e `targets` (coppie ID seduta e tipo). Per il solo contratto usare `CIG-BC8D785F73` come ID e lista vuota. Da `draft` si passa a `sent` solo dopo un invio effettivo. Gli stati successivi comprendono `suspended`, `partial`, `received`, `refused`, `review`, `closed`. Aggiornare le scadenze a mano dopo sospensioni, calcolandole sulla ricezione effettiva. `requests` segnala le scadenze superate. Nessun invio automatico.
- **Lotto.** Lista di 1–500 record. `file` è il nome neutro nella stessa directory del manifesto. `session`, `kind`, `origin`, `visibility` identificano contesto e regime. `received` è l’istante ISO con fuso, `days` va da 1 a 90 dalla ricezione. `provenance` rimanda alla consegna identificabile e `basis` alla motivazione sul trattamento riservato. `sha256` è l’impronta esadecimale attesa dei byte ricevuti. In produzione `request` deve riferirsi a una pratica in `received` o `partial` e `basis` a una decisione valida per quel perimetro. Il solo collaudo ammette `request` nullo. `parent` è opzionale. Un derivato può riferirsi all’originale della stessa seduta già acquisito. Eredita i limiti di visibilità e durata.
- **Fonti.** `notice`, `agenda`, `minutes`, `transcript`, `audio`, `video`, `motion`, `question`, `interpellation`, `resolution`, `attachment`. Provenienze distinte `official`, `technical`, `automatic`, `editorial`. Solo `public` è ammesso al nuovo ingresso in produzione. `mixed`, `reserved` e `unknown` restano bloccati, se già legittimamente detenuti. Chiedere una versione separata e minimizzata. Non importare materiale eccedente solo perché tecnicamente cifrabile.
- **Estrazione.** File fino a 8 GiB. Estrazione locale solo su TXT UTF-8 e PDF testuale fino a 32 MiB e due milioni di caratteri. Usare `inspect --page 1` per il PDF e per TXT con pagine separate da form feed. Niente OCR o trascrizione automatica. Per WAV, MP3, M4A, MP4, MOV, WebM, P7M, DOCX, ODT e immagini scansionate nel PDF usare una copia testuale controllata con `parent`. Il controllo della firma digitale del documento comunale è separato dal controllo SHA-256 e resta a carico del custode.
- **Proposta.** `document`, `kind`, `metadata`, `manual`. Ai tipi documentali si aggiungono `speech`, `present`, `absent`, `vote`, `pledge`. I metadati comprendono riferimento pubblico breve alla fonte, tema, contesto, eventuale amministratore verificato, pagina, secondi di inizio e fine, lista di ID già approvati e intervallo testuale. `offset` parte da zero, `length` è al massimo 32.000 caratteri. Per le maschere manuali `start` incluso ed `end` escluso sono relativi al testo selezionato, in punti di codice Python, dopo normalizzazione dei fine riga. I secondi del segmento sono invece riferiti alla registrazione. Richiederli sempre se il genitore è audio o video.
- **Decisione.** Esaminare l’intera pagina e il contesto circostante anche se l’estratto è breve. `source` deve consentire la risalita al documento, con numero, versione e data ove presenti. Nessun URL all’originale riservato. Per presenza, assenza, voto e verbale serve una fonte ufficiale. Nessuna scelta di voto nominativa, neppure nel testo. Verificare omonimie, duplicazioni e sostituzioni prima di attribuzioni e conteggi. Un nuovo collegamento, una correzione o una nuova versione richiede una nuova proposta. Gli oscuramenti automatici sono regole conservative in [privacy.py](../../scripts/archivio_sedute/privacy.py). Incrementare la versione delle regole ad ogni modifica e rivedere le copie. Non inserire mai dizionari con nomi reali nel repository.

## Distribuzione e ritiro

Il sito statico non contiene un archivio degli estratti. Il Worker usa un solo binding opzionale `SEDUTE` di Workers KV e la chiave pubblica `SEDUTE_VERIFY_KEY` in produzione. Nessuna credenziale o associazione KV è configurata da questa modifica. Niente binding nelle anteprime. Prima di attivarli documentare fornitore e trasferimenti, limiti del [piano gratuito](https://developers.cloudflare.com/kv/platform/limits/), log minimi, protezione del token, controllo delle copie e test di ritiro. Usare solo quote gratuite. In assenza di condizioni adeguate mantenere il servizio chiuso. L’archivio non dipende da Neon.

1. `release` esegue la pulizia delle scadenze, produce `current.ltrelease` fuori da Git e registra la sua impronta. Trasferire solo quel file alla postazione di pubblicazione e trasmettere separatamente l’impronta approvata. In caso di errore non riutilizzare vecchie edizioni.
2. Sulla postazione di pubblicazione impostare la chiave pubblica verificata e `SEDUTE_EXPECTED_SHA256` per l’ultima edizione. Il comando `node scripts/publish-session-edition.mjs /percorso/current.ltrelease` verifica offline la firma e le stesse condizioni del Worker. Confrontare conteggio, scadenza e impronta. Il file deve avere almeno 65 secondi di validità residua.
3. Solo dopo l’autorizzazione predisporre nell’ambiente del processo `CLOUDFLARE_ACCOUNT_ID`, `SEDUTE_NAMESPACE_ID` e `CLOUDFLARE_API_TOKEN` con i soli permessi KV necessari. Ripetere lo stesso comando aggiungendo `--publish`. Effettua una [sostituzione integrale](https://developers.cloudflare.com/api/kv/keys/methods/put/) con scadenza del valore, seguita da rilettura. Il pacchetto è limitato a 4 MiB e scade entro 24 ore o prima in base alle decisioni. Non distribuire pacchetti vecchi ripristinati da backup. Il possesso della chiave di firma o del token è un rischio residuo da gestire. Rimuovere immediatamente le copie di passaggio.
4. Verificare da più punti HTTP che conteggio, testi, ricerca e header coincidano con l’edizione autorizzata. Registrare la verifica G07. La ricerca avviene solo in memoria, senza query in URL né indici persistenti. La pagina azzera gli estratti quando viene nascosta, perde rete o riceve una risposta non valida. Ricontrolla ogni 60 secondi e al ritorno in primo piano. Nessuna direttiva HTTP impedisce a terzi di copiare ciò che leggono.
5. In caso di opposizione o dubbio usare subito `withdraw`. Il ritiro si propaga ai contenuti che dipendono dall’elemento. Per la cancellazione usare `delete` sull’ID documento. Per aggiornare un testo ritirare prima la versione precedente e sottoporre a nuova validazione la correzione e i rimandi. **Il ritiro locale va seguito da una nuova edizione pubblicata**, anche vuota. Controllare l’assenza dei risultati nelle schede già aperte e nelle nuove sessioni. La [propagazione KV](https://developers.cloudflare.com/kv/concepts/how-kv-works/) può superare 60 secondi. Se il rischio è urgente o la sostituzione fallisce, bloccare la rotta a monte, rimuovere il binding e la chiave corrente, revocare eventuali credenziali compromesse e attivare G09–G10. Chiedere il ritiro di cache e copie presso terzi. Non attestare la bonifica di copie fuori dal proprio controllo.
6. Eseguire `purge` giornalmente in sessione presidiata. Il registro tecnico documenta gli accessi riusciti e le operazioni confermate. Verificare a livello OS i tentativi falliti senza registrare i contenuti. La cifratura non rende il registro immune dal ripristino di vecchie versioni né garantisce la bonifica fisica su disco. Gestire snapshot, memoria, postazioni e rotazione delle chiavi secondo G08.

## Prevenzione degli errori di pubblicazione

Prima di qualsiasi push applicare `python3 scripts/archivio_sedute/guard.py --git` all’indice preparato. La CI ripete il controllo e le prove sintetiche. I deploy controllano l’indice e la build controlla il contenuto effettivo di `dist/public`. Il controllo cerca formati, firme e strutture note. Non può riconoscere ogni testo arbitrario né annullare una divulgazione già avvenuta in Git. La prima difesa resta la separazione fisica delle postazioni. Un incidente comprende anche copie in artefatti, log, fork, cache, backup e indici diversi da quello dell’archivio.
