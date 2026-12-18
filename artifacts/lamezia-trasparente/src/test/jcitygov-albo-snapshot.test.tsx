import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { JCityGovAlboSnapshot } from "@/components/JCityGovAlboSnapshot";
import {
  JCITYGOV_ALBO_OFFICIAL_URL,
  MUNICIPAL_ALBO_PAGE,
  JCITYGOV_ALBO_SNAPSHOT_PATH,
  parseJCityGovAlboSnapshot,
} from "@/lib/jcitygovAlboSnapshot";
import { Albo } from "@/pages/Albo";
import { renderPage } from "./pages-harness";

const NOW = new Date("2026-12-03T22:30:00.000Z");
const CURRENT = {
  schemaVersion: 1,
  provider: "jcitygov",
  observedAt: "2026-12-03T22:00:00.000Z",
  officialUrl: JCITYGOV_ALBO_OFFICIAL_URL,
  total: 15,
  categoryCounts: [
    { category: "Atti amministrativi", count: 10 },
    { category: "Pubblicazioni generali", count: 5 },
  ],
};

function installFetch(
  snapshot: unknown,
  status = 200,
  contentType = "application/json",
) {
  vi.spyOn(Date, "now").mockReturnValue(NOW.getTime());
  const stub = vi.fn(async (input: string) => {
    if (input !== `/${JCITYGOV_ALBO_SNAPSHOT_PATH}`) {
      return new Response(null, { status: 404 });
    }
    return new Response(JSON.stringify(snapshot), {
      status,
      headers: { "content-type": contentType },
    });
  });
  vi.stubGlobal("fetch", stub);
  return stub;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Rilevazione Albo corrente JCityGov", () => {
  it("adds a dated aggregate before the existing archive on the actual Albo page", async () => {
    window.history.replaceState({}, "", "/albo");
    const mock = installFetch(CURRENT);
    renderPage(Albo);
    const section = screen.getByRole("region", {
      name: "Albo corrente",
    });
    const panel = within(section);
    await panel.findByText(/15 pubblicazioni rilevate/);
    expect(section.querySelector("time")).toHaveAttribute(
      "datetime",
      CURRENT.observedAt,
    );
    expect(panel.getByText("Atti amministrativi")).toBeVisible();
    expect(panel.getByText("Pubblicazioni generali")).toBeVisible();
    const primary = panel.getByRole("link", { name: "Consulta gli atti in pubblicazione" });
    expect(primary).toHaveAttribute("href", JCITYGOV_ALBO_OFFICIAL_URL);
    expect(panel.getAllByRole("link")[0]).toBe(primary);
    expect(panel.getByRole("link", { name: "Informazioni e archivi del Comune" }))
      .toHaveAttribute("href", MUNICIPAL_ALBO_PAGE);
    expect(
      screen.getByRole("link", { name: "Esplora i contratti pubblici" }),
    ).toHaveAttribute("href", "/contratti");
    expect(mock).toHaveBeenCalledWith(
      `/${JCITYGOV_ALBO_SNAPSHOT_PATH}`,
      expect.objectContaining({ cache: "no-store" }),
    );
    expect(
      section.compareDocumentPosition(screen.getByLabelText("Cerca atti Albo")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Fonte dell’archivio" }),
    ).toHaveAttribute("href", expect.stringContaining("tinnvision.cloud"));
    expect(screen.getAllByRole("button", { name: /Apri scheda/i }).length).toBeGreaterThan(0);
  });

  it("does not display yesterday's totals as current outside the freshness limit", async () => {
    installFetch({ ...CURRENT, observedAt: "2026-12-01T22:30:00.000Z" });
    render(<JCityGovAlboSnapshot />);
    expect(await screen.findByText(/I conteggi non sono aggiornati/)).toBeVisible();
    expect(screen.getByRole("status").querySelector("time")).toHaveAttribute(
      "datetime",
      "2026-12-01T22:30:00.000Z",
    );
    expect(screen.queryByText("Atti amministrativi")).not.toBeInTheDocument();
    expect(screen.queryByText(/15 pubblicazioni rilevate/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Consulta gli atti in pubblicazione" }))
      .toHaveAttribute("href", JCITYGOV_ALBO_OFFICIAL_URL);
    expect(screen.getByRole("link", { name: "Informazioni e archivi del Comune" }))
      .toHaveAttribute("href", MUNICIPAL_ALBO_PAGE);
  });

  it.each([
    { snapshot: null, status: 404, type: "application/json" },
    { snapshot: CURRENT, status: 200, type: "text/html" },
    { snapshot: { ...CURRENT, records: [{ title: "never show" }] }, status: 200, type: "application/json" },
    { snapshot: { ...CURRENT, observedAt: "2026-12-03T22:36:00.000Z" }, status: 200, type: "application/json" },
  ])("keeps the municipal fallback when the snapshot is missing or untrustworthy", async ({ snapshot, status, type }) => {
    installFetch(snapshot, status, type);
    render(<JCityGovAlboSnapshot />);
    expect(await screen.findByText("Rilevazione del monitor non disponibile.")).toBeVisible();
    expect(screen.queryByText("Atti amministrativi")).not.toBeInTheDocument();
    expect(screen.queryByText("never show")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Consulta gli atti in pubblicazione" }))
      .toHaveAttribute("href", JCITYGOV_ALBO_OFFICIAL_URL);
    expect(screen.getByRole("link", { name: "Informazioni e archivi del Comune" }))
      .toHaveAttribute("href", MUNICIPAL_ALBO_PAGE);
  });

  it("rejects unexpected URLs, categories, mismatched totals, duplicate counts and impossible dates", () => {
    expect(parseJCityGovAlboSnapshot({
      ...CURRENT,
      officialUrl: `${JCITYGOV_ALBO_OFFICIAL_URL}?extra=true`,
    })).toBeNull();
    expect(parseJCityGovAlboSnapshot({ ...CURRENT, total: 14 })).toBeNull();
    expect(parseJCityGovAlboSnapshot({
      ...CURRENT,
      categoryCounts: [...CURRENT.categoryCounts].reverse(),
    })).toBeNull();
    expect(parseJCityGovAlboSnapshot({ ...CURRENT, observedAt: "2026-02-29T22:00:00.000Z" })).toBeNull();
    expect(parseJCityGovAlboSnapshot({
      ...CURRENT,
      categoryCounts: [{ category: "Categorie originali non approvate", count: 15 }],
    })).toBeNull();
    expect(parseJCityGovAlboSnapshot({
      ...CURRENT,
      categoryCounts: [
        { category: "Atti amministrativi", count: 10 },
        { category: "Atti amministrativi", count: 5 },
      ],
    })).toBeNull();
  });

  it("requires a total-only fallback to conceal small category counts", () => {
    expect(parseJCityGovAlboSnapshot({
      ...CURRENT,
      categoryCounts: [{ category: "Pubblicazioni", count: 15 }],
    })).not.toBeNull();
    expect(parseJCityGovAlboSnapshot({
      ...CURRENT,
      categoryCounts: [
        { category: "Atti amministrativi", count: 13 },
        { category: "Altre pubblicazioni", count: 2 },
      ],
    })).toBeNull();
    expect(parseJCityGovAlboSnapshot({
      ...CURRENT,
      categoryCounts: [
        { category: "Atti amministrativi", count: 10 },
        { category: "Pubblicazioni", count: 5 },
      ],
    })).toBeNull();
  });
});
