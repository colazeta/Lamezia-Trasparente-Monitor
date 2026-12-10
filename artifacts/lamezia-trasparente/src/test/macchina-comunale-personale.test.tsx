import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MacchinaComunale } from "../pages/MacchinaComunale";

describe("Macchina comunale: programmazione del personale", () => {
  it("shows the two years and sources separately from the demonstrative staffing data", () => {
    render(<MacchinaComunale />);

    const card = within(screen.getByRole("region", { name: "Assunzioni previste dal Comune" }));
    expect(card.getByText("28 posti a tempo indeterminato nel 2027")).toBeInTheDocument();
    expect(card.getByText("9 nel 2028")).toBeInTheDocument();
    expect(card.getByText(/non bandi aperti o assunzioni concluse/)).toBeInTheDocument();
    expect(card.getByRole("link", { name: "Delibera n. 301 e allegati sull’Albo" }))
      .toHaveAttribute("href", "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/289887");
    expect(card.getByRole("link", { name: "Testo archiviato della delibera" }))
      .toHaveAttribute("href", "https://www.delibo.it/lamezia-terme-079160/delibere/variazione-al-piao-2026-2028-approvazione-modifica-alla-sottosezione-3-z30tekfSVs3q3Eqb");
    expect(screen.getByText("Dataset dimostrativo")).toBeInTheDocument();
    const indicators = within(screen.getByRole("region", { name: "Sintesi degli indicatori" }));
    expect(indicators.queryByText(/28 posti a tempo indeterminato/)).not.toBeInTheDocument();
  });
});
