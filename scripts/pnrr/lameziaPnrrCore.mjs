import { createHash } from "node:crypto";

export const COMUNE_PNRR_INDEX_URL =
  "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr";
export const COMUNE_PNRR_ORIGIN = "https://www.comune.lamezia-terme.cz.it";
export const OPENCUP_PROJECT_BASE_URL =
  "https://www.opencup.gov.it/portale/it/web/opencup/home/progetto/-/cup";

const PUBLIC_FETCH_FAILURES = new Map([
  ["ENOTFOUND", "DNS name not found"],
  ["EAI_AGAIN", "temporary DNS failure"],
  ["ECONNREFUSED", "connection refused"],
  ["ECONNRESET", "connection reset"],
  ["ETIMEDOUT", "connection timed out"],
  ["UND_ERR_CONNECT_TIMEOUT", "connection timed out"],
  ["UND_ERR_HEADERS_TIMEOUT", "response headers timed out"],
  ["UND_ERR_BODY_TIMEOUT", "response body timed out"],
  ["CERT_HAS_EXPIRED", "TLS certificate expired"],
  ["UNABLE_TO_VERIFY_LEAF_SIGNATURE", "TLS certificate verification failed"],
  ["SELF_SIGNED_CERT_IN_CHAIN", "TLS certificate verification failed"],
  ["ERR_TLS_CERT_ALTNAME_INVALID", "TLS hostname verification failed"],
]);

export function pnrrFetchFailureLabel(error) {
  if (error?.name === "TimeoutError") return "request timed out";
  if (error?.name === "AbortError") return "request aborted";
  for (const code of [error?.cause?.code, error?.code]) {
    const label = PUBLIC_FETCH_FAILURES.get(code);
    if (label) return `${label} (${code})`;
  }
  return "unclassified fetch failure";
}

export function pnrrShouldRetryHttpStatus(status) {
  return status === 408 || status === 429 || (status >= 500 && status <= 599);
}

const CUP_RE = /\b[A-Z][0-9]{2}[A-Z][0-9]{11}\b/g;
const MISSION_RE = /\bM[1-7]\s*C[0-9]+(?:\s*I\s*[0-9]+(?:\.[0-9]+)*)?/gi;
const EXPLICIT_PNRR_RE =
  /\bPNRR\b|\bP\s*\.\s*N\s*\.\s*R\s*\.\s*R\s*\.?\b|NEXT[\s-]?GENERATION|\bM[1-7]\s*C[0-9]+(?:\s*I\s*[0-9]+(?:\.[0-9]+)*)?/i;
const ITALIAN_MONTHS = new Map([
  ["gen", 1],
  ["feb", 2],
  ["mar", 3],
  ["apr", 4],
  ["mag", 5],
  ["giu", 6],
  ["lug", 7],
  ["ago", 8],
  ["set", 9],
  ["ott", 10],
  ["nov", 11],
  ["dic", 12],
]);

const WINDOWS_1252_C1 = new Map([
  [0x80, "€"],
  [0x82, "‚"],
  [0x83, "ƒ"],
  [0x84, "„"],
  [0x85, "…"],
  [0x86, "†"],
  [0x87, "‡"],
  [0x88, "ˆ"],
  [0x89, "‰"],
  [0x8a, "Š"],
  [0x8b, "‹"],
  [0x8c, "Œ"],
  [0x8e, "Ž"],
  [0x91, "‘"],
  [0x92, "’"],
  [0x93, "“"],
  [0x94, "”"],
  [0x95, "•"],
  [0x96, "–"],
  [0x97, "—"],
  [0x98, "˜"],
  [0x99, "™"],
  [0x9a, "š"],
  [0x9b, "›"],
  [0x9c, "œ"],
  [0x9e, "ž"],
  [0x9f, "Ÿ"],
]);

export const MUNICIPAL_ATTACHMENT_PHASES = Object.freeze([
  {
    id: "programme_funding",
    label: "Programmazione e finanziamento",
    description:
      "Avvisi, candidature, decreti di finanziamento, graduatorie e convenzioni.",
  },
  {
    id: "planning_authorisations",
    label: "Progettazione e autorizzazioni",
    description:
      "Progetti, studi, indagini, conferenze di servizi, pareri e nomine tecniche.",
  },
  {
    id: "procurement_contracts",
    label: "Affidamenti e contratti",
    description:
      "Gare, decisioni a contrarre, affidamenti, aggiudicazioni e subappalti.",
  },
  {
    id: "execution_spending",
    label: "Esecuzione e spesa",
    description:
      "Stati di avanzamento, liquidazioni, anticipazioni, varianti e altri atti esecutivi o contabili.",
  },
  {
    id: "completion_verification",
    label: "Collaudo e chiusura",
    description:
      "Collaudi, certificati di ultimazione o regolare esecuzione e verifiche conclusive.",
  },
  {
    id: "other",
    label: "Altri documenti",
    description:
      "Allegati il cui titolo non consente una classificazione documentale prudente.",
  },
]);

const MUNICIPAL_ATTACHMENT_PHASE_BY_ID = new Map(
  MUNICIPAL_ATTACHMENT_PHASES.map((phase) => [phase.id, phase]),
);

const MUNICIPAL_ATTACHMENT_PHASE_RULES = [
  {
    id: "completion_verification",
    pattern:
      /collaud|certificat.{0,30}(?:ultimazione|regolare esecuzione)|ultimazione lavori|fine lavori|conformita tecnica|relazione struttura ultimata|\brsu\b|\bcre\b/,
  },
  {
    id: "procurement_contracts",
    pattern:
      /affidament|aggiudicaz|(?:determina|decisione).{0,24}contrarre|indizione.{0,20}gara|procedura.{0,20}gara|subappalt|contratto|appalto/,
  },
  {
    id: "execution_spending",
    pattern:
      /liquidaz|pagament|\bsal\b|stato.{0,20}avanzamento|anticipaz|impegno.{0,16}spesa|accertamento.{0,16}entrat|perizia.{0,24}variant|assestamento.{0,20}contabile|manutenzion|consegna.{0,16}lavor|direzione.{0,16}lavor|coordinamento.{0,16}sicurezz/,
  },
  {
    id: "planning_authorisations",
    pattern:
      /progett|\bp\s*f\s*t\s*e\b|\bd\s*i\s*p\b|fattibilit|fattibit|\bconf(?:erenza)?\b.{0,18}serviz|indagin|parere|nomina.{0,12}rup|approvazione.{0,18}schema/,
  },
  {
    id: "programme_funding",
    pattern:
      /avviso|decreto.{0,24}finanziamento|finanziament|candidatur|graduatoria|ammission|ammess|istanza.{0,18}partecipazione|contribut|convenzione|coprogettazione/,
  },
];

export function decodeHtmlEntities(value) {
  return String(value ?? "")
    .replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (_, code) => {
      const numeric = code.toLowerCase().startsWith("x")
        ? Number.parseInt(code.slice(1), 16)
        : Number.parseInt(code, 10);
      return Number.isFinite(numeric) ? String.fromCodePoint(numeric) : _;
    })
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ")
    .replace(/&agrave;/gi, "à")
    .replace(/&egrave;/gi, "è")
    .replace(/&eacute;/gi, "é")
    .replace(/&igrave;/gi, "ì")
    .replace(/&ograve;/gi, "ò")
    .replace(/&ugrave;/gi, "ù")
    .replace(
      /[\u0080-\u009f]/g,
      (character) => WINDOWS_1252_C1.get(character.codePointAt(0)) ?? "",
    );
}

