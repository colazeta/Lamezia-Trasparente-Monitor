import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { Consulenze, IncarichiFornitori } from "@/pages/IncarichiFornitori";
import { Incarichimetro } from "@/pages/Incarichimetro";
import {
  supplierSnapshot,
  type SupplierAward,
} from "@/lib/incarichiRicorrenze";
import { incarichiConsulenze } from "@/lib/incarichiConsulenze";

vi.mock("@workspace/api-client-react", () => ({
  useListContracts: () => ({
    data: [{ id: 1, title: row.title, cig: supplierSnapshot.records[0].cig }],
    isLoading: false,
  }),
  useListPublications: () => ({ data: [], isLoading: false }),
}));

vi.mock("@/lib/fornitoriRiscontri", () => ({
  archivioWhiteList: "https://example.org/archivio",
  perimetroFornitore: {
    whitelist: "Edizioni consultate",
    agcm: "Elenco consultato",
  },
  portaliFornitore: {
    whitelist: "https://prefettura.interno.gov.it/",
    agcm: "https://www.agcm.it/",
  },
  riscontriFornitore(key: string) {
    return {
      whitelist:
        key === "A"
          ? [
              {
                label: "Domanda di iscrizione",
                date: "2026-09-10",
                checkedAt: "2026-12-12",
                url: "https://prefettura.interno.gov.it/it/test",
                source: "Prefettura di prova",
              },
            ]
          : [],
      agcm:
        key === "B"
          ? [
              {
                label: "Rating rinnovato · ★★++",
                date: "2026-02-01",
                expires: "2029-02-01",
                checkedAt: "2026-12-12",
                url: "https://www.agcm.it/test",
                source: "AGCM · codice di prova",
              },
            ]
          : [],
    };
  },
}));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

const row: SupplierAward = {
  title: "Servizio tecnico",
  contractId: 1,
  cig: "B000000001",
  tenderId: "g1",
  name: "Alfa S.r.l.",
  operatorKey: "A",
  date: "2025-11-02",
  cpv: "123",
  category: "Servizi",
  role: "OPERATORE ECONOMICO MONOSOGGETTIVO",
  solo: true,
  lotCount: 1,
  amount: 100.11,
  archive: 0,
  row: 1,
};

