import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ALBO_OPERATIONAL_STATUS } from "@/data/alboStatus";
import { JCITYGOV_ALBO_OFFICIAL_URL, MUNICIPAL_ALBO_PAGE } from "@/lib/jcitygovAlboSnapshot";
import { StatoMonitoraggio } from "@/pages/StatoMonitoraggio";
import { renderPage } from "./pages-harness";

describe("Albo Pretorio source status surface", () => {
  it("renders source, update, verification, counts, limits and official disclaimer", () => {
    renderPage(StatoMonitoraggio);

    const heading = screen.getByRole("heading", {
      name: /Albo Pretorio.*archivio storico/,
    });
    const section = heading.closest("section");

    expect(section).not.toBeNull();

    const panel = within(section as HTMLElement);

    expect(panel.getByText("Fonte")).toBeInTheDocument();
    expect(panel.getByText(ALBO_OPERATIONAL_STATUS.source)).toBeInTheDocument();
    expect(panel.getByText("Data della rilevazione storica")).toBeInTheDocument();
    expect(panel.queryByText("Prossimo controllo")).not.toBeInTheDocument();
    expect(panel.getByText("Verifica")).toBeInTheDocument();
    expect(panel.getByText("Fonte ufficiale acquisita")).toBeInTheDocument();
    expect(
      panel.getByRole("link", { name: /Fonte Tinnvision/i }),
    ).toHaveAttribute("href", ALBO_OPERATIONAL_STATUS.source_url);

    const currentHeading = screen.getByRole("heading", {
      name: "Albo corrente",
    });
    expect(currentHeading.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const currentPanel = within(currentHeading.closest("section")!);
    expect(currentPanel.getByRole("link", { name: "Consulta gli atti in pubblicazione" }))
      .toHaveAttribute("href", JCITYGOV_ALBO_OFFICIAL_URL);
    expect(currentPanel.getByRole("link", { name: "Informazioni e archivi del Comune" }))
      .toHaveAttribute("href", MUNICIPAL_ALBO_PAGE);
    expect(currentPanel.queryByText("Acquisiti")).not.toBeInTheDocument();

    for (const label of [
      "Acquisiti",
      "Nuovi",
      "Modificati",
      "Rimossi",
      "Pubblicabili",
      "Minimizzati",
      "Solo metadato",
      "Esclusi",
    ]) {
      expect(panel.getByText(label)).toBeInTheDocument();
    }

    for (const limit of ALBO_OPERATIONAL_STATUS.known_limits) {
      expect(panel.getByText(limit)).toBeInTheDocument();
    }

    expect(
      panel.getByText(/non sostituisce l'Albo Pretorio ufficiale/i),
    ).toBeInTheDocument();
  });

  it("shows complete Open Data coverage, status reasons and evidence history", () => {
    renderPage(StatoMonitoraggio);

    const coverageHeading = screen.getByRole("heading", {
      name: "Copertura del catalogo Open Data",
    });
    const coverage = coverageHeading.closest("section");
    expect(coverage).not.toBeNull();

    const panel = within(coverage as HTMLElement);
    expect(panel.getByText(/10 dei 10 dataset pubblicati/i)).toBeInTheDocument();
    expect(panel.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100",
    );

    expect(
      screen.getAllByText(/cadenza tecnica|manifest versionato/i).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/Cronologia evidenze \(/i).length,
    ).toBeGreaterThan(0);
  });
});
