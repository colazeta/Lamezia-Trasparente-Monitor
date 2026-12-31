import path from "node:path";
import { fileURLToPath } from "node:url";
import { alboDocumentServingFiles } from "../../albo-document-serving";
import { describe, expect, it } from "vitest";

import {
  COUNCIL_SESSION_V0_CONTEXT_MEDIA_AVAILABILITY,
  COUNCIL_SESSION_V0_CONTEXT_MEDIA_TYPES,
  COUNCIL_SESSION_V0_CONTEXT_RELATIONSHIPS,
  COUNCIL_SESSION_V0_CONTEXT_RESEARCH_STATUSES,
  COUNCIL_SESSION_V0_FIELD_STATUSES,
  COUNCIL_SESSION_V0_STATUSES,
  councilSessionV0ContextMediaAvailabilityLabels,
  councilSessionV0ContextMediaTypeLabels,
  councilSessionV0ContextRelationshipLabels,
  councilSessionV0DemoFixture,
  councilSessionV0FieldStatusLabels,
  councilSessionV0KindLabels,
  councilSessionV0PublicFields,
  councilSessionV0StatusLabels,
  getCouncilSessionV0PublicFieldNote,
  isCouncilSessionV0DemoFixture,
  type CouncilSessionV0Field,
  type CouncilSessionV0FieldStatus,
  type CouncilSessionV0ContextMediaAvailability,
  type CouncilSessionV0ContextMediaType,
  type CouncilSessionV0ContextRelationship,
  type CouncilSessionV0ContextResearchStatus,
  type CouncilSessionV0Status,
} from "./councilSessionV0";
import {
  councilSessionV0ReviewedRecords,
  findCouncilSessionV0ReviewedRecord,
} from "./councilSessionV0Reviewed";

const expectedSessionStatuses: readonly CouncilSessionV0Status[] = [
  "programmata",
  "svolta",
  "sospesa",
  "rinviata",
  "non_verificata",
];

const expectedFieldStatuses: readonly CouncilSessionV0FieldStatus[] = [
  "verificato",
  "parziale",
  "assente",
  "da_verificare",
  "fixture_dimostrativa",
];

const expectedContextRelationships: readonly CouncilSessionV0ContextRelationship[] =
  ["same_session", "possible_same_session", "agenda_item"];

const expectedContextMediaTypes: readonly CouncilSessionV0ContextMediaType[] = [
  "live_stream",
  "full_recording",
  "excerpt",
  "interview",
];

const expectedContextMediaAvailability: readonly CouncilSessionV0ContextMediaAvailability[] =
  ["scheduled", "live", "replay_available", "unavailable"];

const expectedContextResearchStatuses: readonly CouncilSessionV0ContextResearchStatus[] =
  ["not_run", "checked_no_match", "reviewed_matches"];

const forbiddenAccusatoryTerms = [
  "corruzione",
  "illecito",
  "illegalità",
  "omissione",
  "colpevole",
] as const;

