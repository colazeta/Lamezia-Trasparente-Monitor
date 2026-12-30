import type { SessionInterventions } from "../sessionInterventions";

const lametino = "https://www.lametino.it/ultime/";
const nomina =
  lametino +
  "lamezia-nominato-il-collegio-dei-revisori-dei-conti-rieletto-daffina-alla-presidenza.html";
const sospesa =
  lametino +
  "lamezia-seduta-consiglio-sospesa-per-mancanza-numero-legale-niente-voto-su-debiti-fuori-bilancio-si-torna-in-aula-il-12-ottobre.html";
const ripresa =
  lametino + "lamezia-dal-consiglio-comunale-via-libera-a-quattro-debiti-di-bilancio.html";
const informa =
  "https://www.lameziainforma.it/politica/2026/10/09/confermato-daffina-come-presidente-del-collegio-dei-revisori-dei-conti-consiglio-comunale-senza-altri-esiti/69647/";
const domande =
  "https://www.lameziainforma.it/istituzione/2026/10/12/question-time-con-ore-di-epifanie-politiche-amministrative-e-poca-concretezza/69695/";
const nta =
  "https://www.ntacalabria.it/politica/consiglio-comunale-a-lamezia-bocciate-mozioni-minoranza.html";
const proponenti =
  "https://cityonelamezia.it/2026/10/13/rione-timpone-il-nostro-impegno-continua-nonostante-il-voto-contrario-alla-mozione/";
const terme =
  "https://www.lameziaterme.it/consiglio-comunale-scordovillo-revisori-al-centro-dei-lavori/";
const atto = "https://www.delibo.it/api/documento/";

const first = "2026-10-09";
const second = "2026-10-12";

