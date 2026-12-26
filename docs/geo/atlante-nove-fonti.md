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
- **scuole** · Elaborazione su dati Cruscotto Italia, fonte originaria MIUR, anagrafe scolastica. [Licenza e attribuzioni](https://cruscotto-italia.dati.gov.it/LICENSE.txt). CC BY 4.0. Verifica annuale, esclusi contatti e altri dati superflui. Il catalogo degli [edifici](https://www.dati.gov.it/node/view-dataset/dataset?id=4c1a95a8-404a-48a1-98cd-eaca8b173140) e quello delle [barriere](https://www.dati.gov.it/node/view-dataset/dataset?id=0d9e9cff-def7-47ef-8c45-3d77bfd66d18) rimangono separati finché le distribuzioni MIM non siano accessibili e allineate per anno e codice edificio. Il codice meccanografico non identifica un edificio.
- **rifiuti** · Catasto nazionale ISPRA. Serie annuali, costi e raccolta per comune, popolazioni separate. Verificare ogni nuovo anno e gli importi in caso di rettifiche. [Politica di riuso ISPRA](https://www.isprambiente.gov.it/files2023/trasparenza/disposizioni-generali-2023/delibera_31ca-_regolamento_data_policy_dati_territoriali_e_ambientali_erogati_da_ispra_-1.pdf#page=15) con attribuzione e condizioni specifiche delle singole distribuzioni. Calcoli locali distinti dalle tabelle originali.
- **balneazione** · ARPACAL, riepilogo di fatti aggregati da due elenchi pubblici. Nessuna redistribuzione dei PDF e delle singole schede. Verificare la nuova classificazione annuale e i codici di tratto. L’esito pluriennale non equivale a un bollettino attuale.
- **sisma** · Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV). https://doi.org/10.13127/dbmi/dbmi15.4 CC BY 4.0. Selezione intenzionale di quattro località per un solo evento. Verificare le revisioni di DBMI, senza equiparare le coordinate storiche agli abitati attuali.
- **archeologia** · Ministero della Cultura, GNA, WFS MOSI. [Condizioni e citazione](https://gna.cultura.gov.it/disclaimer.html). CC BY 4.0. Controllare i tre tipi geometrici, comune e provincia, unicità di ACCC. Pubblicare solo conteggi per macrocategoria, senza autori, descrizioni né coordinate. Nuove schede possono riferirsi a indagini di anni precedenti.

Il ciclo periodico segnala anche gli ostacoli di accesso. Gli estratti invariati non generano PR. Per ogni iterazione usare un ramo dedicato con riferimento a #2507 e il merge automatico del repository dopo i controlli obbligatori.

## Esecuzione su GitHub

Il workflow `atlante-fonti.yml` controlla gli estratti ogni lunedì alle 05:15 UTC. Parte anche su richiesta da main e al rilascio del workflow. Nelle PR esegue soltanto le verifiche e prova la disponibilità MIM senza credenziali di scrittura. Le fonti storiche sono confrontate con le edizioni fissate nello script. Occorre controllare separatamente i cataloghi per nuove edizioni.

Il ramo `data/refresh-atlante-*` può proporre solo rifiuti, scuole, barriere e archeologia. Il controllo dei percorsi nel sistema di consegna è separato dagli altri aggiornamenti Open Data. Il sistema evita nuove PR se la serie è invariata o una proposta è aperta. Avvia CI, hook guard e prova statica sul ramo e richiede il merge automatico con le regole del repository. Una fonte respinta resta visibile nel resoconto come errore dopo la proposta delle altre.

Per gli edifici MIM il primo estratto è esplicitamente in attesa. `python scripts/territorio/atlante_fonti.py --source barriere` incrocia le distribuzioni 2024/25, conservando come testo i codici edificio nel comune catastale M208. Per edificio, risposte discordanti, non definite e assenza della scheda sono tre esiti distinti. Si scartano file con anno errato, campi sconosciuti, meno di 20 o più di 200 edifici o più del 20% di schede mancanti. Sono soglie editoriali di revisione. Il dato MIM indica accorgimenti dichiarati e non certifica l’accessibilità. Il prospetto aggregato resta distinto dai codici scolastici 2026/27. Nessun aggiornamento automatico a un anno diverso senza verificare la nuova distribuzione.
