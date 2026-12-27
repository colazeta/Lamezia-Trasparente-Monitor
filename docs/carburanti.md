# Carburanti a Lamezia

[Ministero delle Imprese e del Made in Italy](https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-prezzi-praticati-e-anagrafica-degli-impianti), IODL 2.0. Rielaborazione delle due estrazioni delle 8 collegate per idImpianto. Il comune anagrafico determina il perimetro. Coordinate indicative. Non si pubblicano i gestori.

Eseguire `python3 scripts/carburanti.py` dalla radice. Due tentativi al giorno alle 10:37 e 15:37 UTC. Per le PR abilitarne la creazione in Actions e configurare CARBURANTI_TOKEN con permessi contents e pull requests in scrittura per avviare i controlli downstream. Il token standard può non avviare i controlli. Merge secondo le regole del repository.

Benzina e gasolio standard e GPL, self e servito distinti. Si escludono comunicazioni anteriori di oltre otto giorni o future rispetto alla data di estrazione. Mediane semplici per impianto, senza ponderazione per volumi. Storico giornaliero per prodotto e modalità in ordine minimo, mediana, massimo (euro/litro), numero impianti. Giorni mancanti senza interpolazione. La differenza sul pieno confronta la mediana comunale e il minimo senza spostamenti.

Con date discordanti, estrazione più vecchia di due giorni o meno di venti prezzi self per benzina o gasolio, resta l'ultima versione. Oltre 48 ore il pannello segnala l'archivio.

## Serie storica

[Archivio trimestrale del MIMIT](https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-archivio-prezzi), stessa licenza. Eseguire python3 scripts/trimestre_carburanti.py anagrafica.tar.gz prezzi.tar.gz con i due file del terzo trimestre 2026. Si usano solo date comuni e lo stesso filtro giornaliero. Manca il 5 settembre. I dati giornalieri hanno precedenza. La scheda mostra in tabella tutte le giornate disponibili e nel grafico gli ultimi 90 giorni rispetto alla rilevazione più recente (con meno di sette giornate recenti mostra il trimestre di archivio), senza interpolare le date assenti. Il minimo può riferirsi a impianti diversi nel tempo. A parità di prezzo appare per primo l'identificativo alfabeticamente precedente.

Il workflow verifica il passaggio al giorno successivo con python3 scripts/test_carburanti.py. Le prove usano solo file temporanei. In produzione ripete il download fino a tre volte. Se non ci sono variazioni, termina senza creare PR. Per ogni data riusa il ramo data/carburanti-AAAA-MM-GG solo se i dati corrispondono. Richiede il merge automatico vincolato allo SHA dopo aver verificato i percorsi modificati. Le regole di main rimangono attive. Se altri aggiornamenti anticipano il merge, controllare che il ramo sia aggiornato. In caso di regressione ripristinare il commit precedente tramite PR di revert.
