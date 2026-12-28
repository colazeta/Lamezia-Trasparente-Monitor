import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  AnacSourceRefusal,
  checkAnacDataResponse,
  buildAnacCigPackageIds,
  selectAnacCigArchiveCandidates,
} from "./anacCkanDiscovery";

describe("ANAC CKAN CIG discovery", () => {
  it("builds annual package ids for a cross-year lookback", () => {
    assert.deepEqual(
      buildAnacCigPackageIds(new Date("2026-02-15T00:00:00Z"), 4),
      ["cig-2026", "cig-2025"],
    );
  });

  it("selects official monthly CSV ZIP resources in newest-first order", () => {
    const payload = {
      success: true,
      result: {
        resources: [
          {
            name: "CIG CSV gennaio 2026",
            format: "ZIP",
            url: "https://dati.anticorruzione.it/opendata/download/dataset/cig-2026/filesystem/20260101-cig_csv.zip",
          },
          {
            name: "CIG JSON gennaio 2026",
            format: "ZIP",
            url: "https://dati.anticorruzione.it/opendata/download/dataset/cig-2026/filesystem/20260101-cig_json.zip",
          },
          {
            name: "CIG CSV dicembre 2025",
            format: "ZIP",
            url: "https://dati.anticorruzione.it/opendata/download/dataset/cig-2025/filesystem/20251201-cig_csv.zip",
          },
          {
            name: "untrusted",
            format: "ZIP",
            url: "https://example.org/20260201-cig_csv.zip",
          },
        ],
      },
    };

    assert.deepEqual(
      selectAnacCigArchiveCandidates(
        payload,
        new Date("2026-01-20T00:00:00Z"),
        2,
      ),
      [
        {
          period: "2026-01",
          url: "https://dati.anticorruzione.it/opendata/download/dataset/cig-2026/filesystem/20260101-cig_csv.zip",
        },
        {
          period: "2025-12",
          url: "https://dati.anticorruzione.it/opendata/download/dataset/cig-2025/filesystem/20251201-cig_csv.zip",
        },
      ],
    );
  });

  it("recognises Italian month names when a CKAN resource name has no numeric date", () => {
    const payload = {
      success: true,
      result: {
        resources: [
          {
            name: "CIG - agosto 2026 - CSV",
            format: "ZIP",
            url: "https://dati.anticorruzione.it/opendata/download/dataset/cig-2026/filesystem/cig_agosto_2026_csv.zip",
          },
        ],
      },
    };

    assert.deepEqual(
      selectAnacCigArchiveCandidates(
        payload,
        new Date("2026-08-20T00:00:00Z"),
        1,
      ),
      [
        {
          period: "2026-08",
          url: "https://dati.anticorruzione.it/opendata/download/dataset/cig-2026/filesystem/cig_agosto_2026_csv.zip",
        },
      ],
    );
  });

  it("keeps all twelve months distinct in both archive filenames and CKAN titles", () => {
    const periods = Array.from(
      { length: 12 },
      (_, index) => `2026-${String(12 - index).padStart(2, "0")}`,
    );
    for (const compact of [false, true]) {
      const resources = periods.map((period) => ({
        name: compact ? "CIG CSV" : `CIG CSV ${period}`,
        url: compact
          ? `https://dati.anticorruzione.it/${period.replace("-", "")}01-cig_csv.zip`
          : `https://dati.anticorruzione.it/${period.slice(-2)}-cig_csv.zip`,
      }));
      const candidates = selectAnacCigArchiveCandidates(
        { success: true, result: { resources } },
        new Date("2026-12-12T00:00:00Z"),
        12,
      );
      assert.deepEqual(
        candidates.map(({ period }) => period),
        periods,
      );
    }
  });

  it("prefers the archive date to CKAN update dates, package paths and query parameters", () => {
    const resources = [
      {
        name: "CIG CSV aggiornato 2026-12-03",
        url: "https://dati.anticorruzione.it/cig-2026/filesystem/20261101-cig_csv.zip",
      },
      {
        name: "CIG CSV 2026 ottobre",
        description: "Aggiornamento 2026/12/3",
        url: "https://dati.anticorruzione.it/cig-2026/cig_csv.zip?v=20261201",
      },
      {
        name: "CIG CSV 2026_9_1",
        url: "https://dati.anticorruzione.it/archive.zip",
      },
    ];
    const candidates = selectAnacCigArchiveCandidates(
      { success: true, result: { resources } },
      new Date("2026-12-12T00:00:00Z"),
      12,
    );
    assert.deepEqual(
      candidates.map(({ period }) => period),
      ["2026-11", "2026-10", "2026-09"],
    );
  });

  it("rejects ambiguous periods and impossible dates, including non-leap February", () => {
    const resources = [
      "2026-00",
      "2026-13",
      "2026-1-0",
      "2026-11-31",
      "20260229",
      "20260001",
      "20261301",
      "2026-11 e 2026-12",
      "2026-11/2026-12",
      "2026-11-2026-12",
      "2026-11/1",
      "novembre-dicembre 2026",
      "novembre 2026 e dicembre 2026",
      "20240229",
    ].map((date) => ({
      name: `CIG CSV ${date}`,
      url: "https://dati.anticorruzione.it/cig_csv.zip",
    }));
    const candidates = selectAnacCigArchiveCandidates(
      { success: true, result: { resources } },
      new Date("2026-12-12T00:00:00Z"),
      36,
    );
    assert.deepEqual(
      candidates.map(({ period }) => period),
      ["2024-02"],
    );
  });

  it("fails closed on malformed CKAN payloads", () => {
    assert.deepEqual(
      selectAnacCigArchiveCandidates(
        { success: false },
        new Date("2026-08-20T00:00:00Z"),
        1,
      ),
      [],
    );
  });

  it("skips JSON and XML archives even when no CSV alternative exists", () => {
    const resources = [
      {
        format: "ZIP",
        url: "https://dati.anticorruzione.it/20261201-cig_json.zip",
      },
      {
        name: "CIG XML novembre 2026",
        url: "https://dati.anticorruzione.it/cig.zip",
      },
      {
        format: "application/xml",
        url: "https://dati.anticorruzione.it/20261001-cig.zip",
      },
    ];
    assert.deepEqual(
      selectAnacCigArchiveCandidates(
        { success: true, result: { resources } },
        new Date("2026-12-12T00:00:00Z"),
        3,
      ),
      [],
    );
  });
});

