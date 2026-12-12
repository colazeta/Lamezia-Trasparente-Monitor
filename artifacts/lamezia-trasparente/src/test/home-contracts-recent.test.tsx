import {
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeContracts } from "@/pages/Home";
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

  it("leads with the municipal act and opens all sources from the total", async () => {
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
            tender: 4.2,
            source: "Albo e ANAC",
          },
        ],
      }),
    );
    render(<HomeContracts />);
    const section = within(
      await screen.findByRole("region", {
        name: "Contratti dall’Albo pretorio",
      }),
    );
    expect(
      section.getByRole("link", {
        name: "Atto del 26 nov 2026 Albo 2026/123 Lavori allo stadio CIG B123456789",
      }),
    ).toHaveAttribute("href", "/contratti/44");
    expect(section.getByText("Atto del 26 nov 2026")).toHaveAttribute(
      "datetime",
      "2026-11-26",
    );
    expect(
      section.getByRole("link", { name: "Tutti i contratti (25)" }),
    ).toHaveAttribute("href", "/contratti?fonte=tutte");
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
          name: /26 nov 2026 Lotto 4,20\s€ Lavori allo stadio CIG B123456789/,
        }),
      ).toHaveAttribute("href", link);
      expect(section.getByRole("link", { name: label })).toHaveAttribute(
        "href",
        "/contratti",
      );
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        "/data/processed/contracts/ultimi.json",
        expect.anything(),
      );
    },
  );
});
