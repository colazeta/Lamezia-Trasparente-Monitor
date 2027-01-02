import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAlboEvidenceArchive,
  buildOpenCupProjectUrl,
  buildPnrrVerification,
  buildStaticPnrrDataset,
  cleanHtmlText,
  deriveMunicipalAttachmentMetadata,
  extractCups,
  extractProjectLinks,
  findNewProjectCups,
  parseMunicipalPnrrProject,
  parseOpenCupProject,
  pnrrFetchFailureLabel,
  pnrrShouldRetryHttpStatus,
  reconcileOpenCupAcquisition,
  stableDatasetPayload,
  stableStringify,
  validateCoverageRegression,
  validateStaticPnrrDataset,
} from "./lameziaPnrrCore.mjs";

const CUP = "C81B21003520001";

test("extractProjectLinks keeps one canonical official URL per source id", () => {
  const links = extractProjectLinks(`
    <a href="/it/attuazione-misure-pnrr/3281">A</a>
    <a href="https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/3281?x=1">A again</a>
    <a href="/it/attuazione-misure-pnrr/3238">B</a>
  `);

  assert.deepEqual(links, [
    {
      source_id: "3238",
      source_url:
        "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/3238",
    },
    {
      source_id: "3281",
      source_url:
        "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/3281",
    },
  ]);
});

test("parseMunicipalPnrrProject extracts official fields, amount and attachments", () => {
  const project = parseMunicipalPnrrProject({
    sourceId: "3281",
    sourceUrl:
      "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/3281",
    html: `
      <h1 data-element="attuator-title">Qualità dell&#039;abitare</h1>
      <p>Data di Pubblicazione : 17 ott 2025</p>
      <div><p><b>Missione:</b> M5 - Inclusione e coesione</p>
      <p><b>Componente:</b> M5C2 - Infrastrutture sociali</p>
      <p><b>Investimento:</b> 2.3 - Qualità dell'abitare</p>
      <p><b>Soggetto Attuatore:</b> Comune di Lamezia Terme</p>
      <p><b>CUP:</b> ${CUP}</p></div>
      <a id="importo-finanziato"></a><h2>Importo Finanziato</h2><div>10.374.159,48 €</div>
      <a id="atti-legislativi-e-amministrativi"></a>
      <a href="/files/atto.pdf">Approvazione progetto</a>
      <a href="/files/avviso.pdf">Avviso 2022</a>
    `,
  });

  assert.equal(project.title, "Qualità dell'abitare");
  assert.equal(project.cup, CUP);
  assert.equal(project.amount_eur, 10_374_159.48);
  assert.equal(project.published_at, "2025-10-17");
  assert.deepEqual(project.attachments, [
    {
      classification_basis: "title_keyword",
      date_basis: null,
      date_precision: null,
      document_date: null,
      document_year: null,
      phase: "planning_authorisations",
      sequence: null,
      source_order: 0,
      title: "Approvazione progetto",
      url: "https://www.comune.lamezia-terme.cz.it/files/atto.pdf",
    },
    {
      classification_basis: "title_keyword",
      date_basis: "title_or_filename_year",
      date_precision: "year",
      document_date: null,
      document_year: 2022,
      phase: "programme_funding",
      sequence: null,
      source_order: 1,
      title: "Avviso 2022",
      url: "https://www.comune.lamezia-terme.cz.it/files/avviso.pdf",
    },
  ]);
  assert.match(project.source_record_hash, /^[a-f0-9]{64}$/);
});

test("parseOpenCupProject reads official scientific-notation euro values without inferring precision", () => {
  const cup = "C81B21003540001";
  const project = parseOpenCupProject({
    cup,
    sourceUrl: buildOpenCupProjectUrl(cup),
    html: `<div id="resRicerca"><h2>PISTA CICLABILE</h2>
      CUP: <strong>${cup}</strong>
      <span>Totale costo previsto</span><br><span>1.8618952E7 &euro;</span>
      <span>Totale Finanziamento pubblico previsto</span><br><span>1.8618952E7 &euro;</span></div>`,
  });
  assert.equal(project.total_cost_eur, 18_618_952);
  assert.equal(project.public_funding_eur, 18_618_952);
});

test("parseOpenCupProject accepts finite scientific amounts and rejects malformed or unsafe ones", () => {
  const cases = [
    ["2.5e+4", 25_000], ["9.5e-1", 0.95], ["0E0", 0],
    ["1.234.567,89", 1_234_567.89], ["8645133.0", 8_645_133],
    ["1,2E7", null], ["1.2E", null], ["1E309", null], ["1E-999", null],
    ["1E17", null], ["-1E7", null], ["1.2E7.0", null],
  ];
  for (const [raw, expected] of cases) {
    const project = parseOpenCupProject({
      cup: CUP, sourceUrl: buildOpenCupProjectUrl(CUP),
      html: `<div id="resRicerca"><h2>Prova numerica</h2>CUP: <strong>${CUP}</strong>
        <span>Totale costo previsto</span><span>${raw} &euro;</span>
        <span>Totale Finanziamento pubblico previsto</span><span>${raw} &euro;</span></div>`,
    });
    assert.equal(project.total_cost_eur, expected, raw);
    assert.equal(project.public_funding_eur, expected, raw);
  }
});

