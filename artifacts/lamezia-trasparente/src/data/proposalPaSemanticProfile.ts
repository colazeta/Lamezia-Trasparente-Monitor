import type { PublicProposal } from "./propostePubblicheCore";

/**
 * Semantic profile for civic proposals.
 *
 * The complete official taxonomy is retained in the data layer even when only a
 * subset is currently used by published proposals. Public presentation uses one
 * primary subject; secondary subjects and semantic metadata remain available for
 * analysis and audit without being pushed into the default UI.
 */
export const PA_PUBLIC_SERVICE_SUBJECT_SCHEME = {
  label: "Vocabolario Controllato sulle Materie dei Servizi Pubblici",
  uri: "https://w3id.org/italia/controlled-vocabulary/classifications-for-public-services/public-services-subject-matters",
  sourceUrl:
    "https://schema.gov.it/semantic-assets/details/?uri=https%3A%2F%2Fw3id.org%2Fitalia%2Fcontrolled-vocabulary%2Fclassifications-for-public-services%2Fpublic-services-subject-matters",
  ontologyUri: "https://w3id.org/italia/onto/CPSV",
  conceptCount: 15,
  numberOfLevels: 1,
} as const;

export const PA_PUBLIC_SERVICE_SUBJECT_CODES = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
] as const;

export type PaPublicServiceSubjectCode =
  (typeof PA_PUBLIC_SERVICE_SUBJECT_CODES)[number];

function publicServiceSubject(
  code: PaPublicServiceSubjectCode,
  label: string,
) {
  return {
    code,
    label,
    uri: `${PA_PUBLIC_SERVICE_SUBJECT_SCHEME.uri}/${code}`,
    schemeUri: PA_PUBLIC_SERVICE_SUBJECT_SCHEME.uri,
    authority: "Agenzia per l'Italia Digitale",
    source: "schema.gov.it / AgID" as const,
  };
}

/**
 * Complete 15-concept official vocabulary used as the backend reference catalogue.
 * A concept being present here does not imply that it must be displayed in the UI
 * or that the current archive already contains a proposal classified under it.
 */
export const PA_PUBLIC_SERVICE_SUBJECTS = {
  "1": publicServiceSubject("1", "Educazione e formazione"),
  "2": publicServiceSubject("2", "Salute, benessere e assistenza"),
  "3": publicServiceSubject("3", "Vita lavorativa"),
  "4": publicServiceSubject("4", "Mobilità e trasporti"),
  "5": publicServiceSubject("5", "Catasto e urbanistica"),
  "6": publicServiceSubject("6", "Anagrafe e stato civile"),
  "7": publicServiceSubject("7", "Turismo"),
  "8": publicServiceSubject("8", "Giustizia e sicurezza pubblica"),
  "9": publicServiceSubject("9", "Tributi, finanze e contravvenzioni"),
  "10": publicServiceSubject("10", "Cultura e tempo libero"),
  "11": publicServiceSubject("11", "Ambiente"),
  "12": publicServiceSubject("12", "Impresa e commercio"),
  "13": publicServiceSubject("13", "Autorizzazioni"),
  "14": publicServiceSubject("14", "Appalti pubblici"),
  "15": publicServiceSubject("15", "Agricoltura e pesca"),
} as const satisfies Record<
  PaPublicServiceSubjectCode,
  {
    code: PaPublicServiceSubjectCode;
    label: string;
    uri: string;
    schemeUri: string;
    authority: string;
    source: "schema.gov.it / AgID";
  }
>;

export const EU_DATA_THEME_SCHEME = {
  label: "Data Theme",
  uri: "http://publications.europa.eu/resource/authority/data-theme",
  authority: "Publications Office of the European Union",
} as const;

export const PA_TRANSPARENCY_SUBJECT_SCHEME_URI =
  "https://w3id.org/italia/controlled-vocabulary/classifications-for-transparency/transparency-subject" as const;

export const OFFICIAL_FALLBACK_DATA_THEMES = {
  GOVE: {
    code: "GOVE",
    label: "Governo e settore pubblico",
    uri: "http://publications.europa.eu/resource/authority/data-theme/GOVE",
    schemeUri: EU_DATA_THEME_SCHEME.uri,
    authority: EU_DATA_THEME_SCHEME.authority,
    source: "EU Data Theme" as const,
    relatedOfficialUris: [PA_TRANSPARENCY_SUBJECT_SCHEME_URI],
  },
} as const;

/** No thematic LT extension is currently needed. */
export const LT_SEMANTIC_EXTENSIONS = {} as const;
export type LtSemanticExtensionId = never;
export type LtSemanticExtension = {
  id: string;
  label: string;
  definition: string;
  relatedOfficialUris: readonly string[];
};

export type OfficialFallbackDataThemeCode =
  keyof typeof OFFICIAL_FALLBACK_DATA_THEMES;
export type ProposalPaSubjectCode =
  | PaPublicServiceSubjectCode
  | OfficialFallbackDataThemeCode;

export type PaSemanticConcept = {
  code: ProposalPaSubjectCode;
  label: string;
  uri: string;
  schemeUri: string;
  authority: string;
  source: "schema.gov.it / AgID" | "EU Data Theme";
  relatedOfficialUris?: readonly string[];
};

type ProposalPaSubjectRef =
  | { scheme: "public-service-subject"; code: PaPublicServiceSubjectCode }
  | { scheme: "eu-data-theme"; code: OfficialFallbackDataThemeCode };

export type ProposalPaSemanticProfile = {
  primary: ProposalPaSubjectRef;
  secondary?: readonly ProposalPaSubjectRef[];
  mappingNote?: string;
};

const ps = (code: PaPublicServiceSubjectCode): ProposalPaSubjectRef => ({
  scheme: "public-service-subject",
  code,
});

