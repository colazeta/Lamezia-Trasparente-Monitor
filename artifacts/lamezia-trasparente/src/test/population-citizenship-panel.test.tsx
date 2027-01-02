import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PopulationCitizenshipPanel } from "@/components/demographics/PopulationCitizenshipPanel";
import reference from "@/data/generated/lameziaIstatRcsCitizenship2026.json";
import str from "@/data/generated/lameziaIstatStr2026.json";
import posas from "@/data/generated/lameziaIstatPopulationStructureReference.json";

const payload = {
  geography: { code: "079160", name: "Lamezia Terme", level: "municipality" },
  period: "2025",
  availablePeriods: ["2002", "2019", "2024", "2025"],
  sourceStatus: "final",
  counts: {
    population: 67000,
    foreign: 6000,
    italian: 61000,
    foreignShare: 9,
  },
  foreignAgeBands: [
    { key: "0-14", count: 1200, shareOfForeign: 20 },
    { key: "15-64", count: 4500, shareOfForeign: 75 },
    { key: "65+", count: 300, shareOfForeign: 5 },
  ],
  history: [
    {
      period: "2002",
      population: 69000,
      foreign: 2070,
      foreignShare: 3,
      sourceStatus: "reconstructed",
    },
    {
      period: "2019",
      population: 68000,
      foreign: 4760,
      foreignShare: 7,
      sourceStatus: "final",
    },
    {
      period: "2024",
      population: 67300,
      foreign: 5720,
      foreignShare: 8.5,
      sourceStatus: "final",
    },
    {
      period: "2025",
      population: 67000,
      foreign: 6000,
      foreignShare: 9,
      sourceStatus: "final",
    },
  ],
  citizenshipDetail: {
    period: "2024",
    availablePeriods: ["2019", "2020", "2021", "2022", "2023", "2024"],
    topCountries: [
      {
        code: "RO",
        name: "Romania",
        total: 1200,
        male: 540,
        female: 660,
        shareOfForeign: 21,
      },
      {
        code: "UA",
        name: "Ucraina",
        total: 700,
        male: 280,
        female: 420,
        shareOfForeign: 12.2,
      },
    ],
    countryLeafTotal: 5690,
    foreignTotal: 5720,
    coverageDifference: 30,
  },
  source: {
    name: "ISTAT",
    foreignDataset: "29_7_DF_DCIS_POPSTRRES1_20",
    citizenshipDataset: "29_317_DF_DCIS_POPSTRCIT1_20",
    url: "https://esploradati.istat.it",
  },
  methodology: {
    citizenship:
      "Per popolazione straniera si intendono i residenti con cittadinanza non italiana.",
    referencePeriod: "Consistenze al 1° gennaio.",
    temporalBreak:
      "Il tratto 2002–2018 è ricostruito; dal 2019 usa il Censimento permanente.",
    countryDetail:
      "Il dettaglio per singola cittadinanza usa il dataflow ISTAT dal 2019.",
    coverage:
      "La somma dei singoli paesi è confrontata con il totale indipendente dei residenti stranieri.",
    birthplace:
      "Il paese di nascita non è inferito dalla cittadinanza e sarà una serie autonoma.",
  },
} as const;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("PopulationCitizenshipPanel", () => {
  it("keeps citizenship distinct from birthplace and shows coverage-aware country detail", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => payload,
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<PopulationCitizenshipPanel />);

    expect(
      await screen.findByRole("heading", {
        name: "Cittadinanza e presenza straniera",
      }),
    ).toBeInTheDocument();

    const foreignCard = screen.getByText("Cittadini stranieri").parentElement;
    const shareCard = screen.getByText("Incidenza").parentElement;
    const deltaCard = screen.getByText("Variazione dal primo anno").parentElement;
    expect(foreignCard).not.toBeNull();
    expect(shareCard).not.toBeNull();
    expect(deltaCard).not.toBeNull();
    expect(foreignCard).toHaveTextContent("6.000");
    expect(shareCard).toHaveTextContent("9%");
    expect(deltaCard).toHaveTextContent("+6 p.p.");
    expect(deltaCard).toHaveTextContent(/incidenza 2025 rispetto al 2002/i);

    const countriesTitle = screen.getByText("Principali cittadinanze");
    const countriesCard = countriesTitle.closest("div.rounded-xl");
    expect(countriesCard).not.toBeNull();
    expect(countriesCard).toHaveTextContent("Dettaglio disponibile per il 2024");
    expect(within(countriesCard as HTMLElement).getByText("Romania")).toBeInTheDocument();
    expect(within(countriesCard as HTMLElement).getByText("Ucraina")).toBeInTheDocument();
    expect(countriesCard).toHaveTextContent(
      /differenza tra la somma dei paesi e il totale degli stranieri: 30/i,
    );

    expect(document.body).toHaveTextContent(/paese di nascita/i);
    expect(document.body).toHaveTextContent(
      /non è inferito dalla cittadinanza/i,
    );
    expect(fetchMock).toHaveBeenCalledWith("/api/demographics/citizenship");
  });

  it("shows the distinct verified 2026 citizenship copy when the API fails", async () => {
    const fetchMock=vi.fn().mockResolvedValue({ok:false,status:503});vi.stubGlobal("fetch",fetchMock);
    render(<PopulationCitizenshipPanel />);
    const copy=await screen.findByRole("region",{name:/Cittadinanza · 1° gennaio 2026/});
    for(const text of ["5.752","61.268","67.020","8,6% dei residenti"]) expect(within(copy).getByText(text)).toBeInTheDocument();
    expect(within(copy).getByText(/Stato definitivo non attestato/)).toBeInTheDocument();
    expect(within(copy).getByText(/non indica il paese di nascita/)).toBeInTheDocument();
    expect(within(copy).getByRole("link",{name:/Fonte ISTAT/})).toHaveAttribute("href",reference.source.url);
    expect(within(copy).getByRole("link",{name:"CC BY 4.0"})).toHaveAttribute("href",reference.source.licenceUrl);
    expect(screen.queryByLabelText("Anno dei dati di cittadinanza")).not.toBeInTheDocument();
    await waitFor(()=>expect(fetchMock).toHaveBeenCalledTimes(1));
  });

  it("keeps the newer citizenship ranking distinct from an older historic API edition", async () => {
    vi.stubGlobal("fetch",vi.fn().mockResolvedValue({ok:true,json:async()=>payload}));render(<PopulationCitizenshipPanel />);
    await screen.findByRole("heading",{name:"Cittadinanza e presenza straniera"});
    expect(screen.getByRole("region",{name:/Cittadinanza · 1° gennaio 2026/})).toHaveAttribute("id","cittadinanza");
    expect(screen.getByRole("region",{name:"Cittadinanza e presenza straniera"})).toHaveAttribute("id","cittadinanza-archivio");
  });

  it("checks 2026 country coverage against distinct STR and POSAS source totals",()=>{
    expect(reference.source.revisionStatus).toBe("unspecified");expect(reference.source.editionDate).toBeNull();
    expect(reference.counts.population).toBe(posas.counts.total);expect(reference.counts.foreign).toBe(str.total.total);
    expect(reference.counts.foreignMale).toBe(str.total.male);expect(reference.counts.foreignFemale).toBe(str.total.female);
    expect(reference.counts.italian+reference.counts.foreign).toBe(reference.counts.population);
    expect(reference.topCountries.map(x=>x.total)).toEqual([1855,715,572,456,355]);
    expect(reference.topCountries.every(x=>x.total>=5)).toBe(true);
  });

  it("requests the selected historical year without conflating the latest alias", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => payload,
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<PopulationCitizenshipPanel />);
    await screen.findByRole("heading", {
      name: "Cittadinanza e presenza straniera",
    });

    fireEvent.change(screen.getByLabelText("Anno dei dati di cittadinanza"), {
      target: { value: "2019" },
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        "/api/demographics/citizenship?period=2019",
      );
    });
  });
});
