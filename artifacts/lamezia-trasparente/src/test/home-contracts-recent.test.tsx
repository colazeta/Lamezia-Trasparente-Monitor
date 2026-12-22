import {
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import HomeNews, { sessionNews } from "@/pages/HomeNews";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { useContractIndex } from "@/lib/useContractIndex";

const config = vi.hoisted(() => ({
  configuredApiBaseUrl: null as string | null,
}));
vi.mock("@/lib/apiBaseUrl", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/apiBaseUrl")>()),
  get configuredApiBaseUrl() {
    return config.configuredApiBaseUrl;
  },
}));
afterEach(() => {
  config.configuredApiBaseUrl = null;
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("home procurement links", () => {
  it.each([
    ["news", "ultimi.json", { latest: [] }],
    ["register", "indice.json", { refs: {} }],
  ] as const)(
    "loads %s under the GitHub Pages base path",
    async (kind, file, value) => {
      vi.stubEnv("BASE_URL", "/Lamezia-Trasparente-Monitor/");
      const fetch = vi.fn(async () => Response.json(value));
      vi.stubGlobal("fetch", fetch);
      const { result } = renderHook(() => useContractIndex(kind));
      await waitFor(() => expect(result.current).toEqual(value));
      expect(fetch).toHaveBeenCalledWith(
        `/Lamezia-Trasparente-Monitor/data/processed/contracts/${file}`,
        expect.anything(),
      );
    },
  );

  const now = Date.parse("2026-12-12T08:00:00+01:00");
  const row = {
    id: 44,
    cig: "B123456789",
    day: "2026-12-10",
    title: "Lavori allo stadio",
    tender: 35000,
    awardAmount: 28900,
    source: "ANAC",
  };
  const stub = (latest: unknown[]) =>
    vi.stubGlobal("fetch", async () => Response.json({ count: 25, latest }));

  it.each([
    [null, "/contratti/44"],
    ["https://api.example.org", "/contratti?q=B123456789"],
  ] as const)(
    "shows the award ahead of the lot and links correctly for API base %s",
    async (base, href) => {
      config.configuredApiBaseUrl = base;
      stub([row]);
      render(<HomeNews now={now} />);
      const award = await screen.findByText(/^28\.900\s€$/);
      const link = award.closest("a");
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveTextContent(/10 dic.*Lavori allo stadio.*Aggiudicazione/);
      expect(link).not.toHaveTextContent(/lotto/);
    },
  );

  it("names the lot value explicitly and falls back to the CIG", async () => {
    stub([
      { ...row, awardAmount: null, tender: 4.2 },
      { ...row, id: 45, cig: "B123456788", awardAmount: null, tender: null },
    ]);
    render(<HomeNews now={now} />);
    const lot = await screen.findByText(/^4,20\s€$/);
    expect(lot.closest("a")).toHaveTextContent(/Valore del lotto/);
    expect(screen.getByText(/CIG B123456788/)).toBeVisible();
  });

  it("mixes one session with two contracts, and keeps three items without contracts", async () => {
    stub([row, { ...row, id: 45, cig: "B123456788" }, { ...row, id: 46, cig: "B123456787" }]);
    const { unmount } = render(<HomeNews now={now} />);
    await screen.findAllByText("Aggiudicazione");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getAllByText("Aggiudicazione")).toHaveLength(2);
    unmount();
    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    render(<HomeNews now={now} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("puts the next documented meeting first and keeps its uncertainty", () => {
    const [next, ...past] = sessionNews(councilSessionV0ReviewedRecords, now);
    expect(Date.parse(next.date)).toBeGreaterThan(now);
    expect(next.figure).toMatch(/^\d{2}:\d{2}$/);
    expect(next.detail).toMatch(/non verificato|programmata/);
    for (const item of past)
      expect(Date.parse(item.date)).toBeLessThanOrEqual(now);
  });
});
