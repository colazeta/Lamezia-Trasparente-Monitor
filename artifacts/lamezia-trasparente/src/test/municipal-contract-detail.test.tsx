import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Journey } from "@/lib/contractJourney";
import { JCITYGOV_ALBO_OFFICIAL_URL } from "@/lib/jcitygovAlboSnapshot";
import { ContractStoryline } from "@/pages/ContractStoryline";
import { ContractTrail } from "@/pages/contracts/ContractTrail";
import { MunicipalRecord } from "@/pages/contracts/MunicipalRecord";

const generatedAt = "2026-04-04T12:00:00.000Z";
const pdf =
  "/data/public/albo/documents/2025/" + "f".repeat(64) + ".pdf#page=5";
const journey: Journey = {
  id: 1,
  headline: "Mensa scolastica",
  method: "Procedura aperta",
  outcome: "AGGIUDICATA",
  awardAmount: 1200,
  anacTitle: "Servizio mensa per le scuole",
  acts: [
    {
      label: "Liquidazione",
      provider: "jcitygov",
      number: "2026/27",
      date: "2026-04-01",
      published: "2026-04-03",
      expires: "2026-04-18",
    },
    {
      label: "Affidamento",
      provider: "archive",
      number: "2025/90",
      date: "2025-03-15",
      url: pdf,
    },
  ],
  events: [
    { source: "Albo 2025/90", date: "2025-03-15", kinds: ["award"], url: pdf },
    { source: "ANAC · Esecuzione", date: "2025-04-02", kinds: ["signature"] },
    {
      source: "Albo 2026/27",
      date: "2026-04-01",
      kinds: ["liquidation"],
      url: JCITYGOV_ALBO_OFFICIAL_URL,
    },
  ],
};

let current = journey;
let supplier = "Non disponibile";
let tender: number | null = 1800;

vi.mock("@/lib/useContractIndex", () => ({
  useContractIndex: () => ({
    generatedAt,
    refs: { B123456780: { tender } },
    observation: {
      journeys: { B123456780: current },
      awardsAt: generatedAt,
      executionAt: generatedAt,
    },
  }),
}));
vi.mock("@workspace/api-client-react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@workspace/api-client-react")>()),
  useGetContractsFeedStatus: () => ({ data: { lastUpdatedAt: generatedAt } }),
  useListMonitoringReports: () => ({ data: [] }),
  useGetContractStoryline: () => ({
    data: {
      contract: {
        id: 1,
        cig: "B123456780",
        title: "Liquidazione · Mensa scolastica",
        supplier,
        procedureType: "Non determinabile dagli atti pubblici collegati",
        amount: 0,
      },
      indicators: { status: "in_corso" },
      timeline: [],
    },
  }),
}));

afterEach(() => {
  current = journey;
  supplier = "Non disponibile";
  tender = 1800;
  vi.useRealTimers();
});

