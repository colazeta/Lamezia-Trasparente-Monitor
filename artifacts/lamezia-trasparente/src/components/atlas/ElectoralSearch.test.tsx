import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Street } from "@/data/electoralAtlas";
import { ElectoralSearch } from "./ElectoralSearch";

function setup(streets: Street[] | null) {
  const handlers = { choose: vi.fn(), select: vi.fn(), onSearching: vi.fn() };
  const onEscape = vi.fn();
  const choices = [
    { id: "first", name: "Candidato prevalente" },
    { id: "turnout", name: "Affluenza" },
    { id: "lomoro", name: "Doris Lo Moro" },
    { id: "l03", name: "AZIONE" },
  ];
  render(
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape") onEscape();
      }}
    >
      <ElectoralSearch
        {...handlers}
        streets={streets}
        choices={choices}
        inputRef={createRef<HTMLInputElement>()}
      />
    </div>,
  );
  const field = screen.getByRole("searchbox");
  const type = (value: string) =>
    fireEvent.change(field, { target: { value } });
  const enter = () => fireEvent.keyDown(field, { key: "Enter" });
  return { ...handlers, type, field, enter, onEscape };
}

describe("ElectoralSearch", () => {
  it("finds section codes including the hospital, even when the street file is missing", () => {
    const { type, field, enter, select, onSearching } = setup(null);
    expect(screen.getByText(/stradario non disponibile/)).toBeVisible();
    type("sez. 01");
    expect(onSearching).toHaveBeenLastCalledWith(true);
    enter();
    expect(select).toHaveBeenCalledWith(1);
    expect(field).toHaveValue("");
    expect(onSearching).toHaveBeenLastCalledWith(false);
    type("sezione 78");
    expect(screen.getByText("Solo dati")).toBeVisible();
    enter();
    expect(select).toHaveBeenLastCalledWith(78);
    type("79");
    enter();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Nessuna corrispondenza",
    );
    expect(select).toHaveBeenCalledTimes(2);
  });

  it("distinguishes candidate names, lists and indicators from sections", () => {
    const { type, enter, choose, select } = setup([]);
    type("lomoro");
    enter();
    expect(choose).toHaveBeenLastCalledWith("lomoro");
    type("lista azione");
    fireEvent.click(screen.getByRole("button", { name: "AZIONE Lista" }));
    expect(choose).toHaveBeenLastCalledWith("l03");
    type("affluenza");
    enter();
    expect(choose).toHaveBeenLastCalledWith("turnout");
    expect(select).not.toHaveBeenCalled();
  });

  it("preserves all ranges and ambiguous streets, requiring an explicit choice", () => {
    const { field, type, enter, select, onEscape } = setup([
      [1, "CORSO G. NICOTERA"],
      [18, "VIA G. MARCONI (DAL 2 AL 88)"],
      [19, "VIA G. MARCONI (DAL N.1 AL N.245)"],
      [19, "VIA G. MARCONI (DAL N.1 AL N.245)"],
    ]);
    const url = window.location.href;
    type("via màrconi");
    expect(screen.getByRole("status")).toHaveTextContent("2 risultati");
    expect(screen.getByText(/Stradario di ottobre 2020/)).toBeVisible();
    enter();
    expect(select).not.toHaveBeenCalled();
    const [first, second] = screen.getAllByRole("button", { name: /MARCONI/ });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: "Escape" });
    expect(onEscape).not.toHaveBeenCalled();
    expect(field).toHaveFocus();
    expect(field).toHaveValue("");
    fireEvent.keyDown(field, { key: "Escape" });
    expect(onEscape).toHaveBeenCalledTimes(1);
    type("corso nicotera");
    fireEvent.click(screen.getByText("CORSO G. NICOTERA"));
    expect(select).toHaveBeenCalledWith(1);
    expect(window.location.href).toBe(url);
  });

  it("retains separate sections for the same name and focuses the next batch", () => {
    const { type, field, select } = setup(
      Array.from({ length: 10 }, (_, i): Street => [i + 1, "C.DA GABELLA"]),
    );
    type("gabella");
    fireEvent.click(screen.getByRole("button", { name: /Altri risultati/ }));
    const ninth = screen.getByRole("button", { name: "C.DA GABELLA Sez. 9" });
    expect(ninth).toHaveFocus();
    fireEvent.click(ninth);
    expect(select).toHaveBeenCalledWith(9);
    type("gabella");
    expect(screen.getAllByText("C.DA GABELLA")).toHaveLength(8);
    fireEvent.click(screen.getByRole("button", { name: "Cancella ricerca" }));
    expect(field).toHaveFocus();
  });
});
