import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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

  it("keeps the two later source checks tied to their specific evidence", () => {
    const [pensieri, lucky] = documentedConfiscatedAssetsRegistry.records;
    const report = pensieri.sources.find(s => s.url === "https://comunitaprogettosud.it/petali-ottobre-2026-fare-comunita-nei-territori-occupati-dalle-mafie/");
    const notice = lucky.sources.find(s => s.url === "https://comune.lamezia-terme.cz.it/it/eventi/735024");
    expect(report).toMatchObject({ source_kind: "manager", published_at: null, consulted_at: "2027-01-01" });
    expect(report?.supports).toContain("edizione ottobre 2026: attività sociali descritte dal gestore");
    expect(notice).toMatchObject({ source_kind: "institutional", published_at: null, consulted_at: "2027-01-01" });
    expect(notice?.supports).toContain("incontro annunciato per il 25 novembre 2026; svolgimento non verificato");
    expect(documentedConfiscatedAssetsRegistry.records.every(r => r.location.coordinates === null && r.anbsc_match.record_ids.length === 0)).toBe(true);
  });

  it("shows source purpose and consultation date in the reopened-site details", () => {
    render(<BeniConfiscati />);
    const pensieri = screen.getByTestId("documented-asset-pensieri-e-parole-via-dei-bizantini");
    const lucky = screen.getByTestId("documented-asset-mamas-lucky-friends-center-via-guzzi");
    fireEvent.click(within(pensieri).getByText("Fonti e atti"));
    fireEvent.click(within(lucky).getByText("Fonti e atti"));
    expect(within(pensieri).getByRole("link", { name: /Petali. Ottobre 2026/ })).toHaveAttribute("href", "https://comunitaprogettosud.it/petali-ottobre-2026-fare-comunita-nei-territori-occupati-dalle-mafie/");
    expect(within(lucky).getByRole("link", { name: /Voci di libertà/ })).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/it/eventi/735024");
    expect(within(pensieri).getByText(/edizione ottobre 2026: attività sociali descritte dal gestore/)).toBeVisible();
    expect(within(lucky).getByText(/svolgimento non verificato/)).toBeVisible();
    expect(within(pensieri).getByText(/Consultata il 1 gennaio 2027/)).toBeVisible();
    expect(within(lucky).getByText(/Consultata il 1 gennaio 2027/)).toBeVisible();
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


it("mostra il bando regionale distinto dai beni già riaperti e lo ritira all’orario ufficiale", () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date("2027-01-18T11:59:59Z"));
    render(<BeniConfiscati />);
    const bando = screen.getByRole("region", { name: /Sostegno regionale al riuso sociale/i });
    expect(bando).toHaveTextContent(/18 gennaio 2027, ore 13:00/);
    expect(bando.querySelector("time")).toHaveAttribute("datetime", "2027-01-18T13:00:00+01:00");
    expect(bando).toHaveTextContent(/1,5 milioni/);
    expect(bando).toHaveTextContent(/150\.000 euro/);
    expect(bando).toHaveTextContent(/stipulato da almeno 5 anni/);
    expect(bando).toHaveTextContent(/non finanzia lavori edilizi/);
    expect(bando).toHaveTextContent(/Non è verificata l’ammissibilità dei gestori lametini/);
    expect(within(bando).getByRole("link", { name: /Bando e modulistica/i })).toHaveAttribute("href", "https://calabriaeuropa.regione.calabria.it/bando/sostegno-agli-enti-del-terzo-settore-per-la-prosecuzione-e-il-consolidamento-della-gestione-di-beni-immobili-confiscati-alla-criminalita-organizzata-destinati-a-finalita-sociali/");
    expect(within(bando).getByRole("link", { name: /Avviso ufficiale/i })).toHaveAttribute("href", "https://calabriaeuropa.regione.calabria.it/wp-content/uploads/2026/12/Avviso-Pubblico.pdf");
    expect(screen.getAllByRole("article")).toHaveLength(2);
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("region", { name: /Sostegno regionale al riuso sociale/i })).toBeNull();
    expect(screen.getAllByRole("article")).toHaveLength(2);
  } finally {
    cleanup();
    vi.useRealTimers();
  }
});
