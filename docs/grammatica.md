# Grammatica del lametino
Refs #2428. La pagina /grammatica/ apre il manuale. Il corso usa il parametro lezione con identificatori stabili. Solo gli identificatori delle lezioni risolte sono conservati nel browser. Nessun invio al server.

## Redazione
Ampliare src/data/grammatica.json nell’app web con fonti consultabili, località documentata, estratto breve in grafia originale, traduzione, analisi circoscritta, esercizio e soluzione motivata. Gli asterischi delimitano le parole in evidenza. answer è l’indice da zero. Non riutilizzare id per nuovi esercizi.

La testimonianza di Nodari è percettiva. I proverbi di De Fazio e Sesto e i versi di Borelli documentano usi scritti. Le schede rinviano ai testi originali. Solo brevi citazioni a fini di commento didattico, senza presumere licenze aperte. Verificare fonte, diritti, varianti, localizzazione e risposta prima di ogni ampliamento. Per audio occorrono permessi di pubblicazione. Non inferire paradigmi completi da esempi isolati.

## Percorso
Ampliare suoni e grafie, numero e genere, aggettivi, coniugazioni e passato, particelle e avverbi, sintassi e conversazione. Cercare attestazioni di Sant’Eufemia. Separare le forme attestate dalle ipotesi redazionali.

Dalla radice eseguire `node artifacts/lamezia-trasparente/scripts/check-grammatica.mjs`, `pnpm --filter @workspace/lamezia-trasparente run test src/test/grammatica.test.tsx`, typecheck e build. Provare la navigazione da telefono e tastiera e la riapertura di una lezione risolta.

## Manuale di riferimento
La fonte editoriale primaria è src/data/manuale.json. Aggiornare prima il manuale, poi gli esercizi in grammatica.json. Ogni capitolo usa un id di lezione valido per il rinvio. Ogni paragrafo spiega una regola, i suoi contesti d’uso e i limiti, con esempi analizzati e riferimenti puntuali. Non presentare una tabella di forme isolate come paradigma completo. Inserire nuove sigle in sources e controllare reciprocamente testo, località e fonte. F e G derivano dallo spoglio nicastrese in vocabolario.ts. La fonte I è l’antologia di Aurelio d’Ippolito su Sambiase.com. Nessun aggiornamento automatico da testi esterni privi di revisione.