/** La prima convocazione si è fermata al punto 3. I punti 4–21 sono del 12 ottobre. */
export const october2026: SessionInterventions = {
  session: "albo-2026-3221-consiglio-comunale-2026-10-09",
  reviewedAt: "2026-12-30",
  roles: {
    "annalisa-spinelli": "Assessora",
    "annita-vitale": "Consigliera",
    "antonio-lorena": "Consigliere",
    "bernadette-serratore": "Consigliera",
    "carmelina-isa-muraca": "Consigliera",
    "doris-lo-moro": "Consigliera",
    "fabrizio-muraca": "Capogruppo del Pd",
    "gennaro-gianturco": "Assessore",
    "giancarlo-nicotera": "Consigliere, Udc",
    "lidia-vescio": "Consigliera, Pd",
    "maria-lucia-raso": "Consigliera",
    "mario-murone": "Sindaco",
    "massimo-cristiano": "Capogruppo di Futuro Nazionale",
  },
  topics: [
    {
      key: "scordovillo",
      points: [],
      title: "Lo sgombero di Scordovillo",
      day: first,
      contributions: [
        {
          who: ["gennaro-gianturco"],
          as: "Informativa dell’assessore",
          text: "Ha riferito che 58 famiglie su 96 hanno lasciato il campo. Le case le trova l’Aterp, alcune nei comuni vicini.",
          more: "Tra chi è uscito ci sono 70 minori. Ha parlato di abitare diffuso e di integrazione, per non creare un altro ghetto. La regia è di Regione e Prefettura, con un protocollo del 2024.",
        },
        {
          who: ["mario-murone"],
          as: "Precisazione del sindaco",
          text: "Ha detto che le altre famiglie si sarebbero spostate in pochi giorni, come deciso in Prefettura.",
          more: "La riunione in Prefettura era del giorno prima. I fondi per la bonifica dell’area vanno spesi entro la fine del 2026.",
        },
        {
          who: ["doris-lo-moro"],
          as: "Critica",
          text: "Ha contestato un’informativa data in apertura: sul tema era già stata chiesta una seduta aperta.",
        },
        {
          who: ["minoranza"],
          as: "Richiesta",
          text: "Ha chiesto di nuovo un Consiglio comunale aperto.",
        },
      ],
      sources: [nomina, terme, informa],
    },
    {
      key: "giunta",
      points: [],
      title: "La revoca dell’assessora Amicarelli",
      day: first,
      contributions: [
        {
          who: ["mario-murone"],
          as: "Comunicazione del sindaco",
          text: "Ha comunicato la revoca di Donatella Amicarelli, la nomina di Rachele Gatto e il riordino delle deleghe.",
        },
        {
          who: ["massimo-cristiano"],
          as: "Critica",
          text: "Ha definito la revoca sbagliata e decisa dal solo sindaco. Ha annunciato il ritiro della fiducia alla maggioranza.",
          more: "Amicarelli era stata indicata dal suo gruppo, allora Lega. Per Cristiano una nomina politica non viene meno con il cambio di partito.",
        },
        {
          who: ["mario-murone"],
          as: "Replica del sindaco",
          text: "Ha spiegato che Amicarelli aveva aderito a Futuro Nazionale, che non fa parte della maggioranza.",
          more: "Ha aggiunto che il lavoro del sindaco e dell’Amministrazione non si farà condizionare.",
        },
      ],
      sources: [nomina, terme, informa],
    },
    {
      points: [2],
      match: "Collegio dei Revisori",
      title: "Nomina del Collegio dei revisori",
      day: first,
      contributions: [
        {
          who: ["doris-lo-moro"],
          as: "Non partecipa al voto",
          text: "Non ha condiviso la procedura seguita per la nomina.",
        },
      ],
      note: "Antonino Daffinà ha avuto 16 voti, Rocco Nicita 3, Alfredo Lucia 2. Le schede bianche sono state 2.",
      more: "I candidati alla presidenza erano 14. Gli altri due componenti, Roberto Carrano e Antonio Gallella, li ha indicati la Prefettura per sorteggio.",
      outcomes: [{ label: "Confermato il presidente Daffinà" }],
      acts: { 2: [81, atto + "cwmGBRLNn9T0nlf8"] },
      sources: [nomina, informa, terme],
    },
    {
      points: [3],
      match: "Controlli Interni",
      title: "Regolamento sui controlli interni",
      day: first,
      contributions: [
        {
          who: ["gruppo-futuro-nazionale"],
          as: "Nove emendamenti",
          text: "Chiedono più controllo del Consiglio e accesso diretto dei consiglieri ai sistemi informativi del Comune.",
          more: "Riguardano anche il controllo economico e finanziario. In aula si è discusso di come erano stati presentati e del poco tempo per studiarli.",
        },
        {
          who: ["giancarlo-nicotera", "maria-lucia-raso"],
          as: "Richiesta di rinvio",
          text: "Hanno chiesto di rinviare l’approvazione. Per Nicotera il punto era gestito in modo approssimativo.",
        },
        {
          who: ["segretaria", "maggioranza"],
          as: "Contro il rinvio",
          text: "Hanno ricordato che l’aggiornamento del regolamento è obbligatorio.",
        },
      ],
      more: "Il testo era passato in seconda commissione, non nella prima.",
      outcomes: [{ label: "Rinvio respinto" }, { label: "Regolamento approvato" }],
      sources: [sospesa, informa],
    },
    {
      points: [4, 5, 6, 7],
      match: "debito fuori bilancio",
      title: "Quattro debiti fuori bilancio",
      day: second,
      contributions: [],
      note: "Il 9 ottobre è mancato il numero legale, con 12 presenti e 13 assenti. Il voto è arrivato il 12.",
      outcomes: [{ label: "Debiti riconosciuti", yes: 15, abstained: 8 }],
      acts: {
        4: [83, atto + "Iu_rLyrWVmeNGiur"],
        5: [84, atto + "AI-vd3peGD4hVenp"],
        6: [85, atto + "lR6DaiV7vQwWz4fB"],
        7: [86, atto + "MuBYr3dSg6_6BeBp"],
      },
      sources: [ripresa, sospesa, domande],
    },
    {
      points: [8],
      match: "comunità scolastica",
      title: "Caldo nelle scuole e inizio delle lezioni",
      day: second,
      contributions: [
        {
          who: ["maria-lucia-raso"],
          as: "Mozione",
          text: "Ha chiesto di valutare un inizio posticipato delle lezioni e un piano per adattare le scuole al clima.",
          more: "La mozione era del 4 settembre. In aula ha chiesto un piano generale per l’edilizia scolastica.",
        },
        {
          who: ["annalisa-spinelli"],
          as: "Risposta dell’assessora",
          text: "Ha detto che la mozione non si poteva accogliere: la materia non è di competenza del Comune.",
          more: "Ha ricordato l’ordinanza del sindaco, limitata nel tempo, firmata prima dell’avvio generale delle lezioni.",
        },
        {
          who: ["maria-lucia-raso"],
          as: "Replica",
          text: "Ha chiesto di cercare comunque i fondi per risolvere i problemi.",
        },
        {
          who: ["annalisa-spinelli"],
          as: "Controreplica",
          text: "Ha garantito l’impegno sulle criticità su cui il Comune può intervenire.",
        },
      ],
      outcomes: [{ label: "Mozione respinta", yes: 11, no: 13 }],
      sources: [ripresa, domande],
    },
    {
      points: [9],
      match: "Timpone",
      title: "Rione Timpone e torrente Canne",
      day: second,
      contributions: [
        {
          who: ["gruppo-futuro-nazionale"],
          as: "Mozione",
          text: "Chiede la pulizia del torrente, la riparazione delle buche e altri interventi nel rione.",
          more: "Tra gli altri: igiene urbana, colonia felina, una perdita d’acqua di competenza Sorical, un immobile pericolante da mettere in sicurezza.",
        },
        {
          who: ["mario-murone"],
          as: "Risposta del sindaco",
          text: "Ha detto che Calabria Verde pulirà il torrente. Ha citato un piano da 20 milioni in 16 anni.",
          more: "Ha ricordato i rattoppi già fatti e l’accordo di luglio con Calabria Verde. I 20 milioni servirebbero per un vero piano di manutenzione, contro meno di 500 mila euro l’anno di oggi. LameziaInforma riporta 17 anni.",
        },
        {
          who: ["massimo-cristiano"],
          as: "Replica",
          text: "Ha chiesto di rifare subito il manto stradale: a suo dire bastano cinquemila euro.",
        },
        {
          who: ["lidia-vescio"],
          as: "Critica alla mozione",
          text: "L’ha giudicata strumentale: Futuro Nazionale ha guidato per un anno l’assessorato competente.",
        },
        {
          who: ["fabrizio-muraca"],
          as: "Proposta",
          text: "Ha chiesto di programmare gli interventi per ambiti.",
        },
        {
          who: ["carmelina-isa-muraca"],
          as: "Intervento",
          text: "Ha rivendicato di essere stata la prima a occuparsi del rione.",
        },
        {
          who: ["mario-murone"],
          as: "Conclusione del sindaco",
          text: "Ha detto che le richieste rientrano già nelle attività dell’Amministrazione.",
          more: "Secondo i proponenti si è impegnato in aula a mettere in sicurezza l’immobile pericolante.",
        },
        { who: ["giancarlo-nicotera", "antonio-lorena"], as: "Intervento" },
      ],
      outcomes: [{ label: "Mozione respinta", yes: 5, no: 13, abstained: 6 }],
      sources: [ripresa, domande, proponenti],
    },
    {
      points: [10],
      match: "Polizia Locale",
      title: "Organico della Polizia locale",
      day: second,
      contributions: [
        {
          who: ["bernadette-serratore"],
          as: "Mozione",
          text: "Ha chiesto una procedura di mobilità per gli agenti e un organico più forte.",
        },
        {
          who: ["mario-murone"],
          as: "Risposta del sindaco",
          text: "Ha richiamato il piano dei fabbisogni e le procedure per assumere.",
        },
        {
          who: ["lidia-vescio"],
          as: "A sostegno della mozione",
          text: "Ha insistito sui tempi della decisione sull’assunzione di quattro agenti.",
        },
        {
          who: ["mario-murone"],
          as: "Precisazione del sindaco",
          text: "Ha detto che si attende la decisione della Cosfel.",
          more: "La mobilità riguarda quattro posti a tempo indeterminato. Resta ferma finché non arrivano i pareri chiesti.",
        },
      ],
      more: "Con il piano di riequilibrio le assunzioni tornano al giudizio della Cosfel, e i tempi si allungano.",
      outcomes: [{ label: "Mozione respinta", yes: 11, no: 13 }],
      sources: [ripresa, domande, nta],
    },
    {
      points: [11],
      match: "Due Mari",
      title: "Lamezia nella Città-Territorio dei Due Mari",
      day: second,
      contributions: [
        {
          who: ["maria-lucia-raso"],
          as: "Interrogazione",
          text: "Ha chiesto di tutelare il ruolo strategico della città nel progetto regionale.",
        },
        {
          who: ["mario-murone"],
          as: "Risposta del sindaco",
          text: "Ha riferito di una riunione e di una chat a suo dire vuota. Per la città rivendica un ruolo primario.",
          more: "Ha ripercorso le tappe del progetto. Finora, ha detto, ci sono stati solo contatti sporadici. Lamezia non accetta un ruolo subalterno.",
        },
      ],
      sources: [ripresa, domande],
    },
    {
      points: [12],
      match: "Canadair",
      title: "La base dei Canadair",
      day: second,
      contributions: [
        {
          who: ["maria-lucia-raso"],
          as: "Interrogazione",
          text: "Ha chiesto conto del trasferimento della base da Lamezia a Crotone.",
        },
        {
          who: ["mario-murone"],
          as: "Risposta del sindaco",
          text: "Ha detto che il trasferimento non è definitivo. Gli hangar attuali lasceranno spazio alla nuova aerostazione.",
          more: "Ne ha parlato con l’ex amministratore della Sacal e poi con il nuovo consiglio di amministrazione. Solo ragioni di sicurezza antincendio potrebbero fermare lo spostamento. I lavori dell’aerostazione sarebbero partiti a breve, superato un ricorso sulla gara.",
        },
      ],
      sources: [ripresa, domande],
    },
    {
      points: [13],
      match: "passerella",
      title: "La passerella tra Marinella e Gizzeria Lido",
      day: second,
      contributions: [
        {
          who: ["annita-vitale", "maria-lucia-raso"],
          as: "Interrogazione",
          text: "Hanno chiesto a che punto sono la passerella, via Antonio Cappelli e la Statale 18.",
          more: "Vitale l’ha indicata come opera prioritaria per la sicurezza e ha chiesto una viabilità alternativa.",
        },
        {
          who: ["mario-murone"],
          as: "Risposta del sindaco",
          text: "Ha attribuito l’errore al Comune di Gizzeria: senza espropriare i terreni la passerella non era realizzabile.",
          more: "Ha detto di non essere stato invitato all’incontro di agosto a Gizzeria. Il progetto va rivisto, poi l’Anas chiederà le autorizzazioni. Non è certo che la passerella sia pronta per l’estate 2027.",
        },
      ],
      more: "L’opera spetta all’Anas e costa circa 300 mila euro.",
      sources: [ripresa, domande],
    },
    {
      points: [14],
      match: "Giovanni Paolo II",
      title: "Le carenze dell’ospedale",
      day: second,
      contributions: [
        {
          who: ["fabrizio-muraca"],
          as: "Interrogazione",
          text: "Ha segnalato sedute chirurgiche sospese, pochi infermieri e medici, posti letto saturi.",
        },
        {
          who: ["annalisa-spinelli"],
          as: "Risposta dell’assessora",
          text: "Ha ricordato i contatti del sindaco con il commissario e la fiducia nel nuovo direttore generale.",
          more: "Ha detto che il Comune può poco sul personale di un altro ente e che i concorsi per specialisti vanno deserti in tutta Italia. In ospedale dovrebbero arrivare solo i casi acuti: servono più cure sul territorio.",
        },
      ],
      sources: [ripresa, domande],
    },
    {
      points: [15, 18, 20],
      match: "Cimitero di",
      title: "I cimiteri di Sant’Eufemia, Sambiase e Nicastro",
      day: second,
      contributions: [
        {
          who: ["annita-vitale", "massimo-cristiano"],
          as: "Interrogazioni",
          text: "Hanno segnalato le condizioni dei tre cimiteri e chiesto interventi di manutenzione.",
        },
        {
          who: ["gennaro-gianturco"],
          as: "Risposta dell’assessore",
          text: "Ha ammesso problemi di manutenzione. I lavori andranno alla Multiservizi.",
          more: "Ha distinto i lavori della Multiservizi da quelli che spettano ai privati. Sono previsti nuovi loculi, dove possibile, e l’asfalto nei parcheggi prima delle ricorrenze di novembre.",
        },
      ],
      note: "Chiesti 170 mila euro per Sant’Eufemia e 920 mila per Nicastro. Su Sambiase le fonti divergono: 370 o 180 mila.",
      sources: [ripresa, domande],
    },
    {
      points: [16],
      match: "Tirocinanti",
      title: "I tirocinanti di inclusione sociale",
      day: second,
      contributions: [
        {
          who: ["massimo-cristiano"],
          as: "Interrogazione",
          text: "Ha chiesto altre assunzioni, dopo le 16 già fatte.",
          more: "I tirocinanti rimasti fuori sono 24. Ha contestato al Comune di non avere usato la nuova finestra per assumere, aperta ad altri Comuni.",
        },
        {
          who: ["mario-murone"],
          as: "Risposta del sindaco",
          text: "Ha detto che il Comune ha già fatto quanto possibile.",
          more: "Ha richiamato il piano triennale del personale, con i suoi vincoli economici e di legge.",
        },
      ],
      sources: [ripresa, domande],
    },
    {
      points: [17],
      match: "Nicholas Green",
      title: "L’area giochi della scuola Nicholas Green",
      day: second,
      contributions: [
        {
          who: ["maria-lucia-raso"],
          as: "Interrogazione",
          text: "Ha chiesto perché una segnalazione non ha avuto seguito.",
          more: "La segnalazione era di settembre 2025.",
        },
        {
          who: ["annalisa-spinelli"],
          as: "Risposta dell’assessora",
          text: "Ha spiegato a che punto sono le manutenzioni e che cosa è previsto.",
          more: "Ha citato la relazione del dirigente, che distingue manutenzione ordinaria e straordinaria. Per una riqualificazione completa servono fondi e un progetto.",
        },
      ],
      more: "Nel vicino parco Argada è in costruzione un playground, seguito da Sport e Salute.",
      sources: [ripresa, domande],
    },
    {
      points: [19],
      match: "Caronte",
      title: "Le condizioni di Caronte",
      day: second,
      contributions: [
        {
          who: ["massimo-cristiano"],
          as: "Interrogazione",
          text: "Ha segnalato il degrado della frazione, l’area camper, il progetto della piazza e il torrente Bagni da pulire.",
          more: "Ha detto che da luglio manca una manutenzione quotidiana e ha richiamato il piano della Multiservizi.",
        },
        {
          who: ["mario-murone"],
          as: "Risposta del sindaco",
          text: "Ha promesso interventi, altri con Calabria Verde, nonostante i conti del Comune. Alcune aree spettano alla Provincia.",
          more: "Ha spiegato che la zona è divisa tra demanio, Provincia e Comune. Per il torrente Bagni ci sono due progetti, tra Consorzio di bonifica e Calabria Verde.",
        },
      ],
      sources: [ripresa, domande],
    },
    {
      points: [21],
      match: "San Teodoro",
      title: "Il parco di San Teodoro-Piedichiusa",
      day: second,
      contributions: [
        {
          who: ["massimo-cristiano"],
          as: "Interrogazione",
          text: "Ha segnalato il degrado del nuovo parco, il torrente da pulire e le strade vicine.",
          more: "Ha ripreso la segnalazione fatta da un cittadino a inizio anno. A suo dire si pulisce troppo di rado.",
        },
        {
          who: ["mario-murone"],
          as: "Risposta del sindaco",
          text: "Ha detto che di pulizia e sfalcio si occupano la Multiservizi e la cooperativa Malgrado Tutto.",
          more: "Ha ricordato che nella zona è aperto un cantiere del programma Pinqua. La proposta di gestione del parco non ha avuto esito.",
        },
      ],
      sources: [ripresa, domande],
    },
  ],
};
