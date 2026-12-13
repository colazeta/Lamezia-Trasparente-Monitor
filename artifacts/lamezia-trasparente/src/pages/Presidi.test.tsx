import { describe, it, expect, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Quaderno } from "./Presidi";
import repertorio from "../lib/presidi/repertorio.json";
import documenti from "../lib/presidi/documenti.json";
import serie from "../lib/presidi/serie.json";
import { funzioni, type Edizione } from "../lib/presidi/tipi";
const d: Edizione = {
  versione: "0.4",
  ente: "Comune di Lamezia Terme",
  generata: "2026-12-13",
  schede: repertorio.map((s) => ({
    ...s,
    funzione: funzioni[s.id.split("-")[0]],
  })),
  documenti,
  serie,
  misure: [],
  attuali: [],
  storico: [],
  indicatori: [],
};
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});
describe("Presìdi comunali", () => {
  it("permette di separare rilievi, criticità e lacune e di azzerare la ricerca", () => {
    render(<Quaderno d={d} />);
    expect(screen.getByText("59 schede · 18 funzioni")).toBeTruthy();
    expect(screen.getByText(/ANAC, delibera n. 335/)).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: /Criticità organizzative/ }),
    );
    expect(screen.getByText(/Criticità riferita dal Comune/)).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: /Carenze informative/ }),
    );
    expect(screen.getByText(/manca un riscontro specifico/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Cerca fra le schede"), {
      target: { value: "zzzzzzz" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Mostra tutte" }));
    expect(screen.getByText("59 schede")).toBeTruthy();
  });
  it("rispetta il collegamento alla verifica riservata e non propone di chiedere i casi", () => {
    window.history.replaceState(null, "", "/presidi/?scheda=AML-03");
    render(<Quaderno d={d} />);
    expect(screen.getByText(/Nessun dato su esistenza/)).toBeTruthy();
    expect(screen.queryByText(/Guida all’accesso civico/)).toBeNull();
    expect(screen.getByRole("heading", { level: 2 }).textContent).toContain(
      "UIF",
    );
  });
});
