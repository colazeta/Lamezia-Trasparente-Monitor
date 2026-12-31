import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import ipotesi from "@/data/cronacaIpotesi.json";
import { archivio, filtra, soloNelComune, vuoti, zoneDellEpisodio } from "@/lib/cronaca";
import { leggiFiltri, scriviFiltri } from "@/lib/cronacaScambio";
import { componiZone } from "@/lib/atlante/zone";
import { luoghi } from "@/lib/cronacaLuoghi";
import { componi, daEpisodi, formaDi, leggiCronaca } from "@/lib/atlante/carta";
import { inMetri } from "@/lib/atlante/proiezione";
import { contiene, estensione, spalma, superficie } from "@/lib/atlante/spalma";
import strade from "@/components/atlas/roads/streets.json";
import { STATISTICHE, prepara } from "@/lib/atlante/statistiche";
import { Cronaca } from "@/pages/Cronaca";

const cartella = path.resolve(import.meta.dirname, "../../public/data");
const leggiFile = (nome: string) => readFileSync(path.join(cartella, nome), "utf8");
const carta = componi(JSON.parse(leggiFile("atlante/carta.json")), JSON.parse(leggiFile("atlante/luoghi.json")));
const zone = componiZone(JSON.parse(leggiFile("atlante/zone.json")));
const casi = archivio!.filter(e => Object.hasOwn(ipotesi, e.event_id));
const reati = STATISTICHE.find(s => s.id === "reati")!;

const mezzo = (nome: string) => {
  const linea = strade.find(s => s.place === nome)!.lines[0];
  return linea[Math.floor(linea.length / 2)] as [number, number];
};

describe("Luoghi della rassegna", () => {
  it("usa solo perimetri di una fonte, vie e punti: nessun quartiere ricostruito", () => {
    for (const luogo of Object.values(luoghi)) {
      const dove = carta.luogo(formaDi(luogo));
      expect(dove, luogo.nome).not.toBeNull();
      expect(dove!.metodo, luogo.nome).not.toBe("isolati");
      expect(luogo.livello === "Zona", luogo.nome).toBe(!!luogo.perimetro);
      if (luogo.livello === "Zona") expect(dove!.metodo, luogo.nome).toBe("confine");
      expect(superficie(dove!.forma), luogo.nome).toBeGreaterThan(0.02);
    }
    const forme = Object.values(luoghi).map(formaDi);
    expect(new Set(forme).size, "due luoghi con lo stesso perimetro si confonderebbero").toBe(forme.length);
  });

  it("disegna ogni via dove passa davvero", () => {
    for (const luogo of Object.values(luoghi).filter(l => ["Strada", "Piazza"].includes(l.livello))) {
      const { forma } = carta.luogo(formaDi(luogo))!;
      const [x0, y0, x1, y1] = estensione(forma);
      const [[s, o], [n, e]] = luogo.bounds;
      // Il centro del tracciato cade nella finestra verificata a mano, con 300 m di tolleranza.
      const [ovest, nord] = inMetri(n, o), [est, sud] = inMetri(s, e);
      const x = (x0 + x1) / 2, y = (y0 + y1) / 2;
      expect(x > ovest - 300 && x < est + 300 && y > nord - 300 && y < sud + 300, luogo.nome).toBe(true);
    }
    // Con i civici del registro nazionale una sola cella su sedici toccava questa via.
    expect(contiene(carta.luogo(formaDi(luoghi.rose))!.forma, ...inMetri(...mezzo("Via delle Rose")))).toBe(true);
  });

  it("separa Nicastro e Sambiase con il catasto e mette San Teodoro nel centro storico", () => {
    const n = carta.luogo(formaDi(luoghi.nicastro))!.forma, s = carta.luogo(formaDi(luoghi.sambiase))!.forma;
    expect(contiene(n, ...inMetri(38.9758, 16.3185))).toBe(true);
    expect(contiene(s, ...inMetri(38.9654, 16.2847))).toBe(true);
    expect(contiene(n, ...inMetri(38.9654, 16.2847))).toBe(false);
    expect(contiene(carta.luogo(formaDi(luoghi.teodoro))!.forma, ...inMetri(38.9805, 16.323))).toBe(true);
  });
});

