import { act, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router as WouterRouter } from "wouter";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Contracts } from "@/pages/Contracts";
import { ContractStoryline } from "@/pages/ContractStoryline";

const contractQueryState = vi.hoisted(() => ({
  isError: false,
  data: [] as unknown,
}));

vi.mock("@workspace/api-client-react", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@workspace/api-client-react")>();

  return {
    ...actual,
    useGetContractStoryline: () => ({ isLoading: true }),
    useListContracts: () => ({
      data: contractQueryState.data,
      isError: contractQueryState.isError,
      isLoading: false,
    }),
    useGetContractsAnalytics: () => ({
      data: {
        totalCount: 0,
        totalAmount: 0,
        withoutTenderCount: 0,
        withoutTenderPct: 0,
        withoutMepaCount: 0,
        withoutMepaPct: 0,
        topBeneficiaries: [],
        mostRecurrentBeneficiary: null,
        byProcedure: [],
        byAcquisitionTool: [],
        amountOverTime: [],
      },
      isLoading: false,
    }),
    useGetContractsFeedStatus: () => ({
      data: {
        lastUpdatedAt: "2026-07-04T00:00:00.000Z",
        itemsTotal: 0,
        url: "https://dati.anticorruzione.it/superset/dashboard/appalti/",
      },
    }),
    useListThemes: () => ({ data: [], isLoading: false }),
  };
});

function renderContractsPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter>
          <Contracts />
        </WouterRouter>
      </TooltipProvider>
    </QueryClientProvider>,
  );
}

