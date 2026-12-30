# Confronto locale ERM · #2232

Il convertitore lavora su file locali. Conservare materiale reale e risultati fuori dal repository, dalla CI e dai servizi remoti. Usare percorsi privati assoluti e una cartella di uscita nuova. Nessun comando firma o pubblica.

Per un lettore V9 con righe continue, passare la lettura ERM dello stesso video e il prototipo che contiene i sottotitoli. L'identificativo editorial è solo per la prova. Non costituisce una scheda verificata.

    python -m scripts.archivio_sedute.erm_preview /privato/lettura.json /privato/maggio --v9 /privato/V9.html --session editorial-consiglio-2026-05-19

Aprire /archivio-sedute?anteprima=2026-05-19 e scegliere confronto.json. Originale e revisione si confrontano per capitolo. I tempi delle due colonne sono indipendenti. L'appello senza revisione è indicato separatamente. La ricerca nel confronto usa la revisione. Passare a Originale per cercare nei sottotitoli.

Con --session si genera anche una prova separata lt-seduta-1 con i soli sottotitoli, senza attribuzioni editoriali o delibere candidate. La coda da-rileggere.json rimane privata. Per la pubblicazione servono fonte ammessa, scheda effettiva, identificativo confermato, rilettura dei passaggi segnalati e iter previsto in testo-nella-scheda.md. Non firmare la prova.

Per una ripresa Facebook con SRT continuo, indice dei capitoli e raggruppamento per ID:

    python -m scripts.archivio_sedute.erm_preview /privato/lettura.json /privato/dicembre --srt /privato/originale.srt --draft /privato/draft.json --index /privato/indice.json --target R51NsBJswlo

Aprire /archivio-sedute?anteprima=2026-12-28 e scegliere confronto.json. Il piano sincronizzazione.json conserva i tempi della fonte. Compilare targetMs solo dopo aver riconosciuto lo stesso evento nel secondo video. Verificare sospensioni e tagli prima di interpolare. Nessuna conversione automatica tra fonti. I tempi delle proclamazioni derivano dall'indice e non attestano un voto nominale.