describe("Contract detail by spending and process", () => {
  it("shows the subject, spending and last documented step before the individual sources", () => {
    window.history.replaceState(null, "", "/contratti/1");
    render(<ContractStoryline />);
    const header = screen.getByRole("banner");
    expect(header).toHaveTextContent("Scuola e infanzia");
    expect(header).toHaveTextContent("Servizi");
    expect(header).toHaveTextContent(journey.headline!);
    expect(header).not.toHaveTextContent(/Albo|ANAC/);
    const summary = screen.getByRole("region", {
      name: "Spesa e ultimo passaggio",
    });
    expect(summary).toHaveTextContent(/Aggiudicazione1\.?200\s€/);
    expect(summary).toHaveTextContent(/Valore del lotto1\.?800\s€/);
    expect(summary).toHaveTextContent("Procedura aperta");
    expect(summary).toHaveTextContent("OperatoreNon indicato");
    expect(summary).toHaveTextContent(/non attestano un pagamento/);
    expect(summary).toHaveTextContent("mercoledì 1 aprile 2026");
    expect(summary).toHaveTextContent("Liquidazione");
    expect(summary).toHaveTextContent("Esecuzione");
    expect(summary).not.toHaveTextContent(/Albo|ANAC/);
    expect(screen.queryByText("Confronto con ANAC")).toBeNull();
  });

  it("uses the same summary when no municipal act is linked, without treating the lot as an award", () => {
    current = {
      ...journey,
      headline: "Mensa scolastica (ANAC)",
      acts: [],
      awardAmount: undefined,
      outcome: null,
      events: [
        { source: "ANAC · CIG", kinds: ["publication"], date: "2025-02-01" },
      ],
    };
    supplier = "Cooperativa scolastica";
    window.history.replaceState(null, "", "/contratti/1");
    render(<ContractStoryline />);
    expect(
      screen.getByRole("heading", { name: "Mensa scolastica" }),
    ).toBeVisible();
    const summary = screen.getByRole("region", {
      name: "Spesa e ultimo passaggio",
    });
    expect(summary).toHaveTextContent("AggiudicazioneImporto non disponibile");
    expect(summary).toHaveTextContent(/Valore del lotto1\.?800\s€/);
    expect(summary).toHaveTextContent("Cooperativa scolastica");
    expect(summary).toHaveTextContent("sabato 1 febbraio 2025");
    expect(summary).not.toHaveTextContent(/Albo|ANAC/);
    expect(screen.getByText("Scheda ANAC")).not.toBeVisible();
    expect(
      screen.getByRole("group", { name: "Filtra la storia per fase" }),
    ).toBeVisible();
  });

  it("states a cancelled outcome and missing dates without inventing spending", () => {
    current = { id: 1, method: null, outcome: "DESERTA", events: [] };
    tender = null;
    window.history.replaceState(null, "", "/contratti/1");
    render(<ContractStoryline />);
    const summary = screen.getByRole("region", {
      name: "Spesa e ultimo passaggio",
    });
    expect(summary).toHaveTextContent("Esito senza aggiudicazione");
    expect(summary).toHaveTextContent("Data non disponibile");
    expect(summary).toHaveTextContent("ProceduraNon indicata");
    expect(summary).not.toHaveTextContent(/€|pagamento/);
  });

  it("preserves publication windows, document links and attribution on demand", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-04-18T21:59:00Z"));
    window.history.replaceState(null, "", "/contratti/1");
    render(<ContractStoryline />);
    expect(screen.getByText("Documenti e riferimenti")).not.toBeVisible();
    fireEvent.click(screen.getByText("Dati tecnici, identificativi e fonti"));
    const section = within(
      screen.getByRole("region", { name: "Documenti e riferimenti" }),
    );
    expect(section.getByText("mercoledì 1 aprile 2026")).toBeInTheDocument();
    expect(section.getByText(/dal 3 apr 2026 al 18 apr 2026/)).toBeVisible();
    expect(
      section.getByRole("link", {
        name: /Cerca nell’Albo · Pubblicazione 2026\/27/,
      }),
    ).toHaveAttribute("href", JCITYGOV_ALBO_OFFICIAL_URL);
    expect(section.getByRole("link", { name: "Scheda ANAC" })).toHaveAttribute(
      "href",
      expect.stringContaining("?cig=B123456780"),
    );
    expect(section.getByText(/Servizio mensa per le scuole/)).toBeVisible();
    expect(section.getByRole("link", { name: /PDF/ })).toHaveAttribute(
      "href",
      pdf,
    );
  });

  it("retains expired references at midnight in Italy without implying a direct document link", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-04-18T22:00:00Z"));
    render(
      <MunicipalRecord
        journey={{
          ...journey,
          events: [],
          method: null,
          outcome: null,
          anacTitle: undefined,
          awardAmount: undefined,
        }}
        anac={null}
      />,
    );
    expect(screen.getByText(/Periodo di pubblicazione concluso/)).toBeVisible();
    expect(screen.getByRole("link", { name: /Apri l’Albo/ })).toHaveAttribute(
      "href",
      JCITYGOV_ALBO_OFFICIAL_URL,
    );
    expect(screen.getByText(/non abbiamo trovato riscontri/)).toBeVisible();
    expect(screen.queryByText("Aggiudicazione")).toBeNull();
  });

  it("shows every source for the selected phase and restores the entire chronology", () => {
    render(<ContractTrail journey={journey} cig="B123456780" />);
    const button = (name: RegExp) => screen.getByRole("button", { name });
    expect(screen.queryByRole("group", { name: /per fonte/ })).toBeNull();
    expect(
      screen.queryByRole("button", { name: /Solo Albo|Solo ANAC/ }),
    ).toBeNull();
    expect(button(/^Esito e stipula/)).toHaveTextContent("2 riscontri");
    fireEvent.click(button(/^Esito e stipula/));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Albo 2025/90" })).toHaveAttribute(
      "href",
      pdf,
    );
    expect(screen.getByText(/ANAC · Esecuzione/)).toBeVisible();
    fireEvent.click(button(/^Esecuzione/));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Liquidazione" })).toBeVisible();
    expect(button(/^Esecuzione/)).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button(/^Tutta la storia/));
    expect(button(/^Tutta la storia/)).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});
