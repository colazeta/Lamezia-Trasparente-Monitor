import { fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Consulenze, IncarichiFornitori } from "@/pages/IncarichiFornitori";
import type { SupplierAward } from "@/lib/incarichiRicorrenze";
import { incarichiConsulenze } from "@/lib/incarichiConsulenze";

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
