import { describe, expect, it } from "vitest";
import type { Publication } from "@workspace/api-client-react";

import vocabulary from "../../../../data/public/albo/registro-voci.json";
import { ALBO_RECORDS, officialRecordHref } from "@/lib/alboRegister";
import { delibereRecenti } from "@/data/delibereRecenti";
import {
  DELIBERE_ARCHIVE_ITEMS,
  DELIBERE_ARCHIVE_SUMMARY,
  type DeliberaArchiveItem,
} from "@/data/delibereArchive";
import {
  ALL_DELIBERE_THEMES,
  NO_SUBJECT,
  DEFAULT_DELIBERA_FILTERS,
  UNCLASSIFIED_DELIBERE_THEME,
  apiDeliberaNumber,
  deliberaThemeOptions,
  filterDelibere,
  isMunicipalAlboOrigin,
  mergeDelibere,
  parseDeliberaReaderState,
  updateDeliberaReaderSearch,
} from "@/lib/delibereView";

it("adds verified Costabile Futuro context to the existing Giunta 307 without duplicating its act", () => {
  const matching = delibereRecenti.filter((item) => item.publicationNumber === "2026/4107");
  expect(matching).toHaveLength(1);
  expect(matching[0]).toMatchObject({
    origin: "jcitygov",
    actNumber: "307",
    actDate: "2026-12-12",
    publicationEnd: "2026-12-29",
    sourceUrl: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292756",
    publicVisibility: "publishable_with_minimisation",
    attachments: [],
  });
});

it("makes Giunta 310 searchable without republishing the underlying act", () => {
  const matching = delibereRecenti.filter((item) => item.publicationNumber === "2026/4201");
  expect(matching).toHaveLength(1);
  expect(matching[0]).toMatchObject({
    origin: "jcitygov",
    actNumber: "310",
    actDate: "2026-12-18",
    publicationEnd: "2027-01-02",
    subject: "Fabbrica – Spazi Civici per la Gioventù: approvata la partecipazione del Comune",
    sourceUrl: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/295297",
    publicVisibility: "publishable_with_minimisation",
    attachments: [],
  });
});

it("preserves safe official links when observed Giunta 323–330 enter the cumulative index", () => {
  for (let n = 4283; n <= 4290; n++) {
    const registration = `2026/${n}`;
    const record = ALBO_RECORDS.find((r) => r.number === registration);
    expect(record?.kind).toBe("delibera-giunta");
    const rows = delibereRecenti.filter((r) => r.publicationNumber === registration);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      actNumber: String(n - 3960),
      actDate: "2026-12-24",
      publicationEnd: "2027-01-08",
      sourceUrl: officialRecordHref(record!),
      publicVisibility: "publishable_with_minimisation",
      attachments: [],
    });
  }
});

function publicIdFromProgressivo(progressivo: string): string {
  return `albo-${progressivo.replace("/", "-")}`;
}

