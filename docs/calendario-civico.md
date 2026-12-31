# Calendario civico lametino

La rubrica «Accadde oggi» e la pagina `/calendario-civico` raccolgono le date
che hanno segnato Lamezia, i tre comuni storici e le frazioni, e le persone che
c’erano. Non ci sono quote di pubblicazione. Le regole comuni sono in
[`memorie.md`](memorie.md).

La pagina apre con la storia del giorno. Sotto c’è tutto l’anno, mese per mese.
Se il giorno non ha ricorrenze lo dice e propone la prossima.

## Criterio di selezione

Prima di inserire un episodio chiedersi quale cambiamento abbia prodotto o
quale traccia eccezionale abbia lasciato nella memoria collettiva. La risposta
deve spiegare perché il fatto merita di entrare in una breve storia di Lamezia.
Serve un riscontro che documenti anche il legame con il territorio. La data
certa e la presenza di una fonte, da sole, non dimostrano l’importanza storica.

- Privilegiare le trasformazioni della città, le svolte della vita civile e
  culturale e gli eventi eccezionali che hanno segnato le comunità locali.
- Escludere cronaca ordinaria, singole serate, gare, feste ricorrenti, cerimonie,
  curiosità e passaggi amministrativi intermedi. Per un’iniziativa culturale
  duratura si può raccontare l’origine se una fonte successiva ne attesta
  l’eredità. Ad esempio si ricorda la nascita di Trame una volta sola.
- L’età di una foto e la disponibilità di una data libera non sono criteri.
  Nel dubbio lasciare la data vuota. Nessun passaggio automatico dall’agenda
  degli appuntamenti, dalle ricerche o dal calendario amministrativo.

## Giorni, schede e collegamenti

Il repertorio è in `artifacts/lamezia-trasparente/src/data/calendario.json`.
Ogni storia selezionata richiede ID permanente, giorno, mese, anno, tema, luogo,
titolo, racconto, riscontro e fonti. `photos` può essere vuoto: meglio nessuna
fotografia che una veduta qualunque. Aggiungere solo dopo la verifica
`historicalSignificance`, una breve motivazione originale fondata su quelle fonti.
Appare sotto «Perché lo ricordiamo». Il validatore controlla la struttura,
mentre la scelta rimane editoriale. Non cambiare gli ID quando si ritocca un titolo.

Le vecchie schede senza motivazione restano consultabili dai rispettivi permalink
come «Archivio locale». Si conservano anche i materiali di corredo e i crediti.
Restano fuori da home, calendario, suggerimenti, ricerca civica, collegamenti
dall’Atlante, grafo e scaricamento storico. Non aggiungere nuove cronache
all’archivio. Una tradizione senza anno resta esclusa dalle ricorrenze storiche.

- `?giorno=01-04&storia=tre-comuni` apre la legge di unificazione.
- `?giorno=02-29` resta consultabile tutti gli anni. Il 29 febbraio non viene
  spostato al 28 febbraio o al 1° marzo. Più eventi selezionati nella stessa
  data restano distinti e il loro ordine determina la prima lettura.
- `?epoca=prima` seleziona gli anni precedenti al 1968. Sono disponibili anche
  `epoca=dopo`, `tema`, `localita`, `sito` e `q`.
- La data locale segue Europe/Rome all’apertura, a mezzanotte, al ritorno
  sulla pagina e al ripristino della cronologia. Senza ricorrenze la home
  offre il solo accesso alla storia della città. Nella pagina si passa alla
  data prima e a quella dopo, che girano intorno all’anno.

## Luoghi e relazioni

`src/lib/calendarGraph.ts` usa il validatore di `civicGraph.ts` e le sue relazioni inverse.
La memoria rinvia al luogo narrato, alla località ISTAT se pertinente, a un tema del
calendario e ai documenti. La
ricerca civica indicizza ogni storia selezionata con il collegamento stabile. La vista dell'Atlante
rinvia alle memorie della località. Il campo `atlasIds` elenca gli identificativi verificati del repertorio geografico
condiviso, a partire dal più specifico. Il parametro `sito` riapre le sole storie
riferite al luogo. Per esempio, `?sito=edificio%3Abiblioteca-comunale` seleziona
la biblioteca. Dal profilo in Memoria amministrativa si torna al calendario. Le storie
sono collegamenti di contesto e non contribuiscono agli indicatori di attenzione
o di equità. Lo scaricamento JSON comprende la selezione storica, i relativi riferimenti e il grafo.

I codici LOC21 e le vie ANNCSU sono riferimenti odierni. Usare il livello comunale (`citta`)
se l'evento è diffuso o la localizzazione è incerta. Il centro dell'inquadratura di
una via serve a orientarsi. Evitare di attribuirgli precisione storica o catastale.

