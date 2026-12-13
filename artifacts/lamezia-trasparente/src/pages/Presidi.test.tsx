import { describe, it, expect, afterEach, beforeEach } from "vitest";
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
  documenti: documenti.filter((f) => f.scheda !== "SPL-03"),
  serie,
  misure: [],
  attuali: [],
  storico: [],
  indicatori: [],
  cronologia: {
    date: ["2026-12-13"],
    periodi: [
      {
        data: "2026-12-13",
        precedente: null,
        conRiscontri: 20,
        documenti: 22,
        misure: 0,
        variazioni: [],
      },
    ],
  },
};
const clic = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));
beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, "", "/presidi");
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});
describe("Presìdi comunali", () => {
  it("distingue i rilievi e apre la scheda su richiesta esplicita", () => {
    render(<Quaderno d={d} />);
    expect(screen.getByText("59 schede · 18 funzioni")).toBeTruthy();
    clic(/Incarichi legali e rotazione/);
    expect(screen.getByText(/ANAC, delibera n. 335/)).toBeTruthy();
    expect(
      screen
        .getByText("Prepara una richiesta")
        .closest("a")
        ?.getAttribute("href"),
    ).toBe("/accesso-civico?presidio=APP-09");
    clic("Torna al quadro");
    clic(/Criticità organizzative/);
    clic(/^GOV-02/);
    expect(screen.getByText(/Criticità riferita dal Comune/)).toBeTruthy();
  });
  it("distingue lacune pubbliche e verifiche interne e permette di azzerare la ricerca", () => {
    render(<Quaderno d={d} />);
    clic(/Carenze informative/);
    fireEvent.change(screen.getByLabelText("Cerca fra le schede"), {
      target: { value: "zzzzzzz" },
    });
    clic("Mostra tutte");
    expect(screen.getByText("59 schede")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Cerca fra le schede"), {
      target: { value: "SPL-03" },
    });
    clic(/^SPL-03/);
    expect(screen.getByText(/manca un riscontro specifico/)).toBeTruthy();
    clic("Torna alle schede");
    expect(screen.getByText("1 scheda")).toBeTruthy();
  });
  it("rispetta il collegamento alla verifica riservata e non propone di chiedere i casi", () => {
    window.history.replaceState(null, "", "/presidi/?scheda=AML-03");
    render(<Quaderno d={d} />);
    expect(screen.getByText(/Nessun dato su esistenza/)).toBeTruthy();
    expect(screen.queryByText(/Guida all’accesso civico/)).toBeNull();
    expect(screen.queryByText("Prepara una richiesta")).toBeNull();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(
      "UIF",
    );
  });
  it("salva solo codici locali e permette di rimuoverli", () => {
    const r = render(<Quaderno d={d} />);
    clic("Schede");
    clic("Salva scheda APP-09");
    expect(localStorage.getItem("lt-presidi-salvate-v1")).toBe('["APP-09"]');
    r.unmount();
    render(<Quaderno d={d} />);
    clic(/Salvate/);
    expect(screen.getByText("1 scheda")).toBeTruthy();
    clic("Rimuovi dai salvati APP-09");
    expect(screen.getByText("Nessuna scheda salvata")).toBeTruthy();
  });
  it("apre percorsi fra più funzioni e conserva la selezione", () => {
    render(<Quaderno d={d} />);
    clic("Per percorso");
    clic(/Il riuso di un bene/);
    clic(/CONF-01.*Elenco e destinazione/);
    clic("Successiva · PAT-02");
    expect(window.location.search).toContain("scheda=PAT-02");
    clic("Torna al percorso");
    expect(screen.getByText("5 schede")).toBeTruthy();
  });
  it("espone le rubriche senza implicare una variazione al primo rilievo", () => {
    render(<Quaderno d={d} />);
    clic(/Fonti e novità/);
    expect(screen.getByText(/Il confronto sarà disponibile/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Filtra le rubriche"), {
      target: { value: "variate" },
    });
    expect(screen.getByText(/Nessuna rubrica/)).toBeTruthy();
  });
});
