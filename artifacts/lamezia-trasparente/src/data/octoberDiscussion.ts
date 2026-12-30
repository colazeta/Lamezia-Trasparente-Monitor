// Parafrasi redazionali. Ogni attribuzione deve risultare dalla fonte collegata.
// Una posizione sostenuta in aula non certifica il voto individuale.
type Position = [names: string[], role: string, view: string];
type Discussion = {
  subject: string;
  question: string;
  positions: Position[];
  conclusion: string;
  source: [string, string];
};

const first: Discussion["source"] = [
  "LameziaInforma",
  "https://www.lameziainforma.it/politica/2026/10/09/confermato-daffina-come-presidente-del-collegio-dei-revisori-dei-conti-consiglio-comunale-senza-altri-esiti/69647/",
];
const second: Discussion["source"] = [
  "il Lametino",
  "https://www.lametino.it/ultime/lamezia-dal-consiglio-comunale-via-libera-a-quattro-debiti-di-bilancio.html",
];
const mayor = ["Mario Murone"];
const raso = ["Maria Lucia Raso"];
const cristiano = ["Massimo Cristiano"];
const spinelli = ["Annalisa Spinelli"];
const debts: Discussion = {
  subject: "debito fuori bilancio",
  question:
    "Che cosa doveva verificare il Consiglio prima di riconoscere i quattro debiti?",
  positions: [
    [
      [],
      "Dibattito comune ai punti 4–7",
      "La discussione ha riguardato la procedura e le informazioni disponibili sulle sentenze da cui derivavano i debiti.",
    ],
    [
      [],
      "Sospensione del 9 ottobre",
      "Durante la votazione è mancato il numero legale. I quattro punti sono tornati in aula il 12 ottobre.",
    ],
  ],
  conclusion:
    "Nella seconda convocazione il Consiglio ha riconosciuto i quattro debiti.",
  source: first,
};
function cemetery(subject: string, amount: string): Discussion {
  return {
    subject,
    question: "Quali risorse servono per la manutenzione del cimitero?",
    positions: [
      [
        ["Mimmo Gianturco"],
        "Risposta dell’assessore",
        "Ha riconosciuto i problemi di manutenzione e indicato una richiesta di " +
          amount +
          " euro.",
      ],
    ],
    conclusion:
      "La risposta riguarda fondi richiesti. Il resoconto non ne conferma lo stanziamento.",
    source: second,
  };
}

