import { confrontoDUP, scadenze } from "./confronto";
import { fonti, pdf, type Rimando } from "./fonti";

export const sezioni = {
  AML: "Antiriciclaggio",
  MS: "Misure specifiche",
  MG: "Misure generali",
} as const;
export type Sezione = keyof typeof sezioni;
export type Voce = {
  id: string;
  sezione: Sezione;
  titolo: string;
  stato:
    | "Descritto"
    | "Programmato"
    | "Da verificare"
    | "Obiettivo"
    | "Misura generale";
  lettura: string;
  verifica: string;
  rimandi: Rimando[];
  presidi: string[];
  chi?: string;
  tempi?: string;
  indicatore?: string;
  storico?: string;
};

const misura = (n: number): Rimando => ({
  documento: "a9",
  punto: "misura n. " + n,
});
const funzione = pdf("a2", 10);
const corsi = pdf("a8", 14);

// D1–D7 sono quesiti di lettura. Non si aggiungono alle misure del Comune.
export const dimensioni: Voce[] = [
  {
    sezione: "AML",
    id: "D1",
    titolo: "Nomina del gestore UIF",
    stato: "Da verificare",
    lettura:
      "L’allegato 2 descrive il ruolo di raccordo con l’Unità di informazione finanziaria per l’Italia (UIF). L’allegato 10 elenca fra le pubblicazioni aggiuntive la nomina del gestore, con aggiornamento annuale in caso di variazioni.",
    storico:
      "Il PIAO 2023–2025 cita il decreto sindacale n. 15 del 2 maggio 2022. I due piani successivi associano la funzione alla dirigenza del settore economico-finanziario. Questi riferimenti storici non accertano chi ricopra oggi il ruolo.",
    verifica:
      "Quale atto di designazione è vigente dopo le riorganizzazioni? Servono gli estremi dell’atto e le regole di sostituzione, senza dati personali.",
    rimandi: [
      funzione,
      pdf("a10", 87),
      pdf("p23", 49),
      pdf("p24", 46),
      pdf("p25", 45),
    ],
    presidi: ["AML-01"],
  },
  {
    sezione: "AML",
    id: "D2",
    titolo: "Attivazione di Infostat-UIF",
    stato: "Da verificare",
    lettura:
      "Il piano prevede l’invio telematico alla UIF. Nel materiale esaminato manca un’attestazione specifica di abilitazione del Comune al portale Infostat-UIF.",
    verifica:
      "È disponibile una conferma istituzionale dell’attivazione del canale? Sono esclusi credenziali, profili di accesso e informazioni sugli invii.",
    rimandi: [funzione],
    presidi: ["AML-03"],
  },
  {
    sezione: "AML",
    id: "D3",
    titolo: "Ufficio di supporto al gestore",
    stato: "Da verificare",
    lettura:
      "Il piano assegna compiti di raccordo con il responsabile anticorruzione. Il coordinamento tra i due ambiti non basta a identificare un’unità incaricata di assistere il gestore UIF.",
    verifica:
      "Un atto organizzativo assegna a un ufficio compiti di supporto al gestore e disciplina la continuità del servizio?",
    rimandi: [pdf("a2", 6), pdf("a2", 10, 11), misura(4)],
    presidi: ["AML-01"],
  },
  {
    sezione: "AML",
    id: "D4",
    titolo: "Valutazione delle anomalie",
    stato: "Descritto",
    lettura:
      "Gli uffici trasmettono le anomalie al responsabile. Questi valuta documenti e dati, comunica alla UIF quando ricorrono i presupposti oppure motiva per iscritto l’archiviazione. L’allegato richiede riservatezza.",
    chi: "Uffici e responsabile antiriciclaggio",
    verifica:
      "Esistono istruzioni interne adottate, con data e ambito di applicazione? L’elenco dei compiti non prova l’adozione del manuale o la gestione di casi.",
    rimandi: [pdf("a2", 10, 11)],
    presidi: ["AML-02", "AML-03"],
  },
  {
    sezione: "AML",
    id: "D5",
    titolo: "Procedimenti interessati",
    stato: "Descritto",
    lettura:
      "L’allegato indica cinque aree da monitorare. Comprendono appalti e concessioni, urbanistica ed edilizia, licenze e autorizzazioni, contributi e sussidi, tributi locali e sanatorie.",
    chi: "Responsabile antiriciclaggio",
    verifica:
      "Quali procedimenti e uffici del Comune rientrano nella mappa operativa? Gli esempi di settori vulnerabili non misurano la copertura dei controlli.",
    rimandi: [funzione],
    presidi: ["AML-02", "APP-08", "BEN-01"],
  },
  {
    sezione: "AML",
    id: "D6",
    titolo: "Banche dati e software",
    stato: "Da verificare",
    lettura:
      "Si richiamano dati disponibili e indicatori di anomalia. La piattaforma per il monitoraggio anticorruzione e l’esempio antifrode dell’Agenzia delle entrate non documentano un software antiriciclaggio in uso al Comune.",
    verifica:
      "Esiste una descrizione pubblicabile delle categorie di strumenti a disposizione degli uffici per queste verifiche?",
    rimandi: [funzione, pdf("piano", 66), pdf("a12", 99)],
    presidi: ["AML-02"],
  },
  {
    sezione: "AML",
    id: "D7",
    titolo: "Formazione del personale",
    stato: "Programmato",
    lettura:
      "Il responsabile organizza formazione periodica, mirata agli uffici più esposti. Al 1° gennaio 2026 il Comune indica la misura formativa come in corso. Comprende più materie. Il piano formativo non consente di isolare i corsi specifici svolti.",
    chi: "Responsabile antiriciclaggio e RPCT, con compiti distinti",
    tempi: "Durante l’anno",
    indicatore:
      "Il 100% riguarda i corsi obbligatori programmati e realizzati. Non indica la quota di personale formato in antiriciclaggio.",
    verifica:
      "Quali moduli specifici sono stati tenuti e quali settori hanno raggiunto? Servono programmi e dati aggregati di partecipazione.",
    rimandi: [pdf("a2", 11), corsi, pdf("a22", 19)],
    presidi: ["AML-02"],
  },
];