function apiPublication(overrides: Partial<Publication> = {}): Publication {
  const progressivo = overrides.progressivo ?? "2026/9001";
  const displayTitle = "Titolo API standardizzato e leggibile.";
  return {
    id: 9001,
    publicId: overrides.publicId ?? publicIdFromProgressivo(progressivo),
    progressivo,
    tipologia: "DELIBERAZIONE DI GIUNTA",
    category: "delibera",
    subcategory: "giunta",
    provenienza: "SETTORE GOVERNO DEL TERRITORIO",
    oggetto: "OGGETTO RAW API DA NON PUBBLICARE COME TITOLO",
    dataAtto: "2026-08-24",
    pubStart: "2026-08-24",
    pubEnd: "2026-09-08",
    numRegSet: "999",
    numRegGen: "216",
    cups: [],
    isPnrr: false,
    attachments: [],
    isNew: false,
    firstSeenAt: "2026-08-24T11:40:17.244Z",
    macrotema: "altro",
    presentation: {
      display_title: displayTitle,
      action_id: "approvazione",
      action_label: "Approvazione",
      search_text: displayTitle.toLowerCase(),
      area_theme: {
        schema_version: "publication-area-theme.v1",
        taxonomy_id: "municipal-public-act-area-theme-it",
        taxonomy_version: "2026-08-30.1",
        theme_id: "territorio_edilizia",
        theme_label: "Urbanistica, edilizia e territorio",
        confidence: "high",
        basis: "deterministic_rule",
        rule_id: "building-permits",
        evidence: [],
        null_reason: null,
        override: null,
      },
      standardisation: {
        schema_version: "publication-standardisation.v1",
        profile_id: "albo-public-title-it",
        profile_version: "2026-08-30.2",
        input_field: "subject",
        input_field_preserved: true,
        status: "standardised_automatically",
        transformations: [],
        layout_flags: [],
        review_reasons: [],
      },
    },
    publicSafety: {
      policy_id: "albo-public-safety",
      policy_version: "2026-08-30.1",
      standardisation_profile_id: "albo-public-title-it",
      standardisation_profile_version: "2026-08-30.2",
      public_visibility: "publishable",
      privacy_risk: "low",
      reason: null,
      projection_schema_version: "public-act-projection.v1",
      attachments_attested: false,
      markdown_attested: false,
      attestation_status: "valid",
      attestation_reason: null,
      attestation_source: "albo_ingestion",
      attested_at: "2026-08-24T11:40:17.244Z",
      source_fingerprint_verified: true,
    },
    ...overrides,
  };
}

function archiveItem(
  overrides: Partial<DeliberaArchiveItem> & {
    displayTitle?: string;
    themeId?: string | null;
    themeLabel?: string | null;
  } = {},
): DeliberaArchiveItem {
  const {
    displayTitle = "Approvazione del piano comunale per gli spazi pubblici.",
    themeId = "bilancio_tributi",
    themeLabel = "Bilancio, tributi e partecipate",
    ...itemOverrides
  } = overrides;
  const id = itemOverrides.id ?? "albo-2026-9001";
  return {
    id,
    public_id: itemOverrides.public_id ?? id,
    source: "Albo Pretorio Comune di Lamezia Terme",
    source_url: "https://albo.example.test",
    retrieved_at: "2026-08-24T11:40:17.244Z",
    publication_number: "2026/9001",
    publication_start: "2026-08-24",
    publication_end: "2026-09-08",
    office: "SEGRETERIA GENERALE",
    act_type: "DELIBERAZIONE DI GIUNTA",
    act_number: "101",
    act_date: "2026-08-24",
    subject: displayTitle,
    content_hash: "synthetic-public-safe-hash",
    verification_status: "official_source_acquired",
    privacy_risk: "low",
    public_visibility: "publishable",
    classification: {
      dictionary_version: "test.v1",
      sector: {
        id: "segreteria_generale",
        label: "Segreteria generale",
        description: "Fixture di test.",
        confidence: "high",
        basis: "office",
      },
      act_category: {
        id: "deliberazioni",
        label: "Deliberazioni",
        description: "Fixture di test.",
        confidence: "high",
        basis: "act_type",
      },
    },
    known_limits: [],
    public_note: null,
    deliberation_body: "giunta",
    presentation: {
      display_title: displayTitle,
      action_id: "approvazione",
      action_label: "Approvazione",
      search_text: displayTitle.toLowerCase(),
      area_theme: {
        schema_version: "publication-area-theme.v1",
        taxonomy_id: "municipal-public-act-area-theme-it",
        taxonomy_version: "2026-08-30.1",
        theme_id: themeId,
        theme_label: themeLabel,
        confidence: themeId ? "high" : null,
        basis: themeId ? "deterministic_rule" : "fallback",
        null_reason: themeId ? null : "input_withheld_for_privacy",
      },
      standardisation: {
        profile_id: "test",
        profile_version: "1",
        input_field: "subject",
      },
    },
    first_observed_at: "2026-08-24T11:40:17.244Z",
    last_observed_at: "2026-08-30T11:50:38.527Z",
    archived_document: null,
    ...itemOverrides,
  };
}

