# Cronaca di Lamezia

La [rassegna](/artifacts/lamezia-trasparente/src/pages/Cronaca.tsx) raccoglie episodi descritti dalla stampa nel comune di Lamezia Terme dal 1° gennaio 2026. Si trova in **Territorio e legalità → Cronaca di Lamezia**, all’indirizzo `/cronaca/`. Riferimento [#2384](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2384).

L’archivio documenta quello che si è riusciti a ricostruire dalle notizie. Copertura dei siti, riprese di comunicati e disponibilità di aggiornamenti condizionano la selezione. I periodi senza schede restano scoperti. Le frequenze non stimano i reati avvenuti, denunciati o accertati. La questione delle statistiche ufficiali e dell’eventuale cartografia resta distinta in [#401](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/401).

## Catalogo e unità di lettura

Il [catalogo di ricerca](../artifacts/lamezia-trasparente/src/data/cronacaCatalogo.json) riproduce le 69 voci in 16 famiglie di `dati/catalogo.csv` del registro di Caivano 5.0, edizione del 20 dicembre 2026. Conserva ordine, codici, denominazioni, corrispondenze ICCS orientative e termini. Il controllo confronta i cinque campi di ogni riga con l’impronta dell’originale. Le parole chiave aiutano a trovare notizie. L’attribuzione del codice richiede la lettura del testo. Le voci locali non sostituiscono le classificazioni ufficiali.

Una [scheda](../artifacts/lamezia-trasparente/src/data/cronaca.json) identifica un episodio. Le voci in `codici` seguono l’ordine delle condotte in `evento.offences`. Con più codici si ritrova la stessa scheda sotto più voci. Il filtro per testata mantiene visibili anche le altre fonti dell’episodio. I conteggi distinguono gli ID degli episodi dagli ID degli articoli, anche quando la relazione è molti a molti.

- L’11 gennaio le cronache distinguono un furto e il tentativo nel negozio accanto. I due obiettivi hanno schede distinte e condividono pubblicazioni. Il numero di persone o di articoli non determina il numero di episodi.
- Due ricostruzioni riferiscono a giorni diversi la sottrazione di una corona in cattedrale. La scheda conserva entrambi gli estremi e segnala il conflitto.
- Un intervallo ricavato da un’espressione relativa richiede una motivazione nel testo. Per «la settimana scorsa» si usa la precedente settimana di calendario, lunedì–domenica. Le schede a cavallo di più mesi hanno una voce dedicata. Un riscontro di una situazione in corso si distingue dal suo inizio.
- La pubblicazione di un articolo, un controllo, un arresto, un provvedimento o un’assoluzione non datano automaticamente la condotta. Aggiornare la scheda pertinente con fonte ed esito, anche favorevole. Escludere dai conteggi i fatti anteriori al 2026, quelli senza periodo sostenibile, i resoconti cumulativi irrisolti e i casi per i quali si conosce soltanto la residenza, la sede dell’autorità o il luogo dell’arresto.

## Fonti e aggiornamenti

| Fonte | Uso | Limite |
| --- | --- | --- |
| [LameziaTerme.it](https://www.lameziaterme.it/feed/), [Corriere di Lamezia](https://www.corrieredilamezia.it/feed/), [LameziaInforma](https://www.lameziainforma.it/feed/), [City One](https://cityonelamezia.it/feed/) | Scansione dei feed pubblici e ricerca negli archivi | Le finestre RSS sono brevi. Il luogo può essere citato solo incidentalmente. |
| [il Lametino](https://www.lametino.it/cronaca/), [ANSA Calabria](https://www.ansa.it/calabria/), [Corriere della Calabria](https://www.corrieredellacalabria.it/), [LaC News24](https://www.lacnews24.it/), [CN24TV](https://cn24tv.it/), [Radio Azzurra](https://www.radioazzurra.news/), [Soverato Web](https://www.soveratoweb.com/) | Spoglio per periodo, luogo e condotta, verifica sulla pagina originale | Le testate possono riprendere la stessa nota. Una data di aggiornamento può differire dalla prima pubblicazione. |
| [Questura di Catanzaro](https://questure.poliziadistato.it/it/Catanzaro), [Carabinieri](https://www.carabinieri.it/), [Guardia di Finanza](https://www.gdf.gov.it/), [Vigili del fuoco](https://www.vigilfuoco.it/) | Ricerca di conferme, smentite, contesto e sviluppi | Comunicati selettivi. I riferimenti a indagini non dimostrano responsabilità. |

Usare pagine pubbliche nel rispetto delle condizioni di accesso. Non si presume licenza aperta per testi, foto, video o banche dati. Conservare solo riferimenti bibliografici e formulazioni proprie limitate ai fatti essenziali. Le pagine esterne possono contenere particolari personali assenti dalla rassegna. Scartare URL con nomi di privati o informazioni identificative sensibili. Non riprodurre dettagli che rendano riconoscibili vittime, persone indagate o minori. Sospendere i casi ad alto rischio per revisione umana.

[GitHub Actions](../.github/workflows/cronaca-lamezia.yml) controlla i quattro feed ogni sei ore, al minuto 37 UTC, e a ogni nuova edizione integrata. L’esito in `cronaca-indice` resta disponibile per 14 giorni. Conserva testata, data di pubblicazione, impronta del collegamento e presenza in archivio. Omette titoli, URL e classificazioni proposte. La chiave stabile consente il confronto con altri spogli. Il processo ha permessi di sola lettura sul repository. Un risultato positivo richiede di consultare il feed o l’archivio della testata per quella data.

Lo spoglio redazionale completa i feed con le novità e il recupero dei mesi meno coperti. Il sito distribuisce l’ultima edizione integrata dopo il passaggio in pull request e la distribuzione. La revisione esposta in pagina è quella delle schede, mai l’ora di un tentativo di connessione.

1. Eseguire lo spoglio in una directory di lavoro e consultare anche gli archivi. Un canale fallito produce un esito esplicito e codice 2. Il file di proposte rimane fuori dal repository. Esaminare i risultati anche se il link è già citato. Ripetere la ricerca per rettifiche, archiviazioni, assoluzioni e sentenze successive.
2. Leggere i testi. Confrontare data, comune, dinamica, obiettivo e riferimenti con le schede, comprese quelle di altri mesi, e con l’inventario interno se disponibile. Nessun trasferimento automatico dall’inbox LTCEDS. Due testate diverse sono il minimo scelto per la rassegna giornalistica. Non sono necessariamente riscontri indipendenti.
3. Per inserimenti nuovi usare UUIDv7 stabili. Per un evento già risolto riutilizzare l’identificativo canonico quando l’unità coincide. Verificare manualmente suddivisioni, fusioni e contraddizioni. Mantenere lo stesso `source_id` per lo stesso articolo, comprese le fonti condivise. Conservare gli identificativi alle correzioni. Aggiungere domini verificati solo aggiornando anche l’elenco `testate` in [cronaca.ts](../artifacts/lamezia-trasparente/src/lib/cronaca.ts) e documentando i canali.
4. Redigere una proiezione pubblica minima secondo [LTCEDS](architecture/ltceds-v1.md) e validare schema, semantica, pertinenza e riservatezza. La posizione rimane comunale e priva di geometria. `classification_pending` riguarda il raccordo ufficiale. La scheda editoriale è autonoma rispetto alle tabelle operative e non modifica gli stati del monitor o dell’API. Sono escluse pubblicazioni automatiche da un titolo o da un esito RSS.
5. Se una fonte corregge o smentisce il fatto, integrare lo sviluppo o ritirare la scheda dalla distribuzione, documentando la modifica nella PR. Eseguire i controlli, ispezionare il diff e proporre solo modifiche sostanziali. Dopo l’integrazione controllare la pagina distribuita.

## Verifica riproducibile

Dalla radice del progetto con Python 3.11 o successivo, `jsonschema` 4 e dipendenze pnpm installate. Lo spoglio RSS usa solo la libreria standard. L’opzione facoltativa `--csv` di registro.py consente il confronto diretto con il CSV di riferimento senza includere l’archivio di ricerca.

```sh
python3 scripts/cronaca/registro.py --rss > /tmp/cronaca-proposte.json
python3 scripts/cronaca/registro.py
python3 -m unittest discover -s scripts/cronaca
pnpm --filter @workspace/lamezia-trasparente run test src/test/cronaca.test.tsx
node scripts/architecture/renderConceptualCatalog.mjs
pnpm run typecheck
pnpm run build
```