test("parseOpenCupProject keeps official fields separate from municipal data", () => {
  const sourceUrl = buildOpenCupProjectUrl(CUP);
  const project = parseOpenCupProject({
    cup: CUP,
    sourceUrl,
    html: `
      <div id="resRicerca">
        <h2>PIÙ SERVIZI AL TERRITORIO*VIA SAMBIASE</h2>
        CUP: <span><strong>${CUP}</strong></span>
        <span>Totale costo previsto</span><br><span>8645133.0 &euro;</span>
        <span>Totale Finanziamento pubblico previsto</span><br><span>8000000.0 &euro;</span>
      </div>
      <div class="datiCup">
        <span class="tltDett">Anno decisione</span><br><span class="tltLabel">2021</span>
        <span class="tltDett">Stato</span><br><span class="tltLabelAtt">ATTIVO</span>
        <span class="tltDett">Soggetto titolare</span><br><span class="tltLabel">COMUNE DI LAMEZIA TERME</span>
        <span class="tltDett">Descrizione intervento</span><br><span class="tltLabel">RIQUALIFICAZIONE DI SPAZI URBANI</span>
        <span class="tltDett">Struttura/Infrastruttura oggetto dell'intervento</span><span class="tltLabel">PIÙ SERVIZI AL TERRITORIO</span>
        <span class="tltDett">Partita IVA/Codice Fiscale beneficiario</span><br><span class="tltLabel">DATO NON PRESENTE</span>
        <span class="tltDett">Indirizzo o area di riferimento</span><br><span class="tltLabel">VIA SAMBIASE</span>
      </div>
      <script>var _callInteroperabilitaURL = true;</script>
      ${openCupPanel("Localizzazione progetto", [
        ["Stato", "ITALIA"],
        ["Area Geografica", "SUD"],
        ["Regione", "CALABRIA"],
        ["Provincia", "CATANZARO"],
        ["Comune", "LAMEZIA TERME"],
      ])}
      ${openCupPanel("Soggetto titolare", [
        ["Denominazione", "COMUNE DI LAMEZIA TERME - CZ -"],
        ["CF/Partita IVA", "00301390795"],
        ["Area", "AMMINISTRAZIONI LOCALI"],
        ["Categoria", "ENTI TERRITORIALI"],
        ["Sotto Categoria", "AMMINISTRAZIONI COMUNALI"],
      ])}
      ${openCupPanel("Classificazione Progetto", [
        ["Classificazione", "LAVORI PUBBLICI"],
        ["Tipologia", "NUOVA REALIZZAZIONE"],
        ["Area d'intervento", "IMMOBILI"],
        ["Settore", "INFRASTRUTTURE SOCIALI"],
        ["Sottosettore", "SPORT, SPETTACOLO E TEMPO LIBERO"],
        ["Categoria", "ALTRE STRUTTURE RICREATIVE"],
      ])}
      ${openCupPanel("Dati aggiuntivi del progetto", [
        ["Data di generazione", "12/04/2021"],
        ["Struttura/Infrastruttura Unica", "SI"],
        ["Strumento di Programmazione", "PROGRAMMA QUALITÀ DELL'ABITARE"],
        ["CUP Master", "NON PRESENTE"],
        ["Numero di CUP collegati", "0"],
      ])}
      ${openCupPanel("Dati finanziari", [
        ["Atti di concessione o finanza del Progetto", "NO"],
        ["Sponsorizzazioni", "NON PREVISTE"],
        ["Copertura Finanziaria", "STATALE"],
      ])}
      ${openCupPanel("Dati CIPESS", [
        ["N° Delibera CIPESS", "DATO NON PRESENTE"],
        ["Anno Delibera", "DATO NON PRESENTE"],
        ["Legge Obiettivo", "NO"],
      ])}
    `,
  });

  assert.deepEqual(project, {
    source_url: sourceUrl,
    cup: CUP,
    title: "PIÙ SERVIZI AL TERRITORIO*VIA SAMBIASE",
    total_cost_eur: 8_645_133,
    public_funding_eur: 8_000_000,
    decision_year: 2021,
    cup_status: "ATTIVO",
    description: "RIQUALIFICAZIONE DI SPAZI URBANI",
    infrastructure: "PIÙ SERVIZI AL TERRITORIO",
    beneficiary_tax_code: null,
    reference_address: "VIA SAMBIASE",
    location: {
      country: "ITALIA",
      macro_area: "SUD",
      region: "CALABRIA",
      province: "CATANZARO",
      municipality: "LAMEZIA TERME",
    },
    holder: {
      name: "COMUNE DI LAMEZIA TERME - CZ -",
      tax_code: "00301390795",
      area: "AMMINISTRAZIONI LOCALI",
      category: "ENTI TERRITORIALI",
      subcategory: "AMMINISTRAZIONI COMUNALI",
    },
    classification: {
      nature: "LAVORI PUBBLICI",
      typology: "NUOVA REALIZZAZIONE",
      intervention_area: "IMMOBILI",
      sector: "INFRASTRUTTURE SOCIALI",
      subsector: "SPORT, SPETTACOLO E TEMPO LIBERO",
      category: "ALTRE STRUTTURE RICREATIVE",
    },
    generated_at: "2021-04-12",
    unique_infrastructure: true,
    programming_instrument: "PROGRAMMA QUALITÀ DELL'ABITARE",
    master_cup: null,
    linked_cups_count: 0,
    financial: {
      concession_or_finance_acts: false,
      sponsorships: "NON PREVISTE",
      coverage: "STATALE",
    },
    cipess: {
      resolution_number: null,
      resolution_year: null,
      strategic_infrastructure_law: false,
    },
    verification_status: "official_opencup_project_page",
    source_record_hash: project.source_record_hash,
  });
  assert.match(project.source_record_hash, /^[a-f0-9]{64}$/);
});

test("OpenCUP URL construction rejects a non-canonical CUP", () => {
  assert.throws(() => buildOpenCupProjectUrl("M5C2"), /invalid CUP/);
});

test("OpenCUP text normalizes legacy Windows-1252 punctuation", () => {
  assert.equal(
    cleanHtmlText(
      "MIGLIORAMENTO DELL\u0092ESPERIENZA \u0093CITTADINO\u0094 \u0096 PNRR",
    ),
    "MIGLIORAMENTO DELL’ESPERIENZA “CITTADINO” – PNRR",
  );
});

