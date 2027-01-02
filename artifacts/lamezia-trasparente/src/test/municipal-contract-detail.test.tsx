import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContractReference } from "@/lib/contractIndex";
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
let reference: Partial<ContractReference> = {};
let supplier = "Non disponibile";
let tender: number | null = 1800;
let malformedStoryline: unknown = undefined;
const refetchStoryline = vi.fn();

vi.mock("@/lib/useContractIndex", () => ({
  useContractIndex: () => ({
    generatedAt,
    refs: { B123456780: { tender, ...reference } },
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
    refetch: refetchStoryline,
    data: malformedStoryline !== undefined ? malformedStoryline : {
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
  reference = {};
  malformedStoryline = undefined;
  refetchStoryline.mockClear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("Contract detail by spending and process", () => {
  it.each([
    "<!DOCTYPE html><html>SPA fallback</html>",
    { status: "ok" },
    { contract: { id: 2, title: "wrong record", supplier: "Non disponibile", procedureType: "Altro", amount: 0 }, timeline: [], indicators: { status: "in_corso" } },
    { contract: { id: 1, title: "Contract", supplier: "Non disponibile", procedureType: "Altro", amount: 0 }, timeline: {}, indicators: { status: "in_corso" } },
    { contract: { id: 1, title: "Contract", supplier: "Non disponibile", procedureType: "Altro", amount: 0 }, timeline: [], indicators: { status: "unknown" } },
    null,
  ])("does not crash or claim absence when the endpoint returns a malformed dossier", (response) => {
    window.history.replaceState(null, "", "/contratti/1");
    malformedStoryline = response;
    render(<ContractStoryline />);
    expect(screen.getByRole("heading", { name: "Scheda non disponibile" })).toBeVisible();
    expect(screen.getByText(/Non vuol dire che la scheda non esista/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Torna ai contratti" })).toHaveAttribute("href", "/contratti");
    fireEvent.click(screen.getByRole("button", { name: "Riprova" }));
    expect(refetchStoryline).toHaveBeenCalledOnce();
  });

  it("shows the subject, spending and last documented step before the individual sources", () => {
    window.history.replaceState(null, "", "/contratti/1");
    render(<ContractStoryline />);
    const header = screen.getByRole("banner");
    expect(header).toHaveTextContent("Scuola e infanzia");
    expect(header).toHaveTextContent("Servizi");
    expect(header).toHaveTextContent(journey.headline!);
    expect(header).toHaveTextContent("Servizi (tipo stimato)");
    expect(within(header).queryByRole("tab")).toBeNull();
    const codes = screen.getByRole("region", { name: "Dati di gara" });
    expect(codes).toHaveTextContent("B123456780");
    expect(within(codes).getByText("Non disponibile")).toBeVisible();
    const summary = screen.getByRole("region", {
      name: "Spesa e ultimo passaggio",
    });
    expect(summary).toHaveTextContent(/Aggiudicazione1\.?200\s€/);
    expect(summary).toHaveTextContent(/Valore del lotto1\.?800\s€/);
    expect(summary).toHaveTextContent("Procedura aperta");
    expect(summary).toHaveTextContent("OperatoreNon indicato");
    expect(summary).toHaveTextContent("Il nome non è nell’estratto usato qui");
    expect(summary).toHaveTextContent(/non attestano un pagamento/);
    expect(summary).toHaveTextContent("mercoledì 1 aprile 2026");
    expect(summary).toHaveTextContent("Liquidazione");
    expect(summary).toHaveTextContent("Esecuzione");
    expect(summary).not.toHaveTextContent(/Albo/);
    expect(screen.queryByText("Confronto con ANAC")).toBeNull();
    expect(screen.queryByRole("region", { name: "Da verificare" })).toBeNull();
  });

  it("separates the official contract type, primary and secondary CPVs from the spending category", () => {
    window.history.replaceState(null, "", "/contratti/1");
    current = { ...journey, cup: "C12D23000000001", deadline: "2025-02-20" };
    reference = {
      contractType: "Forniture",
      cpvCode: "55524000-9",
      cpvDescription: "SERVIZI DI RISTORAZIONE SCOLASTICA",
      secondaryCpvs: [
        { code: "55524000" },
        { code: "39160000-1", description: "Arredo scolastico" },
      ],
      tenderId: "1234567",
      lotCount: 3,
      buyerUrl: "https://cmdrc.tuttogare.it/gare/dettaglio.php?codice=123",
      frameworkCig: "A987654321",
      publication: "2025-02-03",
      cui: "F00298170795202500001",
      checkedAt: generatedAt,
      discrepancies: ["I due importi dichiarati differiscono."],
      delegated: true,
    };
    render(<ContractStoryline />);
    const header = screen.getByRole("banner");
    expect(header).toHaveTextContent("Scuola e infanzia");
    expect(header).toHaveTextContent("Forniture");
    expect(header).not.toHaveTextContent("stimato");
    const codes = within(screen.getByRole("region", { name: "Dati di gara" }));
    expect(codes.getByRole("link", { name: /CPV 55524000-9/ })).toHaveAttribute(
      "href",
      "/contratti?q=55524000-9",
    );
    expect(codes.getByText("Servizi di ristorazione scolastica")).toBeVisible();
    expect(codes.getByRole("link", { name: /Gara 1234567/ })).toHaveAttribute(
      "href",
      "/contratti?q=1234567",
    );
    expect(codes.getByText(/3 lotti/)).toBeVisible();
    expect(codes.getByText(/ha delegato la gara/)).toBeVisible();
    expect(
      screen.getByRole("link", {
        name: "Da verificare: Le fonti non concordano",
      }),
    ).toHaveAttribute("href", "#da-verificare");
    const signals = within(
      screen.getByRole("region", { name: "Da verificare" }),
    );
    expect(
      signals.getByText("I due importi dichiarati differiscono."),
    ).toBeVisible();
    expect(signals.getByText(/Non dimostra irregolarità/)).toBeVisible();
    expect(codes.getByText("CPV secondari")).not.toBeVisible();
    fireEvent.click(codes.getByText("Altri dati di gara"));
    expect(codes.getByRole("link", { name: /CPV 39160000-1/ })).toHaveAttribute(
      "href",
      "/contratti?q=39160000-1",
    );
    expect(codes.getAllByRole("link", { name: /CPV 55524000-9/ })).toHaveLength(
      1,
    );
    expect(codes.getByText("Arredo scolastico")).toBeVisible();
    expect(codes.getByRole("link", { name: "A987654321" })).toHaveAttribute(
      "href",
      expect.stringContaining("?cig=A987654321"),
    );
    expect(codes.getByText("F00298170795202500001")).toBeVisible();
    expect(codes.getByText("C12D23000000001")).toBeVisible();
    expect(codes.getByRole("link", { name: "Atti di gara" })).toHaveAttribute(
      "href",
      reference.buyerUrl,
    );
    expect(codes.getByText("Pubblicazione")).toBeVisible();
    expect(codes.queryByText("55524000")).toBeNull();
    expect(codes.getByText("3 febbraio 2025")).toBeVisible();
    expect(codes.getByText("20 febbraio 2025")).toBeVisible();
    expect(codes.getByText(/Dati ANAC acquisiti il 4 apr 2026/)).toBeVisible();
    fireEvent.click(screen.getByText("Dati tecnici, identificativi e fonti"));
    expect(screen.queryByText("Stazione appaltante")).toBeNull();
    expect(screen.getByText("Ente delegante")).toBeVisible();
  });

  it("links the awarded company and explains an amount repeated across lots", () => {
    window.history.replaceState(null, "", "/contratti/1");
    current = {
      ...journey,
      awardDate: "2025-03-15",
      tenderAward: { total: 5000, lots: 3 },
    };
    reference = {
      suppliers: [{ name: "ALFA SERVIZI S.R.L.", key: "abc", solo: true }],
    };
    render(<ContractStoryline />);
    const summary = screen.getByRole("region", {
      name: "Spesa e ultimo passaggio",
    });
    expect(
      within(summary).getByRole("link", { name: "Alfa Servizi S.r.l." }),
    ).toHaveAttribute("href", "/incarichimetro?fornitore=abc");
    expect(summary).toHaveTextContent(/ANAC registra 5\.?000\s€ per tutti i 3 lotti/);
    expect(summary).not.toHaveTextContent("Non indicato");
  });

  it("keeps a long tender ID searchable, without promoting a missing CPV or assuming a deadline", () => {
    const tenderId = "62c87bdd-0917-4190-8e7c-59d5409aae15-ff9b31fb-b155";
    window.history.replaceState(null, "", "/contratti/1");
    current = {
      ...journey,
      method: "Affidamento diretto",
      deadline: "2025-02-03",
    };
    reference = {
      cpvCode: "99999999",
      cpvDescription: "CPV generico",
      tenderId,
      lotCount: 6,
      secondaryCpvs: [{ code: "00000000" }],
    };
    render(<ContractStoryline />);
    const codes = within(screen.getByRole("region", { name: "Dati di gara" }));
    expect(codes.getByText("Non disponibile")).toBeVisible();
    expect(codes.getByText(tenderId)).not.toBeVisible();
    expect(codes.getByRole("link", { name: "Cerca i 6 lotti della gara" })).toHaveAttribute("href", "/contratti?q=" + tenderId);
    fireEvent.click(codes.getByText("Altri dati di gara"));
    expect(codes.getByRole("link", { name: /Gara 62c87bdd/ })).toHaveAttribute(
      "href",
      "/contratti?q=" + tenderId,
    );
    expect(
      codes.queryByText(
        /CPV generico|99999999|Termine per le offerte|CPV secondari/,
      ),
    ).toBeNull();
  });

  it("copies the exact CIG and offers manual copying on restricted browsers", async () => {
    window.history.replaceState(null, "", "/contratti/1");
    const writeText = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("blocked"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<ContractStoryline />);
    const button = screen.getByRole("button", { name: "Copia CIG" });
    fireEvent.click(button);
    expect(await screen.findByText("Copiato")).toBeVisible();
    expect(writeText).toHaveBeenCalledWith("B123456780");
    fireEvent.click(button);
    expect(
      await screen.findByText("Seleziona il CIG e copialo."),
    ).toBeVisible();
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
    expect(screen.getByText("Scheda ANAC")).toBeVisible();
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
    expect(summary).not.toHaveTextContent("Procedura");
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
    expect(section.queryByRole("link", { name: "Scheda ANAC" })).toBeNull();
    expect(screen.getByRole("link", { name: "Scheda ANAC" })).toHaveAttribute(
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

  it("opens the exact public Albo record for a matching municipal event and keeps the official listing", () => {
    const event = {
      source: "Albo 2026/4357",
      date: "2026-12-30",
      kinds: ["decision" as const],
      url: JCITYGOV_ALBO_OFFICIAL_URL,
    };
    render(<ContractTrail cig="BE7B12EA6C" journey={{ ...journey, events: [event], acts: [{ number: "2026/4357", date: "2026-12-30", label: "Decisione di contrarre", provider: "jcitygov", published: "2026-12-30", expires: "2027-01-14" }] }} />);
    expect(screen.getByRole("link", { name: "Albo 2026/4357" })).toHaveAttribute("href", "/albo/albo-2026-4357");
    expect(screen.getByRole("link", { name: "Albo ufficiale · 2026/4357" })).toHaveAttribute("href", JCITYGOV_ALBO_OFFICIAL_URL);
  });

  it.each([
    ["different CIG", "B123456780", "2026-12-30", "Albo 2026/4357", false],
    ["different date", "BE7B12EA6C", "2026-12-29", "Albo 2026/4357", false],
    ["unlisted record", "BE7B12EA6C", "2026-12-30", "Albo 2026/999999", false],
    ["investment context", "BE7B12EA6C", "2026-12-30", "Albo 2026/4357", true],
    ["no matching publication reference", "BE7B12EA6C", "2026-12-30", "Albo 2026/4357", false],
    ["different expiry", "BE7B12EA6C", "2026-12-30", "Albo 2026/4357", false],
    ["duplicate reference", "BE7B12EA6C", "2026-12-30", "Albo 2026/4357", false],
  ] as const)("keeps only the official listing for %s", (_reason, cig, date, source, context) => {
    const reference = { number: "2026/4357", date: "2026-12-30", label: "Decisione di contrarre", provider: "jcitygov" as const, published: "2026-12-30", expires: _reason === "different expiry" ? "2027-01-15" : "2027-01-14" };
    const acts = _reason === "no matching publication reference" ? [] : _reason === "duplicate reference" ? [reference, reference] : [reference];
    render(<ContractTrail cig={cig} journey={{ ...journey, events: [{ source, date, context, kinds: ["decision"], url: JCITYGOV_ALBO_OFFICIAL_URL }], acts }} />);
    const link = screen.getByRole("link", { name: source + " · elenco ufficiale" });
    expect(link).toHaveAttribute("href", JCITYGOV_ALBO_OFFICIAL_URL);
    expect(screen.queryByRole("link", { name: source, exact: true })).toBeNull();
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

it("shows a regional grant as investment context, never a PNRR link or payment", () => {
  render(
    <ContractTrail
      cig="BD80348ABC"
      journey={{
        id: 1, method: null, outcome: null, cup: "C82D26000140004",
        events: [{
          source: "Regione Calabria · DDG 21881/2026",
          date: "2026-12-11",
          label: "PAC 2007–2013 · Contratti locali di sicurezza",
          note: "Finanziamento regionale 130.000 €; anticipazione autorizzata 117.000 €. Pagamento e conclusione dei lavori non attestati.",
          context: true, kinds: ["programme"],
          url: "https://www.regione.calabria.it/wp-content/uploads/2026/12/Decreto-21881_2026.pdf",
        }],
      }}
    />,
  );
  expect(screen.getByText("Contesto dell’investimento")).toBeVisible();
  expect(screen.getByText("Solo contesto")).toBeVisible();
  expect(screen.getByRole("link", { name: "Regione Calabria · DDG 21881/2026" })).toHaveAttribute(
    "href", "https://www.regione.calabria.it/wp-content/uploads/2026/12/Decreto-21881_2026.pdf",
  );
  expect(screen.queryByRole("link", { name: /Progetto PNRR/ })).toBeNull();
});