## Ricerca e verifica periodica

Dalla radice del repository, con Node nella versione del progetto, eseguire

```sh
node scripts/calendario-civico.mjs
node scripts/calendario-civico.mjs --discover
node scripts/calendario-civico.mjs --discover --query "unificazione dei tre comuni" --from 2026-12-13
```

La prima modalità è locale. Controlla coerenza delle date, ordinamento, duplicati di ID,
presenza di fonti e attribuzioni, riferimenti e immagini WebP anche per le vecchie schede.
Conta separatamente le ricorrenze selezionate e le schede d’archivio. Riporta le
ricorrenze nei 28 giorni del calendario perpetuo e le aree meno rappresentate.
I contatori di fonti, fotografie e giorni si riferiscono alla selezione storica.
`--from` simula un'altra data di partenza. La verifica strutturale non prova il contenuto
o la raggiungibilità di un documento.

In modalità `--discover` la parola chiave cambia ogni settimana, salvo `--query`.
Due sole richieste agli indici di ricerca pubblici di [LameziaInforma](https://www.lameziainforma.it/)
e [Corriere di Lamezia](https://www.corrieredilamezia.it/) propongono al massimo cinque
URL per testata, esclusi i riferimenti già nel repertorio. Una fonte indisponibile
compare in `unavailable`. Se mancano entrambe, il processo termina con codice 2 dopo
avere restituito il riepilogo. I candidati rimangono nel rapporto locale. Nessuna richiesta
agli archivi parte dal browser del lettore.

Il ciclo di ricerca programmato è esterno al sito. Ogni esecuzione deve partire
dall'ultimo stato di main e delle PR aperte, interrogare gli indici e integrare le ricerche
per evento, toponimo storico e tema. Includere le frazioni, i tre comuni storici
e gli anni precedenti al 1968. Cercare anche al di fuori delle due testate.
Un ciclo può concludersi senza nuove ricorrenze. Per ogni candidato procedere come segue.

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
   di attribuzione e condivisione indicate. Riportare `width` e `height` del file,
   che riservano lo spazio nella pagina. Il sito converte il formato e adatta
   l'inquadratura nelle anteprime. La vista ingrandita mostra l'intero fotogramma.
   Compilare `photos.episode` e `photos.date` soltanto per uno scatto di data certa che documenta
   l'episodio. Per una veduta di contesto lasciare entrambi i campi nulli e specificare la data
   nota in didascalia. Non copiare le fotografie di cronaca in assenza di licenza.
5. Aggiornare solo i record controllati e `reviewedAt` per l'ultima revisione del
   repertorio. Verificare la geografia in `atlas-places.json` e `atlas-streets.json`.
   Rieseguire i controlli, aprire la scheda su telefono e desktop e proporre la modifica
   tramite una PR collegata a #2246. Specificare riscontri, copertura e limiti. Se non
   ci sono conferme, conservare la lacuna.

## Riscontri della selezione del 18 dicembre 2026

Il [catalogo INGV](https://storing.ingv.it/cfti/cfti4/quakes/00958.html)
integra il rapporto del Comune sulla distruzione dell’abitato di Sant’Eufemia.
Il [bilancio di Trame](https://www.tramefestival.it/w/trame.15-un-edizione-da-record)
documenta la continuità del festival. Il [ricordo del sindaco nel 2013](https://www.lametino.it/ultime/lamezia-il-saluto-del-sindaco-a-papa-benedetto-xvi.html)
è una testimonianza attribuita sulla visita del 2011. I resoconti esprimono il
punto di vista di chi li ha prodotti. Usiamo collegamenti pubblici e sintesi
originali, senza riprodurre le fotografie delle testate. Ricontrollare i
riferimenti a rotazione e quando si modifica la relativa scheda.

## Sedici date aggiunte il 29 dicembre 2026

Fra queste gli omicidi di Salvatore Aversa e Lucia Precenzano e dei netturbini
Pasquale Cristiano e Francesco Tramonte, gli otto ciclisti della statale 18, il
bombardamento del 13 agosto 1943, l’alluvione del 1782, il primo sindaco, il terzo
scioglimento e la ferrovia. Il testo riferisce i fatti e i nomi pubblicati dalle
fonti, senza attribuire responsabilità oltre a quelle stabilite.

## Verifiche prima della pubblicazione

```sh
node scripts/calendario-civico.mjs
pnpm --filter @workspace/lamezia-trasparente exec vitest run src/test/calendario-civico.test.tsx
pnpm run architecture:audit
pnpm run typecheck
pnpm run build
```
