import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import type { DemographicHouseholdsResponse } from "@workspace/api-client-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PopulationHouseholdsPanel } from "@/components/demographics/PopulationHouseholdsPanel";

const payload: DemographicHouseholdsResponse = {
  geography: { code: "079160", name: "Lamezia Terme", level: "municipality" },
  period: "2025",
  availablePeriods: ["2021", "2022", "2023", "2024", "2025"],
  sourceStatus: "final",
  counts: {
    households: 28600,
    householdPopulation: 65600,
    averageHouseholdSize: 2.29,
    totalPopulation: 67500,
    householdPopulationShare: 97.2,
  },
  changeFromFirst: {
    firstPeriod: "2021",
    householdsAbsolute: 900,
    householdsPercent: 3.2,
    averageHouseholdSize: -0.08,
  },
  history: [
    {
      period: "2021",
      households: 27700,
      householdPopulation: 65650,
      averageHouseholdSize: 2.37,
      sourceStatus: "final",
      totalPopulation: 67400,
    },
    {
      period: "2025",
      households: 28600,
      householdPopulation: 65600,
      averageHouseholdSize: 2.29,
      sourceStatus: "final",
      totalPopulation: 67500,
    },
  ],
  quality: {
    publishedAverageHouseholdSize: 2.29,
    derivedAverageHouseholdSize: 2.294,
    averageDifference: -0.004,
    flags: ["derived_from_p02_release"],
  },
  composition: {
    schemaVersion: 1,
    referenceYear: 2023,
    municipality: { name: "Lamezia Terme", istatCode: "079160" },
    totalHouseholds: 27591,
    byComponents: [
      { key: "1", sourceField: "PF3", households: 8713, share: 31.6 },
      { key: "2", sourceField: "PF4", households: 7197, share: 26.1 },
      { key: "3", sourceField: "PF5", households: 5369, share: 19.5 },
      { key: "4", sourceField: "PF6", households: 4709, share: 17.1 },
      { key: "5", sourceField: "PF7", households: 1263, share: 4.6 },
      { key: "6+", sourceField: "PF8", households: 340, share: 1.2 },
    ],
    indicators: {
      onePersonHouseholds: 8713,
      onePersonShare: 31.6,
      fivePlusHouseholds: 1603,
      fivePlusShare: 5.8,
    },
    quality: {
      includedRows: 246,
      skippedFictitiousRows: 1,
      incompleteRows: 0,
      componentSum: 27591,
      reconciliationDifference: 0,
      exactReconciliation: true,
    },
    source: {
      institution: "ISTAT",
      dataset: "Dati per sezioni di censimento 2023",
      territorialLevel: "sezione di censimento",
      referenceDate: "2023-12-31",
      sourceUpdateDate: "2026-06-09",
      pageUrl: "https://www.istat.it/notizia/dati-per-sezioni-di-censimento/",
      downloadUrl:
        "https://esploradati.istat.it/databrowser/DWL/PERMPOP/SUBCOM/Dati_regionali_2023.zip",
      archiveFile: "Dati_regionali_2023.zip",
      archiveMember: "Dati_regionali_2023/R18_Calabria_2023_sezioni.xlsx",
      workbookFile: "R18_Calabria_2023_sezioni.xlsx",
      archiveSha256: "a".repeat(64),
      workbookSha256: "b".repeat(64),
      licence: "CC BY 4.0",
    },
  },
  source: {
    name: "ISTAT",
    dataset: "P02",
    url: "https://demo.istat.it/app/?i=P02&l=it",
    projection: "Variabili estratte dalla release P02 archiviata.",
  },
  methodology: {
    household: "La famiglia anagrafica può avere un solo componente.",
    referencePeriod: "Stock al 31 dicembre.",
    averageHouseholdSize:
      "La dimensione media è popolazione residente in famiglia / numero di famiglie.",
    provenance: "La proiezione riusa le release P02 immutabili già archiviate.",
    coverage: "La popolazione in famiglia è distinta dalla convivenza.",
    history: "Sono mostrate solo annualità realmente acquisite.",
    childrenDataset:
      "La distribuzione comunale per figli resta separata perché non è datata.",
    composition:
      "La composizione è una fotografia censuaria 2023 distinta dallo storico.",
    compositionQuality:
      "PF3-PF8 quadrano esattamente con PF1 sui conteggi interi.",
    familyRelationships:
      "La dimensione non consente di inferire coppie, figli o parentela.",
  },
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("PopulationHouseholdsPanel", () => {
  it("renders dated household stocks and keeps the children dataset caveat separate", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => payload,
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<PopulationHouseholdsPanel />);

    expect(
      await screen.findByRole("heading", { name: "Come cambiano le famiglie" }),
    ).toBeInTheDocument();

    const householdsCard = screen.getByText("Famiglie", {
      selector: "p",
    }).parentElement;
    const averageCard = screen.getByText("Componenti medi").parentElement;
    expect(householdsCard).not.toBeNull();
    expect(averageCard).not.toBeNull();
    expect(
      within(householdsCard as HTMLElement).getByText("28.600"),
    ).toBeInTheDocument();
    expect(
      within(averageCard as HTMLElement).getByText("2,29"),
    ).toBeInTheDocument();
    expect(screen.getByText("97,2%")).toBeInTheDocument();
    const composition = screen.getByRole("region", {
      name: "Composizione delle famiglie nel 2023",
    });
    const onePersonCard = within(composition).getByText(
      "Famiglie unipersonali",
    ).parentElement;
    const fivePlusCard = within(composition).getByText(
      "Famiglie con almeno 5 componenti",
    ).parentElement;
    expect(onePersonCard).not.toBeNull();
    expect(fivePlusCard).not.toBeNull();
    expect(
      within(onePersonCard as HTMLElement).getByText("8.713"),
    ).toBeInTheDocument();
    expect(
      within(fivePlusCard as HTMLElement).getByText("1.603"),
    ).toBeInTheDocument();
    expect(within(composition).getByText(/PF3–PF8 = PF1/i)).toBeInTheDocument();
    expect(
      within(composition).getByText(/edizione aggiornata il 9 giugno 2026/i),
    ).toBeInTheDocument();
    expect(
      within(composition).getByText(
        /non consente di inferire coppie, figli o parentela/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/distribuzione comunale per figli resta separata/i),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/demographics/households",
      undefined,
    );
  });

  it("requests the selected historical year", async () => {
    const fetchMock = vi.fn(async (url: string) => ({
      ok: true,
      status: 200,
      json: async () => url.includes("?period=2023") ? {...payload, period: "2023"} : payload,
    }));
    vi.stubGlobal("fetch", fetchMock);

    render(<PopulationHouseholdsPanel />);
    await screen.findByRole("heading", { name: "Come cambiano le famiglie" });

    fireEvent.change(screen.getByLabelText("Anno dei dati sulle famiglie"), {
      target: { value: "2023" },
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        "/api/demographics/households?period=2023",
        undefined,
      );
    });
  });

  it("keeps the verified 2023 composition visible when the annual API is unavailable", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<PopulationHouseholdsPanel />);

    expect(
      await screen.findByRole("heading", { name: "Come cambiano le famiglie" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Serie annuale non disponibile in questa sessione"),
    ).toBeInTheDocument();
    const annualTable = screen.getByRole("table", {
      name: "Famiglie e residenti in famiglia per anno",
    });
    expect(within(annualTable).getAllByRole("row")).toHaveLength(8);
    expect(within(annualTable).getByText("27.913")).toBeInTheDocument();
    expect(within(annualTable).getByText("66.291")).toBeInTheDocument();
    expect(screen.getByText("Copia verificata · 29 dicembre 2026")).toBeInTheDocument();
    const census = screen.getByRole("region", {name: "Composizione delle famiglie nel 2023"});
    const distribution = within(census).getByRole("list", {
      name: /Famiglie di Lamezia Terme per numero di componenti nel 2023/i,
    });
    expect(within(distribution).getAllByRole("listitem")).toHaveLength(6);
    expect(within(census).getByText("27.591")).toBeInTheDocument();
    const one = within(census).getByText("Una persona sola").parentElement;
    const five = within(census).getByText("Cinque persone o più").parentElement;
    expect(within(one as HTMLElement).getByText("8.713")).toBeInTheDocument();
    expect(within(five as HTMLElement).getByText("1.603")).toBeInTheDocument();
    expect(within(census).getByText(/Censimento permanente 2023/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Scarica JSON/i })).toHaveAttribute(
      "download",
      "lamezia-famiglie-componenti-2023.json",
    );
    expect(
      screen.getByRole("link", { name: /Verifica API annuale/i }),
    ).toHaveAttribute("href", "/api/demographics/households");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/demographics/households",
      undefined,
    );
  });
});

