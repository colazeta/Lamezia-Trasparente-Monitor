import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useListOpendataDatasets } from "@workspace/api-client-react";
import { LAMEZIA_CLIMATE_DATA, getLatestLameziaClimateRecord } from "@/data/lameziaClimate";
import { OPEN_DATA_DATASET_REGISTRY } from "@/data/openDataDatasetRegistry";
import {
  getOpenDataDownloads,
  resolveOpenDataDistributionUrl,
} from "@/data/openDataPrimaryDownload";
import { Opendata } from "@/pages/Opendata";

vi.mock("@workspace/api-client-react", () => ({
  useListOpendataDatasets: vi.fn(() => ({ data: [], isLoading: false })),
  useGetOpendataFeedStatus: vi.fn(() => ({ data: null })),
}));

describe("Open Data catalogue and files", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState({}, "", "/opendata");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("previews every dataset with an accessible measurement and no client fetch", () => {
    const fetchPreview = vi.fn();
    vi.stubGlobal("fetch", fetchPreview);
    render(<Opendata />);

    for (const dataset of OPEN_DATA_DATASET_REGISTRY) {
      const button = screen.getByRole("button", {
        name: `Apri scheda dataset ${dataset.label}`,
      });
      const preview = document.getElementById(`od-visual-${dataset.id}`)!;
      expect(button).toContainElement(preview);
      expect(button.getAttribute("aria-describedby")?.split(" ")).toContain(preview.id);
      expect(preview.querySelector("b")).toHaveTextContent(/\d/);
      expect(preview.querySelector("svg")).toBeInTheDocument();
      expect(preview.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
    }

    expect(screen.getByRole("button", { name: /Apri scheda dataset Arrivi/ }))
      .toHaveAccessibleDescription(/78\.320 pernottamenti/);
    expect(screen.getByRole("button", { name: /Apri scheda dataset Beni/ }))
      .toHaveAccessibleDescription(/Solo il campione/);
    expect(fetchPreview).not.toHaveBeenCalled();
  });

  it("distinguishes the climate card's latest daily anomaly from the chart period", () => {
    render(<Opendata />);
    const card = screen.getByRole("button", { name: /Apri scheda dataset Anomalie climatiche/ });
    const preview = document.getElementById("od-visual-lamezia-climate-daily")!;
    expect(card).toHaveAccessibleDescription(/scarto dell’ultimo giorno dalla media 1991–2020/);
    expect(card).toHaveAccessibleDescription(/Grafico: ultimi 30 giorni/);
    const latest = getLatestLameziaClimateRecord().anomalyTMean;
    expect(preview.querySelector("b")).toHaveTextContent(
      latest == null ? "n.d." : latest.toLocaleString("it-IT", {
        signDisplay: "exceptZero",
        minimumFractionDigits: 1,
      }) + " °C",
    );
    expect(preview.querySelectorAll("svg rect")).toHaveLength(
      LAMEZIA_CLIMATE_DATA.daily.slice(-30).filter((day) => day.anomalyTMean != null).length,
    );
  });

  it("keeps theme filters above the packages and provides a direct shortcut", async () => {
    render(<Opendata />);
    // Wait for the actual lazy bundle before querying the entire catalogue in jsdom.
    await act(async () => { await vi.dynamicImportSettled(); });
    const tourism = screen.getByRole("button", { name: /Turismo: 1 dataset/i });
    const section = screen.getByRole("region", { name: "Dati per la ricerca" });
    expect(screen.getByRole("link", { name: "Pacchetti di ricerca" })).toHaveAttribute("href", "#" + section.id);
    expect(tourism.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("offers a file for each advertised file format without loading the municipal feed", () => {
    render(<Opendata />);
    for (const dataset of OPEN_DATA_DATASET_REGISTRY) {
      const downloads = getOpenDataDownloads(dataset);
      expect(downloads.map((file) => file.format)).toEqual(
        dataset.distributions
          ?.filter((d) => !d.metadataOnly)
          .map((d) => d.format) ??
          dataset.formats.filter((format) => format !== "API"),
      );
      for (const download of downloads) {
        expect(download.url).not.toContain("/api/");
        const file = document.querySelector(
          `a[download="${download.downloadName}"]`,
        );
        expect(file).toHaveAttribute("href", download.url);
      }
    }
    expect(screen.getByText(/estratto ISTAT 2019–/)).toBeVisible();
    expect(useListOpendataDatasets).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Catalogo completo del Comune"));
    expect(useListOpendataDatasets).toHaveBeenCalledWith({});
  });

  it("preserves the selected file format through a detail and focus restoration", () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    render(<Opendata />);
    fireEvent.click(screen.getByRole("button", { name: "GeoJSON" }));
    expect(screen.getByText("2 su 12")).toBeVisible();
    expect(
      screen.queryByRole("link", { name: /Scarica GeoJSON · Beni/ }),
    ).toBeNull();
    expect(screen.queryByRole("link", { name: /Scarica JSON/ })).toBeNull();
    const file = screen.getByRole("link", {
      name: /Scarica GeoJSON · Sezioni/,
    });
    const asset = /Apri scheda dataset Sezioni di censimento/;
    fireEvent.click(screen.getByRole("button", { name: asset }));
    // Il formato scelto nel catalogo è il primo pulsante della scheda.
    const first = screen.getByRole("list", { name: "Scarica i dati" }).querySelector("a");
    expect(first).toHaveAccessibleName("Scarica GeoJSON");
    expect(first).toHaveAttribute("href", file.getAttribute("href"));
    fireEvent.click(screen.getByRole("button", { name: "Torna ai dataset" }));
    expect(screen.getByRole("button", { name: asset })).toHaveFocus();
    expect(screen.getByRole("button", { name: "GeoJSON" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("treats JSON and GeoJSON as distinct formats and clears an empty intersection", () => {
    render(<Opendata />);
    const search = screen.getByRole("searchbox", { name: /tra i dataset/ });
    fireEvent.change(search, { target: { value: "JSON" } });
    expect(screen.getByText("9 su 12")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: /Apri scheda dataset Sezioni/ }),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "CSV" }));
    expect(screen.getByText("2 su 12")).toBeVisible();
    expect(screen.getByRole("link", { name: /Scarica CSV · Famiglie per numero di componenti/ })).toHaveAttribute("href", "/ricerca/lamezia-household-composition-2023/lamezia-household-composition-2023.csv");
    expect(screen.getByRole("link", { name: /Scarica CSV · Osservatorio demografico/ }))
      .toHaveAttribute("href", "/ricerca/lamezia-demographic-trend/lamezia-demographic-trend.csv");
    fireEvent.change(search, { target: { value: "PNRR" } });
    fireEvent.click(
      screen.getByRole("button", { name: "Azzera ricerca e formato" }),
    );
    expect(search).toHaveFocus();
    expect(search).toHaveValue("");
    expect(
      screen.getAllByRole("button", { name: /Apri scheda dataset/ }),
    ).toHaveLength(11);
  });

  it("finds the official IDISE area supplement in the census dataset", () => {
    window.history.replaceState({}, "", "/opendata");
    render(<Opendata />);
    fireEvent.change(screen.getByRole("searchbox", {name:/Cerca/i}), {target:{value:"IDISE disagio"}});
    expect(screen.getAllByRole("button", {name:/^Apri scheda dataset/})).toHaveLength(1);
    expect(screen.getByRole("button", {name:/Apri scheda dataset Sezioni/})).toBeVisible();
  });

  it("keeps the geocoding caveat beside the preview on a direct link to the census", async () => {
    window.history.replaceState({}, "", "/opendata?dataset=istat-census-sections-lamezia-2023");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    render(<Opendata />);
    const preview = await screen.findByRole("button", { name: /Filtra i dati · Residenti, famiglie/ }, { timeout: 5000 });
    const limit = screen.getByText(/La geocodifica è cambiata/);
    expect(limit).toBeVisible();
    expect(preview).toHaveAccessibleDescription(/Confronta solo le 242 sezioni con dati in entrambi gli anni/);
    fireEvent.click(preview);
    expect(preview).toHaveAttribute("aria-expanded", "true");
    expect(limit).toBeVisible();
  });

  it("uses the deployment base path for repository files without rewriting remote URLs", () => {
    vi.stubEnv("BASE_URL", "/monitor/");
    expect(resolveOpenDataDistributionUrl("/data/file.geojson")).toBe(
      "/monitor/data/file.geojson",
    );
    expect(
      resolveOpenDataDistributionUrl("https://example.org/data/file.geojson"),
    ).toBe("https://example.org/data/file.geojson");
  });

  it("computes coverage and shows zero separately from missing values in the census preview", async () => {
    await import("@/components/opendata/CensusSectionsDatasetCard");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          features: [
            {
              properties: {
                sezione_censimento_id: "001",
                matched_istat_2023_variables: true,
                indicators_istat_2023: { popolazione_totale: 0 },
              },
            },
            { properties: { sezione_censimento_id: "002" } },
          ],
        }),
      }),
    );
    render(<Opendata />);
    fireEvent.click(
      screen.getByRole("button", { name: /Apri scheda dataset Sezioni/ }),
    );
    const sections = await screen.findByText("Sezioni");
    expect(sections.nextElementSibling).toHaveTextContent("2");
    expect(screen.getByText("1 senza dato")).toBeVisible();
    fireEvent.click(screen.getByText("Le sezioni con più residenti"));
    const table = screen.getByRole("table", { name: /Prime dieci sezioni/ });
    expect(within(table).getByText("0")).toBeVisible();
    expect(within(table).getAllByText("—")).toHaveLength(3);
  });
});