describe("archivio pubblico delle delibere", () => {
  it("mantiene coerente l'archivio cumulativo, standardizzato e public-safe", () => {
    expect(DELIBERE_ARCHIVE_SUMMARY.counts).toMatchObject({
      total: DELIBERE_ARCHIVE_ITEMS.length,
      giunta: DELIBERE_ARCHIVE_ITEMS.filter(
        (item) => item.deliberation_body === "giunta",
      ).length,
      consiglio: DELIBERE_ARCHIVE_ITEMS.filter(
        (item) => item.deliberation_body === "consiglio",
      ).length,
      archived_documents: DELIBERE_ARCHIVE_ITEMS.filter(
        (item) => item.archived_document !== null,
      ).length,
    });
    expect(DELIBERE_ARCHIVE_ITEMS.length).toBeGreaterThanOrEqual(63);
    expect(
      DELIBERE_ARCHIVE_ITEMS.every(
        (item) => item.classification.act_category.id === "deliberazioni",
      ),
    ).toBe(true);
    expect(
      DELIBERE_ARCHIVE_ITEMS.some(
        (item) => item.public_visibility === ("do_not_publish" as never),
      ),
    ).toBe(false);
    expect(
      DELIBERE_ARCHIVE_ITEMS.filter((item) => item.archived_document).every(
        (item) =>
          item.public_visibility === "publishable" &&
          item.privacy_risk === "low" &&
          item.archived_document?.platform_path.startsWith(
            "/data/public/albo/documents/2026/",
          ),
      ),
    ).toBe(true);
    expect(
      DELIBERE_ARCHIVE_ITEMS.every(
        (item) =>
          item.public_id === item.id &&
          item.presentation.display_title.length > 0 &&
          item.presentation.search_text.length > 0 &&
          item.presentation.area_theme.taxonomy_id.length > 0 &&
          item.presentation.standardisation.input_field === "subject",
      ),
    ).toBe(true);
    expect(
      DELIBERE_ARCHIVE_ITEMS.some(
        (item) => item.presentation.area_theme.theme_id !== null,
      ),
    ).toBe(true);
    expect(
      DELIBERE_ARCHIVE_ITEMS.filter(
        (item) => item.public_visibility !== "publishable",
      ).every(
        (item) =>
          item.office === null &&
          item.act_type === null &&
          item.content_hash === null &&
          item.archived_document === null &&
          item.presentation.area_theme.theme_id === null,
      ),
    ).toBe(true);
  });

  it("deduplica esclusivamente sul publicId stabile e usa solo presentation per i titoli", () => {
    const archived = archiveItem();
    const duplicate = apiPublication({
      progressivo: "2026/DIFFERENTE",
      publicId: archived.id,
      isNew: true,
    });
    const sameProgressivoDifferentId = apiPublication({
      id: 9002,
      publicId: "albo-2026-9999",
      progressivo: archived.publication_number!,
      presentation: {
        ...apiPublication().presentation,
        display_title: "Secondo titolo da presentation.",
        search_text: "secondo titolo da presentation",
      },
    });
    const merged = mergeDelibere(
      [archived],
      [duplicate, sameProgressivoDifferentId],
    );

    expect(apiDeliberaNumber(duplicate)).toBe("216");
    expect(merged).toHaveLength(2);
    expect(merged.find((item) => item.publicId === archived.id)).toMatchObject({
      origin: "archive+api",
      subject: archived.presentation.display_title,
      internalHref: `/albo/${archived.id}`,
      attachments: [],
      isNew: true,
      verificationStatus: "official_source_acquired",
    });
    const apiOnly = merged.find(
      (item) => item.publicId === sameProgressivoDifferentId.publicId,
    );
    expect(apiOnly?.subject).toBe("Secondo titolo da presentation.");
    expect(apiOnly?.subject).not.toBe(sameProgressivoDifferentId.oggetto);
  });

  it("non reintroduce allegati API nei record archiviati minimizzati", () => {
    const archived = archiveItem({
      id: "albo-2026-9003",
      publication_number: "2026/9003",
      office: null,
      act_type: null,
      content_hash: null,
      privacy_risk: "medium",
      public_visibility: "publishable_with_minimisation",
      public_note: "Record pubblicato con minimizzazione automatica.",
      themeId: null,
      themeLabel: null,
      displayTitle:
        "Oggetto minimizzato per prudenza privacy; consultare la fonte ufficiale.",
    });
    const baseApi = apiPublication();
    const duplicate = apiPublication({
      id: 9003,
      publicId: archived.id,
      progressivo: "2026/9003",
      oggetto: "Dettaglio API da non reintrodurre",
      attachments: [
        {
          name: "atto.pdf",
          tipo: "PDF",
          officialUrl: "https://example.test/atto.pdf",
          storagePath: null,
          contentType: "application/pdf",
          size: 100,
        },
      ],
      publicSafety: {
        ...baseApi.publicSafety,
        attachments_attested: true,
      },
    });
    const item = mergeDelibere([archived], [duplicate])[0];

    expect(item).toMatchObject({
      origin: "archive+api",
      subject:
        "Oggetto minimizzato per prudenza privacy; consultare la fonte ufficiale.",
      internalHref: `/albo/${archived.id}`,
      attachments: [],
      publicVisibility: "publishable_with_minimisation",
    });
    expect(item!.archivedDocumentPath).toBeNull();
  });

  it("espone soltanto allegati API attestati con destinazioni sicure", () => {
    const base = apiPublication();
    const publication = apiPublication({
      publicSafety: {
        ...base.publicSafety,
        attachments_attested: true,
      },
      attachments: [
        {
          name: "atto-attestato.pdf",
          tipo: "PDF",
          officialUrl: "https://albo.example.test/atto.pdf",
          storagePath: "/objects/albo/atto-attestato.pdf",
          contentType: "application/pdf",
          size: 100,
        },
        {
          name: "destinazione-non-sicura.pdf",
          tipo: "PDF",
          officialUrl: "javascript:alert(1)",
          storagePath: null,
          contentType: "application/pdf",
          size: 100,
        },
        {
          name: "percorso-non-sicuro.pdf",
          tipo: "PDF",
          officialUrl: "https://albo.example.test/altro.pdf",
          storagePath: "/objects/../privato.pdf",
          contentType: "application/pdf",
          size: 100,
        },
      ],
    });
    const item = mergeDelibere([], [publication])[0]!;

    expect(item.attachments.map((attachment) => attachment.name)).toEqual([
      "atto-attestato.pdf",
    ]);
  });

  it("filtra per organo, testo, tema, anno e intervallo con conteggi coerenti", () => {
    const giunta = archiveItem({
      displayTitle: "Assestamento generale di bilancio per l'esercizio 2026.",
    });
    const consiglio = archiveItem({
      id: "albo-2025-9002",
      publication_number: "2025/9002",
      act_type: "DELIBERAZIONE DI CONSIGLIO",
      act_number: "202",
      act_date: "2025-07-15",
      deliberation_body: "consiglio",
      themeId: "ambiente_energia",
      themeLabel: "Ambiente, rifiuti ed energia",
      displayTitle:
        "Determinazione tariffe TARI 2025 e scadenze dei pagamenti.",
    });
    const withoutTheme = archiveItem({
      id: "albo-2024-9003",
      publication_number: "2024/9003",
      act_date: "2024-01-10",
      themeId: null,
      themeLabel: null,
      displayTitle: "Metadato minimo non classificato.",
    });
    const merged = mergeDelibere([giunta, consiglio, withoutTheme], []);

    expect(
      filterDelibere(merged, {
        ...DEFAULT_DELIBERA_FILTERS,
        organ: "consiglio",
      }),
    ).toHaveLength(1);
    expect(
      filterDelibere(merged, {
        ...DEFAULT_DELIBERA_FILTERS,
        query: "TARI 2025",
      }),
    ).toHaveLength(1);
    expect(
      filterDelibere(merged, {
        ...DEFAULT_DELIBERA_FILTERS,
        theme: "ambiente_energia",
      }),
    ).toHaveLength(1);
    expect(
      filterDelibere(merged, {
        ...DEFAULT_DELIBERA_FILTERS,
        theme: UNCLASSIFIED_DELIBERE_THEME,
      }),
    ).toHaveLength(1);
    expect(
      filterDelibere(merged, {
        ...DEFAULT_DELIBERA_FILTERS,
        year: "2026",
      }),
    ).toHaveLength(1);
    expect(
      filterDelibere(merged, {
        ...DEFAULT_DELIBERA_FILTERS,
        dateFrom: "2025-01-01",
        dateTo: "2025-12-31",
      }),
    ).toHaveLength(1);
    expect(deliberaThemeOptions(merged)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "ambiente_energia", count: 1 }),
        expect.objectContaining({
          id: UNCLASSIFIED_DELIBERE_THEME,
          count: 1,
        }),
      ]),
    );
  });

  it("include l'intera data finale quando l'API restituisce timestamp ISO", () => {
    const timestamped = mergeDelibere(
      [],
      [
        apiPublication({
          id: 9100,
          publicId: "albo-2026-9100",
          progressivo: "2026/9100",
          dataAtto: "2026-08-24T23:59:59.000Z",
          pubStart: "2026-08-24T11:40:17.244Z",
        }),
      ],
    );

    expect(
      filterDelibere(timestamped, {
        ...DEFAULT_DELIBERA_FILTERS,
        dateFrom: "2026-08-24",
        dateTo: "2026-08-24",
      }),
    ).toHaveLength(1);
    expect(
      filterDelibere(timestamped, {
        ...DEFAULT_DELIBERA_FILTERS,
        dateTo: "2026-08-23",
      }),
    ).toHaveLength(0);
  });

  it("esegue il round-trip deterministico dello stato filtri nell'URL", () => {
    const encoded = updateDeliberaReaderSearch("", {
      query: " TARI 2026 ",
      organ: "consiglio",
      theme: "ambiente_energia",
      year: "",
      dateFrom: "2026-01-01",
      dateTo: "2026-06-30",
    });

    expect(parseDeliberaReaderState(encoded)).toEqual({
      query: "TARI 2026",
      organ: "consiglio",
      theme: "ambiente_energia",
      year: "",
      dateFrom: "2026-01-01",
      dateTo: "2026-06-30",
    });
    expect(
      parseDeliberaReaderState(
        "?organo=sconosciuto&tema=%3Cscript%3E&dal=2026-02-31",
      ),
    ).toMatchObject({
      organ: "all",
      theme: ALL_DELIBERE_THEMES,
      dateFrom: "",
    });
    expect(parseDeliberaReaderState("?anno=2026").year).toBe("2026");
    expect(
      parseDeliberaReaderState("?dal=2026-06-30&al=2026-01-01"),
    ).toMatchObject({ dateFrom: "", dateTo: "" });
  });

  it("integra il nuovo Albo, distingue i richiami e protegge le copie storiche", () => {
    const all = mergeDelibere(DELIBERE_ARCHIVE_ITEMS, [], delibereRecenti);
    for (const old of DELIBERE_ARCHIVE_ITEMS) {
      expect(all.find((r) => r.publicId === old.id)?.archivedDocumentPath).toBe(
        old.archived_document?.platform_path ?? null,
      );
    }
    const observed = all.filter((r) => r.origin === "jcitygov");
    const initial = observed.filter(
      (r) =>
        r.organ === "giunta" &&
        r.actDate?.startsWith("2026") &&
        Number(r.actNumber) >= 279 &&
        Number(r.actNumber) <= 306,
    );
    expect(initial).toHaveLength(28);
    expect(initial[0]).toMatchObject({
      actNumber: "306",
      actDate: "2026-12-10",
      publicationStart: "2026-12-11",
    });
    expect(
      initial.filter((r) => r.subject.includes("proposta al Consiglio")),
    ).toHaveLength(4);
    expect(
      initial.filter((r) => r.publicVisibility === "metadata_only"),
    ).toHaveLength(10);
    expect(
      initial.every(
        (r) => !r.archivedDocumentPath && r.attachments.length === 0,
      ),
    ).toBe(true);
    const duplicate = {
      ...initial[0]!,
      origin: "citation" as const,
      publicId: "citation-copy",
    };
    expect(mergeDelibere([], [], [duplicate, ...initial])).toEqual(initial);
  });

  it("ha ogni delibera vista all’Albo, con l’argomento quando manca una sintesi", () => {
    const all = mergeDelibere(DELIBERE_ARCHIVE_ITEMS, [], delibereRecenti);
    const known = new Set(
      all.map((r) => [r.organ, r.actNumber, r.actDate?.slice(0, 4)].join("/")),
    );
    const albo = ALBO_RECORDS.filter((r) => r.act && /^delibera-/.test(r.kind));
    expect(albo.length).toBeGreaterThan(100);
    for (const { kind, act } of albo)
      expect(known).toContain(
        [kind.slice(9), act!.number, act!.date.slice(0, 4)].join("/"),
      );
    const historical = delibereRecenti.filter((item) =>
      ALBO_RECORDS.some((r) => r.number === item.publicationNumber && r.source === "tinnvision"),
    );
    expect(historical.length).toBeGreaterThan(0);
    expect(historical.every((item) => item.origin === "tinnvision" && item.lastObservedAt === null)).toBe(true);
    expect(all.find((r) => r.publicId === "albo-2026-4287")).toMatchObject({
      actNumber: "327",
      subject:
        "Canile comunale: scelta la gestione in house della Lamezia Multiservizi",
      themeId: "ambiente_energia",
      publicVisibility: "publishable_with_minimisation",
    });
    // Senza una sintesi controllata resta l’argomento, mai l’oggetto ufficiale.
    const topics = new Set(vocabulary.argomenti.map(({ nome }) => nome));
    for (const r of delibereRecenti)
      if (isMunicipalAlboOrigin(r.origin) && r.publicVisibility === "metadata_only")
        expect(r.subject === NO_SUBJECT || topics.has(r.subject)).toBe(true);
  });

});