const eu = (code: OfficialFallbackDataThemeCode): ProposalPaSubjectRef => ({
  scheme: "eu-data-theme",
  code,
});

const THEME_TO_PA_PROFILE: Record<string, ProposalPaSemanticProfile> = {
"Organici ospedalieri e specialistica ambulatoriale lametina": { primary: ps("2"), secondary: [ps("3")], mappingNote: "Il potenziamento delle prestazioni sanitarie è la materia primaria; gli organici sono dimensione lavorativa secondaria. Nessuna inferenza di competenza." },
"Sostegno alla locazione e politiche abitative": { primary: ps("2"), secondary: [ps("5"), ps("9")], mappingNote: "Materia primaria relativa alla richiesta centrale; secondarie distinte per le misure complementari. Nessuna inferenza di competenza." },
"Spesa comunale per le festività e agevolazioni tributarie": { primary: ps("9"), secondary: [ps("2"), ps("10")], mappingNote: "Materia primaria relativa alla richiesta centrale; secondarie distinte per le misure complementari. Nessuna inferenza di competenza." },
"Manutenzione e sicurezza stradale di via Scalfaro": { primary: ps("4"), secondary: [ps("8")], mappingNote: "Materia primaria relativa alla richiesta centrale; secondarie distinte per le misure complementari. Nessuna inferenza di competenza." },
"Coordinamento sulla fauna selvatica nelle aree urbane": { primary: ps("11"), secondary: [ps("8")], mappingNote: "Materia primaria relativa alla richiesta centrale; secondarie distinte per le misure complementari. Nessuna inferenza di competenza." },
"Collegamenti ferroviari interregionali e accessibilità tariffaria": { primary: ps("4"), secondary: [], mappingNote: "Il servizio ferroviario è la misura principale; le agevolazioni sono parte della richiesta di accessibilità tariffaria, senza attribuzione automatica di competenza." },
  "Accessibilità del trasporto scolastico per alunni con disabilità": { primary: ps("4"), secondary: [ps("1"), ps("2")], mappingNote: "Il servizio di trasporto è l’oggetto della proposta; educazione e inclusione sociale sono dimensioni secondarie. Nessuna inferenza di competenza." },
  "Organizzazione del centro comunale di raccolta rifiuti a Rotoli": { primary: ps("11"), secondary: [], mappingNote: "Il servizio di raccolta rifiuti è la materia sostanziale (Ambiente); organizzazione e trasparenza sono facet operative, non materie tematiche. Nessuna inferenza di competenza." },
  "Diritti dell'infanzia e ascolto istituzionale": { primary: ps("2"), mappingNote: "Il tema sostanziale è il benessere e la tutela dei minori; l'audizione è una modalità operativa e non prova competenza o adesione a un programma." },
  "Organizzazione del commercio su aree pubbliche": { primary: ps("12"), mappingNote: "La misura riguarda il calendario del mercato e quindi Impresa e commercio; non si inferiscono competenze dalla materia." },
  "Relazioni sindacali e organico della Polizia Locale": { primary: ps("3"), secondary: [ps("8")], mappingNote: "Il confronto sulle relazioni di lavoro è la misura principale (Vita lavorativa); sicurezza pubblica è secondaria per il servizio interessato. Nessuna inferenza di competenza." },
  "Prevenzione dei furti e coordinamento della sicurezza pubblica": { primary: ps("8"), mappingNote: "Controlli e coordinamento di sicurezza pubblica; nessuna competenza inferita dalla classificazione." },
  "Revisione del regolamento dell’imposta di soggiorno": { primary: ps("9"), secondary: [ps("2"), ps("7")], mappingNote: "Regolazione tributaria primaria; inclusione e turismo come classificazioni secondarie. Nessuna inferenza di competenza." },
  "Riscaldamento e continuità didattica al Polo liceale Campanella-Fiorentino": { primary: ps("1"), secondary: [], mappingNote: "Manutenzione del servizio scolastico, materia Educazione e formazione. Nessuna inferenza di competenza o attuazione." },
  "Ripristino e verifica dell’illuminazione pubblica a Bucolia e in città": { primary: ps("4"), secondary: [ps("8")], mappingNote: "Illuminazione stradale come richiesta principale; sicurezza pubblica come secondaria. Nessuna inferenza di competenza o attuazione." },
  "Accesso agli elaborati del progetto di Piazza Mazzini": { primary: eu("GOVE"), secondary: [ps("5"), ps("9")], mappingNote: "Accesso consiliare e trasparenza progettuale non rappresentati specificamente dalle 15 materie di servizio. Riutilizzo del fallback ufficiale EU Data Theme GOVE correlato al vocabolario della trasparenza; urbanistica e risorse pubbliche secondarie. Non prova consegna o attuazione." },
  "Manutenzione e sicurezza stradale di via Cassiodoro": { primary: ps("4"), secondary: [ps("8")], mappingNote: "Classificazione della richiesta principale e delle dimensioni complementari; nessuna inferenza di competenza." },
  "Illuminazione pubblica della zona industriale di San Pietro Lametino": { primary: ps("4"), secondary: [ps("8")], mappingNote: "Classificazione della richiesta principale e delle dimensioni complementari; nessuna inferenza di competenza." },
  "Esenzioni dall’imposta di soggiorno per disabilità": { primary: ps("9"), secondary: [ps("2"), ps("7")], mappingNote: "Classificazione della richiesta principale e delle dimensioni complementari; nessuna inferenza di competenza." },
  "Integrazione e prolungamento del trasporto pubblico serale": { primary: ps("4"), secondary: [ps("7")], mappingNote: "Classificazione della richiesta principale e delle dimensioni complementari; nessuna inferenza di competenza." },
  "Illuminazione pubblica e sicurezza di via del Progresso": { primary: ps("4"), secondary: [ps("8")], mappingNote: "Materia primaria relativa alla richiesta centrale; secondarie per le misure complementari. Nessuna inferenza di competenza o attuazione." },
  "Tutela del litorale e alternativa alla portualità turistica": { primary: ps("11"), secondary: [ps("7"), ps("5"), ps("4")], mappingNote: "Materia primaria relativa alla richiesta centrale; secondarie per le misure complementari. Nessuna inferenza di competenza o attuazione." },
  "Pedonalizzazione natalizia di corso Numistrano": { primary: ps("4"), secondary: [ps("12"), ps("10")], mappingNote: "Materia primaria relativa alla richiesta centrale; secondarie per le misure complementari. Nessuna inferenza di competenza o attuazione." },
  "Ricollocazione della postazione territoriale di ambulanza": { primary: ps("2"), secondary: [], mappingNote: "Organizzazione del servizio sanitario di emergenza; nessuna inferenza di competenza o efficacia." },
  "Rafforzamento degli organici del reparto di Oncologia": { primary: ps("2"), secondary: [ps("3")], mappingNote: "Primaria salute per la continuità assistenziale; vita lavorativa per organici e mansioni. Nessuna inferenza di competenza o attuazione." },
  "Valorizzazione culturale delle sfere di Terina": { primary: ps("10"), secondary: [ps("7"), ps("4")], mappingNote: "Patrimonio culturale come materia primaria; promozione turistica e contesto aeroportuale come secondarie. Nessuna attribuzione di competenza o prova di installazione." },
  "Risorse per il riutilizzo sociale dei beni confiscati": { primary: ps("8"), secondary: [ps("9")], mappingNote: "Riuso dei beni confiscati come misura di giustizia e legalità; destinazione di risorse pubbliche come secondaria. La petizione non costituisce deposito formale né attuazione." },
  "Illuminazione pubblica e manutenzione di via Settembrini": { primary: ps("4"), secondary: [ps("8")], mappingNote: "Ripristino dell’illuminazione stradale; sicurezza come materia secondaria, non attribuzione di competenza." },
  "Candidatura comunale per approdo turistico leggero": { primary: ps("4"), secondary: [ps("7"), ps("5"), ps("11")], mappingNote: "Infrastruttura per il diporto; turismo, urbanistica e ambiente secondari. Nessuna inferenza di autorizzazione o competenza." },
  "Verde urbano e adattamento al caldo": { primary: ps("11"), secondary: [ps("2"), ps("5")], mappingNote: "Primaria ambiente per verde e adattamento; salute e urbanistica come dimensioni secondarie." },
  "Prevenzione della violenza di genere e sostegno territoriale": { primary: ps("2"), secondary: [ps("1"), ps("3"), ps("8")], mappingNote: "Primaria salute, benessere e assistenza per il sostegno territoriale e i centri antiviolenza; educazione, vita lavorativa e sicurezza come dimensioni secondarie." },
  "Accesso agli atti e flussi informativi delle partecipate comunali": {
    primary: eu("GOVE"), secondary: [ps("9")],
    mappingNote: "Accesso consiliare e governance delle partecipate non sono adeguatamente rappresentati dalle 15 materie di servizio AgID; si usa il concetto ufficiale interoperabile EU Data Theme GOVE, già correlato al vocabolario nazionale della trasparenza. Finanze (AgID 9) secondaria per il controllo della partecipazione pubblica. Nessuna competenza o mancanza di atti inferita.",
  },
  "Igiene e organizzazione della gestione della palestra S. Gatti": {
    primary: ps("10"), secondary: [ps("2"), ps("11")],
    mappingNote: "Gestione dell'impianto sportivo (AgID 10); igiene sanitaria (2) e raccolta differenziata (11) secondarie. Non prova disservizi o competenze.",
  },
  "Manutenzione e drenaggio stradale a Magolà": {
    primary: ps("4"),
    secondary: [ps("8"), ps("11")],
    mappingNote:
      "Interventi sulla pavimentazione e sull'accessibilità di una strada urbana: Mobilità e trasporti (AgID 4). La sicurezza stradale (AgID 8) e il deflusso delle acque meteoriche (AgID 11) sono materie secondarie; il mapping non prova competenza comunale, deposito, causa degli allagamenti o attuazione.",
  },
  "Tutela dei locali e continuità assistenziale del Centro Fibrosi Cistica": {
    primary: ps("2"),
    mappingNote: "L'oggetto principale è la disponibilità dei locali per continuità di cure specialistiche: Salute, benessere e assistenza (AgID 2). La materia ufficiale è una classificazione tematica, non determina la competenza ASP, il deposito della diffida, la formalizzazione dell'intesa o l'attuazione delle misure.",
  },
  "Riorganizzazione sanitaria e polo di emergenza sismica": {
    primary: ps("2"), secondary: [ps("8")],
    mappingNote: "Rete clinica, riorganizzazione sanitaria e continuità assistenziale: Salute, benessere e assistenza (AgID 2). La protezione dalle maxi-emergenze è secondaria (AgID 8). Nessuna competenza, finanziamento o accreditamento è dedotto dalla classificazione.",
  },
  "Illuminazione pubblica e accessibilità dell'Area PIP Rotoli": {
    primary: ps("4"), secondary: [ps("8"),ps("12")],
    mappingNote: "Intervento sui punti luce e sull'accessibilità dell'area produttiva: Mobilità e trasporti (AgID 4), con sicurezza (AgID 8) e contesto imprenditoriale (AgID 12) secondari. La classificazione non prova competenze né attuazione.",
  },
  "Illuminazione pubblica e verifica degli interventi a Rotoli": {
    primary: ps("4"), secondary: [ps("8"),ps("12")],
    mappingNote: "Ripristino della visibilità sulle strade della zona produttiva (AgID 4); sicurezza (AgID 8) e attività produttive (AgID 12) sono classificazioni secondarie, senza inferire competenza, finanziamenti o appalti.",
  },
  "Sicurezza e manutenzione delle alberature della villetta Reillo": {
    primary: ps("11"),
    secondary: [ps("8")],
    mappingNote: "La gestione tecnica di un albero in uno spazio verde pubblico è classificata come Ambiente (AgID 11); la sicurezza segnalata è seconda materia Giustizia e sicurezza pubblica (AgID 8). La classificazione è tematica, non attribuisce competenza né attesta un rischio, un deposito o un intervento.",
  },
  "Candidatura comunale per porto turistico costiero": {
    primary: ps("4"),
    secondary: [ps("7"), ps("5"), ps("11")],
    mappingNote: "La misura principale è la possibile candidatura per una nuova infrastruttura portuale, Mobilità e trasporti (AgID 4); Turismo, Catasto e urbanistica e Ambiente sono aspetti secondari verificabili solo per pertinenza tematica. La classificazione non dimostra competenza, candidabilità o approvazione del progetto.",
  },
  "Rimozione rifiuti e bonifica presso torrente Canne": {
    primary: ps("11"),
    secondary: [ps("8")],
    mappingNote: "La richiesta principale riguarda rimozione e bonifica ambientale dei rifiuti segnalati, Ambiente (AgID 11). La sicurezza pubblica è secondaria per gli eventuali rischi da accertare. Non si deducono l'autorità competente né la presenza effettiva di pericoli dalla sola segnalazione.",
  },
  "Illuminazione pubblica e manutenzione di via Montello": {
    primary: ps("4"),
    secondary: [ps("8")],
    mappingNote: "La richiesta prevalente riguarda la manutenzione dei punti luce lungo una via, Mobilità e trasporti (AgID 4). Giustizia e sicurezza pubblica (AgID 8) è secondaria per la sicurezza dichiarata; nessuna deduzione automatica di competenza o efficacia.",
  },
  "Polo fieristico e servizi polifunzionali a Bellafemmina": {
    primary: ps("12"),
    secondary: [ps("5"), ps("4")],
    mappingNote: "Il nucleo della proposta è valutare attività fieristiche e centro servizi: Impresa e commercio (AgID 12); rigenerazione urbanistica (AgID 5) e raccordo intermodale (AgID 4) sono materie secondarie. Non si inferiscono competenze né procedure o investimenti attuati.",
  },
  "Rigenerazione dell'ex Zuccherificio e dell'ex Opificio di Sant'Eufemia": {
    primary: ps("5"),
    secondary: [ps("12"), ps("4"), ps("10")],
    mappingNote: "Il nucleo della proposta riguarda il recupero e il nuovo uso di due complessi industriali, classificato come Catasto e urbanistica (AgID 5); Impresa e commercio (12), Mobilità e trasporti (4) e Cultura e tempo libero (10) sono componenti secondarie. Le facet operative descrivono azioni, non materie. Non si deducono proprietà, competenze, finanziamenti o interventi attuati dalle dichiarazioni del promotore: not_assessed.",
  },
  "Governance e pianificazione sovracomunale Catanzaro–Lamezia": {
    primary: eu("GOVE"),
    secondary: [ps("4")],
    mappingNote: "La richiesta principale riguarda la governance e la pianificazione integrata di area vasta: il vocabolario AgID delle 15 materie dei servizi non rappresenta con adeguata precisione l'organizzazione sovracomunale, per cui si usa il tema ufficiale interoperabile EU Data Theme GOVE. Mobilità e trasporti (AgID 4) è secondaria per l'integrazione dei collegamenti prospettata nel programma. La classificazione non implica competenza o attuazione e non presenta l'atto regionale antecedente come recepimento del Movimento.",
  },
  "Riattivazione del progetto socio-culturale Un Passo Oltre a Capizzaglie": {
    primary: ps("5"),
    secondary: [ps("2"), ps("10")],
    mappingNote: "Il recupero della struttura e dell'area di Capizzaglie riguarda principalmente rigenerazione urbana (AgID 5); funzioni sociali e culturali sono classificate come materie secondarie (AgID 2 e 10). Il vocabolario ufficiale non attribuisce competenza al destinatario, non verifica i fondi né dimostra attuazione: not_assessed.",
  },
  "Accessibilità viaria del Polo Rambaldi-De Fazio": {
    primary: ps("4"),
    secondary: [ps("1"), ps("8")],
    mappingNote: "La richiesta riguarda il collegamento viario alla scuola (Mobilità e trasporti, AgID 4); il contesto educativo e i rischi segnalati giustificano AgID 1 e 8 come classificazioni secondarie. Non si inferisce competenza o proprietà dalla lettera indirizzata alla Provincia: not_assessed.",
  },
  "Trasparenza e partecipazione nella pianificazione urbanistica": {
    primary: ps("5"),
    secondary: [eu("GOVE")],
    mappingNote: "La richiesta riguarda il governo urbanistico del territorio; il coinvolgimento del Consiglio e l'accesso agli atti sono classificati come secondaria ufficiale EU Data Theme GOVE. Nessuna competenza inferita.",
  },
  "Ampliamento e riqualificazione dei cimiteri esistenti": {
    primary: ps("5"),
    secondary: [ps("2")],
    mappingNote: "Programmazione e fattibilità di ampliamento degli spazi cimiteriali: Catasto e urbanistica primaria, servizi alle famiglie secondari. Nessuna competenza inferita dal tema.",
  },
  "Programmazione del nuovo cimitero e verifica degli spazi cimiteriali": {
    primary: ps("5"),
    secondary: [ps("2")],
    mappingNote: "La richiesta concerne programmazione territoriale e fattibilità di una struttura cimiteriale: Catasto e urbanistica è primaria (AgID 5). I servizi alle famiglie nel contesto cimiteriale sono materia secondaria Salute, benessere e assistenza (AgID 2). Il mapping non dimostra proprietà, competenza istituzionale, carenze di posti o fattibilità: not_assessed.",
  },
  "Rigenerazione del verde urbano e microforeste": {
    primary: ps("11"),
    secondary: [ps("5")],
    mappingNote: "L'oggetto prevalente è il verde urbano con finalità ambientali (Ambiente, AgID 11); l'eventuale trasformazione di spazi pubblici giustifica Catasto e urbanistica come secondaria (AgID 5). Il metodo e i benefici sono da verificare, senza attribuire enti competenti dal tema: not_assessed.",
  },
  "Verifica e adeguamento del Regolamento Edilizio Urbanistico": {
    primary: ps("5"),
    mappingNote: "La richiesta di verifica e possibile modifica del REU ricade nella materia ufficiale Catasto e urbanistica (AgID 5). L'esame tecnico e le procedure normative non sono un'attribuzione automatica di competenza al destinatario; not_assessed fino ad accertamento giuridico specifico.",
  },
  "Programmazione e gestione culturale dell\u0027ex Cinema Grandinetti di Sambiase": {
    primary: ps("10"),
    secondary: [ps("5")],
    mappingNote:
      "La richiesta prevalente riguarda la gestione e la programmazione dell\u0027uso culturale della struttura (AgID 10 Cultura e tempo libero). Il recupero dell\u0027immobile è classificato soltanto come seconda materia ufficiale (AgID 5 Catasto e urbanistica). L\u0027interlocuzione con il Settore Patrimonio non determina alcuna competenza formalmente accertata: not_assessed.",
  },
  "Collocazione e potenziamento del corso universitario di Infermieristica": {
    primary: ps("1"),
    secondary: [ps("2")],
    mappingNote:
      "La richiesta principale riguarda sede e organizzazione della formazione universitaria (Educazione e formazione, materia ufficiale AgID 1); il contesto clinico del presidio ospedaliero giustifica la classificazione secondaria Salute, benessere e assistenza (AgID 2). Il mapping non attribuisce al Comune, all\u0027Università o all\u0027azienda sanitaria alcuna competenza non dimostrata: not_assessed.",
  },
  "Manutenzione e sicurezza stradale di via Guido Dorso": {
    primary: ps("4"),
    secondary: [ps("8")],
    mappingNote:
      "La richiesta operativa concerne verifiche e ripristino della sede stradale di via Guido Dorso: materia prevalente Mobilità e trasporti (AgID 4). Giustizia e sicurezza pubblica (AgID 8) è una classificazione secondaria per il rischio segnalato, senza presupporre una criticità accertata. Il destinatario non prova la competenza amministrativa, che rimane not_assessed fino a fonte ufficiale sul tratto specifico. Nessuna misura del Piano Asfalti generale è qui considerata prova di recepimento o intervento sulla via.",
  },
  "Manutenzione e sicurezza dei loculi cimiteriali": {
    primary: ps("5"),
    secondary: [ps("2"), ps("8")],
    mappingNote:
      "La richiesta principale riguarda accertamenti e manutenzione di strutture cimiteriali: Catasto e urbanistica è la materia nazionale prevalente. Salute, benessere e assistenza e Giustizia e sicurezza pubblica sono secondarie analitiche per possibili profili igienico-sanitari e di incolumità, non per competenze accertate. Destinatario e competenza sono campi separati: not_assessed.",
  },
  "Decentramento istituzionale e partecipazione territoriale": {
    primary: eu("GOVE"),
    mappingNote:
      "La materia riguarda l'organizzazione istituzionale e il decentramento della rappresentanza, non contemplati con sufficiente precisione nelle 15 Materie dei servizi pubblici AgID. Si impiega la risorsa interoperabile ufficiale EU Data Theme GOVE, senza estensione LT e senza dedurre competenza o fattibilità ai sensi del TUEL.",
  },
  "Cerimoniale pubblico e memoria istituzionale": {
    primary: eu("GOVE"),
    mappingNote:
      "Il cerimoniale comunale e le regole di memoria istituzionale attengono alla governance pubblica, non a uno specifico servizio delle 15 Materie AgID; classificazione ufficiale EU Data Theme GOVE. Nessuna competenza o adozione di regolamento è dedotta dal destinatario; not_assessed.",
  },
  "Manutenzione e sicurezza della viabilità nelle contrade": {
    primary: ps("4"),
    secondary: [ps("8")],
    mappingNote:
      "La richiesta principale riguarda verifiche e manutenzione della rete viaria (Mobilità e trasporti); la possibile incidenza sulla sicurezza della circolazione è classificata come seconda materia ufficiale. Nessuna competenza è inferita da tema, luogo o destinatario.",
  },
  "Sicurezza e accessibilità degli ingressi scolastici": {
    primary: ps("8"),
    secondary: [ps("1"), ps("4")],
    mappingNote:
      "La misura principale richiesta è il presidio e il controllo dell'area scolastica (Giustizia e sicurezza pubblica). Educazione e formazione e Mobilità e trasporti sono secondarie per contesto e gestione dell'accesso veicolare. L'eventuale ripartizione delle competenze fra soggetti pubblici non è inferita.",
  },
  "Manutenzione dei corsi d'acqua e prevenzione idrogeologica": {
    primary: ps("11"),
    secondary: [ps("8")],
    mappingNote: "La richiesta di manutenzione dei corpi idrici ricade nella materia ufficiale Ambiente, con Giustizia e sicurezza pubblica come classificazione analitica secondaria per il rischio. Il mapping non attribuisce competenze istituzionali.",
  },
  "Co-programmazione del welfare e Terzo Settore": {
    primary: ps("2"),
    mappingNote: "Il contenuto riguarda la programmazione partecipata di servizi sociali: la materia ufficiale Salute, benessere e assistenza è primaria. Il coordinamento è una facet operativa, non una categoria tematica né una prova di competenza.",
  },
  "Accessibilità e funzionalità dei servizi ospedalieri": {
    primary: ps("2"),
    secondary: [ps("5")],
    mappingNote:
      "La richiesta è prevalentemente riferita alla funzionalità e all'accessibilità di servizi sanitari: Salute, benessere e assistenza è materia primaria ufficiale. Catasto e urbanistica resta classificazione secondaria per gli impianti dell'edificio; la materia non stabilisce chi sia istituzionalmente competente.",
  },
  "Accessibilità della sede municipale": {
    primary: ps("5"),
    secondary: [ps("2")],
    mappingNote:
      "L'intervento materiale di accessibilità della sede pubblica ricade nella materia ufficiale Catasto e urbanistica, con Salute, benessere e assistenza secondaria per l'attenzione alle persone con difficoltà motorie. Nessuna competenza istituzionale è inferita dal luogo o dal destinatario.",
  },
  "Coordinamento turistico e imposta di soggiorno": {
    primary: ps("7"),
    secondary: [ps("9"), ps("4"), ps("10")],
    mappingNote:
      "La misura principale riguarda il coordinamento dei servizi di accoglienza e della destinazione turistica (Turismo). Imposta di soggiorno, collegamenti e servizi culturali sono materie ufficiali secondarie per analisi e audit. Il mapping non attribuisce competenze al Comune, al Sindaco o agli altri destinatari.",
  },
  "Trasparenza e partecipazione sull'imposta di soggiorno": {
    primary: ps("9"),
    secondary: [ps("7")],
    mappingNote:
      "La richiesta principale riguarda verificabilità dei presupposti informativi e trasparenza nell'impiego degli introiti di un tributo (materia ufficiale Tributi, finanze e contravvenzioni). Turismo è materia secondaria, distinta dalla facet trasparenza. Il mapping non prova che il Comune abbia introdotto l'imposta né attribuisce competenza istituzionale.",
  },
  "Organizzazione dell'orario scolastico": {
    primary: ps("1"),
    secondary: [ps("4")],
    mappingNote:
      "Il riesame della distribuzione settimanale dell'orario didattico attiene a Educazione e formazione; Mobilità e trasporti è solo secondaria per le ricadute ipotizzate sulle famiglie e sugli spostamenti, non accertate. Il decreto scolastico n. 1386/2026 e la delibera n. 161/2025 documentano il ruolo organizzativo dell'istituto, non un recepimento della successiva petizione né una competenza del Comune a modificare gli orari.",
  },
  "Bilancio comunale e riequilibrio finanziario": {
    primary: ps("9"),
    mappingNote:
      "La revoca o rimodulazione del piano di riequilibrio finanziario riguarda Tributi, finanze e contravvenzioni. La materia non costituisce un assessment di competenza del destinatario.",
  },
  "Accesso agli impianti sportivi e alle palestre": {
    primary: ps("10"),
    secondary: [ps("5")],
    mappingNote:
      "L'accesso alle strutture per lo sport ricade in Cultura e tempo libero; Catasto e urbanistica è secondaria per il contesto degli impianti. Non si presume proprietà, competenza o disponibilità dei locali.",
  },
  "Educazione alla legalità e iniziative di sensibilizzazione": {
    primary: ps("1"),
    secondary: [ps("8")],
    mappingNote:
      "La misura principale concretamente richiesta riguarda attività di educazione e sensibilizzazione dei giovani (Educazione e formazione); legalità e sicurezza pubblica sono materie secondarie. La classificazione non assegna la competenza a scuola, Comune o altri destinatari.",
  },
  "Trattamento economico e indennità della Polizia di Frontiera": {
    primary: ps("3"),
    secondary: [ps("8")],
    mappingNote:
      "L'indennità richiesta riguarda principalmente il trattamento economico del personale (Vita lavorativa); la sicurezza pubblica è materia secondaria. Il mapping non attribuisce la competenza sull'indennità al destinatario del SAP.",
  },
  "Sicurezza pubblica e organici del Commissariato": {
    primary: ps("8"),
    mappingNote:
      "L\u0027organico del Commissariato di Polizia di Stato attiene alla sicurezza pubblica; la classificazione non assegna competenze istituzionali.",
  },
  "Sicurezza e decoro urbano": {
    primary: ps("8"),
    secondary: [ps("5")],
    mappingNote:
      "Sicurezza pubblica come materia primaria; urbanistica come classificazione secondaria dello spazio urbano interessato.",
  },
  "Decoro urbano e manutenzione": {
    primary: ps("5"),
  },
  "Welfare e servizi per l'infanzia": {
    primary: ps("1"),
    secondary: [ps("2")],
    mappingNote:
      "Il vocabolario nazionale include esplicitamente i nidi in Educazione e formazione e i servizi ai minori in Salute, benessere e assistenza.",
  },
  "Spazio pubblico e mobilità": {
    primary: ps("4"),
    secondary: [ps("5")],
  },
  "Welfare e disabilità": {
    primary: ps("2"),
  },
  "Scuola e inclusione": {
    primary: ps("1"),
  },
  "Rigenerazione urbana e patrimonio": {
    primary: ps("5"),
    secondary: [ps("10")],
  },
  "Ambiente e sicurezza urbana": {
    primary: ps("11"),
    secondary: [ps("8")],
  },
  "Ambiente, costa e spazio pubblico": {
    primary: ps("11"),
    secondary: [ps("5")],
  },
  "Mobilità ciclopedonale e sicurezza stradale": {
    primary: ps("4"),
    secondary: [ps("8")],
  },
  "Ambiente e servizi idrici": {
    primary: ps("11"),
    mappingNote:
      "La ricognizione e programmazione degli interventi sulla rete idrica ricade nella materia ufficiale Ambiente. L'infrastruttura non viene riclassificata automaticamente come urbanistica, né la materia definisce competenze istituzionali.",
  },
  "Sanità e rete ospedaliera": {
    primary: ps("2"),
  },
  "Manutenzione stradale del rione Cafaldo": {
    primary: ps("4"),
    secondary: [ps("8")],
    mappingNote:
      "Il rifacimento del manto stradale riguarda Mobilità e trasporti; i rischi per la circolazione sono classificati anche in Giustizia e sicurezza pubblica. Il mapping non determina la competenza dell’ente destinatario.",
  },
  "Scuola, clima e sicurezza": {
    primary: ps("1"),
    secondary: [ps("8")],
  },
  "Tutela animale e servizi civici": {
    primary: ps("2"),
    mappingNote:
      "La definizione ufficiale di Salute, benessere e assistenza include esplicitamente i servizi relativi agli animali.",
  },
  "Manutenzione urbana e prevenzione del rischio": {
    primary: ps("5"),
    secondary: [ps("8")],
  },
  "Mobilità, aeroporto e sviluppo territoriale": {
    primary: ps("4"),
    secondary: [ps("7")],
  },
  "Accordi tariffari per i collegamenti aerei regionali": {
    primary: ps("4"),
    secondary: [ps("9")],
    mappingNote:
      "La richiesta principale riguarda le condizioni di accessibilità economica dei servizi di trasporto aereo (AgID 4). Incentivi e risorse pubbliche sono una materia secondaria finanziaria (AgID 9). La classificazione non attribuisce competenze né comprova accordi, vincoli sui prezzi o finanziamenti effettivi.",
  },
  "Aree comunali recintate per lo sgambamento dei cani": {
    primary: ps("11"),
    secondary: [ps("10")],
    mappingNote: "La proposta principale riguarda aree verdi comunali attrezzate e benessere animale (AgID 11 Ambiente), con fruizione ricreativa dei parchi come materia secondaria (AgID 10 Cultura e tempo libero). La classificazione non attribuisce competenza né prova il deposito della proposta del 2023 o il nesso causale con l'atto comunale del 2026.",
  },
  "Programmazione di eventi natalizi nei quartieri": {
    primary: ps("10"),
    mappingNote: "Il programma di eventi e animazione per le festività rientra in Cultura e tempo libero (AgID 10). La richiesta è distinta dalle luminarie nelle frazioni, senza materia secondaria necessaria. Il tema non dimostra competenza amministrativa, finanziamenti o attuazione.",
  },
  "Allestimenti natalizi diffusi nelle frazioni e contrade": {
    primary: ps("10"),
    mappingNote: "Gli allestimenti natalizi temporanei ricadono nella fruizione culturale e ricreativa (AgID 10); nessuna classificazione secondaria aggiunta senza specifica pertinenza. La classificazione non attribuisce competenza né attuazione.",
  },
  "Completamento del collegamento via Gramsci–via Palermo": {
    primary: ps("4"),
    secondary: [ps("5"), ps("8")],
    mappingNote: "La principale misura concerne infrastruttura viaria (AgID 4), con aspetti urbanistici e di sicurezza pertinenti come secondari; nessuna competenza dedotta dal tema o indirizzo.",
  },
  "Trasparenza e coordinamento nell'uso degli impianti sportivi": {
    primary: ps("10"),
    secondary: [ps("1")],
    mappingNote: "La finalità è l'accesso e il coordinamento nell'uso degli impianti per lo sport (AgID 10); le palestre scolastiche giustificano Educazione e formazione (1) come secondaria. I requisiti di trasparenza sono facet operative, non materia sostitutiva.",
  },
  "Trasparenza dei lavori e della riapertura del Teatro Costabile": {
    primary: ps("10"),
    secondary: [ps("5")],
    mappingNote: "Il servizio interessato è il teatro cittadino (AgID 10); i lavori edilizi sono un aspetto secondario (AgID 5). I termini e le richieste di pubblicazione sono azioni operative, non una prova di competenza comunale o di attuazione.",
  },
  "Sport paralimpico e riqualificazione degli impianti": {
    primary: ps("10"),
    secondary: [ps("2"), ps("5")],
    mappingNote: "Cultura e tempo libero (AgID 10) è la materia primaria per la pratica sportiva e gli impianti; Salute, benessere e assistenza (2) e Catasto e urbanistica (5) sono secondarie per inclusione e riqualificazione. Classificazione non implica attribuzione di competenza o realizzazione del polo.",
  },
  "Sport e impianti pubblici": {
    primary: ps("10"),
    secondary: [ps("5")],
    mappingNote:
      "La materia ufficiale Cultura e tempo libero include espressamente l'accesso a luoghi dello sport e, come etichetta alternativa, gli impianti sportivi. Catasto e urbanistica resta una classificazione secondaria per il contesto dell'infrastruttura pubblica.",
  },
  "Polizia locale e sicurezza urbana": {
    primary: ps("8"),
    mappingNote:
      "La richiesta riguarda l'operatività e l'organico della Polizia Locale come funzione di sicurezza pubblica locale. Le modalità di reclutamento restano facet operative e non introducono una tassonomia tematica parallela.",
  },
  "Ambiente e bonifica amianto": {
    primary: ps("11"),
    secondary: [ps("2")],
    mappingNote:
      "Censimento e gestione delle situazioni di rischio amianto nell’ambiente come materia primaria; salute come classificazione secondaria, non come assegnazione di competenza istituzionale.",
  },
  "Sicurezza stradale e controllo della velocità": {
    primary: ps("4"),
    secondary: [ps("8")],
    mappingNote:
      "Controlli della velocità e sicurezza della circolazione come mobilità e trasporti; sicurezza pubblica come classificazione analitica secondaria, non come attribuzione di competenza.",
  },
  "Manutenzione della viabilità e drenaggio urbano": {
    primary: ps("4"),
    secondary: [ps("11"), ps("8")],
    mappingNote:
      "La richiesta principale riguarda circolazione e manutenzione della strada, materia ufficiale Mobilità e trasporti. Acque meteoriche e prevenzione dei rischi sono classificazioni analitiche secondarie Ambiente e Giustizia e sicurezza pubblica. Nessuna competenza istituzionale viene inferita dalle materie.",
  },
  "Finanze comunali e riallocazione delle risorse": {
    primary: ps("9"),
    secondary: [ps("2")],
    mappingNote:
      "La misura riguarda la riallocazione di risorse comunali e le conseguenze su tributi e tariffe: materia primaria ufficiale Tributi, finanze e contravvenzioni. I servizi sociali indicati fra le destinazioni sono secondari. L'oggetto non determina competenze istituzionali.",
  },
  "Trasparenza e partecipazione democratica": {
    primary: eu("GOVE"),
    mappingNote:
      "Le 15 materie nazionali dei servizi pubblici non contengono una voce specifica per pubblicità dell'attività istituzionale e partecipazione civica. Si usa quindi il concetto ufficiale EU Data Theme GOVE — Governo e settore pubblico, mantenendo il vocabolario nazionale della trasparenza come risorsa ufficiale correlata.",
  },
};

