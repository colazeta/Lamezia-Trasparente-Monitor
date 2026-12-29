import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ipotesi from "@/data/cronacaIpotesi.json";
import { archivio } from "@/lib/cronaca";
import { luoghi } from "@/lib/cronacaLuoghi";
import { calcolaDensita, colora, forma } from "@/lib/cronacaDensita";
import { superficie } from "@/lib/atlante/spalma";
import { Cronaca } from "@/pages/Cronaca";

const casi = archivio!.filter(e => Object.hasOwn(ipotesi, e.event_id));
const massa = (v: Float32Array) => v.reduce((a, b) => a + b, 0) * (25 / 1000) ** 2;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Densità della rassegna", () => {
  it("richiede una motivazione per ogni inclusione e conserva tutti gli episodi", () => {
    expect(casi.length).toBeGreaterThan(0);
    expect(casi).toHaveLength(Object.keys(ipotesi).length);
    expect(Object.values(ipotesi).every(motivo => motivo.trim())).toBe(true);
    const dati = calcolaDensita([...casi, ...casi]);
    expect(dati.soloComune).toBe(casi.filter(e => e.luogo.livello === "Comune").length);
    expect(dati.localizzati + dati.soloComune).toBe(casi.length);
    expect(massa(dati.valori)).toBeCloseTo(casi.length, 2);
  });

  it("conserva il peso di ciascun luogo, dalla via all’intero comune", () => {
    for (const luogo of Object.values(luoghi)) {
      const e = { event_id: "a", luogo };
      const dati = calcolaDensita([e, e]);
      expect(massa(dati.valori), luogo.nome).toBeCloseTo(1, 3);
    }
  });

  it("diluisce nelle zone grandi, somma i fatti e non sfuma oltre il perimetro", () => {
    const in_ = (luogo: (typeof luoghi)[string], n: number) =>
      calcolaDensita(Array.from({ length: n }, (_, i) => ({ event_id: String(i), luogo }))).valori;
    const alto = (v: Float32Array) => v.reduce((a, b) => Math.max(a, b), 0);
    const uno = in_(luoghi.nicastro, 1);
    const due = in_(luoghi.nicastro, 2);
    expect(alto(uno)).toBeCloseTo(1 / superficie(forma(luoghi.nicastro)), 2);
    expect(alto(due)).toBeCloseTo(2 * alto(uno), 5);
    // Un solo valore dentro, zero fuori: nessun alone.
    expect(new Set(uno).size).toBe(2);
    expect(alto(in_(luoghi.mazzini, 1))).toBeGreaterThan(50 * alto(uno));
  });

  it("usa classi fisse e lascia trasparente ciò che non ha episodi", () => {
    const pixel = new Uint8ClampedArray(16);
    colora([0, 0.3, 9, 40], pixel);
    expect(pixel[3]).toBe(0);
    expect(pixel[7]).toBeGreaterThan(0);
    expect(pixel.slice(8, 12)).toEqual(pixel.slice(12));
  });

  it("apre la mappa, cambia perimetro e lascia consultabili i casi senza posizione", async () => {
    const precedente = location.href;
    const svg = Object.getOwnPropertyDescriptor(SVGSVGElement.prototype, "createSVGRect");
    Object.defineProperty(SVGSVGElement.prototype, "createSVGRect", { value: () => ({}), configurable: true });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    try {
      await import("@/pages/CronacaMappa");
      history.replaceState(null, "", "#mappa");
      render(<Cronaca />);
      const iniziale = await screen.findByRole("button", { name: "Ipotesi di reato" }, { timeout: 10000 });
      expect(iniziale.getAttribute("aria-pressed")).toBe("true");
      expect(screen.getByRole("button", { name: /^Tutti i luoghi\b/ }).textContent).toContain(String(casi.length));
      fireEvent.click(screen.getByText("Tutta la cronaca"));
      expect(screen.getByRole("button", { name: /^Tutti i luoghi\b/ }).textContent).toContain(String(archivio!.length));
      expect(screen.queryAllByRole("article")).toHaveLength(0);
      fireEvent.click(screen.getByRole("button", { name: /^Solo comune/ }));
      expect(screen.getByText(/Nessuna posizione precisa in mappa/)).toBeTruthy();
      fireEvent.click(iniziale);
      expect(screen.getByRole("button", { name: /^Tutti i luoghi\b/ }).getAttribute("aria-pressed")).toBe("true");
      // Dal profilo di un luogo si apre direttamente la scheda dell’episodio.
      fireEvent.click(document.querySelectorAll<HTMLButtonElement>(".cr-places button")[1]);
      const fatto = document.querySelector(".cr-fatto button")!;
      const titolo = fatto.textContent!;
      fireEvent.click(fatto);
      expect(document.querySelector(".cr-map-panel")).toBeNull();
      expect(screen.getAllByRole("article").some(e => e.textContent?.includes(titolo))).toBe(true);
    } finally {
      history.replaceState(null, "", precedente);
      if (svg) Object.defineProperty(SVGSVGElement.prototype, "createSVGRect", svg);
      else Reflect.deleteProperty(SVGSVGElement.prototype, "createSVGRect");
    }
  }, 30000);
});
