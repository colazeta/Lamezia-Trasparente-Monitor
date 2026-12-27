# Carburanti in Open Data

Pagina `/opendata/carburanti` collegata dal catalogo e da Mobilità. Dati del Ministero delle Imprese e del Made in Italy, [archivi trimestrali](https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-archivio-prezzi) e [rilevazioni giornaliere](https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-prezzi-praticati-e-anagrafica-degli-impianti), IODL 2.0. Elaborazione di ’a Lumera. Nessuna dipendenza dal flusso di Oggi.

## Unità e limiti

Estrazione delle ore 8. Incrocio di anagrafica e prezzi della stessa data per codice MIMIT. Comune Lamezia Terme (CZ). Una riga per giorno, impianto, prodotto ordinario (benzina, gasolio e GPL) e modalità. A parità di chiave si tiene la comunicazione più recente. Finestra di validità adottata da 0 a 8 giorni di calendario, prezzo maggiore di 0,1 e minore di 5 euro/litro. Non si tratta di vendite né di sole variazioni. Per impianto si intende un ID, che può cambiare anche nella stessa sede. Nessun gestore o nominativo personale estratto dal campo Gestore.

Mediane semplici calcolate sugli impianti con prezzo valido, provincia e regione includono il comune. Gli estremi comunicati possono essere anomali. I vuoti interrompono le linee. Le coordinate mancanti o esterne al rettangolo di controllo non generano punti. Sfondo OpenStreetMap su richiesta. CSV annuali, GeoJSON giornaliero. Si possono selezionare anni diversi mantenendo il codice impianto.

## Rigenerazione e gestione

Con Python 3.11+ dalla radice, scaricare le coppie anagrafica/prezzi dall'archivio e lanciare per ciascun trimestre

    python3 scripts/fuel_archive.py anagrafica.tar.gz prezzi.tar.gz artifacts/lamezia-trasparente/public/fuel/AAAA_T.bin [rettifica.zip]

Per 2022_4 aggiungere [la rettifica di dicembre](https://www.mimit.gov.it/images/stories/opendata/Prezzi_12_2022.zip) e per 2025_1 [l'11 gennaio](https://www.mimit.gov.it/images/stories/documenti/allegati/prezzo_alle_8-20250111.zip). Rigenerare l'indice con il comando giornaliero o con `PYTHONPATH=scripts python3 -c 'from fuel_archive import refresh_index; refresh_index()'`.

I file .bin sono JSON gzip con chiavi data ISO e prodotto/modalità. Valori [mediana CZ, mediana Calabria, elenco ordinato]. Ogni riga contiene ID, bandiera, indirizzo, latitudine, longitudine, prezzo e data/ora locale di comunicazione. L'indice ordina i file per anno e carica il giornaliero per ultimo, con precedenza per le date sovrapposte.

- `python3 scripts/fuel_archive.py` aggiorna il file annuale daily e l'indice, con blocco per date incoerenti, più vecchie di due giorni o copertura self inferiore a 20 per benzina o gasolio.
- `python3 scripts/fuel_archive.py backfill` acquisisce la prima coppia trimestrale non ancora presente. Le rettifiche storiche successive alla pubblicazione richiedono riesame.
- `python3 scripts/test_fuel_archive.py` e `python3 scripts/fuel_archive.py check` controllano parser, unicità, validità, ordinamento e indice.

GitHub Actions alle 10:13 e 16:13 UTC ogni giorno e lunedì alle 04:19 UTC per gli archivi. Avvio manuale giornaliero. Se cambia il contenuto, PR di soli dati con auto-merge soggetto alle protezioni. Per attivare CI sulle PR automatiche configurare CARBURANTI_TOKEN con accesso a contenuti e PR. Il token standard può essere soggetto a restrizioni di creazione e attivazione dei controlli. Verificare run, PR e indice pubblicato. In caso di problemi disattivare il solo workflow Open Data e ripristinare insieme indice e file dal commit precedente. Per rimuovere la funzionalità annullare la PR #2602.

## Integrazioni provvisorie del quarto trimestre 2026

Eseguire `python3 scripts/recover_fuel_q4.py` da una copia pulita, con directory temporanee mirror e pg assenti. Non pubblicare i file nazionali di lavoro. Riferimenti immutabili nello script. Dati MIMIT IODL 2.0.

- 2026_0 include 5.195 prezzi su 40 giorni (1–15 ottobre, 26 novembre e 2–25 dicembre) da [benzina-data](https://github.com/LucaDDDD/benzina-data/tree/01d907d265bfb97d4f466833acbe3fa64be699c4). Prezzi e anagrafiche abbinati sulla data interna. Il 30 settembre e il 26 dicembre i risultati locali e le mediane coincidono con i file già acquisiti.
- 2026_0api aggiunge solo su richiesta 4.752 prezzi su 36 giorni (26 ottobre–25 novembre e 27 novembre–1 dicembre) da [Pieno Giusto](https://github.com/francesco-cerulli/pieno-giusto/tree/ad595b42b96da7e55267f8fb36c7654eddbf1473). L’API Osservaprezzi può essere interrogata in orari diversi. Il campo comunicazione riflette il timestamp riportato dal servizio, anche tramite ripiego sull'orario della raccolta. Per Lamezia si usano i 43 ID con insegna, indirizzo e coordinate coincidenti nelle anagrafiche ai due estremi (15 ottobre, 26 novembre, 2 dicembre). Per i confronti si richiede provincia invariata. Restano possibili variazioni intermedie.
- Nessuna interpolazione per il 16–25 ottobre. I nomi con prefisso 0 danno precedenza ai trimestri ufficiali sulle date sovrapposte. CSV e GeoJSON indicano la fonte. Per ripristinare la situazione precedente rimuovere entrambi i file, rigenerare l'indice e ripristinare codice e documentazione insieme.