type Misura = Pick<
  Voce,
  "titolo" | "lettura" | "verifica" | "presidi" | "storico"
> &
  Required<Pick<Voce, "chi" | "tempi" | "indicatore">> & {
    numero: number;
    rimandi?: Rimando[];
  };

const audit = {
  tempi: "Verifiche semestrali nel 2026–2028",
  indicatore:
    "Due verbali di audit per settore o unità organizzativa autonoma. La tabella non specifica il periodo di conteggio del target.",
};
const dirigenti = "Dirigenti e responsabili degli uffici";
const elenco: Misura[] = [
  {
    numero: 1,
    titolo: "Motivazione rafforzata",
    chi: "Segretario, RPCT e sostituto",
    tempi:
      "Contratti entro il 31 dicembre 2026. Altri ambiti entro il 31 dicembre 2028",
    lettura:
      "Predisporre motivazioni analitiche per affidamenti diretti, proroghe, incarichi fiduciari, revoche e annullamenti in autotutela. Fra i rischi censiti per gli appalti figurano il frazionamento artificioso e gli affidamenti ricorrenti allo stesso operatore. Il RPCT subordina l’integrazione dei rischi economico-finanziari negli appalti alla revisione dei processi (tema 2).",
    indicatore:
      "Inserimento della motivazione rafforzata nel 100% dei casi interessati.",
    verifica:
      "Quali modelli sono stati predisposti? Per affidamenti ravvicinati occorre leggere fabbisogno, stima e ragioni della scelta negli atti. La vicinanza temporale da sola non dimostra un frazionamento.",
    rimandi: [pdf("a2", 4), pdf("a4", 3), pdf("a2a", 2, 3)],
    presidi: ["APP-05", "APP-08", "APP-19"],
  },
  {
    numero: 2,
    titolo: "Doppia firma negli atti critici",
    chi: dirigenti,
    tempi:
      "Mappatura entro il 31 dicembre 2026. Regole operative entro il 31 dicembre 2027",
    lettura:
      "Individuare i procedimenti critici, prevedere la firma congiunta e rendere tracciabile il controllo incrociato.",
    storico:
      "Il Comune riferisce di aver già usato la doppia sottoscrizione nel 2023–2025. Resta da definire il perimetro della nuova misura.",
    indicatore: "Doppia firma nel 100% dei casi interessati.",
    verifica:
      "La mappa elenca i procedimenti critici? Le regole di firma costituiscono una seconda fase, prevista per il 2027.",
    rimandi: [pdf("a2", 4), pdf("piano", 62)],
    presidi: ["CTL-02"],
  },
  {
    numero: 3,
    titolo: "Mappa unica dei processi",
    chi: "Gruppo di lavoro PIAO e anticorruzione",
    tempi:
      "Modello elaborato, applicato e validato entro il 31 dicembre 2026. Mappatura completa entro il 31 dicembre 2027",
    lettura:
      "Definire e validare una scheda comune per attività, responsabile e punti di controllo. La sperimentazione riguarda l’ufficio RPCT. Per gli altri uffici il piano rinvia alla mappatura precedente.",
    indicatore: "Adozione di uno standard unico.",
    verifica:
      "Quale versione è stata validata e quali uffici hanno già applicato lo schema?",
    rimandi: [
      pdf("piano", 52, 54),
      { documento: "a5", punto: "Mappatura Processi-Attività" },
    ],
    presidi: ["GOV-02"],
  },
  {
    numero: 4,
    titolo: "Coordinamento dei servizi",
    chi: "Gruppo PIAO, dirigenti e referenti anticorruzione",
    tempi: "2026–2027",
    lettura:
      "Condividere agenda e calendario di lavoro fra servizi specialistici e responsabile anticorruzione.",
    indicatore:
      "Strumenti condivisi al 100%. La base di calcolo è da precisare.",
    verifica: "Come si verifica quali servizi partecipano al coordinamento?",
    presidi: ["GOV-02"],
  },
  {
    numero: 5,
    titolo: "Sviluppo professionale",
    chi: dirigenti,
    tempi: "2026–2027",
    lettura:
      "Censire opportunità di crescita professionale interne ed esterne agli uffici.",
    indicatore: "Due eventi formativi o di sviluppo professionale.",
    verifica:
      "Quali attività sono documentate? Questo obiettivo generale non misura la formazione antiriciclaggio.",
    presidi: [],
  },
  {
    numero: 6,
    titolo: "Uso degli account istituzionali",
    chi: dirigenti,
    ...audit,
    lettura: "Verificare che gli account siano usati per finalità di lavoro.",
    verifica:
      "È disponibile una sintesi dei controlli svolti, priva di dati degli utenti?",
    presidi: ["DAT-02"],
  },
  {
    numero: 7,
    titolo: "Segreto d’ufficio e dati personali",
    chi: dirigenti,
    ...audit,
    lettura:
      "Vigilare sulla riservatezza e sul trattamento dei dati personali negli uffici.",
    verifica:
      "Quali processi sono stati verificati e quali correttivi organizzativi sono seguiti?",
    presidi: ["DAT-02"],
  },
  {
    numero: 8,
    titolo: "Verbali della Polizia locale",
    chi: "Responsabile e personale della Polizia locale",
    ...audit,
    lettura:
      "Registrare i verbali con dispositivi digitali collegati al sistema centrale, fin dal primo accertamento.",
    verifica:
      "I rapporti di verifica distinguono le registrazioni immediate da quelle differite?",
    presidi: ["POL-01"],
  },
  {
    numero: 9,
    titolo: "Tracciabilità delle visite sociali",
    chi: "Assistenti sociali",
    ...audit,
    lettura:
      "Redigere una relazione entro 48 ore dal colloquio protetto o dalla visita domiciliare. Nei casi complessi o ad alto rischio di conflitto il piano prevede due operatori.",
    verifica:
      "I controlli verificano tempi e presenza del secondo operatore quando prevista? Sono pertinenti solo esiti aggregati.",
    presidi: [],
  },
  {
    numero: 10,
    titolo: "Controllo del rischio di riciclaggio",
    chi: "Responsabile antiriciclaggio",
    tempi: "2026–2027",
    lettura:
      "La misura prevede atti organizzativi e «almeno un controllo entro l’anno». Restano da precisare oggetto e criteri di selezione. L’obiettivo 3 della Segreteria generale valuta il monitoraggio complessivo con un sì o un no. Non documenta il singolo controllo.",
    indicatore:
      "Obiettivo del 100%. Il denominatore non è esplicitato. Un controllo organizzativo non equivale a una comunicazione alla UIF.",
    verifica:
      "Il piano annuale di monitoraggio include la misura 10? Cercare l’atto organizzativo, il criterio di selezione e un esito aggregato del controllo, senza informazioni su singole operazioni.",
    rimandi: [pdf("a2", 10, 11), pdf("piano", 66, 68), pdf("a1", 6, 7)],
    presidi: ["AML-01", "AML-02"],
  },
  {
    numero: 11,
    titolo: "Separazione tra istruttoria e approvazione",
    chi: "Responsabile della transizione digitale",
    tempi: "2026–2027",
    lettura:
      "Configurare i gestionali per impedire che la stessa persona avvii l’istruttoria e approvi l’atto finale.",
    indicatore: "Relazione di attuazione, obiettivo del 100%.",
    verifica:
      "Per quali applicativi la relazione attesta la separazione delle funzioni?",
    rimandi: [pdf("a8", 19)],
    presidi: ["CTL-02", "DAT-02"],
  },
  {
    numero: 12,
    titolo: "Procedure negoziate senza bando",
    chi: "Dirigenti, responsabili e personale che segue i contratti",
    tempi: "Entro il 31 dicembre 2026",
    lettura:
      "Nelle procedure richiamate dalla voce D.9.1 motivare in dettaglio il ricorso alla negoziata, incluse le ragioni di urgenza o l’assenza di concorrenza per motivi tecnici.",
    indicatore: "Motivazione nel 100% degli atti interessati.",
    verifica:
      "Quali elementi della determina documentano le circostanze concrete e l’impossibilità di usare le procedure ordinarie?",
    rimandi: [pdf("a2", 14), pdf("a4", 5, 6)],
    presidi: ["APP-08"],
  },
];
export const specifiche: Voce[] = elenco.map(
  ({ numero, rimandi = [], ...dati }) => ({
    ...dati,
    sezione: "MS",
    stato: "Obiettivo",
    id: "MS" + numero,
    rimandi: [misura(numero), ...rimandi],
  }),
);

