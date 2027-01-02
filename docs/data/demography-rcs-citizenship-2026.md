# Popolazione residente per cittadinanza al 1° gennaio 2026 – ISTAT RCS

Copia annuale per la sezione demografica esistente, distinta dal paese di nascita (RCS form-1), dalla popolazione straniera per età/sesso (STR), dal CSV comunale 2025 e dal servizio storico SDMX. Non è un ripristino di quest'ultimo; non si ricostruiscono incroci tra nascita e cittadinanza.

## Fonte e verifica

- [ISTAT Demo RCS](https://demo.istat.it/app/?i=RCS&l=it), form-0 cittadinanza, Comune 079160 Lamezia Terme, anno 2026. Riutilizzato il form originale della verifica precedente alle 05:02:38 CET, HTTP 200, 74.996 B, SHA256 `0b2138f9ddfdc17eb7fbd64375d27a4014be562454433b7003c21c6c8f9bf3cc`: distinta tavola `form-0`, che dichiara il 2026 e il selettore Tutti i Paesi. Per il 2019 in poi la nota afferma fonte censuaria, non stato definitivo o data di edizione.
- Query statistica di sola lettura POST `https://demo.istat.it/app/RPCCerca.php` alle 05:31:46 CET del 2 gennaio 2027: `hid-i=RCS&hid-a=2026&hid-l=it&hid-cat=RCS&hid-dati=dati-form-0&hid-tavola=tavola-form-0&a=2026&cittadinanza=9999&ripartizione=4&regione=18&provincia=079&comune=079160`. HTTP 200, JSON 16.443 B, SHA256 `169109e9d81a38a1e60d292bddc0eedc5253473b643222cb3d019eacb014cc5a`. Titolo corrispondente; nota vuota. Nessuna attestazione di definitività né data di diffusione dell'edizione esatta.
- 91 righe: 90 cittadinanze distinte tutte dichiarate dal form, non aggregazioni geografiche, e un totale separato. Tutte le righe coerenti per anno, Comune, interi non negativi e somma per sesso. Totale 67.020, 33.230 M e 33.790 F identici alla coppia separata POSAS. Italia 61.268, altre cittadinanze 5.752 (8,6%), 3.378 M / 2.374 F identici anche all'estratto separato STR: due quadrature indipendenti. Nessuna inferenza sulla cittadinanza dal luogo di nascita, né sulla migrazione recente. Il prodotto espone i due aggregati e i totali dei cinque paesi esteri principali, nessuna combinazione per paese/sesso o cella piccola, nessun nominativo. Originale non replicato nel prodotto pubblico, hash conservato.
- [Condizioni di riuso ISTAT](https://www.istat.it/dati/open-data/): CC BY 4.0, fonte e trasformazione esplicite.

## Riproduzione e manutenzione

Node 24, con gli originali conservati privatamente:

```sh
node scripts/build-lamezia-rcs-citizenship-snapshot.mjs <risposta-cittadinanza.json> <form-RCS.html> artifacts/lamezia-trasparente/src/data/generated/lameziaIstatPopulationStructureReference.json artifacts/lamezia-trasparente/src/data/generated/lameziaIstatStr2026.json data/curated/demografia/rcs/2026-citizenship-evidence.json artifacts/lamezia-trasparente/src/data/generated/lameziaIstatRcsCitizenship2026.json --check
```

Il generatore verifica hash del form e risposta, perimetro/anno, codici dichiarati (non aggregazioni), unicità del totale e riconciliazione di ogni cella con entrambi i riferimenti per sesso. Alla nuova diffusione annuale verificare ufficialmente periodo, revisione, quadratura e licenza prima di sostituire la copia. La copia si mostra in assenza dell'API o a fianco del dettaglio storico/limitato, separatamente; il collegamento diretto usa lo stesso assestamento della sezione nascita. Nessuna scrittura DB, nuovo writer, cambio di permessi, modifica scheduler o fonte SDMX.