export function cleanHtmlText(value) {
  const cleaned = decodeHtmlEntities(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || null;
}

export function extractProjectLinks(
  indexHtml,
  baseOrigin = COMUNE_PNRR_ORIGIN,
) {
  const links = new Map();
  const pattern =
    /href\s*=\s*["']([^"']*\/it\/attuazione-misure-pnrr\/(\d+)(?:[?#][^"']*)?)["']/gi;
  let match;

  while ((match = pattern.exec(indexHtml)) !== null) {
    const sourceId = match[2];
    const url = new URL(decodeHtmlEntities(match[1]), baseOrigin);
    url.search = "";
    url.hash = "";
    links.set(sourceId, url.toString());
  }

  return Array.from(links, ([source_id, source_url]) => ({
    source_id,
    source_url,
  })).sort((left, right) => Number(left.source_id) - Number(right.source_id));
}

export function parseMunicipalPnrrProject({ sourceId, sourceUrl, html }) {
  const title = cleanHtmlText(
    /<h1[^>]*data-element=["']attuator-title["'][^>]*>([\s\S]*?)<\/h1>/i.exec(
      html,
    )?.[1],
  );
  if (!title) {
    throw new Error(
      `PNRR project ${sourceId} does not expose a readable title.`,
    );
  }

  const mission = extractLabelledField(html, ["Missione"]);
  const component = extractLabelledField(html, ["Componente"]);
  const investment = extractLabelledField(html, ["Investimento"]);
  const intervention = extractLabelledField(html, ["Intervento"]);
  const holder = extractLabelledField(html, ["Titolare"]);
  const attuatore = extractLabelledField(html, ["Soggetto Attuatore"]);
  const subAttuatore = extractLabelledField(html, [
    "Soggetto sub-Attuatore",
    "Soggetto Sub-Attuatore",
    "Soggetto sub Attuatore",
  ]);
  const cup = extractCups(extractLabelledField(html, ["CUP"]) ?? "")[0] ?? null;
  const status = extractLabelledField(html, ["Stato di avanzamento", "Stato"]);
  const startDate = parseItalianDate(
    extractLabelledField(html, ["Data di avvio", "Data avvio"]),
  );
  const endDate = parseItalianDate(
    extractLabelledField(html, [
      "Data di fine",
      "Data fine",
      "Data di conclusione",
    ]),
  );
  const publishedAt = parseItalianDate(
    /Data di [Pp]ubblicazione\s*:?\s*([0-9]{1,2}\s+[a-zA-Zàèéìòù]{3,}\.?\s+[0-9]{4})/i.exec(
      html,
    )?.[1] ?? null,
  );
  const amount = parseItalianAmount(
    sectionAfterAnchor(html, "importo-finanziato", 5_000),
  );
  const attachments = extractAttachments(
    sectionAfterAnchor(html, "atti-legislativi-e-amministrativi", 100_000),
    sourceUrl,
  );

  const project = {
    source_id: String(sourceId),
    source_url: sourceUrl,
    title,
    mission,
    component,
    investment,
    intervention,
    holder,
    attuatore,
    sub_attuatore: subAttuatore,
    cup,
    amount_eur: amount,
    status,
    start_date: startDate,
    end_date: endDate,
    published_at: publishedAt,
    attachments,
    verification_status: "official_municipal_project_page",
  };

  return {
    ...project,
    source_record_hash: sha256(stableStringify(project)),
  };
}

export function buildOpenCupProjectUrl(cup) {
  const normalizedCup = String(cup ?? "")
    .trim()
    .toUpperCase();
  if (!/^[A-Z][0-9]{2}[A-Z][0-9]{11}$/.test(normalizedCup)) {
    throw new Error(`Cannot build an OpenCUP URL for invalid CUP: ${cup}`);
  }
  return `${OPENCUP_PROJECT_BASE_URL}/${normalizedCup}`;
}

export function findNewProjectCups(projects, previousProjects = []) {
  const previousCups = new Set(
    previousProjects.map((project) => project?.cup).filter(Boolean),
  );
  return projects
    .map((project) => project?.cup)
    .filter((cup) => cup && !previousCups.has(cup))
    .sort();
}

// OpenCUP can shuffle a multi-municipality field without adding or removing
// places. Compare that one field as a multiset, but keep the accepted original
// payload, hash and timestamps. Do not normalize other source fields or repair
// invalid/empty tokens; those are substantive changes or input problems.
function isOpenCupMunicipalityReordering(previous, incoming) {
  function comparable(record) {
    if (typeof record?.location?.municipality !== "string") return null;
    const { source_record_hash: sourceHash, ...payload } = record;
    if (sourceHash !== sha256(stableStringify(payload))) return null;
    const municipalities = record.location.municipality
      .split(",")
      .map((part) => part.trim());
    if (municipalities.length < 2 || municipalities.some((part) => !part)) {
      return null;
    }
    return stableStringify({
      ...payload,
      location: { ...payload.location, municipality: municipalities.sort() },
    });
  }

  const left = comparable(previous);
  return left != null && left === comparable(incoming);
}

export function reconcileOpenCupAcquisition({
  fetchedOpenCup,
  previousOpenCup = null,
  previousAcquisition = null,
  attemptedAt,
}) {
  if (!isIsoInstant(attemptedAt)) {
    throw new Error(`Invalid OpenCUP acquisition timestamp: ${attemptedAt}`);
  }

  if (fetchedOpenCup) {
    const unchangedFreshRecord =
      previousAcquisition?.status === "fresh" &&
      isIsoInstant(previousAcquisition.acquired_at) &&
      ((/^[a-f0-9]{64}$/.test(fetchedOpenCup.source_record_hash ?? "") &&
        previousOpenCup?.source_record_hash === fetchedOpenCup.source_record_hash) ||
        isOpenCupMunicipalityReordering(previousOpenCup, fetchedOpenCup));
    return {
      opencup: unchangedFreshRecord ? previousOpenCup : fetchedOpenCup,
      opencup_acquisition: {
        status: "fresh",
        acquired_at: unchangedFreshRecord
          ? previousAcquisition.acquired_at
          : attemptedAt,
        status_observed_at:
          unchangedFreshRecord &&
          isIsoInstant(previousAcquisition.status_observed_at)
            ? previousAcquisition.status_observed_at
            : attemptedAt,
        fallback_used: false,
      },
    };
  }

  if (previousOpenCup) {
    const acquiredAt = isIsoInstant(previousAcquisition?.acquired_at)
      ? previousAcquisition.acquired_at
      : attemptedAt;
    return {
      opencup: previousOpenCup,
      opencup_acquisition: {
        status: "stale",
        acquired_at: acquiredAt,
        status_observed_at:
          previousAcquisition?.status === "stale" &&
          isIsoInstant(previousAcquisition.status_observed_at)
            ? previousAcquisition.status_observed_at
            : attemptedAt,
        fallback_used: true,
      },
    };
  }

  return {
    opencup: null,
    opencup_acquisition: {
      status: "pending",
      acquired_at: null,
      status_observed_at:
        previousAcquisition?.status === "pending" &&
        isIsoInstant(previousAcquisition.status_observed_at)
          ? previousAcquisition.status_observed_at
          : attemptedAt,
      fallback_used: false,
    },
  };
}

