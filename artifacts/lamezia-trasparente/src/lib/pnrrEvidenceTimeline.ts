import type { PnrrViewProject } from "@/data/lameziaPnrr";
import { getRelatedMunicipalAttachment } from "@/lib/pnrrRelatedMunicipalAttachments";
import { nikeSurveyLiquidation, pnrrLiquidations } from "./pnrrSpending";

export type PnrrEvidenceDatePrecision = "day" | "year";

export type PnrrEvidenceEventKind =
  | "project_publication"
  | "project_update"
  | "opencup_generation"
  | "opencup_acquisition"
  | "municipal_attachment"
  | "municipal_notice"
  | "albo_publication"
  | "contract_award"
  | "contract_draft_approval"
  | "contract_handover"
  | "contract_signature"
  | "contract_completion"
  | "contract_advance_liquidation";

export interface PnrrEvidenceEvent {
  id: string;
  kind: PnrrEvidenceEventKind;
  date: string;
  datePrecision: PnrrEvidenceDatePrecision;
  sortTimestamp: number;
  title: string;
  sourceLabel: string;
  description: string;
  href: string | null;
}

export interface PnrrEvidenceTimeline {
  events: PnrrEvidenceEvent[];
  undatedEvidenceCount: number;
}

// Signed PDFs linked by these official notices identify the exact building
// or works CUP and acknowledge completion of those contract works. This
// evidence layer never changes the projects' imported status or funding.
const sanTeodoroCup = "C84E21000290001";
const sanTeodoroTourismNotice =
  "https://comune.lamezia-terme.cz.it/s3/3458/allegati/lavori-pubblici/avviso-ai-creditori_san-teodoro-signed-1.pdf";
const sanTeodoroTourismConference =
  "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2398-san-teodoro-lotto-1/copia_attoesecutivo_n_1770_prop_2025_3106_1.pdf";
const sanTeodoroRoadWorksCup = "C81B21003460001";
const sanTeodoroRoadWorksCig = "B8F31A5A06";
const sanTeodoroRoadWorksNotice =
  "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/avviso-ad-opponendum_signed.pdf#page=1";
const sanTeodoroRoadWorksHandover =
  "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/pinqua/2403-viabilita-interna-san-teodoro-lotto-5/verbale-di-consegna-lavori-signed_signed-pdf-2.p7m";
const sanPietroCup = "C81B21003550001";
const sanPietroSignedNotice =
  "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/lavori-pubblici/avviso-ai-creditori-san-pietro-lametino_signed.pdf#page=1";
const anzaroCup = "C81B21003510001";
const anzaroAdvanceAct =
  "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2390-anzaro/copia_attoesecutivo_n_1336_prop_2025_2213_1.pdf";
const rendaCup = "C88C22000350006";
const rendaReportingDecision =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/290202?p_p_state=pop_up";
const mitoioCup = "C81B21003560001";
const mitoioDocuments =
  "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/pinqua/2386-mitoio/";
const mitoioAward = mitoioDocuments + "impegno-spesa-e-presa-d-atto-dell-aq3-lamezia-terme-3-cup-c81b21003560001.pdf";
const mitoioLandscapeCosts = mitoioDocuments + "liquidazione-spese-istruttorie-autorizzazione-paesaggistica.pdf";
const piuServiziCup = "C81B21003520001";
const piuServiziDocuments =
  "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2388-piu-servizi-al-territorio/";
const piuServiziAward = piuServiziDocuments + "attopubblicato_2023_3_1314.pdf";
const piuServiziDraft = piuServiziDocuments + "copia_attoesecutivo_n_577_prop_2025_1131_1.pdf";
const nikeBuildingCup = "C86F24000150006";
const nikeCouncilAct =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/290771?p_p_state=pop_up";
const creditorNoticeByCup = new Map([
  [nikeBuildingCup, { date: "2026-12-04", href: "https://comune.lamezia-terme.cz.it/it/news/2094442" }],
  ["C86F24000180006", { date: "2026-11-04", href: "https://www.comune.lamezia-terme.cz.it/it/news/2073407" }],
  ["C81B21003510001", { date: "2026-12-04", href: "https://comune.lamezia-terme.cz.it/it/news/avviso-ai-creditori-intervento-di-riqualificazione-quartiere-anzaro-pnrr-m5c2i2-3-pinqua" }],
  [piuServiziCup, { date: "2026-12-04", href: "https://comune.lamezia-terme.cz.it/it/news/avviso-ai-creditori-intervento-di-piu-servizi-al-territorio-pnrr-m5c2i2-3-pinqua" }],
  [sanPietroCup, { date: "2026-11-04", href: "https://www.comune.lamezia-terme.cz.it/it/news/2073453" }],
  [sanTeodoroCup, { date: "2026-12-07", href: "https://comune.lamezia-terme.cz.it/it/news/2094885" }],
]);

