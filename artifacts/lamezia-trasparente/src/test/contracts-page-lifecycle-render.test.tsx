import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
    expect(summary).toHaveTextContent("1Operatori economici");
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
    fireEvent.click(screen.getByRole("row", { name: /Palazzetto/ }));
    expect(window.location.pathname).toBe("/contratti/17");
    expect(window.location.search).toBe("");
    page.unmount();
    render(<ContractStoryline />);
    const back = screen.getByRole("link", { name: "Torna ai contratti" });
    expect(back).toHaveAttribute("href", filteredList);
    fireEvent.click(back);
    expect(window.location.pathname + window.location.search).toBe(
      filteredList,
    );
  });

  it("does not count the static HTML fallback as a valid empty result", () => {
    contractQueryState.data = "<!doctype html><html></html>";
    renderContractsPage();
    expect(
      screen.getByRole("link", { name: "Verifica su BDNCP ANAC" }),
    ).toBeVisible();
    expect(screen.queryByText("0 risultati")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Quadro sintetico" }),
    ).toBeNull();
  });

  it("does not present an unavailable source as zero contracts", () => {
    contractQueryState.isError = true;
    renderContractsPage();

    expect(screen.getAllByText("Fonte in attivazione").length).toBeGreaterThan(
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
