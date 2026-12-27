# Come cambia Lamezia

Refs #2507 · /atlante-territoriale?tema=territorio

Il parametro opzionale `fonte` apre la singola vista. Gli estratti sono importati solo nel percorso dedicato. Ogni JSON contiene il codice comunale, la data di acquisizione, gli URL e le impronte SHA-256 dei file da cui deriva. Un controllo senza variazioni conserva la data dell’estratto. Le unità sono quelle delle fonti. I dati comunali non vengono ripartiti fra quartieri.

## Rigenerazione

Usare Python 3.12 o successivo, pdftotext da poppler-utils e un ambiente virtuale. Comandi dalla radice del progetto.

```sh
python -m pip install beautifulsoup4==4.15.0 pyproj==3.8.0 shapely==2.2.0
python scripts/territorio/atlante_fonti.py
python -m unittest discover -s scripts/territorio -p 'atlante_fonti_test.py'
python -m unittest discover -s scripts/territorio -p 'suolo_snpa_test.py'
pnpm --filter @workspace/lamezia-trasparente exec vitest run src/components/atlas/changes/Explorer.test.tsx --configLoader runner
```

Per riprovare una singola acquisizione aggiungere ad atlante_fonti.py ad esempio `--source archeologia`. Per riprodurre da originali locali passare `--cache CARTELLA` con i file nominati come le chiavi URL dello script. I file grezzi restano fuori da Git. Una fonte respinta non sovrascrive i suoi dati. Il comando restituisce errore anche se le altre sono state aggiornate. Isolare i risultati completi e ripetere su ciascuno i controlli prima di proporre la PR. Le fonti storiche sono vincolate all’edizione. Cambiamenti di versione, licenza, perimetro, rettifiche o diminuzioni anomale richiedono riscontro prima di cambiare parser e test. Nessun aggiornamento diretto su main.

## Fonti e controlli