export function parseOpenCupProject({ cup, sourceUrl, html }) {
  const normalizedCup = String(cup ?? "")
    .trim()
    .toUpperCase();
  const expectedUrl = buildOpenCupProjectUrl(normalizedCup);
  if (sourceUrl !== expectedUrl) {
    throw new Error(`Unexpected OpenCUP source URL for ${normalizedCup}`);
  }

  const pageCup =
    /CUP:\s*(?:<[^>]+>\s*)*<strong>\s*([A-Z][0-9]{2}[A-Z][0-9]{11})\s*<\/strong>/i
      .exec(html)?.[1]
      ?.toUpperCase() ?? null;
  if (pageCup !== normalizedCup) {
    throw new Error(
      `OpenCUP page does not confirm requested CUP ${normalizedCup}`,
    );
  }

  const title = cleanHtmlText(
    /<div[^>]*id=["']resRicerca["'][\s\S]*?<h2[^>]*>([\s\S]*?)<\/h2>/i.exec(
      html,
    )?.[1],
  );
  if (!title) {
    throw new Error(`OpenCUP page ${normalizedCup} has no project title`);
  }

  const primaryDetailsEnd = html.indexOf("_callInteroperabilitaURL");
  const primaryDetails =
    primaryDetailsEnd < 0 ? html : html.slice(0, primaryDetailsEnd);
  const locationPanel = extractOpenCupPanel(html, "Localizzazione progetto");
  const holderPanel = extractOpenCupPanel(html, "Soggetto titolare");
  const classificationPanel = extractOpenCupPanel(
    html,
    "Classificazione Progetto",
  );
  const additionalPanel = extractOpenCupPanel(
    html,
    "Dati aggiuntivi del progetto",
  );
  const financialPanel = extractOpenCupPanel(html, "Dati finanziari");
  const cipessPanel = extractOpenCupPanel(html, "Dati CIPESS");

  const project = {
    source_url: sourceUrl,
    cup: normalizedCup,
    title,
    total_cost_eur: extractOpenCupAmount(html, "Totale costo previsto"),
    public_funding_eur: extractOpenCupAmount(
      html,
      "Totale Finanziamento pubblico previsto",
    ),
    decision_year: parseOpenCupInteger(
      extractOpenCupField(primaryDetails, "Anno decisione"),
    ),
    cup_status: extractOpenCupField(primaryDetails, "Stato"),
    description: extractOpenCupField(primaryDetails, "Descrizione intervento"),
    infrastructure: extractOpenCupField(
      primaryDetails,
      "Struttura/Infrastruttura oggetto dell'intervento",
    ),
    beneficiary_tax_code: extractOpenCupField(
      primaryDetails,
      "Partita IVA/Codice Fiscale beneficiario",
    ),
    reference_address: extractOpenCupField(
      primaryDetails,
      "Indirizzo o area di riferimento",
    ),
    location: {
      country: extractOpenCupField(locationPanel, "Stato"),
      macro_area: extractOpenCupField(locationPanel, "Area Geografica"),
      region: extractOpenCupField(locationPanel, "Regione"),
      province: extractOpenCupField(locationPanel, "Provincia"),
      municipality: extractOpenCupField(locationPanel, "Comune"),
    },
    holder: {
      name:
        extractOpenCupField(holderPanel, "Denominazione") ??
        extractOpenCupField(primaryDetails, "Soggetto titolare"),
      tax_code: extractOpenCupField(holderPanel, "CF/Partita IVA"),
      area: extractOpenCupField(holderPanel, "Area"),
      category: extractOpenCupField(holderPanel, "Categoria"),
      subcategory: extractOpenCupField(holderPanel, "Sotto Categoria"),
    },
    classification: {
      nature: extractOpenCupField(classificationPanel, "Classificazione"),
      typology: extractOpenCupField(classificationPanel, "Tipologia"),
      intervention_area: extractOpenCupField(
        classificationPanel,
        "Area d'intervento",
      ),
      sector: extractOpenCupField(classificationPanel, "Settore"),
      subsector: extractOpenCupField(classificationPanel, "Sottosettore"),
      category: extractOpenCupField(classificationPanel, "Categoria"),
    },
    generated_at: parseOpenCupDate(
      extractOpenCupField(additionalPanel, "Data di generazione"),
    ),
    unique_infrastructure: parseOpenCupBoolean(
      extractOpenCupField(additionalPanel, "Struttura/Infrastruttura Unica"),
    ),
    programming_instrument: extractOpenCupField(
      additionalPanel,
      "Strumento di Programmazione",
    ),
    master_cup: normalizeOpenCupCup(
      extractOpenCupField(additionalPanel, "CUP Master"),
    ),
    linked_cups_count: parseOpenCupInteger(
      extractOpenCupField(additionalPanel, "Numero di CUP collegati"),
    ),
    financial: {
      concession_or_finance_acts: parseOpenCupBoolean(
        extractOpenCupField(
          financialPanel,
          "Atti di concessione o finanza del Progetto",
        ),
      ),
      sponsorships: extractOpenCupField(financialPanel, "Sponsorizzazioni"),
      coverage: extractOpenCupField(financialPanel, "Copertura Finanziaria"),
    },
    cipess: {
      resolution_number: extractOpenCupField(cipessPanel, "N° Delibera CIPESS"),
      resolution_year: parseOpenCupInteger(
        extractOpenCupField(cipessPanel, "Anno Delibera"),
      ),
      strategic_infrastructure_law: parseOpenCupBoolean(
        extractOpenCupField(cipessPanel, "Legge Obiettivo"),
      ),
    },
    verification_status: "official_opencup_project_page",
  };

  return {
    ...project,
    source_record_hash: sha256(stableStringify(project)),
  };
}