test("new municipal CUPs are detected once and sorted", () => {
  assert.deepEqual(
    findNewProjectCups(
      [{ cup: "C82D24000300005" }, { cup: CUP }, { cup: null }],
      [{ cup: CUP }],
    ),
    ["C82D24000300005"],
  );
});

test("OpenCUP acquisition tracks fresh, stale and pending transitions", () => {
  const firstAttempt = "2026-09-01T06:00:00.000Z";
  const secondAttempt = "2026-09-01T12:00:00.000Z";
  const openCup = { source_record_hash: "a".repeat(64) };
  const fresh = reconcileOpenCupAcquisition({
    fetchedOpenCup: openCup,
    attemptedAt: firstAttempt,
  });
  assert.deepEqual(fresh.opencup_acquisition, {
    status: "fresh",
    acquired_at: firstAttempt,
    status_observed_at: firstAttempt,
    fallback_used: false,
  });
  assert.deepEqual(
    reconcileOpenCupAcquisition({
      fetchedOpenCup: openCup,
      previousOpenCup: openCup,
      previousAcquisition: fresh.opencup_acquisition,
      attemptedAt: secondAttempt,
    }).opencup_acquisition,
    fresh.opencup_acquisition,
  );

  const stale = reconcileOpenCupAcquisition({
    fetchedOpenCup: null,
    previousOpenCup: openCup,
    previousAcquisition: fresh.opencup_acquisition,
    attemptedAt: secondAttempt,
  });
  assert.equal(stale.opencup, openCup);
  assert.deepEqual(stale.opencup_acquisition, {
    status: "stale",
    acquired_at: firstAttempt,
    status_observed_at: secondAttempt,
    fallback_used: true,
  });

  const pending = reconcileOpenCupAcquisition({
    fetchedOpenCup: null,
    attemptedAt: secondAttempt,
  });
  assert.deepEqual(pending, {
    opencup: null,
    opencup_acquisition: {
      status: "pending",
      acquired_at: null,
      status_observed_at: secondAttempt,
      fallback_used: false,
    },
  });
  assert.deepEqual(
    reconcileOpenCupAcquisition({
      fetchedOpenCup: null,
      previousAcquisition: pending.opencup_acquisition,
      attemptedAt: "2026-09-01T18:00:00.000Z",
    }).opencup_acquisition,
    pending.opencup_acquisition,
  );
});

test("OpenCUP municipality permutation retains exact reviewed payload and timestamps", () => {
  const attemptedAt = "2026-12-05T20:25:06.016Z";
  const acquiredAt = "2026-09-03T11:10:38.924Z";
  const before = "FALERNA, PIANOPOLI, NOCERA TIRINESE, SAN PIETRO A MAIDA, LAMEZIA TERME, CORTALE, CURINGA, PLATANIA, FEROLETO ANTICO, GIZZERIA, JACURSO";
  const after = "LAMEZIA TERME, CORTALE, CURINGA, FALERNA, FEROLETO ANTICO, SAN PIETRO A MAIDA, JACURSO, NOCERA TIRINESE, PIANOPOLI, PLATANIA, GIZZERIA";
  const record = (municipality, extra = {}) => {
    const payload = {
      cup: "C34H22000300006",
      location: { province: "CATANZARO", municipality },
      ...extra,
    };
    return {
      ...payload,
      source_record_hash: createHash("sha256").update(stableStringify(payload)).digest("hex"),
    };
  };
  const previous = record(before);
  const incoming = record(after);
  const acquisition = { status: "fresh", acquired_at: acquiredAt,
    status_observed_at: acquiredAt, fallback_used: false };
  const reconcile = (fetchedOpenCup, previousAcquisition = acquisition) =>
    reconcileOpenCupAcquisition({
      attemptedAt, previousOpenCup: previous, previousAcquisition, fetchedOpenCup,
    });
  assert.notEqual(previous.source_record_hash, incoming.source_record_hash);
  assert.deepEqual(reconcile(incoming), { opencup: previous, opencup_acquisition: acquisition });

  for (const changed of [
    record(after.replace("SAN PIETRO A MAIDA", "MAIDA")),
    record(after + ", GIZZERIA"),
    record(after + ","),
    record(after, { planned_cost_eur: 1 }),
    { ...incoming, source_record_hash: "0".repeat(64) },
  ]) {
    const result = reconcile(changed);
    assert.equal(result.opencup, changed);
    assert.equal(result.opencup_acquisition.acquired_at, attemptedAt);
  }
  const recovered = reconcile(incoming, { ...acquisition, status: "stale", fallback_used: true });
  assert.equal(recovered.opencup, incoming);
  assert.equal(recovered.opencup_acquisition.status, "fresh");
  assert.equal(recovered.opencup_acquisition.acquired_at, attemptedAt);
});