- **costa** · ISPRA, Assetto costiero 2006 livello 0 e 2020 livello 1, dinamica 2006–2020. Conservare solo costa bassa, codice 18079160. Le lunghezze non sono proporzionali al numero di segmenti. La dinamica è quella del servizio. Non ricalcolare erosione dalla distanza visiva. Rivedere le nuove edizioni sul portale delle coste.
- **oliveti** · Copernicus Land Monitoring Service, CORINE Land Cover Change via ISPRA, livelli 3–0. Ricontrollare il catalogo a ogni nuova edizione. Classe 223 in ingresso o uscita. Intersezione con data/processed/territorio/lamezia_confine_comunale.geojson, aree in EPSG:3035 arrotondate a centesimi di ettaro prima delle somme. Geometrie visualizzate a sei decimali. Soglia originaria 5 ettari, lettura territoriale. [Condizioni Copernicus](https://land.copernicus.eu/en/data-policy).
- **suolo** · Riutilizza MunicipalSoil, [procedura e controlli SNPA](atlante-suolo.md) e suolo_snpa.py. Verificare il rapporto annuale e il digest del nuovo foglio, senza sostituire automaticamente il file di riferimento.
- **pendolari** · ISTAT, censimento 2021 e denominazioni dell’elenco comunale. Sommare separatamente origine, destinazione e diagonale su 079160. Matrice per lavoro, nessun flusso per studio. Verificare nuove matrici nella sezione MATPEN del catalogo ISTAT. [Riuso ISTAT](https://www.istat.it/note-legali/).
- **scuole** · Elaborazione su dati Cruscotto Italia, fonte originaria MIUR, anagrafe scolastica. [Licenza e attribuzioni](https://cruscotto-italia.dati.gov.it/LICENSE.txt). CC BY 4.0. Verifica annuale, esclusi contatti e altri dati superflui. Gli [edifici](https://dati.istruzione.it/opendata/opendata/catalog/EDIANAGRAFESTA2021) e gli [accorgimenti](https://dati.istruzione.it/opendata/opendata/catalog/EDISUPBARARCSTA2021) riguardano il 2024/25 e sono aggregati a parte. Il codice meccanografico non identifica un edificio.
- **rifiuti** · Catasto nazionale ISPRA. Serie annuali, costi e raccolta per comune, popolazioni separate. Verificare ogni nuovo anno e gli importi in caso di rettifiche. [Politica di riuso ISPRA](https://www.isprambiente.gov.it/files2023/trasparenza/disposizioni-generali-2023/delibera_31ca-_regolamento_data_policy_dati_territoriali_e_ambientali_erogati_da_ispra_-1.pdf#page=15) con attribuzione e condizioni specifiche delle singole distribuzioni. Calcoli locali distinti dalle tabelle originali.
- **balneazione** · ARPACAL, riepilogo di fatti aggregati da due elenchi pubblici. Nessuna redistribuzione dei PDF e delle singole schede. Verificare la nuova classificazione annuale e i codici di tratto. L’esito pluriennale non equivale a un bollettino attuale.
- **sisma** · Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV). https://doi.org/10.13127/dbmi/dbmi15.4 CC BY 4.0. Selezione intenzionale di quattro località per un solo evento. Verificare le revisioni di DBMI, senza equiparare le coordinate storiche agli abitati attuali.
- **archeologia** · Ministero della Cultura, GNA, WFS MOSI. [Condizioni e citazione](https://gna.cultura.gov.it/disclaimer.html). CC BY 4.0. Controllare i tre tipi geometrici, comune e provincia, unicità di ACCC. Pubblicare solo conteggi per macrocategoria, senza autori, descrizioni né coordinate. Nuove schede possono riferirsi a indagini di anni precedenti.

Il ciclo periodico segnala anche gli ostacoli di accesso. Gli estratti invariati non generano PR. Per ogni iterazione usare un ramo dedicato con riferimento a #2507 e il merge automatico del repository dopo i controlli obbligatori.

## Esecuzione su GitHub

Il workflow `atlante-fonti.yml` controlla gli estratti ogni lunedì alle 05:15 UTC. Parte anche su richiesta da main e al rilascio del workflow. Nelle PR esegue soltanto le verifiche e prova la disponibilità MIM senza credenziali di scrittura. Le fonti storiche sono confrontate con le edizioni fissate nello script. Occorre controllare separatamente i cataloghi per nuove edizioni.

Il ramo `data/refresh-atlante-*` può proporre solo rifiuti, scuole, barriere e archeologia. Il controllo dei percorsi nel sistema di consegna è separato dagli altri aggiornamenti Open Data. Il sistema evita nuove PR se la serie è invariata o una proposta è aperta. Il ciclo attende le verifiche di fonti e Atlante e affida il merge ai tre controlli obbligatori del repository. Una fonte respinta resta visibile nel resoconto come errore dopo la proposta delle altre.

## Riscontro delle edizioni e continuità del servizio

Refs #2526. Il flusso prova prima i file degli enti. Se la connessione si interrompe o il servizio restituisce un errore di disponibilità, prova una sola alternativa prefissata per file. Le risposte parziali, le modifiche inattese, i formati diversi e le impronte non valide bloccano quella fonte. Il registro del ciclo indica quale canale è stato usato. Il recupero di una copia storica non dimostra l'assenza di nuove edizioni.

### Edifici statali

Ministero dell’Istruzione e del Merito, anagrafe dell’edilizia scolastica. Le distribuzioni EDIANAGRAFESTA2021 ed EDISUPBARARCSTA2021 del 6 agosto 2025 coprono l’anno 2024/25. Le copie di terzi sono strumenti di acquisizione. La fonte resta il MIM. Si pubblicano solo totali comunali elaborati, con attribuzione e riferimenti agli archivi. Nessun indirizzo di edificio o dato personale viene aggiunto all'estratto.

- [CSV conservati da Italienation](https://github.com/Eugenix94/Italienation/tree/47b9fed5f9f92cb0f24b1943f0f66af3aa92f110/local_data/MinIstruzione/Edifici). La versione è fissa. Le impronte in `edifici_mim.py` sono calcolate dopo la sola conversione CRLF in LF. L'estratto registra il digest dei byte effettivi e distingue URL di acquisizione e URL ministeriale.
- [Seconda distribuzione in Parquet](https://huggingface.co/datasets/diatribe00/italian-schools-opendata/tree/41af6cccbffb7531216d4bcd862d06df8558cfbf/data/edifici). Al 26 dicembre 2026 la verifica ha confrontato separatamente i due archivi, 60.030 righe ciascuno, conservando anche gli eventuali duplicati. Coincidono anno, scuola, edificio, codice e nome del comune nell’anagrafe e anno, scuola, edificio e risposta nell'altro archivio. Entrambe le distribuzioni derivano dal MIM. Il confronto non costituisce una seconda rilevazione o un confronto binario con gli originali ministeriali, non accessibili durante la verifica.
- Si selezionano 079160 e Lamezia Terme. Negli archivi di questa edizione il campo comunale contiene il codice ISTAT. I codici edificio restano stringhe. Per il comune si trovano 83 righe e 60 edifici distinti. Si contano una volta i codici con risposte concordi. Le risposte discordanti, non definite e le schede mancanti restano distinte. Risultano 48 edifici con accorgimenti dichiarati e 12 non definiti. Una dichiarazione non certifica l’accessibilità.
- `python scripts/territorio/atlante_fonti.py --source barriere` ripete l’estrazione. Per una nuova edizione controllare anno, impronte, tracciato, attribuzione, coincidenza delle chiavi e aggregati di controllo prima di cambiare i riferimenti e i test. L’anagrafe dei codici scolastici 2026/27 non è il denominatore.

### Suolo e consegna

Il visualizzatore di [dati.gov.it](https://view.dati.gov.it/) può fornire lo stesso foglio SNPA descritto in [Atlante suolo](atlante-suolo.md). Il digest binario deve coincidere con l'originale prima di aprire il foglio e confrontare tutte le 38 misure comunali. Non vengono sostituiti i valori 2025 con la cartografia riferita al 2024.

Nelle PR si eseguono i due controlli dal vivo in sola lettura rispetto al repository. Su main il ciclo settimanale propone i soli estratti variati. Se un invio si interrompe dopo la creazione della PR, può riprenderlo solo per lo stesso ramo e contenuto del bot, senza modificare proposte in revisione o già affidate al merge automatico. I controlli obbligatori di GitHub restano attivi. Una variazione di main durante l'attesa resta soggetta alla procedura di riallineamento del repository.

### Verifiche prima del merge

La PR automatica #2530 ha rivelato due verifiche dell’Atlante rimaste in attesa di autorizzazione. Il flusso ora richiama `atlante-fonti.yml` su main con numero e commit della proposta. Il codice di verifica proviene da main. Solo le cinque esecuzioni conosciute del bot sul commit indicato sono autorizzabili. La proposta deve essere interna al repository e limitata alla modifica di uno o più dei quattro JSON ammessi. Etichette di revisione, bozze, origine inattesa e file estranei escludono l'automazione.

Il ciclo attende il successo di tutte le cinque esecuzioni prima di chiedere il merge automatico. Ogni minuto circa e subito prima del merge confronta il ramo con main anche in assenza di notifiche. Se necessario richiede il riallineamento sul commit atteso e riavvia le verifiche da main sul nuovo commit. Un riallineamento a main richiede la nuova verifica sul commit risultante. Per riprendere una verifica interrotta usare il medesimo workflow su main con `pr_number` e `pr_head`. Lasciarli vuoti per un aggiornamento ordinario.

L'estratto degli edifici include nel campo `method` l'unità, l'edizione, il riferimento alla seconda distribuzione e i limiti di lettura. Una modifica documentata al metodo viene rilevata anche se il conteggio non cambia.
