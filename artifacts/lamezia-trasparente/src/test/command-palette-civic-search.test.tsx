import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  CommandPalette,
  openCivicSearch,
  useCommandPalette,
} from "@/components/search/CommandPalette";

function SearchHarness() {
  const { open, setOpen, initialQuery } = useCommandPalette();
  return (
    <>
      <button onClick={() => openCivicSearch("Scordovillo")}>
        Scordovillo
      </button>
      <button onClick={() => setOpen(true)}>Cerca</button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        initialQuery={initialQuery}
      />
    </>
  );
}

describe("CommandPalette civic search", () => {
  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: vi.fn(),
    });
  });

  it("searches a suggestion, restores focus on Escape and reopens empty", async () => {
    render(<SearchHarness />);
    const example = screen.getByRole("button", { name: "Scordovillo" });
    example.focus();
    fireEvent.click(example);
    const input = screen.getByRole("combobox", { name: "Cerca nel sito" });
    expect(input).toHaveFocus();
    expect(input).toHaveValue("Scordovillo");
    expect(screen.getByText("Ricerca nell'indice civico...")).toBeInTheDocument();
    // Cold transformation of the real index is independent of the UI response.
    await import("@/lib/civicSearchIndex");
    const record = await screen.findByRole(
      "option",
      {
        name: /Consiglio comunale aperto su Scordovillo/,
      },
      { timeout: 5000 },
    );
    expect(record).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByText(/La ricerca non copre tutti i documenti ufficiali/),
    ).toBeVisible();
    fireEvent.keyDown(input, { key: "Escape" });
    await waitFor(() => expect(example).toHaveFocus());
    fireEvent.click(screen.getByRole("button", { name: "Cerca" }));
    expect(screen.getByRole("combobox")).toHaveValue("");
    expect(screen.getAllByRole("option")).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Chiudi ricerca" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("offers the Observatory first and keeps the environmental atlas distinct", () => {
    const previousUrl = window.location.href;
    const storageKey = "lt-command-palette-recents";
    const previousRecents = window.localStorage.getItem(storageKey);
    try {
      render(<SearchHarness />);
      fireEvent.click(screen.getByRole("button", { name: "Cerca" }));
      fireEvent.change(screen.getByRole("combobox"), {
        target: { value: "Osservatorio" },
      });
      const result = screen.getByRole("option", { name: "Osservatorio" });
      expect(result).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("option", { name: /Osservatorio ambientale/ })).toBeVisible();
      fireEvent.click(result);
      expect(window.location.pathname).toBe("/esplora/osservatorio");
      expect(screen.queryByRole("dialog")).toBeNull();
    } finally {
      window.history.replaceState({}, "", previousUrl);
      if (previousRecents === null) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, previousRecents);
    }
  });

  it("opens identity, freshness and release answers directly from the global search", () => {
    const previousUrl = window.location.href;
    const storageKey = "lt-command-palette-recents";
    const previousRecents = window.localStorage.getItem(storageKey);
    try {
      render(<SearchHarness />);
      for (const [query, label, href] of [
        ["chi gestisce il sito?", "Chi siamo", "/chi-siamo"],
        ["quanto sono aggiornati i dati", "Stato delle fonti", "/stato-monitoraggio"],
        ["cosa c’è di nuovo?", "Novità", "/novita"],
      ]) {
        fireEvent.click(screen.getByRole("button", { name: "Cerca" }));
        fireEvent.change(screen.getByRole("combobox"), { target: { value: query } });
        const result = screen.getByRole("option", { name: new RegExp("^" + label + "(?: In lavorazione)?$") });
        expect(result).toHaveAttribute("aria-selected", "true");
        fireEvent.click(result);
        expect(window.location.pathname).toBe(href);
        expect(screen.queryByRole("dialog")).toBeNull();
      }
    } finally {
      window.history.replaceState({}, "", previousUrl);
      if (previousRecents === null) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, previousRecents);
    }
  });

  it("opens the specific municipal plan from full search",()=>{
    const previousUrl=window.location.href;
    const key="lt-command-palette-recents";
    const previousRecents=window.localStorage.getItem(key);
    try {
      render(<SearchHarness/>);
      fireEvent.click(screen.getByRole("button",{name:"Cerca"}));
      fireEvent.change(screen.getByRole("combobox"),{target:{value:"PGTU"}});
      const result=screen.getByRole("option",{name:"Piano urbano del traffico"});
      expect(result).toHaveAttribute("aria-selected","true");
      fireEvent.click(result);
      expect(window.location.pathname).toBe("/opendata");
      expect(window.location.search).toBe("?tema=mobility-connections");
      expect(window.location.hash).toBe("#municipal-traffic-plan");
    } finally {
      window.history.replaceState({},"",previousUrl);
      if(previousRecents===null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key,previousRecents);
    }
  });

  it("opens both demographic fragments from a specific search and switches on the same page", () => {
    const previousUrl=window.location.href;
    const key="lt-command-palette-recents";
    const previousRecents=window.localStorage.getItem(key);
    try {
      render(<SearchHarness/>);
      for (const [query,label,fragment] of [
        ["paese di nascita", "Paese di nascita", "#paese-nascita"],
        ["cittadinanza straniera", "Cittadinanza dei residenti", "#cittadinanza"],
      ]) {
        fireEvent.click(screen.getByRole("button",{name:"Cerca"}));
        fireEvent.change(screen.getByRole("combobox"),{target:{value:query}});
        const result=screen.getByRole("option",{name:label});
        expect(result).toHaveAttribute("aria-selected","true");
        fireEvent.click(result);
        expect(window.location.pathname).toBe("/opendata");
        expect(window.location.search).toBe("?tema=population-society&dataset=lamezia-demographic-trend");
        expect(window.location.hash).toBe(fragment);
      }
    } finally {
      window.history.replaceState({},"",previousUrl);
      if(previousRecents===null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key,previousRecents);
    }
  });

  it("opens research packages from explicit searches without a download action", () => {
    const previousUrl=window.location.href;
    const key="lt-command-palette-recents";
    const previousRecents=window.localStorage.getItem(key);
    try {
      render(<SearchHarness/>);
      for(const query of ["pacchetti di ricerca","dati per la ricerca"]) {
        fireEvent.click(screen.getByRole("button",{name:"Cerca"}));
        fireEvent.change(screen.getByRole("combobox"),{target:{value:query}});
        const result=screen.getByRole("option",{name:"Dati per la ricerca"});
        expect(result).toHaveAttribute("aria-selected","true");
        fireEvent.click(result);
        expect(window.location.pathname).toBe("/opendata");
        expect(window.location.search).toBe("");
        expect(window.location.hash).toBe("#ricerca");
        expect(screen.queryByRole("dialog")).toBeNull();
      }
    } finally {
      window.history.replaceState({}, "", previousUrl);
      if(previousRecents===null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key,previousRecents);
    }
  });

  it("opens waste data and territorial comparison from precise searches", () => {
    const previousUrl=window.location.href;
    const key="lt-command-palette-recents";
    const previousRecents=window.localStorage.getItem(key);
    try {
      render(<SearchHarness/>);
      for (const [query,label,fragment] of [
        ["catasto ISPRA", "Dati sulla raccolta differenziata", "#waste-collection-data"],
        ["confronto raccolta differenziata", "Confronto della raccolta differenziata", "#waste-territorial-comparison"],
        ["isola ecologica","Isola ecologica di Rotoli","#waste-recycling-centre"],
        ["calendario rifiuti", "TARI e rifiuti", "#opendata-waste-calendars"],
      ]) {
        fireEvent.click(screen.getByRole("button",{name:"Cerca"}));
        fireEvent.change(screen.getByRole("combobox"),{target:{value:query}});
        const result=screen.getByRole("option",{name:label});
        expect(result).toHaveAttribute("aria-selected","true");
        fireEvent.click(result);
        expect(window.location.pathname).toBe("/opendata");
        expect(window.location.search).toBe("?tema=climate-territory");
        expect(window.location.hash).toBe(fragment);
        expect(screen.queryByRole("dialog")).toBeNull();
      }
    } finally {
      window.history.replaceState({},"",previousUrl);
      if(previousRecents===null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key,previousRecents);
    }
  });

  it("opens the school notice from search and removes it once expired", async () => {
    const previousUrl=window.location.href;
    const key="lt-command-palette-recents";
    const previousRecents=window.localStorage.getItem(key);
    vi.useFakeTimers({toFake:["Date","setTimeout","clearTimeout"]});
    vi.setSystemTime(new Date("2027-02-16T23:59:59+01:00"));
    try {
      render(<SearchHarness/>);
      fireEvent.click(screen.getByRole("button",{name:"Cerca"}));
      fireEvent.change(screen.getByRole("combobox"),{target:{value:"iscrizioni scolastiche"}});
      const result=screen.getByRole("option",{name:"Iscrizioni scolastiche 2027/2028"});
      expect(result).toHaveAttribute("aria-selected","true");
      fireEvent.click(result);
      expect(window.location.pathname).toBe("/avvisi");
      expect(window.location.hash).toBe("#iscrizioni-scuola-2027-2028");
      fireEvent.click(screen.getByRole("button",{name:"Cerca"}));
      expect(screen.getByRole("option",{name:"Iscrizioni scolastiche 2027/2028"})).toBeVisible();
      act(()=>vi.advanceTimersByTime(1000));
      expect(screen.queryByRole("option",{name:"Iscrizioni scolastiche 2027/2028"})).toBeNull();
      fireEvent.change(screen.getByRole("combobox"),{target:{value:"iscrizioni scolastiche"}});
      expect(screen.queryByRole("option",{name:"Iscrizioni scolastiche 2027/2028"})).toBeNull();
    } finally {
      vi.useRealTimers();
      window.history.replaceState({}, "", previousUrl);
      if(previousRecents===null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key,previousRecents);
    }
  });

  it("removes the general PIAO consultation at noon without substituting the inclusion notice", () => {
    vi.useFakeTimers({toFake:["Date","setTimeout","clearTimeout"]});
    vi.setSystemTime(new Date("2027-01-05T11:59:59+01:00"));
    const {unmount}=render(<SearchHarness/>);
    try {
      fireEvent.click(screen.getByRole("button",{name:"Cerca"}));
      fireEvent.change(screen.getByRole("combobox"),{target:{value:"consultazione PIAO"}});
      expect(screen.getByRole("option",{name:"Consultazione PIAO 2027–2029"})).toHaveAttribute("aria-selected","true");
      expect(screen.getByRole("option",{name:"PIAO: inclusione e accessibilità"})).toBeVisible();
      act(()=>vi.advanceTimersByTime(1000));
      expect(screen.queryByRole("option",{name:"Consultazione PIAO 2027–2029"})).toBeNull();
      expect(screen.queryByRole("option",{name:"PIAO: inclusione e accessibilità"})).toBeNull();
      fireEvent.change(screen.getByRole("combobox"),{target:{value:"PIAO inclusione"}});
      expect(screen.getByRole("option",{name:"PIAO: inclusione e accessibilità"})).toBeVisible();
    } finally {unmount();vi.useRealTimers();}
  });

  it("focuses the destination instead of a persistent search launcher after navigation", async () => {
    const previousUrl = window.location.href;
    const key = "lt-command-palette-recents";
    const previousRecents = window.localStorage.getItem(key);
    try {
      render(
        <>
          <SearchHarness />
          <main id="contenuto-principale" tabIndex={-1} />
        </>,
      );
      const launcher = screen.getByRole("button", { name: "Cerca" });
      launcher.focus();
      fireEvent.click(launcher);
      fireEvent.click(
        screen.getByRole("option", { name: "Contratti pubblici" }),
      );
      expect(window.location.pathname).toBe("/contratti");
      await waitFor(() => expect(screen.getByRole("main")).toHaveFocus());
    } finally {
      window.history.replaceState({}, "", previousUrl);
      if (previousRecents === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, previousRecents);
    }
  });

  it("keeps keyboard shortcuts available outside editable controls", () => {
    render(
      <>
        <SearchHarness />
        <textarea />
      </>,
    );
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "/" });
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.keyDown(document, { key: "/" });
    expect(screen.getByRole("combobox")).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(screen.getByRole("combobox")).toHaveFocus();
  });

  it("never opens on top of another window", () => {
    render(
      <>
        <SearchHarness />
        <div role="dialog" data-state="open" aria-label="Scheda dell’atto" />
      </>,
    );
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    fireEvent.keyDown(document, { key: "/" });
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
  });

  it("loads real civic records on demand after two query characters", async () => {
    render(<CommandPalette onOpenChange={vi.fn()} open />);

    const input = screen.getByPlaceholderText(
      "Cerca un tema, una seduta, una persona...",
    );
    fireEvent.change(input, { target: { value: "Paolo Mascaro" } });

    expect(
      screen.getByText("Ricerca nell'indice civico..."),
    ).toBeInTheDocument();

    expect(
      await screen.findByText("Paolo Mascaro", {}, { timeout: 5_000 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Sedute, proposte, dati e profili pubblici"),
    ).toBeInTheDocument();
    const profile = screen.getByRole("option", { name: /Paolo Mascaro/ });
    expect(within(profile).getByText("Profilo pubblico")).toBeInTheDocument();
    expect(
      screen.queryByText("Nessun risultato trovato."),
    ).not.toBeInTheDocument();
  });
  it("finds the published Scordovillo session and offers archives for a miss", async () => {
    render(<CommandPalette onOpenChange={vi.fn()} open />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "Scordovillo" } });
    expect(
      await screen.findByText(/Consiglio comunale aperto su Scordovillo/),
    ).toBeInTheDocument();
    const session = screen.getByRole("option", {
      name: /Consiglio comunale aperto su Scordovillo/,
    });
    const resultsGroup = session.closest<HTMLElement>("[cmdk-group]")!;
    expect(within(resultsGroup).getAllByRole("option")[0]).toBe(session);
    expect(
      within(session).getByText(/Contesto da fonti editoriali/),
    ).toBeInTheDocument();
    expect(within(session).getByText("Seduta")).toBeInTheDocument();
    expect(
      within(session).getByText("Stato della seduta non verificato"),
    ).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "zzzzinesistente" } });
    expect(
      screen.queryByText(/Consiglio comunale aperto su Scordovillo/),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("Ricerca nell'indice civico..."),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Nessuna corrispondenza nell’indice/),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Consulta tutte le sedute e gli ordini del giorno"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Cerca un atto nell’Albo civico"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", {
        name: "Consulta l’archivio delle proposte civiche",
      }),
    ).toBeInTheDocument();
  });
  it("opens a matching civic proposal directly from search", async () => {
    const onOpenChange = vi.fn();
    const previousUrl = window.location.href;
    const storageKey = "lt-command-palette-recents";
    const previousRecents = window.localStorage.getItem(storageKey);
    try {
      render(<CommandPalette onOpenChange={onOpenChange} open />);
      fireEvent.change(screen.getByRole("combobox"), {
        target: { value: "microforesta urbana" },
      });
      const result = await screen.findByRole("option", {
        name: /Microforesta urbana.*Proposta civica/i,
      });
      expect(within(result).getByText("Scheda e fonti")).toBeInTheDocument();
      fireEvent.click(result);
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(window.location.pathname).toBe("/proposte-civiche");
      expect(new URLSearchParams(window.location.search).get("proposta")).toBe(
        "microforesta-urbana-lamezia-respira-vescio-scaramuzzino-2026",
      );
    } finally {
      window.history.replaceState({}, "", previousUrl);
      if (previousRecents === null) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, previousRecents);
    }
  });

  it("opens the proposal archive from a no-match result without inventing a dossier", async () => {
    const onOpenChange = vi.fn();
    const previousUrl = window.location.href;
    const storageKey = "lt-command-palette-recents";
    const previousRecents = window.localStorage.getItem(storageKey);
    try {
      render(<CommandPalette onOpenChange={onOpenChange} open />);
      fireEvent.change(screen.getByRole("combobox"), {
        target: { value: "zzzzinesistente" },
      });
      const fallback = await screen.findByRole("option", {
        name: "Consulta l’archivio delle proposte civiche",
      });
      fireEvent.click(fallback);
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(window.location.pathname).toBe("/proposte-civiche");
      expect(window.location.search).toBe("");
    } finally {
      window.history.replaceState({}, "", previousUrl);
      if (previousRecents === null) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, previousRecents);
    }
  });

  it("starts with three shortcuts instead of listing every section", () => {
    render(<CommandPalette onOpenChange={vi.fn()} open />);
    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(
      screen.getByRole("option", { name: "Contratti pubblici" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: /API e sviluppatori/ }),
    ).not.toBeInTheDocument();
  });
});
