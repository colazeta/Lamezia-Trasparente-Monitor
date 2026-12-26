import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { Opendata } from "../pages/Opendata";

vi.mock("@workspace/api-client-react", () => ({
  useListOpendataDatasets: vi.fn(() => ({
    data: [],
    isLoading: false,
  })),
  useGetOpendataFeedStatus: vi.fn(() => ({
    data: {
      lastUpdatedAt: "2026-09-02T08:00:00Z",
      itemsTotal: 0,
      url: "https://opendata.comune.lamezia-terme.cz.it",
    },
  })),
}));

describe("OpenData generic canonical distributions", () => {
  // Compile the actual lazy panels outside the DOM assertion polling window.
  // Keep the same Suspense boundary, user actions and visibility assertions.
  beforeAll(async () => {
    await Promise.all([
      import("@/components/opendata/MobilityTravelInformation"),
      import("@/components/opendata/DomesticChargingGrantNotice"),
      import("@/components/opendata/AirportTerminalWorks"),
    ]);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, "", "/opendata");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("beni_confiscati_lamezia_pilot.json")) {
          return {
            ok: true,
            json: async () => ({
              records: [
                { status: "riutilizzato" },
                { status: "riutilizzato" },
                { status: "in_verifica" },
              ],
            }),
          } as Response;
        }
        if (url.includes("lamezia-pnrr-projects.json")) {
          return {
            ok: true,
            json: async () => ({
              projects: [
                { mission: "M1 - Digitalizzazione" },
                { mission: "M1 - Digitalizzazione" },
                { mission: "M5 - Inclusione" },
              ],
            }),
          } as Response;
        }
        if (url.includes("istat_sezioni_censimento_lamezia.geojson")) {
          return {
            ok: true,
            json: async () => ({
              features: [
                { properties: { matched_istat_2023_variables: true } },
                { properties: { matched_istat_2023_variables: true } },
                { properties: { matched_istat_2023_variables: false } },
              ],
            }),
          } as Response;
        }
        return { ok: false, json: async () => ({}) } as Response;
      }),
    );
  });

  it("links from the Mobility datasets directly to the travel guidance, not from other themes", async () => {
    window.history.replaceState({}, "", "/opendata/?tema=mobility-connections");
    render(<Opendata />);
    const link = screen.getByRole("link", { name: "Vai agli orari e avvisi di viaggio" });
    expect(link).toHaveAttribute("href", "#opendata-travel-information");
    expect(link).toHaveClass("min-h-11");
    const heading = await screen.findByRole("heading", { name: "Orari e avvisi di viaggio" }, { timeout: 5000 });
    expect(heading).toHaveAttribute("id", "opendata-travel-information");
    fireEvent.click(screen.getByRole("button", { name: "Torna a tutti i temi" }));
    expect(screen.queryByRole("link", { name: "Vai agli orari e avvisi di viaggio" })).not.toBeInTheDocument();
  });

  it("links to the reachable terminal card and clears its fragment when leaving Mobility", async () => {
    window.history.replaceState({}, "", "/opendata/?tema=mobility-connections#opendata-airport-terminal-works");
    render(<Opendata />);
    const link = screen.getByRole("link", { name: "Vai alla scheda del nuovo terminal" });
    expect(link).toHaveAttribute("href", "#opendata-airport-terminal-works");
    expect(link).toHaveClass("min-h-11");
    const heading = await screen.findByRole("heading", { name: "Aeroporto di Lamezia: aerostazione e impianti" }, { timeout: 5000 });
    expect(heading).toHaveAttribute("id", "opendata-airport-terminal-works");
    expect(heading).not.toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Torna a tutti i temi" }));
    expect(window.location.hash).toBe("");
    expect(screen.queryByRole("link", { name: "Vai alla scheda del nuovo terminal" })).not.toBeInTheDocument();
  });

  it("shows one source-linked terminal contract, not a payment, start or opening", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-12T12:00:00Z"));
    window.history.replaceState({}, "", "/opendata/?tema=mobility-connections");
    render(<Opendata />);
    const card = await screen.findByRole("region", { name: "Aeroporto di Lamezia: aerostazione e impianti" }, { timeout: 5000 });
    expect(within(card).getByText("3 dicembre 2026")).toHaveAttribute("datetime", "2026-12-03");
    expect(within(card).getByText("60.878.340,87 €")).toBeVisible();
    expect(card).toHaveTextContent("esclusi IVA ed eventuali oneri di legge");
    expect(card).toHaveTextContent("BA106C088B");
    expect(card).toHaveTextContent(/Non è un importo già pagato.*La consegna dei lavori non è verificata/);
    expect(within(card).getByText("10 dicembre 2026")).toHaveAttribute("datetime", "2026-12-10");
    expect(card).toHaveTextContent(/presidente della Regione ha indicato fine dicembre.*è una previsione, non un avvio verificato/);
    const announcement = within(card).getByRole("link", { name: "Annuncio riportato da ANSA" });
    expect(announcement).toHaveAttribute("href", expect.stringContaining("www.ansa.it/amp/calabria/notizie/2026/12/10/"));
    expect(announcement).toHaveClass("min-h-11");
    expect(card).toHaveTextContent("Accessi e parcheggi sono un appalto separato");
    expect(within(card).getByRole("link", { name: "Esito sul portale SACAL" })).toHaveAttribute(
      "href", expect.stringContaining("&codice=G02116&currentFrame=7"),
    );
    expect(within(card).getByRole("link", { name: "Importo nel contratto (PDF)" })).toHaveAttribute(
      "href", expect.stringMatching(/^https:\/\/sacal\.it\/.+#page=7$/),
    );
  });

  it("opens confiscated assets with a chart, one primary download and secondary formats", async () => {
    render(<Opendata />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /Apri scheda dataset Beni confiscati documentati/i,
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: /Beni confiscati documentati - Lamezia Terme/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Scarica dati" })).toHaveAttribute(
      "href",
      "/data/curated/territorio/beni_confiscati_lamezia_pilot.json",
    );
    expect(
      await screen.findByRole("heading", {
        name: "Beni documentati per stato di riuso",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Altri formati e riuso" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Scarica JSON" })).toHaveAttribute(
      "href",
      "/data/curated/territorio/beni_confiscati_lamezia_pilot.json",
    );
    expect(
      screen.getByRole("link", { name: "Scarica GeoJSON · solo metadati" }),
    ).toHaveAttribute(
      "href",
      "/data/processed/territorio/beni_confiscati_lamezia.geojson",
    );
    expect(screen.getByText("GeoJSON senza posizioni")).toBeVisible();
    expect(screen.queryByText(/Il GeoJSON contiene geometrie/)).toBeNull();
    expect(
      screen.getByText(/deliberatamente incompleto/i),
    ).toBeInTheDocument();
  });

  it("publishes the PNRR registry with a mission chart and simple download", async () => {
    render(<Opendata />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /Apri scheda dataset Progetti PNRR/i,
      }),
    );

    expect(
      screen.getByRole("heading", { name: /Progetti PNRR - Lamezia Terme/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Scarica dati" })).toHaveAttribute(
      "href",
      "/data/curated/pnrr/lamezia-pnrr-projects.json",
    );
    expect(
      await screen.findByRole("heading", { name: "Progetti per missione PNRR" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Apri la fonte primaria/i }),
    ).toHaveAttribute(
      "href",
      "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr",
    );
    expect(
      screen.getByText(/non implica completezza rispetto all'intero universo nazionale/i),
    ).toBeInTheDocument();
  });

  it("shows the census coverage chart and downloads the GeoJSON directly", async () => {
    render(<Opendata />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /Apri scheda dataset Sezioni di censimento ISTAT 2023/i,
      }),
    );

    expect(screen.getByRole("link", { name: "Scarica dati" })).toHaveAttribute(
      "href",
      "/data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
    );
    expect(
      await screen.findByRole("heading", {
        name: "Copertura degli indicatori ISTAT 2023",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Con indicatori 2023")).toBeInTheDocument();
    expect(screen.getByText("Senza indicatori 2023")).toBeInTheDocument();
  });
});
