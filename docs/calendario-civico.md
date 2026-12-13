# Calendario civico lametino

La pagina `/calendario-civico` e la rubrica in home leggono lo stesso repertorio in
`artifacts/lamezia-trasparente/src/data/calendario.json`. È una raccolta editoriale in crescita.
Il calendario amministrativo, le scadenze e le statistiche sugli atti restano separati.

## Giorni e letture

Le 366 chiavi MM-DD seguono l'ordine del calendario bisestile. La data locale è
calcolata in Europe/Rome all'apertura, al cambio di giorno, al ritorno sulla pagina
e al ripristino della cronologia. Il 29 febbraio resta consultabile tutti gli anni.
In un anno ordinario non viene spostato al 28 febbraio o al 1° marzo.

Ogni scheda ha ID permanente, giorno, anno, tema, luogo, titolo, racconto, fotografie,
tipo di riscontro, nota e riferimenti. Una consuetudine attestata per un giorno
può avere anno nullo e appare come «Tradizione». Escludere gli episodi di cui è noto
solo il mese. Le storie dello stesso giorno restano indipendenti. L'ordine interno
stabilisce quale si legge per prima. Non cambiare gli ID quando si ritocca un titolo.

- `?giorno=03-08&storia=neve-a-sambiase` apre una storia condivisibile.
- `?giorno=02-29` apre tutte le storie del giorno.
- `?epoca=prima` seleziona gli anni precedenti al 1968. Sono disponibili anche
  `epoca=dopo`, `epoca=tradizione`, `tema`, `luogo`, `localita` e `q`.
- Senza eventi nella data corrente, la rubrica «Dall’album» presenta una storia a
  rotazione con la sua vera data. Nel calendario, un giorno vuoto resta esplicitamente
  segnalato. Un filtro senza risultati non restituisce storie estranee alla ricerca.

## Luoghi e relazioni

`src/lib/calendarGraph.ts` usa il validatore di `civicGraph.ts` e le sue relazioni inverse.
La memoria rinvia al luogo narrato, alla località ISTAT se pertinente, a un tema del
calendario e ai documenti. Le schede nello stesso luogo si richiamano a vicenda. La
ricerca civica indicizza ogni storia con il collegamento stabile. La vista dell'Atlante
rinvia alle memorie della località. Il campo `atlasIds` elenca gli identificativi verificati del repertorio geografico
condiviso, a partire dal più specifico. Il parametro `sito` riapre le sole storie
riferite al luogo. Per esempio, `?sito=edificio%3Astadio-dippolito` seleziona
lo stadio. Dal profilo in Memoria amministrativa si torna al calendario. Le storie
sono collegamenti di contesto e non contribuiscono agli indicatori di attenzione
o di equità. Lo scaricamento JSON comprende repertorio e grafo.

I codici LOC21 e le vie ANNCSU sono riferimenti odierni. Nicastro e Sambiase condividono
una località statistica, ma restano distinguibili nell'album. Usare il livello comunale
se l'evento è diffuso o la localizzazione è incerta. Il centro dell'inquadratura di
una via serve a orientarsi. Evitare di attribuirgli precisione storica o catastale.

## Ricerca e verifica periodica

Dalla radice del repository, con Node nella versione del progetto, eseguire

```sh
node scripts/calendario-civico.mjs
node scripts/calendario-civico.mjs --discover
node scripts/calendario-civico.mjs --discover --query "nevicata" --from 2026-12-13
```

La prima modalità è locale. Controlla coerenza delle date, ordinamento, duplicati di ID,
presenza di fonti e attribuzioni, riferimenti e immagini WebP. Restituisce la copertura,
le lacune nei 28 giorni del calendario perpetuo e le aree meno rappresentate.
`--from` simula un'altra data di partenza. La verifica strutturale non prova il contenuto
o la raggiungibilità di un documento.

In modalità `--discover` la parola chiave cambia ogni settimana, salvo `--query`.
Due sole richieste agli indici di ricerca pubblici di [LameziaInforma](https://www.lameziainforma.it/)
e [Corriere di Lamezia](https://www.corrieredilamezia.it/) propongono al massimo cinque
URL per testata, esclusi i riferimenti già nel repertorio. Una fonte indisponibile
compare in `unavailable`. Se mancano entrambe, il processo termina con codice 2 dopo
avere restituito le lacune. I candidati rimangono nel rapporto locale. Nessuna richiesta
agli archivi parte dal browser del lettore.

Il ciclo di ricerca programmato è esterno al sito. Ogni esecuzione deve partire
dall'ultimo stato di main e delle PR aperte, interrogare gli indici e integrare le ricerche
per giorno, toponimo storico e tema. Dare precedenza alle prossime giornate scoperte,
alle frazioni, ai tre comuni storici e agli anni precedenti al 1968. Cercare anche
al di fuori delle due testate. Per ogni candidato procedere come segue.

1. Aprire il documento o la fotografia, confrontare data del fatto, data di pubblicazione
   e luogo. Un annuncio richiede conferma successiva. Chiarire eventuali riferimenti
   relativi come «ieri», orari EXIF, data di una legge ed entrata in vigore. Cercare
   conferma indipendente se il testo è ambiguo. Scartare le ipotesi irrisolte.
2. Preferire gli originali, ad esempio Gazzetta Ufficiale, atti di Camera e Senato,
   Archivio di Stato di Catanzaro, Ministero della Cultura, INGV, NASA, programmi e
   resoconti degli organizzatori. Affiancare cronache locali, ricordi pubblicati e
   collezioni fotografiche. Una ristampa dello stesso comunicato è un solo riscontro.
   Verificare anche alcuni collegamenti preesistenti a rotazione. Alcuni siti
   richiedono un lettore PDF o limitano l'accesso automatizzato.
3. Scrivere una sintesi originale e breve, con dettagli sostenuti dalle fonti.
   Distinguere il testimone da chi redige la cronaca. Evitare citazioni inventate,
   informazioni private, dati di minori e attribuzioni personali non necessarie.
   Collegare il documento esatto con titolo e pagina, ove disponibile. Le fonti esterne
   restano dei rispettivi titolari. Il calendario ne usa rimandi e sintesi.
4. Per ogni fotografia di Wikimedia Commons verificare sulla pagina del file
   soggetto, autore, condizioni di riuso e data. Conservare il collegamento originale,
   la licenza e una didascalia accessibile. Salvare la versione WebP in
   `artifacts/lamezia-trasparente/public/memorie/<id>.webp` mantenendo le condizioni
   di attribuzione e condivisione indicate. Il sito converte il formato e adatta
   l'inquadratura nelle anteprime. La vista ingrandita mostra l'intero fotogramma.
   Compilare `photos.episode` e `photos.date` soltanto per uno scatto di data certa che documenta
   l'episodio. Per una veduta di contesto lasciare entrambi i campi nulli e specificare la data
   nota in didascalia. Non copiare le fotografie di cronaca in assenza di licenza.
5. Aggiornare solo i record controllati e `reviewedAt` per l'ultima revisione del
   repertorio. Verificare la geografia in `atlas-places.json` e `atlas-streets.json`.
   Rieseguire i controlli, aprire la scheda su telefono e desktop e proporre la modifica
   tramite una PR collegata a #2246. Specificare riscontri, copertura e limiti. Se non
   ci sono conferme, conservare la lacuna.

## Verifiche prima della pubblicazione

```sh
node scripts/calendario-civico.mjs
pnpm --filter @workspace/lamezia-trasparente exec vitest run src/test/calendario-civico.test.tsx
pnpm run architecture:audit
pnpm run typecheck
pnpm run build
```