test("OpenCUP provenance hashes are validated against the acquired payload", () => {
  const opencup = parseOpenCupProject({
    cup: CUP,
    sourceUrl: buildOpenCupProjectUrl(CUP),
    html: `<div id="resRicerca"><h2>Progetto OpenCUP</h2>CUP: <strong>${CUP}</strong></div>`,
  });
  const dataset = buildStaticPnrrDataset({
    projects: [
      {
        source_id: "3281",
        source_url:
          "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/3281",
        source_record_hash: "a".repeat(64),
        title: "Progetto comunale",
        mission: null,
        component: null,
        investment: null,
        intervention: null,
        holder: null,
        attuatore: null,
        sub_attuatore: null,
        cup: CUP,
        amount_eur: 100,
        status: null,
        start_date: null,
        end_date: null,
        published_at: null,
        attachments: [],
        opencup,
        opencup_acquisition: {
          status: "fresh",
          acquired_at: "2026-08-31T12:00:00.000Z",
          status_observed_at: "2026-08-31T12:00:00.000Z",
          fallback_used: false,
        },
        verification_status: "official_municipal_project_page",
      },
    ],
    alboEvidence: [],
    materializedAt: "2026-08-31T12:00:00.000Z",
  });

  assert.doesNotThrow(() => validateStaticPnrrDataset(dataset));
  const invalidAcquisition = structuredClone(dataset);
  invalidAcquisition.projects[0].opencup_acquisition = {
    ...invalidAcquisition.projects[0].opencup_acquisition,
    status: "stale",
    fallback_used: false,
  };
  assert.throws(
    () => validateStaticPnrrDataset(invalidAcquisition),
    /inconsistent OpenCUP acquisition metadata/,
  );
  dataset.projects[0].opencup.title = "Valore alterato";
  assert.throws(
    () => validateStaticPnrrDataset(dataset),
    /invalid OpenCUP provenance/,
  );
});

test("municipal attachment metadata discloses phase, source order and date precision", () => {
  assert.deepEqual(
    deriveMunicipalAttachmentMetadata({
      title:
        "27 - Approvazione e Liquidazione SAL n. 3 atto n.157 del 04.11.2025",
      url: "https://example.test/sal.pdf",
      sourceOrder: 6,
    }),
    {
      title:
        "27 - Approvazione e Liquidazione SAL n. 3 atto n.157 del 04.11.2025",
      url: "https://example.test/sal.pdf",
      source_order: 6,
      sequence: 27,
      document_date: "2025-11-04",
      document_year: 2025,
      date_precision: "day",
      date_basis: "title_explicit_date",
      phase: "execution_spending",
      classification_basis: "title_keyword",
    },
  );

  const ambiguousYear = deriveMunicipalAttachmentMetadata({
    title: "Avviso 2022 aggiornato nel 2023",
    url: "https://example.test/avviso.pdf",
    sourceOrder: 0,
  });
  assert.equal(ambiguousYear.document_year, null);
  assert.equal(ambiguousYear.date_precision, null);
  assert.equal(ambiguousYear.phase, "programme_funding");
});

test("municipal attachment metadata recognizes cautious title variants", () => {
  const planning = deriveMunicipalAttachmentMetadata({
    title: "Approvazione progetti definitivi e conferenza di servizi",
    url: "https://example.test/progetti.pdf",
    sourceOrder: 0,
  });
  assert.equal(planning.phase, "planning_authorisations");
  assert.equal(planning.classification_basis, "title_keyword");

  const funding = deriveMunicipalAttachmentMetadata({
    title: "Decreto con elenco dei comuni ammessi al finanziamento",
    url: "https://example.test/decreto.pdf",
    sourceOrder: 1,
  });
  assert.equal(funding.phase, "programme_funding");
  assert.equal(funding.classification_basis, "title_keyword");
});

test("Albo evidence uses explicit PNRR text or an official project CUP and removes revoked current records", () => {
  const previous = [
    {
      id: "albo-old",
      subject: "Old retained evidence",
      cups: [CUP],
    },
    {
      id: "albo-revoked",
      subject: "Previously visible",
      cups: [CUP],
    },
    {
      id: "albo-stale-document",
      subject: "Previously archived PNRR evidence",
      cups: [CUP],
      archived_path: "data/public/albo/documents/2026/no-longer-allowed.pdf",
      document_content_type: "application/pdf",
      document_size_bytes: 100,
      evidence_hash: "old",
    },
  ];
  const source = {
    generated_at: "2026-08-31T10:00:00.000Z",
    items: [
      publicRecord({
        id: "albo-cup",
        subject: `Liquidazione lavori CUP ${CUP}`,
      }),
      publicRecord({
        id: "albo-marker",
        subject: "PNRR M4C1I1.1 — atto senza CUP",
      }),
      publicRecord({
        id: "albo-unrelated",
        subject:
          "Atto con CUP C82D24000300005 non presente nelle schede comunali",
      }),
    ],
    excluded: [
      {
        ...publicRecord({
          id: "albo-revoked",
          subject: `PNRR CUP ${CUP}`,
        }),
        public_visibility: "metadata_only",
      },
    ],
  };

  const evidence = buildAlboEvidenceArchive({
    currentSources: [source],
    existingEvidence: previous,
    officialProjectCups: [CUP],
    documentManifest: {
      documents: [
        {
          id: "albo-cup",
          document_url: "https://albo.example/atto.pdf",
          storage_path: "data/public/albo/documents/2026/sha.pdf",
          size_bytes: 100,
          content_type: "application/pdf",
        },
      ],
    },
  });

  assert.deepEqual(evidence.map((item) => item.id).sort(), [
    "albo-cup",
    "albo-marker",
    "albo-old",
    "albo-stale-document",
  ]);
  assert.deepEqual(
    evidence.find((item) => item.id === "albo-cup")?.match_basis,
    ["official_project_cup"],
  );
  assert.equal(
    evidence.find((item) => item.id === "albo-cup")?.archived_path,
    "data/public/albo/documents/2026/sha.pdf",
  );
  assert.deepEqual(
    evidence.find((item) => item.id === "albo-marker")?.mission_codes,
    ["M4C1I1.1"],
  );
  assert.equal(
    evidence.find((item) => item.id === "albo-stale-document")?.archived_path,
    null,
  );
});

