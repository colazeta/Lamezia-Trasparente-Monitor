import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGetOpendataFeedStatus, useListOpendataDatasets } from "@workspace/api-client-react";
import { ispraWasteSnapshot, ispraWasteTerritorialComparison } from "../data/ispraWasteSnapshot";
import { Opendata } from "../pages/Opendata";
import { LAMEZIA_CLIMATE_DATA, LAMEZIA_CLIMATE_LATEST_YEAR } from "../data/lameziaClimate";
import { LAMEZIA_AIR_TRAFFIC_LATEST_YEAR } from "../data/lameziaAirTraffic";
import { LAMEZIA_FOREIGN_RESIDENTS_LATEST_YEAR } from "../data/lameziaForeignResidents";
import { LAMEZIA_FAMILIES_CHILDREN_SUMMARY } from "../data/lameziaFamiliesChildren";

vi.mock("@workspace/api-client-react", () => ({
  useListOpendataDatasets: vi.fn(() => ({
    data: [],
    isLoading: false,
  })),
  useGetOpendataFeedStatus: vi.fn(() => ({
    data: {
      lastUpdatedAt: "2026-06-22T08:00:00Z",
      itemsTotal: 0,
      url: "https://opendata.comune.lamezia-terme.cz.it",
    },
  })),
}));

// This file tests the Open Data archive integration, not React Query itself.
// The canonical demographic panels have their own runtime data contract, so
// stub them here to keep this surface test independent from network/context.
vi.mock("@/components/demographics/PopulationHistoryPanel", () => ({
  PopulationHistoryPanel: () => (
    <section data-testid="population-history-panel">
      <h2>Lamezia nel tempo</h2>
      <p>Serie della popolazione residente con release versionate.</p>
    </section>
  ),
}));

vi.mock("@/components/demographics/ChangeDriversPanel", () => ({
  ChangeDriversPanel: () => (
    <section data-testid="change-drivers-panel">
      <h2>Perché cambia Lamezia</h2>
      <p>Saldo naturale e componenti migratorie del bilancio demografico.</p>
    </section>
  ),
}));