function resolveOfficialConcept(ref: ProposalPaSubjectRef): PaSemanticConcept {
  if (ref.scheme === "public-service-subject") {
    return PA_PUBLIC_SERVICE_SUBJECTS[ref.code];
  }
  return OFFICIAL_FALLBACK_DATA_THEMES[ref.code];
}

export function getProposalPaSemanticProfile(
  proposal: Pick<PublicProposal, "id" | "theme">,
): ProposalPaSemanticProfile {
  const profile = THEME_TO_PA_PROFILE[proposal.theme];
  if (!profile) {
    throw new Error(
      `Missing official semantic mapping for proposal ${proposal.id} (theme: ${proposal.theme})`,
    );
  }
  return profile;
}

export function getProposalPrimaryPaSubject(
  proposal: Pick<PublicProposal, "id" | "theme">,
): PaSemanticConcept {
  return resolveOfficialConcept(getProposalPaSemanticProfile(proposal).primary);
}

export function getProposalSecondaryPaSubjects(
  proposal: Pick<PublicProposal, "id" | "theme">,
): readonly PaSemanticConcept[] {
  return (getProposalPaSemanticProfile(proposal).secondary ?? []).map(
    resolveOfficialConcept,
  );
}

export function getProposalOfficialPaSubjects(
  proposal: Pick<PublicProposal, "id" | "theme">,
): readonly PaSemanticConcept[] {
  return [
    getProposalPrimaryPaSubject(proposal),
    ...getProposalSecondaryPaSubjects(proposal),
  ];
}