const discussions: Record<number, Discussion> = {
  2: {
    subject: "Collegio dei Revisori",
    question: "Come scegliere il presidente del Collegio dei revisori?",
    positions: [
      [
        [],
        "Procedura",
        "La Prefettura aveva già estratto due componenti. Al Consiglio spettava scegliere il presidente fra quattordici candidati.",
      ],
      [
        ["Doris Lo Moro"],
        "Obiezione sul metodo",
        "Ha contestato la procedura e dichiarato che non avrebbe partecipato alla votazione.",
      ],
    ],
    conclusion: "Il Consiglio ha confermato Antonino Daffinà alla presidenza.",
    source: first,
  },
  3: {
    subject: "Controlli Interni",
    question:
      "Quali strumenti deve avere il Consiglio per controllare l’attività degli uffici?",
    positions: [
      [
        ["Futuro Nazionale"],
        "Proposta di modifica",
        "Il gruppo ha presentato nove emendamenti per rafforzare il ruolo dei consiglieri nell’accesso agli atti e nelle verifiche.",
      ],
      [
        [],
        "Il confine tra controllo e gestione",
        "Il confronto ha riguardato quali verifiche spettano ai consiglieri e quali decisioni restano di competenza degli uffici.",
      ],
      [
        ["Giancarlo Nicotera", "Maria Lucia Raso"],
        "Richiesta di rinvio",
        "Hanno chiesto di rimandare la discussione sul regolamento.",
      ],
    ],
    conclusion:
      "Il Consiglio ha respinto il rinvio e approvato il regolamento. La richiesta di rinvio non indica il voto finale.",
    source: first,
  },
  4: debts,
  5: debts,
  6: debts,
  7: debts,
  8: {
    subject: "comunità scolastica",
    question:
      "Come proteggere le scuole dal caldo e chi decide quando iniziano le lezioni?",
    positions: [
      [
        raso,
        "Mozione",
        "Ha proposto di valutare il posticipo delle lezioni e di adeguare gli edifici scolastici.",
      ],
      [
        spinelli,
        "Risposta dell’assessora",
        "Ha richiamato i limiti delle competenze comunali, impegnandosi sulle criticità che il Comune può affrontare.",
      ],
      [raso, "Replica", "Ha chiesto di cercare risorse per gli interventi."],
    ],
    conclusion: "La mozione è stata respinta.",
    source: second,
  },
  9: {
    subject: "Timpone",
    question:
      "Riparare subito le strade del Timpone o procedere con il piano di manutenzione?",
    positions: [
      [
        ["Futuro Nazionale"],
        "Mozione",
        "Il gruppo ha chiesto la pulizia del torrente Canne e la riparazione delle buche nel quartiere.",
      ],
      [
        mayor,
        "Risposta del sindaco",
        "Ha richiamato la convenzione con Calabria Verde per il torrente e gli interventi già programmati.",
      ],
      [
        cristiano,
        "Replica",
        "Ha insistito sull’urgenza di riparare il manto stradale, stimando il costo in cinquemila euro.",
      ],
      [
        ["Lidia Vescio"],
        "Obiezione",
        "Ha contestato l’iniziativa del gruppo, ricordandone la precedente responsabilità nell’assessorato competente.",
      ],
      [
        ["Fabrizio Muraca"],
        "Criterio di intervento",
        "Ha proposto di programmare le manutenzioni per aree.",
      ],
    ],
    conclusion:
      "La mozione è stata respinta. Il sindaco ha detto che le misure rientravano già nei programmi comunali.",
    source: second,
  },
  10: {
    subject: "Polizia Locale",
    question: "Quando si potrà rafforzare l’organico della Polizia locale?",
    positions: [
      [
        ["Bernadette Serratore"],
        "Mozione",
        "Ha chiesto di intervenire sulla mobilità degli agenti e sul rafforzamento dell’organico.",
      ],
      [
        ["Lidia Vescio"],
        "Sostegno alla proposta",
        "Ha chiesto tempi certi per la decisione sull’assunzione di quattro agenti.",
      ],
      [
        mayor,
        "Risposta del sindaco",
        "Ha richiamato il piano del personale e spiegato che si attendeva ancora una decisione sulla procedura.",
      ],
    ],
    conclusion: "La mozione è stata respinta.",
    source: second,
  },
  11: {
    subject: "Due Mari",
    question: "Che ruolo avrà Lamezia nella Città-Territorio dei Due Mari?",
    positions: [
      [
        raso,
        "Interrogazione",
        "Ha chiesto come tutelare il ruolo strategico della città nel progetto regionale.",
      ],
      [
        mayor,
        "Risposta del sindaco",
        "Ha riferito di aver partecipato a una riunione e rivendicato un ruolo di primo piano per Lamezia.",
      ],
    ],
    conclusion:
      "Il sindaco ha espresso dubbi sull’efficacia del confronto avviato.",
    source: second,
  },
  12: {
    subject: "Canadair",
    question:
      "Il trasferimento della base dei Canadair a Crotone era già deciso?",
    positions: [
      [
        raso,
        "Interrogazione",
        "Ha chiesto chiarimenti sul futuro della base di Lamezia.",
      ],
      [
        mayor,
        "Risposta del sindaco",
        "Ha riferito dei contatti con la società aeroportuale e della necessità di liberare gli hangar per la nuova aerostazione.",
      ],
    ],
    conclusion:
      "Alla data della seduta il sindaco ha indicato che il trasferimento non era definitivo.",
    source: second,
  },
  13: {
    subject: "passerella",
    question:
      "Che cosa impedisce di realizzare la passerella tra Marinella e Gizzeria Lido?",
    positions: [
      [
        ["Annita Vitale", "Maria Lucia Raso"],
        "Interrogazione",
        "Hanno chiesto aggiornamenti sulla passerella, sul ripristino di via Cappelli e sulla sicurezza della statale 18.",
      ],
      [
        mayor,
        "Risposta del sindaco",
        "Ha indicato gli espropri necessari come ostacolo alla realizzazione della passerella.",
      ],
    ],
    conclusion:
      "Secondo il sindaco il progetto non era realizzabile nelle condizioni previste.",
    source: second,
  },
  14: {
    subject: "Giovanni Paolo II",
    question:
      "Come affrontare le carenze di personale e le difficoltà dei reparti ospedalieri?",
    positions: [
      [
        ["Fabrizio Muraca"],
        "Interrogazione",
        "Ha segnalato le sospensioni delle attività chirurgiche, le carenze di personale e la pressione sui posti letto.",
      ],
      [
        spinelli,
        "Risposta dell’assessora",
        "Ha ricordato i contatti del sindaco con il commissario e il ruolo della Conferenza dei sindaci.",
      ],
    ],
    conclusion:
      "L’assessora ha confermato l’impegno del Comune nei limiti delle sue competenze.",
    source: second,
  },
  15: cemetery("Sant'Eufemia", "170 mila"),
  16: {
    subject: "Tirocinanti",
    question: "Il Comune può assumere altri tirocinanti di inclusione sociale?",
    positions: [
      [
        cristiano,
        "Interrogazione",
        "Ha chiesto se fossero possibili ulteriori assunzioni dopo le prime sedici.",
      ],
      [
        mayor,
        "Risposta del sindaco",
        "Ha sostenuto che il Comune aveva già utilizzato le possibilità a disposizione.",
      ],
    ],
    conclusion: "La risposta non annuncia nuove assunzioni.",
    source: second,
  },
  17: {
    subject: "Nicholas Green",
    question: "Quali interventi sono previsti nell’area giochi della scuola?",
    positions: [
      [
        raso,
        "Interrogazione",
        "Ha chiesto perché alla segnalazione non fosse seguito un intervento.",
      ],
      [
        spinelli,
        "Risposta dell’assessora",
        "Ha illustrato lo stato delle manutenzioni e le attività previste.",
      ],
    ],
    conclusion: "Il resoconto non indica una data di completamento.",
    source: second,
  },
  18: cemetery("Sambiase", "370 mila"),
  19: {
    subject: "Caronte",
    question: "Quali lavori sono previsti a Caronte?",
    positions: [
      [
        cristiano,
        "Interrogazione",
        "Ha chiesto chiarimenti sull’area camper, sulla piazza e sulla pulizia del torrente Bagni.",
      ],
      [
        mayor,
        "Risposta del sindaco",
        "Ha richiamato i vincoli finanziari e la presenza di aree di competenza provinciale.",
      ],
    ],
    conclusion: "Il sindaco ha annunciato altri interventi con Calabria Verde.",
    source: second,
  },
  20: cemetery("Nicastro", "920 mila"),
  21: {
    subject: "San Teodoro",
    question:
      "Chi cura il parco e le aree circostanti a San Teodoro-Piedichiusa?",
    positions: [
      [
        cristiano,
        "Interrogazione",
        "Ha segnalato problemi di manutenzione nel parco, lungo il torrente e nelle strade vicine.",
      ],
      [
        mayor,
        "Risposta del sindaco",
        "Ha indicato la Multiservizi e la cooperativa Malgrado Tutto per la pulizia e lo sfalcio.",
      ],
    ],
    conclusion:
      "La risposta individua chi interviene, senza indicare un calendario dei lavori.",
    source: second,
  },
};

export function discussionFor(point: number, title: string) {
  const discussion = discussions[point];
  return discussion && title.includes(discussion.subject)
    ? discussion
    : undefined;
}
