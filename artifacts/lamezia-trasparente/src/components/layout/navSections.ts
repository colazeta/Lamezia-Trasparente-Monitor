import {
  Archive,
  BarChart3,
  Bell,
  Beaker,
  Bike,
  BookA,
  BookOpen,
  BookOpenCheck,
  Building2,
  BusFront,
  CalendarClock,
  CalendarDays,
  GitBranch,
  ClipboardList,
  CloudSnow,
  Code2,
  Database,
  Feather,
  FileDiff,
  FileSearch,
  FileText,
  Gauge,
  Gavel,
  Heart,
  HeartHandshake,
  HardHat,
  Landmark,
  Layers,
  MapPinned,
  MoonStar,
  Megaphone,
  Network,
  Rss,
  Scale,
  Scale3D,
  ScrollText,
  TreePine,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Telescope,
  Users,
  Utensils,
} from "lucide-react";
import {
  getPublicV0RouteContract,
  V0_ROUTE_STATUS_LABELS,
  type V0RouteStatus,
} from "@/data/publicRoutes";

export type SectionAvailabilityState =
  | "available"
  | "in_progress"
  | "planned"
  | "hidden";

export type NavItemVisibility =
  | "primary"
  | "secondary"
  | "search_only"
  | "hidden";

export const SECTION_STATE_LABELS: Record<
  SectionAvailabilityState,
  string
> = {
  available: "Disponibile",
  in_progress: "In lavorazione",
  planned: "In arrivo",
  hidden: "Nascosta",
};

export const SECTION_STATE_SHORT_LABELS: Record<
  SectionAvailabilityState,
  string
> = {
  available: "Disponibile",
  in_progress: "In lavorazione",
  planned: "Prevista",
  hidden: "Nascosta",
};

export interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: React.ElementType;
  state: SectionAvailabilityState;
  visibility: NavItemVisibility;
  /** In-progress sections stay navigable only when the page has useful content. */
  hasUsefulPage?: boolean;
  keywords?: string;
  canonicalHref?: string;
  v0Status?: V0RouteStatus;
  v0StatusLabel?: string;
}

export interface NavSection {
  label: string;
  description: string;
  items: NavItem[];
}