export function getProposalLocalSemanticExtensions(
  proposal: Pick<PublicProposal, "id" | "theme">,
): readonly LtSemanticExtension[] {
  getProposalPaSemanticProfile(proposal);
  return [];
}

/** Complete backend catalogue, including subjects not yet used by proposals. */
export function getAllPaPublicServiceSubjects() {
  return PA_PUBLIC_SERVICE_SUBJECT_CODES.map(
    (code) => PA_PUBLIC_SERVICE_SUBJECTS[code],
  );
}

/** All official concepts used anywhere in the archive, including secondaries. */
export function getAvailablePaSubjects(proposals: readonly PublicProposal[]) {
  const conceptMap = new Map<string, PaSemanticConcept>();
  for (const proposal of proposals) {
    for (const concept of getProposalOfficialPaSubjects(proposal)) {
      conceptMap.set(concept.uri, concept);
    }
  }
  return sortConcepts([...conceptMap.values()]);
}

/** Only primary concepts: this is the intentionally compact public-navigation set. */
export function getAvailablePrimaryPaSubjects(
  proposals: readonly PublicProposal[],
) {
  const conceptMap = new Map<string, PaSemanticConcept>();
  for (const proposal of proposals) {
    const concept = getProposalPrimaryPaSubject(proposal);
    conceptMap.set(concept.uri, concept);
  }
  return sortConcepts([...conceptMap.values()]);
}

function sortConcepts(concepts: PaSemanticConcept[]) {
  return concepts.sort((a, b) => {
    const aNumber = Number(a.code);
    const bNumber = Number(b.code);
    if (Number.isFinite(aNumber) && Number.isFinite(bNumber)) return aNumber - bNumber;
    if (Number.isFinite(aNumber)) return -1;
    if (Number.isFinite(bNumber)) return 1;
    return a.label.localeCompare(b.label, "it");
  });
}

/** Analytical match: includes primary and secondary semantic classifications. */
export function proposalMatchesPaSubject(
  proposal: Pick<PublicProposal, "id" | "theme">,
  code: ProposalPaSubjectCode,
) {
  return getProposalOfficialPaSubjects(proposal).some(
    (concept) => concept.code === code,
  );
}

/** Public-navigation match: one proposal belongs to one primary matter. */
export function proposalMatchesPrimaryPaSubject(
  proposal: Pick<PublicProposal, "id" | "theme">,
  code: ProposalPaSubjectCode,
) {
  return getProposalPrimaryPaSubject(proposal).code === code;
}

export function getMappedProposalThemes() {
  return Object.keys(THEME_TO_PA_PROFILE).sort((a, b) =>
    a.localeCompare(b, "it"),
  );
}