test("buildStaticPnrrDataset links only shared CUP evidence and reports unmatched records", () => {
  const project = {
    source_id: "3281",
    source_url: "https://example.test/pnrr/3281",
    source_record_hash: "a".repeat(64),
    title: "Progetto",
    mission: "M5",
    component: null,
    investment: null,
    intervention: null,
    holder: null,
    attuatore: "Comune",
    sub_attuatore: null,
    cup: CUP,
    amount_eur: 100,
    status: null,
    start_date: null,
    end_date: null,
    published_at: "2025-10-17",
    attachments: [],
    opencup: null,
    opencup_acquisition: {
      status: "pending",
      acquired_at: null,
      status_observed_at: "2026-08-31T12:00:00.000Z",
      fallback_used: false,
    },
    verification_status: "official_municipal_project_page",
  };
  const linked = { id: "linked", cups: [CUP] };
  const unmatched = { id: "unmatched", cups: [] };

  const dataset = buildStaticPnrrDataset({
    projects: [project],
    alboEvidence: [linked, unmatched],
    materializedAt: "2026-08-31T12:00:00.000Z",
  });

  assert.deepEqual(dataset.projects[0].albo_evidence_ids, ["linked"]);
  assert.deepEqual(dataset.unmatched_albo_evidence_ids, ["unmatched"]);
  assert.equal(dataset.coverage.projects_with_albo_evidence, 1);
  assert.equal(dataset.coverage.linked_albo_evidence, 1);
  assert.equal(dataset.schema_version, 4);
  assert.equal(dataset.coverage.projects_with_opencup, 0);
  assert.equal(dataset.coverage.projects_pending_opencup, 1);
  assert.equal(
    stableDatasetPayload(dataset).attachment_taxonomy.schema_version,
    "pnrr-attachment-phase.v1",
  );
  assert.match(dataset.metadata.coverage_note, /non equivale/i);
});

test("extractCups accepts only canonical fifteen-character CUPs", () => {
  assert.deepEqual(
    extractCups(`CUP ${CUP}; corto C81B2100; duplicato ${CUP}`),
    [CUP],
  );
});

test("validateStaticPnrrDataset rejects an Albo relation without a shared CUP", () => {
  const dataset = buildStaticPnrrDataset({
    projects: [
      {
        source_id: "3281",
        source_url:
          "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/3281",
        source_record_hash: "a".repeat(64),
        title: "Progetto",
        mission: null,
        component: null,
        investment: null,
        intervention: null,
        holder: null,
        attuatore: null,
        sub_attuatore: null,
        cup: CUP,
        amount_eur: 100,
        status: null,
        start_date: null,
        end_date: null,
        published_at: null,
        attachments: [],
        opencup: null,
        opencup_acquisition: {
          status: "pending",
          acquired_at: null,
          status_observed_at: "2026-08-31T12:00:00.000Z",
          fallback_used: false,
        },
        verification_status: "official_municipal_project_page",
      },
    ],
    alboEvidence: [
      {
        id: "wrong-cup",
        cups: ["C82D24000300005"],
        public_visibility: "publishable",
        privacy_risk: "low",
        verification_status: "official_source_acquired",
      },
    ],
    materializedAt: "2026-08-31T12:00:00.000Z",
  });
  dataset.projects[0].albo_evidence_ids = ["wrong-cup"];

  assert.throws(
    () => validateStaticPnrrDataset(dataset),
    /without a shared CUP/,
  );
});

test("validateStaticPnrrDataset rejects duplicate project CUPs", () => {
  const project = {
    source_id: "3281",
    source_url:
      "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/3281",
    source_record_hash: "a".repeat(64),
    title: "Progetto",
    mission: null,
    component: null,
    investment: null,
    intervention: null,
    holder: null,
    attuatore: null,
    sub_attuatore: null,
    cup: CUP,
    amount_eur: 100,
    status: null,
    start_date: null,
    end_date: null,
    published_at: null,
    attachments: [],
    opencup: null,
    opencup_acquisition: {
      status: "pending",
      acquired_at: null,
      status_observed_at: "2026-08-31T12:00:00.000Z",
      fallback_used: false,
    },
    verification_status: "official_municipal_project_page",
  };
  const dataset = buildStaticPnrrDataset({
    projects: [
      project,
      {
        ...project,
        source_id: "3282",
        source_url:
          "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/3282",
      },
    ],
    alboEvidence: [],
    materializedAt: "2026-08-31T12:00:00.000Z",
  });

  assert.throws(
    () => validateStaticPnrrDataset(dataset),
    /duplicate project CUP/,
  );
});

test("validateCoverageRegression keeps the previous feed on a parser collapse", () => {
  assert.throws(
    () =>
      validateCoverageRegression(
        {
          coverage: {
            projects: 10,
            projects_with_cup: 2,
            projects_with_amount: 1,
            municipal_attachments: 20,
          },
        },
        {
          coverage: {
            projects: 30,
            projects_with_cup: 30,
            projects_with_amount: 30,
            municipal_attachments: 279,
          },
        },
      ),
    /coverage regression/,
  );
});

function openCupPanel(title, fields) {
  return `
    <div class="panel panel-default">
      <span class="title-text">${title}</span>
      <div class="panel-body">
        ${fields
          .map(
            ([label, value]) =>
              `<span class="tltDett">${label}</span><br><span class="tltLabel">${value}</span>`,
          )
          .join("\n")}
      </div>
    </div>
  `;
}