export function parseItalianAmount(value) {
  const text = cleanHtmlText(value);
  if (!text) return null;

  const match =
    /(?:€\s*)?([0-9]{1,3}(?:\.[0-9]{3})*(?:,[0-9]{1,2})?|[0-9]+(?:,[0-9]{1,2})?)\s*(?:€|euro)?/i.exec(
      text,
    );
  if (!match) return null;

  const amount = Number(match[1].replace(/\./g, "").replace(",", "."));
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

export function parseItalianDate(value) {
  const text = cleanHtmlText(value);
  if (!text) return null;

  const match = /\b([0-9]{1,2})\s+([a-zA-Zàèéìòù]{3,})\.?\s+([0-9]{4})\b/i.exec(
    text,
  );
  if (!match) return null;

  const month = ITALIAN_MONTHS.get(match[2].slice(0, 3).toLowerCase());
  if (!month) return null;

  const day = Number(match[1]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function deriveMunicipalAttachmentMetadata({ title, url, sourceOrder }) {
  const cleanedTitle = cleanHtmlText(title) ?? "Allegato";
  const exactDate =
    parseNumericAttachmentDate(cleanedTitle) ?? parseItalianDate(cleanedTitle);
  const yearCandidates = exactDate
    ? [Number(exactDate.slice(0, 4))]
    : extractAttachmentYearCandidates(cleanedTitle);
  const documentYear = yearCandidates.length === 1 ? yearCandidates[0] : null;
  const searchableTitle = normaliseAttachmentSearchText(cleanedTitle);
  const matchedRule = MUNICIPAL_ATTACHMENT_PHASE_RULES.find((rule) =>
    rule.pattern.test(searchableTitle),
  );

  return {
    title: cleanedTitle,
    url,
    source_order: sourceOrder,
    sequence: extractAttachmentSequence(cleanedTitle),
    document_date: exactDate,
    document_year: documentYear,
    date_precision: exactDate ? "day" : documentYear ? "year" : null,
    date_basis: exactDate
      ? "title_explicit_date"
      : documentYear
        ? "title_or_filename_year"
        : null,
    phase: matchedRule?.id ?? "other",
    classification_basis: matchedRule ? "title_keyword" : "unclassified",
  };
}

export function extractCups(value) {
  const normalized = String(value ?? "")
    .toUpperCase()
    .replace(/\s+/g, " ");
  return Array.from(new Set(normalized.match(CUP_RE) ?? [])).sort();
}

export function extractMissionCodes(value) {
  const normalized = String(value ?? "").toUpperCase();
  return Array.from(
    new Set(
      Array.from(normalized.matchAll(MISSION_RE), (match) =>
        match[0].replace(/\s+/g, ""),
      ),
    ),
  ).sort();
}

export function hasExplicitPnrrMarker(value) {
  return EXPLICIT_PNRR_RE.test(String(value ?? ""));
}

export function buildAlboEvidenceArchive({
  currentSources,
  existingEvidence = [],
  officialProjectCups,
  documentManifest = null,
  reviewedDocumentAllowlist = null,
}) {
  const officialCups = new Set(officialProjectCups);
  const manifestById = new Map(
    (documentManifest?.documents ?? []).map((document) => [
      document.id,
      document,
    ]),
  );
  const allowedArchivePaths = new Set([
    ...(documentManifest?.documents ?? []).map(
      (document) => document.storage_path,
    ),
    ...(reviewedDocumentAllowlist?.documents ?? []).map(
      (document) => document.storage_path,
    ),
  ]);
  const evidenceById = new Map(
    existingEvidence.map((item) => {
      const retained = structuredClone(item);
      if (
        retained.archived_path &&
        !allowedArchivePaths.has(retained.archived_path)
      ) {
        retained.archived_path = null;
        retained.document_content_type = null;
        retained.document_size_bytes = null;
        retained.evidence_hash = hashEvidence(retained);
      }
      return [retained.id, retained];
    }),
  );
  const currentById = new Map();

  for (const source of currentSources) {
    for (const record of [
      ...(source.items ?? []),
      ...(source.excluded ?? []),
    ]) {
      if (!record?.id) continue;
      currentById.set(record.id, {
        record,
        sourceGeneratedAt: source.generated_at ?? null,
      });
    }
  }

  for (const [id, { record, sourceGeneratedAt }] of currentById) {
    // Re-evaluate every record that is still visible in the current public
    // snapshots. This removes a previously retained item when the upstream
    // public/privacy projection revokes or minimises it.
    evidenceById.delete(id);

    if (!isEligiblePublicAlboRecord(record)) continue;

    const subject = cleanHtmlText(record.subject);
    if (!subject) continue;
    const cups = extractCups(subject);
    const explicitPnrr = hasExplicitPnrrMarker(subject);
    const matchedOfficialCup = cups.some((cup) => officialCups.has(cup));
    if (!explicitPnrr && !matchedOfficialCup) continue;

    const manifest = manifestById.get(id);
    // Current source snapshots can outlive a serving authorisation, just
    // like retained evidence. Never reintroduce a revoked local PDF path.
    const archivedDocument = [record.archived_document, manifest].find(
      (document) => document?.storage_path && allowedArchivePaths.has(document.storage_path),
    ) ?? null;
    const evidence = {
      id,
      public_id: record.public_id ?? id,
      source: record.source ?? "Albo Pretorio Comune di Lamezia Terme",
      source_url: record.source_url ?? null,
      publication_number: record.publication_number ?? null,
      publication_start: record.publication_start ?? null,
      publication_end: record.publication_end ?? null,
      office: record.office ?? null,
      act_type: record.act_type ?? null,
      act_number: record.act_number ?? null,
      act_date: record.act_date ?? null,
      subject,
      cups,
      mission_codes: extractMissionCodes(subject),
      match_basis: [
        ...(explicitPnrr ? ["explicit_pnrr_marker"] : []),
        ...(matchedOfficialCup ? ["official_project_cup"] : []),
      ],
      verification_status: record.verification_status,
      public_visibility: record.public_visibility,
      privacy_risk: record.privacy_risk,
      document_url: record.document_url ?? manifest?.document_url ?? null,
      archived_path:
        archivedDocument?.storage_path ?? null,
      document_content_type:
        archivedDocument?.content_type ?? null,
      document_size_bytes:
        archivedDocument?.size_bytes ?? null,
      first_observed_at:
        record.first_observed_at ?? record.retrieved_at ?? sourceGeneratedAt,
      last_observed_at:
        record.last_observed_at ?? record.retrieved_at ?? sourceGeneratedAt,
      evidence_status: "official_albo_public_record",
    };

    evidenceById.set(id, withEvidenceHash(evidence));
  }

  return Array.from(evidenceById.values()).sort(compareEvidence);
}

export function buildStaticPnrrDataset({
  projects,
  alboEvidence,
  materializedAt,
  alboSnapshotGeneratedAt = null,
}) {
  const evidenceByCup = new Map();
  for (const evidence of alboEvidence) {
    for (const cup of evidence.cups) {
      const bucket = evidenceByCup.get(cup) ?? [];
      bucket.push(evidence.id);
      evidenceByCup.set(cup, bucket);
    }
  }

  const publicProjects = projects
    .map((project) => {
      const evidenceIds = project.cup
        ? [...new Set(evidenceByCup.get(project.cup) ?? [])]
        : [];
      return {
        ...project,
        albo_evidence_ids: evidenceIds,
      };
    })
    .sort(compareProjects);

  const linkedEvidenceIds = new Set(
    publicProjects.flatMap((project) => project.albo_evidence_ids),
  );
  const unmatchedEvidenceIds = alboEvidence
    .filter((item) => !linkedEvidenceIds.has(item.id))
    .map((item) => item.id);
  const attachmentsCount = publicProjects.reduce(
    (total, project) => total + project.attachments.length,
    0,
  );
  const attachments = publicProjects.flatMap((project) => project.attachments);
  const openCupProjects = publicProjects.filter((project) => project.opencup);
  const freshOpenCupProjects = publicProjects.filter(
    (project) => project.opencup_acquisition?.status === "fresh",
  );
  const staleOpenCupProjects = publicProjects.filter(
    (project) => project.opencup_acquisition?.status === "stale",
  );
  const pendingOpenCupProjects = publicProjects.filter(
    (project) => project.opencup_acquisition?.status === "pending",
  );

  return {
    schema_version: 4,
    metadata: {
      dataset_id: "lamezia-pnrr-static-feed",
      source: "Città di Lamezia Terme — Attuazione Misure PNRR",
      source_url: COMUNE_PNRR_INDEX_URL,
      source_type: "official_municipal_project_pages",
      materialized_at: materializedAt,
      source_index_hash: sha256(
        stableStringify(
          publicProjects.map(
            ({ source_id, source_url, source_record_hash }) => ({
              source_id,
              source_url,
              source_record_hash,
            }),
          ),
        ),
      ),
      opencup_source: "OpenCUP — Sistema CUP",
      opencup_source_url: "https://www.opencup.gov.it/portale/web/opencup/home",
      opencup_source_type: "official_public_investment_project_pages",
      opencup_source_hash: sha256(
        stableStringify(
          openCupProjects.map((project) => ({
            cup: project.cup,
            source_url: project.opencup.source_url,
            source_record_hash: project.opencup.source_record_hash,
          })),
        ),
      ),
      albo_snapshot_generated_at: alboSnapshotGeneratedAt,
      update_policy:
        "Controllo automatico ogni sei ore della sezione comunale PNRR, rilevamento dei nuovi CUP, arricchimento delle schede pubbliche OpenCUP e riconciliazione con gli output pubblici dell'Albo Pretorio; il file cambia solo quando mutano dati, stato di acquisizione o collegamenti documentali.",
      opencup_update_policy:
        "Ogni nuovo CUP comunale genera subito una scheda e avvia l'acquisizione OpenCUP. Se il corredo non è ancora disponibile resta in attesa e viene ritentato automaticamente; un errore temporaneo su un CUP già acquisito conserva l'ultimo corredo valido, marcandolo come non aggiornato.",
      reconciliation_rule:
        "Gli atti Albo sono collegati a una scheda progetto esclusivamente quando condividono lo stesso CUP normalizzato; i soli richiami testuali PNRR restano evidenze non riconciliate.",
      coverage_note:
        "Il perimetro deriva dalle schede pubblicate nella sezione PNRR del Comune e non equivale al censimento nazionale completo ReGiS/Italia Domani.",
      caveat:
        "Importi, stati e allegati descrivono quanto pubblicato nelle fonti acquisite. L'assenza di un campo o di un atto non dimostra assenza amministrativa, ritardo o criticità.",
      opencup_caveat:
        "OpenCUP descrive il corredo anagrafico della decisione di investimento registrata nel Sistema CUP. Lo stato del CUP non equivale allo stato di avanzamento dei lavori né, da solo, alla conferma del finanziamento PNRR.",
      licence_or_terms_note:
        "Il dataset civico conserva campi descrittivi, metadati di provenienza e collegamenti alle fonti ufficiali. I dati OpenCUP sono indicati dal portale come CC-BY; per il riuso degli altri documenti si applicano le condizioni indicate dalle rispettive fonti.",
    },
    attachment_taxonomy: {
      schema_version: "pnrr-attachment-phase.v1",
      order_policy:
        "Gli allegati mantengono l'ordine della scheda comunale; non viene inferita una cronologia quando il titolo non espone una data.",
      classification_policy:
        "La fase documentale è una classificazione automatica basata soltanto sul titolo dell'allegato e serve alla navigazione: non rappresenta lo stato di avanzamento del progetto.",
      date_policy:
        "La data o l'anno sono esposti solo quando compaiono esplicitamente nel titolo o nel nome del file; la precisione resta dichiarata.",
      phases: MUNICIPAL_ATTACHMENT_PHASES,
    },
    coverage: {
      projects: publicProjects.length,
      projects_with_cup: publicProjects.filter((project) => project.cup).length,
      projects_with_amount: publicProjects.filter(
        (project) => project.amount_eur != null,
      ).length,
      projects_with_opencup: openCupProjects.length,
      projects_without_opencup: publicProjects.length - openCupProjects.length,
      projects_with_opencup_fresh: freshOpenCupProjects.length,
      projects_with_opencup_stale: staleOpenCupProjects.length,
      projects_pending_opencup: pendingOpenCupProjects.length,
      projects_with_opencup_total_cost: openCupProjects.filter(
        (project) => project.opencup.total_cost_eur != null,
      ).length,
      projects_with_opencup_public_funding: openCupProjects.filter(
        (project) => project.opencup.public_funding_eur != null,
      ).length,
      projects_with_albo_evidence: publicProjects.filter(
        (project) => project.albo_evidence_ids.length > 0,
      ).length,
      municipal_attachments: attachmentsCount,
      municipal_attachments_classified: attachments.filter(
        (attachment) => attachment.phase !== "other",
      ).length,
      municipal_attachments_with_year: attachments.filter(
        (attachment) => attachment.document_year != null,
      ).length,
      municipal_attachments_with_day: attachments.filter(
        (attachment) => attachment.date_precision === "day",
      ).length,
      albo_evidence: alboEvidence.length,
      linked_albo_evidence: linkedEvidenceIds.size,
      unmatched_albo_evidence: unmatchedEvidenceIds.length,
    },
    projects: publicProjects,
    albo_evidence: alboEvidence,
    unmatched_albo_evidence_ids: unmatchedEvidenceIds,
  };
}

export function validateStaticPnrrDataset(
  dataset,
  { minimumProjects = 1 } = {},
) {
  const errors = [];
  const projects = Array.isArray(dataset?.projects) ? dataset.projects : [];
  const evidence = Array.isArray(dataset?.albo_evidence)
    ? dataset.albo_evidence
    : [];
  const evidenceIds = new Set(evidence.map((item) => item.id));
  const sourceIds = new Set();
  const cups = new Set();

  if (dataset?.schema_version !== 4) {
    errors.push("schema_version must be 4");
  }
  const attachmentPhases = new Map(
    (dataset?.attachment_taxonomy?.phases ?? []).map((phase) => [
      phase.id,
      phase,
    ]),
  );
  if (
    attachmentPhases.size !== MUNICIPAL_ATTACHMENT_PHASES.length ||
    MUNICIPAL_ATTACHMENT_PHASES.some(
      (phase) => attachmentPhases.get(phase.id)?.label !== phase.label,
    )
  ) {
    errors.push("attachment_taxonomy does not match the supported phases");
  }
  if (projects.length < minimumProjects) {
    errors.push(
      `projects must contain at least ${minimumProjects} records (found ${projects.length})`,
    );
  }

  for (const project of projects) {
    if (!project?.source_id || sourceIds.has(project.source_id)) {
      errors.push(
        `duplicate or missing project source_id: ${project?.source_id}`,
      );
    }
    sourceIds.add(project?.source_id);
    if (!project?.title?.trim()) {
      errors.push(`project ${project?.source_id} has no title`);
    }
    if (!isOfficialMunicipalProjectUrl(project?.source_url)) {
      errors.push(`project ${project?.source_id} has an unexpected source URL`);
    }
    if (project?.cup && !/^[A-Z][0-9]{2}[A-Z][0-9]{11}$/.test(project.cup)) {
      errors.push(`project ${project?.source_id} has an invalid CUP`);
    }
    if (project?.cup && cups.has(project.cup)) {
      errors.push(`duplicate project CUP: ${project.cup}`);
    }
    if (project?.cup) cups.add(project.cup);
    if (project?.amount_eur != null && project.amount_eur <= 0) {
      errors.push(`project ${project?.source_id} has a non-positive amount`);
    }

    const acquisition = project?.opencup_acquisition;
    if (!project?.cup) {
      if (project?.opencup || acquisition != null) {
        errors.push(
          `project ${project?.source_id} has OpenCUP data without a CUP`,
        );
      }
    } else if (
      !acquisition ||
      !["fresh", "stale", "pending"].includes(acquisition.status) ||
      !isIsoInstant(acquisition.status_observed_at)
    ) {
      errors.push(
        `project ${project?.source_id} has invalid OpenCUP acquisition metadata`,
      );
    } else if (
      (acquisition.status === "fresh" &&
        (!project.opencup ||
          !isIsoInstant(acquisition.acquired_at) ||
          acquisition.fallback_used !== false)) ||
      (acquisition.status === "stale" &&
        (!project.opencup ||
          !isIsoInstant(acquisition.acquired_at) ||
          acquisition.fallback_used !== true)) ||
      (acquisition.status === "pending" &&
        (project.opencup ||
          acquisition.acquired_at != null ||
          acquisition.fallback_used !== false)) ||
      (isIsoInstant(acquisition.acquired_at) &&
        Date.parse(acquisition.acquired_at) >
          Date.parse(acquisition.status_observed_at))
    ) {
      errors.push(
        `project ${project?.source_id} has inconsistent OpenCUP acquisition metadata`,
      );
    }

    if (project?.opencup) {
      const openCup = project.opencup;
      const { source_record_hash: openCupHash, ...openCupPayload } = openCup;
      if (
        !project.cup ||
        openCup.cup !== project.cup ||
        openCup.source_url !== buildOpenCupProjectUrl(project.cup) ||
        openCup.verification_status !== "official_opencup_project_page" ||
        !openCup.title?.trim() ||
        !/^[a-f0-9]{64}$/.test(openCupHash ?? "") ||
        openCupHash !== sha256(stableStringify(openCupPayload))
      ) {
        errors.push(
          `project ${project?.source_id} has invalid OpenCUP provenance`,
        );
      }
      if (
        openCup.decision_year != null &&
        (!Number.isInteger(openCup.decision_year) ||
          openCup.decision_year < 2000 ||
          openCup.decision_year > 2100)
      ) {
        errors.push(
          `project ${project?.source_id} has an invalid OpenCUP decision year`,
        );
      }
      if (
        openCup.generated_at != null &&
        !isIsoCalendarDate(openCup.generated_at)
      ) {
        errors.push(
          `project ${project?.source_id} has an invalid OpenCUP generation date`,
        );
      }
      if (
        [openCup.total_cost_eur, openCup.public_funding_eur].some(
          (amount) =>
            amount != null && (!Number.isFinite(amount) || amount < 0),
        )
      ) {
        errors.push(
          `project ${project?.source_id} has an invalid OpenCUP amount`,
        );
      }
      if (
        openCup.linked_cups_count != null &&
        (!Number.isInteger(openCup.linked_cups_count) ||
          openCup.linked_cups_count < 0)
      ) {
        errors.push(
          `project ${project?.source_id} has an invalid OpenCUP linked CUP count`,
        );
      }
      if (
        openCup.master_cup != null &&
        !/^[A-Z][0-9]{2}[A-Z][0-9]{11}$/.test(openCup.master_cup)
      ) {
        errors.push(
          `project ${project?.source_id} has an invalid OpenCUP master CUP`,
        );
      }
    }

    for (const [attachmentIndex, attachment] of (
      project?.attachments ?? []
    ).entries()) {
      if (!attachment?.title?.trim() || !isHttpUrl(attachment?.url)) {
        errors.push(
          `project ${project?.source_id} has an invalid municipal attachment`,
        );
      }
      if (
        !Number.isInteger(attachment?.source_order) ||
        attachment.source_order !== attachmentIndex
      ) {
        errors.push(
          `project ${project?.source_id} has an invalid attachment source order`,
        );
      }
      if (!MUNICIPAL_ATTACHMENT_PHASE_BY_ID.has(attachment?.phase)) {
        errors.push(
          `project ${project?.source_id} has an unsupported attachment phase`,
        );
      }
      if (
        attachment?.date_precision === "day" &&
        (!isIsoCalendarDate(attachment?.document_date) ||
          attachment.document_year !==
            Number(attachment.document_date?.slice(0, 4)) ||
          attachment.date_basis !== "title_explicit_date")
      ) {
        errors.push(
          `project ${project?.source_id} has an invalid attachment day precision`,
        );
      }
      if (
        attachment?.date_precision === "year" &&
        (!Number.isInteger(attachment?.document_year) ||
          attachment.document_year < 2020 ||
          attachment.document_year > 2035 ||
          attachment.document_date != null ||
          attachment.date_basis !== "title_or_filename_year")
      ) {
        errors.push(
          `project ${project?.source_id} has an invalid attachment year precision`,
        );
      }
      if (
        attachment?.date_precision == null &&
        (attachment?.document_date != null ||
          attachment?.document_year != null ||
          attachment?.date_basis != null)
      ) {
        errors.push(
          `project ${project?.source_id} has attachment date data without precision`,
        );
      }
      if (
        (attachment?.phase === "other") !==
        (attachment?.classification_basis === "unclassified")
      ) {
        errors.push(
          `project ${project?.source_id} has inconsistent attachment classification metadata`,
        );
      }
    }

    for (const evidenceId of project?.albo_evidence_ids ?? []) {
      const item = evidence.find((candidate) => candidate.id === evidenceId);
      if (!item || !evidenceIds.has(evidenceId)) {
        errors.push(
          `project ${project?.source_id} references missing evidence ${evidenceId}`,
        );
        continue;
      }
      if (!project.cup || !item.cups?.includes(project.cup)) {
        errors.push(
          `project ${project?.source_id} links evidence ${evidenceId} without a shared CUP`,
        );
      }
    }
  }

  if (evidenceIds.size !== evidence.length) {
    errors.push("albo_evidence contains duplicate ids");
  }
  for (const item of evidence) {
    if (
      item.public_visibility !== "publishable" ||
      item.privacy_risk !== "low" ||
      item.verification_status !== "official_source_acquired"
    ) {
      errors.push(`evidence ${item.id} does not meet the public safety policy`);
    }
  }

  if (dataset?.coverage?.projects !== projects.length) {
    errors.push("coverage.projects does not match the project records");
  }
  if (dataset?.coverage?.albo_evidence !== evidence.length) {
    errors.push("coverage.albo_evidence does not match the evidence records");
  }
  const projectsWithOpenCup = projects.filter((project) => project.opencup);
  const projectsWithFreshOpenCup = projects.filter(
    (project) => project.opencup_acquisition?.status === "fresh",
  );
  const projectsWithStaleOpenCup = projects.filter(
    (project) => project.opencup_acquisition?.status === "stale",
  );
  const projectsPendingOpenCup = projects.filter(
    (project) => project.opencup_acquisition?.status === "pending",
  );
  if (
    dataset?.coverage?.projects_with_opencup !== projectsWithOpenCup.length ||
    dataset?.coverage?.projects_without_opencup !==
      projects.length - projectsWithOpenCup.length
  ) {
    errors.push("OpenCUP coverage does not match the project records");
  }
  if (
    dataset?.coverage?.projects_with_opencup_fresh !==
      projectsWithFreshOpenCup.length ||
    dataset?.coverage?.projects_with_opencup_stale !==
      projectsWithStaleOpenCup.length ||
    dataset?.coverage?.projects_pending_opencup !==
      projectsPendingOpenCup.length ||
    projectsWithOpenCup.length !==
      projectsWithFreshOpenCup.length + projectsWithStaleOpenCup.length
  ) {
    errors.push(
      "OpenCUP acquisition coverage does not match the project records",
    );
  }
  if (
    dataset?.coverage?.projects_with_opencup_total_cost !==
      projectsWithOpenCup.filter(
        (project) => project.opencup.total_cost_eur != null,
      ).length ||
    dataset?.coverage?.projects_with_opencup_public_funding !==
      projectsWithOpenCup.filter(
        (project) => project.opencup.public_funding_eur != null,
      ).length
  ) {
    errors.push("OpenCUP amount coverage does not match the project records");
  }
  const expectedOpenCupSourceHash = sha256(
    stableStringify(
      projectsWithOpenCup.map((project) => ({
        cup: project.cup,
        source_url: project.opencup.source_url,
        source_record_hash: project.opencup.source_record_hash,
      })),
    ),
  );
  if (dataset?.metadata?.opencup_source_hash !== expectedOpenCupSourceHash) {
    errors.push(
      "metadata.opencup_source_hash does not match the OpenCUP records",
    );
  }
  const municipalAttachments = projects.flatMap(
    (project) => project.attachments ?? [],
  );
  if (
    dataset?.coverage?.municipal_attachments !== municipalAttachments.length
  ) {
    errors.push(
      "coverage.municipal_attachments does not match the attachment records",
    );
  }
  if (
    dataset?.coverage?.municipal_attachments_classified !==
    municipalAttachments.filter((attachment) => attachment.phase !== "other")
      .length
  ) {
    errors.push(
      "coverage.municipal_attachments_classified does not match the attachment records",
    );
  }
  if (
    dataset?.coverage?.municipal_attachments_with_year !==
    municipalAttachments.filter(
      (attachment) => attachment.document_year != null,
    ).length
  ) {
    errors.push(
      "coverage.municipal_attachments_with_year does not match the attachment records",
    );
  }
  if (
    dataset?.coverage?.municipal_attachments_with_day !==
    municipalAttachments.filter(
      (attachment) => attachment.date_precision === "day",
    ).length
  ) {
    errors.push(
      "coverage.municipal_attachments_with_day does not match the attachment records",
    );
  }

  if (errors.length > 0) {
    throw new Error(
      `Invalid Lamezia PNRR static dataset:\n- ${errors.join("\n- ")}`,
    );
  }
  return dataset;
}

export function validateCoverageRegression(candidate, previous) {
  if (!previous?.coverage) return candidate;

  const checks = [
    ["projects", 0.8],
    ["projects_with_cup", 0.75],
    ["projects_with_amount", 0.75],
    ["projects_with_opencup", 0.8],
    ["municipal_attachments", 0.5],
  ];
  const regressions = [];

  for (const [metric, minimumRetainedRatio] of checks) {
    const previousValue = Number(previous.coverage[metric] ?? 0);
    const candidateValue = Number(candidate?.coverage?.[metric] ?? 0);
    if (
      previousValue > 0 &&
      candidateValue < previousValue * minimumRetainedRatio
    ) {
      regressions.push(
        `${metric} dropped from ${previousValue} to ${candidateValue}`,
      );
    }
  }

  if (regressions.length > 0) {
    throw new Error(
      `Unexpected Lamezia PNRR coverage regression; previous output was not changed:\n- ${regressions.join("\n- ")}`,
    );
  }
  return candidate;
}

export function stableDatasetPayload(dataset) {
  if (!dataset) return null;
  return {
    schema_version: dataset.schema_version,
    metadata: {
      ...dataset.metadata,
      materialized_at: null,
      albo_snapshot_generated_at: null,
    },
    attachment_taxonomy: dataset.attachment_taxonomy,
    coverage: dataset.coverage,
    projects: dataset.projects,
    albo_evidence: dataset.albo_evidence,
    unmatched_albo_evidence_ids: dataset.unmatched_albo_evidence_ids,
  };
}

export function stableStringify(value) {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, sortKeys(value[key])]),
  );
}

