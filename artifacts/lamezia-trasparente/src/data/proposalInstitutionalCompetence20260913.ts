import type { PublicProposal } from "./propostePubblicheCore";
import * as baseline from "./proposalInstitutionalCompetence";
import type {
  ProposalCompetenceAssessment,
  ProposalCompetenceAssessmentStatus,
  ProposalCompetentAuthority,
  ProposalInstitutionalCompetence,
} from "./proposalInstitutionalCompetence";

export type {
  ProposalAuthorityLevel,
  ProposalCompetenceAssessment,
  ProposalCompetenceAssessmentStatus,
  ProposalCompetentAuthority,
  ProposalInstitutionalCompetence,
} from "./proposalInstitutionalCompetence";

export {
  PROPOSAL_AUTHORITY_LEVELS,
  PROPOSAL_COMPETENCE_ASSESSMENT_LABELS,
  PROPOSAL_COMPETENCE_ASSESSMENT_STATUSES,
} from "./proposalInstitutionalCompetence";

const PRESIDENTE_CONSIGLIO_LAMEZIA: ProposalCompetentAuthority = {
  id: "presidente-consiglio-comunale-lamezia-terme",
  label: "Presidente del Consiglio comunale di Lamezia Terme",
  level: "municipal",
  sourceLabel:
    "Comune di Lamezia Terme — Regolamento di funzionamento del Consiglio comunale, art. 5",
  sourceUrl:
    "https://www.comune.lamezia-terme.cz.it/it/documenti_pubblici/regolamento-di-funzionamento-del-consiglio-comunale-modificato-con-deliberazione-di-consiglio-comunale-n-1-del-31-01-2025",
};

const COMUNE_LAMEZIA_POLIZIA_LOCALE: ProposalCompetentAuthority = {
  id: "comune-lamezia-terme",
  label: "Comune di Lamezia Terme",
  level: "municipal",
  sourceLabel:
    "Comune di Lamezia Terme — Comando Polizia Locale e procedura di mobilità per Istruttori Agenti di Vigilanza",
  sourceUrl:
    "https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/comando-polizia-locale",
};

const SCORDOVILLO_ID =
  "scordovillo-consiglio-aperto-trasparenza-futuro-nazionale-2026";
const POLIZIA_LOCALE_RENDA_ID =
  "polizia-locale-piano-assunzioni-h24-parco-agricolo-2026";

const SCORDOVILLO_ASSESSMENT: ProposalCompetenceAssessment = {
  status: "partially_verified",
  primaryAuthority: PRESIDENTE_CONSIGLIO_LAMEZIA,
  note:
    "L'art. 5 del Regolamento comunale vigente stabilisce che il Presidente del Consiglio convoca il Consiglio e convoca e presiede la Conferenza dei Capigruppo: questo sostiene direttamente la competenza sulla misura specifica di convocazione della seduta richiesta. La proposta comprende però anche trasparenza dei criteri abitativi, responsabilità interistituzionali e valutazioni sull'impatto sociale delle scelte collegate al superamento di Scordovillo. Queste componenti coinvolgono soggetti e competenze ulteriori che non vengono inferiti dalla materia, dal destinatario o dalle dichiarazioni dei promotori; per questo l'assessment complessivo resta parziale.",
};

const POLIZIA_LOCALE_RENDA_ASSESSMENT: ProposalCompetenceAssessment = {
  status: "partially_verified",
  primaryAuthority: COMUNE_LAMEZIA_POLIZIA_LOCALE,
  note:
    "Le fonti ufficiali comunali identificano il Comando Polizia Locale come struttura del Comune e documentano nel 2026 una procedura comunale di mobilità per quattro Istruttori Agenti di Vigilanza. Questo sostiene il coinvolgimento sostanziale del Comune nelle misure di organizzazione e reclutamento del corpo. La richiesta di Renda riguarda però un piano straordinario di assunzioni a tempo indeterminato e una più ampia copertura del servizio, che implicano programmazione del fabbisogno, vincoli finanziari e organizzazione dei turni non integralmente ricostruiti in questo run; l'assessment resta quindi parziale. Il destinatario generico indicato nella nota non viene usato come fonte della competenza.",
};