describe("ANAC responses before JSON or ZIP parsing", () => {
  for (const [status, type, retryAfter] of [
    [200, "Text/HTML; charset=UTF-8", false],
    [200, "application/xhtml+xml", false],
    [401, "application/json", false],
    [403, "text/html", false],
    [429, "text/plain", false],
    [503, "text/plain", true],
  ] as const) {
    it(`does not retry or disclose ${status} ${type}`, async () => {
      const headers = new Headers({ "content-type": type });
      if (retryAfter) headers.set("retry-after", "3600");
      const response = new Response("sensitive diagnostic", { status, headers });
      await assert.rejects(checkAnacDataResponse(response), (error) =>
        error instanceof AnacSourceRefusal && error.message.includes(String(status)) &&
        !error.message.includes("sensitive"));
      assert.equal(response.bodyUsed, true);
    });
  }

  it("leaves data and transient errors to the existing validators and retry budget", async () => {
    for (const [status, type] of [
      [200, "application/zip"], [200, "application/json"], [200, "application/octet-stream"],
      [503, "text/html"], [408, "text/plain"],
    ] as const) {
      const response = new Response("payload", { status, headers: { "content-type": type } });
      await checkAnacDataResponse(response);
      assert.equal(await response.text(), "payload");
    }
  });
});
