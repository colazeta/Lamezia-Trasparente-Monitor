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

## 27 dicembre 2026 · La scena delle sedie e il racconto della nascita

I §§ 3.5, 4.5, 5.6 e 6.4 confrontano 12 forme isolate in [Lumini, Studi calabresi, 1890](https://www.anticabibliotecacoriglianorossano.it/wp-content/uploads/2018/12/Lumini-Apollo.-Studi-calabresi_-Le-sacre-rappresentazioni.-Il-natale-nei-canti-popolari-.-Le-reputatrici.pdf#page=124), pp. 106–107. Le località sono le indicazioni tipografiche alla fine dei canti IX e X. Nessuna deduzione sulla pronuncia odierna. Una coppia di terze persone, nessun paradigma completo. Tre esercizi nel corso. Per il seguito, cercare altre persone degli stessi verbi e confrontare le grafie di ci nel parlato documentato.

## 27 dicembre 2026 · La parola data e il rimprovero

I §§ 3.6, 6.5, 7.4 e 9.5 aggiungono 15 esempi distinti da cinque formule di [Santo Sesto](https://www.sambiase.com/documenti/proverbi.pdf#page=3), contate dall’alto sotto ciascun titolo. Filosofia 37 e 51, Amicizia 11, Varie 46 e Salute 6. I segmenti della condizionale e l’intera subordinata sono due livelli della stessa testimonianza. Le 15 stringhe nuove non equivalgono a 15 lemmi né a 15 frasi indipendenti. Nessun paradigma ricostruito. Tre esercizi con correzione motivata. Nei confronti successivi tenere separati il plurale vua e il verbo omografo, e verificare altre grafie di tindi prima di segmentarlo.


## 30 dicembre 2026 · confronto e relativa da una fonte sambiasina

Il manuale passa da 39 a 41 paragrafi: il capitolo sugli avverbi aggiunge il confronto *mègliu sulu / ca mal'accumpagnàtu* e il capitolo sulle proposizioni analizza *chini è f fora d' 'abballu / abballa bbeni*. Sono due esempi distinti, con limiti espliciti e rinvio alla fonte S86. Il corso aggiunge una sola lezione separata, sesto86-ballo, senza conteggiarla come paragrafo del manuale. La fonte è l’estratto web di Santo Sesto, *Quaderni Lametini* 7 (novembre 1986), righe 127–130 e 254–258; le citazioni restano brevi e non ricostruiscono paradigmi completi.