it.each([401, 403, 404, 429])("does not display the annual copy after HTTP %s", async (status) => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status }));
  render(<PopulationHouseholdsPanel />);
  await screen.findByText("Serie annuale non disponibile in questa sessione");
  expect(screen.queryByRole("table", { name: "Famiglie e residenti in famiglia per anno" })).not.toBeInTheDocument();
});

it("does not mask invalid JSON with the annual copy", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true, status: 200, json: async () => { throw new SyntaxError("invalid JSON"); },
  }));
  render(<PopulationHouseholdsPanel />);
  await screen.findByText("Serie annuale non disponibile in questa sessione");
  expect(screen.queryByRole("table", { name: "Famiglie e residenti in famiglia per anno" })).not.toBeInTheDocument();
});

it("displays the separate annual copy when transport fails", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
  render(<PopulationHouseholdsPanel />);
  expect(await screen.findByRole("table", { name: "Famiglie e residenti in famiglia per anno" })).toBeInTheDocument();
});


it("rejects a malformed successful payload without showing annual fallback", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true, status: 200, json: async () => ({ unexpected: true }),
  }));
  render(<PopulationHouseholdsPanel />);
  expect(await screen.findByText("Serie annuale non disponibile in questa sessione")).toBeInTheDocument();
  expect(screen.queryByRole("table", {name: "Famiglie e residenti in famiglia per anno"})).not.toBeInTheDocument();
  expect(screen.getByRole("region",{name:"Composizione delle famiglie nel 2023"})).toBeInTheDocument();
});

