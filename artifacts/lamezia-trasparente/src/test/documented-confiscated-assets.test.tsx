import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  DOCUMENTED_CONFISCATED_ASSETS_DATA_PATH,
  documentedConfiscatedAssetsRegistry,
  parseDocumentedConfiscatedAssetsRegistry,
} from "@/data/documentedConfiscatedAssets";
import { NOMI, immobili, lotti, titoloLotto } from "@/lib/beniImmobili";
import { BeniConfiscati } from "@/pages/BeniConfiscati";

vi.mock("@workspace/api-client-react", async (original) => ({
  ...(await original<typeof import("@workspace/api-client-react")>()),
  useListConfiscatedAssets: () => ({ data: undefined }),
}));

describe("documented confiscated-assets registry", () => {
  it("keeps evidence, map eligibility and ANBSC matching separate", () => {
    expect(documentedConfiscatedAssetsRegistry.records).toHaveLength(2);

    for (const record of documentedConfiscatedAssetsRegistry.records) {
      expect(record.address.verification_status).toBe("documented");
      expect(record.location.publication_status).toBe(
        "withheld_pending_verification",
      );
      expect(record.location.coordinates).toBeNull();
      expect(record.anbsc_match.status).toBe("not_established");
      expect(record.anbsc_match.record_ids).toEqual([]);
      expect(
        record.sources.some((source) => source.source_kind === "institutional"),
      ).toBe(true);
      expect(
        record.sources.some((source) => source.source_kind === "manager"),
      ).toBe(true);
    }
  });

  it("rejects unpublished coordinates and unsupported ANBSC identifiers", () => {
    const withCoordinates = structuredClone(
      documentedConfiscatedAssetsRegistry,
    ) as unknown as {
      records: Array<{
        location: { coordinates: [number, number] | null };
      }>;
    };
    withCoordinates.records[0].location.coordinates = [16.3, 38.97];

    expect(() =>
      parseDocumentedConfiscatedAssetsRegistry(withCoordinates),
    ).toThrow(/coordinates must remain null/);

    const withAnbscId = structuredClone(
      documentedConfiscatedAssetsRegistry,
    ) as unknown as {
      records: Array<{
        anbsc_match: { record_ids: string[] };
      }>;
    };
    withAnbscId.records[0].anbsc_match.record_ids = ["unverified-id"];

    expect(() => parseDocumentedConfiscatedAssetsRegistry(withAnbscId)).toThrow(
      /ANBSC record identifiers require an established/,
    );
  });

  it("shows each reopened asset as a card with its uses, manager and sources", () => {
    render(<BeniConfiscati />);
    expect(screen.getAllByRole("article")).toHaveLength(2);

    const pensieri = screen.getByTestId(
      "documented-asset-pensieri-e-parole-via-dei-bizantini",
    );
    expect(pensieri).toHaveAttribute("id", "pensieri-e-parole-via-dei-bizantini");
    expect(
      within(pensieri).getByRole("heading", { name: "Pensieri e Parole" }),
    ).toBeInTheDocument();
    const usi = within(pensieri).getByRole("list", { name: "A che cosa serve oggi" });
    expect(
      within(usi).getAllByRole("listitem").map((li) => li.textContent),
    ).toEqual(["Autismo", "Contro l’azzardo", "Accoglienza"]);
    expect(within(pensieri).getByText(/Via dei Bizantini 97–101/)).toBeVisible();
    expect(within(pensieri).getByText("Comunità Progetto Sud", { selector: "dd" })).toBeVisible();
    expect(within(pensieri).getByText(/570\.000/)).toBeVisible();

    const lucky = screen.getByTestId(
      "documented-asset-mamas-lucky-friends-center-via-guzzi",
    );
    expect(within(lucky).getByText(/Via Sebastiano Guzzi 70/)).toBeVisible();
    expect(within(lucky).getByText(/599\.900/)).toBeVisible();
    expect(screen.getAllByText(/Nessun codice ANBSC\s+collegato/)).toHaveLength(2);
    expect(
      screen.getAllByRole("link", {
        name: /Lamezia Terme, conclusi due interventi/i,
      }),
    ).toHaveLength(2);
  });

  it("keeps the published path of the pilot registry", () => {
    expect(DOCUMENTED_CONFISCATED_ASSETS_DATA_PATH).toBe(
      "/data/curated/territorio/beni_confiscati_lamezia_pilot.json",
    );
  });
});

describe("immobili confiscati", () => {
  it("mette ogni immobile in una sola scheda", () => {
    const schede = lotti();
    expect(new Set(schede.map((s) => s.id)).size).toBe(schede.length);
    expect(schede.flatMap((s) => s.immobili.map((i) => i.codice)).sort()).toEqual(
      immobili.map((i) => i.codice).sort(),
    );
    for (const { immobili: gruppo, tipi, destinazione } of schede) {
      expect(gruppo.every((i) => i.destinazione === destinazione)).toBe(true);
      expect(tipi.reduce((n, [, v]) => n + v, 0)).toBe(gruppo.length);
      expect(tipi.every(([tipo]) => NOMI[tipo])).toBe(true);
    }
  });

  it("filtra per destinazione e apre il dettaglio della scheda", async () => {
    render(<BeniConfiscati />);
    const filtri = screen.getByRole("group", { name: "Destinazione" });
    const vendita = within(filtri).getByRole("button", { name: /Alla vendita/ });
    fireEvent.click(vendita);
    expect(vendita).toHaveAttribute("aria-pressed", "true");
    const attese = lotti().filter((s) => s.destinazione === "vendita");
    const schede = [...document.querySelectorAll<HTMLButtonElement>(".bc-schede button")];
    expect(schede).toHaveLength(attese.length);
    expect(schede.every((s) => s.textContent!.includes("Alla vendita"))).toBe(true);
    fireEvent.click(schede[0]);
    const finestra = await screen.findByRole("dialog");
    expect(finestra).toHaveTextContent(titoloLotto(attese[0]));
    expect(within(finestra).getAllByRole("row")).toHaveLength(attese[0].immobili.length + 1);
  });
});