// Indice editoriale delle famiglie dell’allegato 8. Un indicatore scelto per famiglia.
const coordinamento =
  "RPCT, dirigenti e responsabili di elevata qualificazione";
const personale = "Dirigente delle risorse umane";
const annuale = "Durante tutto l’anno";
function generale(
  numero: number,
  pagina: number,
  fine: number,
  titolo: string,
  chi: string,
  tempi: string,
  lettura: string,
  indicatore: string,
  verifica: string,
  presidi: string[],
  extra: Rimando[] = [],
): Voce {
  return {
    id: "MG" + numero,
    sezione: "MG",
    stato: "Misura generale",
    titolo,
    chi,
    tempi,
    lettura,
    indicatore,
    verifica,
    presidi,
    rimandi: [pdf("a8", pagina, fine === pagina ? undefined : fine), ...extra],
  };
}
export const generali: Voce[] = [
  generale(
    1,
    1,
    2,
    "Consultazione e approvazione del piano",
    "RPCT e gruppo di lavoro",
    "Prima dell’aggiornamento e dopo l’approvazione",
    "Consultare il pubblico, aggiornare e pubblicare il piano con gli allegati. La delibera n. 241 recepisce le valutazioni del RPCT sulle osservazioni pervenute.",
    "Consultazione e pubblicazione previste al 100%.",
    "Quali proposte hanno modificato gli atti? Il RPCT indica un accoglimento parziale per ciascuno degli otto temi. Per gli indicatori di risultato e l’analisi economico-finanziaria degli appalti pone condizioni organizzative.",
    ["GOV-01", "COO-01"],
    [pdf("a2a", 2, 6), pdf("approvazione", 5)],
  ),
  generale(
    2,
    2,
    3,
    "Codice di comportamento",
    "Risorse umane e RPCT",
    "Verifica annuale entro il 31 dicembre",
    "Riesaminare il codice e consegnarlo al personale e ai collaboratori quando firmano il contratto.",
    "Consegna al 100% dei nuovi destinatari.",
    "La relazione annuale riporta le verifiche di osservanza e le necessità di aggiornamento?",
    [],
  ),
  generale(
    3,
    4,
    5,
    "Conflitti di interesse",
    "Dirigenti, Segreteria generale e risorse umane",
    "Verifica continua e monitoraggio semestrale",
    "Esaminare le dichiarazioni di personale, neoassunti e collaboratori. Le situazioni critiche richiedono una valutazione specifica.",
    "Verificare il 100% delle dichiarazioni rese.",
    "Quante dichiarazioni erano dovute, quante sono state rese e quante verificate? Il rapporto previsto usa come base quelle rese.",
    ["ORG-01", "APP-12"],
  ),
  generale(
    4,
    6,
    6,
    "Incarichi esterni",
    "Segretario, dirigenti e responsabili di elevata qualificazione",
    annuale,
    "Confrontare le autorizzazioni con i criteri del regolamento e verificare le segnalazioni di incarichi privi di autorizzazione.",
    "Il 100% delle autorizzazioni rilasciate deve rispettare i criteri.",
    "È disponibile un riepilogo delle autorizzazioni esaminate e dei criteri applicati?",
    ["ORG-01"],
  ),
  generale(
    5,
    7,
    7,
    "Attività dopo la cessazione del servizio",
    personale,
    annuale,
    "Acquisire le dichiarazioni sul passaggio a incarichi privati dopo l’impiego pubblico (pantouflage) e verificarne un campione.",
    "Acquisizione per il 100% dei soggetti tenuti. Verifica del 100% del campione.",
    "Come è stato scelto il campione e quale quota delle dichiarazioni copre?",
    ["ORG-01"],
  ),
  generale(
    6,
    8,
    9,
    "Incompatibilità e inconferibilità",
    personale,
    "Ogni anno e al conferimento di nuovi incarichi",
    "Richiedere e controllare le dichiarazioni per le posizioni dirigenziali.",
    "Obiettivo di conformità del 100% delle dichiarazioni riscontrate.",
    "Quali controlli seguono l’acquisizione e la pubblicazione delle dichiarazioni?",
    ["ORG-03"],
  ),
  generale(
    7,
    9,
    9,
    "Commissioni di gara",
    "Dirigente del settore interessato",
    annuale,
    "Acquisire le dichiarazioni relative ai divieti di partecipazione alle commissioni.",
    "Dichiarazioni acquisite per il 100% dei commissari nominati.",
    "Un prospetto aggregato permette di confrontare le dichiarazioni acquisite con le nomine?",
    ["ORG-02"],
  ),
  generale(
    8,
    10,
    11,
    "Rotazione del personale",
    "RPCT, risorse umane e dirigenti di settore",
    "All’aggiornamento del piano",
    "Analizzare la durata degli incarichi negli uffici da sottoporre a rotazione e stabilire alternative quando la rotazione è impossibile. Il Comune riferisce una rotazione dirigenziale in tre settori nel 2025.",
    "Analisi del 100% degli incarichi nel perimetro individuato.",
    "Quali uffici sono stati selezionati nel ciclo attuale e dove sono state previste misure alternative?",
    ["GOV-02"],
    [pdf("piano", 60, 61)],
  ),
  generale(
    9,
    12,
    13,
    "Tutela di chi segnala illeciti",
    "RPCT",
    annuale,
    "Controllare il funzionamento del canale di whistleblowing, predisporre supporto legale e formare gli addetti. È un canale distinto dalle comunicazioni antiriciclaggio alla UIF.",
    "Il piano indica il 100% per i controlli periodici sul canale.",
    "È disponibile un’attestazione di funzionamento priva di informazioni sui casi?",
    ["WHB-01"],
  ),
  generale(
    10,
    14,
    14,
    "Formazione su legalità e contratti",
    "RPCT",
    annuale,
    "Prevedere approfondimenti su anticorruzione, antiriciclaggio, trasparenza e contratti pubblici.",
    "Obiettivo del 100% per i corsi obbligatori programmati e realizzati.",
    "La rendicontazione distingue i corsi svolti per materia e per settore?",
    ["AML-02"],
    [pdf("a22", 19)],
  ),
  generale(
    11,
    15,
    17,
    "Rapporto con la società civile",
    coordinamento,
    "Entro 30 giorni dall’evento per la pubblicazione",
    "Mappare gli interlocutori e restituire gli esiti delle consultazioni ai cittadini.",
    "Pubblicare un rapporto finale entro il termine previsto.",
    "Si possono collegare la data dell’incontro, la pubblicazione del rapporto e le modifiche successive?",
    ["COO-01"],
  ),
  generale(
    12,
    18,
    20,
    "Tracciabilità dei processi digitali",
    coordinamento,
    "Configurazione entro il 31 dicembre",
    "Mappare le fasi, separare le funzioni nei sistemi e tracciare gli accessi.",
    "Formazione sul gestionale completata da almeno il 90% del personale del settore individuato.",
    "Quali processi sono passati al canale digitale e quanti addetti hanno completato la formazione?",
    ["DAT-02", "CTL-02"],
  ),
  generale(
    13,
    21,
    23,
    "Tempi dei procedimenti",
    coordinamento,
    "Censimento entro il secondo trimestre e avvisi entro il quarto",
    "Confrontare tempi effettivi e termini previsti, attivare avvisi automatici e motivare per iscritto i ritardi.",
    "Almeno due rapporti semestrali. Analisi e motivazione del 100% dei ritardi.",
    "Sono pubblicati i risultati aggregati con il numero di pratiche e i correttivi adottati?",
    ["GOV-02"],
  ),
  generale(
    14,
    25,
    27,
    "Patti di integrità",
    coordinamento,
    "Modello entro il primo trimestre. Controlli anche in esecuzione",
    "Inserire il patto fra gli allegati obbligatori di gara e seguirne l’applicazione durante il contratto, anche per i subappaltatori.",
    "Inserimento nel 100% delle procedure dell’anno secondo il perimetro definito dall’ente.",
    "La relazione annuale distingue inserimento in gara, sottoscrizione e controlli durante l’esecuzione?",
    ["APP-08", "APP-15"],
  ),
  generale(
    15,
    37,
    39,
    "Controlli sulle pubblicazioni",
    "RPCT",
    "Ogni trimestre",
    "Estrarre un campione di pubblicazioni, verificarne trasmissione e aggiornamento, registrare gli esiti e utilizzarli nella relazione annuale.",
    "Verifiche trimestrali tracciabili su supporto cartaceo o digitale.",
    "Quali sezioni sono state controllate e quali aggiornamenti sono seguiti?",
    ["DAT-01"],
  ),
];
export const voci: Voce[] = [...dimensioni, ...specifiche, ...generali];
export const normalizza = (testo: string) =>
  testo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function cerca(testo: string) {
  const termini = normalizza(testo).split(" ");
  return voci.filter((v) => {
    const dup = confrontoDUP(v.id);
    const contenuto = normalizza(
      [
        v.id,
        ...scadenze
          .filter((s) => s.id === v.id)
          .map((s) => [s.data, s.fase, s.prova].join(" ")),
        dup && "Schema DUP " + dup.punto + " " + dup.testo,
        sezioni[v.sezione],
        v.titolo,
        v.stato,
        v.lettura,
        v.storico,
        v.chi,
        v.tempi,
        v.indicatore,
        v.verifica,
        ...v.presidi,
        ...v.rimandi.map(
          (r) =>
            fonti[r.documento].titolo.replace("All.", "Allegato") +
            " " +
            r.punto,
        ),
      ].join(" "),
    );
    return termini.every((t) => contenuto.includes(t));
  });
}
