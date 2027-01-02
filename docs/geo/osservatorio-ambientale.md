# Osservatorio ambientale di Lamezia Terme

Nell’[Atlante territoriale](https://lameziatrasparente.it/atlante-territoriale?tema=ambiente) si possono aprire un episodio, le zone ricorrenti e le ultime misure di aria e vento. Tutte le schede hanno un collegamento diretto. La mappa ha un elenco equivalente. Le ore sono italiane (Europe/Rome), le date con suffisso Z nei dati sono in UTC.

Il registro serve alla verifica civica. **Il primo calore osservato può essere distante, nello spazio e nel tempo, dal punto d’innesco.** Un satellite può non vedere un rogo piccolo, breve o coperto da nubi. Anche altre sorgenti di calore possono essere rilevate. Nessuna classifica di inquinamento, stima dell’esposizione, attribuzione di cause o responsabilità. Per le emergenze valgono le comunicazioni delle autorità.

## Che cosa indica il luogo

| Informazione | Criterio | Come viene pubblicata |
| --- | --- | --- |
| Prima osservazione | Prima misura disponibile nel gruppo | Data, ora, sensore, potenza radiativa in MW e fonte |
| Area stimata | Prime osservazioni utilizzabili | Cerchio indicativo. Nel GeoJSON un poligono di 48 lati |
| Sito documentato | Fonte pubblica che identifica l’episodio e la località | Scheda con fonte, anche senza coordinate. In quel caso la geometria è nulla |
| Punto d’innesco documentato | Fonte primaria che localizza esplicitamente l’innesco, con precisione dichiarata | Punto, precisione in metri e riferimento controllabile |

Il centro del pixel, la sede di un’impresa, l’indirizzo di un impianto, il punto di campionamento e il punto di avvistamento sono concetti distinti. Nessuno di questi basta a documentare l’innesco. L’immagine ottica di fondo può mostrare dettagli molto più piccoli dell’area osservata dai sensori termici.

### Come aggiungere o correggere un caso

Il catalogo revisionato è in [model.ts](../../artifacts/lamezia-trasparente/src/components/atlas/environment/model.ts), nella lista `cases`. Aprire una modifica con un identificativo stabile, data locale, località, collegamento alla fonte, data e autore istituzionale, descrizione fattuale e letture effettivamente confrontate. Conservare i campi originali delle osservazioni abbinate. Verificare separatamente data, sito, eventuale ora dichiarata e passaggi satellitari. Un evento prolungato può richiedere più passaggi distanti nel tempo. In caso di dubbio mantenere distinti gli episodi.

Compilare `ignition` **solo dopo controllo del documento originale**. Servono longitudine e latitudine WGS84 nel comune (`x`, `y`), ente (`authority`), URL HTTPS, pagina, tavola o altro riferimento puntuale (`locator`), precisione della fonte in metri (`accuracy`) ed esplicita attestazione `evidence = "innesco esplicito"`. Omettere il campo quando il documento permette di individuare soltanto il sito. Lo schema verifica struttura e posizione. La verifica del contenuto rimane editoriale. Evitare dati personali e ipotesi investigative. Una correzione mantiene ID e storia della modifica in Git. Le osservazioni grezze continuano a comparire nella scheda.

## Metodo e copertura

1. Si conserva il centro del pixel entro il [confine comunale](../../data/processed/territorio/lamezia_confine_comunale.geojson). Un pixel esterno può comunque coprire parte del territorio. Le letture coincidono se hanno stesso strumento, istante e coordinate. Le letture già abbinate a un caso vengono escluse dai gruppi automatici.
2. Le letture utili ordinate per ora confluiscono nel gruppo con prima osservazione più vicina entro tre ore e 1 km. Il limite sale a 2,5 km se uno dei due punti confrontati è Meteosat. Il riferimento rimane il primo punto per evitare concatenazioni illimitate. Fuochi vicini possono fondersi, un evento lungo può dividersi. Gli ID automatici derivano dalla prima osservazione e possono cambiare con il recupero di un dato precedente.
3. La stima usa la media dei centri del primo passaggio VIIRS utile entro un’ora dal primo segnale, altrimenti il primo passaggio Meteosat utile. Il tasto **Isola** mostra esattamente i pixel impiegati. Per ciascuno si sommano distanza dalla media e semidiagonale indicativa. Si prende il massimo, con minimo di 300 m per VIIRS e 1.000 m per Meteosat, arrotondato in eccesso a 50 m. Per FIRMS si usano scan e track, per Meteosat il quadrato di area equivalente, per NOAA-21 nel caso ex SIR una semidiagonale di 400 m stimata dalle distanze fra pixel adiacenti. Il raggio è una convenzione grafica. L’origine effettiva può essere esterna al cerchio.
4. La segnalazione in pagina richiede due cicli distinti di Meteosat entro 20 minuti e 2,5 km con confidenza almeno 50% in entrambi. Rimane in evidenza per tre ore dalla seconda misura. La regola è stata scelta dopo l’esame dell’ex SIR. Sensibilità e falsi allarmi richiedono verifiche su altri casi. Nessuna notifica esterna o sanitaria.
5. La vista per zona conta le date italiane distinte con un episodio il cui centro stimato cade in una [zona di analisi](zone-di-analisi.md). Compaiono le zone con almeno due date. Le più estese ne raccolgono di più. Il centro ha un’incertezza: vicino a un confine un episodio può appartenere alla zona accanto. Il file GeoJSON conserva anche la cella di circa 1 km² (`cella`). Le distanze dai nuclei abitati sono orientative. Nuvole, orari di passaggio, fonti persistenti e numero di satelliti rendono i conteggi inadatti a confronti diretti del rischio.

### Prima edizione verificata il 18 dicembre 2026

Nei 22 archivi italiani NASA FIRMS (Suomi NPP 2012–2025 e NOAA-20 2018–2025) si contano 423 centri nel comune. Dopo l’esclusione di 36 a bassa confidenza e 4 di tipo diverso da 0, rimangono 383 letture in 231 gruppi. Due schede documentate portano il registro a 233 episodi, di cui 232 localizzabili e nessuno con punto d’innesco documentato. Si contano 50 celle ricorrenti. Il 2026 ha copertura parziale, con un caso ricostruito e una raccolta recente distinta. Non si interpolano i mesi mancanti.

- [Area ex SIR, 28–29 giugno 2026](https://lameziatrasparente.it/atlante-territoriale?tema=ambiente&episodio=ex-sir-20260628). [ARPACAL, 15 luglio](https://www.arpacal.it/wp-json/wp/v2/posts/43448) documenta il sito. Prima lettura Meteosat alle 14:08:26, seconda scansione utile alle 14:28:26. Due pixel NOAA-21 nel granulo 14:44–14:45 determinano la stima (38,870° N, 16,247° E, raggio 650 m). Il file è stato creato alle 15:12. Il passaggio delle 03:02 del 29 e i pixel sotto soglia restano visibili senza spostare il centro. I 14 punti Meteosat e i 5 NOAA provengono da finestre selezionate. Il ritaglio Sentinel-2 del 27 giugno mostra il contesto precedente al rogo.
- [Contrada Rotoli, 13 luglio 2025](https://lameziatrasparente.it/atlante-territoriale?tema=ambiente&episodio=rotoli-20250713). [ARPACAL, 14 luglio](https://www.arpacal.it/wp-json/wp/v2/posts/41569) indica le 15:30. Nessun riscontro associabile nei due archivi VIIRS per quella data e nessuna coordinata dell’innesco ricavabile dal comunicato.

## Raccolta e limiti di riuso

- [NASA FIRMS, EOSDIS](https://firms.modaps.eosdis.nasa.gov/download/) fornisce i dati VIIRS. Usiamo i CSV nazionali con SHA-256 in [history.json](../../artifacts/lamezia-trasparente/src/components/atlas/environment/history.json). Per la raccolta recente intervengono NOAA-20 e NOAA-21 su finestre europee mobili di sette giorni, interrogate ogni ora. I collegamenti recenti possono quindi non includere più il record consultato. Si conserva la misura nella cronologia del ramo dati. I file recenti possono non avere il campo tipo. [Guida NASA alla lettura del pixel](https://forum.earthdata.nasa.gov/viewtopic.php?t=5155).
- [EUMETSAT LSA SAF, LSA-509](https://lsa-saf.eumetsat.int/en/data/products/fire-products/mtfrp/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Elaborazione propria del servizio sperimentale MTG-FRP. [Frequenza di dieci minuti, pubblicazione tipica dopo venti minuti, fino a quarantacinque](https://lsa-saf.eumetsat.int/en/news/news/release-of-mtg-fire-radiative-power-product-as-demonstration/). La mappa WMS suggerisce dove interrogare FRP_details. Ogni valore proviene dalla risposta numerica. Coordinate di interrogazione approssimate, simboli sovrapposti e cambiamenti di stile possono causare omissioni.
- [NOAA JPSS](https://registry.opendata.aws/noaa-jpss/) fornisce i granuli EFIRE e GITCO. [sir.json](../../artifacts/lamezia-trasparente/src/components/atlas/environment/sir.json) elenca file e fonti. Il campo `available` riporta la creazione del file, la ricezione può essere successiva. Contiene dati Copernicus Sentinel-2 modificati (2026), scena S2C 33SXD L2A, ritaglio riproiettato. Base e confine © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Le tessere stradali opzionali vengono richieste soltanto su scelta del visitatore.
- [EEA Air Quality](https://eeadmz1-downloads-webapp.azurewebsites.net/), dati E2a preliminari di IT2087A Municipio. Verifica ogni sei ore. Gas orari in UTC+1 fisso convertiti in ora italiana, polveri giornaliere per data comunicata. Esclusi valori mancanti o con validità non positiva. Mediana dei 28 giorni precedenti alla stessa ora per i gas con almeno dieci confronti. Per il caso di giugno il 95° percentile usa interpolazione lineare dal 31 maggio al 27 giugno. La stazione urbana e i campioni straordinari di ARPACAL hanno luoghi, tempi e analiti differenti.
- Vento alla pubblicazione da [NOAA Aviation Weather Center, METAR LICA](https://aviationweather.gov/api/data/metar?ids=LICA&format=json&hours=3), nodi convertiti in km/h. Archivio di giugno via [Iowa Environmental Mesonet](https://mesonet.agron.iastate.edu/request/download.phtml?network=IT__ASOS). Non si simula la nube. L’[osservatorio CNR-ISAC LMT](https://www.isac.cnr.it/osservatorio/osservatorio-climatico-ambientale-lamezia-terme/) rimane un riferimento. Non è stato verificato un flusso pubblico al minuto riutilizzabile.
- Per le fonti pubbliche si usano misure puntuali, elaborazioni e riferimenti verificabili. I comunicati sono sintetizzati con collegamento alla fonte. Restano applicabili le condizioni dei singoli fornitori. L’esportazione GeoJSON conserva metodo, incertezza, misure e provenienza, limitatamente ai filtri attivi.

## Gestione tecnica

Il [workflow](../../.github/workflows/osservatorio-ambiente.yml) usa solo il runner standard ubuntu-latest del repository pubblico, senza chiavi di terze parti. Parte dal ramo principale, punta a una verifica ogni dieci minuti e scrive soltanto monitor.json su data/osservatorio-ambiente. Esecuzioni ritardate o saltate sono possibili. Il primo avvio carica sei cicli Meteosat. Recupera fino a sei ore e indica le lacune più lunghe. Salva variazioni, errori e un aggiornamento indicativamente orario. Se una fonte manca conserva le misure disponibili con il loro orario. Il browser verifica lo schema e la data, riprova ogni dieci minuti a pagina visibile e usa la copia inclusa in caso di errore. Verificare dopo l’attivazione l’orario del primo file pubblicato e il permesso di scrittura sul ramo dati.

Per riprodurre i controlli dalla radice in un ambiente Python 3.12 isolato, con accesso internet per le acquisizioni, usare i comandi seguenti. Il controllo sul caso storico confronta dodici scansioni comunali e tre granuli NOAA con la versione revisionata. Non aggiorna automaticamente le schede.

```sh
python3 -m pip install Pillow==12.2.0 pyarrow==23.0.1
python3 -m unittest discover -s scripts/ambiente -p 'test_*.py'
python3 scripts/ambiente/observations.py /tmp/cache-lamezia-viirs
python3 scripts/ambiente/monitor.py /tmp/lamezia-monitor.json
python3 -m pip install h5py==3.16.0 numpy==2.3.5
python3 scripts/ambiente/replay_ex_sir.py
pnpm --filter @workspace/lamezia-trasparente exec vitest run src/components/atlas/environment
```

### Data di ricezione e anzianità delle misure

L'ora dell'ultimo controllo EEA non coincide con quella dell'ultima misura.
Il riepilogo delle misure che risalgono a oltre 24 ore prima del controllo
considera il termine dell'ora per i gas e, prudenzialmente, la mezzanotte UTC
successiva al giorno di riferimento per le polveri. Non è una soglia sanitaria,
un conteggio di valori mancanti o un errore della fonte: la data effettiva di
ciascuna misura resta nella sua riga. Se il timestamp del controllo o la
forma dell'intervallo non sono coerenti, non si formula un riepilogo di
anzianità né si altera la misura visualizzata.

Il 2 gennaio 2027 alle 04:33 CET è stato ottenuto un nuovo controllo EEA,
ma tutte le cinque misure sono rimaste identiche, con date di riferimento
tra il 29 e il 31 dicembre 2026. La verifica Meteosat è rimasta parziale
(HTTP 503); questi due fatti sono distinti. Nessun valore è stato simulato
o presentato come misura del 2 gennaio.
