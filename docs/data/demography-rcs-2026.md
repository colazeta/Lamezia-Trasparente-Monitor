# Popolazione residente per paese di nascita al 1° gennaio 2026 – ISTAT RCS

Il paese di nascita è distinto dalla cittadinanza, dall'etnia e dai flussi migratori. La copia annuale non costituisce un ripristino dell'API storica, non cambia i CSV comunali e non ricostruisce incroci tra nascita e cittadinanza.

## Fonte e verifica

- [ISTAT Demo RCS](https://demo.istat.it/app/?i=RCS&l=it), form-1 paese di nascita, Comune 079160 Lamezia Terme, anno 2026. GET HTTP 200, 74.996 B, 2 gennaio 2027 alle 05:02:38 CET, SHA256 `0b2138f9ddfdc17eb7fbd64375d27a4014be562454433b7003c21c6c8f9bf3cc`. Il form offre esplicitamente 2026 ma parte da 2025; dal 2019 dichiara fonte censuaria, non stato definitivo o data di edizione.
- Query statistica di sola lettura POST `https://demo.istat.it/app/RPCCerca.php` alle 05:02:57 CET: `hid-i=RCS&hid-a=2026&hid-l=it&hid-cat=RCS&hid-dati=dati-form-1&hid-tavola=tavola-form-1&a=2026&nascita=9999&ripartizione=4&regione=18&provincia=079&comune=079160`. HTTP 200, 19.788 B, SHA256 `f2618f057af38271046443ab8c2e634d02fceae4fa068bff2160b231984cf79a`. Titolo corrispondente, tutte le 110 righe di paese per anno/comune dichiarati e una riga di totale distinta. La nota è vuota: non deduciamo uno stato di revisione.
- Per ogni paese, interi non negativi e maschi + femmine = totale; tutte le 110 identità distinte. Somma 33.230 maschi + 33.790 femmine = 67.020, identica al totale pubblicato e all'estratto separato ISTAT POSAS dello stesso giorno. Di cui 60.358 nati in Italia e 6.662 nati all'estero (9,9%). La copia pubblica espone solo due aggregati e i totali dei primi cinque paesi esteri (esclusa la categoria Altri Paesi), nessun dettaglio per sesso/paese o cella piccola. L'originale non è replicato nel prodotto pubblico.
- [Condizioni di riuso ISTAT](https://www.istat.it/dati/open-data/): CC BY 4.0, fonte e trasformazione esplicite.

## Correzione del parser canonico

Il replay sulla versione precedente ha fallito `unmapped country labels: Totale` con l'originale di oggi. Il footer effettivamente osservato è `ordine=2`, `gerarchia=2`, `territorio=null`, `denominazionepaese=null`, denominazione Totale e anno esatto; accettato una sola volta, dopo riconciliazione delle componenti e del totale con tutte le righe per paese. Non crea un paese, non ignora altri valori sconosciuti. I record censuari nuovi privi di uno stato esplicito mantengono `unknown`, non `final`; prestazioni precedenti e serie ricostruita 2002–2018 restano distinte. La modifica non esegue un aggiornamento o una scrittura nell'archivio in produzione.

## Riproduzione e manutenzione

In un checkout isolato, Node 24, con gli originali conservati privatamente:

```sh
node scripts/build-lamezia-rcs-snapshot.mjs <risposta-RCS.json> <form-RCS.html> artifacts/lamezia-trasparente/src/data/generated/lameziaIstatPopulationStructureReference.json data/curated/demografia/rcs/2026-evidence.json artifacts/lamezia-trasparente/src/data/generated/lameziaIstatRcs2026.json --check
```

Il generatore applica il parser canonico, rifiuta discrepanze tra hash, perimetro, footer, totali, data e riferimento indipendente. La copia resta disponibile se l'API manca o offre solo una versione più vecchia, che resta chiaramente distinta. Alla nuova diffusione annuale verificare ufficialmente periodo, revisione, quadratura e licenza prima di aggiornare la copia; non avanzare il timestamp a una semplice ricostruzione. Nessuna nuova automazione o cambio di permessi.