describe("councilSessionV0", () => {
  it("only links to available Albo copies with the recorded digest", () => {
    const root = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "../../../..",
    );
    const allowed = new Set(
      alboDocumentServingFiles(root).map((file) => "/" + file),
    );
    const broken: string[] = [];
    for (const session of councilSessionV0ReviewedRecords) {
      const primary = session.provenance;
      if (!primary) continue;
      for (const source of [primary, ...(primary.supplementalEvidence ?? [])]) {
        const url = source.archivedDocumentUrl;
        if (!url) continue;
        if (
          !allowed.has(url) ||
          !source.documentSha256 ||
          !url.endsWith("/" + source.documentSha256 + ".pdf")
        ) {
          broken.push(session.id);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it("declares the required session and source states", () => {
    expect(COUNCIL_SESSION_V0_STATUSES).toEqual(expectedSessionStatuses);
    expect(COUNCIL_SESSION_V0_FIELD_STATUSES).toEqual(expectedFieldStatuses);
    expect(COUNCIL_SESSION_V0_CONTEXT_RELATIONSHIPS).toEqual(
      expectedContextRelationships,
    );
    expect(COUNCIL_SESSION_V0_CONTEXT_RESEARCH_STATUSES).toEqual(
      expectedContextResearchStatuses,
    );
    expect(COUNCIL_SESSION_V0_CONTEXT_MEDIA_TYPES).toEqual(
      expectedContextMediaTypes,
    );
    expect(COUNCIL_SESSION_V0_CONTEXT_MEDIA_AVAILABILITY).toEqual(
      expectedContextMediaAvailability,
    );

    for (const status of expectedSessionStatuses) {
      expect(councilSessionV0StatusLabels[status]).toEqual(expect.any(String));
    }

    for (const status of expectedFieldStatuses) {
      expect(councilSessionV0FieldStatusLabels[status]).toEqual(
        expect.any(String),
      );
    }

    for (const relationship of expectedContextRelationships) {
      expect(councilSessionV0ContextRelationshipLabels[relationship]).toEqual(
        expect.any(String),
      );
    }

    for (const mediaType of expectedContextMediaTypes) {
      expect(councilSessionV0ContextMediaTypeLabels[mediaType]).toEqual(
        expect.any(String),
      );
    }

    for (const availability of expectedContextMediaAvailability) {
      expect(
        councilSessionV0ContextMediaAvailabilityLabels[availability],
      ).toEqual(expect.any(String));
    }

    expect(councilSessionV0KindLabels).toEqual({
      council: "Consiglio comunale",
      commission: "Commissione consiliare",
    });
  });

  it("keeps the demo fixture explicitly marked as demonstrative", () => {
    expect(isCouncilSessionV0DemoFixture(councilSessionV0DemoFixture)).toBe(
      true,
    );
    expect(councilSessionV0DemoFixture.isDemoFixture).toBe(true);
    expect(councilSessionV0DemoFixture.id).toContain("demo");
    expect(councilSessionV0DemoFixture.title.value).toContain(
      "esempio dimostrativo",
    );
    expect(councilSessionV0DemoFixture.sourceLink.value).toBeNull();
    expect(councilSessionV0DemoFixture.contextResearch.status).toBe("not_run");
    expect(councilSessionV0DemoFixture.contextResearch.articles).toEqual([]);
    expect(councilSessionV0DemoFixture.contextResearch.media).toEqual([]);
  });

  it("exposes all public fields with a source state and a data limit", () => {
    expect(councilSessionV0PublicFields).toEqual([
      "title",
      "scheduledAt",
      "sessionStatus",
      "agenda",
      "sourceLink",
      "liveStreaming",
      "recording",
      "minutesOrReport",
      "lastCheckedAt",
      "dataLimits",
    ]);

    const fields = councilSessionV0PublicFields.map(
      (fieldKey) => councilSessionV0DemoFixture[fieldKey],
    );

    for (const field of fields) {
      expect(field.key).toEqual(expect.any(String));
      expect(field.label).toEqual(expect.any(String));
      expect(COUNCIL_SESSION_V0_FIELD_STATUSES).toContain(field.sourceStatus);
      expect(field.limit.length).toBeGreaterThan(0);
    }
  });

  it("allows missing and partial data without presenting them as verified", () => {
    const missingFields: readonly CouncilSessionV0Field<unknown>[] = [
      councilSessionV0DemoFixture.sourceLink,
      councilSessionV0DemoFixture.liveStreaming,
      councilSessionV0DemoFixture.recording,
      councilSessionV0DemoFixture.minutesOrReport,
    ];

    for (const field of missingFields) {
      expect(field.value).toBeNull();
      expect(field.sourceStatus).not.toBe("verificato");
      expect(getCouncilSessionV0PublicFieldNote(field)).toMatch(
        /non|Nessun|Informazione/,
      );
    }
  });

  it("uses cautious public notes without accusatory language", () => {
    const notes = [
      councilSessionV0DemoFixture,
      ...councilSessionV0ReviewedRecords,
    ].flatMap((session) =>
      councilSessionV0PublicFields.map((fieldKey) =>
        getCouncilSessionV0PublicFieldNote(session[fieldKey]),
      ),
    );

    for (const note of notes) {
      const lower = note.toLocaleLowerCase("it-IT");
      for (const term of forbiddenAccusatoryTerms) {
        expect(lower).not.toContain(term);
      }
    }
  });

  it("publishes source-traceable records for both council and commission notices", () => {
    expect(councilSessionV0ReviewedRecords).toHaveLength(104);
    expect(
      new Set(councilSessionV0ReviewedRecords.map((item) => item.kind)),
    ).toEqual(new Set(["council", "commission"]));

    for (const session of councilSessionV0ReviewedRecords) {
      expect(session.isDemoFixture).toBe(false);
      if (session.provenance) {
        expect(session.provenance.noticeId).toMatch(/^albo-2026-/);
        expect(session.provenance.publicationNumber).toMatch(/^2026\//);
        expect(
          [
            "albo.tinnvision.cloud",
            "lameziaterme.trasparenza-valutazione-merito.it",
          ].some((host) => session.provenance?.sourceUrl.includes(host)),
        ).toBe(true);
        expect(session.provenance.sourceContentHash).toMatch(/^[a-f0-9]{64}$/);
      } else {
        expect(
          new Set([
            "editorial-consiglio-bilancio-riequilibrio-2026-11",
            "editorial-consiglio-aperto-scordovillo-2026-11",
            "editorial-commissione-isola-pedonale-2026-11",
            "editorial-commissione-i-polizia-mortuaria-2026-11",
            "editorial-commissione-i-sfiducia-presidente-2026-10",
            "editorial-commissione-ii-ciclo-bilancio-2026-10",
          ]),
        ).toContain(session.id);
        expect(session.scheduledAt.value).toBeNull();
        expect(session.scheduledAt.sourceStatus).toBe("da_verificare");
      }
      expect(session.lastCheckedAt.value).toBeTruthy();
      expect(["reviewed_matches", "checked_no_match"]).toContain(
        session.contextResearch.status,
      );
      expect(session.contextResearch.checkedAt).toBeTruthy();
      if (session.contextResearch.status === "reviewed_matches") {
        expect(session.contextResearch.articles.length).toBeGreaterThan(0);
      } else {
        expect(session.contextResearch.articles).toEqual([]);
        expect(session.contextResearch.media).toEqual([]);
      }
      for (const article of session.contextResearch.articles) {
        expect(article.url).toMatch(/^https:\/\//);
        expect(article.publisher.length).toBeGreaterThan(0);
        expect(article.relevanceNote.length).toBeGreaterThan(0);
        expect(Date.parse(article.reviewedAt)).not.toBeNaN();
      }
      for (const media of session.contextResearch.media) {
        expect(media.url).toMatch(/^https:\/\//);
        expect(COUNCIL_SESSION_V0_CONTEXT_MEDIA_TYPES).toContain(
          media.mediaType,
        );
        expect(COUNCIL_SESSION_V0_CONTEXT_MEDIA_AVAILABILITY).toContain(
          media.availability,
        );
        expect(media.relevanceNote.length).toBeGreaterThan(0);
        expect(Date.parse(media.reviewedAt)).not.toBeNaN();
      }
    }
  });

  it("keeps the presidency notice separate from the four official decisions and the unverified minutes", () => {
    const session = findCouncilSessionV0ReviewedRecord(
      "albo-2026-2491-consiglio-comunale-2026-07-21",
    );
    expect(session?.scheduledAt.value).toBe("2026-07-21");
    expect(session?.scheduledAt.limit).toContain("12:08");
    expect(session?.sessionStatus.value).toBe("svolta");
    expect(session?.agenda.sourceStatus).toBe("verificato");
    expect(session?.agenda.value).toHaveLength(4);
    expect(session?.agenda.sourceUrl).toBe(
      "https://www.delibo.it/api/documento/5Eu0Aj-byUOURwi2",
    );
    expect(session?.minutesOrReport.value).toBeNull();
    expect(session?.recording.value).toBeNull();
    expect(session?.provenance?.sourceReviewStatus).toBe(
      "reviewed_against_official_decisions",
    );
    const sources = [
      session?.provenance,
      ...(session?.provenance?.supplementalEvidence ?? []),
    ];
    expect(sources.map((source) => source?.publicationNumber)).toEqual([
      "2026/2491",
      "2026/2492",
      "2026/2503",
      "2026/2504",
    ]);
    expect(
      sources.every((source) => source?.archivedDocumentUrl === null),
    ).toBe(true);
    expect(new Set(sources.map((source) => source?.documentSha256)).size).toBe(
      4,
    );
  });

  it("materializes the 27 November V Commission notice from the current official Albo", () => {
    const session = findCouncilSessionV0ReviewedRecord(
      "albo-2026-286932-commissione-v-2026-11-27",
    );

    expect(session).toBeDefined();
    expect(session?.kind).toBe("commission");
    expect(session?.scheduledAt.value).toBe("2026-11-27T09:00:00+01:00");
    expect(session?.scheduledAt.sourceStatus).toBe("verificato");
    expect(session?.agenda.value).toEqual([
      "Regolamenti in itinere. Programmazione lavori.",
    ]);
    expect(session?.sessionStatus.value).toBe("non_verificata");
    expect(session?.provenance).toEqual(
      expect.objectContaining({
        noticeId: "albo-2026-286932",
        publicationNumber: "2026/albo-286932",
        sourceUrl: expect.stringContaining(
          "lameziaterme.trasparenza-valutazione-merito.it",
        ),
        documentUrl: expect.stringContaining("id=741264"),
        archivedDocumentUrl:
          "/data/public/albo/documents/2026/f6aae644fb9b074a56ba3fba422469d91de4bfc2b17cc170c3b35e6d4e689f34.pdf",
        documentSha256:
          "f6aae644fb9b074a56ba3fba422469d91de4bfc2b17cc170c3b35e6d4e689f34",
        sourceReviewStatus: "reviewed_against_official_attachment",
      }),
    );
    expect(session?.contextResearch).toEqual(
      expect.objectContaining({
        status: "checked_no_match",
        checkedAt: "2026-11-28T00:14:04+01:00",
        articles: [],
        media: [],
      }),
    );
    expect(session?.contextResearch.searchNote).toMatch(
      /Parallel Search.*Comune.*Albo.*Delibo.*MDAWAF001.*hash SHA-256.*finestra di ricerca resta aperta/is,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /sede non è indicata.*non viene inferita/i,
    );
  });

  it("materializes the nineteen official Commission sessions from 30 November to 11 December", () => {
    const publicationNumbers = [
      "2026/albo-287714",
      "2026/albo-287718",
      "2026/albo-287720",
      "2026/albo-287733",
      "2026/3932",
      "2026/3933",
      "2026/3995",
      "2026/3996",
      "2026/4002",
    ];
    const sessions = councilSessionV0ReviewedRecords.filter((session) =>
      publicationNumbers.includes(session.provenance?.publicationNumber ?? ""),
    );

    expect(sessions).toHaveLength(19);
    expect(sessions.map((session) => session.scheduledAt.value)).toEqual([
      "2026-12-11T11:00:00+01:00",
      "2026-12-11T10:00:00+01:00",
      "2026-12-10T11:00:00+01:00",
      "2026-12-10T10:00:00+01:00",
      "2026-12-09T11:00:00+01:00",
      "2026-12-09T10:00:00+01:00",
      "2026-12-03T11:00:00+01:00",
      "2026-12-03T10:00:00+01:00",
      "2026-12-03T09:00:00+01:00",
      "2026-12-02T11:00:00+01:00",
      "2026-12-02T10:00:00+01:00",
      "2026-12-02T09:00:00+01:00",
      "2026-12-01T15:30:00+01:00",
      "2026-12-01T10:00:00+01:00",
      "2026-12-01T11:00:00+01:00",
      "2026-11-30T12:00:00+01:00",
      "2026-11-30T11:00:00+01:00",
      "2026-11-30T10:00:00+01:00",
      "2026-11-30T09:00:00+01:00",
    ]);

    expect(
      sessions.find((session) => session.id.includes("287714"))?.agenda.value,
    ).toEqual([
      "Mozione prot. n. 76026/26 avente ad oggetto: avvio della prima microforesta urbana e sviluppo del progetto ‘Lamezia Respira’. Audizione del funzionario arch. Gioacchino Miriello.",
    ]);
    expect(
      sessions.find(
        (session) =>
          session.id.endsWith("2026-12-01") && session.id.includes("287720"),
      )?.agenda.value,
    ).toEqual([
      "Proposta prot. n. 88625/2026: nuova istituzione dell’isola pedonale su Corso Numistrano nel periodo delle festività natalizie, dal 1° dicembre 2026 al 6 gennaio 2027. Audizione dell’assessore Tranquillo Paradiso.",
    ]);
    expect(
      sessions.find(
        (session) =>
          session.id === "albo-2026-288718-commissione-iv-2026-12-02",
      )?.agenda.value,
    ).toEqual([
      "Proposta di deliberazione di C.C. n. 2209 del 30/07/2026 ad oggetto: affidamenti in house alla Lamezia Multiservizi dei servizi di trasporto scolastico e complementari. Audizione della dott.ssa Lucia Molinaro.",
    ]);
    expect(
      sessions.find(
        (session) => session.id === "albo-2026-288717-commissione-v-2026-12-03",
      )?.agenda.value,
    ).toEqual([
      "Regolamento per l'applicazione delle sanzioni pecuniarie amministrative in materia edilizia previste dal D.P.R. 380/2001 e ss.mm. e ii.",
    ]);

    expect(
      sessions.find(
        (session) =>
          session.id === "albo-2026-289929-commissione-iv-2026-12-11",
      )?.agenda.value,
    ).toEqual([
      "Regolamento per la disciplina delle arti di strada.",
      "Eventi sportivi del cartellone natalizio. Audizione dell'assessore allo Sport dott. Salvatore Pirelli.",
      "Avviso pubblico per l'assegnazione d'uso delle palestre scolastiche comunali: stato dell'arte. Audizione del dirigente di Settore ing. Pasqualino Nicotera.",
    ]);
    expect(
      sessions.find(
        (session) => session.id === "albo-2026-289930-commissione-v-2026-12-09",
      )?.agenda.value,
    ).toEqual([
      "Regolamento per l'applicazione delle sanzioni pecuniarie amministrative in materia edilizia previste dal D.P.R. 380/2001 e ss.mm. e ii.",
    ]);

    const expectedDocuments = new Map([
      [
        "2026/albo-287714",
        [
          "742827",
          "9a47eedca0f3b0934c0b168efb2b9192630fd79fd08bd87a85542494062480e2",
        ],
      ],
      [
        "2026/albo-287718",
        [
          "742833",
          "1a1fdb9c1123143c6135dae3ed19d2f927306d525b44ceaf0777cefcf8c23a1a",
        ],
      ],
      [
        "2026/albo-287720",
        [
          "742837",
          "b6fbb9ec3ac755ebd6f1ac97e7770feae0ca735bbbbc9f7527f50b37be07f3d7",
        ],
      ],
      [
        "2026/albo-287733",
        [
          "742860",
          "3a6b9f9e9d6e90a48901d000d0c9b31bf61ac8fac9af822d0f6021b0847246fc",
        ],
      ],
      [
        "2026/3932",
        [
          "745224",
          "0ecc0494c20f5efbe0c72f524b6f98b3d57b9bae29262957fc7ebcbea9110f65",
        ],
      ],
      [
        "2026/3933",
        [
          "745225",
          "ef9c0da8898eeae4d17debaff693d01a3323005b6820979bacce9314f7e3580f",
        ],
      ],
      [
        "2026/3995",
        [
          "748053",
          "0ecdef15481e6417284c33a135ca9f4a3b421502ac25651b11d548779613726e",
        ],
      ],
      [
        "2026/3996",
        [
          "748054",
          "db4752f72727de9ed845cb27c0ca2d098e5fedf95aa475b9430caa99f36d8037",
        ],
      ],
      [
        "2026/4002",
        [
          "748650",
          "f4f5a8764cf319f5e2a636f5c8b9f79cac25ed8c9335165ccd49547a50672aa9",
        ],
      ],
    ]);

    for (const session of sessions) {
      const expected = expectedDocuments.get(
        session.provenance?.publicationNumber ?? "",
      );
      expect(expected).toBeDefined();
      expect(session.provenance?.documentUrl).toContain(`id=${expected?.[0]}`);
      expect(session.provenance?.documentSha256).toBe(expected?.[1]);
      if (session.provenance?.publicationNumber === "2026/4002") {
        expect(session.provenance.archivedDocumentUrl).toBeNull();
        expect(session.provenance.sourceUrl).toContain("/display/290179");
        expect(session.agenda.value).toEqual([
          "Regolamento per l’installazione e la gestione di infrastrutture di ricarica per veicoli elettrici ad accesso pubblico.",
        ]);
        expect(session.minutesOrReport.value).toBeNull();
        expect(session.contextResearch.status).toBe("checked_no_match");
        expect(session.sourceLink.limit).toContain("non ripubblicato");
      } else {
        expect(session.provenance?.archivedDocumentUrl).toContain(
          expected?.[1],
        );
      }
      expect(session.provenance?.sourceReviewStatus).toBe(
        "reviewed_against_official_attachment",
      );
      expect(session.scheduledAt.sourceStatus).toBe("verificato");
      expect(session.agenda.sourceStatus).toBe("verificato");
      expect(session.sessionStatus.value).toBe("non_verificata");
      expect(session.liveStreaming.value).toBeNull();
      expect(session.recording.value).toBeNull();
      expect(session.dataLimits.value?.join(" ")).toMatch(
        /sede non è indicata.*non viene inferita/i,
      );
    }

    const matchedSession = sessions.find(
      (session) => session.id === "albo-2026-287720-commissione-vi-2026-12-01",
    );
    expect(matchedSession?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-12-03T12:18:43+01:00",
        media: [],
        articles: expect.arrayContaining([
          expect.objectContaining({
            publisher: "LameziaTerme.it",
            publishedAt: "2026-12-02T10:37:00+01:00",
            relationship: "same_session",
            url: "https://www.lameziaterme.it/lamezia-natale-centro-proposta-isola-pedonale-su-corso-numistrano/",
          }),
          expect.objectContaining({
            publisher: "City One",
            publishedAt: "2026-12-02",
            relationship: "same_session",
            url: "https://cityonelamezia.it/2026/12/02/natale-a-lamezia-gruppo-consiliare-bevilacqua-presenta-proposta-per-isola-pedonale-su-corso-numistrano/",
          }),
        ]),
      }),
    );
    expect(matchedSession?.contextResearch.searchNote).toMatch(
      /Parallel Search.*calendario ufficiale.*articoli originali.*non certifica/is,
    );

    const newSessions = sessions.filter(
      (session) =>
        session.provenance?.publicationNumber === "2026/3932" ||
        session.provenance?.publicationNumber === "2026/3933",
    );
    expect(newSessions).toHaveLength(4);
    for (const session of newSessions) {
      expect(session.contextResearch).toEqual(
        expect.objectContaining({
          status: "checked_no_match",
          checkedAt: "2026-12-03T18:15:26+01:00",
          articles: [],
          media: [],
        }),
      );
      expect(session.contextResearch.searchNote).toMatch(
        /Parallel Search.*pubblicazioni originali 2026\/3932 e 2026\/3933.*copie immutabili.*finestre di ricerca restano aperte/is,
      );
    }

    const latestIvSessions = sessions.filter(
      (session) => session.provenance?.publicationNumber === "2026/3995",
    );
    expect(latestIvSessions).toHaveLength(3);
    for (const session of latestIvSessions) {
      expect(session.contextResearch).toEqual(
        expect.objectContaining({
          status: "reviewed_matches",
          media: [],
          articles: expect.arrayContaining([
            expect.objectContaining({
              publisher: "LameziaInforma",
              relationship: "agenda_item",
              publishedAt: "2026-12-10T08:39:00+01:00",
            }),
            expect.objectContaining({
              publisher: "LameziaTerme.it",
              relationship: "agenda_item",
              publishedAt: "2026-12-10T08:42:00+01:00",
            }),
            expect.objectContaining({
              publisher: "il Lametino",
              relationship: "agenda_item",
              publishedAt: "2026-12-10T09:08:00+01:00",
            }),
            expect.objectContaining({
              publisher: "Corriere di Lamezia",
              relationship: "agenda_item",
              publishedAt: "2026-12-10",
            }),
            expect.objectContaining({
              publisher: "IlDispaccio",
              relationship: "agenda_item",
              publishedAt: "2026-12-10T08:54:00+01:00",
            }),
          ]),
        }),
      );
      expect(session.contextResearch.searchNote).toMatch(
        /Parallel Search.*(pagine|articolo) original.*(agenda_item|same_session)/is,
      );
    }

    const december10IvSession = latestIvSessions.find(
      (session) => session.scheduledAt.value === "2026-12-10T11:00:00+01:00",
    );
    expect(december10IvSession?.contextResearch).toEqual(
      expect.objectContaining({
        checkedAt: "2026-12-12T11:31:42+01:00",
        articles: expect.arrayContaining([
          expect.objectContaining({
            publisher: "LameziaInforma",
            relationship: "same_session",
            publishedAt: "2026-12-11T14:26:27+01:00",
          }),
        ]),
      }),
    );
    expect(december10IvSession?.contextResearch.articles).toHaveLength(6);
    expect(december10IvSession?.contextResearch.searchNote).toMatch(
      /10 dicembre.*same_session.*14, 16 e 17 dicembre.*non sono state create nuove schede/is,
    );

    const otherLatestIvSessions = latestIvSessions.filter(
      (session) => session.scheduledAt.value !== "2026-12-10T11:00:00+01:00",
    );
    for (const session of otherLatestIvSessions) {
      expect(session.contextResearch.checkedAt).toBe(
        "2026-12-12T05:36:04+01:00",
      );
      expect(session.contextResearch.articles).toHaveLength(5);
    }

    const latestVSession = sessions.find(
      (session) => session.provenance?.publicationNumber === "2026/3996",
    );
    expect(latestVSession?.contextResearch).toEqual(
      expect.objectContaining({
        status: "checked_no_match",
        checkedAt: "2026-12-10T17:31:41+01:00",
        articles: [],
        media: [],
      }),
    );
    expect(latestVSession?.contextResearch.searchNote).toMatch(
      /Parallel Search.*V Commissione.*pagine sulle iniziative sportive natalizie.*IV Commissione/is,
    );

    const latestSessions = [...latestIvSessions, latestVSession].filter(
      (session): session is NonNullable<typeof session> => Boolean(session),
    );

    const priorUnmatchedSessions = sessions.filter(
      (session) =>
        session.id !== matchedSession?.id &&
        !newSessions.includes(session) &&
        !latestSessions.includes(session) &&
        session.provenance?.publicationNumber !== "2026/4002",
    );
    expect(priorUnmatchedSessions).toHaveLength(8);
    for (const session of priorUnmatchedSessions) {
      expect(session.contextResearch).toEqual(
        expect.objectContaining({
          status: "checked_no_match",
          checkedAt: "2026-12-03T12:18:43+01:00",
          articles: [],
          media: [],
        }),
      );
      expect(session.contextResearch.searchNote).toMatch(
        /Parallel Search.*Comune.*Albo.*Delibo.*altre otto sedute.*finestre di ricerca restano aperte/is,
      );
    }
  });

  it("lists the five IV Commission dates from publication 2026/4054 as scheduled only", () => {
    const expected = [
      [14, "11:00", /eventi storicizzati.*Paradiso/i],
      [15, "15:30", /arti di strada.*Vetromilo.*Mammut Teatro/i],
      [16, "11:00", /eventi storicizzati.*Paradiso/i],
      [17, "11:00", /eventi storicizzati.*Paradiso/i],
      [18, "11:00", /^Regolamento per la disciplina delle arti di strada\.$/i],
    ] as const;
    const calendarCoverageDays = new Set([14, 16, 17]);
    for (const [day, time, item] of expected) {
      const session = findCouncilSessionV0ReviewedRecord(
        `albo-2026-292267-commissione-iv-2026-12-${day}`,
      );
      expect(session?.scheduledAt.value).toBe(
        `2026-12-${day}T${time}:00+01:00`,
      );
      expect(session?.sessionStatus.value).toBe("non_verificata");
      expect(session?.agenda.value).toEqual([expect.stringMatching(item)]);
      expect(session?.sourceLink.sourceUrl).toContain("id=753152");
      expect(session?.provenance).toMatchObject({
        publicationNumber: "2026/4054",
        documentSha256:
          "ded7f35386e59dadac50449105fe1a25ea2dd544639c0db8370913625c3e32ef",
        archivedDocumentUrl: null,
      });
      expect(session?.contextResearch.checkedAt).toBe(
        calendarCoverageDays.has(day)
          ? "2026-12-12T17:31:46+01:00"
          : "2026-12-18T17:31:42+01:00",
      );
      expect(session?.contextResearch.media).toEqual([]);
      if (calendarCoverageDays.has(day)) {
        expect(session?.contextResearch).toEqual(
          expect.objectContaining({
            status: "reviewed_matches",
            articles: [
              expect.objectContaining({
                publisher: "LameziaInforma",
                publishedAt: "2026-12-11T14:26:27+01:00",
                relationship: "same_session",
              }),
            ],
          }),
        );
        expect(session?.contextResearch.searchNote).toMatch(
          /Parallel Search.*articolo originale.*14, 16 e 17 dicembre.*same_session.*non certifica/is,
        );
      } else {
        expect(session?.contextResearch).toEqual(
          expect.objectContaining({
            status: "checked_no_match",
            articles: [],
          }),
        );
        expect(session?.contextResearch.searchNote).toMatch(
          /Parallel Search.*15 e 18 dicembre.*non sono emersi articoli.*non esclude pubblicazioni successive/is,
        );
      }
    }
  });

  it("materializes the V Commission session of 14 December from the official notice", () => {
    const session = findCouncilSessionV0ReviewedRecord(
      "albo-2026-292767-commissione-v-2026-12-14",
    );

    expect(session?.scheduledAt.value).toBe("2026-12-14T09:00:00+01:00");
    expect(session?.sessionStatus.value).toBe("non_verificata");
    expect(session?.agenda.value).toEqual([
      "Stato dell'arte sulle schede del piano dei servizi. Audizione dell'assessore Rachele Vanessa Gatto.",
    ]);
    expect(session?.sourceLink.sourceUrl).toContain("id=754272");
    expect(session?.provenance).toMatchObject({
      publicationNumber: "2026/4110",
      sourceReviewStatus: "reviewed_against_official_attachment",
      documentSha256:
        "c0571b9c690f6efcba9f3658c9d48ac71a35007d0dc88485a10dc0ceed504a3d",
      archivedDocumentUrl:
        "/data/public/albo/documents/2026/c0571b9c690f6efcba9f3658c9d48ac71a35007d0dc88485a10dc0ceed504a3d.pdf",
    });
    expect(session?.contextResearch).toEqual(
      expect.objectContaining({
        status: "checked_no_match",
        checkedAt: "2026-12-15T11:31:46+01:00",
        articles: [],
        media: [],
      }),
    );
    expect(session?.contextResearch.searchNote).toMatch(
      /Parallel Search.*2026\/4110.*14 dicembre 2026.*non esclude pubblicazioni successive/is,
    );
  });

  it("materializes the V Commission session of 17 December from publication 2026/4141", () => {
    const session = findCouncilSessionV0ReviewedRecord(
      "albo-2026-294084-commissione-v-2026-12-17",
    );

    expect(session?.scheduledAt.value).toBe("2026-12-17T09:30:00+01:00");
    expect(session?.agenda.value).toEqual([
      "Riordino e ampliamento dei cimiteri cittadini. Audizione dell'assessore Gennaro Gianturco.",
    ]);
    expect(session?.sessionStatus.value).toBe("non_verificata");
    expect(session?.provenance).toMatchObject({
      publicationNumber: "2026/4141",
      documentSha256:
        "9f0e30f09dcb86dd0576f6480a8f3efb5237163474fbe294c77f24e943eb559b",
      archivedDocumentUrl:
        "/data/public/albo/documents/2026/9f0e30f09dcb86dd0576f6480a8f3efb5237163474fbe294c77f24e943eb559b.pdf",
    });
    expect(session?.provenance?.sourceUrl).toContain("/display/294084");
    expect(session?.provenance?.documentUrl).toContain("id=757398");
    expect(session?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-12-20T05:31:42+01:00",
        media: [],
      }),
    );
    expect(session?.contextResearch.articles).toHaveLength(2);
    expect(session?.contextResearch.articles).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          publisher: "il Lametino",
          relationship: "possible_same_session",
          url: "https://www.lametino.it/ultime/lamezia-domani-porta-in-consiglio-comunale-il-tema-dellampliamento-e-riqualificazione-dei-cimiteri-cittadini.html",
        }),
        expect.objectContaining({
          publisher: "LameziaTerme.it",
          relationship: "possible_same_session",
          url: "https://www.lameziaterme.it/lamezia-emergenza-cimiteri-1600-richieste-inevase-per-nuovi-suoli/",
        }),
      ]),
    );
    expect(
      session?.contextResearch.articles.every(
        (article) => article.reviewedAt === "2026-12-20T05:31:42+01:00",
      ),
    ).toBe(true);
    expect(session?.contextResearch.searchNote).toMatch(
      /Parallel Search.*2026\/4141.*stessa comunicazione.*non costituiscono conferme indipendenti.*non modificano i campi istituzionali/is,
    );
  });

  it("materializes the V and VI Commission sessions of 16–18 December from the official notices", () => {
    const commissionV = findCouncilSessionV0ReviewedRecord(
      "albo-2026-293623-commissione-v-2026-12-16",
    );
    const commissionVI17 = findCouncilSessionV0ReviewedRecord(
      "albo-2026-293624-commissione-vi-2026-12-17",
    );
    const commissionVI18 = findCouncilSessionV0ReviewedRecord(
      "albo-2026-293624-commissione-vi-2026-12-18",
    );

    expect(commissionV?.scheduledAt.value).toBe("2026-12-16T09:30:00+01:00");
    expect(commissionV?.agenda.value).toEqual([
      "Regolamento per la monetizzazione sostitutiva della cessione delle aree destinate a standard urbanistici.",
    ]);
    expect(commissionV?.provenance).toMatchObject({
      publicationNumber: "2026/4134",
      documentSha256:
        "0fc5be0fb29f42700681d6541d3d55ff0668b4173d044a415b5c00a83a545986",
      archivedDocumentUrl:
        "/data/public/albo/documents/2026/0fc5be0fb29f42700681d6541d3d55ff0668b4173d044a415b5c00a83a545986.pdf",
    });
    expect(commissionV?.contextResearch).toEqual(
      expect.objectContaining({
        status: "checked_no_match",
        checkedAt: "2026-12-15T23:31:46+01:00",
        articles: [],
        media: [],
      }),
    );

    expect(commissionVI17?.scheduledAt.value).toBe("2026-12-17T12:00:00+01:00");
    expect(commissionVI18?.scheduledAt.value).toBe("2026-12-18T12:00:00+01:00");
    expect(commissionVI17?.agenda.value).toEqual([
      "Coneria Italiana, progetto \"Gelateria condivisa\". Audizione dell'ideatore dell'iniziativa sig. Valentino Pileggi;",
    ]);
    expect(commissionVI18?.agenda.value).toEqual([
      "Regolamento per l'installazione e la gestione di infrastrutture di ricarica per veicoli elettrici ad accesso pubblico.",
    ]);
    for (const session of [commissionVI17, commissionVI18]) {
      expect(session?.sessionStatus.value).toBe("non_verificata");
      expect(session?.provenance).toMatchObject({
        publicationNumber: "2026/4135",
        documentSha256:
          "a34bfe2e13668be3fe13cd2c347788fcdde981139315eb9ee146381f234d1140",
        archivedDocumentUrl:
          "/data/public/albo/documents/2026/a34bfe2e13668be3fe13cd2c347788fcdde981139315eb9ee146381f234d1140.pdf",
      });
      expect(session?.contextResearch.media).toEqual([]);
    }
    expect(commissionVI17?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-12-18T23:31:00+01:00",
        articles: [
          expect.objectContaining({
            publisher: "il Lametino",
            publishedAt: "2026-12-17",
            relationship: "same_session",
          }),
          expect.objectContaining({
            publisher: "LameziaTerme.it",
            publishedAt: "2026-12-17T15:24:00+01:00",
            relationship: "same_session",
          }),
          expect.objectContaining({
            publisher: "LameziaInforma",
            publishedAt: "2026-12-17T15:32:00+01:00",
            relationship: "same_session",
          }),
          expect.objectContaining({
            publisher: "Calabria News 24",
            publishedAt: "2026-12-18T08:01:00+01:00",
            relationship: "same_session",
          }),
        ],
      }),
    );
    expect(commissionVI18?.contextResearch).toEqual(
      expect.objectContaining({
        status: "checked_no_match",
        checkedAt: "2026-12-18T17:31:42+01:00",
        articles: [],
      }),
    );
    expect(commissionV?.contextResearch.searchNote).toMatch(
      /Parallel Search.*2026\/4134.*16 dicembre 2026.*non esclude pubblicazioni successive/is,
    );
    expect(commissionVI17?.contextResearch.searchNote).toMatch(
      /Parallel Search.*LameziaInforma.*Calabria News 24.*VI Commissione.*Gelateria Condivisa.*same_session.*non costituiscono conferme indipendenti/is,
    );
    expect(commissionVI18?.contextResearch.searchNote).toMatch(
      /Parallel Search.*2026\/4135.*18 dicembre 2026.*non esclude pubblicazioni successive/is,
    );
  });

  it("materializes the new I and V Commission sessions from publications 2026/4187 and 2026/4186", () => {
    const commissionI = findCouncilSessionV0ReviewedRecord(
      "albo-2026-294864-commissione-i-2026-12-21",
    );
    const commissionV = findCouncilSessionV0ReviewedRecord(
      "albo-2026-294863-commissione-v-2026-12-18",
    );

    expect(commissionI?.scheduledAt.value).toBe("2026-12-21T09:30:00+01:00");
    expect(commissionI?.agenda.value).toEqual([
      "Prot. n. 97924 del 15 dicembre 2026 della consigliera Maria Lucia Raso: carenza di organico della Polizia Locale.",
    ]);
    expect(commissionI?.provenance).toMatchObject({
      publicationNumber: "2026/4187",
      documentSha256:
        "ac9dbb5764536c81832ad1332003681e0bb92432a00ac889fc79d9792ab9afea",
      archivedDocumentUrl:
        "/data/public/albo/documents/2026/ac9dbb5764536c81832ad1332003681e0bb92432a00ac889fc79d9792ab9afea.pdf",
    });
    expect(commissionI?.provenance?.sourceUrl).toContain("/display/294864");
    expect(commissionI?.provenance?.documentUrl).toContain("id=759204");

    expect(commissionV?.scheduledAt.value).toBe("2026-12-18T09:30:00+01:00");
    expect(commissionV?.agenda.value?.join(" ")).toMatch(
      /lotto n\. 81.*Piano P\.I\.P\..*contrada Rotoli.*CARGOM & SERVICES.*convenzione urbanistica attuativa/is,
    );
    expect(commissionV?.provenance).toMatchObject({
      publicationNumber: "2026/4186",
      documentSha256:
        "deae9fb202328f7bc77037f4c5f8190ed97c39a20e111be29a6c03f97dae9e52",
      archivedDocumentUrl:
        "/data/public/albo/documents/2026/deae9fb202328f7bc77037f4c5f8190ed97c39a20e111be29a6c03f97dae9e52.pdf",
    });
    expect(commissionV?.provenance?.sourceUrl).toContain("/display/294863");
    expect(commissionV?.provenance?.documentUrl).toContain("id=759203");

    for (const session of [commissionI, commissionV]) {
      expect(session?.sessionStatus.value).toBe("non_verificata");
    }
    expect(commissionI?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-12-26T05:34:00+01:00",
        articles: [
          expect.objectContaining({
            publisher: "Prefettura di Catanzaro",
            publishedAt: "2026-12-18T13:13:00+01:00",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            publisher: "City One",
            publishedAt: "2026-12-18",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            publisher: "LameziaTerme.it",
            publishedAt: "2026-12-19T12:27:00+01:00",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            publisher: "Gazzetta del Sud",
            publishedAt: "2026-12-18T12:53:00+01:00",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            publisher: "il Lametino",
            publishedAt: "2026-12-18",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            publisher: "Calabria7",
            publishedAt: "2026-12-18T12:49:00+01:00",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            publisher: "CatanzaroOk",
            publishedAt: "2026-12-18T13:45:00+01:00",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            publisher: "CalabriaUno",
            publishedAt: "2026-12-18",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            publisher: "NtaCalabria",
            publishedAt: "2026-12-18T13:42:00+01:00",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            publisher: "Gazzetta del Sud",
            publishedAt: "2026-12-19T09:34:00+01:00",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            publisher: "il Lametino",
            publishedAt: "2026-12-19",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            publisher: "LameziaTerme.it",
            publishedAt: "2026-12-21T11:53:00+01:00",
            relationship: "same_session",
          }),
          expect.objectContaining({
            publisher: "il Lametino",
            publishedAt: "2026-12-21T16:46:00+01:00",
            relationship: "same_session",
          }),
          expect.objectContaining({ publisher: "il Lametino", publishedAt: "2026-12-22", relationship: "agenda_item" }),
          expect.objectContaining({ publisher: "Calabria News 24", relationship: "agenda_item" }),
        ],
        media: [],
      }),
    );
    expect(commissionI?.contextResearch.searchNote).toMatch(
      /Parallel Search.*pubblicazione Albo 2026\/4187.*LameziaTerme\.it.*il Lametino.*same_session.*stessa dichiarazione di Bernadette Serratore.*non costituiscono conferme indipendenti.*agenda_item.*stessa comunicazione della Prefettura.*medesima nota sindacale/is,
    );
    expect(commissionI?.contextResearch.articles).toHaveLength(15);
    expect(commissionV?.contextResearch).toEqual(
      expect.objectContaining({
        status: "checked_no_match",
        checkedAt: "2026-12-18T17:31:42+01:00",
        articles: [],
        media: [],
      }),
    );
    expect(commissionV?.contextResearch.searchNote).toMatch(
      /Parallel Search.*pubblicazione Albo 2026\/4186.*non esclude pubblicazioni successive/is,
    );
  });

  it("keeps the end-of-year Council calls traceable without duplicating the conditional call", () => {
    const first = findCouncilSessionV0ReviewedRecord("albo-2026-297027-consiglio-comunale-2026-12-28");
    const last = findCouncilSessionV0ReviewedRecord("albo-2026-297640-consiglio-comunale-2026-12-30");

    expect(first?.scheduledAt.value).toBe("2026-12-28T10:00:00+01:00");
    expect(first?.secondConvocationAt).toBe("2026-12-29T11:30:00+01:00");
    expect(first?.agenda.value).toHaveLength(28);
    expect(first?.agenda.value?.[9]).toMatch(/2807.*sanzioni/);
    expect(first?.provenance).toMatchObject({
      publicationNumber: "2026/4260",
      documentSha256: "92e2514539afaa4ff2cd50e8c42f1a46286f8cd9ebde85ca8742228d11429bd1",
    });
    expect(first?.contextResearch.checkedAt).toBe("2026-12-30T04:56:00+01:00");
    expect(first?.contextResearch.articles).toHaveLength(10);
    const gazzettaReplayDay = "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/12/29/lamezia-seduta-monstre-del-consiglio-nuove-aliquote-per-i-tributi-locali-dc882dc8-3260-412a-a68b-d81c3812bc9f/";
    expect(first?.contextResearch.articles.filter(({ url }) => url === gazzettaReplayDay)).toEqual([
      expect.objectContaining({
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-12-29T03:30:00+01:00",
        relationship: "same_session",
        reviewedAt: "2026-12-29T04:53:00+01:00",
        relevanceNote: expect.stringMatching(/testo riservato non è stato consultato/),
      }),
    ]);
    expect(last?.contextResearch.articles.some(({ url }) => url === gazzettaReplayDay)).toBe(false);
    const secondReport = first?.contextResearch.articles.filter(({ url }) => url.endsWith("/71127/"));
    expect(secondReport).toEqual([
      expect.objectContaining({
        publisher: "LameziaInforma",
        publishedAt: "2026-12-28T17:10:41+01:00",
        relationship: "same_session",
        reviewedAt: "2026-12-28T18:23:00+01:00",
        relevanceNote: expect.stringMatching(/non attesta tariffe TARI definitive/),
      }),
    ]);
    expect(last?.contextResearch.articles.some(({ url }) => url.endsWith("/71127/"))).toBe(false);
    const reportUrl = "https://www.lametino.it/ultime/consiglio-comunale-di-lamezia-conferma-aliquote-irpef-imu-e-tari-approvate-anche-alcune-variazioni-di-bilancio.html";
    expect(first?.contextResearch.articles.filter(({ url }) => url === reportUrl)).toEqual([
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-12-28T16:42:00+01:00",
        relationship: "same_session",
        reviewedAt: "2026-12-28T16:53:00+01:00",
      }),
    ]);
    expect(last?.contextResearch.articles.some(({ url }) => url === reportUrl)).toBe(false);
    expect(first?.contextResearch.media).toEqual([
      expect.objectContaining({
        title: "Diretta consiglio comunale del 28 dicembre 2026",
        publisher: "City One",
        url: "https://www.youtube.com/watch?v=R51NsBJswlo",
        publishedAt: "2026-12-28",
        relationship: "possible_same_session",
        mediaType: "live_stream",
        availability: "replay_available",
        reviewedAt: "2026-12-29T04:53:00+01:00",
        relevanceNote: expect.stringMatching(/Non è una registrazione istituzionale/),
      }),
    ]);
    expect(last?.contextResearch.media).toEqual([
      expect.objectContaining({
        url: "https://www.youtube.com/watch?v=-FTKTgPAu9s",
        publisher: "City One",
        relationship: "possible_same_session",
        mediaType: "live_stream",
        availability: "replay_available",
      }),
    ]);
    expect(first?.provenance?.supplementalEvidence?.map((act) => act.publicationNumber)).toEqual([
      "2026/4356", "2026/4355", "2026/4354", "2026/4353",
    ]);
    for (const act of first?.provenance?.supplementalEvidence ?? []) {
      expect(act).toMatchObject({ archivedDocumentUrl: null, documentSha256: expect.stringMatching(/^[a-f0-9]{64}$/) });
    }
    expect(last?.provenance?.supplementalEvidence).toBeUndefined();
    const lameziaInforma = first?.contextResearch.articles.filter((item) => item.url.endsWith("/71041/"));
    expect(lameziaInforma).toHaveLength(1);
    expect(lameziaInforma?.[0]).toMatchObject({
      publisher: "LameziaInforma",
      publishedAt: "2026-12-22T18:33:00+01:00",
      relationship: "same_session",
    });
    expect(last?.contextResearch.articles.some((item) => item.url.endsWith("/71041/"))).toBe(false);
    expect(councilSessionV0ReviewedRecords.filter((item) => item.provenance?.publicationNumber === "2026/4260")).toEqual([first]);

    expect(last?.scheduledAt.value).toBe("2026-12-30T10:00:00+01:00");
    expect(last?.secondConvocationAt).toBeUndefined();
    expect(last?.agenda.value).toHaveLength(16);
    expect(last?.agenda.value?.[0]).toMatch(/86534.*Raul Morelli/);
    expect(last?.provenance).toMatchObject({
      publicationNumber: "2026/4276",
      documentSha256: "7009d226e0f6bb93193bedafed2cb9f3def611a1176e56ac8e2c4f70103c88c2",
    });
    expect(last?.contextResearch.checkedAt).toBe("2026-12-31T05:41:00+01:00");
    expect(last?.contextResearch.articles).toHaveLength(9);
    const gazzettaDecember31 = "https://catanzaro.gazzettadelsud.it/articoli/cronaca/2026/12/31/lamezia-le-criticita-del-territorio-al-centro-dellultimo-consiglio-targato-2026-e12ac97c-55c6-4e17-8684-83f97c2d48b6/";
    expect(last?.contextResearch.articles.filter(({ url }) => url === gazzettaDecember31)).toEqual([
      expect.objectContaining({
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-12-31T03:30:01+01:00",
        relationship: "same_session",
        reviewedAt: "2026-12-31T05:41:00+01:00",
        relevanceNote: expect.stringMatching(/testo integrale non è pubblico/),
      }),
    ]);
    expect(first?.contextResearch.articles.some(({ url }) => url === gazzettaDecember31)).toBe(false);
    const press = last?.contextResearch.articles.filter(({ url }) => /tra-polemiche-interrogazioni-e-mozioni|interrogazioni-su-viabilita-sicurezza-servizi/.test(url));
    expect(press).toEqual([
      expect.objectContaining({ publisher: "il Lametino", relationship: "same_session" }),
      expect.objectContaining({ publisher: "LameziaTerme.it", relationship: "same_session" }),
    ]);
    expect(first?.contextResearch.articles.some(({ url }) => press?.some((item) => item.url === url))).toBe(false);
    expect(last?.contextResearch.articles.filter(({ url }) => url.endsWith("/71065/"))).toEqual([
      expect.objectContaining({
        publisher: "LameziaInforma",
        publishedAt: "2026-12-29T08:00:00+01:00",
        relationship: "same_session",
        relevanceNote: expect.stringMatching(/Morelli.*portualità.*Non attesta/),
      }),
    ]);
    expect(first?.contextResearch.articles.some(({ url }) => url.endsWith("/71065/"))).toBe(false);
    const december30Preview = "https://catanzaro.gazzettadelsud.it/articoli/politica/2026/12/30/lamezia-terme-consiglio-comunale-infuocato-su-attivita-culturali-e-di-fine-anno-12ff085f-5a90-49ac-9784-dfaf76a0b810/";
    expect(first?.contextResearch.articles.filter(({ url }) => url === december30Preview)).toEqual([
      expect.objectContaining({
        publishedAt: "2026-12-30T03:30:00+01:00",
        relationship: "same_session",
        relevanceNote: expect.stringMatching(/28 dicembre.*2026\/4260.*non certifica/),
      }),
    ]);
    expect(last?.contextResearch.articles.filter(({ url }) => url === december30Preview)).toEqual([
      expect.objectContaining({
        publishedAt: "2026-12-30T03:30:00+01:00",
        relationship: "same_session",
        relevanceNote: expect.stringMatching(/30 dicembre.*portualità.*2026\/4276.*non attesta/),
      }),
    ]);
    for (const session of [first, last]) {
      const preview = session?.contextResearch.articles.filter((item) => item.url.includes("6648f60e-f620-4e4e-b4ed-186ae56eebe1"));
      expect(preview).toHaveLength(1);
      expect(preview?.[0]).toMatchObject({
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-12-27T03:30:00+01:00",
        relationship: "same_session",
        relevanceNote: expect.stringMatching(/parte pubblica/),
      });
    }
    expect(last?.agenda.value?.[2]).toMatch(/81741.*via delle Nazioni/);
    expect(last?.contextResearch.articles.find((article) => article.url.endsWith("/71092/"))).toMatchObject({
      publisher: "LameziaInforma",
      publishedAt: "2026-12-25T18:55:00+01:00",
      relationship: "agenda_item",
    });
    expect(first?.contextResearch.articles.some((article) => article.url.endsWith("/71092/"))).toBe(false);

    for (const session of [first, last]) {
      expect(session?.kind).toBe("council");
      expect(session?.venue).toMatch(/Renato Luisi.*Perugini/);
      expect(session?.agenda.sourceStatus).toBe("verificato");
      expect(session?.sessionStatus.value).toBe("non_verificata");
      expect(session?.recording.value).toBeNull();
      expect(session?.liveStreaming.value).toBeNull();
    }
  });

  it("materializes the V Commission session from publication 2026/4223", () => {
    const commissionV = findCouncilSessionV0ReviewedRecord(
      "albo-2026-296164-commissione-v-2026-12-22",
    );

    expect(commissionV?.scheduledAt.value).toBe("2026-12-22T09:30:00+01:00");
    expect(commissionV?.agenda.value?.join(" ")).toMatch(
      /2807.*Regolamento.*sanzioni pecuniarie amministrative.*edilizia.*paesaggistica.*380\/2001/is,
    );
    expect(commissionV?.provenance).toMatchObject({
      publicationNumber: "2026/4223",
      documentSha256:
        "79d89e53489db84e003d0d48b744ee36f0a577c5eae6c4996ae68543a59e1b22",
      archivedDocumentUrl:
        "/data/public/albo/documents/2026/79d89e53489db84e003d0d48b744ee36f0a577c5eae6c4996ae68543a59e1b22.pdf",
    });
    expect(commissionV?.provenance?.sourceUrl).toContain("/display/296164");
    expect(commissionV?.provenance?.documentUrl).toContain("id=762223");
    expect(commissionV?.sessionStatus.value).toBe("non_verificata");
    expect(commissionV?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-12-26T05:34:00+01:00",
        articles: [
          expect.objectContaining({ publisher: "Comune di Lamezia Terme", relationship: "agenda_item" }),
          expect.objectContaining({ publisher: "il Lametino", relationship: "agenda_item" }),
        ],
        media: [],
      }),
    );
    expect(commissionV?.contextResearch.searchNote).toMatch(
      /Parallel Search.*2026\/4260.*soltanto per il tema.*Nessuna fonte specifica/is,
    );
    expect(commissionV?.dataLimits.value?.join(" ")).toMatch(
      /sede non è indicata.*non viene inferita/is,
    );
  });

  it("materializes the II Commission session from publication 2026/4203", () => {
    const commissionII = findCouncilSessionV0ReviewedRecord(
      "albo-2026-295333-commissione-ii-2026-12-21",
    );

    expect(commissionII?.scheduledAt.value).toBe("2026-12-21T10:30:00+01:00");
    expect(commissionII?.agenda.value).toHaveLength(5);
    expect(commissionII?.agenda.value?.join(" ")).toMatch(
      /2795.*2802.*2808.*2803.*partecipazioni.*debiti fuori bilancio/is,
    );
    expect(commissionII?.provenance).toMatchObject({
      publicationNumber: "2026/4203",
      documentSha256:
        "ca9be95d1d1b33bfc06742e2a35614a279dbdcce1f9a455e08c78a6641025b5b",
      archivedDocumentUrl:
        "/data/public/albo/documents/2026/ca9be95d1d1b33bfc06742e2a35614a279dbdcce1f9a455e08c78a6641025b5b.pdf",
    });
    expect(commissionII?.provenance?.sourceUrl).toContain("/display/295333");
    expect(commissionII?.provenance?.documentUrl).toContain("id=760213");
    expect(commissionII?.sessionStatus.value).toBe("non_verificata");
    expect(commissionII?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-12-26T05:34:00+01:00",
        articles: [
          expect.objectContaining({
            publisher: "LameziaInforma",
            publishedAt: "2026-12-19T10:03:00+01:00",
            relationship: "same_session",
          }),
          expect.objectContaining({ publisher: "Comune di Lamezia Terme", relationship: "agenda_item" }),
          expect.objectContaining({ publisher: "il Lametino", relationship: "agenda_item" }),
        ],
        media: [],
      }),
    );
    expect(commissionII?.contextResearch.searchNote).toMatch(
      /Parallel Search.*pubblicazione Albo 2026\/4203.*LameziaInforma.*same_session.*non sono emersi contenuti audiovisivi/is,
    );
  });

  it("materializes the II Commission agenda integration without inferring the session date", () => {
    const session = findCouncilSessionV0ReviewedRecord(
      "albo-2026-291297-commissione-ii-data-non-disponibile",
    );

    expect(session?.provenance).toEqual(
      expect.objectContaining({
        publicationNumber: "2026/4017",
        sourceReviewStatus: "reviewed_against_official_attachment",
        documentSha256:
          "eadea3c6e2879286ded4a6144fd65da4ce0f01922165f1b030e26dbd2cc42b4f",
        archivedDocumentUrl: null,
      }),
    );
    expect(session?.provenance?.sourceUrl).toContain("/display/291297");
    expect(session?.provenance?.documentUrl).toContain("id=750655");
    expect(session?.scheduledAt).toEqual(
      expect.objectContaining({
        value: null,
        sourceStatus: "assente",
      }),
    );
    expect(session?.scheduledAt.limit).toMatch(
      /calendario base prot\. 95329\/2026.*finestra di pubblicazione.*non viene interpretata/is,
    );
    expect(session?.agenda).toEqual(
      expect.objectContaining({
        value: ["Elezione del vicepresidente."],
        sourceStatus: "parziale",
      }),
    );
    expect(session?.sessionStatus).toEqual(
      expect.objectContaining({
        value: "non_verificata",
        sourceStatus: "da_verificare",
      }),
    );
    expect(session?.contextResearch).toEqual(
      expect.objectContaining({
        status: "checked_no_match",
        checkedAt: "2026-12-10T23:31:00+01:00",
        articles: [],
        media: [],
      }),
    );
    expect(session?.contextResearch.searchNote).toMatch(
      /Parallel Search.*pubblicazione 2026\/4017.*calendario base.*non indica data, ora o sede/is,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /finestra di pubblicazione.*non viene presentata come data.*ordine del giorno è parziale/is,
    );
  });

  it("keeps the Scordovillo open-council signal editorial-only until an official notice is acquired", () => {
    const session = findCouncilSessionV0ReviewedRecord(
      "editorial-consiglio-aperto-scordovillo-2026-11",
    );

    expect(session?.provenance).toBeUndefined();
    expect(session?.kind).toBe("council");
    expect(session?.scheduledAt.value).toBeNull();
    expect(session?.sessionStatus.value).toBe("non_verificata");
    expect(session?.agenda.value).toBeNull();
    expect(session?.sourceLink.value).toBeNull();
    expect(session?.liveStreaming.value).toBeNull();
    expect(session?.recording.value).toBeNull();
    expect(session?.contextResearch.articles).toEqual([
      expect.objectContaining({
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-10-28",
        relationship: "possible_same_session",
      }),
      expect.objectContaining({
        publisher: "TV6onAir",
        publishedAt: "2026-10-30",
        relationship: "possible_same_session",
        url: expect.stringContaining("tv6onair.com"),
        relevanceNote: expect.stringMatching(
          /non è una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-11-10",
        relationship: "possible_same_session",
        url: expect.stringContaining("19-novembre"),
        relevanceNote: expect.stringMatching(/nota dei gruppi consiliari/i),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-11-10",
        relationship: "possible_same_session",
        url: expect.stringContaining("scordovillo-convocato"),
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-10",
        relationship: "possible_same_session",
        url: expect.stringContaining(
          "consiglio-comunale-aperto-dedicato-scordovillo",
        ),
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-11-10",
        relationship: "possible_same_session",
        url: expect.stringContaining("corrieredilamezia.it"),
        relevanceNote: expect.stringMatching(
          /stessa nota dei gruppi consiliari.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "NtaCalabria",
        publishedAt: "2026-11-11",
        relationship: "possible_same_session",
        url: expect.stringContaining(
          "lamezia-consiglio-comunale-sgombero-scordovillo",
        ),
        relevanceNote: expect.stringMatching(
          /manca ancora la pubblicazione sull'Albo pretorio.*non una conferma istituzionale indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-11-14",
        relationship: "agenda_item",
        url: expect.stringContaining("gianturco-dopo-aggressione"),
        relevanceNote: expect.stringMatching(
          /non identifica né conferma la seduta/i,
        ),
      }),
      expect.objectContaining({
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-14",
        relationship: "agenda_item",
        url: expect.stringContaining("gianturco-dopo-laggressione"),
        relevanceNote: expect.stringMatching(
          /stessa nota.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Catanzaro Channel",
        publishedAt: "2026-11-14",
        relationship: "agenda_item",
        url: expect.stringContaining("catanzarochannel.it"),
        relevanceNote: expect.stringMatching(
          /non menziona né conferma il Consiglio aperto o il 19 novembre/i,
        ),
      }),
      expect.objectContaining({
        publisher: "ANSA Calabria",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        url: expect.stringContaining("ansa.it/calabria"),
        relevanceNote: expect.stringMatching(/fonte editoriale/i),
      }),
      expect.objectContaining({
        publisher: "Corriere della Calabria",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        url: expect.stringContaining("corrieredellacalabria.it"),
        relevanceNote: expect.stringMatching(/non una fonte istituzionale/i),
      }),
      expect.objectContaining({
        publisher: "LameziaInforma",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        url: expect.stringContaining("lameziainforma.it"),
        relevanceNote: expect.stringMatching(
          /giovedì prossimo.*soltanto come contesto editoriale.*non è una fonte istituzionale/i,
        ),
      }),
      expect.objectContaining({
        publisher: "NoiDiCalabria",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        url: expect.stringContaining("noidicalabria.it"),
        relevanceNote: expect.stringMatching(
          /attribuisce il contenuto ad ANSA.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "CityNow",
        publishedAt: "2026-11-14",
        relationship: "possible_same_session",
        url: expect.stringContaining("citynow.it"),
        relevanceNote: expect.stringMatching(
          /fonte ANSA Calabria.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-11-14",
        relationship: "possible_same_session",
        url: expect.stringContaining(
          "assessore-mimmo-gianturco-aggredito-nella-sede-del-comune",
        ),
        relevanceNote: expect.stringMatching(
          /presidente del Consiglio.*giovedì prossimo.*non è una fonte istituzionale/i,
        ),
      }),
      expect.objectContaining({
        publisher: "LameziaInforma",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        url: expect.stringContaining("70248"),
        relevanceNote: expect.stringMatching(
          /giorno successivo.*10:30.*Sala Luisi.*non è una fonte istituzionale/i,
        ),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        url: expect.stringContaining("trasferite-altre-22-persone"),
        relevanceNote: expect.stringMatching(
          /19 novembre.*Sala Luisi.*fonte editoriale/i,
        ),
      }),
      expect.objectContaining({
        publisher: "LameziaInforma",
        publishedAt: "2026-11-18",
        relationship: "agenda_item",
        url: expect.stringContaining("70330"),
        relevanceNote: expect.stringMatching(
          /comunicazione della Prefettura.*non identifica né conferma la seduta.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-11-18",
        relationship: "agenda_item",
        url: expect.stringContaining("delocalizzazione-dei-rom"),
        relevanceNote: expect.stringMatching(
          /stessa comunicazione della Prefettura.*non identifica né conferma la seduta.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Corriere della Calabria",
        publishedAt: "2026-11-18",
        relationship: "agenda_item",
        url: expect.stringContaining("trasferiti-circa-due-terzi"),
        reviewedAt: "2026-11-22T11:54:00+01:00",
        relevanceNote: expect.stringMatching(
          /stessa comunicazione della Prefettura.*non identifica né conferma la seduta.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Video Calabria",
        publishedAt: "2026-11-18",
        relationship: "agenda_item",
        url: expect.stringContaining("operazioni-nel-campo-di-scordovillo"),
        reviewedAt: "2026-11-22T11:54:00+01:00",
        relevanceNote: expect.stringMatching(
          /stessa comunicazione della Prefettura.*non identifica né conferma la seduta.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "NoiDiCalabria",
        publishedAt: "2026-11-19",
        relationship: "agenda_item",
        url: expect.stringContaining("trasferiti-altri-22-residenti"),
        relevanceNote: expect.stringMatching(
          /stessa comunicazione della Prefettura.*non identifica né conferma la seduta.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-11-11",
        relationship: "possible_same_session",
        url: expect.stringContaining("si-fara-il-punto"),
      }),
      expect.objectContaining({
        publisher: "IlDispaccio",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        url: expect.stringContaining("mimmo-gianturco"),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        url: expect.stringContaining("al-via-i-lavori"),
        title:
          "Lamezia, Consiglio comunale aperto su superamento campo Rom: Amministrazione conferma iter del progetto",
        reviewedAt: "2026-11-20T17:25:00+01:00",
        relevanceNote: expect.stringMatching(
          /aggiornata come resoconto conclusivo.*resta una fonte editoriale/i,
        ),
      }),
      expect.objectContaining({
        publisher: "LameziaInforma",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        url: expect.stringContaining("70346"),
      }),
      expect.objectContaining({
        publisher: "LaC News24",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        url: expect.stringContaining("nzz8u4u7"),
      }),
      expect.objectContaining({
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        url: expect.stringContaining("scintille-in-aula"),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        title:
          "Lamezia: smantellamento Scordovillo, opposizione e sindaci chiedono maggiore coinvolgimento",
        url: expect.stringContaining("smantellamento-scordovillo"),
        reviewedAt: "2026-11-20T23:21:00+01:00",
        relevanceNote: expect.stringMatching(/resta una fonte editoriale/i),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-11-20",
        relationship: "same_session",
        url: expect.stringContaining("presunta-aggressione-allassessore"),
        reviewedAt: "2026-11-21T05:49:00+01:00",
        relevanceNote: expect.stringMatching(
          /nota di Futuro Nazionale.*non una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-11-20",
        relationship: "same_session",
        url: expect.stringContaining("sindaco-chiarisca"),
        reviewedAt: "2026-11-21T05:49:00+01:00",
        relevanceNote: expect.stringMatching(
          /stessa nota di Futuro Nazionale.*non una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-20",
        relationship: "same_session",
        url: expect.stringContaining(
          "presunta-aggressione-assessore-gianturco",
        ),
        reviewedAt: "2026-11-21T11:39:00+01:00",
        relevanceNote: expect.stringMatching(
          /stessa nota di Futuro Nazionale.*non è una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        title: "Dossier Scordovillo a Lamezia, assenti i protagonisti chiave",
        publisher: "NtaCalabria",
        publishedAt: "2026-11-20",
        relationship: "same_session",
        url: expect.stringContaining("dossier-scordovillo-a-lamezia"),
        reviewedAt: "2026-11-21T18:09:00+01:00",
        relevanceNote: expect.stringMatching(
          /Consiglio comunale straordinario.*fonte editoriale.*non certifica/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-11-22",
        relationship: "same_session",
        url: expect.stringContaining("chi-protestava-adesso-ha-capito"),
        reviewedAt: "2026-11-25T17:49:00+01:00",
        relevanceNote: expect.stringMatching(
          /strascichi del Consiglio aperto.*fonte editoriale.*non certifica/i,
        ),
      }),
      expect.objectContaining({
        publisher: "NtaCalabria",
        publishedAt: "2026-11-22",
        relationship: "same_session",
        url: expect.stringContaining("sindaco-murone-chiarisce"),
        reviewedAt: "2026-11-25T17:49:00+01:00",
        relevanceNote: expect.stringMatching(
          /riprende i passaggi essenziali.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        url: expect.stringContaining("furgiuele-non-coinvolto"),
      }),
      expect.objectContaining({
        publisher: "Zoom24",
        publishedAt: "2026-11-19",
        relationship: "possible_same_session",
        url: expect.stringContaining("177322495494"),
      }),
      expect.objectContaining({
        publisher: "Corriere della Calabria",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        url: expect.stringContaining(
          "scontro-consiglio-comunale-lo-moro-murone",
        ),
        relevanceNote: expect.stringMatching(/fonte editoriale/i),
      }),
    ]);
    expect(session?.contextResearch.media).toEqual([
      expect.objectContaining({
        publisher: "ANSA",
        publishedAt: "2026-11-13",
        relationship: "possible_same_session",
        mediaType: "excerpt",
        availability: "replay_available",
        url: expect.stringContaining("videoembed.ansa.it"),
        relevanceNote: expect.stringMatching(/fonte editoriale/i),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-11-16",
        relationship: "agenda_item",
        mediaType: "interview",
        availability: "replay_available",
        url: expect.stringContaining("kHUfWP41N8c"),
        relevanceNote: expect.stringMatching(
          /alloggio assegnato.*non identifica o conferma la seduta/i,
        ),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-11-19",
        relationship: "possible_same_session",
        mediaType: "live_stream",
        availability: "replay_available",
        url: expect.stringContaining("BZYuyK6nhbw"),
        relevanceNote: expect.stringMatching(
          /3:09:48.*Streamed 13h ago.*chat in replica.*collegamento resta possibile.*non valorizza `liveStreaming` o `recording` ufficiali/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Corriere della Calabria",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        mediaType: "interview",
        availability: "replay_available",
        url: expect.stringContaining("gianturco-futuro-inclusione-sociale"),
        relevanceNote: expect.stringMatching(
          /intervista a Mimmo Gianturco.*Consiglio comunale aperto.*contenuto editoriale/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Corriere della Calabria",
        publishedAt: "2026-11-19",
        relationship: "same_session",
        mediaType: "interview",
        availability: "replay_available",
        url: expect.stringContaining("scordovillo-chiusura-definitiva-2027"),
        relevanceNote: expect.stringMatching(
          /intervista a Nino Tarantino.*Consiglio comunale aperto.*contenuto editoriale/i,
        ),
      }),
    ]);
    expect(session?.contextResearch.editorialAgenda).toEqual([
      expect.objectContaining({
        title:
          "Superamento dell'insediamento di Scordovillo e ricollocazione dei residenti",
        confidence: "medium",
      }),
    ]);
    expect(session?.scheduledAt.limit).toMatch(
      /16 novembre.*19 novembre.*soltanto per la ricerca/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /non certific(?:a|ano) programmazione, svolgimento/i,
    );
    expect(session?.contextResearch.checkedAt).toBe(
      "2026-11-25T17:49:00+01:00",
    );
    expect(session?.lastCheckedAt.value).toBe("2026-11-25T17:49:00+01:00");
    expect(session?.contextResearch.articles).toHaveLength(39);
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /Gazzetta del Sud e NtaCalabria del 22 novembre.*`same_session`.*non costituiscono conferme indipendenti/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /pagina originale di il Lametino.*titolo aggiornato.*resoconto conclusivo.*non valorizza stato/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /tre pubblicazioni del 14 novembre.*`agenda_item`.*non identificano o confermano la seduta/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /ANSA Calabria e Corriere della Calabria.*NoiDiCalabria.*CityNow.*`possible_same_session`.*non costituiscono conferme indipendenti/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /contenuto audiovisivo ANSA.*`possible_same_session`.*`mediaType: excerpt`.*`mediaStatus: replay_available`/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /video City One.*`agenda_item`.*`mediaType: interview`.*`mediaStatus: replay_available`.*non identifica o conferma la seduta/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /LameziaInforma.*`possible_same_session`.*giovedì prossimo.*non viene presentata come data ufficiale/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /City One.*`possible_same_session`.*presidente del Consiglio.*non viene trasformato in una data ufficiale/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /LameziaInforma e il Lametino del 18 novembre.*`possible_same_session`.*non valorizzano campi ufficiali/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /ulteriori pagine LameziaInforma e City One del 18 novembre.*`agenda_item`.*stessa comunicazione della Prefettura.*non costituiscono conferme indipendenti/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /Corriere della Calabria e Video Calabria del 18 novembre.*`agenda_item`.*stessa comunicazione della Prefettura.*non costituiscono conferme indipendenti.*non valorizzano campi ufficiali/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /NoiDiCalabria del 19 novembre.*`agenda_item`.*stessa comunicazione della Prefettura.*non costituisce una conferma indipendente/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /Gazzetta del Sud.*IlDispaccio.*Zoom24.*`possible_same_session`/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /resoconti del 19 novembre.*il Lametino.*LameziaInforma.*LaC News24.*LameziaTerme.it.*`same_session`.*fonti editoriali/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /diretta editoriale City One del 19 novembre.*`possible_same_session`.*`mediaType: live_stream`.*`mediaStatus: replay_available`.*3:09:48.*non valorizza `liveStreaming` o `recording` ufficiali/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /resoconto del 19 novembre di Corriere della Calabria.*`same_session`.*fonte editoriale/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /resoconto City One del 19 novembre.*`same_session`.*fonte editoriale.*non valorizza campi ufficiali/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /City One e il Lametino del 20 novembre.*`same_session`.*stessa dichiarazione politica.*non costituiscono conferme indipendenti.*non valorizzano campi ufficiali/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /LameziaTerme\.it del 20 novembre.*stessa nota di Futuro Nazionale.*`same_session`.*non costituisce una conferma indipendente.*non valorizza campi ufficiali/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /due interviste video del 19 novembre di Corriere della Calabria.*`same_session`.*`mediaType: interview`.*`mediaStatus: replay_available`.*non valorizzano streaming o registrazione ufficiali/i,
    );
  });

  it("keeps the First Commission mortuary-regulation signal editorial-only until an official notice is acquired", () => {
    const session = findCouncilSessionV0ReviewedRecord(
      "editorial-commissione-i-polizia-mortuaria-2026-11",
    );

    expect(session?.provenance).toBeUndefined();
    expect(session?.kind).toBe("commission");
    expect(session?.scheduledAt.value).toBeNull();
    expect(session?.sessionStatus.value).toBe("non_verificata");
    expect(session?.agenda.value).toBeNull();
    expect(session?.sourceLink.value).toBeNull();
    expect(session?.liveStreaming.value).toBeNull();
    expect(session?.recording.value).toBeNull();
    expect(session?.minutesOrReport.value).toBeNull();
    expect(session?.contextResearch.articles).toEqual([
      expect.objectContaining({
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        url: expect.stringContaining("due-commissioni-bloccate"),
        relevanceNote: expect.stringMatching(
          /Prima Commissione Affari Generali.*regolamento di polizia mortuaria.*nota politica/i,
        ),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        url: expect.stringContaining("commissioni-paralizzate"),
        relevanceNote: expect.stringMatching(
          /stessa nota di Futuro Nazionale.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        url: expect.stringContaining("due-commissioni-consiliari-bloccate"),
        reviewedAt: "2026-11-25T23:58:00+01:00",
        relevanceNote: expect.stringMatching(
          /stessa nota di Futuro Nazionale.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-18",
        relationship: "possible_same_session",
        url: expect.stringContaining("lamezia-commissioni-bloccate"),
        reviewedAt: "2026-11-26T17:30:00+01:00",
        relevanceNote: expect.stringMatching(
          /stessa nota di Futuro Nazionale.*non costituisce una conferma indipendente/i,
        ),
      }),
    ]);
    expect(session?.contextResearch.media).toEqual([]);
    expect(session?.contextResearch.editorialAgenda).toEqual([
      expect.objectContaining({
        title: "Regolamento comunale di polizia mortuaria",
        confidence: "medium",
      }),
    ]);
    expect(session?.scheduledAt.limit).toMatch(
      /“oggi”.*soltanto per la ricerca.*non come data ufficiale/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /titolo richiama due Commissioni.*testo identifica con precisione soltanto la Prima Commissione/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /non certifica.*numero legale.*mancata discussione/i,
    );
    expect(session?.contextResearch.checkedAt).toBe(
      "2026-11-26T17:30:00+01:00",
    );
    expect(session?.lastCheckedAt.value).toBe("2026-11-26T17:30:00+01:00");
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /Corriere di Lamezia, City One, il Lametino e LameziaTerme\.it.*stessa nota di Futuro Nazionale.*non costituiscono conferme indipendenti/i,
    );
  });

  it("keeps the pedestrian-area commission signal editorial-only until an official notice is acquired", () => {
    const session = findCouncilSessionV0ReviewedRecord(
      "editorial-commissione-isola-pedonale-2026-11",
    );

    expect(session?.provenance).toBeUndefined();
    expect(session?.kind).toBe("commission");
    expect(session?.scheduledAt.value).toBeNull();
    expect(session?.sessionStatus.value).toBe("non_verificata");
    expect(session?.agenda.value).toBeNull();
    expect(session?.sourceLink.value).toBeNull();
    expect(session?.liveStreaming.value).toBeNull();
    expect(session?.recording.value).toBeNull();
    expect(session?.contextResearch.articles).toEqual([
      expect.objectContaining({
        publisher: "LameziaInforma",
        publishedAt: "2026-11-16",
        relationship: "possible_same_session",
        url: expect.stringContaining("70303"),
        relevanceNote: expect.stringMatching(
          /“domani”.*non identifica il numero dell'organo.*non certifica data/i,
        ),
      }),
    ]);
    expect(session?.contextResearch.media).toEqual([]);
    expect(session?.contextResearch.editorialAgenda).toEqual([
      expect.objectContaining({
        title:
          "Isola pedonale serale su Corso Numistrano e gestione di sosta e transito",
        confidence: "medium",
      }),
    ]);
    expect(session?.scheduledAt.limit).toMatch(
      /“domani”.*soltanto per la ricerca.*non come data ufficiale/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /non identifica il numero della Commissione.*portale Albo corrente ha bloccato il client automatizzato/i,
    );
  });

  it("keeps the November Council signal editorial-only until an official notice is acquired", () => {
    const session = findCouncilSessionV0ReviewedRecord(
      "editorial-consiglio-bilancio-riequilibrio-2026-11",
    );

    expect(session?.provenance).toBeUndefined();
    expect(session?.kind).toBe("council");
    expect(session?.scheduledAt.value).toBeNull();
    expect(session?.sessionStatus.value).toBe("non_verificata");
    expect(session?.agenda.value).toBeNull();
    expect(session?.sourceLink.value).toBeNull();
    expect(session?.liveStreaming.value).toBeNull();
    expect(session?.recording.value).toBeNull();
    expect(session?.contextResearch.articles).toEqual([
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-10-30",
        relationship: "possible_same_session",
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        url: expect.stringContaining("parere-favorevole-dei-revisori"),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        url: expect.stringContaining("mascaro-dubbi-su-legittimita"),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        url: expect.stringContaining("nessuno-squilibrio-strutturale"),
        relevanceNote: expect.stringMatching(
          /non è una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        url: expect.stringContaining("appuntamento-decisivo-per-lente"),
      }),
      expect.objectContaining({
        publisher: "TV6onAir",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        url: expect.stringContaining("colloquio-attraverso-lente"),
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Italy Today",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        url: expect.stringContaining("appuntamento-decisivo-per-lente"),
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "LameziaTerme.it",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        relevanceNote: expect.stringMatching(/Comunicato Stampa/i),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        url: expect.stringContaining("lamezia-merita-trasparenza"),
        relevanceNote: expect.stringMatching(/non una conferma indipendente/i),
      }),
      expect.objectContaining({
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        relevanceNote: expect.stringMatching(/non una conferma indipendente/i),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        url: expect.stringContaining("fratelli-ditalia-lamezia-presenta"),
      }),
      expect.objectContaining({
        publisher: "LameziaTerme.it",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote: expect.stringMatching(/Comunicato Stampa/i),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "IlDispaccio",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "La Novità Online",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-10-30",
        relationship: "agenda_item",
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        url: expect.stringContaining("legalita-non-vuol-dire-propaganda"),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "La Novità Online",
        publishedAt: "2026-10-31",
        relationship: "agenda_item",
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-11-01",
        relationship: "agenda_item",
        relevanceNote: expect.stringMatching(
          /comunicato stampa.*non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        url: expect.stringContaining("consiglio-comunale-approva"),
        relevanceNote: expect.stringMatching(/fonte editoriale/i),
      }),
      expect.objectContaining({
        publisher: "ANSA",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        relevanceNote: expect.stringMatching(
          /non una pubblicazione istituzionale/i,
        ),
      }),
      expect.objectContaining({
        publisher: "EsseTV News",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        url: expect.stringContaining("essetvnews.it/2026/11/03"),
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "LameziaTerme.it",
        publishedAt: "2026-11-04",
        relationship: "same_session",
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Calabria7",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "ReggioTV",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Calabria Tribune",
        publishedAt: "2026-11-04",
        relationship: "same_session",
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-11-01",
        relationship: "possible_same_session",
        url: expect.stringContaining("futuro-finanziario-incerto"),
        relevanceNote: expect.stringMatching(/fonte editoriale/i),
      }),
      expect.objectContaining({
        publisher: "NtaCalabria",
        publishedAt: "2026-11-01",
        relationship: "possible_same_session",
        url: expect.stringContaining("futuro-finanziario-incerto"),
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        url: expect.stringContaining("5021e998-ea08-40ba-b4af-28e423312b32"),
        relevanceNote: expect.stringMatching(/fonte editoriale/i),
      }),
      expect.objectContaining({
        publisher: "Italy Today",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        url: expect.stringContaining("voto-che-ipoteca-il-futuro"),
        relevanceNote: expect.stringMatching(
          /non costituisce una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-11-06",
        relationship: "same_session",
        url: expect.stringContaining(
          "lamezia-lo-moro-su-piano-di-riequilibrio",
        ),
        relevanceNote: expect.stringMatching(
          /fonte editoriale.*non certifica convocazione.*ordine del giorno ufficiale.*completezza.*svolgimento.*votazioni.*risultati/i,
        ),
      }),
    ]);
    expect(session?.contextResearch.media).toEqual([
      expect.objectContaining({
        publisher: "Lidia Vescio",
        publishedAt: "2026-11-03",
        relationship: "same_session",
        mediaType: "excerpt",
        availability: "replay_available",
        url: expect.stringContaining("1134845932760709"),
        relevanceNote: expect.stringMatching(
          /non certifica convocazione.*completezza.*votazioni.*risultati/i,
        ),
      }),
    ]);
    expect(session?.contextResearch.editorialAgenda?.length).toBeGreaterThan(0);
    expect(session?.scheduledAt.limit).toMatch(
      /3 novembre.*4 novembre.*soltanto per la ricerca/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /non certific(?:a|ano) programmazione, svolgimento/i,
    );
  });

  it("keeps the October II Commission cycle editorial-only until an official notice is acquired", () => {
    const session = findCouncilSessionV0ReviewedRecord(
      "editorial-commissione-ii-ciclo-bilancio-2026-10",
    );

    expect(session?.provenance).toBeUndefined();
    expect(session?.scheduledAt.value).toBeNull();
    expect(session?.sessionStatus.value).toBe("non_verificata");
    expect(session?.agenda.value).toBeNull();
    expect(session?.sourceLink.value).toBeNull();
    expect(session?.liveStreaming.value).toBeNull();
    expect(session?.recording.value).toBeNull();
    expect(session?.contextResearch.articles).toEqual([
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-10-26",
        relationship: "possible_same_session",
      }),
      expect.objectContaining({
        publisher: "LameziaInforma",
        publishedAt: "2026-10-25",
        relationship: "agenda_item",
      }),
      expect.objectContaining({
        publisher: "NtaCalabria",
        publishedAt: "2026-10-27",
        relationship: "agenda_item",
      }),
      expect.objectContaining({
        publisher: "Gazzetta del Sud",
        publishedAt: "2026-10-27",
        relationship: "agenda_item",
      }),
      expect.objectContaining({
        publisher: "Italy Today",
        publishedAt: "2026-10-27",
        relationship: "agenda_item",
        relevanceNote: expect.stringContaining("non una conferma indipendente"),
      }),
      expect.objectContaining({
        publisher: "TV6onAir",
        publishedAt: "2026-10-27",
        relationship: "agenda_item",
        url: expect.stringContaining("tv6onair.com"),
        relevanceNote: expect.stringContaining("non una conferma indipendente"),
      }),
      expect.objectContaining({
        publisher: "LameziaTerme.it",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        relevanceNote: expect.stringMatching(/Comunicato Stampa/i),
      }),
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        url: expect.stringContaining("lamezia-merita-trasparenza"),
        relevanceNote: expect.stringMatching(
          /non è una conferma indipendente/i,
        ),
      }),
      expect.objectContaining({
        publisher: "Corriere di Lamezia",
        publishedAt: "2026-10-31",
        relationship: "possible_same_session",
        relevanceNote: expect.stringMatching(
          /non è una conferma indipendente/i,
        ),
      }),
    ]);
    expect(session?.contextResearch.media).toEqual([]);
    expect(session?.contextResearch.editorialAgenda).toHaveLength(4);
    expect(session?.contextResearch.editorialAgenda?.[0]).toMatchObject({
      title: "Relazione sul Piano di riequilibrio finanziario pluriennale",
      confidence: "medium",
    });
    expect(session?.scheduledAt.limit).toMatch(
      /calendario.*soltanto per la ricerca/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /non certificano programmazione, svolgimento/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /non sono pienamente coerenti sulla cronologia/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /Italy Today e TV6onAir ripubblicano Gazzetta del Sud.*LameziaTerme.it, il Lametino e Corriere di Lamezia riproducono la stessa nota.*non costituiscono conferme indipendenti/i,
    );
  });

  it("keeps the October I Commission editorial signal separate from official fields", () => {
    const session = findCouncilSessionV0ReviewedRecord(
      "editorial-commissione-i-sfiducia-presidente-2026-10",
    );

    expect(session?.provenance).toBeUndefined();
    expect(session?.scheduledAt.value).toBeNull();
    expect(session?.sessionStatus.value).toBe("non_verificata");
    expect(session?.agenda.value).toBeNull();
    expect(session?.sourceLink.value).toBeNull();
    expect(session?.liveStreaming.value).toBeNull();
    expect(session?.recording.value).toBeNull();
    expect(session?.contextResearch.articles).toHaveLength(6);
    expect(session?.contextResearch.articles[0]).toMatchObject({
      publisher: "il Lametino",
      publishedAt: "2026-10-22",
      relationship: "same_session",
    });
    expect(session?.contextResearch.articles[1]).toMatchObject({
      publisher: "City One",
      publishedAt: "2026-10-22",
      relationship: "same_session",
      relevanceNote: expect.stringContaining(
        "non costituisce una conferma indipendente",
      ),
    });
    expect(session?.contextResearch.articles[2]).toMatchObject({
      publisher: "Lamezia Oggi",
      publishedAt: "2026-10-22",
      relationship: "same_session",
      relevanceNote: expect.stringContaining(
        "non costituisce una conferma indipendente",
      ),
    });
    expect(session?.contextResearch.articles[3]).toMatchObject({
      publisher: "NtaCalabria",
      publishedAt: "2026-10-23",
      relationship: "same_session",
      relevanceNote: expect.stringContaining(
        "non costituisce una conferma indipendente",
      ),
    });
    expect(session?.contextResearch.articles[4]).toMatchObject({
      publisher: "Gazzetta del Sud",
      publishedAt: "2026-10-23",
      relationship: "same_session",
      relevanceNote: expect.stringContaining("non certifica convocazione"),
    });
    expect(session?.contextResearch.articles[5]).toMatchObject({
      publisher: "LameziaTerme.it",
      publishedAt: "2026-10-22",
      relationship: "same_session",
      relevanceNote: expect.stringContaining("Comunicato Stampa"),
    });
    expect(session?.contextResearch.editorialAgenda).toEqual([
      expect.objectContaining({
        title:
          "Mozione di sfiducia nei confronti del presidente della I Commissione",
        confidence: "medium",
      }),
    ]);
    expect(session?.scheduledAt.limit).toMatch(
      /data dell'articolo non viene usata come data della seduta/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /non vengono trattati come conferme istituzionali indipendenti/i,
    );
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /non vengono usate per inferire una votazione o un risultato ufficiale/i,
    );
  });

  it("enriches the council record from a later official source without inventing time or agenda", () => {
    const council = findCouncilSessionV0ReviewedRecord(
      "albo-2026-2673-consiglio-comunale",
    );

    expect(council?.kind).toBe("council");
    expect(council?.scheduledAt.value).toBe("2026-08-13");
    expect(council?.scheduledAt.sourceStatus).toBe("verificato");
    expect(council?.scheduledAt.sourceUrl).toContain("2026_2755_6_ALLEG");
    expect(council?.scheduledAt.limit).toMatch(/orario.*non è presente/i);
    expect(council?.sessionStatus.value).toBe("svolta");
    expect(council?.sessionStatus.sourceStatus).toBe("verificato");
    expect(council?.agenda.value).toBeNull();
    expect(council?.provenance?.documentUrl).toBeNull();
    expect(council?.provenance?.sourceReviewStatus).toBe(
      "reviewed_against_later_official_source",
    );
    expect(council?.provenance?.supplementalEvidence).toEqual([
      expect.objectContaining({
        publicationNumber: "2026/2755",
        sourceUrl: expect.stringContaining("2026_2755_6_ALLEG"),
        archivedDocumentUrl: null,
        documentSha256:
          "e008e83a4d7ae0a4672146b73ebc62e64d565a26eeb043cafaf9e45d92ecf2c5",
      }),
      expect.objectContaining({
        publicationNumber: "2026/2829",
        sourceUrl:
          "https://albo.tinnvision.cloud/allegati/2026_2829_19_ALLEG?ente=00301390795",
        archivedDocumentUrl:
          "/data/public/albo/documents/2026/c520a61b989b9d54bffd4f84a8dc12b43723e553b83dda97f2dda91786e17d02.pdf",
        documentSha256:
          "c520a61b989b9d54bffd4f84a8dc12b43723e553b83dda97f2dda91786e17d02",
      }),
      expect.objectContaining({
        publicationNumber: "2026/2830",
        sourceUrl:
          "https://albo.tinnvision.cloud/allegati/2026_2830_13_ALLEG?ente=00301390795",
        archivedDocumentUrl:
          "/data/public/albo/documents/2026/4a68a39c72ad72032f60d956a05b70a8b6eadeef2a9972800f281dbe0edb214c.pdf",
        documentSha256:
          "4a68a39c72ad72032f60d956a05b70a8b6eadeef2a9972800f281dbe0edb214c",
      }),
    ]);
    expect(council?.dataLimits.value?.join(" ")).toMatch(
      /ordine del giorno completo/i,
    );
    expect(
      council?.contextResearch.articles.map((article) => article.relationship),
    ).toEqual([
      "same_session",
      "same_session",
      "same_session",
      "same_session",
      "same_session",
      "same_session",
      "same_session",
    ]);
    expect(council?.contextResearch.searchNote).toMatch(
      /pubblicazione istituzionale 2026\/2755.*13 agosto/i,
    );
    expect(council?.contextResearch.articles).toContainEqual(
      expect.objectContaining({
        publisher: "Comune di Lamezia Terme",
        relationship: "same_session",
        url: expect.stringContaining(
          "comune.lamezia-terme.cz.it/it/news/115163",
        ),
      }),
    );
    expect(council?.contextResearch.media).toEqual([
      expect.objectContaining({
        publisher: "City One",
        mediaType: "full_recording",
        availability: "replay_available",
        relationship: "same_session",
      }),
      expect.objectContaining({
        publisher: "Liberali Calabria",
        mediaType: "excerpt",
        availability: "replay_available",
        relationship: "same_session",
      }),
      expect.objectContaining({
        publisher: "Annita Vitale",
        mediaType: "excerpt",
        availability: "replay_available",
        relationship: "same_session",
        url: "https://www.instagram.com/reel/DcGRDc8o1qI/",
      }),
    ]);
    expect(council?.contextResearch.searchNote).toMatch(
      /pagina editoriale stabile.*registrazione integrale.*City One.*due estratti.*Salvatore Vescio.*Annita Vitale.*non è contato una seconda volta/i,
    );
    expect(council?.contextResearch.editorialAgenda).toHaveLength(9);
    expect(council?.contextResearch.editorialAgenda?.[0]).toEqual(
      expect.objectContaining({
        confidence: "high",
        sourceUrls: expect.arrayContaining([
          expect.stringContaining("cityonelamezia.it"),
          expect.stringContaining("lametino.it"),
        ]),
      }),
    );
    expect(council?.contextResearch.editorialAgenda).toContainEqual(
      expect.objectContaining({
        title: "Piano di riequilibrio finanziario pluriennale",
        confidence: "medium",
        sourceUrls: ["https://www.instagram.com/reel/DcGRDc8o1qI/"],
      }),
    );
  });

  it("materializes the 9 October Council notice from the official attachment", () => {
    const council = findCouncilSessionV0ReviewedRecord(
      "albo-2026-3221-consiglio-comunale-2026-10-09",
    );

    expect(council).toEqual(
      expect.objectContaining({
        kind: "council",
        isDemoFixture: false,
        provenance: expect.objectContaining({
          publicationNumber: "2026/3221",
          documentUrl: expect.stringContaining("2026_3221_1_X"),
          documentSha256:
            "83aea5a29ea10b1e32c08649c8f9fc9d3e8c45e1d015c6ea902ca6e2214a7c97",
          archivedDocumentUrl: expect.stringContaining(
            "83aea5a29ea10b1e32c08649c8f9fc9d3e8c45e1d015c6ea902ca6e2214a7c97.pdf",
          ),
          sourceReviewStatus: "reviewed_against_later_official_source",
          supplementalEvidence: [
            expect.objectContaining({
              publicationNumber: "2026/3263",
              documentSha256:
                "cfcb9e41a26ac25a2e48f034365cfee2cfe4b5ba1ac5b1fcff09e483caacc4a0",
              archivedDocumentUrl: expect.stringContaining(
                "cfcb9e41a26ac25a2e48f034365cfee2cfe4b5ba1ac5b1fcff09e483caacc4a0.pdf",
              ),
            }),
          ],
        }),
        contextResearch: expect.objectContaining({
          status: "reviewed_matches",
          checkedAt: "2026-10-14T15:44:57Z",
          articles: expect.arrayContaining([
            expect.objectContaining({
              publisher: "City One",
              publishedAt: "2026-10-06",
              relationship: "same_session",
              url: expect.stringContaining("cityonelamezia.it"),
            }),
            expect.objectContaining({
              publisher: "il Lametino",
              publishedAt: "2026-10-06",
              relationship: "same_session",
              url: expect.stringContaining("lametino.it"),
            }),
            expect.objectContaining({
              publisher: "LameziaInforma",
              publishedAt: "2026-10-06",
              relationship: "same_session",
              url: expect.stringContaining("lameziainforma.it"),
            }),
            expect.objectContaining({
              publisher: "LameziaTerme.it",
              publishedAt: "2026-10-06",
              relationship: "same_session",
              url: expect.stringContaining("lameziaterme.it"),
            }),
            expect.objectContaining({
              title:
                "Consiglio comunale, Scordovillo e revisori al centro dei lavori",
              publisher: "LameziaTerme.it",
              publishedAt: "2026-10-09",
              relationship: "same_session",
              url: expect.stringContaining(
                "consiglio-comunale-scordovillo-revisori-al-centro-dei-lavori",
              ),
            }),
            expect.objectContaining({
              publisher: "LameziaInforma",
              publishedAt: "2026-10-09",
              relationship: "same_session",
              url: expect.stringContaining("69647"),
            }),
            expect.objectContaining({
              publisher: "Corriere della Calabria",
              publishedAt: "2026-10-10",
              relationship: "same_session",
              url: expect.stringContaining(
                "corrieredellacalabria.it/2026/10/10",
              ),
            }),
            expect.objectContaining({
              publisher: "Gazzetta del Sud",
              publishedAt: "2026-10-10",
              relationship: "same_session",
              url: expect.stringContaining(
                "fbf4810c-cacb-48ed-adbc-6bfc403487fe",
              ),
            }),
            expect.objectContaining({
              publisher: "il Lametino",
              publishedAt: "2026-10-10",
              relationship: "same_session",
              url: expect.stringContaining(
                "usb-taxi-proclama-stato-di-agitazione",
              ),
            }),
            expect.objectContaining({
              publisher: "Calabria Diretta News",
              publishedAt: "2026-10-10",
              relationship: "same_session",
              url: expect.stringContaining("stallo-sul-nuovo-regolamento"),
            }),
            expect.objectContaining({
              title:
                "Taxi a Lamezia, USB proclama lo stato di agitazione dopo i rinvii",
              publisher: "LameziaTerme.it",
              publishedAt: "2026-10-10",
              relationship: "same_session",
              url: expect.stringContaining(
                "taxi-lamezia-usb-proclama-stato-agitazione-dopo-rinvii",
              ),
            }),
            expect.objectContaining({
              publisher: "LameziaInforma",
              publishedAt: "2026-10-10",
              relationship: "same_session",
              url: expect.stringContaining("69666"),
            }),
            expect.objectContaining({
              publisher: "Lamezia Oggi",
              publishedAt: "2026-10-10",
              relationship: "same_session",
              url: expect.stringContaining(
                "usb-taxi-proclama-stato-di-agitazione-lunedi-in-consiglio-comunale",
              ),
            }),
            expect.objectContaining({
              publisher: "La Novità Online",
              publishedAt: "2026-10-10",
              relationship: "same_session",
              url: expect.stringContaining(
                "taxi-nuovo-regolamento-fermo-usb-proclama-lo-stato-di-agitazione",
              ),
            }),
            expect.objectContaining({
              title:
                "La conta nei banchi in consiglio comunale per non pensare alle scadenze in arrivo contabili istituzionali",
              publisher: "LameziaInforma",
              publishedAt: "2026-10-11",
              relationship: "same_session",
              url: expect.stringContaining("69676"),
            }),
            expect.objectContaining({
              title: expect.stringContaining(
                "Nessuna crisi, sul Piano di riequilibrio",
              ),
              publisher: "il Lametino",
              publishedAt: "2026-10-11",
              relationship: "same_session",
              url: expect.stringContaining(
                "sindaco-murone-nessuna-crisi-sul-piano-di-riequilibrio",
              ),
            }),
            expect.objectContaining({
              title: expect.stringContaining("Maggioranza senza numeri"),
              publisher: "Gazzetta del Sud",
              publishedAt: "2026-10-11",
              relationship: "same_session",
              url: expect.stringContaining(
                "593af877-017f-4027-bf99-67e88e418fb9",
              ),
            }),
            expect.objectContaining({
              title: expect.stringContaining(
                "via libera a quattro debiti di bilancio",
              ),
              publisher: "il Lametino",
              publishedAt: "2026-10-12",
              relationship: "same_session",
              url: expect.stringContaining(
                "dal-consiglio-comunale-via-libera-a-quattro-debiti-di-bilancio",
              ),
            }),
            expect.objectContaining({
              publisher: "LameziaInforma",
              publishedAt: "2026-10-12",
              relationship: "same_session",
              url: expect.stringContaining("69695"),
            }),
            expect.objectContaining({
              title: expect.stringContaining("bocciate mozioni minoranza"),
              publisher: "NtaCalabria",
              publishedAt: "2026-10-13",
              relationship: "same_session",
              url: expect.stringContaining(
                "consiglio-comunale-a-lamezia-bocciate-mozioni-minoranza",
              ),
            }),
            expect.objectContaining({
              title: expect.stringContaining(
                "dopo il no alla mozione su Timpone",
              ),
              publisher: "il Lametino",
              publishedAt: "2026-10-13",
              relationship: "agenda_item",
              url: expect.stringContaining(
                "dopo-il-no-alla-mozione-su-timpone",
              ),
            }),
            expect.objectContaining({
              title: expect.stringContaining(
                "Rione Timpone: il nostro impegno continua",
              ),
              publisher: "City One",
              publishedAt: "2026-10-13",
              relationship: "agenda_item",
              url: expect.stringContaining(
                "rione-timpone-il-nostro-impegno-continua",
              ),
            }),
          ]),
          media: [
            expect.objectContaining({
              title: "Diretta consiglio comunale del 9 ottobre 2026",
              publisher: "City One",
              publishedAt: "2026-10-09",
              relationship: "possible_same_session",
              mediaType: "live_stream",
              availability: "replay_available",
              url: "https://www.youtube.com/watch?v=36nih-4G2GA",
            }),
            expect.objectContaining({
              title: "Consiglio comunale del 9 ottobre 2026",
              publisher: "City One",
              publishedAt: "2026-10-09",
              relationship: "possible_same_session",
              mediaType: "live_stream",
              availability: "replay_available",
              url: expect.stringContaining("935130015986793"),
            }),
            expect.objectContaining({
              title: "Consiglio Comunale 9 ottobre 2026",
              publisher: "LameziaTerme.it",
              publishedAt: "2026-10-09",
              relationship: "possible_same_session",
              mediaType: "excerpt",
              availability: "replay_available",
              url: expect.stringContaining("979266201889411"),
            }),
            expect.objectContaining({
              title: "Consiglio Comunale 9 ottobre 2026",
              publisher: "LameziaTerme.it",
              publishedAt: "2026-10-09",
              relationship: "possible_same_session",
              mediaType: "live_stream",
              availability: "replay_available",
              url: expect.stringContaining("1112463858409425"),
            }),
            expect.objectContaining({
              title:
                "Conferenza stampa del centrosinistra post consiglio comunale del 9 ottobre 2026",
              publisher: "LameziaTerme.it",
              publishedAt: "2026-10-09",
              relationship: "same_session",
              mediaType: "interview",
              availability: "replay_available",
              url: expect.stringContaining("1423909363164071"),
            }),
            expect.objectContaining({
              title: "Diretta consiglio comunale del 12 Ottobre 2026",
              publisher: "City One",
              publishedAt: "2026-10-12",
              relationship: "possible_same_session",
              mediaType: "live_stream",
              availability: "unavailable",
              url: "https://www.youtube.com/watch?v=cO_x2MgOatg",
            }),
            expect.objectContaining({
              title: "Diretta consiglio comunale del 12 Ottobre 2026",
              publisher: "City One",
              publishedAt: "2026-10-12",
              relationship: "possible_same_session",
              mediaType: "live_stream",
              availability: "replay_available",
              url: "https://www.youtube.com/watch?v=38oLusBfODw",
            }),
            expect.objectContaining({
              title: "Consiglio comunale del 12 ottobre 2026",
              publisher: "City One",
              publishedAt: "2026-10-12",
              relationship: "possible_same_session",
              mediaType: "live_stream",
              availability: "replay_available",
              url: expect.stringContaining("1639489530950538"),
            }),
          ],
        }),
      }),
    );
    expect(council?.scheduledAt.value).toBe("2026-10-09T09:30:00+02:00");
    expect(council?.scheduledAt.limit).toMatch(
      /seconda convocazione.*12 ottobre 2026.*10:30/i,
    );
    expect(council?.agenda.value).toHaveLength(21);
    expect(council?.agenda.sourceStatus).toBe("verificato");
    expect(council?.sessionStatus.value).toBe("sospesa");
    expect(council?.sessionStatus.sourceStatus).toBe("verificato");
    expect(council?.sessionStatus.sourceUrl).toContain("2026_3263_1_X");
    expect(council?.dataLimits.value?.join(" ")).toMatch(
      /Sala Consiliare.*Renato Luisi.*via Sen\. Arturo Perugini/i,
    );
    expect(council?.dataLimits.value?.join(" ")).toMatch(
      /ventiquattro articoli.*due resoconti del 12 ottobre.*NtaCalabria.*due articoli del 13 ottobre.*agenda_item.*Timpone.*fonti editoriali.*non valorizzano.*risultati ufficiali/i,
    );
    expect(council?.dataLimits.value?.join(" ")).not.toMatch(
      /non sono emersi collegamenti editoriali/i,
    );
    expect(council?.contextResearch.articles).toHaveLength(24);
    expect(council?.contextResearch.media).toHaveLength(8);
    expect(council?.contextResearch.searchNote).toMatch(
      /Parallel Search.*ventiquattro articoli.*ventidue come `same_session`.*USB Taxi.*tre approfondimenti.*due resoconti del 12 ottobre.*NtaCalabria.*due articoli del 13 ottobre.*`agenda_item`.*Timpone.*City One.*il Lametino.*stessa nota.*non sono conferme indipendenti.*2026\/3263.*18 punti.*otto collegamenti audiovisivi.*City One.*LameziaTerme\.it.*possible_same_session.*live_stream.*excerpt.*same_session.*interview.*12 ottobre.*48 secondi.*rimosso.*unavailable.*11:10.*replay.*5:24:50.*Facebook.*replay distinto/is,
    );
    expect(council?.liveStreaming.value).toBeNull();
    expect(council?.recording.value).toBeNull();
  });

  it("materializes the 12–13 October V Commission calendar from publication 2026/3262", () => {
    const sessions = councilSessionV0ReviewedRecords.filter(
      (session) => session.provenance?.publicationNumber === "2026/3262",
    );

    expect(sessions).toHaveLength(2);
    expect(sessions.map((session) => session.scheduledAt.value)).toEqual([
      "2026-10-13T09:00:00+02:00",
      "2026-10-12T09:00:00+02:00",
    ]);
    expect(sessions[0]?.agenda.value).toEqual([
      "Disciplinare per interventi sulla rete stradale.",
    ]);
    expect(sessions[1]?.agenda.value).toEqual([
      "Regolamento sulla gestione e valorizzazione dei beni comunali.",
    ]);

    for (const session of sessions) {
      expect(session.kind).toBe("commission");
      expect(session.provenance).toEqual(
        expect.objectContaining({
          documentSha256:
            "162b92486574751b01024336f282ec58496ae951bbec08c455d42480f2cf2cce",
          archivedDocumentUrl: expect.stringContaining(
            "162b92486574751b01024336f282ec58496ae951bbec08c455d42480f2cf2cce.pdf",
          ),
          sourceReviewStatus: "reviewed_against_official_attachment",
        }),
      );
    }

    const october12Session = sessions.find(
      (session) => session.scheduledAt.value === "2026-10-12T09:00:00+02:00",
    );
    expect(october12Session?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-10-29T05:34:00+01:00",
        articles: [
          expect.objectContaining({
            title:
              "Lamezia, nuove regole per il patrimonio immobiliare comunale: approvato regolamento acquisizione, gestione e valorizzazione dei beni",
            url: "https://www.lametino.it/ultime/lamezia-nuove-regole-per-il-patrimonio-immobiliare-comunale-approvato-regolamento-acquisizione-gestione-e-valorizzazione-dei-beni.html",
            publisher: "il Lametino",
            publishedAt: "2026-10-23",
            relationship: "agenda_item",
          }),
          expect.objectContaining({
            title:
              "Patrimonio immobiliare comunale, a Lamezia la quinta Commissione approva il nuovo regolamento",
            url: "https://cityonelamezia.it/2026/10/23/patrimonio-immobiliare-comunale-a-lamezia-la-quinta-commissione-approva-il-nuovo-regolamento/",
            publisher: "City One",
            publishedAt: "2026-10-23",
            relationship: "agenda_item",
            relevanceNote: expect.stringMatching(
              /Mimmo Gianturco.*non costituisce una conferma indipendente.*né certifica.*approvazione/is,
            ),
          }),
          expect.objectContaining({
            title:
              "Lamezia Terme | Nuove regole per gli immobili comunali, più trasparenza e valorizzazione del patrimonio",
            url: "https://lanovitaonline.it/lamezia-terme-nuove-regole-per-gli-immobili-comunali-piu-trasparenza-e-valorizzazione-del-patrimonio/",
            publisher: "La Novità Online",
            publishedAt: "2026-10-23",
            relationship: "agenda_item",
            relevanceNote: expect.stringMatching(
              /non indica la data.*Lametino e City One.*non costituisce una conferma indipendente.*né certifica.*approvazione/is,
            ),
          }),
        ],
        media: [],
      }),
    );
    expect(october12Session?.contextResearch?.searchNote).toMatch(
      /tre articoli.*oltre la finestra ordinaria.*City One.*La Novità Online.*stessa comunicazione.*non sono conferme indipendenti.*Nessuna pagina indica la data.*`agenda_item`.*non `same_session`.*non provano.*approvazione.*Albo dinamico.*blocco applicativo/is,
    );

    const october13Session = sessions.find(
      (session) => session.scheduledAt.value === "2026-10-13T09:00:00+02:00",
    );
    expect(october13Session?.contextResearch).toEqual(
      expect.objectContaining({
        status: "checked_no_match",
        checkedAt: "2026-10-29T05:34:00+01:00",
        articles: [],
        media: [],
      }),
    );
    expect(october13Session?.contextResearch?.searchNote).toMatch(
      /disciplinare.*rete stradale.*Non sono emersi.*tre articoli.*23 ottobre.*distinto regolamento sui beni comunali.*12 ottobre/is,
    );
  });

  it("expands the reviewed VI Commission calendar into two sourced occurrences", () => {
    const commissionSessions = councilSessionV0ReviewedRecords.filter(
      (session) =>
        session.kind === "commission" &&
        session.provenance?.publicationNumber === "2026/2788",
    );

    expect(
      commissionSessions.map((session) => session.scheduledAt.value),
    ).toEqual(["2026-09-04T12:00:00+02:00", "2026-09-01T12:00:00+02:00"]);
    for (const session of commissionSessions) {
      expect(session.provenance?.sourceContentHash).toBe(
        "32af1fef2fdc84892259f836c0cc6c1aa70d1e404d664a91f7cad339e3c24629",
      );
      expect(session.provenance?.documentUrl).toContain("2026_2788_2_P");
      expect(session.provenance?.archivedDocumentUrl).toBe(
        "/data/public/albo/documents/2026/165152190ac39451d35caf5815bfb4d7d6d7ee66c20abe630c98b47d62858c72.pdf",
      );
      expect(session.provenance?.documentSha256).toBe(
        "165152190ac39451d35caf5815bfb4d7d6d7ee66c20abe630c98b47d62858c72",
      );
      expect(session.provenance?.embeddedDocumentSha256).toBe(
        "c09e7aacd7d22f77f8e72db5b5198203748b5f032dfd604b236f46fe8a28197d",
      );
      expect(session.provenance?.sourceReviewStatus).toBe(
        "reviewed_against_official_attachment",
      );
      expect(session.scheduledAt.sourceStatus).toBe("verificato");
      expect(session.agenda.sourceStatus).toBe("verificato");
      expect(session.agenda.value).toEqual([
        "Denominazione comunale d'origine (De.Co.).",
        "Regolamento chioschi.",
      ]);
      expect(session.sessionStatus.value).toBe("non_verificata");
      expect(session.contextResearch.status).toBe("checked_no_match");
      expect(session.contextResearch.articles).toEqual([]);
      expect(session.contextResearch.media).toEqual([]);
      expect(session.dataLimits.value?.join(" ")).toMatch(
        /sede non è indicata.*non viene inferita/i,
      );
    }
  });

  it("expands the September IV Commission calendars without inferring occurrence", () => {
    const earlySessions = councilSessionV0ReviewedRecords.filter(
      (session) => session.provenance?.publicationNumber === "2026/2840",
    );
    const laterSessions = councilSessionV0ReviewedRecords.filter(
      (session) => session.provenance?.publicationNumber === "2026/2860",
    );

    expect(earlySessions.map((session) => session.scheduledAt.value)).toEqual([
      "2026-09-04T11:00:00+02:00",
      "2026-09-03T11:00:00+02:00",
    ]);
    expect(laterSessions.map((session) => session.scheduledAt.value)).toEqual([
      "2026-09-11T11:00:00+02:00",
      "2026-09-10T11:00:00+02:00",
      "2026-09-09T11:00:00+02:00",
      "2026-09-08T12:00:00+02:00",
    ]);

    for (const session of [...earlySessions, ...laterSessions]) {
      expect(session.agenda.value).toEqual([
        "Regolamento comunale per la promozione della Street Art.",
      ]);
      expect(session.agenda.sourceStatus).toBe("verificato");
      expect(session.scheduledAt.sourceStatus).toBe("verificato");
      expect(session.sessionStatus.value).toBe("non_verificata");
      expect(session.contextResearch.status).toBe("checked_no_match");
      expect(session.contextResearch.articles).toEqual([]);
      expect(session.contextResearch.media).toEqual([]);
      expect(session.contextResearch.searchNote).toMatch(/Parallel Search/i);
      expect(session.dataLimits.value?.join(" ")).toMatch(
        /sede non è indicata.*non viene inferita/i,
      );
    }

    expect(earlySessions[0]?.provenance).toEqual(
      expect.objectContaining({
        sourceContentHash:
          "29b8c30dc8fcfe6e73229bf4b46917876ef46dd3dcc7be4b3a6d277a4e220efc",
        documentSha256:
          "365976826d174821dfcd69c4c02710fcc8eb324c24ccefe2549d3fce932abd0b",
        embeddedDocumentSha256:
          "d642b7171bc1494ffcdb500eb3e30fd88883fbb166f3ebcd80da83a03d32d768",
      }),
    );
    expect(laterSessions[0]?.provenance).toEqual(
      expect.objectContaining({
        documentUrl: expect.stringContaining("2026_2860_1_X"),
        documentSha256:
          "dee314eb1f7e9133848be4b48c1c0b5e06ddd60371a92acc40ef9e290a62e411",
      }),
    );
  });

  it("publishes the September VI and joint III-IV Commission notices as separate sessions", () => {
    const commissionVi = councilSessionV0ReviewedRecords.find(
      (session) => session.provenance?.publicationNumber === "2026/2859",
    );
    const jointSession = councilSessionV0ReviewedRecords.find(
      (session) => session.provenance?.publicationNumber === "2026/2861",
    );

    expect(commissionVi?.scheduledAt.value).toBe("2026-09-08T11:00:00+02:00");
    expect(commissionVi?.agenda.value).toEqual([
      "Denominazione comunale d'origine (De.Co.).",
    ]);
    expect(commissionVi?.provenance).toEqual(
      expect.objectContaining({
        documentUrl: expect.stringContaining("2026_2859_1_X"),
        documentSha256:
          "a1dad36522921833ac71b994a73032d3454227d0a2c00f57156a8d7059d94baf",
      }),
    );

    expect(jointSession?.scheduledAt.value).toBe("2026-09-07T12:00:00+02:00");
    expect(jointSession?.title.value).toMatch(/III e IV Commissioni/i);
    expect(jointSession?.agenda.value).toEqual([
      "Progetto Sport e Disabilità. Audizione dell'assessore al ramo Gennaro Gianturco.",
    ]);
    expect(jointSession?.provenance).toEqual(
      expect.objectContaining({
        documentUrl: expect.stringContaining("2026_2861_1_X"),
        documentSha256:
          "feb500c847880bf03ab1cd09190b961828f5b3873d60bea800e93367a3c74468",
      }),
    );

    for (const session of [commissionVi, jointSession]) {
      expect(session?.sessionStatus.value).toBe("non_verificata");
      expect(session?.contextResearch.status).toBe("checked_no_match");
      expect(session?.contextResearch.articles).toEqual([]);
      expect(session?.contextResearch.media).toEqual([]);
    }
  });

  it("materializes the 11–16 September III and IV Commission calendars from three official notices", () => {
    const guarantorSingle = councilSessionV0ReviewedRecords.filter(
      (session) => session.provenance?.publicationNumber === "2026/2879",
    );
    const commissionIv = councilSessionV0ReviewedRecords.filter(
      (session) => session.provenance?.publicationNumber === "2026/2925",
    );
    const guarantorCalendar = councilSessionV0ReviewedRecords.filter(
      (session) => session.provenance?.publicationNumber === "2026/2926",
    );

    expect(guarantorSingle.map((session) => session.scheduledAt.value)).toEqual(
      ["2026-09-11T12:00:00+02:00"],
    );
    expect(commissionIv.map((session) => session.scheduledAt.value)).toEqual([
      "2026-09-16T11:00:00+02:00",
      "2026-09-15T12:00:00+02:00",
      "2026-09-14T11:00:00+02:00",
    ]);
    expect(
      guarantorCalendar.map((session) => session.scheduledAt.value),
    ).toEqual(["2026-09-15T11:00:00+02:00", "2026-09-14T12:00:00+02:00"]);

    for (const session of [...guarantorSingle, ...guarantorCalendar]) {
      expect(session.title.value).toMatch(/III Commissione/i);
      expect(session.agenda.value).toEqual([
        'Regolamento per l\'istituzione della figura del "Garante delle persone con disabilità".',
      ]);
      expect(session.contextResearch.searchNote).toMatch(/Parallel Search/i);
    }

    expect(commissionIv.map((session) => session.agenda.value)).toEqual([
      [
        "Regolamento comunale per la promozione della Street Art. Audizione dell'Associazione Icica.",
      ],
      [
        "Asili Nido Comunali. Audizione dell'assessore al ramo Gennaro Gianturco.",
      ],
      [
        "Trasporto Pubblico Scolastico Locale. Audizione del dirigente della Lamezia Multiservizi, ing. Alessandro Vescio.",
      ],
    ]);

    const municipalNurseriesSession = commissionIv.find(
      (session) => session.scheduledAt.value === "2026-09-15T12:00:00+02:00",
    );
    expect(municipalNurseriesSession?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-09-12T21:51:17Z",
        media: [],
      }),
    );
    expect(municipalNurseriesSession?.contextResearch.articles).toEqual([
      expect.objectContaining({
        title: "Avvio del servizio di Asilo Nido comunale",
        publisher: "Comune di Lamezia Terme",
        publishedAt: "2026-09-11",
        relationship: "agenda_item",
        url: "https://www.comune.lamezia-terme.cz.it/it/news/avvio-del-servizio-di-asilo-nido-comunale",
      }),
      expect.objectContaining({
        title: "Asili nido comunali aperti dal 15 settembre",
        publisher: "LameziaInforma",
        publishedAt: "2026-09-11",
        relationship: "agenda_item",
        url: "https://www.lameziainforma.it/scuola-e-universita/2026/09/11/asili-nido-comunali-aperti-dal-15-settembre/69226/",
      }),
    ]);
    expect(municipalNurseriesSession?.lastCheckedAt.value).toBe(
      "2026-09-12T21:51:17Z",
    );
    expect(municipalNurseriesSession?.dataLimits.value?.join(" ")).toMatch(
      /collegamenti di contesto non certificano svolgimento/i,
    );

    const schoolTransportSession = commissionIv.find(
      (session) => session.scheduledAt.value === "2026-09-14T11:00:00+02:00",
    );
    expect(schoolTransportSession?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-09-14T10:13:39Z",
        media: [],
      }),
    );
    expect(schoolTransportSession?.contextResearch.articles).toEqual([
      expect.objectContaining({
        publisher: "City One",
        publishedAt: "2026-09-11",
        relationship: "agenda_item",
        url: "https://www.cityonelamezia.it/lamezia-gianturco-assistenza-specialistica-si-parte-con-il-nuovo-anno-scolastico-piu-ore-per-gli-alunni-con-disabilita/",
      }),
    ]);
    expect(schoolTransportSession?.lastCheckedAt.value).toBe(
      "2026-09-14T10:13:39Z",
    );
    expect(schoolTransportSession?.dataLimits.value?.join(" ")).toMatch(
      /collegamenti di contesto non certificano svolgimento/i,
    );

    expect(guarantorSingle[0]?.provenance).toEqual(
      expect.objectContaining({
        documentUrl: expect.stringContaining("2026_2879_1_X"),
        sourceContentHash:
          "04f12caf167315030334618ea41d7e5091cf271b75baf33da58cccb1e35326c9",
        documentSha256:
          "b3f2d6a2b5884cd5e17b77b03289abeff7ab1f9994d7b70aa0d66ade22abdb09",
      }),
    );
    expect(commissionIv[0]?.provenance).toEqual(
      expect.objectContaining({
        documentUrl: expect.stringContaining("2026_2925_1_X"),
        sourceContentHash:
          "5a9d168246b9a4ed62e13c53e6a1106415f2c5d7c8825ea8d439ce165deaa500",
        documentSha256:
          "671bbd99e42677437d3c2b424d2ffd1794c8b1195efbf867591e3550480d31d1",
      }),
    );
    expect(guarantorCalendar[0]?.provenance).toEqual(
      expect.objectContaining({
        documentUrl: expect.stringContaining("2026_2926_1_X"),
        sourceContentHash:
          "fc6d1aaf789ee6902f85d537cd5b8dde937ea9e62573eacf8c75fd84d0c14117",
        documentSha256:
          "3de7a9e3185b36116474d8ecb3bed1c425b7395af5e85c9bb83bb16ca082e8d0",
      }),
    );

    for (const session of [
      ...guarantorSingle,
      ...commissionIv.filter(
        (entry) =>
          entry.id !== municipalNurseriesSession?.id &&
          entry.id !== schoolTransportSession?.id,
      ),
      ...guarantorCalendar,
    ]) {
      expect(session.sessionStatus.value).toBe("non_verificata");
      expect(session.contextResearch.status).toBe("checked_no_match");
      expect(session.contextResearch.articles).toEqual([]);
      expect(session.contextResearch.media).toEqual([]);
      expect(session.lastCheckedAt.value).toBe("2026-09-12T10:18:08Z");
      expect(session.dataLimits.value?.join(" ")).toMatch(
        /sede non è indicata.*non viene inferita/i,
      );
    }
  });

  it("expands the reviewed II Commission calendar into two sourced occurrences", () => {
    const commissionSessions = councilSessionV0ReviewedRecords.filter(
      (session) =>
        session.kind === "commission" &&
        session.provenance?.publicationNumber === "2026/2648",
    );

    expect(
      commissionSessions.map((session) => session.scheduledAt.value),
    ).toEqual(["2026-08-11T09:30:00+02:00", "2026-08-10T09:30:00+02:00"]);
    expect(
      new Set(
        commissionSessions.map(
          (session) => session.provenance?.publicationNumber,
        ),
      ),
    ).toEqual(new Set(["2026/2648"]));
    for (const session of commissionSessions) {
      expect(session.scheduledAt.sourceStatus).toBe("verificato");
      expect(session.agenda.sourceStatus).toBe("verificato");
      expect(session.agenda.value).toHaveLength(2);
      expect(session.sessionStatus.value).toBe("non_verificata");
      expect(
        session.contextResearch.articles.every(
          (article) => article.relationship === "agenda_item",
        ),
      ).toBe(true);
      expect(session.contextResearch.searchNote).toMatch(
        /non ha restituito contenuti.*sedute della II Commissione/i,
      );
    }
  });

  it("materializes the 16–21 September Commission notices with official dates and agendas", () => {
    const publicationContentHashes = new Map([
      [
        "2026/2953",
        "a0847f430a5d647392679397388a437ab59552a0c8703b1b53c7b1d7ad43e451",
      ],
      [
        "2026/2959",
        "91111c510f5fd5aa973bd579d24a595d3cf54e0ebb4a66fee237c167b599c237",
      ],
      [
        "2026/2960",
        "30980bcc9f5acb9173fe1bab42601c7999edfa30e72e0341ac8143c11fb59317",
      ],
      [
        "2026/2971",
        "6db758ff5ddab2f37c7db4442641b0e75481ddfd9b201d9738a7579cd414c1f5",
      ],
      [
        "2026/2981",
        "a6a45d08d063c993b69995557a4a82417c4fba918de3315260a189bb2a78c38f",
      ],
      [
        "2026/2986",
        "6b5898f02ec82e8f3a587c49491033d0945396b9589c5d1584da4d2002205ca6",
      ],
      [
        "2026/3001",
        "7d6e5cc50baeb9e9d79c2b668de35004a3134587fd714964170828c2228adee3",
      ],
    ]);
    const publications = [...publicationContentHashes.keys()];
    const sessions = councilSessionV0ReviewedRecords.filter((session) =>
      publications.includes(session.provenance?.publicationNumber ?? ""),
    );

    expect(sessions).toHaveLength(10);
    expect(sessions.map((session) => session.scheduledAt.value)).toEqual([
      "2026-09-21T10:30:00+02:00",
      "2026-09-21T09:30:00+02:00",
      "2026-09-18T12:00:00+02:00",
      "2026-09-18T11:00:00+02:00",
      "2026-09-18T10:00:00+02:00",
      "2026-09-17T16:30:00+02:00",
      "2026-09-17T15:30:00+02:00",
      "2026-09-17T12:00:00+02:00",
      "2026-09-17T11:00:00+02:00",
      "2026-09-16T12:00:00+02:00",
    ]);

    const wasteMotionSession = sessions.find(
      (session) => session.id === "albo-2026-3001-commissione-iii-2026-09-21",
    );
    expect(wasteMotionSession?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-09-19T15:49:21Z",
        media: [],
      }),
    );
    expect(wasteMotionSession?.contextResearch.articles).toEqual([
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-09-14",
        relationship: "agenda_item",
        url: "https://www.lametino.it/ultime/lamezia-consigliera-serratore-presenta-mozione-su-rifiuti-e-sicurezza-in-localita-serra-e-annunziata.html",
      }),
    ]);
    expect(wasteMotionSession?.lastCheckedAt.value).toBe(
      "2026-09-19T15:49:21Z",
    );
    expect(wasteMotionSession?.sessionStatus.value).toBe("non_verificata");

    const commissionISeptember17 = sessions.find(
      (session) => session.id === "albo-2026-2971-commissione-i-2026-09-17",
    );
    expect(commissionISeptember17?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-09-23T22:14:41Z",
        media: [],
      }),
    );
    expect(commissionISeptember17?.contextResearch.articles).toEqual([
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-09-23",
        relationship: "possible_same_session",
        url: "https://www.lametino.it/ultime/lamezia-mozioni-di-sfiducia-contro-cristiano-e-villella-tensioni-nelle-commissioni-consiliari.html",
      }),
    ]);
    expect(commissionISeptember17?.agenda.value).toEqual([
      "Trattazione della richiesta relativa allo studio e all'esame delle vertenze. Audizione del dirigente del Settore Avvocatura dott.ssa Alessandra Belvedere.",
    ]);
    expect(commissionISeptember17?.sessionStatus.value).toBe("non_verificata");
    expect(commissionISeptember17?.lastCheckedAt.value).toBe(
      "2026-09-23T22:14:41Z",
    );

    for (const session of sessions) {
      expect(session.provenance?.documentUrl).toMatch(
        /2026_(2953|2959|2960|2971|2981|2986|3001)_1_X/,
      );
      expect(session.provenance?.documentSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(session.provenance?.sourceContentHash).toBe(
        publicationContentHashes.get(
          session.provenance?.publicationNumber ?? "",
        ),
      );
      expect(session.provenance?.sourceContentHash).not.toBe(
        session.provenance?.documentSha256,
      );
      expect(session.provenance?.archivedDocumentUrl).toContain(
        session.provenance?.documentSha256,
      );
      expect(session.provenance?.sourceReviewStatus).toBe(
        "reviewed_against_official_attachment",
      );
      expect(session.scheduledAt.sourceStatus).toBe("verificato");
      expect(session.agenda.sourceStatus).toBe("verificato");
      expect(session.agenda.value?.length).toBeGreaterThan(0);
      expect(session.sessionStatus.value).toBe("non_verificata");
      if (
        session.id !== wasteMotionSession?.id &&
        session.id !== commissionISeptember17?.id
      ) {
        expect(session.contextResearch).toEqual(
          expect.objectContaining({
            status: "checked_no_match",
            checkedAt: "2026-09-19T09:34:42Z",
            articles: [],
            media: [],
          }),
        );
      }
      expect(session.contextResearch.searchNote).toMatch(/Parallel Search/i);
      expect(session.dataLimits.value?.join(" ")).toMatch(
        /sede non è indicata.*non viene inferita/i,
      );
    }
  });

  it("materializes the 22–25 September IV and V Commission calendars", () => {
    const sessions = councilSessionV0ReviewedRecords.filter((session) =>
      ["2026/3011", "2026/3012"].includes(
        session.provenance?.publicationNumber ?? "",
      ),
    );

    expect(sessions).toHaveLength(6);
    expect(sessions.map((session) => session.scheduledAt.value)).toEqual([
      "2026-09-25T10:00:00+02:00",
      "2026-09-24T10:00:00+02:00",
      "2026-09-23T12:00:00+02:00",
      "2026-09-23T11:00:00+02:00",
      "2026-09-22T11:00:00+02:00",
      "2026-09-22T10:00:00+02:00",
    ]);

    const ivSeptember22 = sessions.find(
      (session) => session.id === "albo-2026-3012-commissione-iv-2026-09-22",
    );
    expect(ivSeptember22?.agenda.value).toEqual([
      "Regolamento comunale per la promozione della Street Art. Audizione del sig. Giacomo Marinaro, curatore e direttore artistico del progetto Giulia Urbana.",
    ]);
    expect(ivSeptember22?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-09-29T04:07:44Z",
        media: [],
      }),
    );
    expect(ivSeptember22?.contextResearch.articles).toEqual([
      expect.objectContaining({
        title: "Street art, prosegue il percorso per un regolamento comunale",
        publisher: "LameziaInforma",
        publishedAt: "2026-09-22",
        relationship: "same_session",
        url: "https://www.lameziainforma.it/arte-e-cultura/2026/09/22/street-art-prosegue-il-percorso-per-un-regolamento-comunale/69348/",
      }),
    ]);
    expect(ivSeptember22?.contextResearch.searchNote).toMatch(
      /organo, data.*coincidono.*non certifica/i,
    );
    expect(ivSeptember22?.liveStreaming.value).toBeNull();
    expect(ivSeptember22?.recording.value).toBeNull();
    expect(ivSeptember22?.lastCheckedAt.value).toBe("2026-09-29T04:07:44Z");

    const vSeptember25 = sessions.find(
      (session) => session.id === "albo-2026-3011-commissione-v-2026-09-25",
    );
    expect(vSeptember25?.contextResearch).toEqual(
      expect.objectContaining({
        status: "reviewed_matches",
        checkedAt: "2026-09-24T09:59:02Z",
        media: [],
      }),
    );
    expect(vSeptember25?.contextResearch.articles).toEqual([
      expect.objectContaining({
        publisher: "il Lametino",
        publishedAt: "2026-09-23",
        relationship: "agenda_item",
        url: "https://www.lametino.it/ultimora/lamezia-lavori-di-bitumazione-in-via-trento-limitazione-della-circolazione-stradale-il-25-settembre.html",
      }),
    ]);
    expect(vSeptember25?.contextResearch.searchNote).toMatch(
      /non nomina la Commissione.*non attesta/i,
    );
    expect(vSeptember25?.agenda.value).toEqual([
      "Disciplinare per interventi sulla rete stradale.",
    ]);
    expect(vSeptember25?.liveStreaming.value).toBeNull();
    expect(vSeptember25?.recording.value).toBeNull();
    expect(vSeptember25?.lastCheckedAt.value).toBe("2026-09-24T09:59:02Z");

    const vSeptember23 = sessions.find(
      (session) => session.id === "albo-2026-3011-commissione-v-2026-09-23",
    );
    expect(vSeptember23?.contextResearch).toEqual(
      expect.objectContaining({
        status: "checked_no_match",
        articles: [],
        media: [],
      }),
    );

    const unmatchedSeptemberSessions = [
      "albo-2026-3011-commissione-v-2026-09-22",
      "albo-2026-3011-commissione-v-2026-09-23",
      "albo-2026-3011-commissione-v-2026-09-24",
      "albo-2026-3012-commissione-iv-2026-09-23",
    ];
    for (const id of unmatchedSeptemberSessions) {
      const session = sessions.find((candidate) => candidate.id === id);
      expect(session?.contextResearch.searchNote).toMatch(
        /queste quattro sedute/i,
      );
      expect(session?.contextResearch.searchNote).not.toMatch(
        /IV e V Commissione dal 22 al 25 settembre/i,
      );
    }

    const expectedProvenance = new Map([
      [
        "2026/3011",
        {
          sourceContentHash:
            "8baf6844580bd1b54d2ee18a669183432df8c6512eb5cd5972e70d69fcdbeae9",
          documentSha256:
            "faa773ca9b02a88e8e7de334843e86dc20daa153f835f2acf50a2ca88a1754f5",
        },
      ],
      [
        "2026/3012",
        {
          sourceContentHash:
            "db8e6b45c1fc183b22c3d7aa421187efe779bd05c67b550038eb7712ac38fa3d",
          documentSha256:
            "85c4218e626ff552d3663519672675fd42d05a212a392f66683c3d1fba011492",
        },
      ],
    ]);

    for (const session of sessions) {
      const publicationNumber = session.provenance?.publicationNumber ?? "";
      const provenance = expectedProvenance.get(publicationNumber);
      expect(provenance).toBeDefined();
      if (!provenance)
        throw new Error(`Missing provenance for ${publicationNumber}`);
      expect(session.provenance).toEqual(
        expect.objectContaining({
          sourceContentHash: provenance.sourceContentHash,
          documentSha256: provenance.documentSha256,
          archivedDocumentUrl: expect.stringContaining(
            provenance.documentSha256,
          ),
          sourceReviewStatus: "reviewed_against_official_attachment",
        }),
      );
      expect(session.scheduledAt.sourceStatus).toBe("verificato");
      expect(session.agenda.sourceStatus).toBe("verificato");
      expect(session.sessionStatus.value).toBe("non_verificata");
      if (session.id !== vSeptember25?.id && session.id !== ivSeptember22?.id) {
        expect(session.contextResearch).toEqual(
          expect.objectContaining({
            status: "checked_no_match",
            checkedAt: "2026-09-21T22:07:23Z",
            articles: [],
            media: [],
          }),
        );
      }
      expect(session.contextResearch.searchNote).toMatch(/Parallel Search/i);
      expect(session.dataLimits.value?.join(" ")).toMatch(
        /sede non è indicata.*non viene inferita/i,
      );
    }
  });

  it("materializes the 24 September III Commission notice", () => {
    const session = councilSessionV0ReviewedRecords.find(
      (item) => item.id === "albo-2026-3043-commissione-iii-2026-09-24",
    );

    expect(session).toBeDefined();
    expect(session?.scheduledAt.value).toBe("2026-09-24T11:00:00+02:00");
    expect(session?.agenda.value).toEqual([
      "Servizio raccolta rifiuti nelle zone collinari e montane. Audizione del dirigente della Lamezia Multiservizi ing. Alessandro Vescio e del dirigente di Settore ing. Francesco Esposito.",
    ]);
    expect(session?.sessionStatus.value).toBe("non_verificata");
    expect(session?.provenance).toEqual(
      expect.objectContaining({
        publicationNumber: "2026/3043",
        documentUrl:
          "https://albo.tinnvision.cloud/allegati/2026_3043_1_X?ente=00301390795",
        sourceContentHash:
          "82e6f6fd989cf7e37ae8b4dd8e24a3d4e056a5b486d6fa68e6dd0d8c7f11f222",
        documentSha256:
          "bebe656039da9f7a4dd7b93f3baf530902ac0a1da3319e1bf3e063001845bbb8",
        archivedDocumentUrl: expect.stringContaining(
          "bebe656039da9f7a4dd7b93f3baf530902ac0a1da3319e1bf3e063001845bbb8",
        ),
        sourceReviewStatus: "reviewed_against_official_attachment",
      }),
    );
    expect(session?.contextResearch).toEqual(
      expect.objectContaining({
        status: "checked_no_match",
        checkedAt: "2026-09-23T10:14:27Z",
        articles: [],
        media: [],
      }),
    );
    expect(session?.contextResearch.searchNote).toMatch(/Parallel Search/i);
    expect(session?.dataLimits.value?.join(" ")).toMatch(
      /sede non è indicata.*non viene inferita/i,
    );
  });

  it("materializes the 24–30 September III, IV and V Commission notices", () => {
    const publications = ["2026/3089", "2026/3090", "2026/3091", "2026/3097"];
    const sessions = councilSessionV0ReviewedRecords.filter((session) =>
      publications.includes(session.provenance?.publicationNumber ?? ""),
    );

    expect(sessions).toHaveLength(7);
    expect(sessions.map((session) => session.scheduledAt.value)).toEqual([
      "2026-09-30T09:00:00+02:00",
      "2026-09-29T09:00:00+02:00",
      "2026-09-28T10:00:00+02:00",
      "2026-09-28T09:00:00+02:00",
      "2026-09-25T12:00:00+02:00",
      "2026-09-25T11:00:00+02:00",
      "2026-09-24T12:00:00+02:00",
    ]);

    expect(
      sessions.find(
        (session) => session.id === "albo-2026-3097-commissione-iv-2026-09-24",
      )?.agenda.value,
    ).toEqual([
      "Mozione prot. n. 68544/2026: tutela della salute e del benessere della comunità scolastica e piano di adeguamento climatico degli edifici scolastici comunali.",
    ]);
    expect(
      sessions.find(
        (session) => session.id === "albo-2026-3090-commissione-v-2026-09-28",
      )?.agenda.value,
    ).toEqual([
      "Regolamento sulla gestione e valorizzazione dei beni comunali.",
    ]);
    expect(
      sessions.find(
        (session) => session.id === "albo-2026-3090-commissione-v-2026-09-28",
      )?.contextResearch,
    ).toEqual({
      status: "reviewed_matches",
      checkedAt: "2026-09-28T15:27:08Z",
      searchNote: expect.stringContaining("possible_same_session"),
      articles: [
        expect.objectContaining({
          title:
            "Lamezia, verifica sul Regolamento edilizio e urbanistico: la V Commissione chiede adeguamento alle norme vigenti",
          url: "https://www.lametino.it/ultime/lamezia-verifica-sul-regolamento-edilizio-e-urbanistico-la-v-commissione-chiede-adeguamento-alle-norme-vigenti.html",
          publisher: "il Lametino",
          publishedAt: "2026-09-28",
          relationship: "possible_same_session",
          relevanceNote: expect.stringContaining(
            "tema diverso dall'ordine del giorno ufficiale",
          ),
          reviewedAt: "2026-09-28T15:27:08Z",
        }),
        expect.objectContaining({
          title:
            "Il Comune chiede a sè stesso di aggiornare il Regolamento Edilizio ed Urbanistico",
          url: "https://www.lameziainforma.it/politica/2026/09/28/il-comune-chiede-a-se-stesso-di-aggiornare-il-regolamento-edilizio-ed-urbanistico/69454/",
          publisher: "LameziaInforma",
          publishedAt: "2026-09-28",
          relationship: "possible_same_session",
          relevanceNote: expect.stringContaining(
            "tema è diverso dall'ordine del giorno ufficiale",
          ),
          reviewedAt: "2026-09-28T15:27:08Z",
        }),
        expect.objectContaining({
          title:
            "Nuovo rinnovo fino a fine 2028 per l’assegnazione alla Progetto Sud dell’immobile di via dei Bizantini",
          url: "https://www.lameziainforma.it/istituzione/2026/09/28/nuovo-rinnovo-fino-a-fine-2028-per-lassegnazione-alla-progetto-sud-dellimmobile-di-via-dei-bizantini/69453/",
          publisher: "LameziaInforma",
          publishedAt: "2026-09-28",
          relationship: "agenda_item",
          relevanceNote: expect.stringContaining(
            "gestione e valorizzazione dei beni comunali",
          ),
          reviewedAt: "2026-09-28T15:27:08Z",
        }),
      ],
      media: [],
    });
    expect(
      sessions.find(
        (session) => session.id === "albo-2026-3090-commissione-v-2026-09-30",
      )?.agenda.value,
    ).toEqual(["Disciplinare per interventi sulla rete stradale."]);

    const expectedProvenance = new Map([
      [
        "2026/3089",
        {
          sourceContentHash:
            "b621f17980514460f3620dfcae1fc8ad976072c73a2da36e1ced4164c8cbb179",
          documentSha256:
            "a4d38091b4b34ac513d25e6a7a200dcb0538f086ae29d2f4aa42e8f04b13cd62",
        },
      ],
      [
        "2026/3090",
        {
          sourceContentHash:
            "1ccc848648feb3895b8d94ee2f546862f919b6e46b1592da9d3f0575f100e3e2",
          documentSha256:
            "095b6802f339bc9bbf7279fc905e021ffd9a6867d2dcc1a465e28439d1ade6a2",
        },
      ],
      [
        "2026/3091",
        {
          sourceContentHash:
            "5664f02ecd0edb544711b691fbbb080732cb6e2e9c6cdea4f88f4052d9b225ba",
          documentSha256:
            "a8381207edd8c5ca1b7cacd2b3c006ebe4073ee3b22dd199fac616705031f23c",
        },
      ],
      [
        "2026/3097",
        {
          sourceContentHash:
            "4a6199e13ea5f62aff37318343b396776b6208511c9cdc12cc03d1b9eadaa708",
          documentSha256:
            "4f2d4c158f13f9239d1b5391f92315a7a7ef29a2e8769c8b04697f0a92f30b1d",
        },
      ],
    ]);

    for (const session of sessions) {
      const publicationNumber = session.provenance?.publicationNumber ?? "";
      const provenance = expectedProvenance.get(publicationNumber);
      expect(provenance).toBeDefined();
      if (!provenance)
        throw new Error(`Missing provenance for ${publicationNumber}`);
      expect(session.provenance).toEqual(
        expect.objectContaining({
          sourceContentHash: provenance.sourceContentHash,
          documentSha256: provenance.documentSha256,
          archivedDocumentUrl: expect.stringContaining(
            provenance.documentSha256,
          ),
          sourceReviewStatus: "reviewed_against_official_attachment",
        }),
      );
      expect(session.scheduledAt.sourceStatus).toBe("verificato");
      expect(session.agenda.sourceStatus).toBe("verificato");
      expect(session.sessionStatus.value).toBe("non_verificata");
      if (session.id !== "albo-2026-3090-commissione-v-2026-09-28") {
        expect(session.contextResearch).toEqual(
          expect.objectContaining({
            status: "checked_no_match",
            checkedAt: "2026-09-26T22:13:55Z",
            articles: [],
            media: [],
          }),
        );
      }
      expect(session.contextResearch.searchNote).toMatch(/Parallel Search/i);
      expect(session.liveStreaming.value).toBeNull();
      expect(session.recording.value).toBeNull();
      expect(session.dataLimits.value?.join(" ")).toMatch(
        /sede non è indicata.*non viene inferita/i,
      );
    }
  });

  it("materializes the 29 September–1 October III and IV Commission notices", () => {
    const publications = ["2026/3127", "2026/3129"];
    const sessions = councilSessionV0ReviewedRecords.filter((session) =>
      publications.includes(session.provenance?.publicationNumber ?? ""),
    );

    expect(sessions).toHaveLength(4);
    expect(sessions.map((session) => session.scheduledAt.value)).toEqual([
      "2026-10-01T11:00:00+02:00",
      "2026-09-30T10:00:00+02:00",
      "2026-09-29T11:00:00+02:00",
      "2026-09-29T10:00:00+02:00",
    ]);
    expect(
      sessions.find(
        (session) => session.id === "albo-2026-3129-commissione-iii-2026-09-29",
      )?.agenda.value,
    ).toEqual([
      "Misure di contrasto all'abbandono di rifiuti. Audizione del Vicecomandante Ten. Col. Aldo Rubino.",
    ]);
    expect(
      sessions.find(
        (session) => session.id === "albo-2026-3129-commissione-iii-2026-10-01",
      )?.agenda.value,
    ).toEqual([
      'Regolamento per l\'istituzione della figura del "Garante delle persone con disabilità".',
    ]);

    const expectedProvenance = new Map([
      [
        "2026/3127",
        {
          sourceContentHash:
            "597162d76e5aa5f1c63f56847e6d96e6418f07263b3c32bb6738b7946d0e9b52",
          documentSha256:
            "a0138aeebec3e21db1a1b922f91886dd186bad25ffc56542076ecbbb147ae5ae",
        },
      ],
      [
        "2026/3129",
        {
          sourceContentHash:
            "62415093f67010fd438f1c50356797e45627e166ad510bb0dd4c3ff60b230539",
          documentSha256:
            "3bad1431481f91442b163c8476275d492807e42bf2bd80807961dd80d2e7a972",
        },
      ],
    ]);

    for (const session of sessions) {
      const publicationNumber = session.provenance?.publicationNumber ?? "";
      const provenance = expectedProvenance.get(publicationNumber);
      expect(provenance).toBeDefined();
      if (!provenance)
        throw new Error(`Missing provenance for ${publicationNumber}`);
      expect(session.provenance).toEqual(
        expect.objectContaining({
          sourceContentHash: provenance.sourceContentHash,
          documentSha256: provenance.documentSha256,
          archivedDocumentUrl: expect.stringContaining(
            provenance.documentSha256,
          ),
          sourceReviewStatus: "reviewed_against_official_attachment",
        }),
      );
      expect(session.scheduledAt.sourceStatus).toBe("verificato");
      expect(session.agenda.sourceStatus).toBe("verificato");
      expect(session.sessionStatus.value).toBe("non_verificata");
      expect(session.contextResearch).toEqual(
        expect.objectContaining({
          status: "checked_no_match",
          checkedAt: "2026-09-28T15:27:08Z",
          articles: [],
          media: [],
        }),
      );
      expect(session.contextResearch.searchNote).toMatch(/Parallel Search/i);
      expect(session.liveStreaming.value).toBeNull();
      expect(session.recording.value).toBeNull();
      expect(session.dataLimits.value?.join(" ")).toMatch(
        /sede non è indicata.*non viene inferita/i,
      );
    }
  });

  it("materializes the 1–6 October Commission calendars from six official notices", () => {
    const publications = [
      "2026/3151",
      "2026/3152",
      "2026/3157",
      "2026/3190",
      "2026/3197",
      "2026/3198",
    ];
    const sessions = councilSessionV0ReviewedRecords.filter((session) =>
      publications.includes(session.provenance?.publicationNumber ?? ""),
    );

    expect(sessions).toHaveLength(10);
    expect(sessions.map((session) => session.scheduledAt.value)).toEqual([
      "2026-10-06T11:00:00+02:00",
      "2026-10-06T10:00:00+02:00",
      "2026-10-05T12:00:00+02:00",
      "2026-10-05T11:00:00+02:00",
      "2026-10-05T10:00:00+02:00",
      "2026-10-02T11:00:00+02:00",
      "2026-10-02T10:00:00+02:00",
      "2026-10-02T09:00:00+02:00",
      "2026-10-01T10:00:00+02:00",
      "2026-10-01T09:00:00+02:00",
    ]);

    const expectedProvenance = new Map([
      [
        "2026/3151",
        {
          sourceContentHash:
            "2f133ea15d7c0972572dff147299e6cdf337044a1cadfdaa0eaa872bc942a6e3",
          documentSha256:
            "22fda4e484df93fbc9983803b62e066a46201d094f601ee38cdcd2a730004000",
        },
      ],
      [
        "2026/3152",
        {
          sourceContentHash:
            "057df91b8abf8c7a3fcf0752c049b2035310fca58087dbe11603e6b7d66c4643",
          documentSha256:
            "5e9df217a9c8310fc25597070b99e01776e5a2b3b0993ef937e5b06fa95a6d93",
        },
      ],
      [
        "2026/3157",
        {
          sourceContentHash:
            "cd8e31c6f50d175d5a071f9c51c34c82589b1237b6675cf6c6b6f8c510a9c205",
          documentSha256:
            "6bbec3fb6360a5d8cfd40362d775e398bd0f4a80d41c49d5c375d8216bbc77d8",
        },
      ],
      [
        "2026/3190",
        {
          sourceContentHash:
            "e4746942f27d592cf2b3ce71705382bcd5935fe9203c5e28fe5d4bab0ba45b73",
          documentSha256:
            "5d607076e9146eaadb5bc23b83928c865e1007c010abbf77c6dacbdf4a17770d",
        },
      ],
      [
        "2026/3197",
        {
          sourceContentHash:
            "35477946eac942930eb5fc7be71afdc63505e07b4442416e703f6799f7d8e82e",
          documentSha256:
            "50dc729a39338b607925d93f7cf927a38ed75f88ec8ca8ebc7163a5166ae7cc1",
        },
      ],
      [
        "2026/3198",
        {
          sourceContentHash:
            "57af86ffd8640a7acf140edf2742e9b761022da32f8be076332c4e6145d2c090",
          documentSha256:
            "83fe0c8c9149f7fb01dd5ca0180d0c8d4decf59be9ef5c44a36baad7b1e6fbec",
        },
      ],
    ]);

    for (const session of sessions) {
      const publicationNumber = session.provenance?.publicationNumber ?? "";
      const provenance = expectedProvenance.get(publicationNumber);
      expect(provenance).toBeDefined();
      if (!provenance)
        throw new Error(`Missing provenance for ${publicationNumber}`);
      expect(session.provenance).toEqual(
        expect.objectContaining({
          sourceContentHash: provenance.sourceContentHash,
          documentSha256: provenance.documentSha256,
          archivedDocumentUrl: expect.stringContaining(
            provenance.documentSha256,
          ),
          sourceReviewStatus: "reviewed_against_official_attachment",
        }),
      );
      expect(session.scheduledAt.sourceStatus).toBe("verificato");
      expect(session.agenda.sourceStatus).toBe("verificato");
      expect(session.sessionStatus.value).toBe("non_verificata");
      if (session.id === "albo-2026-3197-commissione-ii-2026-10-06") {
        expect(session.contextResearch).toEqual(
          expect.objectContaining({
            status: "reviewed_matches",
            checkedAt: "2026-10-07T15:48:24Z",
            media: [],
            articles: expect.arrayContaining([
              expect.objectContaining({
                publisher: "il Lametino",
                publishedAt: "2026-09-30",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "piano-di-riequilibrio-il-comune-si-affida",
                ),
              }),
              expect.objectContaining({
                publisher: "il Lametino",
                publishedAt: "2026-10-01",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "supporto-giuridico-al-piano-di-riequilibrio",
                ),
              }),
              expect.objectContaining({
                publisher: "La Novità Online",
                publishedAt: "2026-10-01",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "pre-dissesto-affidamento-da-14-mila-euro",
                ),
              }),
              expect.objectContaining({
                publisher: "Corriere di Lamezia",
                publishedAt: "2026-10-01",
                relationship: "agenda_item",
                url: expect.stringContaining("siamo-in-pre-dissesto"),
              }),
              expect.objectContaining({
                publisher: "Notizie.it Catanzaro",
                publishedAt: "2026-10-01",
                relationship: "agenda_item",
                url: expect.stringContaining("scelta-contro-lifel"),
              }),
              expect.objectContaining({
                publisher: "il Lametino",
                publishedAt: "2026-10-02",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "crisi-finanziaria-dei-comuni-calabria-al-primo-posto",
                ),
              }),
              expect.objectContaining({
                publisher: "Gazzetta del Sud",
                publishedAt: "2026-10-02",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "piano-di-riequilibrio-sotto-accusa-mascaro",
                ),
              }),
              expect.objectContaining({
                publisher: "Il Quotidiano del Sud",
                publishedAt: "2026-10-04",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "comuni-in-crisi-lamezia-caso-emblematico",
                ),
              }),
              expect.objectContaining({
                publisher: "il Lametino",
                publishedAt: "2026-10-05",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "piano-di-riequilibrio-arrivano-i-primi-tagli",
                ),
              }),
              expect.objectContaining({
                publisher: "LameziaTerme.it",
                publishedAt: "2026-10-05",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "piano-di-riequilibrio-cristiano-villella-primi-tagli",
                ),
              }),
              expect.objectContaining({
                publisher: "Gazzetta del Sud",
                publishedAt: "2026-10-06",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "comune-di-lamezia-verso-il-predissesto",
                ),
              }),
              expect.objectContaining({
                publisher: "LameziaTerme.it",
                publishedAt: "2026-10-06",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "piano-di-riequilibrio-raso-branca-perche-un-incarico-esterno",
                ),
              }),
              expect.objectContaining({
                publisher: "Corriere di Lamezia",
                publishedAt: "2026-10-06",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "piano-di-riequilibrio-raso-e-branca",
                ),
              }),
              expect.objectContaining({
                publisher: "il Lametino",
                publishedAt: "2026-10-06",
                relationship: "agenda_item",
                url: expect.stringContaining(
                  "raso-e-branca-serve-chiarezza-sullincarico-esterno",
                ),
              }),
            ]),
          }),
        );
        expect(session.contextResearch.articles).toHaveLength(14);
        expect(session.contextResearch.searchNote).toMatch(
          /stessa nota.*non identificano la seduta.*I Commissione.*Commissione Bilancio.*Nessuna fonte attesta.*audizione/i,
        );
      } else {
        expect(session.contextResearch).toEqual(
          expect.objectContaining({
            status: "checked_no_match",
            checkedAt: "2026-10-02T22:19:30Z",
            articles: [],
            media: [],
          }),
        );
      }
      expect(session.contextResearch.searchNote).toMatch(/Parallel Search/i);
      expect(session.liveStreaming.value).toBeNull();
      expect(session.recording.value).toBeNull();
      expect(session.dataLimits.value?.join(" ")).toMatch(
        /sede non è indicata.*non viene inferita/i,
      );
    }
  });
});
