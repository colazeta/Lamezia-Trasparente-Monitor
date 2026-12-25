import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Publication } from "@workspace/api-client-react";

const apiState = vi.hoisted(() => ({
  data: [] as Publication[],
  isLoading: false,
  isError: false,
}));

vi.mock("@/hooks/useCanonicalCivicSnapshot", async () => {
  const retained = (
    await import("../../../../data/public/canonical/civic-snapshot.json")
  ).default;
  return {
    useCanonicalCivicSnapshot: () => ({
      snapshot: retained,
      unavailable: apiState.isError,
    }),
  };
});

import { ALBO_RECORDS } from "@/lib/alboRegister";
import { delibereRecenti } from "@/data/delibereRecenti";
import {
  DELIBERE_ARCHIVE_ITEMS,
  DELIBERE_ARCHIVE_SUMMARY,
  type DeliberaArchiveItem,
} from "@/data/delibereArchive";
import {
  ALL_DELIBERE_THEMES,
  DEFAULT_DELIBERA_FILTERS,
  UNCLASSIFIED_DELIBERE_THEME,
  apiDeliberaNumber,
  deliberaDocumentSummary,
  deliberaOrganCounts,
  deliberaThemeOptions,
  filterDelibere,
  mergeDelibere,
  paginateDelibere,
  parseDeliberaReaderState,
  updateDeliberaReaderSearch,
} from "@/lib/delibereView";
import { Delibere } from "@/pages/Delibere";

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

