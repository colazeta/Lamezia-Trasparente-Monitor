import type { PublicProposal } from "./propostePubblicheCore";
import type { CanonicalProposalPresentation } from "./proposalCanonicalPresentation";
import { getCanonicalProposalPresentation as previousPresentation, getCanonicalProposalPresentationIds as previousIds, hasCanonicalProposalPresentation as previousHas } from "./proposalCanonicalPresentationArchive20261128";
const CANONICAL: Record<string, CanonicalProposalPresentation> = {
"isola-ecologica-rotoli-accessi-pro-sant-eufemia-2026": {
  "proposalId": "isola-ecologica-rotoli-accessi-pro-sant-eufemia-2026",
  "version": "1.0",
  "title": "Riorganizzazione degli accessi all’isola ecologica di Rotoli",
  "request": "Rivedere l’accesso al centro di raccolta per ridurre le attese nel rispetto della sicurezza.",
  "actionTypes": [
    "organizzazione",
    "rafforzamento_servizio"
  ],
  "measures": [
    "Rivedere le modalità di ingresso dei veicoli.",
    "Individuare soluzioni organizzative per ridurre le attese nel rispetto delle condizioni di sicurezza."
  ],
  "expectedOutcome": "Ridurre i tempi di attesa degli utenti senza compromettere la sicurezza.",
  "editorialNote": "La nota attribuisce le attese alla gestione degli ingressi: durata, frequenza ed effetti sul conferimento non verificati indipendentemente. Il Comune identifica Multiservizi quale gestore del centro; non acquisiti contratto o procedure di accesso. Nessun deposito, risposta o attuazione documentati. Distinto promotore rispetto a Masi, stesso filone."
},
"zona-industriale-san-pietro-lametino-illuminazione-cristiano-villella-2026": {
  "proposalId": "zona-industriale-san-pietro-lametino-illuminazione-cristiano-villella-2026",
  "version": "1.0",
  "title": "Ripristino dell’illuminazione in contrada Ficarelli",
  "request": "Ripristinare urgentemente l’illuminazione e chiarire gli interventi necessari.",
  "actionTypes": [
    "manutenzione",
    "trasparenza",
    "messa_in_sicurezza"
  ],
  "measures": [
    "Ripristinare l’illuminazione pubblica nel tratto segnalato.",
    "Chiarire le cause del ritardo e gli ostacoli all’intervento.",
    "Accertare se siano necessari interventi ordinari o straordinari."
  ],
  "expectedOutcome": "Ripristinare la funzionalità dell’illuminazione nel tratto interessato.",
  "editorialNote": "La nota riferisce segnalazioni del 30 novembre e 7 dicembre, non acquisite direttamente; preannuncia una nota istituzionale e il passaggio in Consiglio, senza attestare deposito o calendarizzazione. Nessun nesso causale con l’incidente, responsabilità o attuazione accertati. L’avviso comunale sull’illuminazione non documenta la titolarità del tratto specifico: competenza non valutata. Distinto promotore rispetto ai lavoratori, stesso filone."
},

"urbanistica-tavoli-tecnici-partecipazione-masi-2026": {
  "proposalId": "urbanistica-tavoli-tecnici-partecipazione-masi-2026",
  "version": "1.0",
  "title": "Trasparenza dei tavoli urbanistici e coinvolgimento del Consiglio comunale",
  "request": "Rendere accessibile la documentazione dei tavoli tecnici urbanistici e assicurare il coinvolgimento preventivo e periodico del Consiglio nelle scelte di pianificazione.",
  "actionTypes": [
    "trasparenza",
    "coordinamento",
    "organizzazione"
  ],
  "measures": [
    "Chiarire l’istituzione e la natura del Tavolo Tecnico Permanente.",
    "Trasmettere verbali, resoconti e contributi dei due incontri.",
    "Riferire sulle direttive agli uffici e sulle eventuali proposte di modifica del PSC e del REU, convenzioni o partenariati.",
    "Sottoporre preventivamente al Consiglio un documento di indirizzo prima delle eventuali varianti o modifiche regolamentari.",
    "Attivare un raccordo periodico con il Consiglio, anche mediante audizioni tecniche."
  ],
  "editorialNote": "Il comunicato firmato riferisce il deposito di un’interrogazione orale; non acquisiti protocollo o testo protocollato. La mancata informazione dei consiglieri è riferita dal promotore, non accertata. Non sono stati verificati decisioni di variante, risposta o attuazione. Gli artt. 42 e 43 TUEL sono richiamati dal promotore; non si attribuisce competenza sulle singole richieste senza completa verifica della disciplina applicabile. Oggetto distinto dalla proposta di verifica del REU e dalla richiesta Masi sulle partecipate."
},
"cimiteri-ampliamento-riqualificazione-lamezia-domani-2026": {
  "proposalId": "cimiteri-ampliamento-riqualificazione-lamezia-domani-2026",
  "version": "1.0",
  "title": "Ampliamento e riqualificazione dei tre cimiteri comunali",
  "request": "Programmare l’ampliamento e la riqualificazione dei cimiteri esistenti sulla base di una ricognizione della capienza e di uno studio tecnico-economico.",
  "actionTypes": [
    "infrastruttura",
    "manutenzione",
    "organizzazione"
  ],
  "measures": [
    "Chiedere l’iscrizione del tema alla prima seduta utile del Consiglio comunale.",
    "Rilevare la capienza residua dei tre cimiteri.",
    "Avviare uno studio di fattibilità tecnico-economica degli interventi di ampliamento e riqualificazione.",
    "Valutare autofinanziamento e finanza di progetto tra le opzioni di finanziamento."
  ],
  "editorialNote": "Il comunicato riferisce un documento indirizzato alla Presidenza e al Sindaco e una richiesta di iscrizione all’ordine del giorno; non acquisiti protocollo, testo del documento o convocazione. Le circa 1.600 richieste e la stima di circa 2.500 loculi sono dichiarazioni riferite, non dati verificati. La scheda del Settore Servizi Manutentivi documenta l’ambito dei servizi cimiteriali, non la ripartizione delle responsabilità per studio, ampliamento o finanziamento. Distinta dalla proposta De Biase di nuovo cimitero monumentale, nello stesso filone; nessuna attuazione o risposta accertata."
},

"sanita-organici-specialistica-fdi-lamezia-2026": {
  "proposalId": "sanita-organici-specialistica-fdi-lamezia-2026",
  "version": "1.0",
  "title": "Rafforzamento degli organici e della specialistica sanitaria lametina",
  "request": "Rafforzare le risorse professionali dell’ospedale e dei servizi territoriali lametini e definire con l’ASP priorità e tempi di intervento.",
  "actionTypes": [
    "rafforzamento_servizio",
    "coordinamento",
    "organizzazione"
  ],
  "measures": [
    "Convocare un incontro con i vertici ASP per definire priorità e tempi di intervento.",
    "Tenere conto del fabbisogno lametino nella distribuzione del nuovo personale infermieristico e sociosanitario.",
    "Rafforzare l’organico medico di Urologia e assicurare la continuità di Anatomia patologica.",
    "Incrementare le ore di specialistica ambulatoriale in Cardiologia, Diabetologia, Endocrinologia, Ortopedia e Oculistica."
  ],
  "editorialNote": "Il comunicato del gruppo del 17 dicembre è la fonte delle richieste; le assunzioni, le consistenze degli organici, il numero di sale operative e il nuovo atto aziendale citati non sono verificati come risultati di questa proposta. La scheda ASP dell’U.O. Assistenza specialistica documenta la gestione dei rapporti con specialisti e personale infermieristico; la convocazione ASP per l’incarico di direttore di Urologia del 25 novembre documenta una procedura anteriore alla proposta. Nessuna prova del potere di disporre le specifiche assegnazioni, delle risorse disponibili, di deposito, risposta, recepimento o attuazione."
},
"una-casa-per-tutti-rifinanziamento-sunia-cgil-2026": {
  "proposalId": "una-casa-per-tutti-rifinanziamento-sunia-cgil-2026",
  "version": "1.0",
  "title": "Rifinanziamento del sostegno alla locazione Una Casa per Tutti",
  "request": "Rifinanziare il contributo alla locazione per coprire tutte le domande idonee e accelerare i pagamenti.",
  "actionTypes": [
    "rafforzamento_servizio",
    "coordinamento",
    "riuso"
  ],
  "measures": [
    "Destinare economie o risorse aggiuntive alla copertura delle domande idonee rimaste escluse.",
    "Accelerare i trasferimenti regionali.",
    "Liquidare tempestivamente i contributi tramite Comune capofila e Ambito.",
    "Convocare un tavolo permanente sulle politiche abitative della Calabria centrale.",
    "Affiancare ai contributi un piano di recupero degli alloggi pubblici inutilizzati o incompleti."
  ],
  "editorialNote": "Il comunicato del 16 dicembre riferisce circa trenta nuclei idonei non finanziati; il numero non è confermato dall’avviso comunale del 15 dicembre, che documenta invece 166 beneficiari, cinque mensilità liquidate a tutti e una sesta ai primi 68. L’avviso è anteriore alla proposta, non una risposta. La misura riguarda l’Ambito, non soltanto residenti nel Comune; non si attribuiscono al Comune le competenze sul rifinanziamento regionale o sugli alloggi pubblici. Il 17 dicembre l’assessore comunale Mimmo Gianturco, rispondendo a SUNIA e CGIL, riferisce che la Regione ha garantito la copertura di tutte le domande idonee e che i fondi già assegnati all’Ambito potrebbero essere sufficienti; annuncia la prosecuzione dello scorrimento e delle liquidazioni. Non sono acquisiti un nuovo atto di finanziamento, prove dei pagamenti ai nuclei ancora esclusi, un deposito formale o evidenze di recepimento e attuazione delle ulteriori misure sindacali."
},
"spesa-festivita-tari-progetto-civico-italia-2026": {
  "proposalId": "spesa-festivita-tari-progetto-civico-italia-2026",
  "version": "1.0",
  "title": "Rimodulazione della spesa per le festività e agevolazioni TARI",
  "request": "Contenere il finanziamento comunale dei concerti e destinare eventuali risparmi ai servizi essenziali e alle famiglie fragili.",
  "actionTypes": [
    "organizzazione",
    "regolazione"
  ],
  "measures": [
    "Modulare la programmazione dei concerti valorizzando i contributi esterni.",
    "Limitare la spesa comunale, indicativamente a centomila euro, senza ricorrere al fondo di riserva.",
    "Destinare eventuali risparmi ai servizi essenziali e alle fasce fragili.",
    "Valutare il ripristino dell’agevolazione TARI per tutte le famiglie di persone con disabilità."
  ],
  "editorialNote": "Alternativa espressa in forma retrospettiva nel comunicato firmato del 16 dicembre; non risulta una richiesta formale di variazione di bilancio. Gli importi della spesa vigente e la lettura del TUEL sono affermazioni del promotore; la delibera di Giunta citata non è stata acquisita. L’avviso comunale del 3 agosto sulle riduzioni TARI documenta un precedente procedimento, non il diritto all’agevolazione richiesta o la fattibilità della riallocazione. Nessuna risposta, recepimento o attuazione verificati."
},
"via-scalfaro-ripristino-cristiano-villella-2026": {
  "proposalId": "via-scalfaro-ripristino-cristiano-villella-2026",
  "version": "1.0",
  "title": "Ripristino della pavimentazione di via Scalfaro",
  "request": "Ripristinare la pavimentazione di via Scalfaro e chiarire i tempi dell’intervento.",
  "actionTypes": [
    "manutenzione",
    "trasparenza",
    "messa_in_sicurezza"
  ],
  "measures": [
    "Chiarire il seguito dato alle segnalazioni sul dissesto.",
    "Comunicare quando è previsto l’intervento.",
    "Ripristinare tempestivamente la pavimentazione stradale."
  ],
  "editorialNote": "Il comunicato firmato del 16 dicembre riferisce che è stata preparata un’interrogazione urgente, non che sia stata depositata. Le segnalazioni dei residenti e la durata del dissesto non sono verificate autonomamente; nessun dato personale dei residenti acquisito. Non è acquisita una fonte amministrativa sulla titolarità del tratto specifico. Nessun deposito, risposta o ripristino verificato."
},
"cinghiali-tavolo-interistituzionale-vitale-2026": {
  "proposalId": "cinghiali-tavolo-interistituzionale-vitale-2026",
  "version": "1.0",
  "title": "Confronto istituzionale e associativo sulla presenza di cinghiali",
  "request": "Promuovere un confronto tra soggetti istituzionali e associazioni per individuare misure sulla presenza di cinghiali in città.",
  "actionTypes": [
    "coordinamento",
    "trasparenza",
    "prevenzione_rischio"
  ],
  "measures": [
    "Promuovere un incontro con istituzioni, tecnici e associazioni interessate.",
    "Sollecitare l’interlocuzione con la Regione Calabria e gli uffici competenti.",
    "Riferire sulle iniziative assunte e sulle misure previste a tutela dei cittadini."
  ],
  "editorialNote": "Il comunicato del 16 dicembre riferisce un precedente approfondimento in III Commissione e una richiesta di incontro, senza data o verbale acquisiti. Prima evidenza pubblica qui acquisita, non data certa della richiesta originaria. Distinta per promotore e oggetto dal dossier Oscar Branca, stesso filone. Non si presume discussione istituzionale della specifica richiesta, riparto delle competenze, risposta, recepimento o attuazione."
},
"treno-due-mari-barbuto-2026": {
  "proposalId": "treno-due-mari-barbuto-2026",
  "version": "1.0",
  "title": "Collegamento ferroviario dei Due Mari con diramazioni da Lamezia",
  "request": "Istituire un collegamento ferroviario interregionale con diramazioni da Lamezia Terme e tariffe agevolate per gli under 30.",
  "actionTypes": [
    "attivazione_servizio",
    "regolazione"
  ],
  "measures": [
    "Istituire con una norma regionale stabile il collegamento denominato Treno dei Due Mari.",
    "Programmare da Pasqua 2027 (28 marzo) convogli straordinari dal Nord con diramazioni a Lamezia Terme verso le direttrici tirrenica e ionica nei picchi estivi e natalizi.",
    "Prevedere una tariffa agevolata dell’80% per gli under 30."
  ],
  "expectedOutcome": "Offrire collegamenti ferroviari agevolati nelle fasi di maggiore domanda, valorizzando il nodo di Lamezia.",
  "editorialNote": "Il comunicato del 13 dicembre è la fonte di emersione; il registro e il testo ufficiale dell’interrogazione regionale n. 271 del 14 dicembre 2026, acquisiti il 15 dicembre, confermano la presentazione formale e al punto 4 la richiesta di convogli straordinari da Nord con sdoppiamento a Lamezia Terme verso le due dorsali, da Pasqua 2027 e nei successivi picchi estivi e natalizi. Il record isola la misura specificamente lametina; le altre richieste regionali sono contesto. L’art. 3 del d.lgs. 422/1997 distingue i servizi di interesse nazionale; non è accertato il regime del collegamento prospettato né il riparto delle competenze sulla convenzione o sulle tariffe. Nessuna risposta, approvazione, finanziamento o attuazione documentata."
},
"polizia-locale-turni-organico-cristiano-villella-2026": {
  "proposalId": "polizia-locale-turni-organico-cristiano-villella-2026",
  "version": "1.0",
  "title": "Organico e disciplina dei turni della Polizia Locale",
  "request": "Verificare la sostenibilità dei servizi notturni e discutere in Consiglio le misure per affrontare la carenza di personale della Polizia Locale.",
  "actionTypes": [
    "organizzazione",
    "regolazione",
    "coordinamento",
    "trasparenza"
  ],
  "measures": [
    "Verificare se l’organico disponibile consente di garantire i servizi tenendo conto delle assenze e delle altre attività.",
    "Chiarire in Consiglio le misure previste dalla Giunta per affrontare le carenze di personale.",
    "Sottoporre l’eventuale modifica del regolamento sui turni notturni alla Commissione e al Consiglio comunale.",
    "Confrontarsi con il personale della Polizia Locale."
  ],
  "expectedOutcome": "Disporre di un quadro verificabile dell’organico e del percorso di organizzazione dei servizi.",
  "editorialNote": "Il comunicato riferisce un’interrogazione presentata, ma il testo protocollato non è acquisito. I dati di organico e la lettura del regolamento sono dichiarazioni dei promotori, non verifiche indipendenti. Nessuna risposta, formalizzazione, modifica regolamentare o attuazione documentata. La misura riguarda l’organizzazione e la disciplina dei turni, distinta dalle richieste Serratore–Vescio e sindacali. Non si presume competenza sulle singole misure. Il 18 dicembre la Prefettura di Catanzaro documenta il finanziamento di 55.411,91 euro e la previsione comunale di due agenti per dodici mesi, di cui uno a tempo parziale. È un aggiornamento amministrativo pertinente al fabbisogno di personale, non una risposta all'interrogazione né prova di assunzioni, revisione dei turni o attuazione."
},
"palasparti-cronoprogramma-vitale-2026": {
  "proposalId": "palasparti-cronoprogramma-vitale-2026",
  "version": "1.0",
  "title": "Chiarimenti sui lavori e sulla riapertura del Palasparti",
  "request": "Ottenere un quadro aggiornato delle risorse, dello stato dei lavori e dei tempi di riapertura del Palasparti.",
  "actionTypes": [
    "trasparenza",
    "organizzazione"
  ],
  "measures": [
    "Comunicare le risorse stanziate e quelle effettivamente spese.",
    "Chiarire lo stato di ultimazione dei lavori e le cause dei ritardi.",
    "Indicare gli eventuali interventi ulteriori e gli adempimenti tecnici e amministrativi necessari.",
    "Comunicare tempi distinti per la ripresa degli allenamenti e delle competizioni aperte al pubblico."
  ],
  "expectedOutcome": "Rendere conoscibile il percorso residuo verso la riapertura dell’impianto.",
  "editorialNote": "Il comunicato dell’11 dicembre riferisce il deposito dell’interrogazione il 10 dicembre; non acquisiti protocollo o testo originale. Importo e scadenze pregresse sono riferiti dalla fonte e non verificati su atti contabili o cronoprogrammi. Distinta per promotore e oggetto dalle proposte MTL e società sportiva già nel filone. Nessuna risposta o riapertura documentata. Competenza non valutata per la misura specifica."
},
"trasporto-scolastico-accessibile-progetto-civico-italia-2026": {
  "proposalId": "trasporto-scolastico-accessibile-progetto-civico-italia-2026",
  "version": "1.0",
  "title": "Servizio di trasporto scolastico accessibile agli alunni con disabilità",
  "request": "Programmare un servizio pubblico di trasporto scolastico accessibile, affiancando ai voucher un’alternativa per le famiglie che non possono organizzare autonomamente gli spostamenti.",
  "actionTypes": [
    "attivazione_servizio",
    "organizzazione",
    "trasparenza"
  ],
  "measures": [
    "Organizzare un servizio pubblico accessibile per gli alunni con disabilità.",
    "Prevedere soluzioni personalizzate quando richieste dalle esigenze degli alunni.",
    "Consentire alle famiglie di scegliere se provvedere autonomamente al trasporto.",
    "Chiarire come saranno impiegate le risorse per potenziare il servizio."
  ],
  "expectedOutcome": "Offrire un’alternativa di trasporto scolastico alle famiglie che ne hanno bisogno.",
  "editorialNote": "Il comunicato firmato è del giorno 11 dicembre. L’avviso comunale del 7 dicembre documenta il programma voucher per il trasporto scolastico degli alunni con disabilità e identifica il Settore Servizi alla Persona come curatore. L’avviso è anteriore alla proposta, non costituisce risposta o recepimento. La cifra indicata dal promotore non è acquisita come dato ufficiale. Nessuna formalizzazione, risposta o attuazione della nuova richiesta documentata. Competenza parziale sul programma di trasporto, non sulle modalità di un eventuale servizio diretto."
},
  "isola-ecologica-rotoli-organizzazione-masi-2026": {
  "proposalId": "isola-ecologica-rotoli-organizzazione-masi-2026",
  "version": "1.0",
  "title": "Miglioramento degli accessi e dell’organizzazione dell’isola ecologica di Rotoli",
  "request": "Verificare e migliorare l’organizzazione del centro di raccolta per rendere effettivamente fruibile il servizio.",
  "actionTypes": [
    "trasparenza",
    "organizzazione",
    "rafforzamento_servizio"
  ],
  "measures": [
    "Documentare le segnalazioni e i riscontri dell’Amministrazione.",
    "Verificare la dotazione di personale per giornate e fasce orarie.",
    "Chiarire le procedure di accesso, registrazione, gestione delle file e scarico.",
    "Rendere disponibili i dati sugli accessi, sui picchi di affluenza e sui reclami.",
    "Riferire sulle verifiche comunali e sugli standard previsti dal contratto o dalla carta dei servizi.",
    "Definire misure per ridurre le attese, organizzare gli accessi e tutelare gli utenti già in coda alla chiusura."
  ],
  "expectedOutcome": "Disporre di un’organizzazione del servizio verificabile, con obiettivi e indicatori espliciti.",
  "editorialNote": "Il comunicato del 10 dicembre riferisce il deposito di un’interrogazione orale; non acquisiti testo protocollato, numero di protocollo o risposta. Le attese, le code e la chiusura ai cittadini già in fila sono segnalazioni riferite dal promotore, non misurazioni indipendenti. Il sito comunale identifica il centro di contrada Rotoli e Lamezia Multiservizi quale gestore; il gestore pubblica gli orari. Non acquisiti contratto di servizio, ordini di servizio o dati sui carichi: nessuna attribuzione esclusiva di competenza, nessun recepimento o attuazione documentati."
},
  "sicurezza-organici-italia-delle-identita-2026": {
  "proposalId": "sicurezza-organici-italia-delle-identita-2026",
  "version": "1.0",
  "title": "Rafforzamento degli organici e coordinamento dei controlli di sicurezza",
  "request": "Rafforzare i servizi di controllo e prevenzione nel territorio comunale.",
  "actionTypes": [
    "rafforzamento_servizio",
    "prevenzione_rischio",
    "coordinamento"
  ],
  "measures": [
    "Aumentare il personale delle forze dell’ordine sul territorio di Lamezia Terme.",
    "Intensificare i controlli sul territorio comunale.",
    "Coordinare i servizi di controllo e prevenzione."
  ],
  "expectedOutcome": "Disporre di servizi di controllo e prevenzione più strutturati.",
  "editorialNote": "Il comunicato del coordinamento territoriale del 7 dicembre chiede aumento del personale delle forze dell’ordine, intensificazione dei controlli e coordinamento della prevenzione; l’appello è rivolto genericamente alle istituzioni competenti. Non si assumono come accertate le carenze di organico o le affermazioni sulla criminalità. Nessun deposito, risposta o attuazione documentati. Distinta per promotore dal dossier Branca–Raso; stesso filone cittadino. Le fonti ministeriali e prefettizie individuate sul coordinamento dei controlli non sono state direttamente accessibili in questa verifica e non documentano comunque l’assegnazione concreta di organici a Lamezia: not_assessed, senza inferenza dal destinatario."
},
  "teatro-costabile-cronoprogramma-vescio-2026": {
  "title": "Chiarimenti sui lavori e sulla riapertura del Teatro Costabile",
  "request": "Ottenere informazioni verificabili sul cantiere e sulla riapertura del teatro.",
  "actionTypes": [
    "trasparenza"
  ],
  "measures": [
    "Chiarire le cause del fermo dei lavori riferito da agosto.",
    "Indicare gli interventi aggiunti o modificati rispetto al progetto originario.",
    "Confermare o aggiornare il termine dei lavori indicato al 18 dicembre.",
    "Comunicare quando il teatro potrà riaprire al pubblico."
  ],
  "expectedOutcome": "Disporre di tempi e informazioni sul cantiere e sulla riapertura.",
  "proposalId": "teatro-costabile-cronoprogramma-vescio-2026",
  "version": "1.0",
  "editorialNote": "La consigliera riferisce di aver presentato un’interrogazione a risposta scritta e orale; non acquisiti testo protocollato, cronoprogramma o risposta. Il fermo da agosto e la scadenza del 18 dicembre sono riferiti, non verificati come dati ufficiali. Distinta per promotore da Progetto Civico Italia del 17 novembre, stesso filone. La scheda comunale https://www.comune.lamezia-terme.cz.it/it/vivere/702716 identifica il teatro, non la competenza sul cantiere; not_assessed."
},
  "audizione-unicef-diritti-infanzia-vitale-2026": {
  "title": "Audizione UNICEF sui diritti dell'infanzia",
  "request": "Riprendere il confronto della III Commissione con il referente territoriale UNICEF.",
  "actionTypes": [
    "coordinamento"
  ],
  "measures": [
    "Audire il referente territoriale UNICEF Antonio Iera in III Commissione."
  ],
  "expectedOutcome": "Consentire il confronto istituzionale sui diritti dell’infanzia e dell’adolescenza.",
  "proposalId": "audizione-unicef-diritti-infanzia-vitale-2026",
  "version": "1.0",
  "editorialNote": "La nota del 7 dicembre documenta pubblicamente la richiesta precedente al 20 novembre, senza data esatta o protocollo. Il mancato seguito è riferito dalla promotrice, non costituisce rigetto verificato. Il richiamo al programma UNICEF Città amiche dei bambini e degli adolescenti non è una richiesta di adesione. L’art. 8 del regolamento consiliare modificato il 31 gennaio 2025, p. 10, documenta la facoltà generale delle commissioni di audire rappresentanti di associazioni; non prova un obbligo di convocazione, né il riparto tematico specifico."
},
  "mercato-pino-cosentino-anticipo-goia-fenapi-2026": {
  "title": "Anticipo del mercato settimanale Pino Cosentino",
  "request": "Anticipare il mercato previsto nella festività dell’8 dicembre.",
  "actionTypes": [
    "organizzazione"
  ],
  "measures": [
    "Spostare il mercato settimanale di via Cataldi/Vercillo da martedì 8 a lunedì 7 dicembre 2026."
  ],
  "expectedOutcome": "Consentire lo svolgimento del mercato in una data alternativa alla festività.",
  "proposalId": "mercato-pino-cosentino-anticipo-goia-fenapi-2026",
  "version": "1.0",
  "editorialNote": "L’ordinanza originale documenta richiesta ricevuta il 24 novembre, prot. 91746, parere favorevole della Polizia Locale e accoglimento. Il testo autonomo dell’istanza non è acquisito. L’atto richiama art. 107 TUEL, regolamento comunale commercio su aree pubbliche e decreto di incarico n. 13 del 5 ottobre 2026. Competenza verificata per questa specifica decisione. La data prevista del 7 dicembre è trascorsa ma non è stata acquisita evidenza dello svolgimento effettivo. Non si presume attuazione."
},
  "videosorveglianza-urbana-liberali-2026": {
    "proposalId": "videosorveglianza-urbana-liberali-2026",
    "version": "1.0",
    "title": "Rendicontazione del piano di videosorveglianza e coordinamento dei controlli",
    "request": "Rendere verificabile lo stato di attuazione del programma cittadino di videosorveglianza e coordinare il rafforzamento dei controlli.",
    "actionTypes": [
      "trasparenza",
      "rafforzamento_servizio",
      "coordinamento",
      "prevenzione_rischio"
    ],
    "measures": [
      "Comunicare il numero di telecamere installate e funzionanti e la distribuzione territoriale a livello aggregato.",
      "Chiarire lo stato di adeguamento della sala di controllo della Polizia Locale.",
      "Rendere noti i tempi di completamento degli interventi programmati.",
      "Rafforzare i controlli territoriali, anche serali e notturni.",
      "Promuovere un confronto urgente con Prefettura e forze dell'ordine."
    ],
    "expectedOutcome": "Disporre di informazioni verificabili sul programma e di un confronto sul coordinamento dei controlli.",
    "editorialNote": "Il comunicato del 6 dicembre formula una richiesta cittadina di rendicontazione del piano di videosorveglianza e di coordinamento dei controlli, distinta dalle precedenti richieste dei Liberali per Piazza Italia e gli accessi scolastici di Sant'Eufemia. Lo schema DUP pubblicato dal Comune il 4 marzo (pp. 92 e 134) conferma 60 telecamere, 250.000 euro e adeguamento della sala di controllo, oltre a circa 100 ulteriori telecamere programmate entro fine 2026. A p. 92 i due interventi ulteriori sono descritti come circa 60 e 45 telecamere, poi accorpati; il totale è indicativo, non un conteggio di installazioni. Fonte: https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dup/2026-2028/dup-2026-2028.pdf#page=134. La scheda ministeriale https://ponlegalita.interno.gov.it/node/12020 identifica il Comune quale beneficiario del progetto da 250.000 euro. Competenza parziale sul progetto, non sul complesso dei pattugliamenti o sulle attribuzioni delle altre autorità. Non sono acquisiti l'atto finale del DUP, risposte alla nota, collaudi, numeri di impianti funzionanti o prova di attuazione."
  },
  "polizia-locale-confronto-sindacale-csa-cisal-2026": {
    "proposalId": "polizia-locale-confronto-sindacale-csa-cisal-2026",
    "version": "1.0",
    "title": "Confronto sindacale sulla riorganizzazione della Polizia Locale",
    "request": "Avviare il confronto sindacale sulle criticità organizzative e di organico della Polizia Locale.",
    "actionTypes": [
      "coordinamento",
      "organizzazione"
    ],
    "measures": [
      "Convocare un incontro con la federazione sindacale sulle criticità della Polizia Locale.",
      "Esaminare l'insufficienza dell'organico, le attività aggiuntive e la mancata presa di servizio degli agenti della mobilità segnalate dal sindacato.",
      "Esperire il tentativo di raffreddamento del conflitto prospettato presso la Prefettura."
    ],
    "expectedOutcome": "Consentire un confronto documentato sulle criticità segnalate.",
    "editorialNote": "La nota originale CSA del 5 dicembre riferisce richieste di incontro via PEC, assemblea dei lavoratori del 9 ottobre e avvio dello stato di agitazione con notifiche al Sindaco e alla Prefettura il 30 novembre. Le PEC e gli atti non sono acquisiti; l'esclusione dalla riunione del 1° dicembre e la mancata presa di servizio dei quattro agenti sono riferite dal sindacato. Il tentativo prefettizio di raffreddamento è prospettato, non verificato come svolto o calendarizzato. Il comunicato documenta la richiesta sindacale di confronto, distinta per promotore e oggetto dalle richieste DICAPP e Serratore-Vescio. Non si presume violazione del CCNL, deposito formale, risposta istituzionale o attuazione. La competenza sulle specifiche relazioni sindacali e sul tentativo di raffreddamento resta not_assessed."
  },
  "polizia-locale-mobilita-serratore-vescio-2026": {
  "proposalId": "polizia-locale-mobilita-serratore-vescio-2026",
  "version": "1.0",
  "title": "Conclusione della mobilità e rafforzamento dell’organico della Polizia Locale",
  "request": "Chiarire e completare il percorso di mobilità e definire un piano documentato di rafforzamento della Polizia Locale.",
  "actionTypes": [
    "rafforzamento_servizio",
    "organizzazione",
    "trasparenza",
    "coordinamento"
  ],
  "measures": [
    "Chiarire l'esito, gli ostacoli e i tempi della procedura di mobilità per quattro agenti.",
    "Fornire il prospetto aggiornato degli agenti in servizio e dei posti vacanti.",
    "Acquisire gli atti delle interlocuzioni COSFEL, delle procedure assunzionali, del PIAO e degli incontri sindacali.",
    "Definire un piano di rafforzamento e un cronoprogramma delle assunzioni.",
    "Avviare un confronto immediato con le organizzazioni sindacali."
  ],
  "expectedOutcome": "Disporre di un percorso verificabile per il rafforzamento del servizio.",
  "editorialNote": "City One del 29 settembre documenta l'annuncio della mozione congiunta; la data del 1° ottobre indicata nel comunicato del 5 dicembre non è un protocollo acquisito. Il Lametino e LameziaTerme.it del 12 ottobre riportano discussione e rigetto della mozione (13 contrari, 11 favorevoli) e la risposta del sindaco sui vincoli assunzionali e sull'attesa della COSFEL. Il 5 dicembre le stesse consigliere dichiarano una nuova interrogazione sul medesimo oggetto: nessun originale o protocollo acquisito. La nota riferisce numeri del PIAO, stato di agitazione e mancata presa di servizio, non accertati autonomamente. L'annuncio della variazione PIAO del 4 dicembre non prova assunzioni, autorizzazioni COSFEL o accoglimento della richiesta delle consigliere. Il sito comunale dell'11 marzo verifica la procedura di mobilità per quattro posti e il Settore Economico-Finanziario che la cura. Competenza parziale sulla procedura, non sulla sua conclusione o su tutti gli ulteriori reclutamenti. Il rigetto riguarda la mozione di ottobre, non l'interrogazione successiva, della quale non si conosce l'esito. Distinta per promotore dal dossier DICAPP nello stesso filone."
},
  "sicurezza-controlli-prefettura-branca-raso-2026": {
  "proposalId": "sicurezza-controlli-prefettura-branca-raso-2026",
  "version": "1.0",
  "title": "Rafforzamento dei controlli e tavolo sulla sicurezza",
  "request": "Rafforzare la prevenzione e il coordinamento dei controlli sul territorio comunale.",
  "actionTypes": [
    "prevenzione_rischio",
    "rafforzamento_servizio",
    "coordinamento",
    "trasparenza"
  ],
  "measures": [
    "Potenziare i servizi di controllo sul territorio cittadino.",
    "Intensificare i pattugliamenti, anche serali e notturni.",
    "Convocare un tavolo sulla sicurezza con le istituzioni e le forze dell'ordine interessate.",
    "Comunicare la strategia comunale e le interlocuzioni con Prefettura e forze dell’ordine.",
    "Rendere noti avanzamento, tempi di completamento e aree coperte dal progetto di videosorveglianza."
  ],
  "expectedOutcome": "Definire una risposta coordinata alle criticità segnalate.",
  "editorialNote": "Il comunicato del 4 dicembre attribuisce ai consiglieri la richiesta di rafforzare i controlli e convocare un tavolo in Prefettura; il Quotidiano del Sud del 5 dicembre riprende la stessa richiesta e non è una nuova proposta. Non sono verificati i trend dei furti, un deposito, la convocazione del tavolo o l'effettivo rafforzamento dei servizi. Il destinatario è documentato. Le pagine della Prefettura e di Normattiva non sono state leggibili direttamente durante il controllo; competenza not_assessed, senza deduzione dal destinatario. Oggetto cittadino distinto da organico della Polizia Locale, Commissariato o singole aree urbane. Il comunicato firmato del 7 dicembre ribadisce le richieste e annuncia un’interrogazione al Sindaco sulla strategia comunale, le interlocuzioni con Prefettura e forze dell’ordine e lo stato, i tempi e la copertura territoriale della videosorveglianza. Annuncio, non deposito verificato; nessuna risposta o attuazione accertata. Il Sindaco è esplicitamente indicato tra i destinatari, senza inferenza di competenza."
},

  "postazione-ambulanza-ospedale-commissione-sanita-pd-2026": {
    "proposalId": "postazione-ambulanza-ospedale-commissione-sanita-pd-2026",
    "version": "1.0",
    "title": "Ricollocazione della postazione territoriale di ambulanza",
    "request": "Riportare stabilmente la postazione territoriale di ambulanza nel perimetro dell’ospedale Giovanni Paolo II.",
    "actionTypes": [
      "organizzazione",
      "trasparenza"
    ],
    "measures": [
      "Individuare una sede definitiva per la postazione di ambulanza nel perimetro ospedaliero.",
      "Fornire chiarimenti sulle misure di riorganizzazione e sui tempi di reclutamento del personale sanitario."
    ],
    "expectedOutcome": "Disporre di una sede stabile e chiarire il percorso organizzativo richiesto; non è dimostrata una riduzione dei tempi di soccorso.",
    "editorialNote": "La fonte attribuisce alla coordinatrice la richiesta collettiva. La PEC per un incontro è riferita, non acquisita. La collocazione attuale, la riduzione dei tempi di soccorso e le criticità organizzative sono dichiarazioni del promotore, non accertamenti. Nessuna risposta, deposito o ricollocazione verificati. L'assetto attuale delle competenze per la postazione territoriale non è documentato: not_assessed."
  },
  "oncologia-organico-infermieri-oss-lamezia-2026": {
    "proposalId": "oncologia-organico-infermieri-oss-lamezia-2026",
    "version": "1.0",
    "title": "Integrazione del personale di Oncologia",
    "request": "Integrare il personale infermieristico e sociosanitario del reparto di Oncologia entro dieci giorni dalla ricezione dell’istanza.",
    "actionTypes": [
      "rafforzamento_servizio",
      "organizzazione"
    ],
    "measures": [
      "Integrare il personale infermieristico destinato a degenza e day hospital.",
      "Integrare il personale degli operatori sociosanitari del reparto.",
      "Adottare i provvedimenti richiesti entro dieci giorni dal ricevimento dell’istanza."
    ],
    "expectedOutcome": "Sostenere la continuità assistenziale e l’esercizio delle mansioni proprie del personale.",
    "editorialNote": "La stampa riproduce stralci dell’istanza, ma non sono acquisiti originale, ricevuta, protocollo o data di ricezione. Non calcolare una scadenza assoluta. Carenze e presunto demansionamento sono segnalazioni degli istanti, non accertamenti indipendenti. La fonte ufficiale https://www.asp.cz.it/bandi/concorsi-e-avvisi/2025/12/19/avviso-interno-per-il-conferimento-dell-incarico-di-sostituzione-per-la-direzione-della-struttura-complessa-oncologia-presidio-ospedaliero-di-lamezia-terme-ex-art-25-comma-3-del-ccnl-dell-area-sanita-triennio-2019-2021-scadenza-giorno-03-01-2026--4050/ conferma la struttura oncologica e una procedura per la sua direzione, non il potere specifico di integrare immediatamente infermieri e OSS; competenza not_assessed. Nessun esito istituzionale o attuazione verificati."
  },
  "oncologia-assunzioni-giovani-democratici-lamezia-2026": {
    "proposalId": "oncologia-assunzioni-giovani-democratici-lamezia-2026",
    "version": "1.0",
    "title": "Assunzioni e ripristino della dotazione organica di Oncologia",
    "request": "Avviare assunzioni immediate e ripristinare la piena dotazione organica di Oncologia.",
    "actionTypes": [
      "rafforzamento_servizio",
      "organizzazione"
    ],
    "measures": [
      "Avviare assunzioni per il reparto di Oncologia.",
      "Ripristinare la piena dotazione organica del reparto entro i termini richiesti dagli infermieri."
    ],
    "expectedOutcome": "Sostenere le attività assistenziali del reparto e condizioni di lavoro coerenti con i profili professionali.",
    "editorialNote": "Iniziativa pubblica distinta per promotore e richiesta esplicita di assunzioni, collegata allo stesso filone della richiesta degli infermieri, non risposta istituzionale né adesione formale all’istanza. La fonte non documenta specifici bandi, autorizzazioni, risposta o assunzioni. Il bando ASP per la direzione oncologica non prova la competenza sulle assunzioni qui richieste: not_assessed."
  },
  "emodinamica-permanente-stasi-2026": {
    "proposalId": "emodinamica-permanente-stasi-2026",
    "version": "1.0",
    "title": "Ripristino della programmazione dell’emodinamica permanente",
    "request": "Revocare le deliberazioni regionali contestate e ripristinare la programmazione dell’emodinamica permanente anche per Lamezia Terme.",
    "actionTypes": [
      "organizzazione",
      "rafforzamento_servizio"
    ],
    "measures": [
      "Revocare gli atti regionali del 21 luglio 2026 contestati dal promotore.",
      "Ripristinare la programmazione di servizi di emodinamica permanente nei quattro presidi indicati.",
      "Dimensionare i servizi e dotarli del personale necessario."
    ],
    "expectedOutcome": "Disporre di una programmazione per servizi permanenti nei presidi indicati, inclusa Lamezia Terme.",
    "editorialNote": "La nota del sindaco di Corigliano-Rossano del 29 novembre riguarda esplicitamente quattro presidi, incluso Lamezia Terme. Il registro ufficiale della seduta regionale del 21 luglio (https://www.regione.calabria.it/wp-content/uploads/2026/08/REGSED_21_07_2026.pdf, p. 1) conferma numero e oggetto delle DGR 400 e 440; la nota regionale del 13 agosto (https://www.regione.calabria.it/giunta-ha-gia-approvato-emodinamica-itinerante-cardiologi-calabresi-aggiorneranno-rete-sca/) conferma l'indirizzo sulle équipe itineranti. Non acquisiti i testi integrali delle delibere e dei decreti citati; la soppressione dei servizi permanenti è la lettura del promotore, non un accertamento qui effettuato. Nessuna revoca, deposito, risposta o attuazione verificata. Competenza parziale limitata alla programmazione regionale documentata; non è accertata la fattibilità giuridica e tecnica della revoca o del ripristino."
  },
  "via-del-progresso-illuminazione-residenti-2026": {
    "proposalId": "via-del-progresso-illuminazione-residenti-2026",
    "version": "1.0",
    "title": "Illuminazione di via del Progresso verso il palazzetto",
    "request": "Potenziare l’illuminazione nel tratto verso il nuovo palazzetto e chiarire condizioni e tempi dell’intervento.",
    "actionTypes": [
      "manutenzione",
      "messa_in_sicurezza",
      "trasparenza"
    ],
    "measures": [
      "Potenziare la linea elettrica dell’illuminazione fino all’imbocco della complanare di accesso al palazzetto.",
      "Verificare se il trasferimento della strada al Comune sia effettivamente avvenuto.",
      "Verificare la disponibilità delle risorse annunciate per l’illuminazione.",
      "Comunicare i tempi previsti per realizzare l’intervento."
    ],
    "expectedOutcome": "Disporre di un percorso illuminato e di informazioni verificabili su risorse e tempi.",
    "editorialNote": "La petizione è soltanto annunciata; non sono documentati raccolta firme o deposito. Il passaggio della strada dalla Provincia al Comune e la disponibilità dei circa 300 mila euro sono riferiti dagli interessati e da verificare; competenza not_assessed. Un appello di residenti e utenti della stessa strada del 19 febbraio 2024 costituisce antecedente tematico, non prova dell'identità dei promotori o del medesimo tratto (https://www.lametino.it/ultimora/lamezia-via-del-progresso-al-buio-e-piena-di-pericoli-l-appello-dei-residenti-alle-istituzioni.html). Nessun atto di trasferimento, finanziamento o intervento acquisito."
  },
  "litorale-piano-spiaggia-rifondazione-addunati-2026": {
    "proposalId": "litorale-piano-spiaggia-rifondazione-addunati-2026",
    "version": "1.0",
    "title": "Tutela del litorale e Piano Spiaggia sostenibile",
    "request": "Dare priorità alla balneabilità e alla tutela costiera, subordinando la pianificazione di un approdo a dati adeguati e privilegiando strutture stagionali rimovibili.",
    "actionTypes": [
      "regolazione",
      "prevenzione_rischio",
      "rafforzamento_servizio",
      "valorizzazione"
    ],
    "measures": [
      "Acquisire dati sulla domanda nautica, sui flussi turistici, sull’erosione, sui sedimenti, sulle dune e sul deflusso del Bagni prima di pianificare l’approdo.",
      "Non eludere le valutazioni ambientali applicabili a eventuali opere costiere.",
      "Migliorare la depurazione, intensificare i controlli sugli scarichi e rendere trasparente il monitoraggio delle acque.",
      "Tutelare foci e dune ed evitare nuovo consumo di suolo sulle coste integre.",
      "Prevedere nel Piano Spiaggia strutture rimovibili a fine stagione che non alterino arenile e dune.",
      "Investire nell’offerta termale, nell’accoglienza e nei servizi per il turismo del benessere e della terza età."
    ],
    "expectedOutcome": "Orientare le scelte sul litorale a dati, tutela ambientale e servizi turistici compatibili.",
    "editorialNote": "Nota firmata congiuntamente dai due promotori. È un’alternativa operativa al porto, non un mero dissenso né una risposta istituzionale. L’interlocutore è espresso solo contestualmente come pubblico decisore della pianificazione, senza autorità nominata o trasmissione documentata. Non si presume competenza del Comune o di altri enti: not_assessed. Le valutazioni su erosione, dune, qualità delle acque e necessità di VIA/VIncA sono posizioni dei promotori, non accertamenti tecnici né determinazioni sulla procedura applicabile a un progetto specifico. Nessun deposito, recepimento o attuazione documentato."
  },
  "corso-numistrano-isola-pedonale-natalizia-branca-raso-2026": {
    "proposalId": "corso-numistrano-isola-pedonale-natalizia-branca-raso-2026",
    "version": "1.0",
    "title": "Sperimentazione dell’isola pedonale natalizia di corso Numistrano",
    "request": "Sperimentare la pedonalizzazione serale del corso nelle festività, con organizzazione della mobilità e consultazione degli interessati.",
    "actionTypes": [
      "regolazione",
      "organizzazione",
      "coordinamento",
      "valorizzazione"
    ],
    "measures": [
      "Programmare le chiusure al traffico ogni venerdì, sabato e domenica dalle 18 alle 24, dal 1 dicembre al 6 gennaio.",
      "Predisporre la viabilità alternativa e valutare l’impiego di dissuasori idraulici.",
      "Consultare commercianti, residenti e cittadini.",
      "Coordinare il calendario delle chiusure con gli eventi natalizi.",
      "Valutare gli effetti della sperimentazione e gli eventuali adeguamenti."
    ],
    "expectedOutcome": "Disporre di una sperimentazione temporanea, organizzata e valutabile.",
    "editorialNote": "Proposta pubblicata il 5 ottobre dai consiglieri Branca e Raso del gruppo Bevilacqua. City One del 2 dicembre riferisce, sulla base del resoconto social di Oscar Branca, che la VI Commissione del 1 dicembre ha discusso la proposta natalizia con il presidente Antonio Lorena, l’assessore Paradiso e rappresentanti degli operatori commerciali; conferma anche LameziaTerme.it (https://www.lameziaterme.it/lamezia-natale-centro-proposta-isola-pedonale-su-corso-numistrano/). Il gruppo sollecita una decisione della Giunta sulle giornate da destinare alla pedonalizzazione. La corrispondenza di gruppo, oggetto e seduta giustifica il collegamento alla proposta di ottobre. Non acquisiti il verbale, l’atto prot. 88625/2026 né i firmatari: nessun deposito formale attestato e nessuna decisione, recepimento, ordinanza o attuazione accertati. Il calendario specifico di ottobre resta una richiesta originaria, non un calendario approvato. Competenza not_assessed. Il comunicato firmato da Oscar Branca il 9 dicembre riferisce la richiesta di chiusura temporanea per l'Immacolata e che la sera dell'8 il corso sarebbe rimasto aperto. Il mancato seguito per quella giornata è riferito dal promotore, non un rigetto formale né prova dell'esito dell'intero periodo festivo. Il calendario generale resta da verificare."
  },
  "via-cassiodoro-manutenzione-cristiano-villella-2026": {
    "proposalId": "via-cassiodoro-manutenzione-cristiano-villella-2026",
    "version": "1.0",
    "title": "Manutenzione e ripristino di via Cassiodoro",
    "request": "Ripristinare la pavimentazione di via Cassiodoro e chiarire la programmazione degli interventi.",
    "actionTypes": [
      "manutenzione",
      "messa_in_sicurezza",
      "trasparenza"
    ],
    "measures": [
      "Chiarire lo stato della programmazione manutentiva della strada.",
      "Comunicare i tempi previsti per gli interventi.",
      "Ripristinare la pavimentazione stradale."
    ],
    "expectedOutcome": "Disporre di una pavimentazione ripristinata e di tempi di intervento conoscibili.",
    "editorialNote": "L'interrogazione e la precedente programmazione sono riferite dai promotori; non sono acquisiti l'atto protocollato, gli atti di programmazione o prove di esecuzione. La durata del degrado è riferita, non accertata. Competenza non valutata: titolarità della strada non verificata."
  },
  "zona-industriale-san-pietro-lametino-illuminazione-lavoratori-2026": {
    "proposalId": "zona-industriale-san-pietro-lametino-illuminazione-lavoratori-2026",
    "version": "1.0",
    "title": "Ripristino dell’illuminazione nella zona industriale di San Pietro Lametino",
    "request": "Ripristinare urgentemente l’illuminazione pubblica lungo il percorso di accesso ai luoghi di lavoro indicati nell’appello.",
    "actionTypes": [
      "manutenzione",
      "messa_in_sicurezza"
    ],
    "measures": [
      "Ripristinare l’illuminazione pubblica nel tratto segnalato della zona industriale."
    ],
    "expectedOutcome": "Disporre di un percorso di accesso ai luoghi di lavoro illuminato.",
    "editorialNote": "Appello di lavoratori non nominati. Durata del disservizio riferita, non verificata tecnicamente. Distinto dalle richieste per via del Progresso e contrada Rotoli; nessun deposito o intervento documentato. Titolarità delle infrastrutture non verificata."
  },
  "imposta-soggiorno-esenzione-disabilita-nicotera-2026": {
    "proposalId": "imposta-soggiorno-esenzione-disabilita-nicotera-2026",
    "version": "1.0",
    "title": "Esenzione dall’imposta di soggiorno per persone con disabilità e accompagnatori",
    "request": "Prevedere nel regolamento dell’imposta di soggiorno un’esenzione per le persone con disabilità e per i loro accompagnatori.",
    "actionTypes": [
      "regolazione"
    ],
    "measures": [
      "Prevedere l’esenzione dall’imposta di soggiorno per le persone con disabilità.",
      "Estendere l’esenzione agli accompagnatori."
    ],
    "expectedOutcome": "Introdurre nel regolamento le esenzioni richieste.",
    "editorialNote": "La delibera di Giunta n. 285 del 26 novembre 2026 trasmette al Consiglio una proposta di regolamento. Nell’art. 5 dello schema non è prevista un’esenzione generale per disabilità e accompagnatori; sono previste specifiche esenzioni sanitarie. Lo schema riporta due limiti diversi: dieci pernottamenti consecutivi all’art. 2, comma 2, e due all’art. 4, comma 1. Il testo consultato non consente di indicare quale limite si applicherebbe. Il 1° gennaio 2027 è indicato nella proposta, non è una data di avvio confermata. Al 12 dicembre, nelle schede MEF 2026 e 2027 non risultavano regolamento o tariffe per l’imposta di soggiorno. In via ordinaria, regolamento e tariffe hanno effetto dal primo giorno del secondo mese dopo la rispettiva pubblicazione sul sito del MEF (art. 13, comma 15-quater, D.L. 201/2011): per partire il 1° gennaio gli atti necessari avrebbero dovuto essere pubblicati entro novembre. L’annuncio del consigliere non prova deposito, discussione, approvazione o attuazione della richiesta, distinta da quelle di Federalberghi e ACU."
  },
  "trasporto-pubblico-serale-progetto-civico-italia-2026": {
    "proposalId": "trasporto-pubblico-serale-progetto-civico-italia-2026",
    "version": "1.0",
    "title": "Riorganizzazione dei collegamenti serali e notturni del trasporto pubblico",
    "request": "Adeguare i collegamenti del trasporto pubblico agli arrivi serali e alle esigenze di mobilità notturna.",
    "actionTypes": [
      "organizzazione",
      "coordinamento",
      "rafforzamento_servizio"
    ],
    "measures": [
      "Coordinare gli orari dei collegamenti con aeroporto e stazione ferroviaria con gli arrivi di voli e treni.",
      "Integrare gli orari delle linee verso Nicastro e Sambiase.",
      "Aumentare la frequenza delle corse serali e festive.",
      "Istituire una linea notturna nel fine settimana.",
      "Rendere disponibili informazioni chiare e multilingue sugli itinerari."
    ],
    "expectedOutcome": "Disporre di collegamenti e informazioni adeguati alle fasce serali e notturne.",
    "editorialNote": "Gli orari e i disagi denunciati sono attribuiti alla promotrice. Il prospetto ufficiale Lamezia Multiservizi https://www.lameziamultiservizi.it/wp-content/uploads/ORARIO_NUOVO_trasporti_2026.pdf documenta il servizio esistente, non conferma integralmente gli orari citati né il riparto delle competenze per la riorganizzazione. Nessun deposito, risposta o modifica del servizio verificati."
  },
  "via-settembrini-illuminazione-pagliaro-2026": {
    "proposalId": "via-settembrini-illuminazione-pagliaro-2026",
    "version": "1.0",
    "title": "Ripristino dell’illuminazione di via Settembrini e chiarimenti sull’autorizzazione",
    "request": "Ripristinare l’illuminazione di via Settembrini e chiarire lo stato dell’autorizzazione all’intervento.",
    "actionTypes": [
      "manutenzione",
      "messa_in_sicurezza",
      "trasparenza"
    ],
    "measures": [
      "Chiarire se l’intervento sia stato autorizzato.",
      "Spiegare i motivi del ritardo o dell’eventuale mancata autorizzazione.",
      "Ripristinare il funzionamento dell’illuminazione pubblica."
    ],
    "expectedOutcome": "Disporre di illuminazione funzionante e di chiarimenti sulla procedura.",
    "editorialNote": "La residente richiama una segnalazione del 17 marzo e una risposta di City Green Light sul circuito e sull’autorizzazione; la risposta originale non è stata acquisita. Non costituisce prova di guasto accertato o di risposta all’interrogazione Cristiano–Villella del 25 novembre. Promotore distinto, stesso filone; nessun deposito o attuazione verificati."
  },
  "illuminazione-bucolia-branca-raso-2026": {
    "proposalId": "illuminazione-bucolia-branca-raso-2026",
    "version": "1.0",
    "title": "Ripristino dell’illuminazione pubblica a Bucolia e nelle zone segnalate",
    "request": "Completare gli interventi di illuminazione pubblica a Bucolia e risolvere le criticità documentate dai promotori nelle altre zone della città.",
    "actionTypes": [
      "manutenzione",
      "messa_in_sicurezza",
      "organizzazione",
      "trasparenza"
    ],
    "measures": [
      "Ripristinare i punti luce segnalati in via del Soccorso.",
      "Sostituire i lampioni danneggiati segnalati in via dei Bizantini, via dei Latini e via Tommaso Fusco.",
      "Verificare e mettere in sicurezza pali e cavi nelle contrade Bucolia e Crozzano.",
      "Sostituire il palo rimosso a Bucolia e ripristinare il collegamento elettrico.",
      "Chiarire l’eventuale autorizzazione necessaria, rilasciarla se richiesta e comunicare i tempi di ripristino.",
      "Monitorare gli impianti cittadini e programmare gli interventi sulle criticità residue."
    ],
    "expectedOutcome": "Disporre di impianti ripristinati e di una programmazione degli interventi conoscibile.",
    "editorialNote": "La proposta congiunta di Branca e Raso del 16 novembre è seguita il 2 dicembre da un aggiornamento della sola Raso. La rimozione del palo e la ricerca del guasto sono riferite dalla consigliera; non sono acquisiti l’interrogazione protocollata, il fascicolo del gestore o la prova del ripristino. La rimozione riferita non attesta attuazione della richiesta complessiva. Competenza parzialmente verificata per la gestione del servizio esternalizzato, non per il riparto del singolo intervento."
  },
  "piazza-mazzini-accesso-progetto-cristiano-villella-2026": {
    "proposalId": "piazza-mazzini-accesso-progetto-cristiano-villella-2026",
    "version": "1.0",
    "title": "Accesso agli elaborati del progetto di riqualificazione di Piazza Mazzini",
    "request": "Acquisire e verificare gli elaborati del progetto esecutivo di Piazza Mazzini e chiarire come sono destinate le risorse.",
    "actionTypes": [
      "trasparenza",
      "organizzazione"
    ],
    "measures": [
      "Acquisire la relazione tecnico-illustrativa, le planimetrie e il computo metrico del progetto esecutivo.",
      "Verificare le opere previste, l’assetto progettuale della piazza e l’impiego del finanziamento."
    ],
    "expectedOutcome": "Rendere conoscibili ai consiglieri le scelte progettuali e l’utilizzo delle risorse.",
    "editorialNote": "Accesso agli atti annunciato il 30 settembre, non verificato come depositato. L’elemento della piazza che i promotori vorrebbero rimuovere non è identificato; nessuna demolizione specifica è attribuita. Il cantiere documentato il 2 dicembre è uno sviluppo del progetto, non prova del soddisfacimento della richiesta di accesso o di attuazione della proposta. L’art. 12 del Regolamento consiliare sostiene la competenza procedurale degli uffici detentori, non la consegna o la competenza sulle opere."
  },
  "via-cerasolo-ripristino-idrico-residenti-2026": {
    "proposalId": "via-cerasolo-ripristino-idrico-residenti-2026",
    "version": "1.0",
    "title": "Riparazione della perdita idrica in via Cerasolo",
    "request": "Intervenire con urgenza per eliminare la perdita segnalata e ristabilire la fornitura idrica alle abitazioni interessate.",
    "actionTypes": [
      "manutenzione",
      "rafforzamento_servizio"
    ],
    "measures": [
      "Riparare la perdita idrica segnalata in via Cerasolo.",
      "Ripristinare la fornitura d’acqua alle abitazioni interessate."
    ],
    "expectedOutcome": "Disporre nuovamente di una fornitura idrica regolare nelle abitazioni interessate.",
    "editorialNote": "I residenti riferiscono assenza di acqua e precedenti segnalazioni non acquisite. Non è accertato se la perdita riguardi la rete pubblica o gli impianti degli edifici. L’avviso Sorical del 15 luglio documenta interventi sulla rete che serve via Cerasolo, non il guasto di dicembre né il riparto delle responsabilità. Nessuna risposta, formalizzazione o riparazione verificata. Il 17 dicembre i consiglieri Cristiano e Villella, interpellati dai residenti, riferiscono di avere inviato una nota al dirigente comunale e all’assessore per conoscenza. Il comunicato scrive via Cesarolo; conservata la denominazione Cerasolo delle fonti precedenti e di Sorical. Il sostegno dei consiglieri è un aggiornamento collegato alla stessa richiesta di ripristino, non risposta istituzionale; le ulteriori richieste di chiarimento e l’eventuale ordinanza restano attribuite ai consiglieri, non ai residenti. Nota, sopralluoghi e ripartizione delle responsabilità non verificati; nessun deposito o ripristino accertato. Fonte istituzionale: https://www.soricalspa.com/avvisi/lamezia-terme-irregolarita-nella-fornitura-idrica-canneto-sambiase-e-caronte/"
  },
  "imposta-soggiorno-revisione-regolamento-masi-2026": {
    "proposalId": "imposta-soggiorno-revisione-regolamento-masi-2026",
    "version": "1.0",
    "title": "Revisione del regolamento dell’imposta di soggiorno",
    "request": "Correggere e rendere coerente lo schema di regolamento dell’imposta di soggiorno prima dell’approvazione.",
    "actionTypes": [
      "regolazione",
      "trasparenza"
    ],
    "measures": [
      "Uniformare il limite dei pernottamenti soggetti al tributo.",
      "Chiarire la decorrenza dell’imposta.",
      "Rendere coerenti le decisioni tariffarie, le stime di gettito e gli effetti sul bilancio.",
      "Definire le priorità di destinazione del gettito.",
      "Prevedere un’esenzione specifica per le persone con disabilità e gli accompagnatori necessari."
    ],
    "expectedOutcome": "Disporre di uno schema coerente prima della decisione consiliare.",
    "editorialNote": "La nota di Masi del 4 dicembre chiede la riscrittura dello schema prima dell’approvazione e contesta, tra l’altro, il limite dei pernottamenti, la decorrenza, le tariffe rinviate, la stima di gettito, i riflessi sul bilancio, le destinazioni e le esenzioni. Distinta dalla proposta Nicotera per promotore e per oggetto più ampio, nel medesimo filone. Gli importi riferiti nella nota non sono acquisiti come dati ufficiali; nessun emendamento depositato, approvazione o attuazione documentati."
  },
  "campanella-fiorentino-riscaldamento-vescio-2026": {
    "proposalId": "campanella-fiorentino-riscaldamento-vescio-2026",
    "version": "1.0",
    "title": "Ripristino del riscaldamento al Polo liceale Campanella-Fiorentino",
    "request": "Verificare il guasto e ripristinare il riscaldamento, garantendo nel frattempo lo svolgimento delle lezioni in ambienti riscaldati.",
    "actionTypes": [
      "manutenzione",
      "coordinamento"
    ],
    "measures": [
      "Verificare con urgenza le cause del mancato funzionamento dei termosifoni insieme alla dirigenza scolastica.",
      "Comunicare all’istituto i tempi di ripristino.",
      "Concordare, se il ripristino non è immediato, una soluzione temporanea con locali riscaldati per le classi interessate."
    ],
    "expectedOutcome": "Consentire lo svolgimento delle lezioni in ambienti riscaldati.",
    "editorialNote": "Il 4 dicembre le richieste operative sono attribuite alla consigliera provinciale Lidia Vescio. I rappresentanti d’istituto e della Consulta riferiscono un avvio dei lavori il 2 dicembre, prima dell’appello, e indicano il 5 dicembre come data prevista di conclusione. La Provincia, in una nota del 4 dicembre ripresa dalla stampa, informa che le verifiche erano ancora in corso e prevede il pieno ripristino nei primi giorni della settimana seguente. Nessuna delle due previsioni prova che il riscaldamento sia tornato a funzionare. Non risulta documentato un nesso causale tra l’appello e l’avvio dei lavori."
  }
};
export function getCanonicalProposalPresentation(proposal: Pick<PublicProposal,"id"|"title"|"summary">): CanonicalProposalPresentation { return CANONICAL[proposal.id] ?? previousPresentation(proposal); }
export function hasCanonicalProposalPresentation(id: string): boolean { return Boolean(CANONICAL[id]) || previousHas(id); }
export function getCanonicalProposalPresentationIds(): string[] { return [...new Set([...previousIds(), ...Object.keys(CANONICAL)])].sort(); }