it("distingue il visto regionale di Aglioca dall’originale comunale", () => {
  const atto = delibereRecenti.find(d => d.publicId === "citazione-giunta-2026-232");
  expect(atto).toMatchObject({
    origin: "citation",
    actDate: "2026-08-31",
    actNumber: "232",
    publicationStart: null,
    publicationNumber: null,
    sourceUrl: "https://www.regione.calabria.it/wp-content/uploads/2026/12/Atto_Numero_21101_del_04-12-2026-1.pdf",
  });
});

it("distinguishes the historical Albo provider while preserving the previous merge precedence", () => {
  const historical = delibereRecenti.filter((item) => item.origin === "tinnvision");
  expect(historical.length).toBeGreaterThan(0);
  expect(historical.every((item) => item.lastObservedAt === null && item.sourceUrl === null)).toBe(true);
  expect(historical.every((item) => ALBO_RECORDS.some((r) =>
    r.source === "tinnvision" && r.number === item.publicationNumber &&
    r.act?.number === item.actNumber && r.act?.date === item.actDate))).toBe(true);
  const oldProvider = delibereRecenti.map((item) =>
    item.origin === "tinnvision" ? {...item, origin: "jcitygov" as const} : item);
  const samePrecedence = mergeDelibere(DELIBERE_ARCHIVE_ITEMS, [], delibereRecenti)
    .map((item) => item.origin === "tinnvision" ? {...item, origin:"jcitygov" as const} : item);
  expect(samePrecedence).toEqual(mergeDelibere(DELIBERE_ARCHIVE_ITEMS,[],oldProvider));
  const historicalFirst = historical[0]!;
  const newer = {...historicalFirst, origin:"jcitygov" as const, publicId:"newer-copy"};
  expect(mergeDelibere([],[],[historicalFirst,newer])).toEqual([historicalFirst]);
});