const PERRI_ORARIO_ID = "scuola-perri-pitagora-orario-sei-giorni-di-spena-2026";

const PERRI_ORARIO_ASSESSMENT: ProposalCompetenceAssessment = {
  status: "partially_verified",
  primaryAuthority: {
    id: "ic-perri-pitagora-don-milani",
    label: "Istituto Comprensivo Perri Pitagora Don Milani",
    level: "other",
    sourceLabel:
      "I.C. Perri Pitagora Don Milani — decreto del Dirigente scolastico n. 1386 del 28/08/2026, in esecuzione della delibera del Consiglio d'Istituto n. 161 del 15/12/2025",
    sourceUrl: "https://icperripitagoradonmilani.edu.it/adozione-della-settimana-corta-a-s-2026-27/",
  },
  note:
    "Il decreto ufficiale del 28 agosto 2026, anteriore alla petizione del 19 settembre, documenta il ruolo dell'istituzione scolastica nella decisione di articolare l'orario su cinque giorni, in esecuzione della precedente deliberazione del Consiglio d'Istituto. Questo sostiene una valutazione parziale della competenza organizzativa per la misura concreta; non dimostra un esame o un rigetto della petizione. La petizione chiede anche al Comune di favorire un confronto, ma non è verificato un potere comunale di modificare l'orario delle lezioni. Il Comune non è inserito come ente competente per deduzione dal destinatario.",
};

export const PROPOSAL_COMPETENCE_ASSESSMENTS: Readonly<
  Partial<Record<string, ProposalCompetenceAssessment>>
