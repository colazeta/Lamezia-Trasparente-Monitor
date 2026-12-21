import { describe, it, expect, afterEach, beforeEach } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { Quaderno } from "./Presidi";
import repertorio from "../lib/presidi/repertorio.json";
import documenti from "../lib/presidi/documenti.json";
import serie from "../lib/presidi/serie.json";
import { funzioni, type Edizione } from "../lib/presidi/tipi";
import {
  gestione,
  periodi,
  inizioMandato,
  fontiMandati,
} from "../lib/presidi/periodi";
const riepilogo = {
  misure: [],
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
const d: Edizione = {
  mandati: {
    inizio: inizioMandato,
    periodi,
    fonti: fontiMandati,
    ambiti: { attuale: riepilogo, precedenti: riepilogo, incerti: riepilogo },
  },
  versione: "0.4",
  ente: "Comune di Lamezia Terme",
  generata: "2026-12-13",
  schede: repertorio.map((s) => ({
    ...s,
    funzione: funzioni[s.id.split("-")[0]],
  })),
  documenti: documenti
    .filter((f) => f.scheda !== "SPL-03")
    .map((f) => {
      const dataFatto = f.passaggio === "anac-335" ? "2024-03-22" : f.data;
      const g = gestione(dataFatto);
      return { ...f, dataFatto, ambito: g.ambito, gestione: g.nome };
    }),
  serie: {
    ...serie,
    letture: serie.letture.filter((r) => r.data === "2026-12-13"),
  },
  misure: [],
  prove: [],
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
    expect(screen.queryByText(/ANAC, delibera n. 335/)).toBeNull();
    clic(/^Precedenti/);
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

describe("Navigazione delle verifiche", () => {
  const caso = {
    id: "A123456789",
    titolo: "CIG A123456789",
    evento: "2026-01-02",
    tempo: {
      ambito: "attuale" as const,
      gestione: "Murone",
      data: "2026-01-02",
      criterio: "Avvio",
    },
    stato: "da_verificare" as const,
    fatto: "Date da chiarire.",
    atti: [
      {
        data: "2026-01-02",
        titolo: "Atto verificato",
        url: "/data/atto.pdf#page=2",
      },
    ],
  };
  const prova = {
    id: "anac-avvio",
    scheda: "APP-14",
    domanda: "Quale data risulta?",
    regola: "Confronto date",
    unita: "CIG",
    periodo: "2026",
    perimetro: "Appalti",
    limite: "La data può essere rettificata.",
    prossimo: "Cercare il verbale.",
    fonti: [{ titolo: "Portale", url: "/contratti" }],
    casi: [
      caso,
      {
        ...caso,
        id: "B234567890",
        titolo: "CIG B234567890",
        evento: "2025-01-02",
        tempo: {
          ambito: "precedenti" as const,
          gestione: "Mascaro",
          data: "2025-01-02",
          criterio: "Avvio",
        },
        stato: "non_osservabile" as const,
      },
    ],
  };
  const dati = { ...d, prove: [prova] };
  it("parte dai passaggi attuali, separa le gestioni e conserva il filtro nelle schede", () => {
    render(<Quaderno d={dati} />);
    clic("Casi");
    expect(screen.getByText("CIG A123456789")).toBeTruthy();
    expect(screen.queryByText("CIG B234567890")).toBeNull();
    clic(/^Precedenti 1/);
    expect(screen.queryByText("CIG A123456789")).toBeNull();
    clic(/CIG B234567890/);
    expect(window.location.search).toContain("mandato=precedenti");
    clic("Torna ai casi");
    expect(screen.getByText("CIG B234567890")).toBeTruthy();
    clic("Schede");
    expect(window.location.search).toContain("mandato=precedenti");
    clic("Casi");
    clic(/^Tutti 2/);
    expect(screen.getByText("CIG A123456789")).toBeTruthy();
    expect(screen.getByText("CIG B234567890")).toBeTruthy();
    clic(/^Attuale 1/);
    expect(window.location.search).not.toContain("mandato=");
  });
  it("apre il controllo in primo piano senza richiedere un singolo caso", () => {
    render(<Quaderno d={dati} />);
    clic(/Avvii prima della stipula/);
    expect(window.location.search).toContain("prova=anac-avvio");
    expect(screen.queryByText(/caso richiesto non è presente/)).toBeNull();
    expect(screen.getByText(prova.domanda)).toBeTruthy();
  });
  it("segue lo stesso contratto oltre il cambio di amministrazione senza filtri residui", () => {
    const altra = {
      ...prova,
      scheda: "APP-18",
      domanda: "Quando si è concluso?",
      id: "anac-chiusura",
      casi: [{ ...prova.casi[1], id: caso.id, titolo: caso.titolo }],
    };
    render(<Quaderno d={{ ...dati, prove: [prova, altra] }} />);
    clic("Casi");
    clic(/Da chiarire 1/);
    clic(/CIG A123456789/);
    clic(/Mascaro .*APP-18/);
    expect(window.location.search).toContain("mandato=precedenti");
    expect(window.location.search).not.toContain("stato=");
    clic("Torna ai casi");
    expect(screen.getByText("CIG A123456789")).toBeTruthy();
  });
  it("apre anche un vecchio link storico nel suo mandato", () => {
    window.history.replaceState(
      null,
      "",
      "/presidi/?scheda=APP-14&prova=anac-avvio&caso=B234567890",
    );
    render(<Quaderno d={dati} />);
    expect(
      screen
        .getByRole("button", { name: /^Precedenti 1/ })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(screen.getByText("CIG B234567890")).toBeTruthy();
    expect(screen.queryByText("CIG A123456789")).toBeNull();
  });
  it("mantiene filtri e caso, rende leggibili gli atti e apre il PDF fuori dalla navigazione interna", () => {
    render(<Quaderno d={dati} />);
    clic("Casi");
    clic(/Da chiarire 1/);
    fireEvent.change(screen.getByLabelText("Cerca nei casi"), {
      target: { value: "A12345" },
    });
    clic(/CIG A123456789/);
    expect(window.location.search).toContain("caso=A123456789");
    const opened = within(
      document.querySelector(".pf-cases details[open]")! as HTMLElement,
    );
    expect(
      opened
        .getByRole("link", { name: /Atto verificato/ })
        .getAttribute("target"),
    ).toBe("_blank");
    expect(
      opened.getByText("Cercare il verbale.", { exact: false }),
    ).toBeTruthy();
    clic("Torna ai casi");
    expect(screen.queryByText("CIG B234567890")).toBeNull();
    expect(screen.getByLabelText("Cerca nei casi")).toHaveProperty(
      "value",
      "A12345",
    );
  });
  it("avvisa se il link punta a un caso uscito senza assegnare il risultato a un’altra unità", () => {
    window.history.replaceState(
      null,
      "",
      "/presidi/?scheda=APP-14&prova=anac-avvio&caso=nonpresente",
    );
    render(<Quaderno d={dati} />);
    expect(screen.getByText(/caso richiesto non è presente/)).toBeTruthy();
  });
});