describe("OpenData climate territory card", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.history.replaceState({}, "", "/opendata");
    vi.mocked(useListOpendataDatasets).mockReturnValue({
      data: [],
      isLoading: false,
    } as ReturnType<typeof useListOpendataDatasets>);
  });

  it("finds a local dataset by topic, source and format without sending the query to the Comune", () => {
    render(<Opendata />);
    const search = screen.getByRole("searchbox", { name: "Cerca tra i dataset del portale" });
    fireEvent.change(search, { target: { value: "MOBILITÀ aeroporto JSON" } });
    expect(screen.getAllByRole("button", { name: /Apri scheda dataset/ })).toHaveLength(1);
    expect(screen.getByText("1 su 12")).toBeVisible();
    fireEvent.keyDown(search, { key: "Enter" });
    expect(screen.getByRole("heading", { name: "Dati disponibili" })).toHaveFocus();
    const airport = /Apri scheda dataset Traffico aeroportuale mensile/;
    fireEvent.click(screen.getByRole("button", { name: airport }));
    expect(window.location.search).toBe("?tema=mobility-connections&dataset=lamezia-air-traffic-monthly");
    fireEvent.click(screen.getByRole("button", { name: "Torna ai dataset" }));
    expect(window.location.search).toBe("");
    expect(screen.getByRole("button", { name: airport })).toHaveFocus();
    const restored = screen.getByRole("searchbox", { name: "Cerca tra i dataset del portale" });
    expect(restored).toHaveValue("MOBILITÀ aeroporto JSON");
    fireEvent.change(restored, { target: { value: "ISTAT CSV" } });
    expect(screen.getByRole("button", { name: /Apri scheda dataset Arrivi e pernottamenti/ })).toBeVisible();
    expect(vi.mocked(useListOpendataDatasets).mock.calls.every(([filters]) =>
      !filters?.search,
    )).toBe(true);
  });

  it("keeps local search distinct from themes and allows clearing either filter", () => {
    render(<Opendata />);
    const search = screen.getByRole("searchbox", { name: "Cerca tra i dataset del portale" });
    fireEvent.change(search, { target: { value: "pernottamenti" } });
    fireEvent.click(screen.getByRole("button", { name: /Clima e territorio/ }));
    expect(screen.getByText(/Nessun dataset trovato/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Cerca in tutti i temi" }));
    expect(screen.getByRole("button", { name: /Apri scheda dataset Arrivi e pernottamenti/ })).toBeVisible();
    expect(search).toHaveValue("pernottamenti");
    fireEvent.click(screen.getByRole("button", { name: "Cancella ricerca" }));
    expect(search).toHaveFocus();
    expect(search).toHaveValue("");
    expect(screen.getAllByRole("button", { name: /Apri scheda dataset/ })).toHaveLength(11);
  });

  it("opens a dataset from its update card and returns to the same status control and theme", () => {
    window.history.replaceState({}, "", "/opendata?tema=climate-territory");
    render(<Opendata />);

    const disclosure = document.getElementById("opendata-series-status")!;
    expect(disclosure).not.toHaveAttribute("open");
    fireEvent.click(within(disclosure).getByText("Aggiornamento e fonti"));
    const control = within(disclosure).getByRole("button", { name: /Apri dataset:.*traffico aeroportuale/i });
    fireEvent.click(control);

    const detail = document.getElementById("opendata-dataset-navigation")!;
    expect(detail).toHaveFocus();
    expect(window.location.search).toContain("dataset=lamezia-air-traffic-monthly");
    fireEvent.click(within(detail).getByRole("button", { name: "Torna ai dataset" }));

    const restored = document.getElementById("opendata-series-status")!;
    expect(restored).toHaveAttribute("open");
    expect(within(restored).getByRole("button", { name: /Apri dataset:.*traffico aeroportuale/i })).toHaveFocus();
    expect(window.location.search).toBe("?tema=climate-territory");
  });

  it("copies only the canonical theme and selected dataset and keeps download separate", async () => {
    const sourcePath = "/opendata?ref=campaign&tema=tourism-stays&dataset=lamezia-tourist-stays-2025#table";
    window.history.replaceState({}, "", sourcePath);
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<Opendata />);

    fireEvent.click(screen.getByRole("button", { name: "Copia link" }));

    expect(await screen.findByText("Link copiato.")).toHaveAttribute("role", "status");
    expect(writeText).toHaveBeenCalledOnce();
    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/opendata/?tema=tourism-stays&dataset=lamezia-tourist-stays-2025`,
    );
    expect(window.location.href).toBe(`${window.location.origin}${sourcePath}`);
    expect(screen.getByRole("link", { name: "Scarica CSV" })).toHaveAttribute("download");
  });

  it("offers a selectable dataset URL with the configured base if clipboard access is blocked", async () => {
    vi.stubEnv("BASE_URL", "/Lamezia-Trasparente-Monitor/");
    window.history.replaceState({}, "", "/Lamezia-Trasparente-Monitor/opendata?dataset=lamezia-air-traffic-monthly");
    const writeText = vi.fn().mockRejectedValue(new Error("Clipboard unavailable"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<Opendata />);

    fireEvent.click(screen.getByRole("button", { name: "Copia link" }));

    const link = await screen.findByRole("textbox", { name: "Link alla scheda Open Data" });
    expect(link).toHaveAttribute("readonly");
    expect(link).toHaveValue(
      `${window.location.origin}/Lamezia-Trasparente-Monitor/opendata/?tema=mobility-connections&dataset=lamezia-air-traffic-monthly`,
    );
    expect(screen.queryByText("Link copiato.")).not.toBeInTheDocument();
  });

  it("opens a global-search dataset on the same page and responds to browser history", async () => {
    render(<Opendata />);
    expect(screen.queryByRole("button", { name: "Torna ai dataset" })).not.toBeInTheDocument();

    act(() => {
      window.history.pushState({}, "", "/opendata?tema=mobility-connections&dataset=lamezia-air-traffic-monthly");
    });

    expect(screen.getByRole("region", { name: /Scheda dataset: Traffico aeroportuale/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Torna ai dataset" })).toBeInTheDocument();

    window.history.back();
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Torna ai dataset" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Tutti i dataset: 12 dataset/i })).toHaveAttribute("aria-pressed", "true");
    });
  });

  it("opens a shared demographic deep-link and preserves its theme on return", async () => {
    window.history.replaceState(
      {},
      "",
      "/opendata?tema=population-society&dataset=lamezia-demographic-trend",
    );

    render(<Opendata />);

    await screen.findByRole(
      "heading",
      { name: "Lamezia nel tempo" },
      { timeout: 5_000 },
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Osservatorio demografico" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Perché cambia Lamezia" }),
    ).toBeInTheDocument();
    expect(window.location.search).toContain(
      "dataset=lamezia-demographic-trend",
    );
    expect(screen.getByText(/Bilancio mensile: settembre 2026 \(provvisorio\)/)).toBeVisible();
    const scope = screen.getByText(/File: Residenti al 1° gennaio.*2019–2026/);
    expect(scope).toBeVisible();
    expect(screen.getByRole("link", { name: "Scarica JSON", exact: true })).toHaveAttribute("aria-describedby", scope.id);

    fireEvent.click(screen.getByRole("button", { name: /Torna ai dataset/i }));

    expect(
      screen.getByRole("heading", { name: "Dati disponibili" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Popolazione e societa/i }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(window.location.search).toBe("?tema=population-society");
  });

  it("finds the demographic sheet by the newly verified monthly period", () => {
    render(<Opendata />);
    const search = screen.getByRole("searchbox", { name: /Cerca/i });
    fireEvent.change(search, { target: { value: "bilancio mensile settembre 2026" } });
    expect(screen.getByRole("button", { name: /Apri scheda dataset Osservatorio demografico/i })).toHaveTextContent("Bilancio mensile: settembre 2026 (provvisorio)");
    expect(screen.getAllByRole("button", { name: /^Apri scheda dataset /i })).toHaveLength(1);
    expect(screen.getByRole("button", { name: /Apri scheda dataset Osservatorio demografico/i })).toHaveTextContent(/67\.020\s+residenti al 1° gennaio 2026/);
  });

  it("renders a simple thematic dataset archive before opening the climate detail", async () => {
    render(<Opendata />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Open Data" }),
    ).toBeInTheDocument();
    const libraryHeading = screen.getByRole("heading", {
      name: "Esplora i dati",
    });
    expect(libraryHeading).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Clima e territorio/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Mobilita e collegamenti/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Popolazione e societa/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Tutti i dataset/i }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByText("Clima").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Mobilita").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Popolazione").length).toBeGreaterThan(0);

    const archiveHeading = screen.getByRole("heading", {
      name: "Dati disponibili",
    });
    expect(archiveHeading).toBeInTheDocument();
    expect(
      screen.getAllByText(/Anomalie climatiche.*Lamezia Terme/).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", {
        name: /Apri scheda dataset Anomalie climatiche/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /Apri scheda dataset Traffico aeroportuale mensile/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /Apri scheda dataset Osservatorio demografico/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /Apri scheda dataset Stranieri per sesso ed eta/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /Apri scheda dataset Famiglie per numero di figli/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("img", {
        name: /Grafico delle anomalie climatiche giornaliere/i,
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText("Anno del dataset climatico"),
    ).not.toBeInTheDocument();

    expect(
      Boolean(
        libraryHeading.compareDocumentPosition(archiveHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);

    const catalogStatsHeading = screen.getByRole("heading", {
      name: "Una vista unica sui dataset pubblicati",
    });
    expect(
      Boolean(
        archiveHeading.compareDocumentPosition(catalogStatsHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /Turismo: 1 dataset/i }));
    const tourism = screen.getByRole("button", {
      name: /Apri scheda dataset Arrivi e pernottamenti/i,
    });
    expect(tourism).toHaveTextContent("Periodo: Gennaio–dicembre 2025");
    expect(tourism).not.toHaveTextContent("Ultimo dato:");
    expect(tourism).toHaveAccessibleDescription(/Periodo: Gennaio–dicembre 2025/);
    fireEvent.click(screen.getByRole("button", { name: /Tutti i dataset/i }));

    fireEvent.click(
      screen.getByRole("button", {
        name: /Apri scheda dataset Anomalie climatiche/i,
      }),
    );

    await screen.findByLabelText(
      "Anno del dataset climatico",
      {},
      { timeout: 5_000 },
    );

    expect(
      screen.getByRole("button", { name: /Torna ai dataset/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Dati disponibili" }),
    ).not.toBeInTheDocument();

    expect(screen.getByRole("heading", { level: 1, name: "Anomalie climatiche" })).toBeInTheDocument();
    expect(screen.getByLabelText("Anno del dataset climatico")).toHaveValue(
      String(LAMEZIA_CLIMATE_LATEST_YEAR),
    );

    const section = within(screen.getByRole("region", { name: /Scheda dataset: Anomalie climatiche/ }));

    expect(
      section.getByRole("link", { name: "Open-Meteo, archivio ERA5 e Forecast" }),
    ).toBeInTheDocument();
    const meta = LAMEZIA_CLIMATE_DATA.metadata;
    const latestForecastNote = section.queryByText(/ultimo giorno disponibile proviene da Open-Meteo Forecast/i);
    if (meta.source_recent_url && typeof meta.source_recent_fetch_start_date === "string" &&
        meta.source_recent_fetch_start_date <= meta.latest_complete_date) {
      expect(latestForecastNote).toBeInTheDocument();
    } else {
      expect(latestForecastNote).not.toBeInTheDocument();
    }

    expect(
      section.getByRole("img", {
        name: /Grafico delle anomalie climatiche giornaliere/i,
      }),
    ).toBeInTheDocument();
    expect(section.getByText("Scarto dalla normale")).toBeInTheDocument();
    expect(section.getAllByText("Normale 1991–2020").length).toBeGreaterThan(0);

    const quick = section.getByRole("region", { name: "Ultimo giorno completo" });
    const details = section.getByText("Copertura e metodo");
    expect(details.closest("details")).not.toHaveAttribute("open");
    expect(quick.querySelector("time")).toHaveAttribute("datetime", meta.latest_complete_date);
    expect(within(quick).getByText("Temperatura media")).toBeVisible();
    expect(within(quick).getByText("Pioggia")).toBeVisible();
    expect(within(quick).getByText("Rispetto alla normale")).toBeVisible();
    const latest = LAMEZIA_CLIMATE_DATA.daily.at(-1)!;
    const number = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 });
    expect(within(quick).getByText(`${number.format(latest.tMean!)} °C`, { selector: "dd" })).toBeVisible();
    expect(within(quick).getByText(`${number.format(latest.precipitation!)} mm`, { selector: "dd" })).toBeVisible();
    const chart = section.getByRole("img", { name: /Grafico delle anomalie climatiche giornaliere/i });
    expect(quick.compareDocumentPosition(chart) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    const year = screen.getByLabelText("Anno del dataset climatico");
    const previousYear = LAMEZIA_CLIMATE_LATEST_YEAR - 1;
    fireEvent.change(year, { target: { value: "2026" } });
    const october = section.getByRole("region", { name: "Pioggia · ottobre 2026" });
    expect(within(october).getByText("Lamezia su griglia +20%")).toBeVisible();
    expect(october).toHaveTextContent("101,5 mm contro 84,8 mm");
    expect(within(october).getByText("Calabria −8%")).toBeVisible();
    expect(october).toHaveTextContent("La griglia non è una misura di stazione.");
    expect(within(october).getByRole("link", { name: "Scarica la serie su griglia" })).toHaveAttribute(
      "href", expect.stringContaining("lameziaClimateDaily"),
    );
    expect(within(october).getByRole("link", { name: "Rapporto ARPACAL" })).toHaveAttribute(
      "href", expect.stringMatching(/^https:\/\/www\.arpacal\.it\/.+autunno-2026_def\.pdf#page=3$/),
    );
    fireEvent.change(year, { target: { value: "2024" } });
    expect(section.queryByRole("region", { name: "Pioggia · ottobre 2026" })).not.toBeInTheDocument();
    fireEvent.change(year, { target: { value: String(previousYear) } });
    const historical = section.getByRole("region", { name: "Ultimo dato dell’anno selezionato" });
    const historicalLast = LAMEZIA_CLIMATE_DATA.daily.filter(record => record.year === previousYear).at(-1)!;
    expect(historical.querySelector("time")).toHaveAttribute("datetime", historicalLast.date);
    expect(section.queryByText(/ultimo giorno disponibile proviene da Open-Meteo Forecast/i)).not.toBeInTheDocument();
    fireEvent.change(year, { target: { value: String(LAMEZIA_CLIMATE_LATEST_YEAR) } });

    fireEvent.click(details);

    expect(section.getByText("Notti tropicali")).toBeInTheDocument();
    expect(section.getByText("Di fila sopra la normale")).toBeInTheDocument();
    expect(section.getByText("Quanti giorni fuori dalla normale")).toBeInTheDocument();
    expect(
      section.getByRole("link", { name: /Scarica JSON/i }),
    ).toHaveAttribute("href", expect.stringContaining("lameziaClimateDaily"));
    expect(
      section.getByRole("link", { name: /Scarica JSON/i }),
    ).toHaveAttribute("download");
    expect(
      section.getByText(/Aggiornamento giornaliero pianificato/i),
    ).toBeInTheDocument();
    expect(section.getByText(/non sostituiscono misurazioni certificate di stazione/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Torna ai dataset/i }));
    expect(
      screen.getByRole("heading", { name: "Dati disponibili" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Clima e territorio/i }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("keeps the static climate dataset visible when the remote catalog payload is unavailable", async () => {
    vi.mocked(useListOpendataDatasets).mockReturnValue({
      data: { error: "catalog unavailable in static preview" },
      isLoading: false,
    } as unknown as ReturnType<typeof useListOpendataDatasets>);

    render(<Opendata />);

    expect(
      screen.getAllByText(/Anomalie climatiche.*Lamezia Terme/).length,
    ).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole("button", {
        name: /Apri scheda dataset Anomalie climatiche/i,
      }),
    );
    await screen.findByLabelText("Anno del dataset climatico");

    expect(screen.getByRole("link", { name: /Scarica JSON/i })).toHaveAttribute(
      "download",
    );
  });

  it("opens the monthly air traffic dataset detail from the OpenData archive", async () => {
    render(<Opendata />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /Apri scheda dataset Traffico aeroportuale mensile/i,
      }),
    );

    await screen.findByLabelText("Anno del dataset sul traffico aeroportuale");

    expect(
      screen.getByRole("heading", { level: 1, name: "Traffico aeroportuale mensile" }),
    ).toBeInTheDocument();
    expect(window.location.search).toContain("dataset=lamezia-air-traffic-monthly");
    expect(screen.getByRole("link", { name: "Scarica JSON" })).toHaveAttribute("download");
    expect(
      screen.getByLabelText("Anno del dataset sul traffico aeroportuale"),
    ).toHaveValue(String(LAMEZIA_AIR_TRAFFIC_LATEST_YEAR));
    expect(
      screen.getByRole("group", { name: `Passeggeri per mese, ${LAMEZIA_AIR_TRAFFIC_LATEST_YEAR}` }),
    ).toBeInTheDocument();
    expect(screen.getByText("Verso o dall’estero")).toBeInTheDocument();
    expect(screen.getByText("Mese più affollato")).toBeInTheDocument();
    expect(
      screen.getByText(/La fonte misura traffico aeroportuale mensile/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Scarica JSON/i })).toHaveAttribute(
      "download",
    );
  });

  it("opens the airport detail from the shared legacy hash and clears it on return", async () => {
    window.history.replaceState({}, "", "/opendata/#trasporto-aereo-lamezia");
    render(<Opendata />);

    expect(await screen.findByRole("heading", {
      name: "Traffico aeroportuale mensile",
    })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Scarica JSON" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Torna ai dataset/i }));
    expect(screen.getByRole("heading", { name: "Dati sulla mobilità" })).toBeInTheDocument();
    expect(window.location.hash).toBe("");
    expect(window.location.search).toBe("?tema=mobility-connections");
  });

  it("puts the selected Tourism dataset first and moves focus between the theme and results", () => {
    render(<Opendata />);
    const themes = screen.getByRole("group", { name: "Filtri per tema Open Data" });
    fireEvent.click(within(themes).getByRole("button", { name: /Turismo/i }));
    const dataset = screen.getByRole("button", { name: /Apri scheda dataset.*pernottamenti/i });
    const archive = screen.getByRole("heading", { name: "Dati disponibili" });
    expect(archive).toHaveFocus();
    expect(dataset.compareDocumentPosition(screen.getByRole("group", {
      name: "Filtri per tema Open Data",
    })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(window.location.search).toBe("?tema=tourism-stays");

    fireEvent.click(screen.getByRole("button", { name: "Torna a tutti i temi" }));
    expect(window.location.search).toBe("");
    expect(screen.getByRole("heading", { name: "Esplora i dati" })).toHaveFocus();
  });

  it("opens a shared theme directly without moving keyboard focus", () => {
    window.history.replaceState({}, "", "/opendata/?tema=tourism-stays");
    render(<Opendata />);
    expect(screen.getByRole("button", { name: /Apri scheda dataset.*pernottamenti/i })).toBeVisible();
    expect(document.body).toHaveFocus();
  });

  it("shows official local bus timetables and rail notices only in the mobility topic", async () => {
    // All three real panels share a Suspense boundary. Keep cold module
    // transformation under CI load outside the DOM assertion’s polling window.
    await Promise.all([
      import("@/components/opendata/MobilityTravelInformation"),
      import("@/components/opendata/DomesticChargingGrantNotice"),
      import("@/components/opendata/AirportTerminalWorks"),
    ]);
    window.history.replaceState({}, "", "/opendata/?tema=mobility-connections");
    const { unmount } = render(<Opendata />);

    const reference = await screen.findByRole("region", { name: "Orari e avvisi di viaggio" });
    const airportData = screen.getByRole("button", {
      name: /Apri scheda dataset Traffico aeroportuale mensile/i,
    });
    expect(
      Boolean(airportData.compareDocumentPosition(reference) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBe(true);
    expect(
      Boolean(airportData.compareDocumentPosition(
        screen.getByRole("group", { name: "Filtri per tema Open Data" }),
      ) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBe(true);
    expect(within(reference).getByText(/non bastano per calcolare le coincidenze/))
      .toBeInTheDocument();
    const source = within(reference).getByRole("link", { name: "Consulta gli orari del gestore" });
    expect(source).toHaveAttribute(
      "href", "https://www.lameziamultiservizi.it/trasporti/orari-e-linee/",
    );
    const shuttle = within(reference).getByRole("link", { name: "Orari navetta 90 (PDF)" });
    expect(shuttle).toHaveAttribute(
      "href", "https://www.lameziamultiservizi.it/wp-content/uploads/LINEA90.pdf",
    );
    expect(shuttle).not.toHaveAttribute("download");
    expect(shuttle).toHaveClass("min-h-11");
    expect(source).not.toHaveAttribute("download");
    expect(within(reference).getByRole("heading", { name: "Treni e bus sostitutivi" }))
      .toBeInTheDocument();
    const railNotices = within(reference).getByRole("link", {
      name: "Avvisi Trenitalia per la Calabria",
    });
    expect(railNotices).toHaveAttribute(
      "href", "https://www.trenitalia.com/it/informazioni/lavori-programmati.html?region-lp=calabria",
    );
    expect(railNotices).not.toHaveAttribute("download");
    expect(screen.getAllByRole("button", { name: /Apri scheda dataset/i })).toHaveLength(1);
    unmount();

    window.history.replaceState({}, "", "/opendata/");
    render(<Opendata />);
    expect(screen.queryByRole("region", { name: "Orari e avvisi di viaggio" }))
      .not.toBeInTheDocument();
  });

  it("keeps the airport tourism-desk project separate from confirmed travel information", async () => {
    window.history.replaceState({}, "", "/opendata/?tema=mobility-connections");
    const { unmount } = render(<Opendata />);
    const project = screen.getByRole("region", { name: "Punto informazioni turistiche negli arrivi" });
    expect(within(project).getByText(/non conferma l’apertura o gli orari/)).toBeVisible();
    expect(within(project).getByText(/Non è l’ufficio informazioni passeggeri di SACAL/)).toBeVisible();
    expect(await screen.findByRole("region", { name: "Orari e avvisi di viaggio" })).not.toContainElement(project);
    expect(within(project).getByRole("link", { name: "Leggi il decreto regionale n. 21199" })).toHaveAttribute(
      "href", "https://www.regione.calabria.it/wp-content/uploads/2026/12/20261204-21199-Sacal-Decreto-rettifica.pdf#page=4",
    );
    unmount();
    window.history.replaceState({}, "", "/opendata/");
    render(<Opendata />);
    expect(screen.queryByRole("region", { name: "Punto informazioni turistiche negli arrivi" })).not.toBeInTheDocument();
  });

  it("links to railway estimates under mobility without advertising a download", () => {
    window.history.replaceState({}, "", "/opendata/?tema=mobility-connections");
    render(<Opendata />);

    const reference = screen.getByRole("region", {
      name: "Frequentazione delle stazioni ferroviarie",
    });
    expect(within(reference).getByText(/non conteggi puntuali/)).toBeInTheDocument();
    const source = within(reference).getByRole("link", { name: "Consulta fonte e mappa RFI" });
    expect(source).toHaveAttribute(
      "href",
      "https://www.rfi.it/it/stazioni/pagine-stazioni/le-nostre-stazioni-classificazione-numeri-e-performance-che-le-identificano/i-dati-di-frequentazione-delle-stazioni.html",
    );
    expect(source).not.toHaveAttribute("download");
    expect(within(reference).getAllByRole("link")).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: /Apri scheda dataset/i })).toHaveLength(1);
  });

  it("shows three historical station movements separately from the 2025 RFI link and the dataset catalog", async () => {
    window.history.replaceState({}, "", "/opendata/?tema=mobility-connections");
    const { unmount } = render(<Opendata />);
    const sample = await screen.findByRole("region", { name: "Salite e discese dai treni regionali" });
    const pane = within(sample);
    expect(pane.getByText(/cinque giorni feriali/)).toHaveTextContent(/novembre 2023.*soli treni regionali/);
    expect(pane.getByText(/non persone distinte/)).toHaveTextContent(/non misura il traffico attuale/);
    expect(pane.getByText("Lamezia Terme Centrale").nextElementSibling).toHaveTextContent(/^2\.053$/);
    expect(pane.getByText("Lamezia Terme Nicastro").nextElementSibling).toHaveTextContent(/^445$/);
    expect(pane.getByText("Lamezia Terme Sambiase").nextElementSibling).toHaveTextContent(/^80,4$/);
    const source = pane.getByRole("link", { name: "Regione Calabria: leggi la tabella 11" });
    expect(source).toHaveAttribute("href", "https://www.regione.calabria.it/wp-content/uploads/2025/10/Relazione-annuale-del-Trasporto-Pubblico-Locale-anno-2023.pdf#page=70");
    expect(source).not.toHaveAttribute("download");
    expect(pane.queryByRole("link", { name: /mappa RFI/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Apri scheda dataset/i })).toHaveLength(1);
    unmount();
    window.history.replaceState({}, "", "/opendata/");
    render(<Opendata />);
    expect(screen.queryByRole("region", { name: "Salite e discese dai treni regionali" })).not.toBeInTheDocument();
  });

  it("separates nursery capacity, funded 2026 targets and the IFEL 2027 framework", async () => {
    window.history.replaceState({}, "", "/opendata/?tema=population-society");
    render(<Opendata />);
    const section = await screen.findByRole("region", { name: "Asili nido: posti, fondi e obiettivi" });
    const panel = within(section);
    expect(panel.getByText(/77 posti complessivi/)).toHaveTextContent("Non sono posti liberi");
    expect(panel.getByText(/162 utenti aggiuntivi/)).toHaveTextContent("1.242.225,44");
    expect(panel.getByText(/361 utenti aggiuntivi/)).toHaveTextContent("2.768.169,04");
    expect(panel.getByText(/non sono iscrizioni effettive/)).toHaveTextContent("non attesta");
    const links = panel.getAllByRole("link");
    expect(links).toHaveLength(3);
    expect(links.every((link) => !link.hasAttribute("download"))).toBe(true);
    expect(links[2]).toHaveAttribute("href", "https://obiettiviincomune.fondazioneifel.it/obs/AsiliNido");
    expect(panel.queryByRole("button", { name: /Apri scheda dataset/ })).not.toBeInTheDocument();
  });

  it("separates Maggiore Perri’s two technical incentive advances from reopening", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-12T12:00:00Z"));
    window.history.replaceState({}, "", "/opendata/?tema=population-society");
    const { unmount } = render(<Opendata />);
    const school = screen.getByRole("region", { name: /Maggiore Perri/i });
    expect(school).toHaveTextContent(/non attestano una data di riapertura/i);
    const details = school.querySelector("details")!;
    expect(details.open).toBe(false);
    fireEvent.click(within(school).getByText("Importi e atti del Comune"));
    expect(details.open).toBe(true);
    for (const [cup, amount, act, href] of [
      ["C89H17000060002", "2.277,13 €", 2033, "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292582?p_p_state=pop_up"],
      ["C85E25000000004", "4.402,07 €", 2032, "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292580?p_p_state=pop_up"],
    ] as const) {
      const link = within(school).getByRole("link", { name: `Determina n. ${act}` });
      expect(link).toHaveAttribute("href", href);
      expect(link.closest("dl > div")).toHaveTextContent(cup);
      expect(link.closest("dl > div")).toHaveTextContent(amount);
    }
    unmount();
    window.history.replaceState({}, "", "/opendata/?tema=tourism-stays");
    render(<Opendata />);
    expect(screen.queryByRole("region", { name: /Maggiore Perri/i })).not.toBeInTheDocument();
  });

  it("does not display nursery references in the mobility theme", () => {
    window.history.replaceState({}, "", "/opendata/?tema=mobility-connections");
    render(<Opendata />);
    expect(screen.queryByRole("region", { name: "Asili nido: posti, fondi e obiettivi" }))
      .not.toBeInTheDocument();
  });

  it("reveals the waste section after a direct fragment navigation", async () => {
    const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
    const scroll = vi.fn(function (this: Element) { return this.id; });
    Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: scroll });
    try {
      window.history.replaceState({}, "", "/opendata/?tema=climate-territory#opendata-waste-calendars");
      render(<Opendata />);
      await screen.findByRole("region", { name: "Rifiuti e raccolta differenziata" });
      await waitFor(() => expect(scroll.mock.contexts.some((node) => (node as Element).id === "opendata-waste-calendars")).toBe(true));
      scroll.mockClear();
      act(() => window.history.pushState({}, "", "/opendata/?tema=climate-territory"));
      act(() => window.history.pushState({}, "", "/opendata/?tema=climate-territory#opendata-waste-calendars"));
      await waitFor(() => expect(scroll.mock.contexts.some((node) => (node as Element).id === "opendata-waste-calendars")).toBe(true));
      scroll.mockClear();
      // A native fragment click already scrolls. A second queued scroll can
      // pull the viewport away from the next mobile tap.
      await act(async () => {
        window.dispatchEvent(new HashChangeEvent("hashchange"));
        await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
      });
      expect(scroll).not.toHaveBeenCalled();
    } finally {
      if (descriptor) Object.defineProperty(Element.prototype, "scrollIntoView", descriptor);
      else Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    }
  });

  it("reveals research packages from a filtered archive and again on the same page", async () => {
    const descriptor=Object.getOwnPropertyDescriptor(HTMLElement.prototype,"scrollIntoView");
    const scroll=vi.fn(function(this:HTMLElement){return this.id;});
    Object.defineProperty(HTMLElement.prototype,"scrollIntoView",{configurable:true,value:scroll});
    try {
      render(<Opendata/>);
      await screen.findByRole("region",{name:"Dati per la ricerca"});
      const formats=screen.getByRole("group",{name:"Formato di download"});
      fireEvent.click(within(formats).getByRole("button",{name:"CSV"}));
      expect(screen.queryByRole("region",{name:"Dati per la ricerca"})).toBeNull();
      act(()=>window.history.pushState({},"","/opendata#ricerca"));
      await screen.findByRole("region",{name:"Dati per la ricerca"});
      expect(within(formats).getByRole("button",{name:"Tutti i formati"})).toHaveAttribute("aria-pressed","true");
      await waitFor(()=>expect(scroll.mock.contexts.some((node)=>(node as HTMLElement).id==="ricerca")).toBe(true));
      scroll.mockClear();
      act(()=>window.history.pushState({},"","/opendata"));
      act(()=>window.history.pushState({},"","/opendata#ricerca"));
      await waitFor(()=>expect(scroll.mock.contexts.some((node)=>(node as HTMLElement).id==="ricerca")).toBe(true));
    } finally {
      if(descriptor) Object.defineProperty(HTMLElement.prototype,"scrollIntoView",descriptor);
      else Reflect.deleteProperty(HTMLElement.prototype,"scrollIntoView");
    }
  });

  it("reveals exact waste statistics fragments on initial and same-page navigation", async () => {
    const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
    const scroll = vi.fn(function (this: Element) { return this.id; });
    Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: scroll });
    try {
      window.history.replaceState({}, "", "/opendata/?tema=climate-territory#waste-collection-data");
      render(<Opendata />);
      await screen.findByRole("heading", { name: "Dati sulla raccolta" });
      await waitFor(() => expect(scroll.mock.contexts.some((node) => (node as Element).id === "waste-collection-data")).toBe(true));
      scroll.mockClear();
      act(() => window.history.pushState({}, "", "/opendata/?tema=climate-territory#waste-territorial-comparison"));
      await screen.findByRole("heading", { name: /Confronto 2024/ });
      await waitFor(() => expect(scroll.mock.contexts.some((node) => (node as Element).id === "waste-territorial-comparison")).toBe(true));
      scroll.mockClear();
      act(() => window.history.pushState({}, "", "/opendata/?tema=climate-territory#waste-recycling-centre"));
      const centre = await screen.findByRole("region", {name:"Isola ecologica di Rotoli"});
      await waitFor(() => expect(scroll.mock.contexts.some((node) => (node as Element).id === "waste-recycling-centre")).toBe(true));
      const table = within(centre).getByRole("table", {name:"Orari ordinari indicati dal gestore"});
      expect(within(table).getByRole("row",{name:/Mar–ven.*12:00–17:00.*13:00–18:00/})).toBeVisible();
      expect(within(table).getByRole("row",{name:/Lunedì.*Chiuso.*Chiuso/})).toBeVisible();
      expect(within(centre).getByText(/Non attestano l’apertura effettiva/)).toBeVisible();
      expect(within(centre).getByText(/l’accesso diretto non è riuscito/)).toBeVisible();
      expect(within(centre).getByRole("link",{name:/Orari e materiali/})).toHaveAttribute("href","https://www.lameziamultiservizi.it/ambiente/isola-ecologica/");
      expect(within(centre).getByRole("link",{name:"Scheda del Comune"})).toHaveAttribute("href","https://comune.lamezia-terme.cz.it/it/news/1645668");
      const themes = screen.getByRole("group", { name: "Filtri per tema Open Data" });
      fireEvent.click(within(themes).getByRole("button", { name: /Turismo/i }));
      expect(window.location.search).toBe("?tema=tourism-stays");
      expect(window.location.hash).toBe("");
      expect(screen.queryByRole("heading", { name: "Dati sulla raccolta" })).not.toBeInTheDocument();
    } finally {
      if (descriptor) Object.defineProperty(Element.prototype, "scrollIntoView", descriptor);
      else Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    }
  });

  it("keeps the municipal waste series and operator report separate in climate and territory", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-12T12:00:00Z"));
    window.history.replaceState({}, "", "/opendata/?tema=climate-territory");
    const { unmount } = render(<Opendata />);
    const section = await screen.findByRole("region", { name: "Rifiuti e raccolta differenziata" });
    const shortcut = screen.getByRole("link", { name: "Vai ai calendari rifiuti" });
    const destination = section.parentElement!;
    expect(shortcut).toHaveAttribute("href", `#${destination.id}`);
    expect(destination).toHaveAttribute("tabindex", "-1");
    expect(shortcut.compareDocumentPosition(screen.getByRole("heading", { name: "Esplora i dati" })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const calendar = within(section).getByText("Apri il calendario per zona", { selector: "summary" });
    const exception = within(section).getByRole("link", { name: "Vie e orari nell’ordinanza (PDF)" });
    expect(exception).toHaveAttribute(
      "href", "https://www.lameziamultiservizi.it/wp-content/uploads/Ordinanza_Sindacale_n_35_2026.pdf#page=2",
    );
    expect(exception).toHaveClass("min-h-11");
    expect(exception.compareDocumentPosition(calendar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(section).getByText(/Solo per gli esercizi aperti la sera nelle vie indicate/)).toBeInTheDocument();
    const details = calendar.closest("details")!;
    expect(details).not.toHaveAttribute("open");
    expect(calendar).toHaveClass("min-h-11");
    fireEvent.click(calendar);
    expect(details).toHaveAttribute("open");
    const zoneLinks = within(details).getAllByRole("link");
    expect(zoneLinks.map(link => new URL(link.getAttribute("href")!).hash)).toEqual([
      "#viola", "#bianca", "#grigia", "#arancione", "#blu", "#rossa", "#gialla", "#verde",
    ]);
    expect(zoneLinks.every(link => link.classList.contains("min-h-11"))).toBe(true);
    expect(within(section).getByRole("link", { name: /Non conosci la zona/ })).toHaveAttribute(
      "href", "https://www.lameziamultiservizi.it/ambiente/raccolta-differenziata/#zone-lamezia",
    );
    expect(within(section).getByRole("link", { name: "avvisi del gestore" })).toHaveAttribute(
      "href", "https://www.lameziamultiservizi.it/news/",
    );
    const ispra = within(section).getByRole("link", { name: "Serie comunale nel Catasto ISPRA" });
    expect(calendar.compareDocumentPosition(ispra) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const report = within(section).getByRole("link", { name: "Relazione Multiservizi 2025 (PDF)" });
    const ispraUrl = new URL(ispra.getAttribute("href")!);
    expect(ispraUrl.hostname).toBe("www.catasto-rifiuti.isprambiente.it");
    expect(ispraUrl.searchParams.get("regid")).toBe("18079160");
    const { current, previous, retrievedOn, sourceUpdatedOn, csvUrl, csvSha256 } = ispraWasteSnapshot;
    const percent = new Intl.NumberFormat("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const tonnes = new Intl.NumberFormat("it-IT", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    expect(current.year).toBe(previous.year + 1);
    for (const row of [current, previous]) {
      expect(row.separatedTonnes / row.urbanTonnes * 100).toBeCloseTo(row.percent, 2);
    }
    expect(new URL(csvUrl).searchParams.get("regid")).toBe(ispraWasteSnapshot.catastoCode);
    expect(csvSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(retrievedOn >= sourceUpdatedOn).toBe(true);
    expect(ispra).toHaveAttribute("href", ispraWasteSnapshot.sourceUrl);
    expect(within(section).getByText(`${percent.format(current.percent)}% di raccolta differenziata nel ${current.year}`)).toBeVisible();
    expect(within(section).getByText((value) => value.includes(`contro il ${percent.format(previous.percent)}% nel ${previous.year}`))).toBeVisible();
    expect(within(section).getByText((value) => value.includes(`${tonnes.format(current.separatedTonnes)} t differenziate su ${tonnes.format(current.urbanTonnes)} t`))).toBeVisible();
    expect(within(section).getByText(/Verificato il/).querySelector("time")).toHaveAttribute("datetime", retrievedOn);
    expect(report).toHaveAttribute(
      "href", "https://www.lameziamultiservizi.it/wp-content/uploads/Relazione-sulla-gestione-2025-.pdf#page=12",
    );
    expect(ispra).not.toHaveAttribute("download");
    expect(report).not.toHaveAttribute("download");
    expect(within(section).queryByRole("button", { name: /Apri scheda dataset/i })).not.toBeInTheDocument();
    expect(within(section).getByText(/Non usare il dato del gestore per prolungare la serie ISPRA/))
      .toBeInTheDocument();
    const tariff = within(section).getByRole("heading", {
      name: "TARI 2027: tariffe definitive non confermate",
    }).parentElement!;
    expect(within(tariff).getByText(/la Giunta ha proposto al Consiglio/)).toBeVisible();
    expect(within(tariff).getByText(/avviso di pagamento del Comune/)).toBeVisible();
    expect(within(tariff).getByRole("link", { name: /Proposta di Giunta n. 287/ }))
      .toHaveAttribute("href", expect.stringMatching(/display\/288053$/));
    const mef = new URL(within(tariff).getByRole("link", { name: /Verifica le delibere 2027/ }).getAttribute("href")!);
    expect(mef.hostname).toBe("www1.finanze.gov.it");
    expect(mef.searchParams.get("cc")).toBe("M208");
    expect(mef.searchParams.get("annosel")).toBe("2027");
    const serviceSummary = within(section).getByText("Bonus TARI e compostiera: due misure distinte");
    const serviceInfo = serviceSummary.closest("details")!;
    expect(serviceInfo).not.toHaveAttribute("open");
    fireEvent.click(serviceSummary);
    expect(serviceInfo).toHaveAttribute("open");
    expect(within(serviceInfo).getByText(/9.796 €.*20.000 €/)).toBeInTheDocument();
    expect(within(serviceInfo).getByText(/Non si presenta domanda al Comune/)).toBeInTheDocument();
    expect(within(serviceInfo).getByText(/con attestazione rilasciata a gennaio, può spostare/)).toBeInTheDocument();
    expect(within(serviceInfo).getByRole("link", { name: /ARERA/ })).toHaveAttribute("href", expect.stringContaining("www.arera.it/"));
    expect(within(serviceInfo).getByRole("link", { name: /INPS/ })).toHaveAttribute("href", expect.stringContaining("www.inps.it/"));
    expect(within(serviceInfo).getByRole("link", { name: "Recapiti ufficiali del Protocollo" }))
      .toHaveAttribute("href", "https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/ufficio-archivio-protocollo");
    expect(serviceInfo.textContent).not.toMatch(/@pec|protocollo@|riduzione.*10%/i);
    unmount();

    window.history.replaceState({}, "", "/opendata/?tema=mobility-connections");
    render(<Opendata />);
    expect(screen.queryByRole("region", { name: "Rifiuti e raccolta differenziata" }))
      .not.toBeInTheDocument();
  });

  it("compares the same ISPRA metric for 2024–2025 across municipality, province, region and country", async () => {
    window.history.replaceState({}, "", "/opendata/?tema=climate-territory#opendata-waste-calendars");
    render(<Opendata />);
    const section = await screen.findByRole("region", {name: "Rifiuti e raccolta differenziata"});
    const table = within(section).getByRole("table", {name:"Confronto 2024–2025"});
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(5);
    expect(within(rows[0]).getAllByRole("columnheader").map(cell=>cell.textContent)).toEqual(["Territorio", "2024","2025"]);
    expect(rows.slice(1).map(row=>within(row).getByRole("rowheader").textContent)).toEqual(["Lamezia Terme","Provincia di Catanzaro","Calabria","Italia"]);
    expect(rows.slice(1).map(row=>within(row).getAllByRole("cell").map(cell=>cell.textContent))).toEqual([
      ["61,7%","60,4%"],["65,4%","65,6%"],["57,5%","59,7%"],["67,7%","68,5%"],
    ]);
    const benchmark = ispraWasteTerritorialComparison;
    expect(benchmark.years).toEqual([ispraWasteSnapshot.previous.year,ispraWasteSnapshot.current.year]);
    for (const area of benchmark.areas) {
      expect(area.values.map(value=>value.year)).toEqual(benchmark.years);
      for (const value of area.values) {
        expect(value.separatedTonnes / value.urbanTonnes * 100).toBeCloseTo(value.percent, 1);
      }
    }
    expect(benchmark.reportSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(benchmark.checkedOn >= benchmark.release).toBe(true);
    expect(within(section).getByRole("link",{name:/rapporto ISPRA 2026.*tabella 2.15/i})).toHaveAttribute("href", benchmark.reportUrl+"#page=69");
    expect(within(section).getByText(/Variazione di Lamezia:/)).toHaveTextContent(/-1,3 punti percentuali/);
    expect(within(section).getByText(/non medie comunali/)).toBeVisible();
    const method = within(section).getByText("Fonti e metodo", {selector:"summary"});
    expect(method.closest("details")).not.toHaveAttribute("open");
    fireEvent.click(method);
    expect(method.closest("details")).toHaveAttribute("open");
    expect(within(section).getByText(/La provincia include Lamezia/)).toBeVisible();
  });

  it("does not start municipal catalogue queries or move focus on a shared airport entry", async () => {
    window.history.replaceState({}, "", "/opendata/?dataset=lamezia-air-traffic-monthly");
    render(<Opendata />);
    await screen.findByRole("heading", {
      name: "Traffico aeroportuale mensile",
    });
    expect(useListOpendataDatasets).not.toHaveBeenCalled();
    expect(useGetOpendataFeedStatus).not.toHaveBeenCalled();
    expect(document.body).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: /Torna ai dataset/i }));
    expect(screen.getByRole("button", {
      name: /Apri scheda dataset Traffico aeroportuale mensile/i,
    })).toHaveFocus();
    // Returning to the local catalogue should not preload the separate municipal feed.
    expect(useListOpendataDatasets).not.toHaveBeenCalled();
    expect(useGetOpendataFeedStatus).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Catalogo completo del Comune"));
    expect(useListOpendataDatasets).toHaveBeenCalledWith({});
    expect(useGetOpendataFeedStatus).toHaveBeenCalled();
  });

  it("offers a direct jump to the curated datasets separately from the municipal portal", () => {
    render(<Opendata />);
    const shortcut = screen.getByRole("link", { name: "Vai ai dataset raccolti qui" });
    const official = screen.getByRole("link", { name: "Cerca sul portale Open Data del Comune" });
    const heading = screen.getByRole("heading", { name: "Dati disponibili" });
    expect(shortcut).toHaveAttribute("href", `#${heading.id}`);
    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(shortcut.compareDocumentPosition(official) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    window.history.replaceState({}, "", "/opendata#opendata-datasets-title");
    fireEvent.click(screen.getByRole("button", { name: /Apri scheda dataset Traffico aeroportuale mensile/i }));
    expect(window.location.hash).toBe("");
    expect(screen.queryByRole("link", { name: "Vai ai dataset raccolti qui" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Torna ai dataset" }));
    expect(screen.getByRole("button", { name: /Apri scheda dataset Traffico aeroportuale mensile/i })).toHaveFocus();
  });

  it("does not report zero matches when the municipal catalog cannot load", () => {
    vi.mocked(useListOpendataDatasets).mockReturnValue({
      isLoading: false, isError: true, data: undefined,
    } as ReturnType<typeof useListOpendataDatasets>);
    vi.mocked(useGetOpendataFeedStatus).mockReturnValue({
      isError: true, data: undefined,
    } as ReturnType<typeof useGetOpendataFeedStatus>);
    render(<Opendata />);
    const officialLink = screen.getByRole("link", { name: "Cerca sul portale Open Data del Comune" });
    expect(officialLink).toBeVisible();
    expect(officialLink).toHaveAttribute("href", "https://opendata.comune.lamezia-terme.cz.it");
    fireEvent.click(screen.getByText("Catalogo completo del Comune"));
    expect(screen.queryByRole("searchbox", { name: "Cerca nel catalogo comunale" })).not.toBeInTheDocument();
    expect(screen.queryByText("API e riuso dei dati")).not.toBeInTheDocument();
    expect(screen.getAllByRole("status").find(node => !node.closest(".sa"))).toHaveTextContent("Il catalogo non è consultabile da questa pagina");
    expect(screen.getByText("Data dell’ultima sincronizzazione non disponibile.")).toBeVisible();
    expect(screen.queryByText("Nessun dataset corrisponde alla ricerca.")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Portale comunale" })).toHaveAttribute(
      "href", "https://opendata.comune.lamezia-terme.cz.it",
    );
    expect(screen.getByRole("heading", { name: "Dati disponibili" })).toBeVisible();
  });

  it("keeps a reader's query editable if the filtered request fails", async () => {
    const { rerender } = render(<Opendata />);
    fireEvent.click(screen.getByText("Catalogo completo del Comune"));
    const input = screen.getByRole("searchbox", { name: "Cerca nel catalogo comunale" });
    input.focus();
    fireEvent.change(input, { target: { value: "mobilità" } });
    await waitFor(() => expect(useListOpendataDatasets).toHaveBeenLastCalledWith({ search: "mobilità" }));
    vi.mocked(useListOpendataDatasets).mockReturnValue({
      isLoading: false, isError: true, data: undefined,
    } as ReturnType<typeof useListOpendataDatasets>);
    rerender(<Opendata />);
    expect(input).toHaveFocus();
    expect(input).toHaveValue("mobilità");
    expect(screen.getAllByRole("status").find(node => !node.closest(".sa"))).toHaveTextContent("Puoi cercare i dataset sul portale comunale.");
    fireEvent.change(input, { target: { value: "" } });
    expect(input).toHaveFocus();
    expect(input).toHaveValue("");
  });

  it("reports zero matches only after a successful empty search", async () => {
    render(<Opendata />);
    fireEvent.click(screen.getByText("Catalogo completo del Comune"));
    fireEvent.change(screen.getByRole("searchbox", { name: "Cerca nel catalogo comunale" }), {
      target: { value: "nessuna-corrispondenza" },
    });
    expect(await screen.findByText("Nessun dataset corrisponde alla ricerca.")).toBeVisible();
    expect(screen.queryByText(/Il catalogo non è consultabile/)).not.toBeInTheDocument();
  });

  it("keeps last-known catalog results visible when their refresh fails", () => {
    vi.mocked(useListOpendataDatasets).mockReturnValue({
      isLoading: false, isError: true,
      data: [{
        id: 1, sourceId: "test", title: "Scheda comunale già ricevuta", description: "",
        tags: [], resourceCount: 0, resources: [],
      }],
    } as ReturnType<typeof useListOpendataDatasets>);
    render(<Opendata />);
    fireEvent.click(screen.getByText("Catalogo completo del Comune"));
    expect(screen.getAllByRole("status").find(node => !node.closest(".sa"))).toHaveTextContent("Vedi gli ultimi risultati disponibili.");
    expect(screen.getByRole("link", { name: "Scheda comunale già ricevuta Dataset comunale" }))
      .toHaveAttribute("href", "/opendata/1");
  });

  it("moves focus when opening a dataset and restores it without losing the municipal search", async () => {
    render(<Opendata />);
    fireEvent.click(screen.getByText("Catalogo completo del Comune"));
    fireEvent.change(screen.getByRole("searchbox", { name: "Cerca nel catalogo comunale" }), {
      target: { value: "  mobilità  " },
    });
    await waitFor(() => expect(useListOpendataDatasets).toHaveBeenLastCalledWith({ search: "mobilità" }));

    const airportName = /Apri scheda dataset Traffico aeroportuale mensile/i;
    const entryButton = screen.getByRole("button", { name: airportName });
    entryButton.focus();
    fireEvent.click(entryButton);
    const detail = screen.getByRole("region", {
      name: /Scheda dataset: Traffico aeroportuale mensile/i,
    });
    expect(detail).toHaveFocus();

    const back = screen.getByRole("button", { name: /Torna ai dataset/i });
    back.focus();
    fireEvent.click(back);
    expect(screen.getByRole("button", { name: airportName })).toHaveFocus();
    expect(useListOpendataDatasets).toHaveBeenLastCalledWith({ search: "mobilità" });
    fireEvent.click(screen.getByText("Catalogo completo del Comune"));
    expect(screen.getByRole("searchbox", { name: "Cerca nel catalogo comunale" })).toHaveValue("  mobilità  ");
  });

  it("opens the canonical demographic observatory from the OpenData archive", async () => {
    // The verified annual and census copies stay accessible during a real service outage.
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    render(<Opendata />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /Apri scheda dataset Osservatorio demografico/i,
      }),
    );

    await screen.findByRole(
      "heading",
      { name: "Lamezia nel tempo" },
      { timeout: 5_000 },
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Osservatorio demografico" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Perché cambia Lamezia" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("population-history-panel")).toBeInTheDocument();
    expect(screen.getByTestId("change-drivers-panel")).toBeInTheDocument();
    const balance = screen.getByRole("region", { name: "Perché cambia" });
    expect(balance).toHaveTextContent(/gennaio–settembre 2026.*Dati provvisori ISTAT del 17 dicembre 2026.*1 gennaio 2027/);
    expect(balance).toHaveTextContent(/Base di gennaio definitiva/);
    expect(balance.querySelector("p")!.textContent!.trim().split(/\s+/).length).toBeLessThanOrEqual(20);
    expect(within(balance).getByText("+65")).toBeVisible();
    expect(within(balance).getByText("−157")).toBeVisible();
    expect(within(balance).getByText("−144")).toBeVisible();
    expect(within(balance).getByText("+366")).toBeVisible();
    expect(within(balance).getByRole("link", {name: "Diffusione ISTAT"})).toHaveAttribute("href", "https://www.istat.it/sistema-informativo-6/bilancio-demografico-mensile-settembre-2026/");
    // The outage is explicit only alongside the actual verified copies; no placeholder.
    expect(await screen.findByRole("table", { name: "Famiglie e residenti in famiglia per anno" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Composizione delle famiglie nel 2023" })).toBeInTheDocument();
    expect(screen.getByText("Serie annuale non disponibile in questa sessione")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /API popolazione/i }),
    ).toHaveAttribute(
      "href",
      "/api/demographics/series/population-resident-jan1",
    );
    expect(screen.getByRole("link", { name: /API famiglie/i })).toHaveAttribute(
      "href",
      "/api/demographics/households",
    );
    expect(screen.getByRole("link", { name: /API bilancio/i })).toHaveAttribute(
      "href",
      "/api/demographics/change-drivers?granularity=annual",
    );
    expect(
      screen.getByText(
        /Il file comunale sui figli resta a parte/i,
      ),
    ).toBeInTheDocument();
  });

  it("opens the municipal foreign residents age-sex dataset detail from the OpenData archive", async () => {
    render(<Opendata />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /Apri scheda dataset Stranieri per sesso ed eta/i,
      }),
    );

    const ages = await screen.findByRole("list", {
      name: `Residenti stranieri per età e sesso, ${LAMEZIA_FOREIGN_RESIDENTS_LATEST_YEAR}`,
    });
    expect(within(ages).getAllByRole("listitem")[0]).toHaveTextContent(/Maschi 127.*0–4.*Femmine 117/);
    expect(screen.getByRole("heading", { level: 1, name: "Stranieri per sesso ed età" })).toBeInTheDocument();
    expect(screen.getByText("Tra 15 e 64 anni")).toBeInTheDocument();
    expect(screen.getByText("Età più numerosa")).toBeInTheDocument();
    const newReference=screen.getByRole("region",{name:"Residenti stranieri · ISTAT"});
    expect(within(newReference).getByText("5.752")).toBeVisible();
    expect(within(newReference).getByText("3.378")).toBeVisible();
    expect(within(newReference).getByText("2.374")).toBeVisible();
    expect(within(newReference).getByText(/Al 1 gennaio 2026.*Stato definitivo non attestato/)).toBeVisible();
    expect(within(newReference).getByText(/non possiamo calcolare una variazione/)).toBeVisible();
    expect(within(newReference).getByRole("link",{name:"Fonte ISTAT · STR"})).toHaveAttribute("href","https://demo.istat.it/app/?a=2026&i=STR&l=it");
    fireEvent.click(within(newReference).getByText("Cinque fasce d’età (ISTAT)"));
    expect(within(newReference).getByRole("table")).toHaveTextContent(/25–44.*1\.574.*853.*2\.427/);
    expect(screen.getByText(/File: Comune · 2025/)).toBeVisible();
    fireEvent.click(screen.getByText("Copertura e metodo"));
    expect(
      screen.getByText(/Distribuzione aggregata per sesso e classi d'eta/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Scarica JSON/i })).toHaveAttribute(
      "download",
    );
  });

  it("opens the municipal families by children count dataset detail from the OpenData archive", async () => {
    render(<Opendata />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /Apri scheda dataset Famiglie per numero di figli/i,
      }),
    );

    const bars = await screen.findByRole("list", { name: "Famiglie per numero di figli a Lamezia Terme" });
    expect(within(bars).getAllByRole("listitem")[0]).toHaveTextContent(/1 figlio.*6\.746.*50,7%/);
    expect(screen.getByRole("heading", { level: 1, name: "Famiglie per numero di figli" })).toBeInTheDocument();
    expect(
      screen.getByText(LAMEZIA_FAMILIES_CHILDREN_SUMMARY.total.toLocaleString("it-IT"), { selector: "strong" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Anno non indicato dal Comune")).toBeVisible();
    expect(screen.getByText("Tre figli o più")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Copertura e metodo"));
    expect(
      screen.getByText(/non espone l'anno di riferimento/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/I due totali non si confrontano/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Scarica JSON/i })).toHaveAttribute(
      "download",
    );
    // Il dato ISTAT per componenti è a un tocco, in una scheda sua.
    fireEvent.click(screen.getByRole("button", { name: /Famiglie per numero di componenti 2023/ }));
    expect(window.location.search).toBe(
      "?tema=population-society&dataset=lamezia-household-composition-2023",
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Famiglie per numero di componenti 2023" }),
    ).toBeInTheDocument();
  });
});