function publicRecord({ id, subject }) {
  return {
    id,
    public_id: id,
    source: "Albo Pretorio Comune di Lamezia Terme",
    source_url: "https://albo.example",
    retrieved_at: "2026-08-31T10:00:00.000Z",
    publication_number: "2026/1",
    publication_start: "2026-08-31",
    publication_end: "2026-09-15",
    office: "Settore lavori pubblici",
    act_type: "Determinazione",
    act_number: "1",
    act_date: "2026-08-31",
    subject,
    document_url: null,
    verification_status: "official_source_acquired",
    privacy_risk: "low",
    public_visibility: "publishable",
  };
}

 test("current Albo snapshots cannot reintroduce a revoked PDF", () => {
  const record = {...publicRecord({id: "albo-current", subject: "PNRR intervento"}), archived_document: {storage_path: "revoked.pdf", content_type: "application/pdf", size_bytes: 42}};
  const args = {currentSources: [{items: [record]}], officialProjectCups: [], documentManifest: {documents: []}};
  const denied = buildAlboEvidenceArchive(args)[0];
  assert.equal(denied.archived_path, null);
  assert.equal(denied.document_content_type, null);
  assert.equal(denied.document_size_bytes, null);
  assert.equal(denied.subject, record.subject);
  const allowed = buildAlboEvidenceArchive({...args, reviewedDocumentAllowlist: {documents: [{storage_path: "revoked.pdf"}]}})[0];
  assert.equal(allowed.archived_path, "revoked.pdf");
  assert.notEqual(allowed.evidence_hash, denied.evidence_hash);
  assert.equal(record.archived_document.storage_path, "revoked.pdf");
});

test("remote receipts distinguish the retained edition, reject partial checks and compare source data only", () => {
  const edition = "2026-09-03T11:10:38.924Z";
  const checkedAt = "2026-12-12T10:00:00.000Z";
  const candidate = {
    metadata: {
      source_index_hash: "municipal",
      opencup_source_hash: "opencup",
      materialized_at: checkedAt,
    },
    coverage: { projects_with_opencup_fresh: 1, municipal_attachments: 2 },
    projects: [{
      cup: CUP, opencup: { cup: CUP },
      opencup_acquisition: { status: "fresh", fallback_used: false },
      albo_evidence_ids: ["a", "b"], amount_eur: 4,
    }],
  };
  const published = structuredClone(candidate);
  published.metadata.materialized_at = edition;
  published.projects[0].canonical = { id: "local" };
  published.projects[0].albo_evidence_ids = ["a"];
  const receipt = buildPnrrVerification(candidate, published, checkedAt);
  assert.equal(receipt.edition, edition);
  assert.equal(receipt.checkedAt, checkedAt);
  assert.equal(receipt.attachments, 2);
  assert.throws(() => buildPnrrVerification(candidate, published, "2024-01-01T00:00:00Z"), /date/);
  const stale = structuredClone(candidate);
  stale.projects[0].opencup_acquisition.status = "stale";
  assert.throws(() => buildPnrrVerification(stale, published, checkedAt), /successful OpenCUP/);
  const changed = structuredClone(candidate);
  changed.projects[0].amount_eur = 5;
  assert.throws(() => buildPnrrVerification(changed, published, checkedAt), /differ/);
});

test("PNRR fetch diagnostics distinguish safe failure classes without raw messages", () => {
  const hidden = "sensitive network details";
  assert.equal(pnrrFetchFailureLabel(new TypeError(hidden, { cause: { code: "ENOTFOUND" } })), "DNS name not found (ENOTFOUND)");
  assert.equal(pnrrFetchFailureLabel({ name: "TimeoutError", message: hidden }), "request timed out");
  assert.equal(pnrrFetchFailureLabel({ cause: { code: "CERT_HAS_EXPIRED", message: hidden } }), "TLS certificate expired (CERT_HAS_EXPIRED)");
  assert.equal(pnrrFetchFailureLabel({ code: hidden, message: hidden }), "unclassified fetch failure");
});

test("PNRR fetch only retries explicitly transient HTTP outcomes", () => {
  for (const status of [401, 403, 404, 410, 418]) assert.equal(pnrrShouldRetryHttpStatus(status), false);
  for (const status of [408, 429, 500, 503]) assert.equal(pnrrShouldRetryHttpStatus(status), true);
});

import { EventEmitter } from "node:events";
import { Readable } from "node:stream";
import { acquisitionSummary, readOpenCupAfterTimeout, openCupHttpFault, openCupTransportFault, openCupBatchStart, runOpenCupBatch } from "./openCupRefresh.mjs";

test("OpenCUP: a retained copy is never a successful live acquisition", () => {
  const counts = { projects_with_cup: 30, projects_with_opencup_fresh: 0,
    projects_with_opencup_stale: 30, projects_pending_opencup: 0 };
  assert.equal(acquisitionSummary(counts).complete, false);
  assert.equal(acquisitionSummary({ ...counts, projects_with_opencup_fresh: 29, projects_with_opencup_stale: 0, projects_pending_opencup: 1 }).complete, false);
  assert.equal(acquisitionSummary({ ...counts, projects_with_opencup_fresh: 30, projects_with_opencup_stale: 0 }).complete, true);
  assert.throws(() => acquisitionSummary({ ...counts, projects_with_opencup_fresh: 30 }));
});

test("OpenCUP: bounded connection recovery accepts only complete HTML on the official project route", async () => {
  const url = buildOpenCupProjectUrl("C12A12345678901");
  const fake = (statusCode, complete = true, mime = "text/html; charset=UTF-8") => (target, options, callback) => {
    assert.equal(target, url);
    assert.ok(options.signal);
    const stream = Readable.from([Buffer.from("<p>progetto</p>")]);
    Object.assign(stream, { statusCode, complete, headers: { "content-type": mime } });
    callback(stream);
    return new EventEmitter();
  };
  assert.equal(await readOpenCupAfterTimeout(url, fake(200)), "<p>progetto</p>");
  for (const code of [301, 403, 429, 500])
    await assert.rejects(readOpenCupAfterTimeout(url, fake(code)), /unexpected response/);
  await assert.rejects(readOpenCupAfterTimeout(url, fake(200, false)), /incomplete/);
  await assert.rejects(readOpenCupAfterTimeout(url, fake(200, true, "application/json")), /unexpected response/);
  assert.throws(() => readOpenCupAfterTimeout(url + "/other", fake(200)), /Invalid/);
});

