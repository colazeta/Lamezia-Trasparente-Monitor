import type { SessionInterventions } from "../sessionInterventions";

const lametino =
  "https://www.lametino.it/ultime/consiglio-comunale-di-lamezia-conferma-aliquote-irpef-imu-e-tari-approvate-anche-alcune-variazioni-di-bilancio.html";
const informa =
  "https://www.lameziainforma.it/politica/2026/12/28/il-consiglio-comunale-celebra-le-epifanie-delle-conferme-2026-sul-bilancio-2027-che-verra/71127/";

const day = "2026-12-28";

export const december2026: SessionInterventions = {
  session: "albo-2026-297027-consiglio-comunale-2026-12-28",
  reviewedAt: "2026-12-30",
  roles: {
    "alessandro-saullo": "Consigliere, Fratelli d’Italia",
    "annita-vitale": "Consigliera, Azione",
    "antonio-lorena": "Consigliere, Fratelli d’Italia",
    "doris-lo-moro": "Consigliera, gruppo misto",
    "gennarino-masi": "Consigliere, Pd",
    "giancarlo-nicotera": "Consigliere, Udc",
    "lidia-vescio": "Consigliera, Pd",
    "maria-lucia-raso": "Consigliera, gruppo Bevilacqua",
    "maria-nardo": "Assessora al Bilancio",
    "mario-murone": "Sindaco",
    "massimo-cristiano": "Consigliere, Futuro Nazionale",
    "rachele-gatto": "Assessora all’Urbanistica",
    "salvatore-gennaro-vescio": "Consigliere",
  },
  topics: [
    {
      points: [2],
      match: "Consulta comunale giovanile",
      title: "Consulta comunale giovanile",
      day,
      contributions: [],
      outcomes: [{ label: "Preso atto delle designazioni" }],
      sources: [lametino],
    },
    {
      points: [3],
      match: "IRPEF",
      title: "Addizionale Irpef per il 2027",
      day,
      contributions: [
        {
          who: ["gennarino-masi"],
          as: "Critica",
          text: "Ha contestato la conferma dell’aliquota massima e ha chiesto di ritirare la proposta per correggerla.",
          more: "L’aliquota è dello 0,80 per cento. Ha parlato di imprecisioni e di istruttoria trascurata. Voleva che l’atto attestasse la conformità al piano di riequilibrio.",
        },
        {
          who: ["dirigente"],
          as: "Chiarimento",
          text: "Ha ammesso qualche refuso e ha spiegato che i gettiti indicati sono previsioni.",
        },
        {
          who: ["massimo-cristiano", "doris-lo-moro", "giancarlo-nicotera"],
          as: "Critica",
          text: "Hanno contestato la scelta di andare subito al voto. Nicotera ha chiesto quali fossero i refusi.",
        },
        {
          who: ["alessandro-saullo"],
          as: "Richiesta",
          text: "Ha chiesto di sospendere la seduta per qualche minuto.",
        },
        {
          who: ["maria-nardo"],
          as: "Risposta dell’assessora",
          text: "Ha confermato che le aliquote restano quelle del 2026 e si è scusata per i refusi.",
          more: "I refusi, ha detto, vengono dall’avere ripreso la delibera dell’anno prima, con il richiamo al piano di riequilibrio.",
        },
      ],
      more: "Secondo LameziaInforma gli errori riguardavano date già riportate in passato. I dati economici erano corretti.",
      outcomes: [{ label: "Proposta approvata", yes: 14, no: 7, abstained: 1 }],
      sources: [lametino, informa],
    },
    {
      points: [4],
      match: "IMU",
      title: "Aliquote Imu per il 2027",
      day,
      contributions: [
        {
          who: ["gennarino-masi"],
          as: "Critica",
          text: "Ha giudicato l’atto contraddittorio e poco rigoroso rispetto alle norme.",
          more: "Sugli atti tributari, ha detto, non sono ammesse leggerezze.",
        },
        { who: ["annita-vitale"], as: "Domanda", text: "Ha chiesto chiarimenti giuridici." },
        {
          who: ["maria-nardo"],
          as: "Risposta dell’assessora",
          text: "Ha dato i chiarimenti e ha ribadito la proposta.",
        },
        {
          who: ["doris-lo-moro"],
          as: "Critica",
          text: "Ha rimproverato all’assessora poca attenzione ai refusi e agli errori segnalati.",
        },
        {
          who: ["massimo-cristiano"],
          as: "Critica",
          text: "Ha giudicato superficiale l’atteggiamento dell’assessora.",
        },
      ],
      outcomes: [{ label: "Proposta approvata", yes: 14, no: 8 }],
      sources: [lametino, informa],
    },
    {
      points: [5],
      match: "TARI",
      title: "Tari 2027, tariffe provvisorie",
      day,
      contributions: [
        {
          who: ["gennarino-masi"],
          as: "Critica",
          text: "Ha giudicato il testo confuso: mancano riferimenti chiari sull’anticipo del 50 per cento al 30 aprile 2027.",
          more: "A suo dire un testo scritto così espone il Comune a contenziosi.",
        },
        {
          who: ["maria-lucia-raso"],
          as: "Critica",
          text: "Ha giudicato poco chiara la proposta e ha chiesto come migliorerà la raccolta in tutta la città.",
        },
        {
          who: ["massimo-cristiano"],
          as: "Critica",
          text: "Ha detto che il servizio è peggiorato nonostante gli aumenti delle tariffe.",
        },
        {
          who: ["maria-nardo"],
          as: "Risposta dell’assessora",
          text: "Ha richiamato le delibere precedenti, riprese nella proposta.",
        },
      ],
      more: "Entro il 30 aprile 2027 si pagherà metà di quanto versato nel 2026. Il resto arriverà a conguaglio, come prevede il regolamento aggiornato nei mesi scorsi.",
      outcomes: [{ label: "Proposta approvata", yes: 14, no: 8 }],
      sources: [lametino, informa],
    },
    {
      points: [6, 7, 8],
      match: "ratifica",
      title: "Tre variazioni di bilancio e la spesa per Capodanno",
      day,
      contributions: [
        {
          who: ["doris-lo-moro", "maria-nardo"],
          as: "Confronto",
          text: "Hanno discusso di una voce della prima variazione e del relativo atto.",
        },
        {
          who: ["gennarino-masi"],
          as: "Domanda",
          text: "Ha chiesto tempi, programma, attività e affidamenti del progetto Costabile Futuro.",
        },
        {
          who: ["gennarino-masi", "lidia-vescio", "massimo-cristiano"],
          as: "Critica",
          text: "Hanno contestato il prelievo dal fondo di riserva per gli spettacoli di Capodanno.",
        },
        {
          who: ["giancarlo-nicotera"],
          as: "Critica",
          text: "Ha detto che usare il fondo di riserva per i concerti trascura le emergenze e le altre iniziative.",
          more: "Ha ricordato che c’erano già fondi regionali e che il Comune segue un piano di rientro. Le altre iniziative, ha detto, sono del tutto assenti.",
        },
        {
          who: ["antonio-lorena"],
          as: "A sostegno",
          text: "Ha difeso le scelte dell’Amministrazione.",
        },
      ],
      more: "Le variazioni riguardano fondi vincolati per opere pubbliche, viabilità, servizi sociali e manifestazioni di fine anno. La quota del Comune per gli eventi era prevista dagli accordi con la Regione.",
      outcomes: [
        { label: "Punto 6 approvato", yes: 14, no: 7, abstained: 1 },
        { label: "Punto 7 approvato", yes: 14, no: 6, abstained: 2 },
        { label: "Punto 8 approvato", yes: 14, no: 5, abstained: 3 },
      ],
      result: "Variazioni approvate",
      sources: [lametino, informa],
    },
    {
      points: [9],
      match: "partecipazioni",
      title: "Le società partecipate",
      day,
      contributions: [
        {
          who: ["doris-lo-moro"],
          as: "Critica",
          text: "Ha criticato le scelte su Multiservizi e LameziaEuropa: servono più attenzione e una vera politica di rilancio.",
          more: "A suo dire conta la politica di rilancio, non il nome di chi le presiede.",
        },
      ],
      note: "Il Comune conferma le quote in Lamezia Multiservizi, LameziaEuropa e Sacal.",
      outcomes: [{ label: "Proposta approvata", yes: 14, no: 1, abstained: 8 }],
      sources: [lametino, informa],
    },
    {
      points: [10],
      match: "sanzioni pecuniarie",
      title: "Sanzioni edilizie e paesaggistiche",
      day,
      contributions: [],
      note: "Il testo era stato discusso in quinta commissione tra novembre e dicembre.",
      outcomes: [{ label: "Regolamento approvato", yes: 13, no: 2, abstained: 2 }],
      sources: [informa],
    },
    {
      points: [11],
      match: "lavori pubblici",
      title: "Programma dei lavori pubblici 2026–2028",
      day,
      contributions: [],
      note: "Entrano le opere esterne degli asili nido di via della Vittoria e nuovi fondi regionali per la viabilità.",
      outcomes: [{ label: "Variazione approvata" }],
      sources: [informa, lametino],
    },
    {
      points: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
      match: "debito fuori bilancio",
      title: "Quindici debiti fuori bilancio",
      day,
      contributions: [],
      outcomes: [{ label: "Debiti riconosciuti" }],
      sources: [lametino, informa],
    },
    {
      points: [27],
      match: "trasporto scolastico",
      title: "Trasporto scolastico alla Multiservizi",
      day,
      contributions: [{ who: ["mario-murone", "massimo-cristiano"], as: "Intervento" }],
      note: "Il servizio va fino all’anno scolastico 2030/2031. In aula si è parlato anche di pensiline e fermate.",
      outcomes: [{ label: "Affidamento approvato", yes: 13, abstained: 6 }],
      sources: [informa, lametino],
    },
    {
      points: [28],
      match: "Regolamento edilizio urbanistico",
      title: "Aggiornamento del Regolamento edilizio urbanistico",
      day,
      contributions: [
        {
          who: ["rachele-gatto"],
          as: "Risposta dell’assessora",
          text: "Ha detto che l’aggiornamento è già in corso, insieme agli ordini professionali.",
          more: "Ha citato anche il piano del sindaco, già deliberato in Giunta.",
        },
        { who: ["salvatore-gennaro-vescio"], as: "Intervento" },
      ],
      outcomes: [{ label: "Ordine del giorno approvato" }],
      sources: [lametino, informa],
    },
  ],
};