describe("Mappa della rassegna", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    vi.stubGlobal("fetch", async (url: string) => new Response(leggiFile(String(url).split("/data/")[1])));
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it("richiede una motivazione per ogni ipotesi e conserva tutti gli episodi", () => {
    expect(casi.length).toBeGreaterThan(0);
    expect(casi).toHaveLength(Object.keys(ipotesi).length);
    expect(Object.values(ipotesi).every(motivo => motivo.trim())).toBe(true);
    const quadro = prepara(reati, { carta, cronaca: daEpisodi(casi) })!;
    expect(quadro.righe.reduce((n, r) => n + r.valore, 0)).toBe(casi.length);
    expect(quadro.posizioni!.reduce((n, p) => n + p.n, 0)).toBe(casi.length);
    const griglia = { x: 0, y: 0, passo: 25, colonne: 1040, righe: 1040 };
    const valori = spalma(casi.map(e => ({ forma: carta.luogo(formaDi(e.luogo))!.forma, peso: 1 })), griglia);
    expect(valori.reduce((a, b) => a + b, 0) * 0.025 ** 2).toBeCloseTo(casi.length, 1);
  });

  it("dà gli stessi conti dell’Atlante", async () => {
    const atlante = prepara(reati, { carta, cronaca: await leggiCronaca() })!;
    const cronache = prepara(reati, { carta, cronaca: daEpisodi(casi) })!;
    const conti = (q: typeof atlante) => q.righe.map(r => [r.chiave, r.nome, r.perimetro, r.testo, r.nota]);
    expect(conti(cronache)).toEqual(conti(atlante));
  });

  it("conta per zona gli stessi episodi che poi si leggono", () => {
    const quadro = prepara(reati, { carta, zone, cronaca: daEpisodi(casi) }, true)!;
    expect(quadro.posizioni!.reduce((n, p) => n + p.n, 0)).toBe(casi.length);
    expect(quadro.righe.length).toBeGreaterThan(10);
    for (const r of quadro.righe) {
      const luogo = "zona:" + r.chiave.slice("aree:".length);
      const letti = filtra(casi, { ...vuoti, luogo }), larghi = letti.filter(soloNelComune);
      expect(letti.length - larghi.length, r.nome).toBe(Number.parseInt(r.testo) || 0);
      expect(larghi.length, r.nome).toBe(Number(/una parte di (\d+)/.exec(r.nota!)?.[1] ?? 0));
      if (letti.length) expect(leggiFiltri(scriviFiltri({ ...vuoti, luogo })).luogo).toBe(luogo);
    }
    // «A Nicastro» vale per tutte le sue zone, «a Lamezia» per nessuna.
    const quante = (luogo: (typeof luoghi)[string]) => zoneDellEpisodio({ luogo }).length;
    expect([luoghi.nicastro, luoghi.sambiase, luoghi.eufemia, luoghi.comune, luoghi.piave].map(quante)).toEqual([18, 12, 9, 0, 1]);
  });

  it("mostra solo dove, e porta alle schede del luogo scelto", async () => {
    window.history.replaceState(null, "", "/cronaca/#mappa");
    const { container } = render(<Cronaca />);
    expect(await screen.findByRole("heading", { name: "Dove di più" }, { timeout: 15000 })).toBeVisible();
    expect(screen.getByRole("button", { name: "Ipotesi di reato" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Copertura della stampa. Non misura il rischio.")).toBeVisible();
    // Niente elenco, ricerca o grafici delle altre due viste.
    expect(container.querySelector("article, .cr-stat, .cr-month-grid")).toBeNull();
    expect(screen.queryByRole("searchbox")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Tutta la cronaca" }));
    const riga = await screen.findByRole("button", { name: /^Nicastro centro/ });
    fireEvent.click(riga);
    expect(riga).toHaveAttribute("aria-pressed", "true");
    const qui = archivio!.filter(e => zoneDellEpisodio(e).some(z => z.id === "nicastro-centro"));
    const larghi = qui.filter(soloNelComune).length;
    expect(screen.getByText(new RegExp(`^Nicastro centro: ${qui.length - larghi} episodi su 0,52 km².*più una parte di ${larghi} noti solo «a Nicastro»$`))).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Leggi gli episodi" }));
    expect(screen.getAllByRole("article")).toHaveLength(Math.min(6, qui.length));
    expect(screen.getByText(`${larghi} noti solo «a Nicastro», senza una zona precisa.`)).toBeVisible();
    expect(container.querySelector(".cr-mappa")).toBeNull();
  }, 30000);

  it("tiene i luoghi scritti nelle fonti come dettaglio", async () => {
    window.history.replaceState(null, "", "/cronaca/?mappa=tutta#mappa");
    render(<Cronaca />);
    fireEvent.click(await screen.findByRole("button", { name: "Luoghi" }, { timeout: 15000 }));
    const riga = await screen.findByRole("button", { name: /^Nicastro/ });
    expect(within(riga).getByText(/^Sezione catastale, su 53 km²$/)).toBeVisible();
    fireEvent.click(riga);
    const qui = archivio!.filter(e => e.luogo.id === luoghi.nicastro.id);
    expect(screen.getByText(`Nicastro: ${qui.length} episodi su 53 km²`)).toBeVisible();
  }, 30000);

  it("apre un luogo dal suo indirizzo anche se la mappa è già stata vista", async () => {
    window.history.replaceState(null, "", "/cronaca/?mappa=tutta#mappa");
    render(<Cronaca />);
    await screen.findByRole("button", { name: /^Nicastro centro/ }, { timeout: 15000 });
    cleanup();
    window.history.replaceState(null, "", "/cronaca/?luogo=quartiere%3Anicastro&mappa=tutta#mappa");
    render(<Cronaca />);
    const qui = archivio!.filter(e => e.luogo.id === luoghi.nicastro.id);
    expect(await screen.findByText(`Nicastro: ${qui.length} episodi su 53 km²`, {}, { timeout: 15000 })).toBeVisible();
    expect(screen.getByRole("button", { name: "Leggi gli episodi" })).toBeVisible();
  }, 30000);

  it("dice quando la selezione è vuota", async () => {
    window.history.replaceState(null, "", "/cronaca/?q=nessunriscontro#mappa");
    render(<Cronaca />);
    expect(await screen.findByText("Nessun episodio per questa selezione.", {}, { timeout: 15000 })).toBeVisible();
    expect(screen.queryByRole("button", { name: /^Leggi / })).toBeNull();
  }, 30000);
});
