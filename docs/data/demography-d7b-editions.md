# Bilancio demografico mensile (D7B) — edizioni di Lamezia

Il servizio canonico rimane l'archivio demografico versionato. Questa è una proiezione pubblica verificabile, distinta dal servizio: il 1 gennaio 2027 l'API mensile pubblica ha restituito HTTP 503. Non è stato eseguito alcun intervento sul database, né si interpreta un errore 503 come una mancanza di dati ufficiali.

## Fonte primaria e limiti

- [ISTAT, diffusione del 17 dicembre 2026](https://www.istat.it/sistema-informativo-6/bilancio-demografico-mensile-settembre-2026/), riferimento settembre: riconcilia la base con il censimento al 31 dicembre 2025, consolida anche i mesi precedenti. [Tavola Demo D7B 2026](https://demo.istat.it/app/?a=2026&i=D7B&l=it), Calabria, Catanzaro, codice Comune 079160; licenza [CC BY 4.0](https://www.istat.it/note-legali/).
- Verifica 1 gennaio 2027 ore 20:34 CET. Il form ufficiale `form-0` HTTP200 dichiarava sei campi hidden attesi, la ricerca di sola lettura `RPCCerca.php` HTTP200 ha restituito JSON, 12.514 byte, 27 righe (maschi, femmine, totale per ciascuno dei nove mesi), esatta impronta SHA256 `06ef7679cbdef87e04eff2ef13da9c17191990aba332ae28e52c4ff6ba58a9d4`. Payload originale conservato nel registro delle edizioni; soli aggregati comunali, nessun microdato anagrafico. L'edizione del 17 dicembre è distinta dalla data di consultazione, non una pubblicazione nuova al 1 gennaio.
- Stock iniziale gennaio **definitivo** secondo la nota della tavola, coincidente con P02 definitivo 31 dicembre 2025 verificato il 29 dicembre (67.020, 33.230 maschi e 33.790 femmine). Stock e flussi mensili da gennaio a settembre provvisori, niente stima per ottobre-dicembre; saldo per altri motivi non entra nella quadratura provvisoria. Nessuna inferenza individuale o causale.

## Prima e dopo

| Indicatore | Edizione precedente (gen–ago) | Nuova edizione (gen–ago revisionata) | Nuova edizione (gen–set) |
|---|---:|---:|---:|
| Stock iniziale gennaio | 67.005 | 67.020 | 67.020 |
| Stock fine periodo | 67.037 | 67.048 | 67.085 |
| Nati | 283 | 284 | 330 |
| Morti | 446 | 446 | 487 |
| Saldo naturale | −163 | −162 | −157 |
| Saldo interno | −137 | −139 | −144 |
| Saldo estero | +332 | +329 | +366 |
| Variazione residenti | +32 | +28 | +65 |

Settembre: 67.048→67.085, +37; 46 nati, 41 morti, 94 arrivi interni, 99 partenze interne, 43 arrivi dall'estero, 6 partenze per l'estero. Le revisioni interessano gli stock di tutti gli otto mesi già osservati e alcuni flussi di febbraio, luglio e agosto. Il confronto tra otto e nove mesi non rappresenta una variazione a parità di periodo. L'edizione precedente (19 novembre 2026) è conservata come proiezione pubblicata, non come originale CSV recuperato: l'impronta del CSV è quella dichiarata dalla copia precedente.

## Riproduzione e manutenzione

`data/curated/demografia/d7b/releases.json` seleziona l'edizione corrente e le proiezioni precedenti con impronte; il JSON grezzo rimane immutabile. `node scripts/build-lamezia-d7b-snapshot.mjs --check` confronta il generato byte per byte; `--write` rigenera **offline** dalla fonte già verificata. I controlli rifiutano hash, identità, periodo, status o copertura non attesi, duplicati, squilibri tra sessi, quadrature stock-flussi non esatte, mancato concatenamento e stock iniziale non riconciliato. Il test frontend riconcilia anche il P02. Per ogni nuova diffusione, verificare l'avviso ISTAT e la **risposta completa** ufficiale nel normale ciclo (senza duplicare la pipeline canonica), conservare la release precedente e il nuovo payload con ricevuta, aggiornare il selettore, rigenerare e testare, poi normale review/CI/preview/deploy. In caso di errore o risposta negata/incompleta conservare l'edizione precedente e indicare il limite. Nessuna modifica alle cadenze, ai permessi o agli altri dataset.
