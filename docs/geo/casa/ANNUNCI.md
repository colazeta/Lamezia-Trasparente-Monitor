# Annunci e servizi a Lamezia Terme

Percorso nel sito `/atlante-territoriale/?tema=casa&scala=annunci`. Il campione risponde a tre domande. Quanto chiedono per gli appartamenti osservati? Quanto distano i servizi dalla via indicata? Fra due mesi cambiano le richieste degli stessi annunci o gli immobili in offerta?

## Prima rilevazione del 26 dicembre 2026

Verifica editoriale delle singole pagine pubbliche collegate nel [registro](../../../scripts/territorio/casa/annunci/osservazioni.jsonl). Sono sette offerte di vendita e una di affitto. Sette vie hanno celle localizzabili. Sei vendite hanno una superficie commerciale confrontabile, tutte dalla stessa agenzia. Non c’è una serie temporale né una stima rappresentativa della città. Copertura particolarmente carente a Sant’Eufemia e negli affitti.

Due schede illustrano il problema del denominatore. In [via Fabio Filzi](https://crm.frimm.com/it-IT/web/listings/12/93486/2816452/11f13725-6942-228b-8ccc-42010a840013?viewerID=2816452) e [via Scaramuzzino](https://crm.frimm.com/it-IT/web/listings/12/93486/2816452/11f1fafd-dce0-6448-9c91-42010a840019?viewerID=2816452) la richiesta è 125.000 euro per 115 m² di abitazione. Il totale indicato con le pertinenze è rispettivamente di 175 e 128 m². La divisione produce 714 e 977 €/m². Questo scarto dipende aritmeticamente dalle superfici dichiarate. Lo stato dei due alloggi è diverso e la ponderazione degli accessori può cambiare fra agenzie.

## Scouting e fonti

| Fonte | Impiego e limiti |
| --- | --- |
| [FRIMM](https://frimm.com/) e [Punto Casa](https://puntocasalamezia.it/it/) | Consultazione puntuale e citazione delle schede con data, riferimento e URL. Il primo campione è una proposta editoriale. Nessuna licenza generale o autorizzazione alla raccolta sistematica accertata. Verificare i termini di riuso prima del rilascio, mantenere fuori dalla pubblicazione le schede non autorizzate. Nessun recupero automatico dal sito delle agenzie. |
| [Nova Casa](https://www.novacasa.it/terms), [altri portali e aggregati](STRADE.md) | Esclusi dall’acquisizione e dai calcoli. Per integrare servizi come la [Search API di idealista](https://developers.idealista.com/access-request?action=main) occorre un canale autorizzato che copra anche storico e diffusione. |
| [ANNCSU e OMI](MICRO.md) | Elaborazione sui dati di Agenzia delle Entrate e ISTAT, CC BY 4.0, indirizzario al 1° dicembre 2026 e zone del primo semestre 2026. Si usano solo aggregati già verificati. |
| [Rete e fermate](../../data-sources/mobilita-isocrone.md) e [destinazioni](../ciclabilita.md) | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), estratto del 17 dicembre 2026. Rete e derivati OSM sotto ODbL 1.0, come i livelli di origine. 32 fermate con punto, 23 scuole, 3 stazioni, 10 impianti sportivi, municipio e ospedale. Esclusi i semplici riferimenti stradali. |
| [Ministero della Salute](https://www.dati.salute.gov.it/it/dataset/farmacie) tramite [AgID](https://cruscotto-italia.dati.gov.it/data/dashboard/079160.json) | IODL 2.0 e coordinate anche da ANNCSU, CC BY 4.0. Al 25 dicembre 2026 sono presenti coordinate per 13 farmacie su 21. Si conservano solo punti e provenienza. Il conteggio differisce dagli abbinamenti zonali in [Incroci](INCROCI.md). |

Per ogni rilevazione cercare separatamente vendita e locazione residenziale a Nicastro, Sambiase, Sant’Eufemia e nelle frazioni. Verificare la scheda originale, il comune 079160, l’appartamento singolo, l’importo complessivo o mensile e la superficie. Escludere aste, quote, più unità insieme, uffici, stanze, affitti turistici, schede offline e dati discordanti. Nessuna foto, descrizione integrale, contatto, nominativo o civico. Annotare in revisione la copertura e i casi scartati. Non estendere il campione a fonti con condizioni incompatibili.

I flussi locali XML (RSS, Atom, sitemap) e JSONL si elaborano soltanto se forniti per questo utilizzo. I primi producono link nuovi o da ricontrollare, ancora privi di verifica geografica o di destinazione d’uso. I secondi forniscono righe già normalizzate. Il comando non cambia il registro. Non è stato attivato alcun abbonamento, processo periodico o accesso ai portali.

```sh
cd scripts/territorio/casa/annunci
python3 rileva.py --scout /percorso/feed.xml
python3 rileva.py --scout /percorso/rilevazione.jsonl
```

Per inserire una nuova fonte, verificare permessi e periodicità, documentarli qui e aggiornare esplicitamente domini, percorsi e test. Controllare le proposte e aggiungere solo le osservazioni accettate a `osservazioni.jsonl`, mantenendo le precedenti. Una riga corrisponde a una verifica in una data. Il campo `date` è il giorno di consultazione, non di pubblicazione. `area` indica i m² dell’abitazione. `commercial` è il totale commerciale della scheda, anche quando differisce dal titolo. In caso di base ignota è nullo. `price` è in euro o euro mensili, escluso condominio. Per una rettifica documentare il motivo nel commit.

La chiave predefinita combina fonte e riferimento. L’eventuale campo `unit` identifica una ripubblicazione riconciliata manualmente. Ricondurre a una sola scheda canonica per data le inserzioni dello stesso alloggio confermate. Riesaminare i cambi di superficie, gli URL riutilizzati e le coincidenze di via, taglio, locali e piano nello stesso mese. Una corrispondenza approssimativa non basta a unire due immobili. Possibili duplicati residui, ad esempio in vie diverse.

## Geografia e distanze

Si cerca il nome completo nello [stradario del modulo Casa](MICRO.md). Una mancata corrispondenza, come per corso Vittorio Emanuele, lascia la scheda senza punto. Vietato ripiegare sul centro di Lamezia o su una traversa. Via Senatore Arturo Perugini interessa due zone ed è esclusa dalle statistiche di zona. L’etichetta del prezzo orienta sulla via, senza identificare un civico.

Per ogni cella pubblicata di 50 m con almeno tre accessi della via, si calcola dal centro la distanza sferica in metri al punto più vicino di ciascuna categoria. Si conservano celle e punti in ordine latitudine, longitudine, minimo e massimo delle distanze al metro e nome del servizio quando comune a tutte le celle e disponibile. La mappa mostra i punti più vicini alla via selezionata. L’intervallo visibile è arrotondato verso l’esterno a 50 m. Il filtro dei 500 m usa il massimo registrato. Mostrare sempre la quota di accessi rappresentati. Le celle omesse e i servizi mancanti possono cambiare il risultato. Non si stimano tragitti pedonali, orari, frequenze o accessibilità effettiva.

Le distanze sono salvate una volta per via e associate alle osservazioni tramite `street`. L’edizione geografica è comune a tutti i mesi esposti. Il contesto dei servizi resta costante per i confronti temporali. Le vecchie edizioni restano nella cronologia Git. In caso di aggiornamento verificare il comune, le versioni e la copertura prima di sostituire i livelli. Non attribuire una variazione dei valori all’apertura di un servizio.

## Cosa spiega un cambiamento

- Per ogni mese e contratto si considera l’ultima osservazione di ogni identificativo. Nessun trascinamento degli annunci non ritrovati. L’assenza non prova il ritiro o la stipula.
- Si usa la mediana dei singoli rapporti fra importo e superficie commerciale. Le statistiche richiedono almeno cinque osservazioni con base nota. Soglia editoriale esplorativa, senza garanzia di rappresentatività.
- Si confronta la variazione percentuale della mediana con il mese di calendario precedente, insieme al numero di ingressi nel campione. Separatamente si calcola la mediana delle variazioni percentuali individuali degli annunci ritrovati e si contano i ribassi. Almeno cinque coppie con identità, superficie, stato e pertinenze invariati. Le due variazioni non sono additive.
- Il confronto per servizio considera il mese e contratto della scheda in una sola zona, stato noto, medesima categoria di pertinenze e superficie abitativa entro il 10%. Servono almeno cinque annunci per lato, copertura degli accessi almeno del 70% e intervalli interamente entro o oltre i 500 m. Si tratta di associazioni descrittive. Piano, qualità, tipologia degli accessori e selezione delle agenzie possono spiegare parte dello scarto.
- Gli aggregati MORYA, le quotazioni OMI, i canoni dichiarati e i volumi restano separati. Le richieste non stimano il corrispettivo al rogito.

## Riproduzione

Dalla radice del progetto, per aggiornare le farmacie passare il file AgID già acquisito a `python3 scripts/territorio/casa/annunci/rileva.py --pharmacies /percorso/079160.json`. Il ritaglio conserva data e impronta SHA-256. Per rigenerare la pubblicazione offline eseguire i seguenti comandi.

```sh
python3 scripts/territorio/casa/annunci/rileva.py
python3 scripts/territorio/casa/annunci/rileva.py --check
python3 -m unittest discover -s scripts/territorio/casa/annunci
pnpm --filter @workspace/lamezia-trasparente exec vitest run --configLoader runner src/components/atlas/housing/offerModel.test.ts
```
