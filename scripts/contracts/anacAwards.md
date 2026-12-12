# Aggiudicazioni ANAC nel registro di Lamezia

Il registro filtra [Aggiudicazioni di ANAC](https://dati.anticorruzione.it/opendata/dataset/aggiudicazioni) per i CIG esatti del Comune di Lamezia Terme (CF 00301390795) e per quelli già monitorati tramite l’Albo. I dati sono un estratto rielaborato con attribuzione ANAC, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) secondo i metadati dei CSV. Il tracciato non include nomi o identificativi degli offerenti.

## Come aggiornare

Dopo il censimento comunale e l’aggiornamento dei CIG monitorati, dalla radice del progetto eseguire con Node 24, pnpm e unzip disponibili

```sh
pnpm --filter @workspace/scripts run sync:anac-awards
pnpm --filter @workspace/scripts exec node --import tsx --test contracts/anacAwards.test.ts contracts/cardinalAwardReadiness.test.ts
```

Lo script legge il catalogo ANAC e, se necessario, i [metadati ANAC su dati.gov.it](https://dati.gov.it/opendata/api/3/action/package_show?id=aggiudicazioni). Scarica solo i CSV compressi del dataset direttamente da ANAC. In `data/public/contracts/anac-awards/latest.json` conserva URL, SHA-256, righe lette e CIG corrispondenti per archivio. Il campo `source.archiveUrl` identifica la base. Il riferimento della singola osservazione è `sourceArchiveUrl`.

L’ordine di lettura è base consolidata, poi aggiornamenti in ordine di mese. Per ogni CIG l’ultimo aggiornamento sostituisce la riga precedente per intero, anche quando un campo torna vuoto. A parità di archivio si accettano solo duplicati identici o una riga che contiene tutte le informazioni dell’altra senza contraddirla. Un conflitto interrompe l’acquisizione e richiede una verifica. I file precedenti rimangono invariati anche in caso di download incompleto, schema inatteso o perdita di CIG ancora monitorati. Prima della pubblicazione confrontare variazioni di copertura, esiti, date, importi e criteri con il registro precedente. Non pubblicare un aggiornamento che cambia solo l’orario di acquisizione.

## Limiti di lettura

- La data di aggiudicazione definitiva, la data di pubblicazione del CIG e la data di acquisizione descrivono eventi distinti. Non usarle per calcolare automaticamente la durata della gara.
- Il campo `esito` distingue una procedura aggiudicata da una revocata. Le somme di gara, di aggiudicazione e di pagamento hanno significati diversi. Un importo di aggiudicazione mancante o a zero non documenta una spesa nulla.
- Il numero di imprese offerenti e quello delle offerte ammesse sono campi distinti. Un criterio pubblicato non descrive da solo la motivazione della scelta. L’assenza di una riga non prova che l’atto manchi o che il Comune non abbia effettuato verifiche.
- Il file del 12 dicembre 2026 deriva da una base consolidata e dai nove aggiornamenti da aprile a dicembre elencati nel catalogo. Non certifica la copertura di tutti i contratti dell’ente o dell’intero anno.
