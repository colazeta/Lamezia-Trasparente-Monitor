import fuelDaily from "@/data/carburanti/oggi.json";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import axe from "axe-core";
import { DATA_SOURCES } from "@/data/dataSources";
import { ispraWasteSnapshot, ispraWasteTerritorialComparison } from "@/data/ispraWasteSnapshot";
import { SOURCE_HEALTH, SOURCE_STATUS_LABELS } from "@/data/sourceHealth";
import { LAMEZIA_OPEN_DATA_SERIES_BY_ID } from "@/data/lameziaOpenDataSeriesStatus";
import { LAMEZIA_PNRR_STATIC_DATA as pnrr } from "@/data/lameziaPnrr";
import { pnrrVerificationFor } from "@/data/lameziaPnrrVerification";
import { FontiDati } from "@/pages/FontiDati";
import { StatoMonitoraggio } from "@/pages/StatoMonitoraggio";

describe("Registri delle fonti", () => {
  it("keeps all source links and compares one criterion across the current selection", async () => {
    window.history.replaceState(null, "", "/fonti-dati?src=home");
    render(<FontiDati />);
    const rows = () => screen.getAllByRole("article");
    expect(rows()).toHaveLength(DATA_SOURCES.length);
    for (const [index, source] of DATA_SOURCES.entries()) {
      expect(
        within(rows()[index]).getByRole("link", { name: /nuova scheda/ }),
      ).toHaveAttribute("href", source.href);
    }
    const query = screen.getByRole("searchbox");
    fireEvent.change(query, { target: { value: "BDNCP  anac" } });
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveTextContent("Portale ANAC");
    const type = screen.getByRole("combobox", { name: "Tipo di dato" });
    fireEvent.change(type, { target: { value: "Ufficiale" } });
    expect(window.location.search).toContain("tipo=Ufficiale");
    const compare = screen.getByRole("combobox", {
      name: /Confronta le fonti/,
    });
    fireEvent.change(compare, { target: { value: "identifierCoverage" } });
    expect(
      await screen.findByText(
        /il CIG è l'identificativo di consultazione/i,
        {},
        { timeout: 5000 },
      ),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Chiudi confronto" }));
    expect(compare).toHaveFocus();
    expect(
      screen.queryByText(/il CIG è l'identificativo di consultazione/i),
    ).toBeNull();
    fireEvent.change(type, { target: { value: "Estratto" } });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Nessuna fonte trovata",
    );
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(query).toHaveFocus();
    expect(window.location.search).toBe("?src=home");
    expect(rows()).toHaveLength(DATA_SOURCES.length);
  });
  it("lists current and historical Albo separately and links the eight documented source entries to the existing platform", () => {
    window.history.replaceState(null, "", "/fonti-dati");
    render(<FontiDati />);
    const sourceLinks = DATA_SOURCES.filter(source => "portalHref" in source);
    expect(sourceLinks.length).toBeGreaterThanOrEqual(8);
    for (const source of sourceLinks) {
      if (!("portalHref" in source)) throw new Error("Missing portal route");
      const heading = screen.getByRole("heading", { name: source.name, exact: true });
      const row = heading.closest("article")!;
      expect(row.querySelector("details")).not.toHaveAttribute("open");
      fireEvent.click(heading);
      expect(within(row).getByRole("link", { name: "Apri nella piattaforma" })).toHaveAttribute("href", source.portalHref);
      expect(within(row).getByRole("link", { name: /nuova scheda/ })).toHaveAttribute("href", source.href);
    }
    const current = screen.getByRole("heading", { name: "Albo Pretorio corrente — JCityGov" }).closest("article")!;
    const historical = screen.getByRole("heading", { name: "Albo Pretorio storico — Tinnvision" }).closest("article")!;
    expect(within(current).getByRole("link", { name: /Albo ufficiale corrente/ })).toHaveAttribute("href", expect.stringContaining("trasparenza-valutazione-merito.it"));
    expect(within(historical).getByRole("link", { name: /Tinnvision · storico/ })).toHaveAttribute("href", expect.stringContaining("albo.tinnvision.cloud"));
  });

  it("compares distinct ISPRA editions without transferring the report’s check date to the Catasto", async () => {
    window.history.replaceState(null, "", "/fonti-dati?q=ISPRA");
    render(<FontiDati />);
    expect(screen.getAllByRole("article")).toHaveLength(2);
    fireEvent.change(screen.getByRole("combobox", { name: /Confronta le fonti/ }), { target: { value: "lastKnownUpdate" } });
    const catasto = screen.getByRole("heading", { name: "ISPRA — Catasto dei rifiuti comunali" }).closest("article")!;
    const report = screen.getByRole("heading", { name: /ISPRA — Rapporto Rifiuti Urbani/ }).closest("article")!;
    expect(await within(catasto).findByText(new RegExp(`Edizione ${ispraWasteSnapshot.sourceUpdatedOn}; verifica ${ispraWasteSnapshot.retrievedOn}`))).toBeVisible();
    expect(await within(report).findByText(new RegExp(`Rapporto del ${ispraWasteTerritorialComparison.release}, verificato il ${ispraWasteTerritorialComparison.checkedOn}`))).toBeVisible();
    if (String(ispraWasteSnapshot.retrievedOn) !== String(ispraWasteTerritorialComparison.checkedOn)) {
      expect(within(catasto).queryByText(new RegExp(`verifica ${ispraWasteTerritorialComparison.checkedOn}`))).toBeNull();
    }
  });
  it("restores shared filters and ignores accents and word order", () => {
    window.history.replaceState(
      null,
      "",
      "/fonti-dati?tipo=Da+verificare&q=legalita+performance",
    );
    render(<FontiDati />);
    expect(screen.getByRole("article")).toHaveTextContent("legalità e pareri");
    expect(screen.getByRole("searchbox")).toHaveValue("legalita performance");
  });
  it("renders a single technical row per source and keeps the climate caveat visible", () => {
    window.history.replaceState(null, "", "/stato-monitoraggio");
    render(<StatoMonitoraggio />);
    const rows = () => screen.getAllByRole("article");
    expect(rows()).toHaveLength(SOURCE_HEALTH.sources.length);
    const filter = screen.getByRole("combobox", { name: "Stato della fonte" });
    const sample = SOURCE_HEALTH.sources[0];
    fireEvent.change(filter, { target: { value: sample.status } });
    expect(rows()).toHaveLength(
      SOURCE_HEALTH.sources.filter((source) => source.status === sample.status)
        .length,
    );
    expect(rows()[0]).toHaveTextContent(SOURCE_STATUS_LABELS[sample.status]);
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "ERA5" },
    });
    const climate = screen.getByRole("article");
    expect(climate).toHaveTextContent("anomalie climatiche giornaliere");
    expect(within(climate).getByText(/Open-Meteo Forecast/)).toBeVisible();
    fireEvent.click(
      within(climate).getByText(/anomalie climatiche giornaliere/),
    );
    expect(
      within(climate).getByRole("link", { name: "Apri nella piattaforma" }),
    ).toHaveAttribute("href", expect.stringContaining("dataset="));
  });
  it("keeps the historic Albo accessible but out of recurring review needs", () => {
    window.history.replaceState(null, "", "/stato-monitoraggio");
    render(<StatoMonitoraggio />);
    const filter = screen.getByRole("combobox", { name: "Stato della fonte" });
    const historical = screen.getByRole("heading", { name: /acquisizione storica Tinnvision/ });
    const row = historical.closest("article")!;
    expect(within(row).getByText("Archivio storico")).toBeVisible();
    expect(within(row).getByText("Rilevazione storica")).toBeVisible();
    fireEvent.change(filter, { target: { value: "verifica" } });
    expect(screen.queryByRole("heading", { name: /acquisizione storica Tinnvision/ })).toBeNull();
    expect(screen.getByRole("heading", { name: "Albo corrente" })).toBeVisible();
    fireEvent.change(filter, { target: { value: "archived" } });
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("article")).toHaveTextContent("Tinnvision");
  });
  it("exposes the monthly ISTAT edition and its verified status beside the separate annual data source", () => {
    window.history.replaceState(null, "", "/stato-monitoraggio");
    render(<StatoMonitoraggio />);
    const row = screen.getByRole("heading", { name: /bilancio demografico mensile/ }).closest("article")!;
    expect(within(row).getByText(/settembre 2026.*provvisorio.*17 dicembre 2026.*non servizio corrente/i)).toBeVisible();
    expect(within(row).getByText("Ultimo controllo")).toBeVisible();
    expect(row.querySelector("details")).not.toHaveAttribute("open");
    fireEvent.click(within(row).getByRole("heading"));
    expect(within(row).getByRole("link", { name: "Fonte" })).toHaveAttribute("href", "https://www.istat.it/sistema-informativo-6/bilancio-demografico-mensile-settembre-2026/");
    const edition = within(row).getByText("Ultimo aggiornamento").nextElementSibling;
    expect(edition).toHaveTextContent(/^17 dic 2026$/);
    expect(row.querySelector(".src-checked")).toHaveTextContent(/1 gen 2027, 20:34/);
    expect(within(row).getByRole("link", { name: "Apri nella piattaforma" })).toHaveAttribute("href", "/opendata?tema=population-society&dataset=lamezia-demographic-trend");
  });
  it("shows ISTAT STR as a separate verified copy with its unresolved definitive status", () => {
    window.history.replaceState(null,"","/stato-monitoraggio");
    render(<StatoMonitoraggio />);
    const row=screen.getByRole("heading",{name:/residenti stranieri per età e sesso \(STR\)/}).closest("article")!;
    expect(within(row).getByText(/5\.752.*definitivo non attestato.*P03 non riuscito/)).toBeVisible();
    expect(within(row).queryByText("Aggiornata")).toBeNull();
    fireEvent.click(within(row).getByRole("heading"));
    expect(within(row).getByRole("link",{name:"Fonte"})).toHaveAttribute("href","https://demo.istat.it/app/?a=2026&i=STR&l=it");
    expect(within(row).getByText("Ultimo aggiornamento").nextElementSibling).toHaveTextContent("Non ancora disponibile");
  });
  it("shows the IDISE source with explicit regional edition and limited area coverage", () => {
    window.history.replaceState(null,"","/stato-monitoraggio");render(<StatoMonitoraggio />);
    const row=screen.getByRole("heading",{name:/aree di disagio socio-economico/}).closest("article")!;
    expect(within(row).getByText(/2023: 2 aree, 15 sezioni/)).toBeVisible();
    fireEvent.click(within(row).getByRole("heading"));
    expect(within(row).getByText("Ultimo aggiornamento").nextElementSibling).toHaveTextContent(/^28 ott 2026$/);
    expect(within(row).getByRole("link",{name:"Apri nella piattaforma"})).toHaveAttribute("href","/opendata?dataset=istat-census-sections-lamezia-2023#idise-2023");
    expect(within(row).getByRole("link",{name:"Fonte"})).toHaveAttribute("href","https://www.istat.it/comunicato-stampa/dati-disagio-socio-economico-livello-sub-comunale-idise/");
  });
  it("shows the IDISE benchmark file date independently from the area release", () => {
    window.history.replaceState(null,"","/stato-monitoraggio");render(<StatoMonitoraggio />);
    const row=screen.getByRole("heading",{name:/indicatori comunali, provinciali e regionali di disagio/}).closest("article")!;
    expect(within(row).getByText(/2023: nove indicatori elementari/)).toBeVisible();
    fireEvent.click(within(row).getByRole("heading"));
    expect(within(row).getByText("Ultimo aggiornamento").nextElementSibling).toHaveTextContent(/^9 dic 2026$/);
    expect(within(row).getByRole("link",{name:"Apri nella piattaforma"})).toHaveAttribute("href","/opendata?dataset=istat-census-sections-lamezia-2023#idise-confronto");
    expect(within(row).getByRole("link",{name:"Fonte"})).toHaveAttribute("href","https://www.istat.it/wp-content/uploads/2026/10/Indicatori_per_comune_2023_reg_prov-9dicembre2026.xlsx");
  });
  it("reveals two distinct ISPRA sources with their exact evidence and platform anchors", () => {
    window.history.replaceState(null,"","/stato-monitoraggio");
    render(<StatoMonitoraggio />);
    const rows = [
      { title: /Catasto dei rifiuti comunali/, date: /16 dic 2026/, edition: /^15 dic 2026$/, anchor: "#waste-collection-data" },
      { title: /Rapporto Rifiuti Urbani/, date: /2 gen 2027/, edition: /^15 dic 2026$/, anchor: "#waste-territorial-comparison" },
    ];
    for (const item of rows) {
      const row = screen.getByRole("heading", {name:item.title}).closest("article")!;
      expect(row.querySelector(".src-checked")).toHaveTextContent(item.date);
      fireEvent.click(within(row).getByRole("heading"));
      expect(within(row).getByText("Ultimo aggiornamento").nextElementSibling).toHaveTextContent(item.edition);
      expect(within(row).getByRole("link",{name:"Fonte"})).toHaveAttribute("href",expect.stringMatching(/^https:/));
      expect(within(row).getByRole("link",{name:"Apri nella piattaforma"})).toHaveAttribute("href","/opendata?tema=climate-territory"+item.anchor);
    }
    fireEvent.change(screen.getByRole("searchbox"), {target:{value:"ISPRA"}});
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });
  it("shows MIMIT edition as the latest saved evidence, not as the time of a check, and links the archive",()=>{
    window.history.replaceState(null,"","/stato-monitoraggio");
    render(<StatoMonitoraggio/>);
    const heading=screen.getByRole("heading",{name:"MIMIT — prezzi giornalieri dei carburanti"});
    const row=heading.closest("article")!;
    expect(within(row).getByText("Ultima evidenza")).toBeVisible();
    const evidenceDate=new Intl.DateTimeFormat("it-IT",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(fuelDaily.date));
    expect(row.querySelector(".src-checked")).toHaveTextContent(evidenceDate);
    fireEvent.click(heading);
    expect(within(row).getByText(/data e ora dell’ultimo tentativo non sono attestate/)).toBeVisible();
    const edition=new Intl.DateTimeFormat("it-IT",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(fuelDaily.date));
    expect(within(row).getByText("Ultimo aggiornamento").nextElementSibling).toHaveTextContent(edition);
    expect(within(row).getByRole("link",{name:"Apri nella piattaforma"})).toHaveAttribute("href","/opendata/carburanti");
    expect(within(row).getByRole("link",{name:"Fonte"})).toHaveAttribute("href",expect.stringContaining("www.mimit.gov.it"));
  });
  it("shows the OpenCUP acquisition balance before expanding its source row", () => {
    window.history.replaceState(null, "", "/stato-monitoraggio");
    render(<StatoMonitoraggio />);
    const heading = screen.getByRole("heading", { name: /progetti PNRR/ });
    const row = heading.closest("article")!;
    const { coverage } = pnrr;
    expect(within(row).getByText(`OpenCUP: ${coverage.projects_with_opencup_fresh} aggiornati · ${coverage.projects_with_opencup_stale} conservati non aggiornati · ${coverage.projects_pending_opencup} in attesa.`)).toBeVisible();
    if (!pnrrVerificationFor(pnrr)) expect(within(row).getByText("Ultima evidenza")).toBeVisible();
    expect(row.querySelector("details")).not.toHaveAttribute("open");
  });
  it("shows the airport integrity-only limitation before opening its row", () => {
    window.history.replaceState(null, "", "/stato-monitoraggio");
    render(<StatoMonitoraggio />);
    const row = screen.getByRole("heading", { name: /traffico aeroportuale mensile/ }).closest("article")!;
    const series = LAMEZIA_OPEN_DATA_SERIES_BY_ID.get("lamezia-air-traffic-monthly");
    if (series?.source_check_status === "integrity_only") {
      expect(within(row).getByText("Verifica d’integrità della copia; controllo diretto della fonte non attestato.")).toBeVisible();
      expect(within(row).queryByText("Aggiornata")).toBeNull();
    }
    expect(within(row).getByText("Ultima evidenza")).toBeVisible();
    expect(row.querySelector("details")).not.toHaveAttribute("open");
  });
  it("labels the freshness index as an evidence score, not a count of recent checks", () => {
    window.history.replaceState(null, "", "/stato-monitoraggio");
    render(<StatoMonitoraggio />);
    expect(screen.getByText("Indice di freschezza")).toBeVisible();
    expect(screen.queryByText("Controlli recenti")).toBeNull();
    expect(screen.getByText(/Evidenza più recente/)).toBeVisible();
    fireEvent.click(screen.getByText(/Come leggere gli stati e le percentuali/));
    expect(screen.getByText(/non è la percentuale delle fonti consultate/i)).toBeVisible();
  });
  for (const [path, Page] of [
    ["/fonti-dati", FontiDati],
    ["/stato-monitoraggio", StatoMonitoraggio],
  ] as const) {
    it(`keeps ${path} accessible`, async () => {
      window.history.replaceState(null, "", path);
      const { container } = render(<Page />);
      const { violations } = await axe.run(container, {
        rules: { "color-contrast": { enabled: false } },
      });
      expect(
        violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => ({ id: v.id, help: v.help, html: v.nodes[0].html })),
      ).toEqual([]);
    }, 15000);
  }
});
