import {
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeContracts } from "@/components/home/HomeContracts";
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

  it.each([
    ["loads", async () => Response.json({ refs: {} })],
    ["fails", async () => Promise.reject(new Error("offline"))],
  ] as const)("reports the index as settled when it %s", async (_, fetch) => {
    vi.stubGlobal("fetch", fetch);
    const settled = vi.fn();
    renderHook(() => useContractIndex("register", settled));
    expect(settled).not.toHaveBeenCalled();
    await waitFor(() => expect(settled).toHaveBeenCalledOnce());
  });

  it("shows spending, stage and award ahead of the lot regardless of source", async () => {
    vi.stubGlobal("fetch", async () =>
      Response.json({
        count: 25,
        latest: [
          {
            id: 44,
            cig: "B123456789",
            day: "2026-11-26",
            number: "2026/123",
            title: "Lavori allo stadio",
            tender: 35000,
            awardAmount: 28900,
            categoryLabel: "Sport",
            stageLabel: "Esecuzione",
            source: "Albo e ANAC",
          },
          {
            id: 45,
            cig: "B123456788",
            day: "2026-11-25",
            title: "Mensa scolastica",
            categoryLabel: "Scuola",
            stageLabel: "Procedura",
            source: "ANAC",
            tender: null,
          },
        ],
      }),
    );
    render(<HomeContracts />);
    const section = within(
      await screen.findByRole("region", {
        name: "Contratti recenti",
      }),
    );
    expect(
      section.getByRole("link", {
        name: /26 nov 2026 Lavori allo stadio Sport Esecuzione Aggiudicazione 28\.900,00\s€ CIG B123456789/,
      }),
    ).toHaveAttribute("href", "/contratti/44");
    expect(section.getByText("26 nov 2026")).toHaveAttribute(
      "datetime",
      "2026-11-26",
    );
    expect(section.queryByText(/Albo|ANAC|lotto/i)).not.toBeInTheDocument();
    expect(
      section.getByRole("link", {
        name: "25 nov 2026 Mensa scolastica Scuola Procedura CIG B123456788",
      }),
    ).toHaveAttribute("href", "/contratti/45");
    expect(
      section.getByRole("link", { name: "Tutti i contratti (25)" }),
    ).toHaveAttribute("href", "/contratti");
  });

  it.each([
    [null, "/contratti/44", "Tutti i contratti (25)"],
    ["https://api.example.org", "/contratti?q=B123456789", "Tutti i contratti"],
  ] as const)(
    "uses the correct links for API base %s and makes the lot and date explicit",
    async (base, link, label) => {
      config.configuredApiBaseUrl = base;
      const fetch = vi.fn(async () =>
        Response.json({
          count: 25,
          latest: [
            {
              id: 44,
              cig: "B123456789",
              day: "2026-11-26",
              title: "Lavori allo stadio",
              tender: 4.2,
              source: "ANAC",
            },
          ],
        }),
      );
      vi.stubGlobal("fetch", fetch);
      render(<HomeContracts />);
      const section = within(
        await screen.findByRole("region", { name: "Contratti recenti" }),
      );
      expect(
        section.getByRole("link", {
          name: /26 nov 2026 Lavori allo stadio Valore del lotto 4,20\s€ CIG B123456789/,
        }),
      ).toHaveAttribute("href", link);
      expect(section.getByRole("link", { name: label })).toHaveAttribute(
        "href",
        "/contratti",
      );
      const routes = section.queryByRole("link", { name: "Con o senza gara" });
      if (base) expect(routes).toBeNull();
      else expect(routes).toHaveAttribute("href", "/contratti?vista=gara");
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        "/data/processed/contracts/ultimi.json",
        expect.anything(),
      );
    },
  );
});