describe("Incarichimetro · dalla ricorrenza alla fonte", () => {
  it("opens a shareable profile in the parent page and keeps the CIG search on return", () => {
    window.history.replaceState(null, "", "/incarichimetro");
    const { cig, operatorKey } = supplierSnapshot.records[0];
    render(<Incarichimetro />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: cig } });
    const target = "/incarichimetro?fornitore=" + operatorKey;
    fireEvent.click(
      screen
        .getAllByRole("link", { name: /Scheda fornitore/ })
        .find((link) => link.getAttribute("href") === target)!,
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("region", { name: "Verifiche sul fornitore" }),
    ).toBeVisible();
    expect(
      document.querySelector("link[rel=canonical]")?.getAttribute("href"),
    ).toContain(target);
    fireEvent.click(screen.getByRole("link", { name: "Torna ai fornitori" }));
    expect(screen.getByRole("searchbox")).toHaveValue(cig);
    expect(
      screen.getByRole("navigation", { name: "Incarichimetro" }),
    ).toBeVisible();
  });

  it("filters by award year, opens each CIG and links to the register", () => {
    render(
      <IncarichiFornitori
        awards={[
          row,
          {
            ...row,
            contractId: 2,
            cig: "B000000002",
            tenderId: "g2",
            date: "2026-03-04",
          },
        ]}
        total={3}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "1 operatore · 1 con più gare · 2 gare · 2 CIG",
    );
    fireEvent.click(screen.getByText("2 gare"));
    expect(
      screen
        .getAllByRole("link", { name: "Servizio tecnico" })
        .map((a) => a.getAttribute("href")),
    ).toEqual(["/contratti/2", "/contratti/1"]);
    expect(window.location.search).toBe("?fornitore=A");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(screen.getByText("Domanda di iscrizione")).toBeVisible();
    expect(screen.getByText("Edizione del 10/09/2026")).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Prefettura di prova" }),
    ).toHaveAttribute("href", "https://prefettura.interno.gov.it/it/test");
    expect(screen.getByText("Da verificare")).toBeVisible();
    fireEvent.click(screen.getAllByText("Copertura della ricerca")[0]);
    expect(
      screen.getByRole("link", { name: /Archivio storico/ }),
    ).toHaveAttribute("href", "https://example.org/archivio");
    expect(screen.queryByText(/Rating rinnovato/)).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "Torna ai fornitori" }));
    expect(
      screen.getByRole("link", { name: /Scheda fornitore/ }),
    ).toHaveFocus();
    fireEvent.change(screen.getByLabelText("Anno di aggiudicazione"), {
      target: { value: "2026" },
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "0 con più gare · 1 gara",
    );
    fireEvent.click(screen.getByRole("button", { name: "Solo ricorrenti" }));
    expect(screen.getByText(/Nessun operatore/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Reimposta filtri" }));
    expect(screen.getByText("2 gare")).toBeVisible();
  });
  it("links only by key and restores the filtered list when returning", () => {
    render(
      <IncarichiFornitori
        awards={[
          row,
          { ...row, operatorKey: "B", cig: "B000000002", contractId: 2 },
        ]}
        total={2}
      />,
    );
    expect(
      screen.getAllByRole("link", { name: /Scheda fornitore/ }),
    ).toHaveLength(2);
    fireEvent.change(screen.getByLabelText("Riscontri documentali"), {
      target: { value: "agcm" },
    });
    const result = screen.getByRole("link", { name: /Scheda fornitore/ });
    expect(result).toHaveAttribute("href", "/incarichimetro?fornitore=B");
    fireEvent.click(result);
    expect(screen.getByText("Rating rinnovato · ★★++")).toBeVisible();
    expect(screen.getByText("Scadenza indicata · 01/02/2029")).toBeVisible();
    expect(screen.queryByText("Domanda di iscrizione")).toBeNull();
    fireEvent.click(screen.getByText("Altre verifiche manuali"));
    expect(
      screen.getByRole("link", { name: "Registro Imprese" }),
    ).toHaveAttribute("href", "https://www.registroimprese.it/");
    fireEvent.click(screen.getByRole("link", { name: "Torna ai fornitori" }));
    expect(screen.getByLabelText("Riscontri documentali")).toHaveValue("agcm");
    expect(
      screen.getByRole("link", { name: /Scheda fornitore/ }),
    ).toHaveFocus();
  });

  it("retains a single multi-lot tender and never attributes its amount on a direct link", () => {
    window.history.replaceState(null, "", "/incarichimetro?fornitore=C");
    const award = { ...row, lotCount: 2, operatorKey: "C" };
    render(
      <IncarichiFornitori
        awards={[award, { ...award, cig: "B000000002", contractId: 2 }]}
        total={2}
      />,
    );
    const tenders = within(
      screen.getByRole("region", { name: "Gare e contratti" }),
    );
    expect(tenders.getAllByRole("heading", { level: 3 })).toHaveLength(1);
    expect(tenders.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByText("Nessun importo attribuibile")).toBeVisible();
    expect(screen.getAllByText("Da verificare")).toHaveLength(2);
    expect(screen.queryByText(/100,11/)).toBeNull();
  });

  it("does not substitute a name or the first operator for an unknown key", () => {
    window.history.replaceState(null, "", "/incarichimetro?fornitore=Alfa");
    render(<IncarichiFornitori awards={[row]} total={1} />);
    expect(
      screen.getByRole("heading", { name: "Scheda non disponibile" }),
    ).toBeVisible();
    expect(screen.queryByText(row.name)).toBeNull();
    expect(screen.queryByText("Domanda di iscrizione")).toBeNull();
  });

  it("keeps PerlaPA communications distinct even when labels match", () => {
    render(<Consulenze />);
    const repeated = incarichiConsulenze.filter(
      (r) =>
        r.name &&
        incarichiConsulenze.some(
          (other) => other.name === r.name && other.id !== r.id,
        ),
    );
    fireEvent.click(screen.getByRole("button", { name: "Solo nomi ripetuti" }));
    expect(screen.queryAllByRole("article")).toHaveLength(repeated.length);
    expect(screen.queryAllByRole("link", { name: /^PerlaPA / })).toHaveLength(
      repeated.length,
    );
  });
});