function extractLabelledField(html, labels) {
  for (const label of labels) {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = new RegExp(
      `<b[^>]*>\\s*${escaped}\\s*:?\\s*</b>\\s*([\\s\\S]*?)(?=</p>|<p\\b|<br\\s*\\/?\\s*>|<b\\b|</div>)`,
      "i",
    ).exec(html);
    const value = cleanHtmlText(match?.[1]);
    if (value) return value;
  }
  return null;
}

function sectionAfterAnchor(html, anchorId, maxLength) {
  const match = new RegExp(`id=["']${anchorId}["']`, "i").exec(html);
  if (!match) return null;
  return html.slice(match.index, match.index + maxLength);
}

function extractAttachments(section, baseUrl) {
  if (!section) return [];

  const attachments = new Map();
  const pattern = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = pattern.exec(section)) !== null) {
    const rawUrl = decodeHtmlEntities(match[1]).trim();
    if (!/\.(?:pdf|p7m|zip|docx?|xlsx?)(?:[?#].*)?$/i.test(rawUrl)) continue;

    let url;
    try {
      url = new URL(rawUrl, baseUrl);
    } catch {
      continue;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") continue;

    const title =
      cleanHtmlText(match[2]) ??
      decodeURIComponent(url.pathname.split("/").pop() ?? "Allegato");
    const canonicalUrl = url.toString();
    if (attachments.has(canonicalUrl)) continue;
    attachments.set(
      canonicalUrl,
      deriveMunicipalAttachmentMetadata({
        title,
        url: canonicalUrl,
        sourceOrder: attachments.size,
      }),
    );
  }
  return Array.from(attachments.values());
}

function normaliseAttachmentSearchText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[’']/g, " ")
    .replace(/[_./-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractAttachmentSequence(value) {
  const match = /^\s*0*([1-9][0-9]?)(?=\s*(?:[-.)_]|[a-zA-ZÀ-ÿ]))/.exec(
    String(value ?? ""),
  );
  return match ? Number(match[1]) : null;
}

function parseNumericAttachmentDate(value) {
  const match =
    /(?:^|[^0-9])([0-3]?[0-9])[./-]([01]?[0-9])[./-](20[0-9]{2})(?:[^0-9]|$)/.exec(
      String(value ?? ""),
    );
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function extractAttachmentYearCandidates(value) {
  return Array.from(
    new Set(
      Array.from(String(value ?? "").matchAll(/20[0-9]{2}/g), (match) =>
        Number(match[0]),
      ).filter((year) => year >= 2020 && year <= 2035),
    ),
  ).sort((left, right) => left - right);
}

function extractOpenCupPanel(html, title) {
  const escapedTitle = escapeRegExp(title);
  const match = new RegExp(
    `<span[^>]*class=["'][^"']*title-text[^"']*["'][^>]*>\\s*${escapedTitle}\\s*</span>`,
    "i",
  ).exec(String(html ?? ""));
  if (!match) return "";
  const start = match.index;
  const remaining = html.slice(start + match[0].length);
  const nextPanelOffset = remaining.search(
    /<div[^>]*class=["'][^"']*panel\s+panel-default\b/i,
  );
  return nextPanelOffset < 0
    ? html.slice(start)
    : html.slice(start, start + match[0].length + nextPanelOffset);
}

function extractOpenCupField(section, label) {
  if (!section) return null;
  const escapedLabel = escapeRegExp(label);
  const labelMatch = new RegExp(
    `<span[^>]*class=["'][^"']*tltDett[^"']*["'][^>]*>\\s*${escapedLabel}\\s*</span>`,
    "i",
  ).exec(section);
  if (!labelMatch) return null;
  const valueMatch =
    /<span[^>]*class=["'][^"']*tltLabel[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(
      section.slice(labelMatch.index + labelMatch[0].length),
    );
  return normalizeOpenCupValue(cleanHtmlText(valueMatch?.[1]));
}

function extractOpenCupAmount(html, label) {
  const text = cleanHtmlText(html);
  if (!text) return null;
  const match = new RegExp(
    `${escapeRegExp(label)}\\s+([0-9][0-9.,]*(?:[eE][+-]?[0-9]+)?)\\s*(?:€|&euro;)`,
    "i",
  ).exec(text);
  if (!match) return null;
  const raw = match[1];
  // The official page also renders large numeric values in machine notation
  // (e.g. 1.8618952E7). Parse that complete token, not its mantissa, and
  // preserve the displayed precision. Do not mix exponents with locale
  // separators, overflow or a nonzero value rounded down to zero.
  if (/[eE]/.test(raw)) {
    if (!/^[0-9]+(?:\.[0-9]+)?[eE][+-]?[0-9]+$/.test(raw)) return null;
    const amount = Number(raw);
    const zeroMantissa = /^0+(?:\.0+)?[eE]/.test(raw);
    return Number.isFinite(amount) && amount >= 0 && amount <= Number.MAX_SAFE_INTEGER &&
      (amount !== 0 || zeroMantissa) ? amount : null;
  }
  let normalized;
  if (raw.includes(",") && raw.includes(".")) {
    normalized = raw.replace(/\./g, "").replace(",", ".");
  } else if (raw.includes(",")) {
    normalized = raw.replace(",", ".");
  } else {
    normalized = raw;
  }
  let amount = Number(normalized);
  if (!Number.isFinite(amount) && raw.includes(".")) {
    amount = Number(raw.replace(/\./g, ""));
  }
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

function normalizeOpenCupValue(value) {
  const cleaned = cleanHtmlText(value);
  if (!cleaned) return null;
  if (/^(?:DATO\s+)?NON\s+PRESENTE$/i.test(cleaned)) return null;
  return cleaned;
}

function normalizeOpenCupCup(value) {
  const normalized = String(value ?? "")
    .trim()
    .toUpperCase();
  return /^[A-Z][0-9]{2}[A-Z][0-9]{11}$/.test(normalized) ? normalized : null;
}

function parseOpenCupInteger(value) {
  if (value == null || !/^\s*[0-9]+\s*$/.test(String(value))) return null;
  const parsed = Number.parseInt(String(value), 10);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function parseOpenCupBoolean(value) {
  if (value == null) return null;
  const normalized = String(value).trim().toUpperCase();
  if (normalized === "SI" || normalized === "SÌ") return true;
  if (normalized === "NO") return false;
  return null;
}

function parseOpenCupDate(value) {
  return parseNumericAttachmentDate(value);
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function isIsoCalendarDate(value) {
  const match = /^(20[0-9]{2})-([0-9]{2})-([0-9]{2})$/.exec(
    String(value ?? ""),
  );
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isIsoInstant(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value) &&
    Number.isFinite(Date.parse(value))
  );
}

function isEligiblePublicAlboRecord(record) {
  return (
    record.public_visibility === "publishable" &&
    record.privacy_risk === "low" &&
    record.verification_status === "official_source_acquired"
  );
}

function isOfficialMunicipalProjectUrl(value) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "www.comune.lamezia-terme.cz.it" &&
      /^\/it\/attuazione-misure-pnrr\/\d+$/.test(url.pathname)
    );
  } catch {
    return false;
  }
}

function compareEvidence(left, right) {
  const date = String(right.publication_start ?? "").localeCompare(
    String(left.publication_start ?? ""),
  );
  return date || String(left.id).localeCompare(String(right.id), "it");
}

function compareProjects(left, right) {
  const mission = String(left.mission ?? "").localeCompare(
    String(right.mission ?? ""),
    "it",
  );
  return mission || left.title.localeCompare(right.title, "it");
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function withEvidenceHash(evidence) {
  return {
    ...evidence,
    evidence_hash: sha256(stableStringify(evidence)),
  };
}

function hashEvidence(evidence) {
  const { evidence_hash: _ignored, ...payload } = evidence;
  return sha256(stableStringify(payload));
}

// Compare the two remote sources only. Canonical identities and Albo links
// follow their own release and visibility rules, not this verification.
export function buildPnrrVerification(candidate, published, checkedAt) {
  const edition = published.metadata.materialized_at;
  if (!isIsoInstant(checkedAt) || !isIsoInstant(edition) || Date.parse(checkedAt) < Date.parse(edition)) {
    throw new Error("Invalid PNRR verification date.");
  }
  const projects = candidate.projects;
  if (!projects.length || !projects.every((row) =>
    row.cup && row.opencup?.cup === row.cup &&
    row.opencup_acquisition?.status === "fresh" &&
    row.opencup_acquisition.fallback_used === false
  )) {
    throw new Error("Every municipal project requires a successful OpenCUP acquisition.");
  }
  const projectData = (dataset) => dataset.projects.map(
    ({ canonical, albo_evidence_ids, ...source }) => source,
  );
  if (candidate.metadata.source_index_hash !== published.metadata.source_index_hash ||
      candidate.metadata.opencup_source_hash !== published.metadata.opencup_source_hash ||
      stableStringify(projectData(candidate)) !== stableStringify(projectData(published))) {
    throw new Error("Municipal or OpenCUP data differ from the published edition. Refresh and reconcile before verification.");
  }
  return {
    checkedAt,
    edition,
    municipalHash: published.metadata.source_index_hash,
    openCupHash: published.metadata.opencup_source_hash,
    projects: projects.length,
    openCup: candidate.coverage.projects_with_opencup_fresh,
    attachments: candidate.coverage.municipal_attachments,
  };
}