const RAW_NAV_GROUPS: NavSection[] = [
  {
    label: "Atti",
    description:
      "Decisioni, sedute e documenti ufficiali del Comune, organizzati per consultazione civica.",
    items: [
      {
        href: "/convocazioni",
        label: "Sedute e ordini del giorno",
        description:
          "Consiglio e commissioni: agenda, avvisi, documenti e stato delle fonti.",
        icon: CalendarClock,
        state: "available",
        visibility: "primary",
        keywords: "convocazioni sedute consiglio commissioni ordine del giorno",
      },
      {
        href: "/delibere",
        label: "Delibere e atti",
        description:
          "Decisioni di Giunta e Consiglio con documenti, allegati e rinvio alle fonti.",
        icon: Gavel,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "delibere atti giunta consiglio decisioni",
      },
      {
        href: "/albo/",
        label: "Albo Pretorio",
        description:
          "Tutti gli atti pubblicati dal Comune, giorno per giorno.",
        icon: ShieldAlert,
        state: "available",
        visibility: "primary",
        keywords: "albo pretorio pubblicazioni atti ufficiali determine ordinanze",
      },
      {
        href: "/avvisi",
        label: "Avvisi",
        description: "Domande, contributi e orari degli uffici comunali.",
        icon: Megaphone,
        state: "available",
        visibility: "primary",
        keywords: "avvisi comune scadenze domanda domande contributi voucher trasporto scolastico orari uffici sportello",
      },
      {
        href: "/atti-fondamentali",
        label: "Atti fondamentali",
        description:
          "Statuto, regolamenti e documenti essenziali che disciplinano e programmano l'ente.",
        icon: ScrollText,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "statuto regolamenti atti fondamentali programmazione",
      },
      {
        href: "/regolamenti",
        label: "Regolamenti",
        description:
          "Le regole del Comune versione dopo versione, con gli atti che le hanno cambiate.",
        icon: FileDiff,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "regolamento tari modifiche versioni confronto norme articoli",
      },
      {
        href: "/pareri",
        label: "Pareri e vigilanza",
        description:
          "Pareri, documenti di controllo e vigilanza disponibili nelle fonti pubbliche.",
        icon: ShieldCheck,
        state: "in_progress",
        visibility: "search_only",
        hasUsefulPage: true,
        keywords: "pareri vigilanza revisori controllo",
      },
    ],
  },
  {
    label: "Comune",
    description:
      "Persone, organi, capacità amministrativa e risultati dell'organizzazione comunale.",
    items: [
      {
        href: "/promessometro",
        label: "Promessometro",
        description:
          "Le proposte del programma elettorale e gli atti disponibili per verificarne l’attuazione.",
        icon: BookOpenCheck,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords:
          "promessometro programma del sindaco proposte elettorali coalizione mandato promesse impegni programmatici atti",
      },
      {
        href: "/organi",
        label: "Organi istituzionali",
        description:
          "Consiglio, Giunta e commissioni con composizione, ruoli e fonti disponibili.",
        icon: Building2,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "organi istituzionali consiglio giunta commissioni",
      },
      {
        href: "/amministratori",
        label: "Amministratori",
        description:
          "Sindaco, assessori e consiglieri con ruoli pubblici e informazioni documentate.",
        icon: Users,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "sindaco assessori consiglieri amministratori",
      },
      {
        href: "/macchina-comunale",
        label: "Personale e assunzioni",
        description:
          "Organico, capacità amministrativa, scoperture e stato delle fonti disponibili.",
        icon: Network,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "macchina comunale organico personale uffici capacita amministrativa",
      },
      {
        href: "/performance",
        label: "Performance",
        description:
          "Indicatori amministrativi e confronti da leggere come segnali, non come giudizi automatici.",
        icon: Gauge,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "performance confronto indicatori kpi risultati amministrativi",
      },
      {
        href: "/interventi-locali",
        label: "Interventi evidence-based",
        description:
          "Politiche locali valutate empiricamente, con risultati, limiti e possibili adattamenti a Lamezia.",
        icon: Beaker,
        state: "available",
        visibility: "primary",
        keywords:
          "interventi evidence based politiche comunali valutazione impatto buone pratiche risultati",
      },
      {
        href: "/elezioni-voti",
        label: "Elezioni e voti",
        description:
          "Percorso previsto per risultati, sezioni, preferenze e verifiche elettorali.",
        icon: BarChart3,
        state: "planned",
        visibility: "hidden",
        hasUsefulPage: false,
        keywords: "elezioni voti preferenze sezioni elettorali",
      },
    ],
  },
  {
    label: "Spesa",
    description:
      "Contratti, progetti finanziati e incarichi: dove vanno risorse pubbliche e affidamenti.",
    items: [
      {
        href: "/contratti",
        label: "Contratti pubblici",
        description:
          "Segui le fasi dei contratti e cerca per CIG, categoria di spesa o fornitore.",
        icon: FileText,
        state: "available",
        visibility: "primary",
        keywords:
          "contratti appalti gare affidamenti bandi e avvisi fornitori cig cpv categorie di spesa fasi pagamenti",
      },
      {
        href: "/atti-con-importo",
        label: "Atti con importo",
        description:
          "Atti letti sul PDF originale, con gli importi, la fonte Albo e i limiti.",
        icon: FileSearch,
        state: "available",
        visibility: "primary",
        keywords:
          "atti importo determina delibera albo spesa liquidazione impegno",
      },
      {
        href: "/programmazione",
        label: "Che cosa prevede il Comune",
        description:
          "Lavori e acquisti programmati, gare collegate e affidamenti fuori programma.",
        icon: HardHat,
        state: "available",
        visibility: "primary",
        keywords:
          "programma triennale opere pubbliche acquisti previsti programmazione somma urgenza soglia",
      },
      {
        href: "/pnrr",
        label: "PNRR",
        description:
          "Confronta i finanziamenti e la spesa dei progetti, anche per codice CUP.",
        icon: Landmark,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords:
          "pnrr cup progetti finanziamenti cantieri spesa pagamenti missioni fondi europei",
      },
      {
        href: "/incarichimetro",
        label: "Fornitori e incarichi",
        description:
          "Scopri quali fornitori e consulenti ricevono più incarichi dal Comune e per quali importi.",
        icon: ClipboardList,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords:
          "incarichi consulenze incarichimetro ricorrenza rotazione operatori fornitori ricorrenti consulenti compensi",
      },
      {
        href: "/bandi",
        label: "Bandi e avvisi",
        description:
          "Voce legacy confluita nella lettura più ampia dei contratti pubblici.",
        icon: FileText,
        state: "hidden",
        visibility: "hidden",
        canonicalHref: "/contratti",
        keywords: "bandi avvisi finanziamenti contributi",
      },
      {
        href: "/performance/confronta",
        label: "Confronto performance",
        description:
          "Voce legacy confluita nella sezione Performance.",
        icon: BarChart3,
        state: "hidden",
        visibility: "hidden",
        canonicalHref: "/performance",
        keywords: "confronto performance indicatori",
      },
    ],
  },
  {
    label: "Territorio",
    description:
      "Mappe, criticità documentali e percorsi di monitoraggio collegati ai luoghi della città.",
    items: [
      {
        href: "/temi",
        label: "Atlante dei temi",
        description: "Memoria amministrativa e confronto tra territori, per tema e periodo.",
        icon: FileSearch,
        state: "available",
        visibility: "primary",
        keywords: "temi argomenti categorie menzioni quartieri frazioni strade interventi documenti equità territoriale attenzione amministrativa",
      },
      {
        href: "/atlante-territoriale",
        label: "Atlante territoriale",
        description:
          "Mappa per zone e sezioni ISTAT, con fonte, anno e limiti di lettura.",
        icon: MapPinned,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "atlante territoriale mappa istat sezioni censuarie territorio",
      },
      {
        href: "/atlante-elettorale",
        label: "Atlante elettorale",
        description:
          "Comunali 2025 per sezione, dal primo turno al ballottaggio. Confini stimati.",
        icon: BarChart3,
        state: "available",
        visibility: "primary",
        keywords: "elezioni comunali voto voti 2025 affluenza sindaco liste ballottaggio sezioni elettorali mappa",
      },
      {
        href: "/vivere-lamezia",
        label: "Vivere Lamezia",
        description: "Cosa fare in città, oggi e nei prossimi giorni.",
        icon: CalendarClock,
        state: "available",
        visibility: "primary",
        keywords: "eventi calendario agenda concerti escursioni musica spettacoli cinema teatro mostre weekend bambini libri sport tempo libero",
      },
      {
        href: "/terzo-settore",
        label: "Terzo settore",
        description: "Associazioni, volontariato e 5 per mille a Lamezia.",
        icon: HeartHandshake,
        state: "available",
        visibility: "primary",
        keywords: "volontariato onlus associazioni 5x1000 cinque per mille",
      },
      {
        href: "/natale",
        label: "Natale lametino",
        description: "Le feste, i cibi e i canti dall’Immacolata all’Epifania.",
        icon: TreePine,
        state: "available",
        visibility: "primary",
        keywords: "natale tradizioni vigilia immacolata santa lucia epifania capodanno grispelle grispelli crocette pignolata turdilli pastilli castagne strina zampogna focara presepe pacchiana ricette dolci novena",
      },
      {
        href: "/stagioni",
        label: "Che tempo fa di solito",
        description: "Neve, freddo, pioggia o caldo, settimana per settimana.",
        icon: CloudSnow,
        state: "available",
        visibility: "primary",
        keywords: "neve nevicata nevica pioggia freddo caldo clima meteo stagioni temperatura temperature minima massima reventino inverno estate",
      },
      {
        href: "/vocabolario",
        label: "Vocabolario lametino",
        description: "Parole in dialetto, proverbi, poesie e filastrocche.",
        icon: BookA,
        state: "available",
        visibility: "primary",
        keywords: "dialetto dizionario glossario parole etimologia detti proverbi filastrocche poesie nicastro nicastrese sambiase sambiasino sant’eufemia sant'eufemia lametino",
      },
      {
        href: "/leggende",
        label: "Leggende del Lametino",
        description: "I racconti, chi li ha raccolti e che cosa c’è davvero in quei luoghi.",
        icon: MoonStar,
        state: "available",
        visibility: "primary",
        keywords: "miti leggende fate racconti Ligea Lamo Gerlando Ingrid Zangarona Caronte Nicastro Sant’Eufemia Sambiase",
      },
      {
        href: "/sapori",
        label: "Sapori del Lametino",
        description: "Ricette con le dosi, piatti delle feste e prodotti, con le fonti.",
        icon: Utensils,
        state: "available",
        visibility: "primary",
        keywords: "rosa ammaccate granita muzzunata cucina marro aglio vino ricette fragune scirubbetta vrasciole cibo castagne clementine olio crocette capra cuzzupa grispelle pane pastilli",
      },
      {
        href: "/grammatica",
        label: "Grammatica del lametino",
        description: "Manuale, forme dialettali, esempi e corso con esercizi.",
        icon: BookOpenCheck,
        state: "available",
        visibility: "primary",
        keywords: "corso dialetto lingua verbi articoli fonetica pronuncia esercizi nicastro sambiase",
      },
      {
        href: "/poesie",
        label: "Le poesie del Lametino",
        description: "Chi erano i poeti, che mestiere facevano e i canti raccolti nel 1893.",
        icon: Feather,
        state: "available",
        visibility: "primary",
        keywords: "antologia poesia dialettale vernacolo poeti dialetto canti popolari costabile borelli galli muraca la scala agatone d’ippolito mercuri davoli",
      },
      {
        href: "/tracce",
        label: "Tracce del Lametino",
        description: "Siti, reperti, nomi e persone in ordine di tempo, dal Neolitico al Novecento, e sulla mappa.",
        icon: Layers,
        state: "available",
        visibility: "primary",
        keywords: "monumenti storia greci romani brettii bizantini arabi normanni svevi angioini aragonesi terina castello abbazia giudecca borbone",
      },
      {
        href: "/calendario-civico",
        label: "Calendario civico lametino",
        description: "Accadde oggi e tutte le date della città, mese per mese.",
        icon: CalendarDays,
        state: "available",
        visibility: "primary",
        keywords: "accadde oggi memoria storia ricorrenze fotografie nicastro sambiase sant’eufemia",
      },
      {
        href: "/preferiti",
        label: "Preferiti",
        description: "Le parole, i proverbi, le poesie e le leggende che hai salvato.",
        icon: Heart,
        state: "available",
        visibility: "primary",
        keywords: "preferito salvati salvate salvare cuore segnalibri elenco personale",
      },
      {
        href: "/atlante-mobilita",
        label: "Atlante della mobilità",
        description: "Le 18 linee urbane e i tempi di viaggio a piedi e in autobus.",
        icon: BusFront,
        state: "available",
        visibility: "primary",
        keywords: "bus isocrone orari arrivi partenze fermate stazione trasporto urbano multiservizi pedoni popolazione",
      },
      {
        href: "/lamezia-ciclabile",
        label: "Lamezia ciclabile",
        description: "Piste, pendenze, servizi in 15 minuti in bici e incidenti.",
        icon: Bike,
        state: "available",
        visibility: "primary",
        keywords: "atlante mobilità bicicletta ciclabili bici incidenti sicurezza stradale isocrone stazioni",
      },
      {
        href: "/zone",
        label: "Zone",
        description: "Quartieri e frazioni: chi ci vive, lavori, atti ed eventi. Confini del progetto, non del Comune.",
        icon: MapPinned,
        state: "available",
        visibility: "primary",
        keywords: "quartiere quartieri zona rione frazione contrada Bella Capizzaglie Savutano Scinà Barbuto Ferrantazzo Razionale Calvario Misà Canneto Chianta Anzaro Magolà Fronti Zangarona Gabella Bucolia Caronte Acquafredda San Minà Acquadauzano Serra Castagna Carrà Marinella Ginepri San Pietro Lametino centro storico residenti confini",
      },
      {
        href: "/atlante-notturno",
        label: "Lamezia di notte",
        description: "Luce notturna, traffico stimato e 30 dossier per i sopralluoghi.",
        icon: MoonStar,
        state: "available",
        visibility: "primary",
        keywords: "atlante notturno mappa illuminazione pubblica lampioni buio luce traffico strade viabilità satellite dossier",
      },
      {
        href: "/criticita-pubbliche",
        label: "Criticità pubbliche",
        description:
          "Registro di criticità documentali con fonte, stato di verifica e dati mancanti.",
        icon: ShieldAlert,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "criticita pubbliche segnalazioni verifiche fonti territorio",
      },
      {
        href: "/presidi",
        label: "Presìdi comunali",
        description: "Obblighi, scelte e controlli da verificare negli atti del Comune.",
        icon: ShieldCheck,
        state: "available",
        visibility: "primary",
        keywords: "controlli obblighi facoltà prevenzione monitoraggio",
      },
      {
        href: "/piao",
        label: "PIAO e presìdi",
        description: "Misure anticorruzione e antiriciclaggio, obiettivi e scadenze.",
        icon: FileSearch,
        state: "available",
        visibility: "secondary",
        keywords: "piano integrato attività organizzazione PIAO rischi corruttivi antiriciclaggio UIF trasparenza RPCT",
      },
      {
        href: "/monitoraggio",
        label: "Monitor civico",
        description:
          "Percorsi di verifica civica collegati a criticità, atti, progetti e luoghi.",
        icon: Telescope,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "monitoraggio civico monithon verifiche territorio",
      },
      {
        href: "/segnalazioni-luoghi",
        label: "Segnalazioni e luoghi",
        description:
          "Vista prevista per collegare segnalazioni, luoghi e stato di verifica territoriale.",
        icon: MapPinned,
        state: "planned",
        visibility: "hidden",
        hasUsefulPage: false,
        keywords: "segnalazioni luoghi mappa territorio criticita",
      },
    ],
  },
  {
    label: "Legalità",
    description:
      "Memoria civica, beni confiscati e percorsi antimafia costruiti con disciplina di fonte.",
    items: [
      {
        href: "/legalita",
        label: "Guida alle verifiche",
        description:
          "Dalle domande sui controlli ai documenti del Comune.",
        icon: Scale,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "legalita legalità memoria antimafia trasparenza storia timeline controlli presìdi verifiche",
      },
      {
        href: "/beni-confiscati",
        label: "Beni confiscati",
        description:
          "Patrimoni confiscati, geografie e riuso sociale con cautele e rinvio alle fonti.",
        icon: ShieldOff,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "beni confiscati anbsc riuso sociale antimafia",
      },
      {
        href: "/cronaca",
        label: "Cronaca di Lamezia",
        description: "Notizie dal 2025 raccolte per episodio, con fonti e sviluppi.",
        icon: FileText,
        state: "available",
        visibility: "primary",
        keywords: "cronaca rassegna episodi articoli catalogo reati furti rapine notizie fonti",
      },
      {
        href: "/legalita/trame-festival",
        label: "Trame – Festival",
        description:
          "Idee e analisi dal festival pubblicate solo con fonte e verifica redazionale.",
        icon: BookOpenCheck,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "trame festival legalita antimafia cultura",
      },
      {
        href: "/legalita/timeline",
        label: "Timeline legalità",
        description:
          "Voce legacy confluita nella sezione Legalità e memoria.",
        icon: Archive,
        state: "hidden",
        visibility: "hidden",
        canonicalHref: "/legalita",
        keywords: "timeline legalita memoria civica",
      },
    ],
  },
  {
    label: "Dati",
    description:
      "Dataset, fonti, copertura e metodo per capire cosa sappiamo e con quali limiti.",
    items: [
      {
        href: "/opendata",
        label: "Open data",
        description:
          "Cerca per tema, consulta i dati e scarica le tabelle disponibili.",
        icon: Database,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords:
          "open data opendata dati aperti dataset csv download scaricare tabelle",
      },
      {
        href: "/fonti-dati",
        label: "Fonti dati",
        description:
          "Indice delle fonti pubbliche con stato del collegamento, frequenze attese e limiti.",
        icon: BookOpen,
        state: "available",
        visibility: "primary",
        keywords: "fonti dati qualita copertura aggiornamento",
      },
      {
        href: "/stato-monitoraggio",
        label: "Stato delle fonti",
        description:
          "Verifica la copertura e la data di aggiornamento di ciascuna fonte.",
        icon: Gauge,
        state: "in_progress",
        visibility: "search_only",
        hasUsefulPage: true,
        keywords: "stato fonti monitoraggio copertura freschezza",
      },
      {
        href: "/metodologia",
        label: "Metodologia",
        description:
          "Criteri e cautele per leggere dati, indicatori, ricorrenze e assenze informative.",
        icon: BookOpen,
        state: "available",
        visibility: "primary",
        keywords: "metodologia metodo cautele indicatori",
      },
      {
        href: "/statistiche",
        label: "Statistiche",
        description:
          "Sintesi numeriche di supporto per orientare consultazione e approfondimento.",
        icon: BarChart3,
        state: "in_progress",
        visibility: "search_only",
        hasUsefulPage: true,
        keywords: "statistiche grafici numeri",
      },
      {
        href: "/sviluppatori",
        label: "API e sviluppatori",
        description:
          "Informazioni tecniche per consultare API, endpoint e risorse aperte del progetto.",
        icon: Code2,
        state: "in_progress",
        visibility: "search_only",
        hasUsefulPage: true,
        keywords: "api sviluppatori json endpoint",
      },
      {
        href: "/aggiornamenti",
        label: "Notifiche",
        description:
          "Segui gli aggiornamenti di Albo e contratti su questo dispositivo.",
        icon: Bell,
        state: "in_progress",
        visibility: "search_only",
        hasUsefulPage: true,
        keywords: "avvisi push telefono seguiti aggiornamenti",
      },
      {
        href: "/feeds",
        label: "Feed e aggiornamenti",
        description:
          "Canali tecnici per seguire pubblicazioni e aggiornamenti del monitoraggio civico.",
        icon: Rss,
        state: "in_progress",
        visibility: "search_only",
        hasUsefulPage: true,
        keywords: "feed rss atom aggiornamenti",
      },
      {
        href: "/dati-elettorali",
        label: "Dati elettorali",
        description:
          "Percorso previsto per dati elettorali pubblici verificati e scaricabili.",
        icon: BarChart3,
        state: "planned",
        visibility: "hidden",
        hasUsefulPage: false,
        keywords: "dati elettorali voti preferenze",
      },
      {
        href: "/dataset-scaricabili",
        label: "Dataset scaricabili",
        description:
          "Raccolta prevista per export consolidati e documentati.",
        icon: Database,
        state: "planned",
        visibility: "hidden",
        hasUsefulPage: false,
        keywords: "dataset scaricabili download csv json",
      },
    ],
  },
  {
    label: "Partecipa",
    description:
      "Segnalazioni, accesso ai documenti e proposte: strumenti concreti di partecipazione civica.",
    items: [
      {
        href: "/segnalazioni",
        label: "Segnalazioni",
        description:
          "Segnala un dato da verificare o consulta criticità distinguendo fatti e interpretazioni.",
        icon: Megaphone,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "segnalazioni criticita nuova segnalazione fonte verifica",
      },
      {
        href: "/accesso-civico",
        label: "Accesso civico",
        description:
          "Orientamento per richiedere documenti e dati attraverso gli strumenti di accesso civico.",
        icon: FileSearch,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "accesso civico foia richiesta documenti dati",
      },
      {
        href: "/proposte-civiche",
        label: "Proposte civiche",
        description:
          "Proposte pubbliche e pratiche replicabili raccolte con stato, fonte e limiti.",
        icon: Archive,
        state: "in_progress",
        visibility: "primary",
        hasUsefulPage: true,
        keywords: "proposte civiche archivio proposte pratiche replicabili",
      },
      {
        href: "/iscrizioni",
        label: "Iscrizioni agli aggiornamenti",
        description:
          "Preferenze per ricevere aggiornamenti civici quando i canali sono configurati.",
        icon: Rss,
        state: "in_progress",
        visibility: "search_only",
        hasUsefulPage: true,
        keywords: "iscrizioni newsletter notifiche aggiornamenti",
      },
      {
        href: "/domande",
        label: "Domande civiche",
        description:
          "Percorso di orientamento tra atti, dati e strumenti del monitoraggio civico.",
        icon: BookOpenCheck,
        state: "in_progress",
        visibility: "search_only",
        hasUsefulPage: true,
        keywords: "domande civiche orientamento",
      },
      {
        href: "/archivio-proposte",
        label: "Archivio proposte",
        description:
          "Nome legacy della sezione Proposte civiche.",
        icon: Archive,
        state: "hidden",
        visibility: "hidden",
        canonicalHref: "/proposte-civiche",
        keywords: "archivio proposte proposte civiche",
      },
      {
        href: "/monitoraggio/nuovo",
        label: "Nuova segnalazione",
        description:
          "Azione legacy accorpata nella sezione Segnalazioni.",
        icon: Megaphone,
        state: "hidden",
        visibility: "hidden",
        canonicalHref: "/segnalazioni",
        keywords: "nuova segnalazione crea report",
      },
    ],
  },
  {
    label: "Progetto e supporto",
    description:
      "Documentazione del progetto, assistenza, canali di contatto e informazioni tecniche.",
    items: [
      {
        href: "/guida",
        label: "Mappa del sito",
        description: "Guida pratica per orientarsi tra sezioni, fonti e strumenti.",
        icon: BookOpen,
        state: "available",
        visibility: "search_only",
        keywords: "mappa sito guida aiuto centro guida indice sezioni navigazione",
      },
      {
        href: "/novita",
        label: "Novità",
        description:
          "Sezioni nuove e aggiunte al sito, con le proposte in arrivo.",
        icon: GitBranch,
        state: "available",
        visibility: "search_only",
        keywords:
          "novita aggiornamenti sviluppi roadmap changelog release versioni in arrivo",
      },
      {
        href: "/note-legali",
        label: "Note legali",
        description:
          "Avvertenze e limiti d'uso delle informazioni pubblicate dal progetto.",
        icon: Scale3D,
        state: "available",
        visibility: "search_only",
        keywords: "note legali cautele responsabilita",
      },
      {
        href: "/chi-siamo",
        label: "Chi siamo",
        description:
          "Obiettivi, natura civica e approccio documentale di Lumera.",
        icon: Users,
        state: "available",
        visibility: "search_only",
        keywords: "chi siamo progetto civico",
      },
      {
        href: "/contatti",
        label: "Contatti",
        description: "Canali di contatto relativi al progetto e al monitoraggio civico.",
        icon: Megaphone,
        state: "available",
        visibility: "search_only",
        keywords: "contatti email canali",
      },
    ],
  },
];

