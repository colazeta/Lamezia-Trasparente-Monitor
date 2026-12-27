import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import strade from "@/components/atlas/roads/streets.json";
import ipotesi from "@/data/cronacaIpotesi.json";
import { archivio } from "@/lib/cronaca";
import { luoghi } from "@/lib/cronacaLuoghi";
import { calcolaCalore, colora } from "@/lib/cronacaCalore";
import { Cronaca } from "@/pages/Cronaca";

const tracciati = new Map(strade.map(s => [s.place, s.lines as [number, number][][]]));
const casi = archivio!.filter(e => Object.hasOwn(ipotesi, e.event_id));
const massa = (v: Float64Array) => v.reduce((a, b) => a + b, 0) * (50 / 1000) ** 2;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Densità della rassegna", () => {
  it("richiede una motivazione per ogni inclusione ed esclude il comune", () => {
    expect(casi.length).toBeGreaterThan(0);
    expect(casi).toHaveLength(Object.keys(ipotesi).length);
    expect(Object.values(ipotesi).every(motivo => motivo.trim())).toBe(true);
    const dati = calcolaCalore([...casi, ...casi], tracciati);
    expect(dati.soloComune).toBe(casi.filter(e => e.luogo.livello === "Comune").length);
    expect(dati.localizzati + dati.soloComune).toBe(casi.length);
    expect(massa(dati.valori)).toBeCloseTo(dati.localizzati, 7);
  });

  it("conserva il peso di ciascun luogo anche sulle strade e ai bordi", () => {
    for (const luogo of Object.values(luoghi)) {
      const e = { event_id: "a", luogo };
      const dati = calcolaCalore([e, e], tracciati);
      expect(massa(dati.valori), luogo.nome).toBeCloseTo(luogo.livello === "Comune" ? 0 : 1, 7);
    }
  });

  it("somma due fatti senza rinormalizzare e usa una scala cromatica fissa", () => {
    const a = { event_id: "a", luogo: luoghi.nicastro };
    const uno = calcolaCalore([a], tracciati).valori;
    const due = calcolaCalore([a, { ...a, event_id: "b" }], tracciati).valori;
    expect(due.every((v, i) => v === 2 * uno[i])).toBe(true);
    const pixel = new Uint8ClampedArray(16);
    colora(new Float64Array([0, 0.3, 4, 12]), pixel);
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
      fireEvent.click(screen.getByRole("button", { name: /^Solo comune/ }));
      expect(screen.getByText(/Nessuna posizione in mappa/)).toBeTruthy();
      fireEvent.click(iniziale);
      expect(screen.getByRole("button", { name: /^Tutti i luoghi\b/ }).getAttribute("aria-pressed")).toBe("true");
    } finally {
      history.replaceState(null, "", precedente);
      if (svg) Object.defineProperty(SVGSVGElement.prototype, "createSVGRect", svg);
      else Reflect.deleteProperty(SVGSVGElement.prototype, "createSVGRect");
    }
  }, 30000);
});
