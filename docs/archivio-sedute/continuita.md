# Continuità operativa delle sedute

## Iterazione 1 · revisione privata · #2232 e #2590

Base verificata [#2670](https://github.com/colazeta/Lamezia-Trasparente-Monitor/pull/2670), 25c813987a80896d6735fa2c59acecd500fe87e0. Nessuna modifica successiva alla prima lettura. Ramo `codex/2232-revisione-sedute`. Registrare nella PR revisione testata, CI e SHA integrato. Aggiornare questo registro alla ripresa. Nessun rilascio editoriale.

| Seduta 2026 | Riscontro disponibile | Prossima prova |
|---|---|---|
| 19 maggio | Candidati media nel catalogo WhisperX, riferimento editoriale V9.2 non disponibile | Recuperare testo temporizzato, versione revisionata e campione audio corrispondente |
| 9 ottobre | Convocazione nel catalogo revisionato, nessuna bozza acquisita | Verificare su traccia indipendente le stesse regole usate per dicembre |
| 28 dicembre | Avviso 2026/4260, 28 voci, 25 numeri di proposta e prot. 75645 nel catalogo. Due divergenze da riascoltare | Recuperare audio, sottotitoli e revisioni, verificare punti 9, 21–26, 27 e protocollo all'ultimo punto |

Per dicembre usare l'ID esistente `albo-2026-297027-consiglio-comunale-2026-12-28`. [Registro delle verifiche](../data-sources/council-and-commission-sessions.md). L'allegato 764150 non è stato nuovamente acquisito. Nello snapshot Albo del 28 dicembre alle 15:42 UTC risultano 19 determine con data atto di quel giorno, nessuna deliberazione consiliare con tale data. Ripetere la verifica sui registri successivi. La cronaca non certifica voti nominali. Nessun conteggio di segmenti, qualità o identità certificato. Nessun confronto testuale possibile fra maggio e dicembre senza gli originali.

### Confini e decisioni

- L'automazione Contesto sedute Lamezia presidia agenda e contesto. Controllare [responsabilità e ripresa](../automation/schedule-health.md), PR aperte e revisioni prima di scrivere. Nessun secondo scheduler. Le tre Actions WhisperX sono manuali. Nessun audio o fascicolo in CI.
- Conservare fonti, diritti, impronte, basi temporali e revisioni nel deposito riservato. [Manuale](README.md). Riutilizzare estrazione, bozza e misure in tools/whisperx (WhisperX 3.8.6). La traccia automatica italiana del convertitore VTT è specifica di YouTube. Non applicarla indiscriminatamente a Facebook.
- Il [lettore](lettura.md) usa lt-reading-1. Richiede punti contigui con testo. Il nuovo fascicolo lt-review-1 affianca il libro per conservare i punti convocati anche senza testo e consentire trattazioni congiunte e ritorni. È una vista di lavoro locale senza invio, sincronizzazione o modifica del sito. Non importarla nel servizio delle edizioni firmate.
- Riusare il [profilo semantico](../SEMANTIC_MODEL.md). La scheda aggregata di scrutinio è un raggruppamento locale. Solo l'espressione individuale supportata da una fonte è candidata a InstitutionalVote. Le identità e i ruoli vanno verificati alla data della seduta. Nessun UUID emesso.

```mermaid
erDiagram
    InstitutionalSession ||--|{ SessionItem : convoca
    InstitutionalSession ||--o{ SessionIntervention : comprende
    SessionIntervention }o--|{ SessionItem : riguarda
    ScrutinioLocale }o--|{ SessionItem : riguarda
    ScrutinioLocale ||--|{ Riscontro : confronta
    Riscontro ||--o{ InstitutionalVote : documenta
    PersonIdentity ||--o{ InstitutionalVote : esprime
    SessionItem }o--o| AdministrativeDecision : candidata
```

### Esecuzione riproducibile

Da Linux con le dipendenze di scripts/archivio_sedute/requirements.txt, usare percorsi assoluti fuori da Git su un volume privato cifrato. Cartella propria 0700, input 0600, destinazione nuova. Nessun link simbolico. I file prodotti sono in chiaro e includono l'input. Ogni esecuzione richiede una nuova destinazione. Scartare output incompleti se il comando fallisce.

    python -m scripts.archivio_sedute.session_review /privato/sessione.json /privato/r01
    python -m scripts.archivio_sedute.session_review /privato/sessione.json /privato/r02 --register /privato/atti.json

Esempio sintetico minimo. I numeri delle proposte e delle deliberazioni hanno campi distinti.

```json
{
  "sessionId":"esempio", "authority":"079160", "organ":"CC", "date":"2026-01-01",
  "sources":{"a":"Convocazione sintetica", "b":"Fonte sintetica"},
  "agenda":[{"id":"1","title":"Esempio","source":"a","locator":"p. 1"}],
  "people":["p1","p2"],
  "votes":[{"id":"v1","items":["1"],"stage":"testo","method":"nominale",
    "accounts":[{"source":"b","locator":"p. 2","roll":[
      {"person":"p1","choice":"astenuto","source":"b","locator":"p. 2, riga 4"}]}]}]
}
```

- Stessa chiave di scrutinio solo per riscontri della stessa occasione e oggetto. Separare emendamento, testo, testo_emendato, immediata_eseguibilita e procedurale. Usare da_verificare per ipotesi. Ogni account può avere totals con favorevole, contrario, astenuto, assente, non_partecipante, presenti e votanti. Omettere i valori ignoti. Inserire in roll solo evidenze nominali. Per audio aggiungere start ed end in ms a ciascun riscontro e voto. La verifica del contenuto e del riferimento resta umana.
- Per la copertura aggiungere timingUnit uguale a ms, durationMs, captions e opzionalmente asr come liste ordinate di intervalli start, end. Verificare la stessa registrazione e origine temporale prima del confronto. Convertire i secondi di WhisperX in millisecondi interi. gapsMs include i vuoti di almeno 10 s, anche ai margini. gapsWithAsrMs identifica intersezioni da ascoltare, senza classificare il parlato. null indica confronto assente.
- turns ordinati con items, start, end, text, source, locator e status irrisolta oppure possibile, probabile, confermata con person, role e method (appello, presidenza, autopresentazione, verbale). Registrare separatamente i cambi di voce. Nessuna identificazione vocale automatica.
- review.json conserva input, impronte, controlli, conflitti e candidati secondo le regole del lettore (proposal e proposed necessari). matrix.csv ha celle vuote per dati mancanti o discordanti. Consultare conflicts prima di qualsiasi uso. index.html permette di sfogliare i punti. I testi dei riscontri restano privati.

### Prove e ripresa

60 test di archivio inclusi 10 nuovi, 7 del convertitore, 18 degli strumenti WhisperX, 9 React. Chromium offline a 360 e 1400 px, 28 ancore da tastiera e ritorno al punto precedente. Rigenerazione identica dei tre output. Dettagli build e CI nella PR.

    python -m unittest discover -s tests -p 'test_archivio_*.py'
    python scripts/archivio_sedute/test_council_reader.py
    python -m unittest discover -s tools/whisperx

Difficoltà alta per provenienza e confronto multitraccia. Prossimo passo prioritario, indicizzare le parti audio con hash, durata e sovrapposizioni e verificare i confini. Campionare apertura, parlato continuo, sovrapposizioni, nomi, importi e proclamazioni. Tenere separati campione di taratura e verifica, far annotare indipendentemente i casi critici, misurare WER e CER contro testo umano, errori nominali, copertura e disaccordi per strato. Nessuna soglia empirica prima di tali misure. Mantenere originali, ASR indipendente, normalizzazione, edizione, validazione e registro delle modifiche separati. Restano da implementare importazione automatica delle parti, storico reversibile e sincronizzazione. Ripristino del codice tramite PR di revert, senza cancellare il deposito.
