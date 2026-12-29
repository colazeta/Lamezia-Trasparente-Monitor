# Riassunto e testo dentro la scheda della seduta

**Studio · 29 dicembre 2026.** Richiesta del titolare: toccando una seduta,
riassunto e testo stenografico devono essere già nella pagina. Questa nota dice
che cosa è pronto, che cosa manca e che cosa va deciso. Non autorizza la
pubblicazione di testi reali: valgono le [schede G01–G10](governance.md).

## Che cosa fa già la scheda

| Parte | Stato |
| --- | --- |
| **In breve** | Attiva per cinque sedute del Consiglio. Pochi punti, ognuno con la sua testata. Dati in `src/data/sessionSummaries.ts`. |
| **Che cosa si è detto** | Registrazione e, accanto, il testo. Oggi il testo si legge dai sottotitoli, sul dispositivo di chi legge. |
| **Testo incorporato** | Costruito e spento. Si accende da solo quando l'edizione firmata contiene passaggi di quella seduta: chi parla, a che minuto, ricerca, salto nel video. |

Per vederlo con frasi inventate basta la prova «mette nella scheda il testo
approvato» in `SessionReplay.test.tsx`.

## Da dove può venire il testo

| Strada | Che cosa si pubblica | Pregi | Che cosa serve |
| --- | --- | --- | --- |
| A · Trascrizione del Comune | Il testo prodotto dal servizio che il Comune già paga | Fonte ufficiale, oratori indicati | Copia ottenuta con istanza, già ridotta. [Ricerca sul servizio](comune.md) |
| B · Estratti verificati | I passaggi sui punti votati, confrontati con il video | Poco lavoro per seduta, rischio contenuto | Revisione di una persona, G06 e G07 per ogni copia |
| C · Testo automatico intero | La trascrizione dell'intera ripresa | Copre tutto subito | Diritti sulla ripresa, correzione di nomi ed errori, esame di ogni riferimento a terzi |

**Proposta.** Partire da B su una sola seduta, quella del 28 dicembre: i punti
su Irpef, Imu, Tari e variazioni di bilancio. Intanto chiedere A. Lasciare C
come lettura sul dispositivo, che esiste già e non pubblica nulla.

Perché non C: in sei ore di aula si nominano cittadini, malattie, liti. Una
trascrizione automatica sbaglia proprio i nomi. G04 dà già esito negativo alla
pubblicazione massiva.

## Che cosa va deciso

1. **Fonte.** A, B o C, e per quali sedute.
2. **Oratori.** Nome dell'amministratore, solo il ruolo, o nessuna attribuzione. G04 tiene sospesi i nomi finché non se ne dimostra l'utilità.
3. **Chi rivede.** Una persona per il testo, una seconda se ci sono nomi (G06, punto 6).
4. **Durata.** L'edizione firmata scade entro 24 ore e va rigenerata. L'approvazione dura al massimo 90 giorni (G08).

Sul piano giuridico i punti aperti stanno nell'[audit](audit.md): l'art. 66
della legge 633/1941 per i discorsi tenuti in pubblico, i diritti sulla ripresa
di una testata, il regolamento privacy. Serve il parere di un professionista.

## Limiti tecnici da togliere prima dell'uso

- L'edizione accetta solo sedute con un avviso dell'Albo (`albo-…`). Le due sedute di novembre note dai giornali restano fuori.
- Ogni passaggio porta la data della seduta. Per una seduta in due giorni, come il 9 e 12 ottobre, manca il giorno e quindi il video giusto.
- Il testo non entra nella ricerca del sito, nei motori e nell'assistente. È una scelta di prudenza, da confermare.

## Regole per «In breve»

- Al massimo cinque punti di venti parole. Fatti, non giudizi.
- Solo fonti già revisionate nella stessa scheda. Una prova automatica lo controlla.
- Nessun nome, nessun virgolettato. I voti vengono dalle delibere.
- La pagina dice che il riassunto viene dai giornali e non dal verbale.
