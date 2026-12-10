import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MacchinaComunale } from "../pages/MacchinaComunale";

describe("Macchina comunale: programmazione del personale", () => {
  it("shows the dated citywide staffing figures without mixing them with hires or sample indicators", () => {
    render(<MacchinaComunale />);

    const sector = screen.getByRole("region", { name: "Posti coperti e vacanti nel Comune" });
    const data = within(sector);
    expect(data.getByText("1° novembre 2026", { selector: "time" })).toHaveAttribute("datetime", "2026-11-01");
    expect(data.getAllByRole("definition").map((node) => node.textContent)).toEqual(["218", "365", "147"]);
    expect(data.getByText(/147 posti vacanti \(40,27%\)/)).toBeInTheDocument();
    expect(data.getByText(/Non indica il personale oggi in servizio/)).toBeInTheDocument();
    expect(data.getByRole("link", { name: "Consulta l’allegato G sull’Albo comunale" }))
      .toHaveAttribute("href", "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/289887");
    expect(within(screen.getByRole("region", { name: "Assunzioni previste dal Comune" }))
      .queryByText("218")).not.toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Sintesi degli indicatori" }))
      .queryByText("147")).not.toBeInTheDocument();
  });

  it("shows the two years and sources separately from the demonstrative staffing data", () => {
    render(<MacchinaComunale />);

    const card = within(screen.getByRole("region", { name: "Assunzioni previste dal Comune" }));
    expect(card.getByText("28 posti a tempo indeterminato nel 2027")).toBeInTheDocument();
    expect(card.getByText("4 posti da agente nel 2027")).toBeInTheDocument();
    expect(card.getByText("4 nel 2028")).toBeInTheDocument();
    expect(card.getByText(/un ispettore e un funzionario di vigilanza esperto informatico/)).toBeInTheDocument();
    expect(card.getByText(/nei totali sono inclusi/)).toBeInTheDocument();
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