function withRouteContract(item: NavItem): NavItem {
  const contract = getPublicV0RouteContract(item.href);
  return contract
    ? {
        ...item,
        v0Status: contract.status,
        v0StatusLabel: V0_ROUTE_STATUS_LABELS[contract.status],
      }
    : item;
}

export const ALL_NAV_GROUPS: NavSection[] = RAW_NAV_GROUPS.map((group) => ({
  ...group,
  items: group.items.map(withRouteContract),
}));

const MENU_VISIBILITIES = new Set<NavItemVisibility>([
  "primary",
  "secondary",
]);

export const NAV_GROUPS: NavSection[] = ALL_NAV_GROUPS.map((group) => ({
  ...group,
  items: group.items.filter(
    (item) => MENU_VISIBILITIES.has(item.visibility) && isNavItemNavigable(item),
  ),
})).filter((group) => group.items.length > 0);

export const COMMAND_PALETTE_GROUPS: NavSection[] = ALL_NAV_GROUPS.map(
  (group) => ({
    ...group,
    items: group.items.filter(
      (item) => item.visibility !== "hidden" && isNavItemNavigable(item),
    ),
  }),
).filter((group) => group.items.length > 0);

// Keep historical names searchable while using the same public wording
// in the mobile and desktop menus, search results and directory.
const sectionLabels: Record<string, string> = {
  "/promessometro": "Programma del sindaco",
  "/amministratori": "Profili degli amministratori",
  "/interventi-locali": "Che cosa funziona altrove",
  "/macchina-comunale": "Personale e assunzioni",
  "/performance": "Risultati del Comune",
  "/stato-monitoraggio": "Stato delle fonti",
  "/legalita/trame-festival": "Trame Festival",
};