beforeEach(() => {
  apiState.data = [];
  apiState.isLoading = false;
  apiState.isError = false;
  window.history.replaceState({}, "", "/delibere");
});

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
    expect(deliberaDocumentSummary(item!)).toMatchObject({
      status: "not_archived",
      count: 0,
    });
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
    expect(deliberaDocumentSummary(item)).toMatchObject({
      status: "available",
      count: 1,
    });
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
    expect(
      deliberaOrganCounts(merged, {
        ...DEFAULT_DELIBERA_FILTERS,
        theme: "ambiente_energia",
      }),
    ).toEqual({ all: 1, giunta: 0, consiglio: 1, altro: 0 });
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
      page: 3,
    });

    expect(parseDeliberaReaderState(encoded)).toEqual({
      query: "TARI 2026",
      organ: "consiglio",
      theme: "ambiente_energia",
      year: "",
      dateFrom: "2026-01-01",
      dateTo: "2026-06-30",
      page: 3,
    });
    expect(
      parseDeliberaReaderState(
        "?organo=sconosciuto&tema=%3Cscript%3E&dal=2026-02-31&pagina=-2",
      ),
    ).toMatchObject({
      organ: "all",
      theme: ALL_DELIBERE_THEMES,
      dateFrom: "",
      page: 1,
    });
    expect(parseDeliberaReaderState("?anno=2026").year).toBe("2026");
    expect(
      parseDeliberaReaderState("?dal=2026-06-30&al=2026-01-01"),
    ).toMatchObject({ dateFrom: "", dateTo: "" });
  });

  it("pagina in blocchi stabili senza perdere o duplicare risultati", () => {
    const items = Array.from(
      { length: 45 },
      (_, index) =>
        mergeDelibere(
          [
            archiveItem({
              id: `albo-2026-${index + 1}`,
              publication_number: `2026/${index + 1}`,
            }),
          ],
          [],
        )[0]!,
    );
    const first = paginateDelibere(items, 1, 20);
    const second = paginateDelibere(items, 2, 20);
    const third = paginateDelibere(items, 3, 20);

    expect([
      first.items.length,
      second.items.length,
      third.items.length,
    ]).toEqual([20, 20, 5]);
    expect(
      new Set(
        [...first.items, ...second.items, ...third.items].map(
          (item) => item.publicId,
        ),
      ).size,
    ).toBe(45);
    expect(paginateDelibere(items, 99, 20).currentPage).toBe(3);
  });

  it("rimanda all’avviso comunale sui due portali senza nascondere l’Albo ufficiale", () => {
    render(<Delibere />);

    const coverage = screen.getByRole("region", { name: "Copertura dell'archivio" });
    expect(within(coverage).getByRole("link", { name: "Albo ufficiale" })).toBeVisible();
    expect(within(coverage).getByRole("link", { name: "Dove cercare sui portali del Comune" }))
      .toHaveAttribute("href", "https://www.comune.lamezia-terme.cz.it/it/page/amministrazione-trasparente");
    expect(within(coverage).getByText(/Comune rimanda alla piattaforma precedente/)).toBeVisible();
  });

  it("mostra subito il fallback statico e sposta il focus dopo la paginazione", async () => {
    render(<Delibere />);

    expect(
      screen.getByRole("heading", { name: "Archivio delle delibere" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        `${mergeDelibere(DELIBERE_ARCHIVE_ITEMS, [], delibereRecenti).length} delibere`,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByTestId("delibera-card")).toHaveLength(
      Math.min(PAGE_SIZE_FOR_TEST, DELIBERE_ARCHIVE_ITEMS.length),
    );

    if (DELIBERE_ARCHIVE_ITEMS.length > PAGE_SIZE_FOR_TEST) {
      fireEvent.click(screen.getByRole("button", { name: /Successiva/i }));
      await waitFor(() =>
        expect(new URLSearchParams(window.location.search).get("pagina")).toBe(
          "2",
        ),
      );
      expect(screen.getAllByTestId("delibera-card")).toHaveLength(
        Math.min(
          PAGE_SIZE_FOR_TEST,
          DELIBERE_ARCHIVE_ITEMS.length - PAGE_SIZE_FOR_TEST,
        ),
      );
      expect(screen.getByRole("heading", { name: "Risultati" })).toHaveFocus();
    }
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
    const added = all.find((r) => r.publicId === "albo-2026-4290");
    expect(added).toMatchObject({
      actNumber: "330",
      subject: "Eventi e manifestazioni",
      themeId: "cultura_sport_turismo",
      publicVisibility: "metadata_only",
    });
  });

  it("distingue il registro dei provvedimenti dall’Albo e dalle citazioni", () => {
    window.history.replaceState(
      {},
      "",
      "/delibere?fonte=trasparenza&organo=consiglio&dal=2026-11-03&al=2026-11-03",
    );
    render(<Delibere />);
    const rows = screen.getAllByTestId("delibera-card");
    expect(rows).toHaveLength(5);
    expect(
      screen.getByText(
        "Approvazione del piano di riequilibrio finanziario pluriennale",
      ),
    ).toBeInTheDocument();
    for (const row of rows) {
      expect(row).toHaveTextContent("Nel registro dal 27 nov 2026");
      expect(row).toHaveTextContent("Registro ufficiale");
      expect(row).not.toHaveTextContent(/Pubbl\.|Citata in un altro atto/);
    }
  });

  it("filtra le citazioni del Consiglio per fonte e data, senza inventare pubblicazioni", () => {
    window.history.replaceState(
      {},
      "",
      "/delibere?fonte=citazioni&organo=consiglio",
    );
    render(<Delibere />);
    expect(
      screen.getByRole("combobox", { name: "Filtra per fonte" }),
    ).toHaveValue("citazioni");
    expect(
      screen.getByText("Approvazione del bilancio consolidato 2025"),
    ).toBeInTheDocument();
    for (const row of screen.getAllByTestId("delibera-card")) {
      expect(row).toHaveTextContent("Citata in un altro atto");
      expect(row).toHaveTextContent("Documento che la cita");
      expect(row).not.toHaveTextContent(
        /Pubbl\.|Inizio pubblicazione|PDF archiviato/,
      );
    }
    fireEvent.change(screen.getByRole("combobox", { name: "Mese" }), {
      target: { value: "2026-11" },
    });
    expect(new URLSearchParams(location.search).get("fonte")).toBe("citazioni");
    fireEvent.click(screen.getByRole("button", { name: /Azzera filtri/ }));
    expect(location.search).toBe("");
  });

  it("mostra l’atto e la data di pubblicazione separati e disattiva il link scaduto", () => {
    window.history.replaceState({}, "", "/delibere?fonte=albo&q=2026%2F4059");
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(new Date("2026-12-26T22:59:00Z"));
      const page = render(<Delibere />);
      const card = screen.getByTestId("delibera-card");
      expect(card).toHaveTextContent("Delibera n. 306");
      expect(card).toHaveTextContent("Inizio pubblicazione 11 dic 2026");
      const atlas = "/temi?rif=delibera%3Aalbo-2026-4059";
      expect(card.querySelector('a[href^="https:"]')).toHaveAttribute(
        "href",
        expect.stringMatching(/display\/292298$/),
      );
      expect(card.querySelector('a[href^="/temi?"]')).toHaveAttribute("href", atlas);
      vi.setSystemTime(new Date("2026-12-26T23:00:00Z"));
      page.rerender(<Delibere />);
      expect(card).toHaveTextContent("Pubblicazione conclusa");
      // The public reference remains available. The expired official link does not.
      expect(card.querySelectorAll("a")).toHaveLength(1);
      expect(card.querySelector("a")).toHaveAttribute("href", atlas);
    } finally {
      vi.useRealTimers();
    }
  });

  it("sincronizza ricerca, reset e navigazione indietro/avanti con l'URL", async () => {
    const publicationNumber = DELIBERE_ARCHIVE_ITEMS.find(
      (item) => item.publication_number,
    )?.publication_number;
    if (!publicationNumber)
      throw new Error("Fixture senza numero pubblicazione");
    render(<Delibere />);

    fireEvent.change(
      screen.getByPlaceholderText("Titolo, numero o parola chiave…"),
      { target: { value: publicationNumber } },
    );
    await waitFor(() =>
      expect(new URLSearchParams(window.location.search).get("q")).toBe(
        publicationNumber,
      ),
    );
    expect(
      screen.getByRole("group", { name: "Filtri attivi" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Azzera filtri/i }));
    expect(new URLSearchParams(window.location.search).get("q")).toBeNull();
    expect(
      screen.getByPlaceholderText("Titolo, numero o parola chiave…"),
    ).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: /Giunta \(/i }));
    await waitFor(() =>
      expect(new URLSearchParams(window.location.search).get("organo")).toBe(
        "giunta",
      ),
    );
    fireEvent.click(screen.getByRole("button", { name: /Consiglio \(/i }));
    await waitFor(() =>
      expect(new URLSearchParams(window.location.search).get("organo")).toBe(
        "consiglio",
      ),
    );

    await act(async () => window.history.back());
    await waitFor(() =>
      expect(new URLSearchParams(window.location.search).get("organo")).toBe(
        "giunta",
      ),
    );
    expect(screen.getByRole("button", { name: /Giunta \(/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await act(async () => window.history.forward());
    await waitFor(() =>
      expect(new URLSearchParams(window.location.search).get("organo")).toBe(
        "consiglio",
      ),
    );
  });

  it("distingue la data dell’atto dalla sola pubblicazione anche nei link filtrati", () => {
    const onlyPublication = DELIBERE_ARCHIVE_ITEMS.filter(
      (item) => !item.act_date && item.publication_start,
    );
    expect(onlyPublication.length).toBeGreaterThan(0);
    const page = render(<Delibere />);
    fireEvent.change(screen.getByRole("combobox", { name: "Tipo di data" }), {
      target: { value: "pubblicazione" },
    });
    expect(new URLSearchParams(window.location.search).get("data")).toBe(
      "pubblicazione",
    );
    for (const article of screen.getAllByTestId("delibera-card")) {
      expect(article).toHaveTextContent("Data dell’atto non disponibile");
      expect(article).toHaveTextContent("Inizio pubblicazione");
    }
    const month = onlyPublication[0]!.publication_start!.slice(0, 7);
    fireEvent.change(screen.getByRole("combobox", { name: "Mese" }), {
      target: { value: month },
    });
    const params = new URLSearchParams(window.location.search);
    expect(params.get("data")).toBe("pubblicazione");
    expect(params.get("dal")).toBe(month + "-01");
    const rows = onlyPublication.filter((item) =>
      item.publication_start!.startsWith(month),
    );
    page.unmount();
    render(<Delibere />);
    expect(screen.getAllByTestId("delibera-card")).toHaveLength(
      Math.min(PAGE_SIZE_FOR_TEST, rows.length),
    );
    expect(screen.getByRole("combobox", { name: "Mese" })).toHaveValue(month);
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(window.location.search).toBe("");
    fireEvent.change(screen.getByRole("combobox", { name: "Tipo di data" }), {
      target: { value: "atto" },
    });
    expect(screen.queryByText("Data dell’atto non disponibile")).toBeNull();
    expect(screen.getAllByTestId("delibera-card").length).toBeGreaterThan(0);
  });

  it("mostra solo le copie PDF pubbliche e conserva il filtro in URL", () => {
    render(<Delibere />);
    const button = screen.getByRole("button", { name: "Solo con PDF" });
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(new URLSearchParams(location.search).get("pdf")).toBe("1");
    const count = Math.min(
      PAGE_SIZE_FOR_TEST,
      DELIBERE_ARCHIVE_SUMMARY.counts.archived_documents,
    );
    expect(screen.queryAllByTestId("delibera-card")).toHaveLength(count);
    expect(
      screen.queryAllByRole("link", { name: /PDF archiviato/ }),
    ).toHaveLength(count);
    fireEvent.click(screen.getByRole("button", { name: /Giunta \(/i }));
    expect(new URLSearchParams(location.search).get("pdf")).toBe("1");
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(location.search).toBe("");
  });

  it("preserva lo spazio fra due parole durante la digitazione", () => {
    render(<Delibere />);
    const search = screen.getByPlaceholderText(
      "Titolo, numero o parola chiave…",
    );
    fireEvent.change(search, { target: { value: "piano " } });
    expect(search).toHaveValue("piano ");
  });

  it("ignora righe legacy esterne alla proiezione canonica", () => {
    apiState.data = [
      apiPublication({
        id: 9200,
        publicId: "albo-2026-9200",
        progressivo: "2026/9200",
      }),
    ];
    render(<Delibere />);
    expect(
      screen.queryByText("OGGETTO RAW API DA NON PUBBLICARE COME TITOLO"),
    ).not.toBeInTheDocument();
    expect(screen.getAllByTestId("delibera-card").length).toBeGreaterThan(0);
  });

  it("distingue l'errore API dall'assenza di risultati", () => {
    apiState.isError = true;
    const firstRender = render(<Delibere />);

    expect(screen.getByRole("status", { name: "" })).toHaveTextContent(
      "Aggiornamento online non disponibile",
    );
    expect(screen.getAllByTestId("delibera-card").length).toBeGreaterThan(0);
    expect(
      screen.queryByText("Nessun risultato con questi filtri"),
    ).not.toBeInTheDocument();

    firstRender.unmount();
    apiState.isError = false;
    window.history.replaceState(
      {},
      "",
      "/delibere?q=nessun-risultato-possibile",
    );
    render(<Delibere />);
    expect(
      screen.getByText("Nessun risultato con questi filtri"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Aggiornamento online non disponibile"),
    ).not.toBeInTheDocument();
  });

  it("rende espandibili i titoli lunghi senza mostrare l'oggetto raw API", () => {
    const longItem = DELIBERE_ARCHIVE_ITEMS.find(
      (item) =>
        item.presentation.display_title.length > 150 && item.publication_number,
    );
    if (!longItem?.publication_number) {
      throw new Error("Fixture senza titolo lungo standardizzato");
    }
    window.history.replaceState(
      {},
      "",
      `/delibere?q=${encodeURIComponent(longItem.publication_number)}`,
    );
    apiState.data = [
      apiPublication({
        id: 9998,
        publicId: "albo-2026-9998",
        progressivo: "2026/9998",
      }),
    ];
    render(<Delibere />);

    expect(screen.getByText("Leggi il titolo completo")).toBeInTheDocument();
    expect(
      screen.getAllByText(longItem.presentation.display_title, { exact: true })
        .length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      screen.queryByText("OGGETTO RAW API DA NON PUBBLICARE COME TITOLO"),
    ).not.toBeInTheDocument();
  });
});

const PAGE_SIZE_FOR_TEST = 20;