test("OpenCUP: fixed recovery diagnostics retain the actual timeout and classify only known origin failures", async () => {
  const url = buildOpenCupProjectUrl("C12A12345678901");
  const connectionError = error => (_target, _options, _callback) => {
    const req = new EventEmitter();
    queueMicrotask(() => req.emit("error", error));
    return req;
  };
  const hidden = Object.assign(new Error("private diagnostics"), {name: "AbortError"});
  await assert.rejects(readOpenCupAfterTimeout(url, connectionError(hidden)), error => {
    assert.equal(error.openCupOriginFault, "transport");
    assert.match(error.message, /initial connection timeout .*recovery request aborted/);
    assert.doesNotMatch(error.message, /private diagnostics/);
    return true;
  });
  const expired = () => AbortSignal.abort(new DOMException("fixture", "TimeoutError"));
  await assert.rejects(readOpenCupAfterTimeout(url, connectionError(hidden), expired), error => {
    assert.equal(error.openCupOriginFault, "transport");
    assert.match(error.message, /recovery deadline elapsed/);
    return true;
  });
  assert.equal(openCupHttpFault(429), "rate-limit");
  assert.equal(openCupHttpFault(403), "access-denied");
  assert.equal(openCupHttpFault(503), "server-unavailable");
  assert.equal(openCupHttpFault(404), null);
  assert.equal(openCupTransportFault({cause: {code: "UND_ERR_CONNECT_TIMEOUT"}}), "transport");
  assert.equal(openCupTransportFault(new Error("project parser mismatch")), null);
});

test("OpenCUP: a repeated transport outage admits three distinct projects and retains the remaining 27", async () => {
  const rows = Array.from({length: 30}, (_, i) => ({cup: "C81B2100352" + String(i+1).padStart(4,"0")}));
  const requests = [];
  const result = await runOpenCupBatch([...rows, {cup: null}], 5, async item => {
    requests.push(item.cup);
    return {project: {...item, outcome: "attempted"}, originFault: "transport"};
  }, item => ({...item, outcome: "retained"}));
  assert.equal(result.attempted, 3);
  assert.equal(result.deferred, 27);
  assert.equal(result.stopReason, "transport");
  assert.deepEqual(requests, rows.slice(0,3).map(p=>p.cup));
  assert.deepEqual(result.projects.map(p=>p.cup), [...rows.map(p=>p.cup), null]);
  assert.equal(result.projects.filter(p=>p.outcome === "attempted").length, 3);
});

test("OpenCUP: successful and resource-specific responses reset the failure budget; rate limits stop admissions", async () => {
  const rows = Array.from({length: 10}, (_, i) => ({cup: "C81B2100352" + String(i+1).padStart(4,"0")}));
  const faults = ["transport", "transport", null, "access-denied", "access-denied", null,
                  "transport", "transport", "transport", null];
  let calls = 0;
  const mixed = await runOpenCupBatch(rows, 3, async item => ({project: item, originFault: faults[calls++]}), item=>item);
  assert.equal(mixed.attempted, 9);
  assert.equal(mixed.deferred, 1);
  assert.equal(mixed.stopReason, "transport");
  calls = 0;
  const limited = await runOpenCupBatch(rows, 3, async item => ({project: item, originFault: calls++ === 0 ? "rate-limit" : null}), item=>item);
  assert.equal(limited.attempted, 3); // already-started wave, never a new one
  assert.equal(limited.deferred, 7);
  assert.equal(limited.stopReason, "rate-limit");
  const duplicate = await runOpenCupBatch([rows[0], rows[0], rows[0], rows[1], rows[2], rows[3]], 3,
    async item=>({project:item, originFault:"access-denied"}), item=>item);
  assert.equal(duplicate.attempted, 5);
  assert.equal(duplicate.deferred, 1);
});

test("OpenCUP: initial samples rotate across six-hour slots and prioritize a new CUP without changing output order", async () => {
  const rows = Array.from({length: 30}, (_, i) => ({cup: "C81B2100352" + String(i+1).padStart(4,"0")}));
  const origin = Date.parse("2026-12-31T00:00:00Z");
  const seen = new Set();
  for (let slot = 0; slot < 10; slot++) {
    const calls = [];
    const start = openCupBatchStart(new Date(origin + slot * 6 * 3600000).toISOString());
    const result = await runOpenCupBatch(rows, 3, async item => {
      calls.push(item.cup); seen.add(item.cup);
      return {project: item, originFault: "transport"};
    }, item => item, {start});
    assert.equal(calls.length, 3);
    assert.deepEqual(result.projects, rows);
  }
  assert.equal(seen.size, 30);
  const calls = [];
  await runOpenCupBatch(rows, 3, async item => {
    calls.push(item.cup); return {project: item, originFault: "transport"};
  }, item=>item, {start: 3, priorityCups: [rows[20].cup, rows[21].cup]});
  assert.deepEqual(calls, [rows[20].cup, rows[3].cup, rows[4].cup]);
});

