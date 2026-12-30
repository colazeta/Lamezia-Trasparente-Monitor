import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import axe from "axe-core";
import fatti from "@/data/cronacaAltriFatti.json";
import edizione from "@/data/cronaca.json";
import {
  archivio,
  coperturaMensile,
  famiglie,
  fasi,
  filtra,
  leggiArchivio,
  registroUnico,
  numeroArticoli,
  serieStorica,
  voci,
  vuoti,
  type Episodio,
} from "@/lib/cronaca";
import { allaStessaData, variazione } from "@/lib/cronacaConfronto";
import { ancora, csv, episodioDa, leggiFiltri, scriviFiltri } from "@/lib/cronacaScambio";
import { Cronaca } from "@/pages/Cronaca";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("Cronaca di Lamezia", () => {
  it("termina con la paginazione e sposta le azioni negli strumenti", () => {
    const { container } = render(<Cronaca />);
    const pager = screen.getByRole("navigation", { name: "Pagine degli episodi" });
    expect(pager.parentElement?.lastElementChild).toBe(pager);
    expect(container.querySelector(".cr-mast")?.lastElementChild).toBe(pager.parentElement);
    expect(screen.queryByText("Come leggere le schede")).toBeNull();
    expect(screen.queryByText("Copertura mensile e qualità delle date")).toBeNull();
    expect(screen.queryByRole("button", { name: "Scarica CSV" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Filtri" }));
    const strumenti = within(screen.getByLabelText("Filtri della rassegna"));
    expect(strumenti.getByRole("button", { name: "Scarica CSV" })).toBeTruthy();
    expect(strumenti.getByRole("button", { name: "Copia link" })).toBeTruthy();
    expect(strumenti.getByText("Per mese")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Informazioni sulla rassegna" }));
    expect(screen.getByText("Come leggere le schede")).toBeTruthy();
  });

  it("integra i fatti generali secondo la data, senza attribuire condotte", () => {
    const items = filtra(archivio!, { ...vuoti, famiglia: "Cronaca generale" });
    expect(items).toHaveLength(fatti.length);
    expect(items.every(e => e.catalogo === "generale" && !e.offences.length)).toBe(true);
    expect(items.map(e => e.temporal.start)).toEqual(fatti.map(r => r.giorno).sort().reverse());
    expect(csv(items, "")).toContain("generale");
    expect(episodioDa(ancora(items[0].event_id))).toEqual(items[0]);
    render(<Cronaca />);
    fireEvent.change(screen.getByLabelText("Tipologia"), { target: { value: "CG01" } });
    expect(screen.getAllByRole("article")[0].textContent).toContain("SP 113");
  });

  it("rifiuta duplicati, fonti riusate e codici estranei", () => {
    const r = fatti[0];
    expect(registroUnico([...fatti, r])).toBeNull();
    expect(registroUnico([{ ...r, codice: "I02" }])).toBeNull();
    expect(registroUnico([{ ...r, fonti: [r.fonti[0]] }])).toBeNull();
    expect(registroUnico([{ ...r, fonti: [{ ...r.fonti[0],
      url: edizione.schede[0].evento.sources[0].url }, ...r.fonti.slice(1)] }])).toBeNull();
  });

  it("espone solo proiezioni pubbliche valide e il catalogo completo", () => {
    expect(voci.filter(v => !v.codice.startsWith("CG"))).toHaveLength(69);
    expect(new Set(voci.map((t) => t.codice)).size).toBe(75);
    expect(famiglie).toHaveLength(17);
    expect(archivio?.length).toBe(edizione.schede.length + fatti.length);
    expect(archivio?.length).toBeGreaterThan(0);
  });

  it("rifiuta duplicati e contenuti fuori dal perimetro pubblico", () => {
    const prima = edizione.schede[0];
    const evento = prima.evento;
    for (const patch of [
      { record_status: "verified_source" },
      { event_id: "email" },
      { quality: { ...evento.quality, privacy_review: "required" } },
      {
        locations: [
          {
            ...evento.locations[0],
            geometry: { type: "Point", coordinates: [1, 1] },
          },
        ],
      },
      { locations: [{ ...evento.locations[0], role: "arrest" }] },
      { locations: [{ ...evento.locations[0], municipality: "Altrove" }] },
      { temporal: { start: "2024-12-31", precision: "exact_date" } },
      { temporal: { start: "2026-02-30", precision: "exact_date" } },
      { sources: [evento.sources[0]] },
      {
        sources: evento.sources.slice(0, 2).map((s, i) => ({
          ...s,
          url: "https://" + (i ? "www." : "") + "cityonelamezia.it/articolo-" + i,
        })),
        quality: { ...evento.quality, source_count: 2 },
      },
      {
        sources: evento.sources.map((s) => ({
          ...s,
          url: "javascript:alert(1)",
        })),
      },
      {
        sources: evento.sources.map((s) => ({
          ...s,
          url: "https://www.ansa.it@fake.example/f",
        })),
      },
      {
        sources: evento.sources.map((s) => ({
          ...s,
          source_id: evento.sources[0].source_id,
        })),
      },
      { nome: "vietato" },
    ])
      expect(
        leggiArchivio({
          ...edizione,
          schede: [{ ...prima, evento: { ...evento, ...patch } }],
        }),
      ).toBeNull();
    expect(leggiArchivio({ ...edizione, schede: [prima, prima] })).toBeNull();
    expect(
      leggiArchivio({ ...edizione, schede: [{ ...prima, codici: ["ZZZ"] }] }),
    ).toBeNull();
    expect(leggiArchivio({ ...edizione, catalogo: "altro" })).toBeNull();
  });

  it("distingue gli obiettivi e conta una volta le pubblicazioni condivise", () => {
    const casi = filtra(archivio!, {
      ...vuoti,
      mese: "2026-01",
      tipo: "T05",
    }).filter((e) => e.temporal.start === "2026-01-11");
    expect(casi).toHaveLength(2);
    expect(numeroArticoli(casi)).toBeLessThan(
      casi.flatMap((e) => e.sources).length,
    );
    expect(casi.some((e) => e.offences[0].attempt_status === "attempted")).toBe(
      true,
    );
  });

  it("separa la data del fatto dalla data di pubblicazione e conserva gli intervalli", () => {
    const cerca = (mese: string, q: string) =>
      filtra(archivio!, { ...vuoti, mese, q });
    expect(cerca("2026-03", "autocarro").length).toBeGreaterThan(0);
    expect(
      cerca("2026-04", "autocarro").every(
        (e) => e.temporal.start !== "2026-03-23",
      ),
    ).toBe(true);
    const auto = cerca("intervallo", "piazzale").find(
      (e) => e.temporal.start === "2026-08-31",
    );
    expect(auto).toBeDefined();
    for (const m of ["2026-08", "2026-09"])
      expect(cerca(m, "piazzale")).not.toContain(auto);
  });

  it("riunisce i codici di un singolo episodio e collega le fonti originali", () => {
    render(<Cronaca />);
    fireEvent.change(screen.getByLabelText("Periodo del fatto"), {
      target: { value: "2026-12" },
    });
    fireEvent.change(screen.getByLabelText("Testata"), {
      target: { value: "LaC News24" },
    });
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "T02 V01" },
    });
    const card = screen
      .getByText("Tentativo di furto in casa e aggressione")
      .closest("article")!;
    expect(within(card).getByText("T02")).toBeTruthy();
    expect(within(card).getByText("V01")).toBeTruthy();
    fireEvent.click(card.querySelector("summary")!);
    expect(
      card.querySelectorAll("a[href^='https://']").length,
    ).toBeGreaterThanOrEqual(2);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "zzzzzzzz" },
    });
    expect(screen.getByText(/Nessuna scheda/)).toBeTruthy();
    fireEvent.click(screen.getByText("Azzera filtri"));
    expect(screen.getAllByRole("article").length).toBeGreaterThan(1);
  });

  it("sfoglia tutte le tipologie e passa dal catalogo alle relative schede", () => {
    const { container } = render(<Cronaca />);
    fireEvent.change(screen.getByLabelText("Periodo del fatto"), { target: { value: "2026" } });
    const pannello = container.querySelector(".cr-catalogue")!;
    fireEvent.click(pannello.querySelector("summary")!);
    expect(pannello.querySelectorAll("button[data-tipo]")).toHaveLength(voci.length);
    fireEvent.change(screen.getByLabelText("Cerca una categoria"), { target: { value: "T05" } });
    expect(pannello.querySelectorAll("button[data-tipo]")).toHaveLength(1);
    const codice = within(pannello as HTMLElement).getByText("T05");

    fireEvent.click(codice);
    expect(pannello.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(container.querySelector(".cr-filters"));
    expect(screen.getAllByRole("article").length).toBe(
      filtra(archivio!, { ...vuoti, mese: "2026", tipo: "T05" }).slice(0, 6).length,
    );
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(screen.getAllByRole("article").length).toBe(
      Math.min(archivio!.length, 6),
    );
    const filtri = screen.getByRole("button", { name: "Filtri" });
    fireEvent.click(filtri);
    expect(filtri.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(filtri);
    expect(filtri.getAttribute("aria-expanded")).toBe("false");
  });

  it("mostra le lacune e conta una sola volta articoli condivisi e intervalli", () => {
    const gennaio = archivio!.filter((e) => e.temporal.start === "2026-01-11");
    const lungo = archivio!.find((e) => e.temporal.start === "2026-08-31")!;
    const righe = coperturaMensile([...gennaio, lungo], "2027-01-10");
    expect(righe).toHaveLength(26);
    expect(righe[12]).toEqual({
      chiave: "2026-01",
      schede: 2,
      articoli: numeroArticoli(gennaio),
    });
    expect(righe[19].schede + righe[20].schede).toBe(0);
    expect(righe[24].chiave).toBe("2027-01");
    expect(righe[25]).toMatchObject({ chiave: "intervallo", schede: 1 });
  });

  it("apre le fonti dal titolo e riordina per pubblicazione senza cambiare la data del fatto", async () => {
    window.history.replaceState(null, "", "/cronaca/?ordine=articoli");
    const { container } = render(<Cronaca />);
    const first = screen.getAllByRole("article")[0];
    const latest = archivio!.flatMap(e => e.sources.map(s => s.published_at)).sort().at(-1);
    expect(first.querySelector(".cr-sources time:last-of-type")).toBeTruthy();
    expect([...first.querySelectorAll(".cr-sources time")].at(-1)).toHaveAttribute("datetime", latest);
    const title = first.querySelector("h3 button")!;
    fireEvent.click(title);
    expect(first.querySelector("details")!.open).toBe(true);
    fireEvent.click(first.querySelector("summary")!);
    expect(first.querySelector("details")!.open).toBe(false);
    fireEvent.change(screen.getByLabelText("Ordina per"), { target: { value: "fatti" } });
    expect(container.querySelector("article")).toHaveAttribute("id", "fatto-" + archivio![0].event_id);
  });

  it("mantiene data e famiglia passando dalle notizie alle statistiche", () => {
    const { container } = render(<Cronaca />);
    fireEvent.click(screen.getByRole("button", { name: "Informazioni sulla rassegna" }));
    const nota = container.querySelector(".cr-note")!;
    expect(nota.textContent).toContain("non misurano la criminalità");
    expect(nota.compareDocumentPosition(container.querySelector(".cr-views")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const episodio = archivio!.find(e => !e.temporal.end)!;
    const riga = container.querySelector("#fatto-" + episodio.event_id)!;
    expect(riga.textContent).not.toContain("Ultimo articolo");
    fireEvent.click(riga.querySelector(".cr-stamp button")!);
    const giorno = episodio.temporal.start;
    const famiglia = episodio.tipi[0].famiglia;
    fireEvent.click(riga.querySelector(".cr-stamp button:last-child")!);
    const filtro = { ...vuoti, giorno, famiglia };
    expect(leggiFiltri(scriviFiltri(filtro))).toEqual(filtro);
    expect(leggiFiltri("?giorno=2026-02-31")).toEqual(vuoti);
    fireEvent.click(screen.getByRole("button", { name: "Statistiche" }));
    fireEvent.click(screen.getByRole("button", { name: "Fonti" }));
    expect(container.querySelector(".cr-panel dd")?.textContent).toBe(String(filtra(archivio!, filtro).length));
    fireEvent.click(screen.getByRole("button", { name: "Andamento" }));
    fireEvent.click(container.querySelector('[data-month="' + giorno.slice(0, 7) + '"]')!);
    expect(screen.getByLabelText("Periodo del fatto")).toHaveValue(giorno.slice(0, 7));
    expect(screen.getByLabelText("Famiglia")).toHaveValue(famiglia);
  });

  it("filtra dagli istogrammi e conserva gli intervalli fuori dalle barre", () => {
    const { container } = render(<Cronaca />);
    fireEvent.click(screen.getByRole("button", { name: "Filtri" }));
    fireEvent.click(screen.getByText("Per mese"));
    const barre = [...container.querySelectorAll<HTMLButtonElement>(".cr-bars button")];
    const tot = barre.reduce((n, b) => n + (Number(b.querySelector("b")?.textContent) || 0), 0);
    expect(tot + filtra(archivio!, { ...vuoti, mese: "intervallo" }).length).toBe(archivio!.length);
    const luglio = screen.getByRole("button", { name: /Filtra 2026-07/ });
    fireEvent.click(luglio);
    expect(luglio.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getAllByRole("article")).toHaveLength(Math.min(6, filtra(archivio!, { ...vuoti, mese: "2026-07" }).length));
    fireEvent.click(luglio);
    expect(luglio.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(container.querySelector(".cr-caption button")!);
    expect(screen.getAllByRole("article")).toHaveLength(Math.min(6, filtra(archivio!, { ...vuoti, mese: "intervallo" }).length));
  });

  it("apre il mese scelto dalla copertura e azzera la ricerca", () => {
    window.history.replaceState(null, "", "/cronaca/?mappa=ipotesi");
    render(<Cronaca />);
    expect(screen.getByRole("button", { name: "Ipotesi di reato" })).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "nessunriscontro" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Statistiche" }));
    fireEvent.click(screen.getByRole("button", { name: "Fonti" }));
    fireEvent.click(screen.getByText("Copertura mensile e qualità delle date"));
    fireEvent.click(within(screen.getByText("Copertura mensile e qualità delle date").closest("details")!).getByRole("button", { name: /luglio 2026/i }));
    expect(screen.queryByRole("button", { name: "Ipotesi di reato" })).toBeNull();
    expect(screen.getByText("Coltivazioni su un’area del demanio marittimo")).toBeTruthy();
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("");
    expect(screen.getAllByRole("article").length).toBe(
      filtra(archivio!, { ...vuoti, mese: "2026-07" }).length,
    );
  });

  it("filtra per luogo senza attribuire una posizione ai fatti noti solo a livello comunale", () => {
    const { container } = render(<Cronaca />);
    fireEvent.click(screen.getByRole("button", { name: "Filtri" }));
    const luogo = archivio!.find((item) => item.luogo.livello === "Comune")!.luogo;
    fireEvent.change(screen.getByLabelText("Luogo indicato"), { target: { value: luogo.id } });
    expect(screen.getAllByRole("article")).toHaveLength(
      Math.min(6, filtra(archivio!, { ...vuoti, luogo: luogo.id }).length),
    );
    expect(container.querySelector(".cr-show-place")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Vai agli episodi" }));
    expect(document.activeElement).toBe(container.querySelector("#cr-list"));
    fireEvent.click(screen.getByRole("button", { name: "Rimuovi filtro Solo comune indicato" }));
    expect(screen.getByLabelText("Luogo indicato")).toHaveValue("");
  });

  it("riapre la vista condivisa con i filtri della ricerca", () => {
    window.history.replaceState(null, "", "/cronaca/?periodo=2025#statistiche");
    render(<Cronaca />);
    expect(screen.getByRole("button", { name: "Statistiche" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Periodo del fatto")).toHaveValue("2025");
  });

  it("non presenta violazioni di accessibilità rilevabili in jsdom", async () => {
    const { container } = render(<Cronaca />);
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  }, 30000);
});

describe("Territorio e statistiche", () => {
  it("collega esplicitamente ogni episodio a un luogo ammesso", async () => {
    const { default: indice } = await import("@/data/cronacaLuoghi.json");
    const { luoghi } = await import("@/lib/cronacaLuoghi");
    expect(Object.keys(indice).sort()).toEqual(archivio!.filter(e => e.catalogo === "criminologico").map(e => e.event_id).sort());
    for (const k of Object.values(indice)) {
      expect(Object.hasOwn(luoghi, k)).toBe(true);
      const [[s, w], [n, e]] = luoghi[k].bounds;
      expect(n).toBeGreaterThan(s);
      expect(e).toBeGreaterThan(w);
    }
  });

  it("separa fatto, pubblicazione e precisione geografica", () => {
    const anno = filtra(archivio!, { ...vuoti, mese: "2025" });
    expect(anno.some(e => e.sources.every(s => s.published_at.startsWith("2026")))).toBe(true);
    const roghi = anno.filter(e => e.temporal.start === "2025-05-17" && e.tipi.some(t => t.codice === "I02"));
    expect(roghi).toHaveLength(2);
    expect(numeroArticoli(roghi)).toBeLessThan(roghi.flatMap(e => e.sources).length);
    expect(roghi.find(e => e.quality.has_source_conflict)?.luogo.livello).toBe("Comune");
    expect(filtra(roghi, { ...vuoti, luogo: "anncsu:1245327" })).toHaveLength(1);
  });

  it("aggiorna le statistiche con gli stessi filtri delle schede", () => {
    render(<Cronaca />);
    fireEvent.click(screen.getByRole("button", { name: "Statistiche" }));
    fireEvent.change(screen.getByLabelText("Periodo del fatto"), { target: { value: "2025" } });
    fireEvent.click(screen.getByRole("button", { name: "Fonti" }));
    const pannello = screen.getByRole("region", { name: "Statistiche della selezione" });
    const risultati = filtra(archivio!, { ...vuoti, mese: "2025" });
    expect(pannello.querySelector("dd")?.textContent).toBe(String(risultati.length));
    expect(pannello.querySelectorAll("dd")[1].textContent).toBe(String(numeroArticoli(risultati)));
    fireEvent.click(screen.getByRole("button", { name: "Leggi le schede" }));
    expect(screen.getAllByRole("article")).toHaveLength(Math.min(6, risultati.length));
  });

  it("dà a ogni vista un solo compito", () => {
    const { container } = render(<Cronaca />);
    const ha = (s: string) => !!container.querySelector(s);
    expect([ha("article"), ha(".cr-stat")]).toEqual([true, false]);
    fireEvent.click(screen.getByRole("button", { name: "Statistiche" }));
    expect([ha("article"), ha(".cr-stat"), ha(".cr-mappa")]).toEqual([false, true, false]);
    expect(screen.queryByRole("searchbox")).toBeNull();
    // Una scheda per volta: il grafico dei mesi non resta sotto le categorie.
    expect(ha(".cr-month-grid")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Categorie" }));
    expect([ha(".cr-month-grid"), ha(".cr-classifica")]).toEqual([false, true]);
    // I luoghi stanno sulla mappa, non qui.
    expect(container.querySelector(".cr-stat")!.textContent).not.toMatch(/Nicastro|Via del Progresso/);
    fireEvent.click(screen.getByRole("button", { name: "Ultime" }));
    expect([ha("article"), ha(".cr-stat")]).toEqual([true, false]);
  });
});

describe("Serie temporali della rassegna", () => {
  it("riassegna un intervallo solo se interamente contenuto nel trimestre", () => {
    const auto = archivio!.find(e => e.temporal.start === "2026-08-31")!;
    const mensile = serieStorica([auto], "2026-12", 1);
    expect(mensile.righe).toHaveLength(24);
    expect(mensile.esclusi).toBe(1);
    expect(mensile.righe.flatMap(r => r.eventi)).toHaveLength(0);
    const trimestri = serieStorica([auto], "2026-12", 3, "2026");
    expect(trimestri.righe).toHaveLength(4);
    expect(trimestri.righe[2].eventi).toEqual([auto]);
    expect(trimestri.esclusi).toBe(0);
  });

  it("riconcilia schede e periodi senza duplicare i codici multipli", () => {
    for (const passo of [1, 3] as const) {
      const { righe, esclusi } = serieStorica(archivio!, archivio!.map(e => e.updated_at).sort().at(-1)!, passo);
      expect(righe.flatMap(r => r.eventi).length + esclusi).toBe(archivio!.length);
    }
  });

  it("riconcilia mesi, testate e conteggi tematici", async () => {
    const { default: dati } = await import("@/data/cronacaSpoglio.json");
    const viste = new Set<string>();
    for (const r of dati.verifiche) {
      const k = r.testata + "/" + r.mese;
      expect(viste.has(k)).toBe(false);
      viste.add(k);
      expect(r.selezionate).toBeLessThanOrEqual(r.lette);
      for (const n of Object.values(r.temi)) expect(n).toBeLessThanOrEqual(r.selezionate);
      if (r.stato === "riscontro") expect(r.lette).toBe(r.attese);
      if (r.stato === "vuoto") expect(r.lette).toBe(0);
    }
    for (const h of ["cityonelamezia.it", "www.lameziaterme.it", "www.corrieredellacalabria.it", "www.corrieredilamezia.it"]) {
      for (const anno of [2025, 2026]) {
        for (let m = 1; m <= 12; m++) {
          expect(viste.has(h + "/" + anno + "-" + String(m).padStart(2, "0"))).toBe(true);
        }
      }
    }
  });

  it("aggiorna i grafici e mantiene separato lo spoglio", () => {
    render(<Cronaca />);
    fireEvent.click(screen.getByRole("button", { name: "Statistiche" }));
    fireEvent.click(screen.getByRole("button", { name: "Categorie" }));
    const intervallo = screen.getByRole("combobox", { name: "Intervallo" });
    fireEvent.change(intervallo, { target: { value: "1" } });
    fireEvent.change(screen.getByLabelText("Periodo del fatto"), { target: { value: "2025" } });
    const scelta = screen.getByLabelText("Periodo · Confronto tra fenomeni");
    expect(scelta.querySelectorAll("option")).toHaveLength(12);
    fireEvent.change(screen.getByRole("combobox", { name: "Fenomeno da confrontare" }), { target: { value: "Rapine" } });
    expect(screen.getByText(/Rapine \(R01, R02\)/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Fonti" }));
    expect(screen.getByText("Spoglio degli archivi")).toBeTruthy();
    fireEvent.change(screen.getByRole("combobox", { name: "Archivio da esplorare" }), { target: { value: "cityonelamezia.it" } });
    expect(screen.getByText(/Articoli di City One per mese/)).toBeTruthy();
    expect(screen.getByLabelText("Periodo · Temi nella stampa locale").querySelectorAll("option").length).toBeGreaterThanOrEqual(24);
  });
});

describe("Sviluppi, collegamenti e riuso", () => {
  const prosciolto = archivio!.find((e) => e.fase?.id === "proscioglimento")!;

  it("assegna una fase a ogni sviluppo e a nessun altro episodio", () => {
    for (const e of archivio!) expect(!!e.fase).toBe(!!e.procedural_summary);
    const conta = (sviluppi: string) => filtra(archivio!, { ...vuoti, sviluppi }).length;
    expect(conta("noti")).toBeGreaterThan(0);
    expect(fasi.reduce((n, f) => n + conta(f.id), 0)).toBe(conta("noti"));
    expect(conta("noti") + conta("nessuno")).toBe(archivio!.length);
    const senza = edizione.schede.find((s) => !("fase" in s))!;
    for (const fase of ["indagini", "colpevole"])
      expect(leggiArchivio({ ...edizione, schede: [{ ...senza, fase }] })).toBeNull();
  });

  it("mostra l’esito prima di aprire le fonti", () => {
    window.history.replaceState(null, "", "/cronaca/?sviluppi=proscioglimento");
    const { container } = render(<Cronaca />);
    const schede = [...container.querySelectorAll("article")];
    expect(schede).toHaveLength(filtra(archivio!, { ...vuoti, sviluppi: "proscioglimento" }).length);
    const esito = schede[0].querySelector(".cr-outcome")!;
    expect(esito.closest("details")).toBeNull();
    expect(esito.textContent).toContain(prosciolto.procedural_summary!);
  });

  it("apre la scheda collegata anche oltre la prima pagina", () => {
    window.history.replaceState(null, "", "/cronaca/" + ancora(prosciolto.event_id));
    const { container } = render(<Cronaca />);
    const scheda = container.querySelector(`[id="fatto-${prosciolto.event_id}"]`)!;
    expect(archivio!.indexOf(prosciolto)).toBeGreaterThan(15);
    expect(scheda.querySelector("details")!.open).toBe(true);
    expect(document.activeElement).toBe(scheda);
    expect(scheda.querySelector(".cr-dossier aside")?.textContent).toContain(prosciolto.procedural_summary!);
    expect(scheda.querySelectorAll(".cr-papers a")).toHaveLength(prosciolto.sources.length);
    const dateFonti = [...new Set(prosciolto.sources.map(s => s.published_at))].sort();
    if (dateFonti.length > 1) {
      expect([...scheda.querySelectorAll(".cr-dossier ol time")].map(t => t.getAttribute("datetime"))).toEqual(dateFonti);
    }
    expect(episodioDa("#fatto-inesistente")).toBeUndefined();
    expect(episodioDa("#statistiche")).toBeUndefined();
  });

  it("passa all’episodio vicino e chiude quello aperto", async () => {
    const { container } = render(<Cronaca />);
    const apri = (i: number) => container.querySelector<HTMLElement>(`[id="fatto-${archivio![i].event_id}"]`)!;
    fireEvent.click(apri(5).querySelector("h3 button")!);
    const altri = within(apri(5)).getByRole("navigation", { name: "Altri episodi" });
    fireEvent.click(within(altri).getByRole("button", { name: /^Precedente/ }));
    await waitFor(() => expect(document.activeElement).toBe(apri(6)));
    expect(apri(6).querySelector("details")!.open).toBe(true);
    expect(screen.getByRole("button", { name: "Pagina 2" })).toHaveAttribute("aria-current", "page");
    expect(within(apri(6)).getByRole("button", { name: /^Più recente/ })).toBeTruthy();
  });

  it("non confronta il primo anno dell’archivio con quello prima", () => {
    window.history.replaceState(null, "", "/cronaca/?periodo=2025#statistiche");
    const { container } = render(<Cronaca />);
    expect(container.querySelector(".cr-sintesi")!.textContent).toContain("non reati avvenuti");
    expect(container.querySelector(".cr-sintesi")!.textContent).not.toContain("2024");
    expect(container.querySelector(".cr-legenda")!.textContent).toBe("2025");
    expect(screen.queryByRole("button", { name: "Differenze" })).toBeNull();
  });

  it("conserva i filtri in un indirizzo e ignora i valori sconosciuti", () => {
    const f = { ...vuoti, q: "via D’Ippolito", mese: "2025", tipo: "I02", fonte: "City One", sviluppi: "nessuno" };
    expect(leggiFiltri(scriviFiltri(f))).toEqual(f);
    expect(scriviFiltri(vuoti)).toBe("");
    expect(leggiFiltri("?tipo=ZZ9&periodo=1999&testata=altro&sviluppi=colpevole&luogo=x")).toEqual(vuoti);
  });

  it("esporta la selezione con fonti, collegamento e avvertenza", () => {
    const testo = csv([prosciolto], "https://esempio.test/cronaca/");
    const [intestazione, riga, ...altre] = testo.split("\r\n");
    expect(altre).toHaveLength(0);
    expect(intestazione.split(",")).toContain("avvertenza");
    expect(riga).toContain("https://esempio.test/cronaca/#fatto-" + prosciolto.event_id);
    for (const s of prosciolto.sources) expect(riga).toContain(s.url);
    expect(riga).toContain("Non misura i reati");
    const virgolette = { ...prosciolto, title: 'Detto "Prova", via X' };
    expect(csv([virgolette], "")).toContain('"Detto ""Prova"", via X"');
  });
});

describe("Confronto con l’anno precedente", () => {
  const fino = archivio!.map((e) => e.updated_at).sort().at(-1)!;
  const caso = (start: string, end?: string) =>
    ({ ...archivio![0], temporal: { start, ...(end && { end }), precision: "exact_date" } }) as Episodio;

  it("conta fino alla stessa data dei due anni e lascia fuori il resto", () => {
    const items = [
      caso("2025-01-01"), caso("2025-12-21"), caso("2025-12-22"), caso("2025-12-20", "2025-12-22"),
      caso("2025-12-31", "2026-01-01"), caso("2026-01-01", "2026-01-29"), caso("2026-08-31", "2026-09-01"),
      caso("2026-12-21"),
    ];
    expect(allaStessaData(items, "2026-12-21T10:00:00+00:00")).toEqual({ anno: 2026, prima: 2, ora: 3 });
    expect(allaStessaData(items, "2027-01-31T10:00:00+00:00")).toEqual({ anno: 2027, prima: 1, ora: 0 });
  });

  it("indica la percentuale solo quando la base la rende leggibile", () => {
    expect(variazione({ anno: 2026, prima: 40, ora: 35 })).toEqual({ differenza: "−5", percentuale: "−13%" });
    expect(variazione({ anno: 2026, prima: 13, ora: 15 })).toEqual({ differenza: "+2", percentuale: "+15%" });
    expect(variazione({ anno: 2026, prima: 1, ora: 3 })).toEqual({ differenza: "+2", percentuale: "" });
    expect(variazione({ anno: 2026, prima: 19, ora: 19 })).toEqual({ differenza: "=", percentuale: "" });
  });

  it("offre il confronto per ogni famiglia e tipologia del catalogo", () => {
    const { container } = render(<Cronaca />);
    const cifre = (el: Element) =>
      [...el.querySelectorAll(":scope > .cr-figures > span")].map((x) => x.lastChild!.textContent);
    const attese = (filtro: Partial<typeof vuoti>) => {
      const c = allaStessaData(filtra(archivio!, { ...vuoti, ...filtro }), fino);
      return [String(c.prima), String(c.ora), variazione(c).differenza];
    };
    fireEvent.click(container.querySelector(".cr-catalogue > summary")!);
    fireEvent.click(screen.getByText("Confronta anni"));
    const righe = [...container.querySelectorAll(".cr-families summary")];
    expect(righe.map(cifre)).toEqual(famiglie.map((famiglia) => attese({ famiglia })));
    const tipi = [...container.querySelectorAll(".cr-families button[data-tipo]")];
    expect(tipi.map(cifre)).toEqual(voci.map((v) => attese({ tipo: v.codice })));
  });

  it("segue la ricerca ma non il periodo, che appartiene al confronto", () => {
    const { container } = render(<Cronaca />);
    const pannelli = () => [...container.querySelectorAll(".cr-compare")];
    const valori = (el: Element) => [...el.querySelectorAll("dd")].slice(0, 2).map((d) => Number(d.textContent));
    const atteso = (c: ReturnType<typeof allaStessaData>) => [c.prima, c.ora];
    expect(pannelli().map(valori)).toEqual([atteso(allaStessaData(archivio!, fino))]);
    fireEvent.change(screen.getByLabelText("Periodo del fatto"), { target: { value: "2025" } });
    expect(pannelli()).toHaveLength(1);
    fireEvent.change(screen.getByLabelText("Tipologia"), { target: { value: "I02" } });
    expect(valori(pannelli()[1])).toEqual(atteso(allaStessaData(filtra(archivio!, { ...vuoti, tipo: "I02" }), fino)));
  });
});
