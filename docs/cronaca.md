# Cronaca di Lamezia

La [rassegna](/artifacts/lamezia-trasparente/src/pages/Cronaca.tsx) raccoglie episodi descritti dalla stampa nel comune di Lamezia Terme dal 1° gennaio 2025. Si trova in **Territorio e legalità → Cronaca di Lamezia**, all’indirizzo `/cronaca/`. Riferimento [#2384](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2384).

L’archivio documenta quello che si è riusciti a ricostruire dalle notizie. Copertura dei siti, riprese di comunicati e disponibilità di aggiornamenti condizionano la selezione. I periodi senza schede restano scoperti. Le frequenze non stimano i reati avvenuti, denunciati o accertati. La questione delle statistiche ufficiali e dell’eventuale cartografia resta distinta in [#401](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/401).

## Catalogo e unità di lettura

Il [catalogo di ricerca](../artifacts/lamezia-trasparente/src/data/cronacaCatalogo.json) riproduce le 69 voci in 16 famiglie di `dati/catalogo.csv` del registro di Caivano 5.0, edizione del 20 dicembre 2026. Conserva ordine, codici, denominazioni, corrispondenze ICCS orientative e termini. Il controllo confronta i cinque campi di ogni riga con l’impronta dell’originale. Le parole chiave aiutano a trovare notizie. L’attribuzione del codice richiede la lettura del testo. Le voci locali non sostituiscono le classificazioni ufficiali.

Una [scheda](../artifacts/lamezia-trasparente/src/data/cronaca.json) identifica un episodio. Le voci in `codici` seguono l’ordine delle condotte in `evento.offences`. Con più codici si ritrova la stessa scheda sotto più voci. Il filtro per testata mantiene visibili anche le altre fonti dell’episodio. I conteggi distinguono gli ID degli episodi dagli ID degli articoli, anche quando la relazione è molti a molti.

- L’11 gennaio le cronache distinguono un furto e il tentativo nel negozio accanto. I due obiettivi hanno schede distinte e condividono pubblicazioni. Il numero di persone o di articoli non determina il numero di episodi.
- Due ricostruzioni riferiscono a giorni diversi la sottrazione di una corona in cattedrale. La scheda conserva entrambi gli estremi e segnala il conflitto.
- Un intervallo ricavato da un’espressione relativa richiede una motivazione nel testo. Per «la settimana scorsa» si usa la precedente settimana di calendario, lunedì–domenica. Le schede a cavallo di più mesi hanno una voce dedicata. Un riscontro di una situazione in corso si distingue dal suo inizio.
- La pubblicazione di un articolo, un controllo, un arresto, un provvedimento o un’assoluzione non datano automaticamente la condotta. Aggiornare la scheda pertinente con fonte ed esito, anche favorevole. Escludere dai conteggi i fatti anteriori al 2025, quelli senza periodo sostenibile, i resoconti cumulativi irrisolti e i casi per i quali si conosce soltanto la residenza, la sede dell’autorità o il luogo dell’arresto.

### Confronto con l’anno precedente

Su richiesta del titolare la pagina confronta il cumulato dal 1° gennaio con quello dell’anno precedente alla stessa data, per l’intero archivio, per la ricerca attiva e per ogni famiglia e tipologia del catalogo. La data limite è l’ultimo aggiornamento delle schede, non il giorno della visita. Un intervallo conta quando è concluso entro la data limite e resta dentro l’anno. Il filtro per periodo non modifica il confronto, gli altri filtri sì. La differenza è sempre in numero di schede. La percentuale compare solo con almeno 10 schede nell’anno precedente, perché sotto quella soglia uno o due episodi la farebbero oscillare troppo.

La variazione dipende anche dal lavoro di raccolta: quanti articoli sono stati letti, quali archivi erano accessibili, quanto del periodo è già stato recuperato. Cambia quando si aggiungono schede agli anni passati. Le ultime settimane dell’anno in corso sono di solito meno complete di quelle dell’anno precedente. Zero indica nessuna scheda, non l’assenza di fatti. Non usare colori o parole che facciano leggere un aumento come peggioramento della sicurezza o un calo come miglioramento.

### Sviluppi riferiti dalla stampa

Quando una scheda ha uno sviluppo (`procedural_summary`), il campo `fase` accanto a `codici` lo colloca in una delle voci di [cronacaFasi.json](../artifacts/lamezia-trasparente/src/data/cronacaFasi.json): indagini o misure, verso il giudizio, condanna, proscioglimento. Il testo dello sviluppo si legge nella scheda prima di aprire le fonti, così un esito favorevole è visibile quanto un arresto. La fase riassume l’ultimo passaggio riferito dalle testate, non è uno stato ufficiale del procedimento e non appartiene a LTCEDS. Con più persone o esiti diversi si usa la fase meno avanzata e si spiega nel testo. L’assenza significa che non abbiamo raccolto sviluppi, non che il caso sia chiuso.

### Collegamenti e riuso

- `/cronaca/#fatto-<event_id>` apre una scheda, anche oltre la prima pagina dell’elenco. L’`event_id` resta stabile alle correzioni.
- `/cronaca/?periodo=2025&tipo=I02&sviluppi=noti` riapre una ricerca. I parametri sono `q`, `periodo`, `famiglia`, `tipo`, `testata`, `luogo` e `sviluppi`. I valori sconosciuti si ignorano. L’indirizzo si forma solo con «Copia link», non durante la digitazione.
- «Scarica CSV» esporta le schede selezionate con formulazioni proprie, collegamenti agli articoli e avvertenza in ogni riga. Nessun testo delle testate.

## Statistiche e mappa · [#2389](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2389)

La selezione per anno include gli intervalli interamente contenuti in quell’anno, anche a cavallo di due mesi. Gli intervalli tra anni restano nel totale e nella classe separata. Il riepilogo segue i filtri e precede la paginazione. Ogni episodio contribuisce una volta a ciascuna famiglia o tipologia pertinente. Le barre non sono additive. La copertura mensile descrive sempre l’archivio intero. I mesi vuoti indicano lacune. Il recupero 2025 è iniziato con undici schede in nove mesi, senza campionamento rappresentativo. Nessuna graduatoria di rischio o inferenza sull’incidenza dei reati è giustificata. Il confronto annuale descritto sotto riguarda le schede raccolte.

Il raccordo pubblico in `src/data/cronacaLuoghi.json` associa ogni event_id a una sola chiave di `src/lib/cronacaLuoghi.ts`. Dopo aver letto le fonti della scheda, scegliere la strada, la piazza, la zona o il comune del fatto o del riscontro. Escludere luoghi di arresto e residenze incidentali. Generalizzare se necessario. Nessun civico, punto o centroide di comodo. Conservare solo il comune in caso di incertezza, contrasto o rischio di identificazione. Per esempio il 17 maggio le fonti indicano piazze differenti per il salone. Per la rapina di gennaio si conserva Nicastro, evitando di equiparare luogo dell’intervento e luogo preciso del fatto. Nel caso del distretto in piazza Borelli si usa Nicastro per mancanza di inquadratura della piazza nel repertorio.

### Zone

(30 dicembre 2026) L’unità è la [zona di analisi](geo/zone-di-analisi.md), confermata dal titolare. Vale per la mappa, per il filtro «Luogo indicato» e per la colonna `zone` del CSV. L’indirizzo di una zona è `/cronaca/?luogo=zona:scina`.

- Il luogo della scheda non cambia. La zona si ricava da lì con le regole dell’Atlante.
- Un episodio in una via che attraversa più zone compare in tutte, con «anche in altre zone». Sulla mappa pesa uno in tutto.
- Un episodio noto solo «a Nicastro», «a Sambiase» o «a Sant’Eufemia» si divide fra le zone comprese, in base ai residenti. La pagina dice quanti sono. Chi è noto solo nel comune non ha una zona.
- Nella scheda, sotto il luogo, c’è la sua zona. Con più di due c’è il numero.

### Luoghi e perimetri

Sono il dettaglio, con il comando «Luoghi». (#2413) Il titolare chiede di non inventare aree geografiche. **Una zona entra solo con il perimetro di una fonte.** Se il nome usato dalla stampa non ne ha uno, vale la zona ufficiale più piccola che lo contiene. L’elenco dichiara sempre di chi è.

| Luogo | Perimetro | Fonte |
| --- | --- | --- |
| Marinella, Sant’Eufemia, Aeroporto | Località omonime | ISTAT, basi territoriali 2021 |
| Area industriale Papa Benedetto XVI | Località «Zona Industriale I» e «II» | ISTAT, basi territoriali 2021 |
| Nicastro, Sambiase | Sezioni catastali A e B, i comuni uniti nel 1968 | Agenzia delle Entrate, INSPIRE |
| Lungomare | Zona OMI E26 | Agenzia delle Entrate, primo semestre 2026 |
| San Teodoro | Zona OMI B5, centro storico di Nicastro | Agenzia delle Entrate, primo semestre 2026 |
| Vie e piazze | Tracciato, più 60 m intorno | OpenStreetMap |
| Via Saverio D’Ippolito | Celle con almeno un civico, tutte nell’inquadratura verificata | ANNCSU, 2 giugno 2026 |
| Ospedale Giovanni Paolo II | Intorno di 150 m dell’edificio | Repertorio dei luoghi pubblici |

- Prima Nicastro, Sambiase e San Teodoro usavano gruppi di sezioni ISTAT scelti da noi. Non erano confini di nessuno.
- Prima le vie usavano i civici ANNCSU, che spesso hanno coordinate sbagliate. Entro 150 m dal tracciato cadevano 1 cella su 16 per via delle Rose, 33 su 115 per via dei Bizantini, 62 su 143 per via del Progresso. La mappa accendeva pezzi di città estranei al fatto.
- Le sezioni catastali sono grandi, circa 53 km² ciascuna. Un episodio noto solo «a Nicastro» pesa poco ovunque: è quello che sappiamo.
- Nella fonte catastale manca il foglio 22 di Nicastro, circa 1,4 km² a ovest di Zangarona. Il vuoto resta visibile.
- `perimetro` e `area` in `cronacaLuoghi.ts` registrano la fonte e la forma. `node scripts/build-atlante.mjs` si ferma se un luogo manca o usa un perimetro ricostruito. Le finestre `bounds` servono solo a mettere un cerchio quando la cronaca si aggiunge a un altro tema dell’Atlante.
- Per via D’Ippolito il rione citato nelle due cronache disambigua il nome ([riscontro toponomastico](https://www.waze.com/live-map/directions/it/calabria/lamezia-terme/rione-ciampa-di-cavallo?to=place.ChIJGTKoGfzlPxMRdL8rebGaBuw), solo per il nome).

La selezione per luogo è esatta, senza aggregazione spaziale tra livelli sovrapposti. Quella per zona raccoglie i luoghi che le appartengono.

### Mappa degli episodi

La scheda Mappa si apre anche da `/cronaca/#mappa`. La vista iniziale considera gli episodi della rassegna che suggeriscono una possibile fattispecie di reato. Per ogni nuova scheda e a ogni rettifica, leggere le fonti e aggiornare `src/data/cronacaIpotesi.json` con l’identificativo e il motivo sintetico di inclusione. Occorre un atto descritto dalle fonti (per esempio un furto), una specifica ipotesi o un riscontro investigativo pertinente. Il solo verificarsi di un incendio o di un incidente non basta. In caso di dubbio lasciare la scheda nella sola vista «Tutta la cronaca». La selezione editoriale è distinta dalla classificazione giudiziaria e non modifica il catalogo o le schede.

**È la carta dell’[Atlante unico](geo/atlante-unico.md), non una seconda mappa**: stesso componente, stessi colori, stesse classi, stessi perimetri. Cronache aggiunge i filtri della rassegna: ipotesi o tutta la cronaca, categoria, periodo. A parità di selezione i conti coincidono con il tema Cronaca dell’Atlante, e un test lo verifica. Ogni evento distinto contribuisce con peso uno, indipendentemente da articoli, testate e tipologie. Il peso si divide per la superficie del luogo. Nessuna sfumatura oltre il perimetro. I luoghi sovrapposti si sommano.

I casi noti solo a livello comunale si dividono su tutti i 161 km² del comune. Il contributo è uguale ovunque e non indica una posizione. «Quanto è precisa la posizione» ne riporta il numero.

Nel dettaglio le classi sono fisse, da 0,5 a oltre 8 episodi per km², e non cambiano con lo zoom o con i filtri. Per zona si ricavano dai 39 valori della selezione. La frequenza dipende anche dalla copertura della stampa, dalla disponibilità di riferimenti geografici e dalla loro precisione. Non rappresenta il rischio né un tasso di criminalità. Non si può dedurre la posizione del singolo fatto.

### Forma delle tre viste

(#2713, [confronto](design/confronti/cronache.webp)) Seguono i prototipi in `design/riferimenti-2026-12-28`: registro v2, scheda, statistiche v3. La mappa v3 è stata sostituita dalla carta dell’Atlante su richiesta del titolare. Le statistiche riprendono la logica della PR #2624.

- **Ultime.** Data e categoria sul petrolio, titolo sulla carta. Sotto il titolo il luogo, se è più preciso del comune, e il numero di articoli. Dal computer si legge anche l’inizio del racconto. La riga aperta diventa la testata della scheda, con l’episodio più recente e il precedente in fondo.
- **Mappa.** Dice dove. La carta dell’Atlante, la scala, l’elenco delle zone o dei luoghi e quanto è precisa la posizione. Una zona o un luogo scelto si accende sulla carta e porta alle sue schede in Ultime.
- **Statistiche.** Dice quanti. Una domanda per volta: andamento, categorie, esiti, fonti. Stesso periodo dei due anni, mesi conclusi. Il 2025 non ha un anno di confronto perché l’archivio comincia lì. Sabbia l’anno prima, verde petrolio l’anno scelto, in ogni grafico.

Ogni vista mostra solo il proprio contenuto ([confronto](design/confronti/cronache-viste.webp)). Nella mappa non ci sono schede, ricerca o grafici. Nelle statistiche non ci sono luoghi, mappe o schede. I filtri restano gli stessi passando da una all’altra.

La palette (`--stamp`, `--paper`, `--teal`, `--sand`, `--rust`) sta in testa a `cronaca.css`. Dentro la pagina i comandi usano il petrolio, di sera la sabbia, al posto del blu del sito.

## Fonti e aggiornamenti

| Fonte | Uso | Limite |
| --- | --- | --- |
| [LameziaTerme.it](https://www.lameziaterme.it/feed/), [Corriere di Lamezia](https://www.corrieredilamezia.it/feed/), [LameziaInforma](https://www.lameziainforma.it/feed/), [City One](https://cityonelamezia.it/feed/) | Scansione dei feed pubblici e ricerca negli archivi | Le finestre RSS sono brevi. Il luogo può essere citato solo incidentalmente. |
| [il Lametino](https://www.lametino.it/cronaca/), [ANSA Calabria](https://www.ansa.it/calabria/), [Corriere della Calabria](https://www.corrieredellacalabria.it/), [LaC News24](https://www.lacnews24.it/), [CN24TV](https://cn24tv.it/), [Radio Azzurra](https://www.radioazzurra.news/), [Soverato Web](https://www.soveratoweb.com/) | Spoglio per periodo, luogo e condotta, verifica sulla pagina originale | Le testate possono riprendere la stessa nota. Una data di aggiornamento può differire dalla prima pubblicazione. |
| [Questura di Catanzaro](https://questure.poliziadistato.it/it/Catanzaro), [Carabinieri](https://www.carabinieri.it/), [Guardia di Finanza](https://www.gdf.gov.it/), [Vigili del fuoco](https://www.vigilfuoco.it/) | Ricerca di conferme, smentite, contesto e sviluppi | Comunicati selettivi. I riferimenti a indagini non dimostrano responsabilità. |

Usare pagine pubbliche nel rispetto delle condizioni di accesso. Non si presume licenza aperta per testi, foto, video o banche dati. Conservare solo riferimenti bibliografici e formulazioni proprie limitate ai fatti essenziali. Le pagine esterne possono contenere particolari personali assenti dalla rassegna. Scartare URL con nomi di privati o informazioni identificative sensibili. Non riprodurre dettagli che rendano riconoscibili vittime, persone indagate o minori. Sospendere i casi ad alto rischio per revisione umana.

[GitHub Actions](../.github/workflows/cronaca-lamezia.yml) controlla i quattro feed ogni tre ore, al minuto 37 UTC, e a ogni nuova edizione integrata. L’esito in `cronaca-indice` resta disponibile per 14 giorni. Conserva testata, data di pubblicazione, impronta del collegamento e presenza in archivio. Omette titoli, URL e classificazioni proposte. La chiave stabile consente il confronto con altri spogli. Il processo ha permessi di sola lettura sul repository. Un risultato positivo richiede di consultare il feed o l’archivio della testata per quella data.

Lo spoglio redazionale completa i feed con le novità e il recupero dei mesi meno coperti. Il sito distribuisce l’ultima edizione integrata dopo il passaggio in pull request e la distribuzione. La revisione esposta in pagina è quella delle schede, mai l’ora di un tentativo di connessione.

1. Eseguire lo spoglio in una directory di lavoro e consultare anche gli archivi. Un canale fallito produce un esito esplicito e codice 2. Il file di proposte rimane fuori dal repository. Esaminare i risultati anche se il link è già citato. Ripetere la ricerca per rettifiche, archiviazioni, assoluzioni e sentenze successive.
2. Leggere i testi. Confrontare data, comune, dinamica, obiettivo e riferimenti con le schede, comprese quelle di altri mesi, e con l’inventario interno se disponibile. Nessun trasferimento automatico dall’inbox LTCEDS. Due testate diverse sono il minimo scelto per la rassegna giornalistica. Non sono necessariamente riscontri indipendenti.
3. Per inserimenti nuovi usare UUIDv7 stabili. Per un evento già risolto riutilizzare l’identificativo canonico quando l’unità coincide. Verificare manualmente suddivisioni, fusioni e contraddizioni. Mantenere lo stesso `source_id` per lo stesso articolo, comprese le fonti condivise. Conservare gli identificativi alle correzioni. Aggiungere domini verificati solo aggiornando anche l’elenco `testate` in [cronaca.ts](../artifacts/lamezia-trasparente/src/lib/cronaca.ts) e documentando i canali.
4. Redigere una proiezione pubblica minima secondo [LTCEDS](architecture/ltceds-v1.md) e validare schema, semantica, pertinenza e riservatezza. In LTCEDS la posizione rimane comunale e priva di geometria. Dopo la revisione associare esplicitamente anche il luogo editoriale, al massimo dettaglio sostenibile. `classification_pending` riguarda il raccordo ufficiale. La scheda editoriale è autonoma rispetto alle tabelle operative e non modifica gli stati del monitor o dell’API. Sono escluse pubblicazioni automatiche da un titolo o da un esito RSS.
5. Se una fonte corregge o smentisce il fatto, integrare lo sviluppo o ritirare la scheda dalla distribuzione, documentando la modifica nella PR. Eseguire i controlli, ispezionare il diff e proporre solo modifiche sostanziali. Dopo l’integrazione controllare la pagina distribuita.

## Dalla notizia alla scheda

`scripts/cronaca/redazione.py` accompagna i passaggi manuali dell’elenco precedente. Non legge gli articoli, non decide e non pubblica.

1. **Vedere se c’è da leggere.** Ogni esecuzione di [Cronaca di Lamezia · controllo fonti](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/workflows/cronaca-lamezia.yml) mostra nel riepilogo quante pubblicazioni attendono una lettura, per testata e data, e quali canali non hanno risposto. Nessun titolo, collegamento o ipotesi.
2. **Preparare la lista.** Riunisce gli spogli privati, toglie le notizie già citate o escluse, mette per primi i gruppi con più testate e segnala la scheda di cui la notizia potrebbe essere uno sviluppo. Il file contiene collegamenti: il comando rifiuta un percorso dentro il progetto.

   ```sh
   python3 scripts/cronaca/registro.py --rss > /tmp/rss.json
   python3 scripts/cronaca/archivi.py --mese 2026-12 --privato --out /tmp/archivi
   python3 scripts/cronaca/lametino.py --privato --out /tmp/lametino.json
   python3 scripts/cronaca/redazione.py coda --rss /tmp/rss.json --archivi /tmp/archivi/revisione.json --lametino /tmp/lametino.json --out /tmp/lista.md
   ```

3. **Escludere ciò che non serve.** `redazione.py scarta <indirizzo o chiave> --motivo altro-comune` annota la notizia in [scarti.json](../scripts/cronaca/scarti.json), così non torna in lista e non pesa sul riepilogo. Si conservano solo impronta, motivo e data. Altri motivi: `fuori-periodo`, `non-pertinente`, `gia-in-scheda`, `non-verificabile`. L’impronta non è una forma di anonimato: chi conosce l’indirizzo può ricalcolarla.
4. **Compilare la scheda.** Dopo aver letto le fonti si scrive una bozza breve. Senza `--scrivi` il comando mostra soltanto il risultato.

   ```json
   {
     "titolo": "Titolo descrittivo, senza nomi",
     "descrizione": "I fatti essenziali con parole nostre.",
     "dal": "2026-12-20",
     "voci": [{ "codice": "I01", "tentativo": false }],
     "luogo": "gorizia",
     "fonti": [
       { "url": "https://www.lameziaterme.it/…/", "pubblicata": "2026-12-20" },
       { "url": "https://www.corrieredilamezia.it/…/", "pubblicata": "2026-12-21" }
     ],
     "riservatezza_verificata": true
   }
   ```

   Facoltativi: `al` per un intervallo, `continuato`, `fonti_discordanti`, `sviluppi` con `fase`, `distinta_da`. `luogo` usa le chiavi di `cronacaLuoghi.ts`. Il comando genera gli identificativi, riusa quelli degli articoli già in archivio e aggiorna insieme schede e luoghi. Un errore elenca tutto ciò che manca. Si ferma con meno di due testate, con età, iniziali, targhe, telefoni o numeri civici nel testo e davanti a una scheda simile per data e voce o luogo. Se il fatto è davvero un altro, l’identificativo della scheda simile va in `distinta_da`.
5. **Aggiornare una scheda.** `redazione.py scheda --da <event_id>` ne stampa la bozza. Si corregge e si ripassa allo stesso comando. Identificativi e fonti restano invariati.

Il riconoscimento dei particolari personali copre solo le forme più comuni e non sostituisce la rilettura. Anche l’indirizzo di un articolo può contenere un nome. Le corrispondenze usano le parole degli indirizzi. Sulle 242 fonti già lette, escludendo di volta in volta quella in esame, la prima scheda proposta è giusta in 151 casi, sbagliata in 10 e assente in 81. È un controllo interno sulle stesse notizie usate per scegliere la soglia, non una misura su notizie nuove.

## Verifica riproducibile

Dalla radice del progetto con Python 3.11 o successivo, `jsonschema` 4 e dipendenze pnpm installate. Lo spoglio RSS usa solo la libreria standard. L’opzione facoltativa `--csv` di registro.py consente il confronto diretto con il CSV di riferimento senza includere l’archivio di ricerca.

```sh
python3 scripts/cronaca/registro.py
python3 -m unittest discover -s scripts/cronaca
pnpm --filter @workspace/lamezia-trasparente run test src/test/cronaca.test.tsx
node scripts/architecture/renderConceptualCatalog.mjs
pnpm run typecheck
pnpm run build
```

## Archivi e serie storiche · [#2391](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2391)

Lo script `scripts/cronaca/archivi.py` consulta gli indici pubblici WordPress di Corriere di Lamezia, City One, LameziaTerme.it e Corriere della Calabria. Per la testata regionale limita la ricerca a «Lamezia». Nella prima edizione sono state interrogate 96 finestre mensili su quattro testate e riconciliate le 443 pagine di risultati, incluse le pagine di LameziaTerme.it recuperate dopo errori temporanei. Al 20 dicembre 2026 risultano 39.401 pubblicazioni distinte e 1.645 riscontri lessicali, di cui 765 per il 2025 e 880 per il 2026. Per City One i primi due mesi del 2025 restituiscono zero documenti. LameziaInforma non è inclusa nello spoglio retrospettivo per indisponibilità dell’accesso automatico. Calabria7 (calabria7.news) è una fonte supplementare letta manualmente, come il Lametino e le altre testate citate nelle schede. Non tutte le pubblicazioni citate figurano negli indici consultati.

Si interrogano solo metadati accessibili pubblicamente per selezionare rinvii da leggere, rispettando le direttive robots e i limiti d’accesso. Nessuna licenza di ripubblicazione è presunta. Non distribuire testi, titoli originali o l’elenco delle ipotesi. Riesaminare condizioni e accessibilità prima di estendere l’acquisizione. L’azione giornaliera delle 03:17 UTC e i push pertinenti esaminano il mese aperto e uno storico a rotazione. L’avvio manuale riesamina l’intera serie dal gennaio 2025. I feed restano su ciclo di tre ore. I risultati minimizzati restano artefatti per 14 giorni senza scritture automatiche sul sito.

```sh
python3 scripts/cronaca/archivi.py --out /tmp/cronaca-indici
python3 scripts/cronaca/archivi.py --mese 2025-05 --mese 2025-06 --privato --out /tmp/cronaca-lettura
```

Per ogni mese locale si verificano totale dichiarato, pagine, ID e link distinti. Un errore mantiene le letture utili e segnala esplicitamente la lacuna. L’indice può cambiare nel tempo. Lo script cerca sia il territorio sia almeno una voce del catalogo nel titolo o nell’estratto. Può perdere notizie che citano il luogo solo nel corpo e segnalare fatti di altri comuni. Nella coda privata si propongono confronti fra testate diverse entro tre giorni con codice in comune e almeno due parole significative condivise nel titolo (Jaccard ≥ 0,20). Nessuna fusione automatica. Verificare anche i casi senza confronti e i resoconti cumulativi. Più fonti possono riprendere lo stesso comunicato. Usare l’ID WordPress per leggere la fonte e confrontare il testo con le schede.

Per aggiornare `cronacaSpoglio.json` mantenere una sola riga per coppia testata e mese. Integrare le finestre controllate conservando lo storico, senza sostituire dati completi con risultati parziali. Verificare eventuali cali a ritroso e i mesi vuoti. Il campo `al` indica l’ultimo aggiornamento, non la data degli eventi. Il grafico sulle pubblicazioni usa solo finestre con riscontro positivo sul totale dei documenti. Le serie sulle schede usano data del fatto o del riscontro. Nella zona ospedaliera si usa una finestra ampia attorno al riferimento di `geo-landmarks.ts`. Un conflitto solo di data non annulla un luogo concorde. Per ciascuna serie si conta ogni episodio una volta. Si omettono gli intervalli fuori da un singolo periodo e si riportano gli esclusi. Le serie non sono additive e la selezione delle schede resta incompleta.

La pagina si può aprire con la vista già attiva da `/cronaca/#statistiche`. La serie tematica della stampa usa gruppi T01–T06, I02 e D01–D03, una sola occorrenza per documento e gruppo. La scelta di un singolo archivio evita di sommare testate con diversa copertura. Il primo giorno di ogni mese la rotazione include anche il mese appena chiuso.

Il comando `python3 scripts/cronaca/lametino.py --out /tmp/lametino.json` legge l’indice pubblico https://www.lametino.it/sitemap.xml e le relative mappe. Limita la selezione a /cronaca/ e ai percorsi con termini geografici e del catalogo. Il campo lastmod serve solo alla ricerca. Modifiche di articoli più vecchi possono apparire fra i risultati, mentre URL generici, privi di data o di altre sezioni possono sfuggire. Queste piste sono escluse da tutte le serie sulle pubblicazioni. Con `--privato` i link rimangono in una copia locale temporanea destinata alla sola lettura. Il controllo settimanale della domenica e quello manuale conservano solo chiavi, stato di citazione e ultima modifica.

La cronologia iniziale mostra l’intero archivio con una scala comune ai due anni. Ogni barra attiva o rimuove il filtro mensile rispettando gli altri filtri. Il tratteggio evidenzia il mese dell’ultimo aggiornamento. Le barre comprendono soltanto le schede assegnabili a un mese. Quelle a cavallo di più mesi hanno un filtro separato. Le statistiche seguono la selezione, i volumi degli archivi giornalistici restano indipendenti.

Nella revisione di ottobre 2025 si separano gli spari con feriti del 23 e l’omicidio sul lungomare della notte tra il 23 e il 24. Gli sviluppi sullo stesso fatto non aggiungono episodi. Per le strade discordanti si conserva il comune. Marinella usa la finestra della località dell’Atlante. Gli incendi I02 con origine incerta rimangono descrittivi e non attestano dolo.

## Verificare anche gli scarti · #2391 e #2393

Per ripetere l’audit della [PR #2392](https://github.com/colazeta/Lamezia-Trasparente-Monitor/pull/2392), usare una nuova directory privata esterna al progetto. Il comando esegue un solo spoglio degli stessi quattro indici e include tutto il 20 dicembre, ora locale della testata. Gli indici restano modificabili. Sul Corriere della Calabria rimane il prefiltro della testata su «Lamezia», quindi le omissioni a monte restano fuori dal confronto. Le sitemap e gli RSS non entrano nel campione.

```sh
python3 scripts/cronaca/campione.py --al 2026-12-20 --out /tmp/cronaca-audit-2392
python3 -m unittest discover -s scripts/cronaca
```

- `copertura.json` riporta finestre, lacune, versioni, quote e seme. Un timeout o un errore 502, 503 o 504 senza istruzioni di attesa consente un solo nuovo tentativo dopo almeno dieci secondi. Valgono sempre robots e la sospensione per 401, 403 e 429. Una finestra mancante, parziale o duplicata, un’identità ripetuta o quote insufficienti bloccano il sorteggio. Un indice vuoto riconciliato indica zero documenti restituiti.
- `manifesto.csv` conserva le chiavi e gli esiti di selezione di tutte le righe valide. `integrazioni.csv`, se presente, contiene le sole piste aggiuntive, comprese le fonti già citate. I file possono ricondurre agli articoli. Conservarli soltanto per la verifica editoriale, senza inserirli nel repository, negli artefatti di CI o nelle statistiche del sito.
- `canale=base` riproduce il filtro originario. Il lessico di ricerca aggiunge, per esempio, «in fiamme», «lite» insieme a un intervento e cadute da impalcature. Le varianti geografiche costituiscono una selezione di `geo-landmarks.ts` e `cronacaLuoghi.ts` con grafie giornalistiche. Via Piave, piazza Mazzini o San Teodoro possono indicare più comuni. Il campo `supplemento` registra regole esplorative successive su occupazioni, demanio, reflui, munizioni e sequestri di prodotti. Verificare anche la natura esclusivamente amministrativa di un possibile illecito. Queste regole non entrano nel sorteggio e richiedono un test su dati nuovi.
- `coda` indica la lettura da fare, `avvisi` raccoglie più cautele per articolo. Il riferimento a un tribunale, a un arresto o a una residenza non basta per localizzare il fatto. Distinguere il luogo e la data della condotta da quelli del riscontro. Per un esito favorevole cercare la scheda da aggiornare. Per un incendio verificare l’origine senza presumere dolo. Nessuna regola modifica il catalogo comune con Caivano, crea schede o sostituisce la revisione di riservatezza.

### Disegno e lettura

In ciascuno degli otto strati testata × anno si ordinano gli ID per impronta di seme, fase, dominio e ID WordPress. L’ordine delle pagine non influisce. P ed E sono estrazioni pseudocasuali senza reinserimento. Gli indici che non riportano il comune o il tema nel titolo o nell’estratto possono richiedere la lettura del testo originale.

| Gruppo | Per strato | Totale | Utilizzo |
| --- | ---: | ---: | --- |
| P | 30 | 240 | Selezioni del filtro iniziale |
| E | 100 | 800 | Esclusioni iniziali, senza priorità tematica |
| D | 30 | 240 | Diagnosi sugli esclusi rimasti dopo E, esclusa da ogni stima |

D cerca 15 recuperi, 8 indizi senza luogo e 7 senza tema. I posti liberi passano ai gruppi con riserve nello stesso ordine. Il file `campione.csv` contiene le informazioni per il coordinamento, inclusi popolazione N e peso N/n per P ed E. Tenere separati i due fascicoli di lettura. B comprende un quinto di ogni gruppo in ciascuno strato, con ordine distinto. Non mostrare al secondo revisore le selezioni, i giudizi di A o le schede di coordinamento.

Registrare in `esito` Y per un rinvio utile a verificare un episodio locale compatibile con il periodo, N in assenza di elementi pertinenti, U quando le informazioni restano insufficienti. Annotare in `motivo` la ragione e in `lettura` il livello di consultazione. Non sostituire i casi irrisolti. La stessa fonte può documentare più episodi, mentre più fonti possono riprendere la stessa nota. Prima di proporre una scheda verificare sul testo data, comune, dinamica, fonti, eventuali esiti e possibili duplicazioni. Separare le classificazioni automatiche dalle valutazioni umane.

```sh
cd /tmp/cronaca-audit-2392
python3 "$OLDPWD/scripts/cronaca/indicatori.py" campione.csv lettura_A.csv --seconda lettura_B.csv
```

Omettere `--seconda` finché B non è completa. Il rapporto distingue conteggi grezzi, quota ponderata Y, quota U e sensibilità all’inclusione di tutti gli U. Per ciascuno dei due gruppi P ed E, l’intervallo al 95% combina i limiti ipergeometrici esatti degli strati con correzione di Bonferroni, assumendo equiprobabilità del sorteggio. Misura l’incertezza del campionamento delle etichette Y. Non copre errori di lettura, variazioni degli indici o notizie mancanti. Su B si calcolano accordo osservato, matrice A × B e kappa di Cohen non ponderato, lasciato nullo se indefinito. Risolvere a parte i disaccordi. Per confronti con Caivano usare la stessa unità documentale e distinguere sempre testate, periodo e protocollo. Le quote non stimano l’incidenza dei reati o la quota di tutti i fatti intercettati.

### Verifica mobile dei 60 giorni

Il controllo giornaliero delle 03:17 UTC e gli avvii manuali producono anche
`audit60` per sette giorni. Il file include le impronte delle pubblicazioni
escluse. Le verifiche di completezza riguardano mesi interi fino al giorno
di esecuzione, le righe soltanto 60 date di pubblicazione, estremi inclusi
in ora italiana. Confrontare per chiave con la coda privata. Riesaminare
anche le esclusioni prive di indicatori e leggere i testi prima di decidere.
Un errore di copertura lascia consultabile l'esito parziale.
Il Quotidiano del Sud entra fra i riscontri supplementari su singoli articoli
pubblici, da verificare a ogni sviluppo. Solo collegamenti e sintesi originali.
Non si aggiunge agli archivi del confronto. Due testate possono riprendere
lo stesso comunicato. Verificare separatamente data, luogo e rettifiche.

Prima verifica, dal 29 ottobre al 27 dicembre 2026. Su 3.765 chiavi distinte,
193 superano il filtro ordinario. La seconda ricerca trova una variante
geografica relativa a una rotatoria, insufficiente a documentare un episodio.
Il controllo successivo riguarda le segnalazioni senza luogo esplicito (442) e con
termini procedurali senza tema (38). Non è una misura del richiamo.
Due recuperi redazionali dalla coda di verifica, già intercettati dallo spoglio,
riguardano il municipio il 13 novembre e il furto del 18 dicembre.
Per i danni a due auto in via Gorizia, TEN TV colloca il fatto nella mattina
del 4 novembre e Video Calabria comprende anche la notte precedente.
La scheda usa l’intervallo 3–4 novembre e distingue la segnalazione del 4.
Ricontrollare le date dei controlli sulla A2 e sull’arma modificata, i disordini
nel locale e il secondo riscontro per Savutano. Per la SP 113
verificare eventuali sviluppi senza dedurre reati dalla gravità del sinistro.

### Esito della verifica qualitativa del 27 dicembre 2026

Le 480 impronte di audit60 sono state riconciliate con gli articoli pubblici
dei quattro archivi, verificando indirizzo e giorno. Per questo controllo
straordinario si è usato il testo pubblico in ambiente di lavoro, con ricerca
di toponimi, confronto dei contesti e lettura mirata. Nessun testo integrale,
titolo originale o elenco di candidati viene distribuito. Una nuova versione
di un articolo può richiedere di riaprire la verifica.

| Esito per pubblicazione | Senza luogo | Senza tema |
| --- | ---: | ---: |
| Localizzazione insufficiente o altro comune | 392 | 2 |
| Fuori catalogo o contesto senza fatto autonomo | 27 | 34 |
| Già censito | 16 | 0 |
| Pista storica ripresa in due bilanci | 2 | 0 |
| Sospeso | 5 | 2 |
| Totale | 442 | 38 |

Le 16 riprese riguardano la rapina in farmacia (3), l’allarme nelle scuole
(2) e il municipio (11). Non si assume che ogni evacuazione implichi una
minaccia separata. Il luogo in apertura di un articolo, la sede di un
reparto, il comune servito da una condotta o la direzione di marcia
non provano il luogo del fatto.

Dal bilancio dei carabinieri del 17 dicembre si risale al sequestro alimentare
descritto il 25 marzo. La lettura incrociata di marzo distingue anche
un altro esercizio e una segnalazione alla Prefettura. Si conserva il fine
settimana precedente come intervallo prudenziale dal venerdì alla domenica,
senza assegnare un giorno esatto. I tre riscontri restano nella vista generale,
senza inferire reati dalle sole sanzioni o dalla segnalazione. Alcuni articoli
riprendono la stessa comunicazione. La pubblicazione di dicembre non sposta
il fatto nel periodo dell’audit.

Da riaprire con nuove fonti il danneggiamento della panchina (2 pubblicazioni,
data del ripristino soltanto), il controllo sull’arma modificata (2, luogo e
periodo), il sequestro sulla A2 (1, periodo) e il deposito GPL (2, comune).
Non estendere questi risultati alle altre esclusioni o alle notizie non indicizzate.

### Controllo dei testi residui dal 29 ottobre al 27 dicembre 2026

Nell’indice audit60 del 27 dicembre ci sono 3.765 chiavi distinte. Tolte le
193 selezionate dal catalogo, una variante geografica e le 480 già esaminate,
restano 3.091 pubblicazioni. Confronto sui testi pubblici delle quattro
testate, in ambiente di lavoro, senza pubblicare i corpi né la coda privata.

Per replicare il controllo su testi legittimamente accessibili, passare a
`corpo.confronta(riga, url, data, titolo, estratto, corpo)` la riga audit60,
l’URL originale, il giorno locale ISO e i testi ripuliti dai tag. Verificare
chiave e data e tenere separati i mancati accessi. Usare l’output solo per
scegliere i passaggi da leggere. Controllare anche titoli e varianti fuori
catalogo, resoconti cumulativi, omonimie, competenza dell’autorità e cronache
precedenti. Una chiave identica non garantisce che il testo sia rimasto invariato.

| Primo segnale nel corpo | Con riferimento geografico nel corpo o nell’indice | Senza riferimento | Totale |
| --- | ---: | ---: | ---: |
| Termine del catalogo | 257 | 254 | 511 |
| Solo indizio supplementare | 66 | 70 | 136 |
| Nessuno dei due | 1.463 | 981 | 2.444 |

I 511 testi hanno almeno un codice assente da titolo ed estratto.
Un indizio supplementare può invece comparire già nell’indice. Lo screening
automatico è seguito da lettura mirata, senza stima del richiamo.

Tre riprese della stessa proposta politica descrivono una presunta occupazione
in corso presso l’ex opificio. La data riguarda la segnalazione. Separatamente,
la verifica sulle notizie di edilizia pubblica ha portato a riesaminare le due
cronache del 14 novembre già collegate al primo incendio. Distinguono un secondo
rogo nello stesso alloggio. Il limite inferiore è il giorno del primo intervento,
quello superiore la pubblicazione. Non assegnare il secondo incendio a un mese
specifico. La diversa evacuazione di settembre riguarda un alloggio abitato.
Entrambe le nuove schede rimangono nella vista generale, senza ipotesi penale.
Le minacce riferite in municipio integrano la stessa aggressione. LameziaInforma
è usata anche per il riscontro puntuale di dichiarazioni pubbliche, con verifica
manuale della data e delle rettifiche. Non cambia la serie dei quattro archivi.

Le contestazioni amministrative sui trasferimenti di denaro sono cumulative
e riguardano operazioni su scala nazionale. Non identificano singoli episodi
di riciclaggio in città. Il riferimento a rifiuti sui marciapiedi di Capizzaglie
non permette di isolare singoli abbandoni. Un allarme tecnico in aeroporto
non documenta un incendio.

### Altri fatti di cronaca · verifica del 27 dicembre 2026

La prima versione separava cinque fatti dal registro. La sezione successiva descrive la migrazione.

Il confronto con ANSA, Soverato Web, Calabria News, Calabria Reportage,
StrettoWeb e CatanzaroInforma integra lo spoglio senza alterare la serie dei
quattro archivi. La SP 113 ha un sinistro documentato il 23 dicembre. Per
Scordovillo contano i giorni degli interventi, non quelli della costruzione.
Le tre notizie sulla minipala riguardano un incidente solo. La natura
professionale del lavoro non è stabilita. Per tre riprese di un controllo
e due di un sequestro la provincia o la sede giudiziaria non provano il comune.
Una notizia giudiziaria richiama fatti precedenti senza localizzarli e datarli
a sufficienza. La decima pubblicazione descrive un intervento fuori regione.
Eventuali riferimenti sensibili restano riservati.

### Registro unico e recupero della cronaca generale

Il registro ordina per data del fatto due cataloghi separati. I 69 codici
del catalogo criminologico non cambiano. cronacaCatalogoGenerale.json definisce
CG01–CG06 per incidenti stradali, altri incidenti, soccorsi, incendi, emergenze
e interventi pubblici. La famiglia Cronaca generale e il filtro Catalogo
consentono di separare le serie. Il CSV indica il catalogo. I totali di tutta
la rassegna includono entrambi. Solo il sottoinsieme editoriale del primo
catalogo entra nella vista delle ipotesi di reato. Un incendio già censito
come I02 non ha una seconda scheda CG04.

In cronacaAltriFatti.json conservare UUID stabili per fatti e fonti, giorno
di calendario accertato nel comune, verifica, titolo e testo minimizzati,
luogo ammesso e almeno due testate con URL e date di pubblicazione.
Usare comune se manca un raccordo geografico verificato. Le riprese di uno
stesso comunicato non sono riscontri indipendenti. Calabria News e
CatanzaroInforma sono consultate come fonti giornalistiche pubbliche con
verifica di eventuali rettifiche. Non riprodurre testi o dati personali.
Controllare anche per dinamica, giorno e luogo eventuali doppioni tra cataloghi.
Se emerge una condotta pertinente, trasferire il fatto conservando l’ID
e rimuovere la scheda generale nella stessa modifica.

Una volta al giorno nel ciclo Cronaca eseguire in ambiente privato
`python scripts/cronaca/generale.py --out /tmp/recupero.json`.
Il mese corrente e uno storico dal 2025 ruotano in base al giorno di Roma.
Per riprendere lacune usare --mese AAAA-MM ripetibile. Le quattro fonti
WordPress, inclusa la limitazione regionale della ricerca, restano quelle
di archivi.py. Il confronto include il corpo disponibile. Codice di uscita
2 per copertura parziale. Un indice vuoto non prova assenza di eventi.
Non committare la coda. Risalire al testo da testata e id_post, controllare
anche le corrispondenze senza luogo e gli sviluppi delle fonti già note
separatamente. La coda esclude URL già citati in entrambi i registri.
Un candidato non determina la data, la categoria o l’idoneità alla pubblicazione.
