# Carburanti a Lamezia

[Ministero delle Imprese e del Made in Italy](https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-prezzi-praticati-e-anagrafica-degli-impianti), IODL 2.0. Rielaborazione delle due estrazioni delle 8 collegate per idImpianto. Il comune anagrafico determina il perimetro. Coordinate indicative. Non si pubblicano i gestori.

Eseguire `python3 scripts/carburanti.py` dalla radice. Due tentativi al giorno alle 10:37 e 15:37 UTC. Per le PR abilitarne la creazione in Actions e configurare CARBURANTI_TOKEN con permessi contents e pull requests in scrittura per avviare i controlli downstream. Il token standard può non avviare i controlli. Merge secondo le regole del repository.

Benzina e gasolio standard e GPL, self e servito distinti. Si escludono comunicazioni anteriori di oltre otto giorni o future rispetto alla data di estrazione. Mediane semplici per impianto, senza ponderazione per volumi. Storico giornaliero per prodotto e modalità in ordine minimo, mediana, massimo (euro/litro), numero impianti. Giorni mancanti senza interpolazione. La differenza sul pieno confronta i due estremi senza spostamenti.

Con date discordanti, estrazione più vecchia di due giorni o meno di venti prezzi self per benzina o gasolio, resta l'ultima versione. Oltre 48 ore il pannello segnala l'archivio.
