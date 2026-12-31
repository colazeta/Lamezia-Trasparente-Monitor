# Atlante elettorale di Lamezia Terme · Comunali 2025

La pagina [Atlante elettorale](../../artifacts/lamezia-trasparente/src/pages/AtlanteElettorale.tsx) è raggiungibile da `/atlante-elettorale/`, dall’Atlante territoriale, dalla home, dal menu «Territorio e legalità» e dalla ricerca. Esempio di collegamento persistente per il ballottaggio nella sezione 12 con l’affluenza selezionata: `/atlante-elettorale/?turno=2&sezione=12&tema=turnout`. Le ricerche per via restano nel browser.

## Navigazione condivisa

Il selettore accanto al nome dell’Atlante apre anche l’[Atlante territoriale](atlante-territoriale.md). La nuova pagina riparte dalla propria vista comunale. Numeri di sezione, selezioni e filtri appartengono alla singola edizione. Il [fondo locale ISTAT](atlante-contesto.md) fornisce i riferimenti geografici per entrambe le mappe. I nomi sono quelli delle [zone di analisi](zone-di-analisi.md). Il voto resta per sezione anche nell’[Atlante](atlante-unico.md#per-zona).

- **Esplora** consente di cercare una sezione, una via, un indicatore, una lista o un candidato. Se una via compare in più sezioni, controllare gli intervalli dei civici nello stradario di ottobre 2020. La scelta di dove recarsi a votare richiede una verifica presso il Comune.
- **Livelli** contiene i nomi delle zone, l’opacità e il comando per inquadrarne una. Le tinte attenuate oltre 150 m dai civici segnalano la distanza dai riferimenti usati per la stima. Il colore di una sezione esprime lo stesso risultato su tutta l’area.
- **Dati** apre la tabella delle 78 sezioni, il metodo e i file originali dell’edizione. La tabella rimane disponibile se la cartografia non viene caricata. Se la verifica dei conteggi fallisce, restano consultabili le fonti e i file.

Su uno schermo stretto si possono cambiare turno e indicatore sopra la legenda. La scheda consente di fissare fino a tre sezioni e di confrontarle con quella aperta. Al passaggio al ballottaggio un indicatore relativo a una lista o a un candidato presente solo al primo turno torna a «Candidato prevalente».

Il comando **Condividi** copia il collegamento ai risultati selezionati. Un esempio è [il confronto dell’affluenza al ballottaggio fra le sezioni 12 e 56](https://lamezia-trasparente.pages.dev/atlante-elettorale/?turno=2&tema=turnout&sezione=56&confronto=12). Il collegamento conserva anche le preferenze su nomi, opacità, attenuazione e apertura della scheda. I termini digitati nella ricerca e l’inquadratura manuale non sono inclusi.

## Decisione di pubblicazione · 11 dicembre 2026

Per la richiesta [#2156](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2156) il responsabile del progetto ha scelto la pubblicazione dei risultati e della **mappa sperimentale con avviso permanente sui confini stimati**. La decisione riguarda solo LT079160-2025-v01. Nessun perimetro di sezione è confermato dal Comune. La stima completa è una superficie di analisi. Il voto è osservato per sezione, senza informazioni su come abbiano votato una famiglia, un edificio, una strada o una frazione.

La fonte pubblica canonica di questa edizione è la [cartella v01](../../artifacts/lamezia-trasparente/public/data/elezioni/2025/v01). Lo [stato del livello](../../artifacts/lamezia-trasparente/src/lib/spatial/layerRegistry.ts) è `thematic`. La [policy](../../artifacts/lamezia-trasparente/src/lib/spatial/publicationPolicy.ts) lo ammette nella sola vista elettorale, dove i confini sono qualificati come stime anche durante lo zoom. Si mantiene separato dal selettore dei dati censuari. Le geometrie candidate V1, V2, V3 e i civici puntuali restano esclusi. La pagina utilizza la base tecnica dell’Atlante, React Leaflet. Non richiede chiavi, geolocalizzazione, servizi di mappe esterni o un’API. Se il caricamento geografico fallisce rimangono i dati tabellari. Per ritirare una versione occorre anche rimuovere i file pubblici corrispondenti e aggiornare sorgente, registro, policy, documentazione e test.

## Fonti e limiti

- Il [Comune](https://www.comune.lamezia-terme.cz.it/it/page/elezioni-comunali-del-25-e-26-maggio-2025) rende disponibili dati **ufficiosi**. Le [16 fonti XML](../../artifacts/lamezia-trasparente/public/data/elezioni/2025/v01/fonti.csv) riportano URL, data di acquisizione, data del gestionale e impronta SHA-256. I turni si sono svolti il 25–26 maggio e l’[8–9 giugno](https://comune.lamezia-terme.cz.it/it/news/1852434). Per il secondo turno usare i file BALL e il campo TURNO. Le date generali di maggio del gestionale restano in alcuni XML.
- I candidati sono abbinati per nome. La quota per sindaco usa i validi per sindaco, quella della lista usa i validi di lista. Le liste non sono riproposte al ballottaggio. L’affluenza è votanti su iscritti e la sua variazione è secondo turno meno primo, in punti percentuali. La sezione ospedaliera 78 ha zero iscritti propri e affluenza non calcolabile. I suoi 16 e 12 votanti concorrono ai totali. Le sezioni con zero iscritti non sono trattate come sezioni ad affluenza zero.
- Il confronto con la base del progetto copre il primo turno, inclusi 234 conteggi per sindaco e 1.092 per lista. Il campo VOTI_NULLI è distinto da NULLE. Nelle sezioni 13, 17 e 34 vale rispettivamente 7, 2 e 6. Il controllo segnala le aggiunte XHTML nei quattro documenti comuni senza modificare i file storici o pretendere di risolvere #587. La seconda estrazione usa la stessa fonte comunale. Non costituisce una certificazione indipendente.
- [Metodo, fonti geografiche, attribuzioni e condizioni di riuso](../../artifacts/lamezia-trasparente/public/data/elezioni/2025/v01/metodo.md). Si pubblicano conteggi aggregati, denominazioni e regole dello stradario comunale e aree derivate con attribuzione agli enti. Non si pubblicano liste di elettori, coordinate dei singoli accessi, documenti di lavoro o posizioni dei seggi. La disponibilità dei documenti istituzionali non estende la licenza del software alle fonti di terzi.
- Il modello usa 21.617 accessi ANNCSU del 1º dicembre 2026, 21.516 posizioni distinte, 912 riscontri su 1.293 voci dello stradario OTT2020 e il limite comunale ISTAT del 1º gennaio 2025. I 77 ambiti derivano dall’unione per sezione delle celle di Voronoi dei civici con sezione attribuita. Solo il 25,99% del territorio è entro 150 m da un punto utilizzato. L’attenuazione iniziale rende visibili le parti più estrapolate. Le classi di supporto sono euristiche, con 48 sezioni a supporto medio, 26 basso e 3 debole (45, 52, 56). Nessuna è una misura probabilistica.
- Il [manifesto](../../artifacts/lamezia-trasparente/public/data/elezioni/2025/v01/manifesto.json) elenca le impronte degli input e dei prodotti. Il GeoJSON usa EPSG:4326 e include i metadati spaziali estesi. Lo Shapefile ZIP usa EPSG:32633 e campi abbreviati. Identificatori originali comuni ai due formati sono `istat`, `versione`, `sezione`. La validità amministrativa è ignota, quindi i campi di efficacia del GeoJSON sono null. Le chiavi di scrutinio sono comune 079160, consultazione `comunali_lamezia_2025`, turno e sezione.

## Riproduzione

Per compilare la pagina bastano i file versionati nel repository. Dalla radice con Node 24 e pnpm 10.28.1 eseguire i comandi seguenti.

```sh
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run build
pnpm --filter @workspace/lamezia-trasparente exec vitest run src/test/atlante-elettorale.test.tsx --configLoader runner
pnpm run architecture:audit
```

Per confrontare il primo turno con i CSV storici ed estrarre nuovamente entrambi i turni in una directory temporanea, usare Python 3.11 o successivo. Lo scaricamento si interrompe se cambia un’impronta. Con una copia locale dei 16 originali copiare la directory xml nella directory temporanea e omettere `--scarica`.

```sh
root="$PWD"
edition=artifacts/lamezia-trasparente/public/data/elezioni/2025/v01
python scripts/elections/check_repo.py data/processed "$edition"
work=$(mktemp -d)
cp "$edition/fonti.csv" "$work/"
(cd "$work" && python "$root/scripts/elections/estrai.py" --scarica)
for f in risultati_2025.csv liste_2025.csv totali_2025.csv; do cmp "$edition/$f" "$work/$f"; done
```

Il controllo GIS non richiede la base di indirizzi. Usare l’[archivio ISTAT non generalizzato](https://www.istat.it/storage/cartografia/confini_amministrativi/non_generalizzati/2025/Limiti01012025.zip), conservandone il nome. Il controllo verifica impronte, attributi di scrutinio, geometrie, partizione, differenza simmetrica con il limite comunale e coerenza fra i formati, con tolleranza 0,01 m².

```sh
python -m pip install geopandas==1.2.1 shapely==2.2.0 pyogrio==0.13.0
python -B scripts/elections/check_geometry.py /percorso/Limiti01012025.zip
```

La ricostruzione a partire dai dati puntuali è conservata separatamente nel pacchetto di ricerca `Lamezia_Trasparente_Elezioni_2025.zip` (SHA-256 `0da38455b93bcb0d2cf72f8162e5e8a14b6c7b8317c15019343379d2f22514f6`). La sua cartella Lamezia_2025 comprende le fonti archiviate, gli script, il registro storico e le prove di sensibilità. Dentro quella cartella eseguire `python -m pip install -r requirements.txt` e `python ricostruisci.py` per ricostruire il modello. La fotografia originale in integrazione resta immutata. Dalla radice del repository confrontare l’esportazione con la versione pubblicata. Senza `--check` lo script riesporta i soli 11 file ammessi.

```sh
python scripts/elections/export_atlas.py /percorso/Lamezia_2025 --check
```

Per un aggiornamento conservare questa edizione, creare un nuovo percorso, verificare gli atti sulle variazioni territoriali e documentare le corrispondenze tra versioni. Il trasferimento di una sede non dimostra lo spostamento dei confini. Non trasferire i voti per superficie. Ripetere confronto numerico, controlli GIS, verifica delle condizioni di riuso e decisione editoriale per ciascuna nuova edizione.
