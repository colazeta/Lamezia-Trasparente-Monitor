# Programma elettorale e riscontri di mandato

La pagina `/promessometro` conserva la numerazione delle 154 proposte ricavate dal [programma di Mario Murone e liste collegate](https://www.comune.lamezia-terme.cz.it/it/news/bilanci-preventivi-di-spesa-candidati-a-sindaco). Il parametro `proposta` apre la singola scheda. I parametri `q`, `tema` e `riscontro` consentono di condividere una selezione.

## Che cosa misura la checklist

Ogni spunta attesta una corrispondenza documentata con la proposta, anche limitata a una sua parte. Le tre colonne sono indipendenti.

- **Citazione**. La questione è discussa, annunciata o ripresa in un documento di programmazione successivo alle elezioni. Il riferimento può provenire da una parte politica diversa dalla maggioranza. La colonna non presuppone che l’amministrazione abbia fatto propria una richiesta.
- **Atto**. Un provvedimento o un avviso specifico riguarda l’intervento. Un’autorizzazione, per esempio, non basta a dimostrare lo svolgimento di un evento.
- **Risultato**. Una fonte attesta un fatto osservabile, come l’apertura di una struttura. Il commento precisa il perimetro del fatto e le verifiche residue. Per l’impianto sportivo, l’inaugurazione lascia aperta la verifica della piena operatività.

Il conteggio riguarda le proposte distinte per ciascuna colonna, dopo l’applicazione della ricerca e del tema scelto. Le colonne possono sovrapporsi. Un trattino segnala una lacuna nel registro per il singolo passaggio. Il filtro “Senza riscontri” restituisce i punti privi di qualsiasi collegamento. Il registro è parziale e non misura la quota di promesse mantenute. Nessuna spunta cambia automaticamente lo stato complessivo di attuazione, attribuisce responsabilità o stabilisce a quale amministrazione sia dovuto un risultato.

## Fonti e aggiornamento

La prima ricognizione del 12 dicembre 2026 usa i seguenti documenti.

- [Schema DUP 2026–2028](https://comune.lamezia-terme.cz.it/it/news/1962471), approvato dalla Giunta con delibera n. 65 del 27 febbraio 2026 e pubblicato il 4 marzo. I richiami puntano alla pagina del [PDF comunale](https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dup/2026-2028/dup-2026-2028.pdf), SHA-256 `c2b3fd3d54c5beb34f6cebd8959127a9cdab8bfbf9b8947d8879020d065811ec`. Queste citazioni indicano programmazione, anche di interventi già avviati prima del mandato.
- [Albo pretorio](https://albo.tinnvision.cloud/?ente=00301390795) attraverso le schede pubbliche del registro locale, identificativo e data dell’atto. Le note usano l’oggetto pubblicato. Gli allegati originari possono scadere.
- Decreto sindacale n. 29 del 15 luglio 2025 in versione con omissis, avvisi del Comune per il Natale, il piano del traffico e Municipium, cronache di ANSA, Corriere di Lamezia, Il Lametino e Catanzaro Channel. Le fonti giornalistiche documentano quanto riportato alla data indicata e non sostituiscono verbali o certificati. Ogni scheda espone data, collegamento e limite della verifica.

L’aggiornamento è manuale. Nel file `artifacts/lamezia-trasparente/src/data/programmaRiscontri.ts` si aggiunge una voce per coppia proposta-fonte, dopo aver verificato il documento, l’oggetto preciso, la data dell’atto o della pubblicazione e la pertinenza rispetto al testo elettorale. Per il DUP si verifica anche la pagina della versione acquisita. Per l’Albo si usa esclusivamente una scheda pubblicabile. Se una fonte cambia o viene rimossa, ricontrollare il riferimento e sospendere la spunta priva di riscontro verificabile. I test coprono l’identità delle proposte, i duplicati, le fasi documentali, i filtri e il rinvio all’Albo.

L’uso è limitato a fatti pubblici di interesse civico, funzioni istituzionali, brevi sintesi originali e collegamenti. Non si presume una licenza di riuso integrale dei testi. Si escludono dati personali non pertinenti, allegati riservati e contenuti coperti da omissis.
