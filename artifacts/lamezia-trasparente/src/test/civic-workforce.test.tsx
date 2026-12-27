import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Incarichimetro } from "../pages/Incarichimetro";
import { MacchinaComunale } from "../pages/MacchinaComunale";

const feeds = vi.hoisted(() => ({
  contracts: [] as unknown,
  publications: [] as unknown,
}));
vi.mock("@workspace/api-client-react", () => ({
  useListContracts: () => ({ data: feeds.contracts, isLoading: false }),
  useListPublications: () => ({ data: feeds.publications, isLoading: false }),
}));

const contract = {
  title: "Affidamento incarico tecnico",
  supplier: "Non disponibile negli atti pubblici collegati",
  amount: 0,
  awardDate: "2026-09-02",
};

describe("Incarichimetro", () => {
  it("keeps unavailable feeds, anonymous placeholders and missing amounts distinct", () => {
    feeds.contracts = [
      { ...contract, id: 1 },
      { ...contract, id: 2 },
    ];
    feeds.publications = "<html></html>";
    render(<Incarichimetro />);
    expect(screen.getByRole("link", { name: "Albo pretorio" })).toHaveAttribute(
      "href",
      "/albo",
    );
    const figures = within(
      screen.getByRole("region", { name: "Indicatori sintetici" }),
    );
    expect(figures.getByText("Non disponibile")).toBeVisible();
    expect(figures.getByText("—")).toBeVisible();
    fireEvent.click(screen.getByText("Riepilogo per operatore"));
    expect(
      screen.getByText(/Non sono disponibili nomi di operatori/),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Filtri" }));
    fireEvent.change(screen.getByLabelText("Fonte"), {
      target: { value: "Albo Pretorio" },
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Seleziona un’altra fonte",
    );
    expect(
      screen.queryByRole("region", { name: "Indicatori sintetici" }),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reimposta filtri" }));
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });

  it("shows all matches progressively and updates totals and record links after a search", () => {
    feeds.contracts = Array.from({ length: 35 }, (_, index) => ({
      ...contract,
      id: index,
      supplier: "Ditta Beta",
      amount: index === 34 ? 158.05 : 0,
      cig: "B" + String(index).padStart(9, "0"),
    }));
    feeds.publications = [
      { id: 1, oggetto: "Incarico di consulenza", dataAtto: "2026-09-05" },
    ];
    render(<Incarichimetro />);
    const list = within(
      screen.getByRole("region", { name: "Atti e affidamenti" }),
    );
    expect(list.getAllByRole("article")).toHaveLength(8);
    expect(
      list.getByRole("link", { name: "Incarico di consulenza" }),
    ).toHaveAttribute("href", "/albo/1");
    fireEvent.click(
      screen.getByRole("button", { name: /Mostra altre schede/ }),
    );
    expect(list.getAllByRole("article")).toHaveLength(16);
    const figures = within(
      screen.getByRole("region", { name: "Indicatori sintetici" }),
    );
    expect(
      figures.getByText("Operatori ricorrenti").nextElementSibling,
    ).toHaveTextContent("1");
    expect(figures.getByText(/158,05/)).toBeVisible();
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "b000000034" },
    });
    expect(list.getAllByRole("article")).toHaveLength(1);
    expect(list.getByRole("link", { name: contract.title })).toHaveAttribute(
      "href",
      "/contratti/34",
    );
    expect(figures.getByText("1 su 36")).toBeVisible();
    expect(
      figures.getByText("Operatori ricorrenti").nextElementSibling,
    ).toHaveTextContent("0");
    fireEvent.click(screen.getByRole("button", { name: "Reimposta filtri" }));
    expect(list.getAllByRole("article")).toHaveLength(8);
  });
});

describe("MacchinaComunale", () => {
  it("keeps sample data folded and allows empty selections to be cleared independently", () => {
    render(<MacchinaComunale />);
    const region = within(
      screen.getByRole("region", { name: "Sintesi degli indicatori" }),
    );
    const area = region.getByLabelText("Filtra per area");
    expect(area).not.toBeVisible();
    fireEvent.click(
      region.getByText("Organico, scoperture e stato delle fonti"),
    );
    expect(area).toBeVisible();
    expect(region.getAllByRole("article")).toHaveLength(5);
    fireEvent.change(area, { target: { value: "Servizi finanziari" } });
    expect(region.getAllByRole("article")).toHaveLength(1);
    fireEvent.change(region.getByLabelText("Filtra per stato del dato"), {
      target: { value: "non rintracciato" },
    });
    expect(region.getByText(/Nessun esempio/)).toBeVisible();
    fireEvent.click(region.getByRole("button", { name: "Azzera filtri" }));
    expect(region.getAllByRole("article")).toHaveLength(5);
    expect(area).toHaveFocus();
    expect(screen.getByText("147")).toBeVisible();
  });
});
