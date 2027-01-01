import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { OpenDataCatalogOverview, OpenDataThemeLibrary } from "@/components/opendata/OpenDataThemeLibrary";
import { LAMEZIA_OPEN_DATA_SERIES_BY_ID } from "@/data/lameziaOpenDataSeriesStatus";

describe("Open Data discovery surface", () => {
  it("starts with the available themes and keeps freshness secondary", () => {
    render(
      <OpenDataThemeLibrary onSelectTheme={vi.fn()} selectedThemeId={null} />,
    );

    expect(
      screen.getByRole("heading", { name: "Esplora i dati" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Tutti i dataset: 12 dataset/i }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: /popolazione e societa: 6 dataset/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /clima e territorio: 1 dataset/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /mobilita e collegamenti: 2 dataset/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /investimenti e pnrr: 1 dataset/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /patrimonio e beni confiscati: 1 dataset/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: /contratti/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /atti/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /accesso/i }),
    ).not.toBeInTheDocument();

    expect(
      screen.getByText(/5 con controllo automatico previsto/i),
    ).toBeInTheDocument();
    const disclosure = screen
      .getByText("Aggiornamento e fonti")
      .closest("details");
    expect(disclosure).not.toBeNull();
    expect(disclosure).not.toHaveAttribute("open");
  });

  it("retains the catalog statistics in the separate overview", () => {
    render(<OpenDataCatalogOverview />);
    const overview = screen.getByRole("region", {
      name: "Una vista unica sui dataset pubblicati",
    });
    expect(
      within(overview).getByText(/6\/11 con stato documentato/i),
    ).toBeInTheDocument();
    expect(
      within(overview).getByText("Vedi distribuzione per tema, fonte e formato"),
    ).toBeInTheDocument();
  });

  it("reveals source freshness only when requested", () => {
    render(
      <OpenDataThemeLibrary onSelectTheme={vi.fn()} selectedThemeId={null} />,
    );

    const summary = screen.getByText("Aggiornamento e fonti");
    fireEvent.click(summary.closest("summary") as HTMLElement);

    const details = summary.closest("details");
    expect(details).not.toBeNull();
    expect(details).toHaveAttribute("open");
    const scope = within(details as HTMLElement);

    expect(
      scope.getByText(
        `Ultimo dato: ${
          LAMEZIA_OPEN_DATA_SERIES_BY_ID.get("lamezia-climate-daily")
            ?.latest_observation_label ?? "Dato non disponibile"
        }`,
      ),
    ).toBeInTheDocument();
    const airTraffic = LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(
      "lamezia-air-traffic-monthly",
    );
    expect(airTraffic).toBeDefined();
    expect(
      scope.getByText(`Ultimo dato: ${airTraffic!.latest_observation_label}`),
    ).toBeInTheDocument();
    expect(
      scope.getByText(/Fonte mensile · Controllo mensile il 28 · copia verificata/i),
    ).toBeInTheDocument();
    expect(
      scope.getByText("Ultimo dato: Risorsa corrente"),
    ).toBeInTheDocument();
    expect(scope.getByText("Ultimo dato: 2023")).toBeInTheDocument();
    const families = scope.getByText("Famiglie per numero di figli - Lamezia Terme")
      .parentElement as HTMLElement;
    expect(within(families).getByText(/non espone un anno di riferimento/i))
      .toBeInTheDocument();
    const familiesModifiedAt = LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(
      "lamezia-families-children",
    )?.source_modified_at;
    expect(
      within(families).getByText(/ultima modifica della fonte/i).querySelector("time"),
    ).toHaveAttribute("datetime", familiesModifiedAt);
    expect(
      within(families).getByText(/copia del portale documentata/i).querySelector("time"),
    ).toHaveAttribute(
      "datetime",
      LAMEZIA_OPEN_DATA_SERIES_BY_ID.get("lamezia-families-children")?.materialised_at,
    );
    const foreign = scope.getByText("Stranieri per sesso ed eta - Lamezia Terme").parentElement as HTMLElement;
    expect(within(foreign).getByText(/Fonte comunale: 2025/)).toBeVisible();
    expect(within(foreign).getByText(/ISTAT: 1 gennaio 2026.*Verifica 1 gennaio 2027/)).toBeVisible();
    expect(within(foreign).getByText(/Fonte separata; stato definitivo non attestato/)).toBeVisible();
    expect(within(foreign).getByRole("link",{name:"Fonte ISTAT STR"})).toHaveAttribute("href","https://demo.istat.it/app/?a=2026&i=STR&l=it");
    const airport = scope.getByText(airTraffic!.label).parentElement as HTMLElement;
    expect(within(airport).queryByText(/ultima modifica della fonte/i)).not.toBeInTheDocument();
    expect(within(airport).getByText(/copia del portale documentata/i)).toBeInTheDocument();
    const istat = scope.getByText("Osservatorio demografico - Lamezia Terme")
      .parentElement as HTMLElement;
    expect(within(istat).getByRole("link", { name: "Fonte ufficiale" }))
      .toHaveAttribute("href", "https://demo.istat.it/");
    expect(within(istat).getByRole("link", { name: "Estratto dei residenti · IstatData" }))
      .toHaveAttribute("href", "https://esploradati.istat.it/SDMXWS/rest/data/IT1,22_289,1.0/A.079160.JAN.9.TOTAL.99");
    expect(within(istat).queryByText(/copia del portale documentata/i)).not.toBeInTheDocument();
    expect(within(istat).getByText(/Residenti al 1° gennaio:/)).toBeVisible();
    expect(within(istat).getByText(/Estratto annuale · Rilascio ISTAT/)).toBeVisible();
    expect(within(istat).getByText("Bilancio mensile: settembre 2026 (provvisorio)")).toBeVisible();
    expect(within(istat).getByText(/Edizione 17 dicembre 2026; copia verificata 1 gennaio 2027.*Non è il servizio corrente/)).toBeVisible();
    expect(within(istat).getByRole("link", { name: "Diffusione bilancio mensile ISTAT" })).toHaveAttribute("href", "https://www.istat.it/sistema-informativo-6/bilancio-demografico-mensile-settembre-2026/");
    expect(scope.getByText(/non alla disponibilità dell’API demografica canonica/i))
      .toBeInTheDocument();
    expect(
      scope.getByText(/Rilascio ISTAT · Materializzazione verificata/i),
    ).toBeInTheDocument();
    expect(
      scope.getAllByRole("link", { name: "Fonte ufficiale" }),
    ).toHaveLength(5);
    const climate = scope.getByText("Anomalie climatiche · Lamezia Terme")
      .parentElement as HTMLElement;
    expect(within(climate).getByRole("link", { name: "Archivio ERA5" }))
      .toHaveAttribute("href", "https://open-meteo.com/en/docs/historical-weather-api");
    expect(within(climate).getByRole("link", { name: "Open-Meteo Forecast" }))
      .toHaveAttribute("href", "https://open-meteo.com/en/docs");
    expect(within(climate).getByText(/i giorni più recenti possono provenire da Forecast/i))
      .toBeInTheDocument();
    expect(scope.getByText(/può essere precedente a quello disponibile nella fonte/i)).toBeInTheDocument();
  });
});