> = {
  "welfare-tavoli-permanenti-forum-terzo-settore-2025": {
    status: "partially_verified",
    primaryAuthority: {
      id: "comune-lamezia-terme",
      label: "Comune di Lamezia Terme — capofila dell’Ambito Territoriale Sociale",
      level: "municipal",
      sourceLabel: "Comune — avvisi ATS del 30 ottobre e del 24 dicembre 2026; determinazioni n. 1656 e n. 2168",
      sourceUrl: "https://comune.lamezia-terme.cz.it/it/news/2101326",
    },
    note: "L’avviso ufficiale del 30 ottobre identifica il Comune come capofila ATS e l’avviso del 24 dicembre documenta che il settore competente ha disposto l’avvio dei tavoli e pubblicato l’elenco degli ammessi. È verificato il ruolo procedurale comunale nella costituzione dei tavoli, non l’intera ripartizione delle attribuzioni nella co-programmazione dei servizi, né la competenza esclusiva. Fonte complementare: https://comune.lamezia-terme.cz.it/it/news/manifestazione-di-interesse-per-la-costituzione-dei-tavoli-tematici-permanenti . Nessuna inferenza dal destinatario o dalla materia.",
  },
"cimiteri-ampliamento-riqualificazione-lamezia-domani-2026": {
  "status": "partially_verified",
  "primaryAuthority": {
    "id": "comune-lamezia-terme",
    "label": "Comune di Lamezia Terme — Settore Servizi Manutentivi",
    "level": "municipal",
    "sourceLabel": "Comune — scheda istituzionale Settore Servizi Manutentivi",
    "sourceUrl": "https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/settore-servizi-manutentivi"
  },
  "note": "La scheda ufficiale include servizi cimiteriali e lavori tra gli ambiti del settore. Riscontro limitato all’ambito operativo comunale, non prova del potere di approvare lo studio, il finanziamento o l’ampliamento né della ripartizione con il gestore. Destinatario separato."
},
"sanita-organici-specialistica-fdi-lamezia-2026": {
  "status": "partially_verified",
  "primaryAuthority": {
    "id": "asp-catanzaro",
    "label": "ASP di Catanzaro",
    "level": "health_authority",
    "sourceLabel": "ASP — U.O. Assistenza Specialistica, Distretto del Lametino",
    "sourceUrl": "https://www.asp.cz.it/distretti-sanitari/distretto-socio-sanitario-di-lamezia-terme/assistenza-specialistica/"
  },
  "note": "La scheda ufficiale dell’U.O. documenta la gestione dei rapporti con specialisti e infermieri e il controllo delle prestazioni, a sostegno del ruolo operativo dell’ASP per la specialistica. Non accerta il potere di disporre l’aumento delle ore, le specifiche assegnazioni o le risorse necessarie. Assessment parziale, fondato sulla fonte amministrativa e non sul destinatario. La convocazione per l’incarico di direttore di Urologia del 25 novembre precede la proposta e non ne rappresenta una risposta."
},
"una-casa-per-tutti-rifinanziamento-sunia-cgil-2026": {
  "status": "partially_verified",
  "primaryAuthority": {
    "id": "comune-lamezia-terme",
    "label": "Comune di Lamezia Terme — capofila dell’Ambito Territoriale Sociale",
    "level": "municipal",
    "sourceLabel": "Comune — avviso Una Casa per Tutti, 15 dicembre 2026",
    "sourceUrl": "https://comune.lamezia-terme.cz.it/it/news/avviso-pubblico-una-casa-per-tutti-2097235"
  },
  "note": "L’avviso documenta le liquidazioni a cura dell’Ambito e la dipendenza dai successivi trasferimenti regionali. Verificato il ruolo operativo del Comune capofila e dell’Ambito per il pagamento, non il potere di rifinanziare la misura né le competenze sul recupero degli alloggi. Nessuna inferenza dal destinatario; l’avviso precede la richiesta."
},
"spesa-festivita-tari-progetto-civico-italia-2026": {
  "status": "partially_verified",
  "primaryAuthority": {
    "id": "comune-lamezia-terme",
    "label": "Comune di Lamezia Terme",
    "level": "municipal",
    "sourceLabel": "Comune — riapertura termini riduzioni TARI, 3 agosto 2026",
    "sourceUrl": "https://comune.lamezia-terme.cz.it/it/news/115171/riaperti-i-termini-di-presentazione-di-agevolazione-delle-riduzioni-tari"
  },
  "note": "L’avviso richiama la deliberazione consiliare n. 64 del 30 luglio e l’art. 23 del regolamento TARI: documenta un procedimento comunale sulle riduzioni. Non accerta la fattibilità della specifica estensione né la disponibilità o riallocabilità delle risorse delle festività. Non è una risposta alla proposta."
},
"trasporto-scolastico-accessibile-progetto-civico-italia-2026": {
  "status": "partially_verified",
  "primaryAuthority": {
    "id": "comune-lamezia-terme",
    "label": "Comune di Lamezia Terme — Settore Servizi alla Persona",
    "level": "municipal",
    "sourceLabel": "Comune di Lamezia Terme — avviso per l’assegnazione di voucher per trasporto degli alunni con disabilità, 7 dicembre 2026",
    "sourceUrl": "https://comune.lamezia-terme.cz.it/it/news/115171/avviso-pubblico-per-l-assegnazione-di-voucher-per-trasporto-degli-alunni-con-disabilita"
  },
  "note": "L’avviso ufficiale documenta il ruolo del Comune e del Settore Servizi alla Persona nella procedura di potenziamento del trasporto scolastico tramite voucher. Non stabilisce il riparto delle responsabilità per un diverso modello di erogazione diretta o personalizzata del servizio. L’avviso precede il comunicato e non costituisce risposta o recepimento; nessuna inferenza dal destinatario."
},
  "isola-ecologica-rotoli-accessi-pro-sant-eufemia-2026": {
  "status": "partially_verified",
  "primaryAuthority": {
    "id": "lamezia-multiservizi",
    "label": "Lamezia Multiservizi S.p.A.",
    "level": "other",
    "sourceLabel": "Comune di Lamezia Terme — Isola ecologica",
    "sourceUrl": "https://comune.lamezia-terme.cz.it/it/news/1645668"
  },
  "note": "La scheda ufficiale identifica Multiservizi quale gestore del centro comunale di raccolta in contrada Rotoli; il ruolo gestionale è documentato. Non acquisiti contratto di servizio e riparto delle responsabilità sulle procedure di accesso; nessuna competenza esclusiva o inferenza dal destinatario."
},
  "isola-ecologica-rotoli-organizzazione-masi-2026": {
  "status": "partially_verified",
  "primaryAuthority": {
    "id": "comune-lamezia-terme",
    "label": "Comune di Lamezia Terme",
    "level": "municipal",
    "sourceLabel": "Comune di Lamezia Terme — scheda Isola ecologica",
    "sourceUrl": "https://www.comune.lamezia-terme.cz.it/it/news/115178/isola-ecologica"
  },
  "note": "La scheda comunale documenta la titolarità comunale del centro e la gestione affidata a Lamezia Multiservizi, che pubblica gli orari del servizio (https://www.lameziamultiservizi.it/ambiente/isola-ecologica/). È verificato il coinvolgimento nella gestione del centro; non sono acquisiti contratto, standard, deleghe o riparto delle responsabilità sulle singole procedure e sui carichi di lavoro. Nessuna inferenza dal destinatario."
},
  "videosorveglianza-urbana-liberali-2026": {
    "status": "partially_verified",
    "primaryAuthority": {
      "id": "comune-lamezia-terme",
      "label": "Comune di Lamezia Terme",
      "level": "municipal",
      "sourceLabel": "Ministero dell'Interno — scheda POC Videosorveglianza urbana, Comune beneficiario",
      "sourceUrl": "https://ponlegalita.interno.gov.it/node/12020"
    },
    "note": "La scheda ministeriale individua il Comune beneficiario del progetto da 250.000 euro; lo schema DUP comunale (pp. 92 e 134, https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dup/2026-2028/dup-2026-2028.pdf#page=134) documenta il programma e la sala di controllo. Valutazione limitata al progetto comunale, non alle competenze sui pattugliamenti delle altre forze dell'ordine. Nessuna inferenza dal destinatario o prova di completamento."
  },
  "polizia-locale-mobilita-serratore-vescio-2026": {
  "status": "partially_verified",
  "primaryAuthority": {
    "id": "comune-lamezia-terme",
    "label": "Comune di Lamezia Terme — Settore Economico-Finanziario",
    "level": "municipal",
    "sourceLabel": "Comune — avviso di mobilità esterna per quattro Istruttori Agenti di Vigilanza, 11 marzo 2026",
    "sourceUrl": "https://www.comune.lamezia-terme.cz.it/it/news/mobilita-volontaria-esterna-istruttore-di-vigilanza"
  },
  "note": "L'avviso ufficiale documenta la procedura comunale ex art. 30 d.lgs. 165/2001 per quattro posti e il settore che la cura. Non stabilisce l'esito, l'autorizzazione COSFEL o la fattibilità degli altri reclutamenti. Competenza non inferita dal destinatario."
},

  "imposta-soggiorno-revisione-regolamento-masi-2026": {
    "status": "partially_verified",
    "primaryAuthority": {
      "id": "comune-lamezia-terme",
      "label": "Comune di Lamezia Terme — Consiglio comunale",
      "level": "municipal",
      "sourceLabel": "Gazzetta Ufficiale — d.lgs. 23/2011, art. 4",
      "sourceUrl": "https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticolo?art.codiceRedazionale=011G0066&art.dataPubblicazioneGazzetta=2011-03-23&art.flagTipoArticolo=0&art.idArticolo=4&art.idGruppo=0&art.idSottoArticolo=1&art.idSottoArticolo1=10&art.progressivo=0&art.versione=1"
    },
    "note": "La potestà comunale di regolamentare il tributo, comprese esenzioni e riduzioni, è documentata dall’art. 4. Non sono accertati tutti i presupposti delle modifiche concrete né la loro approvazione; distinto dalla Giunta destinataria della richiesta."
  },
  "campanella-fiorentino-riscaldamento-vescio-2026": {
    "status": "partially_verified",
    "primaryAuthority": {
      "id": "provincia-catanzaro",
      "label": "Provincia di Catanzaro",
      "level": "other",
      "sourceLabel": "Gazzetta Ufficiale — circolare del 20 agosto 1998, richiamo alla legge 23/1996, art. 3, commi 1 e 2",
      "sourceUrl": "https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticoloDefault/originario?atto.codiceRedazionale=098A7441&atto.dataPubblicazioneGazzetta=1998-08-20&atto.tipoProvvedimento=CIRCOLARE"
    },
    "note": "La normativa attribuisce alle province manutenzione e riscaldamento degli edifici delle scuole secondarie superiori. Il polo è un istituto di istruzione secondaria superiore (https://www.pololicealecampanellafiorentino.edu.it/struttura/istituto-scolastico/). Non acquisiti eventuali deleghe, contratto di gestione, causa specifica del guasto o riparto operativo dei lavori."
  },
  ...baseline.PROPOSAL_COMPETENCE_ASSESSMENTS,
  "illuminazione-bucolia-branca-raso-2026": {
    "status": "partially_verified",
    "involvedAuthorities": [
      {
        "id": "comune-lamezia-terme",
        "label": "Comune di Lamezia Terme — Ufficio Controllo di gestione delle manutenzioni",
        "level": "municipal",
        "sourceLabel": "Comune di Lamezia Terme — competenze dell’Ufficio Controllo di gestione delle manutenzioni",
        "sourceUrl": "https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/servizio-controllo-di-gestione-delle-manutenzioni"
      }
    ],
    "note": "La fonte ufficiale documenta la gestione comunale del servizio esternalizzato di illuminazione pubblica. Non dimostra la responsabilità per il guasto, il riparto contrattuale, la necessità dell’autorizzazione specifica o l’avvenuta sostituzione del palo. Nessuna autorità primaria inferita."
  },
  "piazza-mazzini-accesso-progetto-cristiano-villella-2026": {
    "status": "partially_verified",
    "primaryAuthority": {
      "id": "comune-lamezia-terme",
      "label": "Comune di Lamezia Terme — uffici comunali detentori dei documenti",
      "level": "municipal",
      "sourceLabel": "Regolamento del Consiglio comunale, art. 12, comma 1",
      "sourceUrl": "https://www.comune.lamezia-terme.cz.it/it/documenti_pubblici/regolamento-di-funzionamento-del-consiglio-comunale-modificato-con-deliberazione-di-consiglio-comunale-n-1-del-31-01-2025"
    },
    "note": "L’art. 12, comma 1, del Regolamento consiliare, verificato nel testo ufficiale a pagina 15, prevede l’accesso dei consiglieri alle informazioni in possesso degli uffici e agli atti utili al mandato. Non prova la disponibilità o consegna degli specifici elaborati né la competenza sulle scelte progettuali o sulle opere."
  },
  "imposta-soggiorno-esenzione-disabilita-nicotera-2026": {
    "status": "partially_verified",
    "primaryAuthority": {
      "id": "comune-lamezia-terme",
      "label": "Comune di Lamezia Terme — Consiglio comunale",
      "level": "municipal",
      "sourceLabel": "Gazzetta Ufficiale — d.lgs. 14 marzo 2011 n. 23, art. 4, commi 1 e 3",
      "sourceUrl": "https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticolo?art.codiceRedazionale=011G0066&art.dataPubblicazioneGazzetta=2011-03-23&art.flagTipoArticolo=0&art.idArticolo=4&art.idGruppo=0&art.idSottoArticolo=1&art.idSottoArticolo1=10&art.progressivo=0&art.versione=1"
    },
    "note": "La norma istitutiva documenta la potestà regolamentare comunale sull’imposta e la possibilità di prevedere esenzioni e riduzioni. Non accertati i requisiti della specifica misura, il testo dello schema locale o l’approvazione della modifica; assessment parziale indipendente dal destinatario."
  },
  "via-settembrini-illuminazione-pagliaro-2026": {
    "status": "partially_verified",
    "involvedAuthorities": [
      {
        "id": "comune-lamezia-terme",
        "label": "Comune di Lamezia Terme — Ufficio Controllo di gestione delle manutenzioni",
        "level": "municipal",
        "sourceLabel": "Comune di Lamezia Terme — competenze dell’Ufficio Controllo di gestione delle manutenzioni",
        "sourceUrl": "https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/servizio-controllo-di-gestione-delle-manutenzioni"
      }
    ],
    "note": "La fonte istituzionale attribuisce all’ufficio la gestione del servizio esternalizzato di illuminazione pubblica. Documenta il coinvolgimento del Comune sulla misura, non la responsabilità per il guasto o il riparto degli interventi straordinari con il gestore. Nessuna autorità primaria inferita."
  },
  "via-settembrini-illuminazione-cristiano-villella-2026": {
    status: "partially_verified",
    involvedAuthorities: [{ id: "comune-lamezia-terme", label: "Comune di Lamezia Terme — Ufficio Controllo di gestione delle manutenzioni", level: "municipal", sourceLabel: "Comune di Lamezia Terme — competenze dell'Ufficio Controllo di gestione delle manutenzioni", sourceUrl: "https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/servizio-controllo-di-gestione-delle-manutenzioni" }],
    note: "La scheda ufficiale attribuisce all'ufficio la gestione del servizio esternalizzato di pubblica illuminazione. Sostiene il coinvolgimento del Comune, non la responsabilità sullo specifico guasto o il riparto della manutenzione straordinaria con il gestore; nessuna autorità primaria inferita dal destinatario.",
  },
  "partecipate-accesso-atti-flussi-informativi-masi-2026": {
    status: "partially_verified",
    primaryAuthority: { id: "comune-lamezia-terme", label: "Comune di Lamezia Terme — uffici comunali", level: "municipal", sourceLabel: "Regolamento consiliare, art. 12, commi 1 e 4", sourceUrl: "https://www.comune.lamezia-terme.cz.it/it/documenti_pubblici/regolamento-di-funzionamento-del-consiglio-comunale-modificato-con-deliberazione-di-consiglio-comunale-n-1-del-31-01-2025" },
    involvedAuthorities: [{ id: "presidente-consiglio-comunale-lamezia-terme", label: "Presidente del Consiglio comunale di Lamezia Terme", level: "municipal", sourceLabel: "Regolamento consiliare, art. 29, comma 6", sourceUrl: "https://www.comune.lamezia-terme.cz.it/it/documenti_pubblici/regolamento-di-funzionamento-del-consiglio-comunale-modificato-con-deliberazione-di-consiglio-comunale-n-1-del-31-01-2025" }],
    note: "Art. 12 del Regolamento consiliare ufficiale: diritto di accesso alle informazioni detenute dagli uffici comunali e dagli enti e aziende dipendenti; art. 29 c. 6: il Presidente, sentita la Conferenza dei Capigruppo, fissa la discussione delle relazioni presentate dai rappresentanti. Non accertata la detenzione dei singoli atti, la portata dell'obbligo di attestazione o la disciplina di ogni società. Destinatario distinto dalla base normativa.",
  },
  "palestra-gatti-igiene-gestione-cestistica-2026": {
    status: "partially_verified",
    primaryAuthority: { id: "asp-catanzaro", label: "ASP di Catanzaro — Dipartimento di Prevenzione", level: "health_authority", sourceLabel: "ASP Catanzaro — funzioni del Dipartimento di Prevenzione", sourceUrl: "https://www.asp.cz.it/dipartimenti/dipartimento-di-prevenzione/" },
    note: "La fonte ufficiale documenta il ruolo di tutela della salute nelle attività sportive e di prevenzione sanitaria. Assessment limitato alla componente di verifica igienico-sanitaria; non prova la competenza specifica su un eventuale ordine di chiusura, né il riparto degli obblighi di pulizia e manutenzione tra Comune, gestore e utilizzatori. Non è confermato l'invio della segnalazione.",
  },
  "polo-sportivo-paralimpico-stretto-iona-2026": {
    status: "partially_verified",
    primaryAuthority: {
      id: "regione-calabria",
      label: "Regione Calabria — Giunta regionale",
      level: "regional",
      sourceLabel: "Regione Calabria — comunicato del 16 novembre 2026, approvazione della stipula del protocollo sul polo paralimpico",
      sourceUrl: "https://www.regione.calabria.it/regione-ok-giunta-a-piano-emergenza-diga-migliarite-stato-emergenza-per-bova-marina-protocollo-polo-sportivo-paralimpico-e-piano-politiche-della-famiglia/",
    },
    note: "La fonte primaria verifica il ruolo procedurale della Giunta regionale nell’approvazione della stipula di un protocollo d’intesa Regione–Ministero–CIP, ma non ne attesta la firma. Non stabilisce competenze su proprietà, lavori, gestione, appalti, sede definitiva o finanziamenti, né prova il recepimento causale della proposta di Ionà. Il destinatario della proposta non è utilizzato quale prova di competenza.",
  },
  "area-urbana-catanzaro-lamezia-governance-giovani-2026": {
    status: "partially_verified",
    primaryAuthority: {
      id: "regione-calabria",
      label: "Regione Calabria — Giunta regionale",
      level: "regional",
      sourceLabel: "Regione Calabria, comunicato ufficiale 25 marzo 2026 sulla DGR n. 112/2026 e costituzione del Tavolo di coordinamento",
      sourceUrl: "https://www.regione.calabria.it/disturbo-dello-spettro-autistico-ok-giunta-ad-avvio-di-14-centri-polivalenti/",
    },
    note: "È verificata soltanto la competenza procedurale esercitata dalla Regione nell'avvio del documento programmatico pilota d'area e nella costituzione del Tavolo di coordinamento con DGR n. 112 del 25 marzo 2026, precedente alla nota civica del 9 novembre. Non sono accertate competenze esclusive regionali sulle decisioni urbanistiche comunali, sui trasporti, sui servizi o su finanziamenti. Il destinatario della sollecitazione è registrato separatamente e non è usato come prova di competenza né di recepimento.",
  },
  [PERRI_ORARIO_ID]: PERRI_ORARIO_ASSESSMENT,
  [SCORDOVILLO_ID]: SCORDOVILLO_ASSESSMENT,
  "scordovillo-consiglio-aperto-pd-azione-per-vivere-bene-2026": {
    status: "partially_verified",
    primaryAuthority: PRESIDENTE_CONSIGLIO_LAMEZIA,
    note: "L’art. 5 del Regolamento comunale, approvato con deliberazione consiliare n. 1/2025, attribuisce al Presidente la convocazione del Consiglio. È accertata solo tale competenza procedurale; le scelte di sgombero, acquisizione e assegnazione di alloggi, inclusione e bonifica richiedono basi specifiche non acquisite. L’indicazione della Presidenza come institutionalRecipient non è utilizzata per inferire queste competenze.",
  },
  [POLIZIA_LOCALE_RENDA_ID]: POLIZIA_LOCALE_RENDA_ASSESSMENT,
};

function canonicalPublicAddressee(value?: string) {
  if (!value?.trim()) return "Non indicato";
  const [institution] = value.split(" — ");
  return institution.trim();
}

export function getProposalInstitutionalCompetence(
  proposal: Pick<PublicProposal, "id" | "institutionalRecipient">,
): ProposalInstitutionalCompetence {
  const assessment = PROPOSAL_COMPETENCE_ASSESSMENTS[proposal.id];

  if (!assessment) return baseline.getProposalInstitutionalCompetence(proposal);

  return {
    proposalId: proposal.id,
    sourceAddressee: proposal.institutionalRecipient ?? null,
    publicAddressee: canonicalPublicAddressee(proposal.institutionalRecipient),
    assessmentStatus: assessment.status as ProposalCompetenceAssessmentStatus,
    primaryAuthority: assessment.primaryAuthority,
    involvedAuthorities: assessment.involvedAuthorities ?? [],
    assessmentNote: assessment.note,
  };
}

export function hasVerifiedProposalCompetence(
  proposal: Pick<PublicProposal, "id" | "institutionalRecipient">,
) {
  return getProposalInstitutionalCompetence(proposal).assessmentStatus !==
    "not_assessed";
}