describe("Contracts page public rendering", () => {
  afterEach(() => vi.unstubAllGlobals());

  beforeEach(() => {
    window.history.replaceState(null, "", "/contratti");
    contractQueryState.isError = false;
    contractQueryState.data = [];
  });

  it("keeps the citizen-facing contract surface free of technical bridge labels", () => {
    renderContractsPage();

    expect(
      screen.getByRole("heading", {
        name: "Cosa affida il Comune, a chi e per quanto",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Esplora tutti i contratti" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Ultimo aggiornamento:/i)).toBeInTheDocument();
    expect(
      screen.getByText(/I dati mancanti non sono trattati come zero/i),
    ).toBeInTheDocument();
    expect(screen.queryByText("Ponte BDNCP")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Fascicoli civici CIG/CUP"),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Dataset ANAC")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Pacchetti consultati:/i),
    ).not.toBeInTheDocument();
  });

  it("puts the labelled search before the summary and restores focus on reset", () => {
    renderContractsPage();
    const search = screen.getByRole("searchbox", {
      name: "Oggetto, operatore o CIG",
    });
    const summary = screen.getByRole("region", { name: "Quadro sintetico" });
    expect(
      search.compareDocumentPosition(summary) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    fireEvent.change(search, { target: { value: "manutenzione" } });
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();
  });

  it("keeps the query immediately available and reveals detailed filters on demand", () => {
    renderContractsPage();
    const toggle = screen.getByRole("button", { name: "Filtri avanzati" });
    const field = screen.getByLabelText("Data iniziale");
    expect(screen.getByRole("searchbox")).toBeVisible();
    expect(field).not.toBeVisible();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(field).toBeVisible();
    fireEvent.change(field, { target: { value: "2026-03-03" } });
    fireEvent.click(toggle);
    expect(field).not.toBeVisible();
    expect(toggle).toHaveAccessibleName("Filtri avanzati (1)");
    expect(window.location.search).toContain("from=2026-03-03");
  });

  it("keeps the caution visible when the final check filter is shared or collapsed", () => {
    window.history.replaceState(null, "", "/contratti?lifecycleFilter=missing-evaluation");
    renderContractsPage();
    const note = screen.getByText(/Questo non dimostra un inadempimento/);
    expect(note).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /Filtri avanzati/ }));
    fireEvent.click(screen.getByRole("button", { name: "Chiudi filtri" }));
    expect(note).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(note).not.toBeInTheDocument();
  });

  it("renders a single register, sorted by date or reported amount with missing values last", () => {
    contractQueryState.data = [12.35, 40, 0].map((amount, index) => ({
      id: index + 1,
      title: `Lavori ${index + 1}`,
      amount,
      supplier: "Ditta",
      awardDate: `2026-09-0${index + 1}`,
      status: "Affidamento",
    }));
    renderContractsPage();
    const rows = () => screen.getAllByRole("row").slice(1);
    expect(rows()).toHaveLength(3);
    expect(rows()[0]).toHaveTextContent("Lavori 3");
    expect(rows()[2]).toHaveTextContent("12,35");
    fireEvent.change(screen.getByLabelText("Ordina i contratti"), {
      target: { value: "importo" },
    });
    expect(window.location.search).toContain("ordine=importo");
    expect(rows()[0]).toHaveTextContent("Lavori 2");
    expect(rows()[2]).toHaveTextContent("Non disponibile");
    expect(rows()[2]).not.toHaveTextContent("0 €");
    expect(
      screen.getByRole("region", { name: "Quadro sintetico" }),
    ).toHaveTextContent("52,35");
    fireEvent.change(screen.getByLabelText("Ordina i contratti"), {
      target: { value: "meno-recenti" },
    });
    expect(rows()[0]).toHaveTextContent("Lavori 1");
  });

  it("keeps catalogue pages shareable and moves back to page one on a new filter", () => {
    contractQueryState.data = Array.from({length: 21}, (_, i) => ({
      id: i+1, title: `Lavori n. ${i+1}`, supplier: "Ditta", amount: i+1,
      awardDate: `2026-09-${String(i+1).padStart(2,"0")}`, status: "Affidamento",
    }));
    renderContractsPage();
    expect(screen.getAllByRole("row")).toHaveLength(21);
    const select = screen.getByRole("combobox", { name: "Vai alla pagina" });
    fireEvent.change(select, { target: { value: "2" } });
    expect(window.location.search).toContain("pagina=2");
    expect(screen.getAllByRole("row")).toHaveLength(2);
    fireEvent.change(select, { target: { value: "1" } });
    expect(window.location.search).not.toContain("pagina");
    fireEvent.click(screen.getByRole("button", { name: "Avanti" }));
    expect(window.location.search).toContain("pagina=2");
    expect(screen.getAllByRole("row")).toHaveLength(2);
    expect(screen.getByRole("row", { name: /Lavori n. 1 / })).toBeVisible();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Ditta" } });
    expect(window.location.search).not.toContain("pagina");
  });

  it("restores shared filters on returning to the list and keeps unrelated parameters on reset", () => {
    window.history.replaceState(
      null,
      "",
      "/contratti?q=scuole&minAmount=100000&from=2026-01-01&identifierFilter=with-cig&src=home",
    );
    const page = renderContractsPage();
    expect(screen.getByRole("searchbox")).toHaveValue("scuole");
    expect(screen.getByLabelText("Data iniziale")).toHaveValue("2026-01-01");
    expect(screen.getByLabelText("Importo minimo")).toHaveValue(100000);
    expect(screen.getByText("Con CIG")).toBeInTheDocument();
    const length = window.history.length;
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "trasporti" },
    });
    expect(window.history.length).toBe(length);
    page.unmount();
    renderContractsPage();
    expect(screen.getByRole("searchbox")).toHaveValue("trasporti");
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(window.location.search).toBe("?src=home");
  });

  it("excludes missing supplier labels from totals and recurrence signals", () => {
    const missing = "Non disponibile negli atti pubblici collegati";
    const anac = "Non disponibile nel dataset CIG ANAC";
    contractQueryState.data = [
      missing,
      missing,
      missing,
      anac,
      anac,
      "Alfa",
      " ALFA ",
    ].map((supplier, id) => ({
      id: id + 1,
      title: `Contratto ${id + 1}`,
      amount: 0,
      supplier,
      awardDate: "2026-09-01",
      status: "Affidamento",
    }));
    renderContractsPage();
    const summary = screen.getByRole("region", { name: "Quadro sintetico" });
    fireEvent.click(screen.getByText("Dettagli"));
    const details = screen.getByRole("group", { name: "Contratti nel perimetro" });
    expect(summary).toContainElement(details);
    expect(details).toHaveTextContent("Periodo osservato");
    expect(summary).toHaveTextContent("1Operatori economici");
    expect(summary).toHaveTextContent("Importi non disponibili");
    expect(screen.queryByRole("columnheader", { name: "Importo" })).toBeNull();
    expect(
      screen.queryByRole("option", { name: "Importo maggiore" }),
    ).toBeNull();
    expect(summary).toHaveTextContent("nome assente in 5 contratti");
    const rows = screen.getAllByRole("row").slice(1);
    for (const row of rows.slice(0, 5)) {
      expect(row).not.toHaveTextContent("Operatore ricorrente");
    }
    expect(rows[5]).toHaveTextContent("Operatore ricorrente · 2 affidamenti");
  });

  it("restores the filtered list via the detail link without changing the shared contract URL", () => {
    const filteredList = "/contratti?q=palazzetto&from=2026-01-01";
    window.history.replaceState(null, "", filteredList);
    contractQueryState.data = [
      {
        id: 17,
        title: "Palazzetto",
        supplier: "Non disponibile",
        amount: 0,
        awardDate: "2026-09-01",
        status: "Affidamento",
      },
    ];
    const page = renderContractsPage();
    expect(
      screen.getByRole("region", { name: "Quadro sintetico" }),
    ).toHaveTextContent("1 contratto");
    expect(screen.getByText("1 risultato")).toHaveClass("sr-only");
    fireEvent.click(screen.getByRole("row", { name: /Palazzetto/ }));
    expect(window.location.pathname).toBe("/contratti/17");
    expect(window.location.search).toBe("");
    page.unmount();
    render(<ContractStoryline />);
    act(() =>
      window.history.pushState(null, "", "/contratti/17#timeline-contratto"),
    );
    const back = screen.getByRole("link", { name: "Torna ai contratti" });
    expect(back).toHaveAttribute("href", filteredList);
    fireEvent.click(back);
    expect(window.location.pathname + window.location.search).toBe(
      filteredList,
    );
  });

  it("honours shared queries in the public copy and discloses unavailable signal filters", async () => {
    window.history.replaceState(null, "", "/contratti?vista=segnali&q=c86f24000150006");
    contractQueryState.data = "<!doctype html><html></html>";
    const snapshot = {
      schemaVersion: "lamezia-contracts-multisource.v1",
      source: { scope: "known-public-sources" },
      generatedAt: "2026-12-19T13:00:00Z",
      coverage: { multiSourceContracts: 2, unionInvariantSatisfied: true },
      contracts: [
        { cig: "B63A87D3EA", cup: "C86F24000150006", title: "Lavori asilo" },
        { cig: "B234567890", title: "Manutenzione strade" },
      ],
    };
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(snapshot), {
      headers: { "content-type": "application/json" },
    })));
    renderContractsPage();
    const field = await screen.findByRole("searchbox", { name: /Cerca per CIG, CUP/ });
    expect(field).toHaveValue("c86f24000150006");
    expect(field).toHaveAccessibleDescription(/I segnali e gli altri filtri non si applicano/);
    expect(screen.getByText("Lavori asilo")).toBeVisible();
    expect(screen.queryByText("Manutenzione strade")).toBeNull();
    expect(screen.queryByText(/non mostra valori sostitutivi/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(window.location.search).toBe("");
    expect(field).toHaveValue("");
    expect(field).toHaveFocus();
    expect(screen.getByText("Manutenzione strade")).toBeVisible();
  });

  it("does not count the static HTML fallback as a valid empty result", async () => {
    contractQueryState.data = "<!doctype html><html></html>";
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<!doctype html>")));
    renderContractsPage();
    expect(
      await screen.findByRole("link", { name: "Verifica su BDNCP ANAC" }),
    ).toBeVisible();
    expect(screen.queryByText("0 risultati")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Quadro sintetico" }),
    ).toBeNull();
  });

  it("does not present an unavailable source as zero contracts", async () => {
    contractQueryState.isError = true;
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    renderContractsPage();

    expect((await screen.findAllByText("Fonte in attivazione")).length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getByText(/non mostra valori sostitutivi/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Verifica su BDNCP ANAC" }),
    ).toHaveAttribute("href", expect.stringContaining("anticorruzione.it"));
    expect(
      screen.queryByText("Contratti da approfondire"),
    ).not.toBeInTheDocument();
  });
});
