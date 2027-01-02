import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PopulationBirthCountryPanel } from "@/components/demographics/PopulationBirthCountryPanel";
import reference from "@/data/generated/lameziaIstatRcs2026.json";
import population from "@/data/generated/lameziaIstatPopulationStructureReference.json";

const payload = {
  geography: { code: "079160", name: "Lamezia Terme", level: "municipality" },
  period: "2025",
  availablePeriods: ["2002", "2024", "2025"],
  sourceStatus: "final",
  counts: {
    population: 1000,
    bornInItaly: 600,
    bornAbroad: 400,
    bornAbroadShare: 40,
    male: 490,
    female: 510,
  },
  topBirthCountries: [
    { code: "201", name: "Albania", total: 150, male: 80, female: 70, shareOfBornAbroad: 37.5 },
    { code: "235", name: "Romania", total: 100, male: 45, female: 55, shareOfBornAbroad: 25 },
  ],
  quality: { sourceCountryTotal: 1000, independentPopulation: 1000, coverageDifference: 0 },
  history: [
    { period: "2002", population: 900, bornInItaly: 700, bornAbroad: 200, bornAbroadShare: 22.2, sourceStatus: "reconstructed", coverageDifference: 0 },
    { period: "2024", population: 980, bornInItaly: 600, bornAbroad: 380, bornAbroadShare: 38.8, sourceStatus: "final", coverageDifference: 0 },
    { period: "2025", population: 1000, bornInItaly: 600, bornAbroad: 400, bornAbroadShare: 40, sourceStatus: "final", coverageDifference: 0 },
  ],
  sourceDataset: "RCS_birth_2025",
  source: { name: "ISTAT", dataset: "RCS – Paese di nascita", url: "https://demo.istat.it", bulkUrl: "https://demo.istat.it/data/rcs/Dati_RCS.zip" },
  methodology: {
    birthplace: "Il paese di nascita è distinto dalla cittadinanza.",
    referencePeriod: "Popolazione al 1 gennaio.",
    temporalBreak: "2002–2018 ricostruito; dal 2019 fonte censuaria.",
    countryDetail: "Singolo paese di nascita.",
    coverage: "Quadratura con popolazione indipendente.",
    citizenshipCross: "Nessun incrocio cittadinanza × paese di nascita viene ricostruito.",
  },
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("PopulationBirthCountryPanel", () => {
  it("renders country-of-birth measures without presenting them as citizenship", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => payload });
    vi.stubGlobal("fetch", fetchMock);

    render(<PopulationBirthCountryPanel />);

    expect(
      await screen.findByRole("heading", { name: "Dove sono nati i residenti" }),
    ).toBeInTheDocument();
    const abroadCard = screen.getByText("Nati all'estero").parentElement;
    expect(abroadCard).not.toBeNull();
    expect(within(abroadCard as HTMLElement).getByText("400")).toBeInTheDocument();
    expect(screen.getByText("40%")).toBeInTheDocument();
    expect(screen.getByText("Albania")).toBeInTheDocument();
    expect(screen.getByText(/Nessun incrocio cittadinanza × paese di nascita/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/demographics/birthplace");
  });

  it("shows the independently reconciled 2026 RCS copy when the API fails", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    vi.stubGlobal("fetch", fetchMock);
    render(<PopulationBirthCountryPanel />);
    const copy = await screen.findByRole("region", { name: /Paese di nascita · 1° gennaio 2026/ });
    expect(within(copy).getByText("6.662")).toBeInTheDocument();
    expect(within(copy).getByText("60.358")).toBeInTheDocument();
    expect(within(copy).getByText("67.020")).toBeInTheDocument();
    expect(within(copy).getByText("9,9% dei residenti")).toBeInTheDocument();
    expect(within(copy).getByText(/Stato definitivo non attestato/)).toBeInTheDocument();
    expect(within(copy).getByText(/non indica la cittadinanza/)).toBeInTheDocument();
    expect(within(copy).getByRole("link", { name: /Fonte ISTAT/ })).toHaveAttribute("href", reference.source.url);
    expect(within(copy).getByRole("link", { name: "CC BY 4.0" })).toHaveAttribute("href", reference.source.licenceUrl);
    expect(screen.queryByLabelText("Anno dei dati sul paese di nascita")).not.toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  });

  it("reveals the lazily mounted RCS section for its shared fragment", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    const oldUrl = window.location.href;
    const original = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
    const scroll = vi.fn();
    Object.defineProperty(Element.prototype, "scrollIntoView", {configurable: true, value: scroll});
    try {
      window.history.replaceState(null, "", "#paese-nascita");
      render(<PopulationBirthCountryPanel />);
      await waitFor(() => expect(scroll).toHaveBeenCalledWith({block:"start",behavior:"instant"}));
      expect(scroll.mock.instances[0]).toBe(screen.getByRole("region", {name:/Paese di nascita · 1° gennaio 2026/}));
    } finally {
      window.history.replaceState(null, "", oldUrl);
      if(original) Object.defineProperty(Element.prototype, "scrollIntoView", original);
      else Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    }
  });

  it("realigns late sheet layout once and stops as soon as the reader interacts", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    const oldUrl = window.location.href;
    const original = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
    const scroll = vi.fn();
    const disconnect = vi.fn();
    let resize: () => void = () => {};
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) { resize = callback; }
      observe() {}
      disconnect() { disconnect(); }
    });
    Object.defineProperty(Element.prototype, "scrollIntoView", {configurable: true, value: scroll});
    try {
      window.history.replaceState(null, "", "#paese-nascita");
      render(<div className="ds-body"><PopulationBirthCountryPanel /></div>);
      await waitFor(() => expect(scroll).toHaveBeenCalledTimes(1));
      resize();
      await waitFor(() => expect(scroll).toHaveBeenCalledTimes(2));
      window.dispatchEvent(new Event("wheel"));
      expect(disconnect).toHaveBeenCalled();
      resize();
      await new Promise(resolve=>window.requestAnimationFrame(resolve));
      expect(scroll).toHaveBeenCalledTimes(2);
    } finally {
      window.history.replaceState(null, "", oldUrl);
      if(original) Object.defineProperty(Element.prototype, "scrollIntoView", original);
      else Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    }
  });

  it("retains the newer verified copy next to an older available archive, not as the same period", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => payload }));
    render(<PopulationBirthCountryPanel />);
    await screen.findByRole("heading", { name: "Dove sono nati i residenti" });
    expect(screen.getByRole("region", { name: /Paese di nascita · 1° gennaio 2026/ })).toHaveAttribute("id", "paese-nascita");
    expect(screen.getByRole("region", { name: "Dove sono nati i residenti" })).toHaveAttribute("id", "paese-nascita-archivio");
  });

  it("keeps the fixed copy distinct from the sex-age data and reconciles the independent population", () => {
    expect(reference.source.revisionStatus).toBe("unspecified");
    expect(reference.source.editionDate).toBeNull();
    expect(reference.source.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(reference.counts.population).toBe(population.counts.total);
    expect(reference.counts.male).toBe(population.counts.male);
    expect(reference.counts.female).toBe(population.counts.female);
    expect(reference.counts.bornAbroad + reference.counts.bornInItaly).toBe(reference.counts.population);
    expect(reference.coverageDifference).toBe(0);
    expect(reference.topBirthCountries.every(row => row.total >= 5)).toBe(true);
    expect(reference.topBirthCountries.map(row=>row.total)).toEqual([1676,632,573,489,272]);
  });

  it("requests a selected historical period", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => payload });
    vi.stubGlobal("fetch", fetchMock);

    render(<PopulationBirthCountryPanel />);
    await screen.findByRole("heading", { name: "Dove sono nati i residenti" });
    fireEvent.change(screen.getByLabelText("Anno dei dati sul paese di nascita"), {
      target: { value: "2002" },
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        "/api/demographics/birthplace?period=2002",
      );
    });
  });
});
