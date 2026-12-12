import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeContracts } from "@/pages/Home";

afterEach(() => vi.unstubAllGlobals());

describe("home procurement links", () => {
  it("uses only the small index and makes the lot and date explicit", async () => {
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
    ).toHaveAttribute("href", "/contratti/44");
    expect(
      section.getByRole("link", { name: "Tutti i contratti (25)" }),
    ).toHaveAttribute("href", "/contratti");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      "/data/processed/contracts/ultimi.json",
      expect.anything(),
    );
  });
});