// The dates below are explicitly reported as “CONSEGNA LAVORI” in the
// signed notices, not inferred from the notice or contract signature date.
const contractHandoverByCup = new Map([
  [sanPietroCup, { date: "2025-08-27", cig: "A015882CCD", href: sanPietroSignedNotice }],
  ["C81B21003510001", {
    date: "2025-04-24",
    cig: "A01B55677B",
    href: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso-ai-creditori-riqualificazione-quartiere-anzaro_signed.pdf",
  }],
  [piuServiziCup, {
    date: "2025-10-24",
    cig: "A0187A63A4",
    href: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso-ai-creditori-piu-servizi-al-territorio_signed.pdf",
  }],
]);

function parseExactDate(value: string | null | undefined) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return {
    date: value,
    sortTimestamp: parsed.getTime(),
  };
}

function parseYear(value: number | null | undefined) {
  if (value == null || !Number.isInteger(value) || value < 1900 || value > 2200)
    return null;
  return {
    date: String(value),
    sortTimestamp: Date.UTC(value, 0, 1),
  };
}

function eventIdentity(event: PnrrEvidenceEvent) {
  return [
    event.date,
    event.href ?? "",
    event.kind,
    event.title.trim().toLocaleLowerCase("it-IT"),
  ].join("|");
}