test("live builder reports OpenCUP completeness even for unchanged payload, never for local repair", async () => {
  const { mkdtemp, mkdir, writeFile, readFile, copyFile, rm } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const path = await import("node:path");
  const { spawnSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  const dir = await mkdtemp(path.join(tmpdir(), "opencup-output-test-"));
  try {
    const source = fileURLToPath(new URL("../", import.meta.url));
    await mkdir(path.join(dir, "scripts/pnrr"), { recursive: true });
    for (const name of ["build-lamezia-pnrr-static-data.mjs", "pnrr/lameziaPnrrCore.mjs",
                        "pnrr/openCupRefresh.mjs"]) {
      await copyFile(path.join(source, name), path.join(dir, "scripts", name));
    }
    const albo = path.join(dir, "data/public/albo");
    await mkdir(albo, { recursive: true });
    for (const file of ["latest.json", "delibere-archive.json", "documents-manifest.json",
                       "reviewed-document-serving-allowlist.json"]) {
      await writeFile(path.join(albo, file), JSON.stringify({ items: [], excluded: [], documents: [] }));
    }
    const preload = path.join(dir, "fixture.mjs");
    await writeFile(preload, `
      let fixtureOpenCupCalls = 0;
      globalThis.fetch = async input => {
        const url = String(input);
        if (url === "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr") {
          if (process.env.FIXTURE_OPENCUP.startsWith("batch-"))
            return new Response(Array.from({length: 5}, (_, i) => '<a href="/it/attuazione-misure-pnrr/328' + (i+1) + '">Synthetic</a>').join(''));
          return new Response('<a href="/it/attuazione-misure-pnrr/3281">Synthetic</a>');
        }
        if (process.env.FIXTURE_OPENCUP.startsWith("batch-")) {
          const page = /\\/attuazione-misure-pnrr\\/328([1-5])$/.exec(url);
          if (page) return new Response('<h1 data-element="attuator-title">Progetto sintetico ' + page[1] + '</h1><p><b>CUP:</b> C81B2100352000' + page[1] + '</p>');
          if (url.includes("/cup/")) {
            console.log("SYNTHETIC_OPENCUP_REQUEST");
            const status=process.env.FIXTURE_OPENCUP === "batch-rate-limit" ? (fixtureOpenCupCalls++ === 0 ? 429 : 503) : 403;
            return new Response("", {status});
          }
        }
        if (url.endsWith("/attuazione-misure-pnrr/3281"))
          return new Response('<h1 data-element="attuator-title">Progetto sintetico</h1><p><b>CUP:</b> C81B21003520001</p>');
        if (url.endsWith("/cup/C81B21003520001"))
          return process.env.FIXTURE_OPENCUP === "missing" ? new Response("", {status: 403})
            : new Response('<div id="resRicerca"><h2>Progetto sintetico</h2>CUP: <strong>C81B21003520001</strong></div>');
        throw new Error("Unexpected synthetic request");
      };
    `);
    const output = path.join(dir, "github-output");
    const summary = path.join(dir, "github-summary");
    const feed = path.join(dir, "artifacts/lamezia-trasparente/src/data/generated/lameziaPnrrProjects.json");
    async function run(mode, ...flags) {
      await writeFile(output, "");
      await writeFile(summary, "");
      const result = spawnSync(process.execPath, ["--import", preload,
        path.join(dir, "scripts/build-lamezia-pnrr-static-data.mjs"), ...flags], {
        cwd: dir, encoding: "utf8", timeout: 15000,
        env: { ...process.env, GITHUB_OUTPUT: output, GITHUB_STEP_SUMMARY: summary,
               FIXTURE_OPENCUP: mode, LAMEZIA_PNRR_MIN_PROJECTS: "1",
               LAMEZIA_PNRR_FETCH_CONCURRENCY: "1", LAMEZIA_PNRR_OPENCUP_FETCH_CONCURRENCY: mode === "batch-rate-limit" ? "3" : "1" },
      });
      assert.equal(result.status, 0, result.stderr + result.stdout);
      return { text: result.stdout, output: await readFile(output, "utf8"),
               summary: await readFile(summary, "utf8"),
               feed: JSON.parse(await readFile(feed, "utf8")) };
    }
    const fresh = await run("fresh");
    assert.equal(fresh.output, "opencup_complete=true\n");
    assert.match(fresh.summary, /OpenCUP: 1\/1 aggiornate, 0 conservate, 0 in attesa/);
    const unchanged = await run("fresh");
    assert.match(unchanged.text, /already matches/);
    assert.equal(unchanged.output, "opencup_complete=true\n");
    const retained = await run("missing");
    assert.equal(retained.output, "opencup_complete=false\n");
    assert.match(retained.summary, /OpenCUP: 0\/1 aggiornate, 1 conservate, 0 in attesa/);
    assert.deepEqual(retained.feed.projects[0].opencup, fresh.feed.projects[0].opencup);
    assert.equal(retained.feed.projects[0].opencup_acquisition.status, "stale");
    const local = await run("missing", "--reconcile-local");
    assert.equal(local.output, "");
    assert.equal(local.summary, "");
    assert.deepEqual(local.feed.projects, retained.feed.projects);
    const unavailable = await run("batch-missing");
    assert.equal((unavailable.text.match(/SYNTHETIC_OPENCUP_REQUEST/g) ?? []).length, 3);
    assert.match(unavailable.text, /3 project acquisitions started, 2 deferred without a request/);
    assert.equal(unavailable.output, "opencup_complete=false\n");
    assert.match(unavailable.summary, /OpenCUP: 0\/5 aggiornate, 1 conservate, 4 in attesa/);
    assert.deepEqual(unavailable.feed.projects.find(p => p.cup === CUP).opencup, fresh.feed.projects[0].opencup);
    const rateLimited = await run("batch-rate-limit");
    assert.equal((rateLimited.text.match(/SYNTHETIC_OPENCUP_REQUEST/g) ?? []).length, 3);
    assert.match(rateLimited.text, /3 project acquisitions started, 2 deferred without a request; batch stopped \(rate-limit\)/);
    assert.equal(rateLimited.output, "opencup_complete=false\n");
    assert.deepEqual(rateLimited.feed.projects, unavailable.feed.projects);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
