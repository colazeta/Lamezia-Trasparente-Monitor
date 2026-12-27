# Programma elettorale e riscontri di mandato

La pagina `/promessometro` conserva la numerazione delle 154 proposte ricavate dal [programma di Mario Murone e liste collegate](https://www.comune.lamezia-terme.cz.it/it/news/bilanci-preventivi-di-spesa-candidati-a-sindaco). Il parametro `proposta` apre la singola scheda. I parametri `q`, `tema` e `riscontro` consentono di condividere una selezione.

## Che cosa mostra ogni luce

Ogni proposta è un lucignolo. La luce cresce con il documento più concreto che abbiamo trovato, anche quando riguarda solo una parte della proposta. I passi sono indipendenti e nessuno dimostra gli altri.

| Passo | Valore di `riscontro` | Che cosa attesta |
| --- | --- | --- |
| Programma | `nessuno` | La proposta è nel programma elettorale. Non abbiamo trovato altri documenti. |
| Linee di mandato | `linee` | La proposta torna nelle linee programmatiche 2025–2030, approvate dal Consiglio comunale il 9 settembre 2025. |
| Se ne parla | `citazione` | La questione è discussa, annunciata o ripresa in un documento di programmazione successivo alle elezioni. Il riferimento può provenire da una parte politica diversa dalla maggioranza e non presuppone che l’amministrazione abbia fatto propria una richiesta. |
| Atto | `atto` | Un provvedimento, un avviso o un contratto specifico riguarda l’intervento. Un’autorizzazione, per esempio, non basta a dimostrare lo svolgimento di un evento. |
| Risultato | `risultato` | Una fonte attesta un fatto osservabile, come l’apertura di una struttura. Il commento precisa il perimetro del fatto e le verifiche residue. |

Il conteggio accanto a ogni passo riguarda le proposte distinte, dopo l’applicazione della ricerca e del tema scelto. Una proposta con più documenti conta in più passi, quindi la somma supera 154. Le luci mostrano invece un solo passo, il più concreto. L’elenco segue lo stesso ordine e, a parità di passo, mette prima il documento più recente.

Una luce spenta segnala una lacuna nel registro. Il registro è parziale e non misura la quota di promesse mantenute. Nessuna luce cambia automaticamente lo stato complessivo di attuazione, attribuisce responsabilità o stabilisce a quale amministrazione sia dovuto un risultato.

Dentro ogni scheda i documenti sono in ordine di data. L’esportazione CSV contiene una riga per documento della selezione visibile, con separatore `;` e indirizzo completo della fonte.

## Fonti e aggiornamento

La ricognizione del 12 dicembre 2026 è stata ampliata il 24 dicembre 2026.

- **Linee programmatiche 2025–2030**, 60 pagine. Usiamo il [PDF pubblicato dal Lametino](https://www.lametino.it/images/LINEE_PROGRAMMATICHE_2025-2030_SINDACO_M_MURONE_250904_053825_fb78d.pdf) insieme alla [cronaca della seduta](https://www.lametino.it/Ultime/lamezia-consiglio-approva-linee-programmatiche-di-murone-per-il-centrosinistra-documento-privo-di-visione.html). Abbiamo confrontato le pagine 3–60 con le 154 proposte. Il numero indicato è la pagina del PDF. Una misura conta solo se il documento la riprende in modo riconoscibile. Se ne riprende una parte la scheda lo dice. Un tema generico non basta.
- **[Schema DUP 2026–2028](https://comune.lamezia-terme.cz.it/it/news/1962471)**, approvato dalla Giunta con delibera n. 65 del 27 febbraio 2026 e pubblicato il 4 marzo. I richiami puntano alla pagina del [PDF comunale](https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dup/2026-2028/dup-2026-2028.pdf), SHA-256 `c2b3fd3d54c5beb34f6cebd8959127a9cdab8bfbf9b8947d8879020d065811ec`. Queste citazioni indicano programmazione, anche di interventi già avviati prima del mandato.
- **[Albo pretorio](https://albo.tinnvision.cloud/?ente=00301390795)** attraverso le schede pubbliche del registro locale, identificativo e data dell’atto. Le note usano l’oggetto pubblicato.
- **Atti usciti dall’Albo**. Per gli undici atti della tabella seguente abbiamo letto la copia acquisita durante l’affissione. Il sito cita numero e data e porta al registro ufficiale, mai all’allegato scaduto.
- **Contratti ANAC** nel dataset `data/public/contracts/anac-authority`. La scheda porta alla pagina Contratti filtrata per CIG. La data è quella di aggiudicazione, o di pubblicazione quando manca l’esito. L’importo indicato non è mai una spesa pagata.
- **Avvisi e cronache**. Decreto sindacale n. 29 del 15 luglio 2025 in versione con omissis, avvisi del Comune per il Natale, il piano del traffico e Municipium, cronache di ANSA, Corriere di Lamezia, Il Lametino e Catanzaro Channel. Le fonti giornalistiche documentano quanto riportato alla data indicata e non sostituiscono verbali o certificati.

| Pubblicazione | Atto | Data | SHA-256 della copia (inizio) |
| --- | --- | --- | --- |
| 2026/2073 | Determina 938 | 9 giugno 2026 | `590787c2070d6736` |
| 2026/2088 | Determina 981 | 16 giugno 2026 | `ffdf05dfa85ce468` |
| 2026/2231 | Ordinanza 170 | 3 luglio 2026 | `1fb37eb42f7084dc` |
| 2026/2241 | Ordinanza 35 | 7 luglio 2026 | `8bfbcb005eff5c07` |
| 2026/2282 | Determina 1065 | 7 luglio 2026 | `2c484408193173b0` |
| 2026/2366 | Determina 1140 | 16 luglio 2026 | `ee1f9ace2d652971` |
| 2026/2374 | Determina 1129 | 1 luglio 2026 | `1263952701db62ae` |
| 2026/2617 | Determina 1265 | 4 agosto 2026 | `cc25d9a30a95c8c5` |
| 2026/2651 | Decreto 8 | 7 agosto 2026 | `b0d534981780945c` |
| 2026/2664 | Determina 1292 | 10 agosto 2026 | `34b24306cfd8c54a` |
| 2026/2692 | Determina 1315 | 13 agosto 2026 | `7d4dff0033129fcc` |

L’aggiornamento è manuale.

- In `artifacts/lamezia-trasparente/src/data/programmaRiscontri.ts` si aggiunge una voce per coppia proposta-fonte, dopo aver verificato il documento, l’oggetto preciso, la data dell’atto o della pubblicazione e la pertinenza rispetto al testo elettorale. Per il DUP si verifica anche la pagina della versione acquisita. Per l’Albo corrente si usa esclusivamente una scheda pubblicabile.
- In `artifacts/lamezia-trasparente/src/data/programmaLinee.ts` ogni coppia `punto:pagina` lega una proposta alle linee di mandato. Il segno `~` indica una ripresa parziale.
- Se una fonte cambia o viene rimossa, ricontrollare il riferimento e sospendere la voce priva di riscontro verificabile.

I test coprono l’identità delle proposte, i duplicati, i passi, i filtri, le pagine delle linee, i CIG, il rinvio all’Albo e l’esportazione.

## Limiti

- L’archivio locale dell’Albo copre soprattutto l’estate 2026. Gli atti del primo anno di mandato possono mancare.
- La scelta di quale proposta corrisponda a un documento è redazionale.
- Alcuni contratti e lavori derivano da finanziamenti ottenuti prima delle elezioni del 2025. La nota lo segnala quando il documento lo dice.
- Restano fuori dal registro gli atti che permetterebbero di individuare persone o famiglie in condizione di fragilità.

L’uso è limitato a fatti pubblici di interesse civico, funzioni istituzionali, brevi sintesi originali e collegamenti. Non si presume una licenza di riuso integrale dei testi. Si escludono dati personali non pertinenti, allegati riservati e contenuti coperti da omissis.