// Match the exact file, including its query. Only the two municipal hosts
// and the page fragment can differ between a citation and the attachment.
function attachmentKey(url: string) {
  return url
    .replace(/^https:\/\/www\.comune\.lamezia-terme\.cz\.it\//, "https://comune.lamezia-terme.cz.it/")
    .replace(/#page=\d+$/, "");
}

export function buildPnrrEvidenceTimeline(
  project: PnrrViewProject,
): PnrrEvidenceTimeline {
  const eventsByIdentity = new Map<string, PnrrEvidenceEvent>();
  let undatedEvidenceCount = 0;

  const add = (event: PnrrEvidenceEvent) => {
    const identity = eventIdentity(event);
    if (!eventsByIdentity.has(identity)) eventsByIdentity.set(identity, event);
  };

  const publishedAt = parseExactDate(project.publishedAt);
  if (publishedAt) {
    add({
      id: `project-publication-${project.key}`,
      kind: "project_publication",
      ...publishedAt,
      datePrecision: "day",
      title: "Pubblicazione della scheda progetto",
      sourceLabel:
        project.dataOrigin === "runtime-api"
          ? "Fonte progetto PNRR"
          : "Comune di Lamezia Terme",
      description:
        "Data di pubblicazione esposta nei metadati della scheda; non indica l'avvio dei lavori.",
      href: project.url ?? project.projectSourceUrl ?? null,
    });
  }

  const lastUpdatedAt = parseExactDate(project.lastUpdatedAt);
  if (lastUpdatedAt) {
    add({
      id: `project-update-${project.key}`,
      kind: "project_update",
      ...lastUpdatedAt,
      datePrecision: "day",
      title: "Aggiornamento della scheda progetto",
      sourceLabel: "Fonte progetto PNRR",
      description:
        "Data di aggiornamento dichiarata dalla fonte del progetto; non certifica una variazione dello stato dei lavori.",
      href: project.projectSourceUrl ?? project.url ?? null,
    });
  }

  const openCupGeneratedAt = parseExactDate(project.openCup?.generated_at);
  if (openCupGeneratedAt && project.openCup) {
    add({
      id: `opencup-generation-${project.key}`,
      kind: "opencup_generation",
      ...openCupGeneratedAt,
      datePrecision: "day",
      title: "Data di generazione esposta da OpenCUP",
      sourceLabel: "OpenCUP",
      description:
        "Riferimento anagrafico del sistema CUP; non rappresenta l'avvio o l'avanzamento dell'intervento.",
      href: project.openCup.source_url,
    });
  }

  const openCupAcquiredAt = parseExactDate(
    project.openCupAcquisition?.acquired_at,
  );
  if (openCupAcquiredAt) {
    add({
      id: `opencup-acquisition-${project.key}`,
      kind: "opencup_acquisition",
      ...openCupAcquiredAt,
      datePrecision: "day",
      title: "Acquisizione del corredo OpenCUP",
      sourceLabel: "Pipeline automatica OpenCUP",
      description:
        "Data tecnica di acquisizione dei dati: non indica avanzamento fisico, amministrativo o finanziario.",
      href: project.openCup?.source_url ?? null,
    });
  }

  const contractHandover = contractHandoverByCup.get(project.cup ?? "");
  if (contractHandover) {
    add({
      id: `contract-handover-${project.cup}`,
      kind: "contract_handover",
      date: contractHandover.date,
      sortTimestamp: Date.parse(contractHandover.date),
      datePrecision: "day",
      title: "Consegna dei lavori",
      sourceLabel: "Comune di Lamezia Terme · avviso firmato",
      description: `L’avviso ai creditori riporta la data di consegna dei lavori per il contratto specifico CIG ${contractHandover.cig}. Questa non è la data di fine lavori, di collaudo o di apertura al pubblico.`,
      href: contractHandover.href,
    });
  }

  if (project.cup === nikeBuildingCup) {
    const act = nikeSurveyLiquidation;
    const gross = act.amount.toLocaleString("it-IT", { minimumFractionDigits: 2 });
    add({
      id: "albo-nike-survey-2026-4080",
      kind: "albo_publication",
      date: act.date,
      sortTimestamp: Date.parse(act.date),
      datePrecision: "day",
      title: "Disposta la liquidazione per indagini e rilievi di progettazione",
      sourceLabel: act.source,
      description: `${gross} € IVA inclusa per rilievo topografico, sondaggi geologici e prove di laboratorio (CIG B4A8CE6CE1). È una spesa per servizi, non un SAL dei lavori. L’atto non attesta l’avvenuto pagamento.`,
      href: act.url,
    });

    // The signed Giunta act (p. 3) recites these building milestones
    // separately from the municipal exterior project it approves (pp. 4–5).
    const addNikeEvent = (
      kind: "contract_handover" | "contract_signature",
      date: string,
      title: string,
      description: string,
    ) => add({
      id: `nike-building-${kind}`,
      kind,
      date,
      sortTimestamp: Date.parse(date),
      datePrecision: "day",
      title,
      sourceLabel: "Comune di Lamezia Terme · delibera di Giunta 303/2026, pag. 3",
      description,
      href: nikeCouncilAct,
    });
    addNikeEvent(
      "contract_handover", "2025-06-17", "Consegna dei lavori in via d’urgenza",
      "La delibera riporta la consegna dei lavori dell’edificio prima della stipula del contratto. Non riguarda le opere esterne né l’apertura del nido.",
    );
    addNikeEvent(
      "contract_signature", "2026-02-06", "Stipula del contratto per l’edificio",
      "La delibera riporta il contratto repertorio 21934, stipulato il 6 febbraio e registrato il 9 febbraio 2026. Non è il contratto delle opere esterne.",
    );
  }

  if (project.cup === anzaroCup) {
    // R.G. 1336 records two distinct dates for the same specific CIG.
    const sourceLabel = "Comune di Lamezia Terme · determina R.G. 1336/2025";
    const signatureDate = "2025-04-22";
    add({
      id: "contract-signature-anzaro-A01B55677B",
      kind: "contract_signature",
      date: signatureDate,
      sortTimestamp: Date.parse(signatureDate),
      datePrecision: "day",
      title: "Stipula del contratto",
      sourceLabel,
      description: "La determina riporta la stipula del contratto specifico CIG A01B55677B. La consegna dei lavori ha una data distinta.",
      href: anzaroAdvanceAct + "#page=4",
    });
    const advanceDate = "2025-07-30";
    add({
      id: "contract-advance-anzaro-A01B55677B",
      kind: "contract_advance_liquidation",
      date: advanceDate,
      sortTimestamp: Date.parse(advanceDate),
      datePrecision: "day",
      title: "Disposta la liquidazione dell’anticipo contrattuale",
      sourceLabel,
      description: "La determina, iscritta al Registro generale il 30 luglio, dispone la liquidazione di 941.483,69 € IVA inclusa per il CIG A01B55677B. Non è un SAL né il saldo dei lavori e non attesta l’avvenuto pagamento.",
      href: anzaroAdvanceAct + "#page=6",
    });
    const sal4Date = "2026-12-17";
    add({
      id: "municipal-liquidation-sal4-anzaro-A01B55677B",
      kind: "municipal_attachment",
      date: sal4Date,
      sortTimestamp: Date.parse(sal4Date),
      datePrecision: "day",
      title: "Disposta la liquidazione del SAL n. 4",
      sourceLabel: "Comune di Lamezia Terme · determina R.G. 2111/2026",
      description: "Per il CIG A01B55677B la determina dispone la liquidazione di 618.903,88 € IVA inclusa per il SAL n. 4 dei lavori, sulla base del certificato del 30 novembre 2026. Dispone inoltre, separatamente, la liquidazione di 62.873,21 € IVA inclusa per il supporto alla progettazione. L’atto non attesta l’avvenuto pagamento, il collaudo o il saldo finale dei lavori.",
      href: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/294701?p_p_state=pop_up",
    });
  }

  if (project.cup === sanTeodoroCup) {
    const conferenceDate = "2025-10-17";
    add({
      id: "municipal-conference-san-teodoro-tourism-rg1770",
      kind: "municipal_attachment",
      date: conferenceDate,
      sortTimestamp: Date.parse(conferenceDate),
      datePrecision: "day",
      title: "Conclusa la conferenza dei servizi del Lotto 1",
      sourceLabel: "Comune di Lamezia Terme · determina R.G. 1770/2025",
      description: "La determina chiude con esito positivo la conferenza dei servizi del progetto di accoglienza turistica. Non comporta un impegno di spesa e non prova l’avvio dei lavori.",
      href: sanTeodoroTourismConference + "#page=6",
    });
    const signatureDate = "2025-12-24";
    add({
      id: "contract-signature-san-teodoro-tourism-A01D5289C5",
      kind: "contract_signature",
      date: signatureDate,
      sortTimestamp: Date.parse(signatureDate),
      datePrecision: "day",
      title: "Stipula del contratto per un immobile",
      sourceLabel: "Comune di Lamezia Terme · avviso ai creditori firmato",
      description: "L’avviso riporta la stipula del contratto CIG A01D5289C5, repertorio 167363, per l’immobile di foglio 9, particella 85. La registrazione è del 29 dicembre 2025; l’atto non attesta la consegna né la stipula per tutto il lotto.",
      href: sanTeodoroTourismNotice + "#page=1",
    });
  }

  if (project.cup === rendaCup) {
    const reportingDate = "2026-12-07";
    add({
      id: "municipal-reporting-renda-rg1975",
      kind: "municipal_attachment",
      date: reportingDate,
      sortTimestamp: Date.parse(reportingDate),
      datePrecision: "day",
      title: "Il Comune approva la rendicontazione finale",
      sourceLabel: "Comune di Lamezia Terme · determina R.G. 1975/2026",
      description: "Il dispositivo approva la rendicontazione per il CUP del Renda. La relazione allegata riporta in intestazione un CUP diverso, associato allo stadio Rocco Riga: il riscontro contabile resta da chiarire. La determina non attesta l’accettazione da parte dell’ente competente né l’apertura al pubblico.",
      href: rendaReportingDecision,
    });
  }

  if (project.cup === mitoioCup) {
    const awardDate = "2023-12-06";
    add({
      id: "contract-municipal-award-A020F9C675",
      kind: "contract_award",
      date: awardDate,
      sortTimestamp: Date.parse(awardDate),
      datePrecision: "day",
      title: "Affidamento dell’appalto integrato",
      sourceLabel: "Comune di Lamezia Terme · determina R.G. 1306/2023",
      description: "La determina dispone l’affidamento per 4.130.439,22 € complessivi, inclusi oneri e IVA, per progettazione, indagini e lavori (CIG specifico A020F9C675, distinto dall’accordo quadro). L’atto prevede verifiche sui requisiti e non attesta stipula, consegna o pagamento.",
      href: mitoioAward + "#page=7",
    });
    const landscapeCostsDate = "2025-04-08";
    add({
      id: "municipal-landscape-review-costs-mitoio-rg508",
      kind: "municipal_attachment",
      date: landscapeCostsDate,
      sortTimestamp: Date.parse(landscapeCostsDate),
      datePrecision: "day",
      title: "Liquidazione per l’istruttoria paesaggistica",
      sourceLabel: "Comune di Lamezia Terme · determina R.G. 508/2025",
      description: "Il Comune dispone la liquidazione di 300 € per la richiesta del parere paesaggistico alla Provincia di Catanzaro. L’atto non attesta il rilascio del parere o l’avvenuto pagamento; non riguarda un avanzamento dei lavori.",
      href: mitoioLandscapeCosts + "#page=5",
    });
  }

  if (project.cup === piuServiziCup && contractHandover) {
    // The municipal determinations refer to the specific CIG. The signed
    // notice gives the signature and handover on different dates.
    const addContractEvent = (
      suffix: string,
      kind: PnrrEvidenceEventKind,
      date: string,
      title: string,
      sourceLabel: string,
      description: string,
      href: string,
    ) => add({
      id: `contract-${suffix}-${contractHandover.cig}`,
      kind,
      date,
      sortTimestamp: Date.parse(date),
      datePrecision: "day",
      title,
      sourceLabel,
      description,
      href,
    });
    addContractEvent(
      "municipal-award",
      "contract_award",
      "2023-12-07",
      "Affidamento dell’appalto integrato",
      "Comune di Lamezia Terme · determina R.G. 1314/2023",
      "La determina iscritta al Registro generale il 7 dicembre affida progettazione, indagini e lavori per 7.849.415,16 € complessivi, inclusi oneri e IVA (CIG A0187A63A4). L’importo dell’affidamento è distinto dal quadro economico del progetto e non attesta un pagamento.",
      piuServiziAward + "#page=8",
    );
    addContractEvent(
      "draft-approval",
      "contract_draft_approval",
      "2025-04-23",
      "Approvato il nuovo schema di contratto",
      "Comune di Lamezia Terme · determina R.G. 577/2025",
      "Il Comune approva lo schema per il contratto specifico CIG A0187A63A4. L’approvazione dello schema non è la stipula.",
      piuServiziDraft + "#page=6",
    );
    addContractEvent(
      "signature",
      "contract_signature",
      "2025-04-24",
      "Stipula del contratto",
      "Comune di Lamezia Terme · avviso firmato",
      "L’avviso ai creditori riporta la stipula del contratto specifico CIG A0187A63A4, repertorio 166568. La consegna dei lavori ha una data distinta.",
      contractHandover.href + "#page=1",
    );
  }

  const creditorNotice = creditorNoticeByCup.get(project.cup ?? "");
  if (creditorNotice) {
    const isSanTeodoro = project.cup === sanTeodoroCup;
    add({
      id: `municipal-creditor-notice-${project.cup}`,
      kind: "municipal_notice",
      date: creditorNotice.date,
      sortTimestamp: Date.parse(creditorNotice.date),
      datePrecision: "day",
      title: "Pubblicazione dell’avviso ai creditori",
      sourceLabel: "Comune di Lamezia Terme",
      description: isSanTeodoro
        ? "Il responsabile del procedimento prende atto dell’ultimazione dei lavori su un solo immobile (foglio 9, particella 85; CIG A01D5289C5), non dell’intero lotto. La data indicata è quella dell’avviso sul sito del Comune, non quella di fine lavori. Per le richieste documentate, l’avviso rimanda a 15 giorni dalla pubblicazione all’Albo; non attesta collaudo, saldo o apertura al pubblico."
        : project.cup === sanPietroCup
          ? "Il responsabile del procedimento prende atto dell’ultimazione dei lavori del contratto specifico CIG A015882CCD. Il 4 novembre è la data di pubblicazione sul sito del Comune, non quella di fine lavori. L’avviso non attesta collaudo, saldo o apertura al pubblico."
          : "Il responsabile del progetto prende atto dell’ultimazione dei lavori del contratto. L’avviso indica 15 giorni dalla pubblicazione per presentare richieste documentate. La data qui indicata è quella di pubblicazione sul sito comunale: l’avviso non attesta la data esatta di fine lavori, il collaudo, il saldo o l’apertura al pubblico.",
      href: creditorNotice.href,
    });
  }

  if (project.cup === sanTeodoroRoadWorksCup) {
    // All four milestones concern the same specific works CIG, not the
    // framework or other contracts included in the dossier for this CUP.
    const addRoadWorksEvent = (
      kind: PnrrEvidenceEventKind,
      date: string,
      title: string,
      description: string,
      href: string,
      sourceLabel = "Comune di Lamezia Terme · avviso firmato",
    ) => add({
      id: `${kind}-${sanTeodoroRoadWorksCig}`,
      kind,
      date,
      sortTimestamp: Date.parse(date),
      datePrecision: "day",
      title,
      sourceLabel,
      description,
      href,
    });
    addRoadWorksEvent(
      "contract_handover", "2025-11-17", "Consegna dei lavori in via d’urgenza",
      "Il verbale indica il 17 novembre 2025 per la consegna in via d’urgenza dei lavori del lotto 5 (CIG B8F31A5A06), prima della stipula. L’allegato firmato è in formato .p7m.",
      sanTeodoroRoadWorksHandover, "Comune di Lamezia Terme · verbale di consegna",
    );
    addRoadWorksEvent(
      "contract_signature", "2026-02-24", "Stipula del contratto",
      "L’avviso riporta la stipula del contratto specifico CIG B8F31A5A06, repertorio 7893. La consegna in via d’urgenza è precedente.",
      sanTeodoroRoadWorksNotice,
    );
    addRoadWorksEvent(
      "contract_completion", "2026-08-10", "Ultimazione dei lavori del lotto 5",
      "Il responsabile del procedimento indica il 10 agosto come data di ultimazione dei lavori del CIG B8F31A5A06. L’avviso non attesta collaudo, saldo o apertura al pubblico.",
      sanTeodoroRoadWorksNotice,
    );
    addRoadWorksEvent(
      "municipal_notice", "2026-10-22", "Pubblicazione dell’avviso ai creditori",
      "La data è quella della pubblicazione sul sito comunale. L’avviso riguarda soltanto la viabilità interna del lotto 5, non gli altri lotti di San Teodoro.",
      "https://www.comune.lamezia-terme.cz.it/it/news/2059188",
      "Comune di Lamezia Terme",
    );
  }

  if (project.cup === sanPietroCup) {
    const signatureDate = "2025-04-24";
    add({
      id: "contract-signature-A015882CCD",
      kind: "contract_signature",
      date: signatureDate,
      sortTimestamp: Date.parse(signatureDate),
      datePrecision: "day",
      title: "Stipula del contratto",
      sourceLabel: "Comune di Lamezia Terme · avviso firmato",
      description: "L’avviso ai creditori riporta la stipula del contratto specifico CIG A015882CCD, repertorio 166569. La consegna dei lavori ha una data distinta.",
      href: sanPietroSignedNotice,
    });
    const date = "2026-12-10";
    add({
      id: "albo-san-pietro-lametino-2026-4043",
      kind: "albo_publication",
      date,
      sortTimestamp: Date.parse(date),
      datePrecision: "day",
      title: "Disposta la liquidazione di due stati di avanzamento · determina n. 1999",
      sourceLabel: "Albo Pretorio · pubblicazione 2026/4043",
      description:
        "Il Comune dispone la liquidazione di 64.816,16 € IVA inclusa per il SAL 2 delle infrastrutture (stralcio 3) e il SAL 1 delle aree verdi (stralcio 4). L’atto riguarda queste due fasi e non prova l’avvenuto pagamento, il collaudo o la fine dell’intervento.",
      href: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/291879?p_p_state=pop_up",
    });
  }

  const liquidations = new Map(
    pnrrLiquidations
      .filter((act) => act.cup === project.cup)
      .map((act) => [attachmentKey(act.url), act]),
  );
  for (const [index, attachment] of project.attachments.entries()) {
    if (getRelatedMunicipalAttachment(project.cup, attachment.url)) continue;
    if (project.cup === sanTeodoroRoadWorksCup && attachment.url === sanTeodoroRoadWorksHandover) continue;
    // Precise events replace only the matching timeline attachments.
    if (project.cup === anzaroCup && attachment.url === anzaroAdvanceAct) continue;
    if (
      project.cup === sanTeodoroCup &&
      attachmentKey(attachment.url) === attachmentKey(sanTeodoroTourismConference)
    ) continue;
    if (
      project.cup === mitoioCup &&
      [mitoioAward, mitoioLandscapeCosts].some((url) => attachmentKey(url) === attachmentKey(attachment.url))
    ) continue;
    if (project.cup === piuServiziCup && (attachment.url === piuServiziAward || attachment.url === piuServiziDraft)) continue;
    const act = liquidations.get(attachmentKey(attachment.url));
    if (act) {
      const amount = act.amount.toLocaleString("it-IT", { minimumFractionDigits: 2 });
      add({
        id: `municipal-liquidation-${project.key}-${index}`,
        kind: "municipal_attachment",
        date: act.date,
        datePrecision: "day",
        sortTimestamp: Date.parse(act.date),
        title: `Liquidazione · ${act.scope}`,
        sourceLabel: act.source,
        description: `${amount} € IVA inclusa ove dovuta. L’atto non prova l’avvenuto pagamento.`,
        href: act.url,
      });
      continue;
    }
    const exactDate = parseExactDate(attachment.documentDate);
    const yearDate = exactDate ? null : parseYear(attachment.documentYear);
    const parsedDate = exactDate ?? yearDate;
    if (!parsedDate) {
      undatedEvidenceCount += 1;
      continue;
    }

    add({
      id: `municipal-attachment-${project.key}-${index}`,
      kind: "municipal_attachment",
      ...parsedDate,
      datePrecision: exactDate ? "day" : "year",
      title: attachment.title,
      sourceLabel: attachment.phaseLabel,
      description: exactDate
        ? "Data individuata nel titolo o nel nome del documento comunale."
        : "È disponibile soltanto l'anno individuato nel titolo o nel nome del file; l'ordine interno all'anno non è determinabile.",
      href: attachment.url,
    });
  }

  for (const document of project.documents) {
    if (project.cup === nikeBuildingCup && document.publicId === "albo-2026-4080") continue;
    const publicationDate = parseExactDate(document.pubStart);
    if (!publicationDate) {
      undatedEvidenceCount += 1;
      continue;
    }

    add({
      id: `albo-publication-${project.key}-${document.publicId || document.id}`,
      kind: "albo_publication",
      ...publicationDate,
      datePrecision: "day",
      title: document.oggetto,
      sourceLabel: `Albo Pretorio · ${document.tipologia}`,
      description:
        "Data di pubblicazione nell'Albo Pretorio del documento collegato tramite CUP.",
      href: document.publicId
        ? `/albo/${encodeURIComponent(document.publicId)}`
        : null,
    });
  }

  for (const linkedContract of project.linkedContracts) {
    const awardDate = parseExactDate(linkedContract.contract.awardDate);
    if (!awardDate) {
      undatedEvidenceCount += 1;
      continue;
    }

    add({
      id: `contract-award-${project.key}-${linkedContract.contract.id}`,
      kind: "contract_award",
      ...awardDate,
      datePrecision: "day",
      title: linkedContract.contract.title,
      sourceLabel: "Contratti pubblici",
      description: `Affidamento collegato esclusivamente tramite ${linkedContract.relationKey} ${linkedContract.relationValue}.`,
      href: `/contratti/${linkedContract.contract.id}`,
    });
  }

  const events = Array.from(eventsByIdentity.values()).sort((left, right) => {
    if (right.sortTimestamp !== left.sortTimestamp)
      return right.sortTimestamp - left.sortTimestamp;
    if (left.datePrecision !== right.datePrecision)
      return left.datePrecision === "day" ? -1 : 1;
    return left.title.localeCompare(right.title, "it-IT");
  });

  return { events, undatedEvidenceCount };
}
