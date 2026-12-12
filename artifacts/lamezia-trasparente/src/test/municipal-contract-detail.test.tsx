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

vi.mock("@/lib/useContractIndex", () => ({
  useContractIndex: () => ({
    generatedAt,
    refs: { B123456780: { tender: 1800 } },
    observation: {
      journeys: { B123456780: journey },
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
        supplier: "Non disponibile",
        procedureType: "Non determinabile dagli atti pubblici collegati",
        amount: 0,
      },
      indicators: { status: "in_corso" },
      timeline: [],
    },
  }),
}));

afterEach(() => vi.useRealTimers());

describe("Municipal contract detail", () => {
  it("leads with the act date and publication window, then compares national data", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-04-18T21:59:00Z"));
    window.history.replaceState(null, "", "/contratti/1");
    render(<ContractStoryline />);
    const section = within(
      screen.getByRole("region", { name: /Albo pretorio/ }),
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
    expect(section.getByText("Servizio mensa per le scuole")).not.toBeVisible();
    fireEvent.click(section.getByText("Dettagli della procedura ANAC"));
    expect(section.getByText("Servizio mensa per le scuole")).toBeVisible();
    expect(section.getByText(/non attestano un pagamento/)).toBeVisible();
    expect(section.getByText("Apri l’atto (PDF)")).not.toBeVisible();
    fireEvent.click(section.getByText("Un altro atto dell’Albo"));
    expect(section.getByText("Apri l’atto (PDF)")).toBeVisible();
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

  it("intersects phase and source, updates counts and restores the entire chronology", () => {
    render(<ContractTrail journey={journey} cig="B123456780" />);
    const button = (name: RegExp) => screen.getByRole("button", { name });
    fireEvent.click(button(/^Solo Albo/));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(button(/^Esito e stipula/)).toHaveTextContent("1 riscontro");
    fireEvent.click(button(/^Esecuzione/));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Liquidazione" })).toBeVisible();
    fireEvent.click(button(/^Solo ANAC/));
    expect(
      screen.getByText(/Nessun riscontro per questa fase nella fonte/),
    ).toBeVisible();
    expect(button(/^Esecuzione/)).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button(/^Tutta la storia/));
    expect(button(/^Tutte le fonti/)).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});