it("does not display another period as the selected year", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true, status: 200, json: async () => payload,
  }));
  render(<PopulationHouseholdsPanel />);
  await screen.findByRole("heading",{name:"Come cambiano le famiglie"});
  fireEvent.change(screen.getByLabelText("Anno dei dati sulle famiglie"), {target:{value:"2023"}});
  expect(await screen.findByText("Serie annuale non disponibile in questa sessione")).toBeInTheDocument();
  expect(screen.queryByRole("table",{name:"Famiglie e residenti in famiglia per anno"})).not.toBeInTheDocument();
  expect(screen.queryByText("28.600")).not.toBeInTheDocument();
});

it("returns to the latest household year after a failed historical request", async () => {
  const fetchMock = vi.fn(async (url: string) => url.includes("?period=2023")
    ? { ok: false, status: 503 }
    : { ok: true, status: 200, json: async () => payload });
  vi.stubGlobal("fetch", fetchMock);
  render(<PopulationHouseholdsPanel />);
  await screen.findByLabelText("Anno dei dati sulle famiglie");
  fireEvent.change(screen.getByLabelText("Anno dei dati sulle famiglie"), { target: { value: "2023" } });
  await screen.findByText("Serie annuale non disponibile in questa sessione");
  expect(screen.queryByText("28.600")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Torna all’anno più recente" }));
  await screen.findByLabelText("Anno dei dati sulle famiglie");
  expect(fetchMock).toHaveBeenLastCalledWith("/api/demographics/households", undefined);
  expect(screen.getByText("28.600")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Torna all’anno più recente" })).not.toBeInTheDocument();
});
