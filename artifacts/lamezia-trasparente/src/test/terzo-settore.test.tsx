import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { defaultFilter } from "cmdk";
import { searchSections } from "@/components/search/sectionSearch";
import {
  SEZIONI,
  altri,
  beneficiari,
  cerca,
  csv,
  registro,
  stato,
  totali,
} from "@/data/terzoSettore";
import { TerzoSettore } from "@/pages/TerzoSettore";

afterEach(cleanup);

describe("dati del Terzo settore", () => {
  it("quadra con i totali pubblicati per Lamezia", () => {
    const { importo: del2025, ...conteggi2025 } = totali("2025");
    expect(conteggi2025).toEqual({ ammessi: 90, pagati: 64, scelte: 8804 });
    expect(del2025).toBeCloseTo(240465.46, 2);
    const { importo: del2024, ...conteggi2024 } = totali("2024");
    expect(conteggi2024).toEqual({ ammessi: 89, pagati: 64, scelte: 8707 });
    expect(del2024).toBeCloseTo(217901.02, 2);
  });

  it("classifica ogni ente del registro una volta sola", () => {
    expect(SEZIONI.map((s) => cerca("", s).length)).toEqual([
      98, 38, 36, 21, 1,
    ]);
    expect(new Set(registro.map((e) => e.registro)).size).toBe(registro.length);
    const codici = [...registro, ...altri].flatMap((e) => e.cf ?? []);
    expect(new Set(codici).size).toBe(codici.length);
    for (const cf of codici) expect(cf).toMatch(/^\d{11}$/);
  });

  it("distingue chi riceve, chi è ammesso e chi è fuori dall’elenco", () => {
    const n = (s: string) => registro.filter((e) => stato(e) === s).length;
    expect([n("riceve"), n("ammesso"), n("fuori")]).toEqual([50, 14, 130]);
    const extra = (s: string) => altri.filter((e) => stato(e) === s).length;
    expect([extra("riceve"), extra("ammesso")]).toEqual([14, 12]);
    expect(n("riceve") + extra("riceve")).toBe(totali("2025").pagati);
    expect(n("ammesso") + extra("ammesso") + totali("2025").pagati).toBe(totali("2025").ammessi);
  });

  it("non pubblica dati sulle persone", () => {
    expect(JSON.stringify([registro, altri])).not.toMatch(
      /rappresentante|presidente|email|pec"/i,
    );
  });

  it("trova un ente anche con la denominazione ufficiale", () => {
    expect(cerca("manifestazioni artistiche").map((e) => e.nome)).toEqual([
      "AMA Calabria ETS",
    ]);
    expect(cerca("unita' inesistente")).toEqual([]);
  });

  it("esporta una riga per ente con i decimali italiani", () => {
    const righe = csv().split("\r\n");
    expect(righe).toHaveLength(registro.length + altri.length + 1);
    expect(righe.find((r) => r.startsWith("Adiconsum"))).toContain(
      ";2458;44222,94;2490;39923,58",
    );
  });
});

describe("pagina del Terzo settore", () => {
  it("apre la classifica completa e la richiude", () => {
    render(<TerzoSettore />);
    const sezione = within(
      screen.getByRole("region", { name: "A chi va il 5 per mille" }),
    );
    expect(sezione.getAllByText(/firme, nel 2024/)).toHaveLength(12);
    fireEvent.click(sezione.getByRole("button"));
    expect(sezione.getAllByText(/firme, nel 2024/)).toHaveLength(
      beneficiari.length,
    );
  });

  it("mostra venti enti e apre gli altri a richiesta", () => {
    render(<TerzoSettore />);
    const elenco = within(screen.getByRole("region", { name: "Tutti gli enti iscritti" }));
    expect(elenco.getAllByRole("listitem")).toHaveLength(20);
    fireEvent.click(elenco.getByRole("button", { name: /Mostra tutti/ }));
    expect(elenco.getAllByRole("listitem")).toHaveLength(registro.length);
  });

  it("filtra l’elenco per nome e tipo", () => {
    render(<TerzoSettore />);
    fireEvent.change(screen.getByLabelText("Cerca un ente per nome"), {
      target: { value: "avis" },
    });
    expect(screen.getByRole("status").textContent).toBe("2 enti");
    fireEvent.change(screen.getByLabelText("Tipo di ente"), {
      target: { value: "Imprese sociali" },
    });
    expect(screen.getByRole("status").textContent).toBe("0 enti");
  });

  it("tiene visibile il limite della sede e spiega chi resta fuori", () => {
    render(<TerzoSettore />);
    expect(screen.getByText(/Conta la sede/)).toBeTruthy();
    expect(screen.getByText(/non è una mancanza/)).toBeTruthy();
  });

  it("si trova dalla ricerca del sito", () => {
    const voce = searchSections.find((s) => s.href === "/terzo-settore")!;
    const testo = `${voce.label} ${voce.keywords ?? ""} ${voce.group}`;
    for (const cercato of ["volontariato", "associazioni", "5x1000"])
      expect(defaultFilter(testo, cercato)).toBeGreaterThan(0);
    // Il filtro accetta lettere sparse: la voce non deve scavalcare altri temi.
    for (const altro of ["Scordovillo", "Aeroporto", "Microforesta"])
      expect(defaultFilter(testo, altro)).toBe(0);
  });
});