export function publicSectionLabel(href: string, label: string) {
  return sectionLabels[href] ?? label;
}

export function isSectionActive(href: string, location: string): boolean {
  const normalizedHref = normalizeSectionPath(href);
  const normalizedLocation = normalizeSectionPath(location);
  return (
    normalizedLocation === normalizedHref ||
    (normalizedHref !== "/" &&
      normalizedLocation.startsWith(`${normalizedHref}/`))
  );
}

function normalizeSectionPath(path: string): string {
  if (path === "/") return path;
  return path.replace(/\/+$/, "") || "/";
}

export function isNavItemNavigable(item: NavItem): boolean {
  return (
    item.state === "available" ||
    (item.state === "in_progress" && item.hasUsefulPage !== false)
  );
}

export function isNavItemUnavailable(item: NavItem): boolean {
  return !isNavItemNavigable(item);
}

export function isNavItemMuted(item: NavItem): boolean {
  return item.state !== "available";
}

export function getNavItemStateLabel(item: NavItem): string {
  return SECTION_STATE_SHORT_LABELS[item.state];
}

export function getCanonicalNavHref(item: NavItem): string {
  return item.canonicalHref ?? item.href;
}

export interface ActiveSection {
  group: NavSection;
  item: NavItem;
}

/**
 * Finds the navigable section whose list page exactly matches the location.
 * Search-only pages remain resolvable without being promoted to the main menu.
 */
export function findSectionByPath(location: string): ActiveSection | null {
  for (const group of COMMAND_PALETTE_GROUPS) {
    for (const item of group.items) {
      if (normalizeSectionPath(item.href) === normalizeSectionPath(location)) {
        return { group, item };
      }
    }
  }
  return null;
}
