import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { componi, type Fatti } from "./carta";
import { inGradi, inMetri } from "./proiezione";
import { concentrazione, contiene, copri, spalma, superficie, type Forma, type Griglia } from "./spalma";
import { STATISTICHE, TEMI, classeDi, classi, leggi, prepara } from "./statistiche";

const dati = path.resolve(import.meta.dirname, "../../../public/data/atlante");
const leggiFile = (nome: string) => JSON.parse(readFileSync(path.join(dati, nome), "utf8"));
const carta = componi(leggiFile("carta.json"), leggiFile("luoghi.json"));
const quadrato = (x: number, y: number, lato: number): Forma => ({
  poligoni: [[[x, y, x + lato, y, x + lato, y + lato, x, y + lato]]],
});
const griglia: Griglia = { x: 0, y: 0, passo: 50, colonne: 100, righe: 100 };
const massa = (v: Float32Array, g = griglia) => v.reduce((a, b) => a + b, 0) * (g.passo / 1000) ** 2;

describe("spalmatura dei fatti", () => {
  it("divide il peso per la superficie e lo conserva", () => {
    const grande = quadrato(0, 0, 2000), piccolo = quadrato(3000, 3000, 500);
    const v = spalma([{ forma: grande, peso: 4 }, { forma: piccolo, peso: 1 }], griglia);
    expect(massa(v)).toBeCloseTo(5, 4);
    expect(v[0]).toBeCloseTo(1, 5);
    expect(v[62 * 100 + 62]).toBeCloseTo(4, 5);
    expect(v[45 * 100 + 45]).toBe(0);
  });

  it("somma i luoghi sovrapposti e conta una volta le parti dello stesso luogo", () => {
    const doppio: Forma = { poligoni: [...quadrato(0, 0, 1000).poligoni!, ...quadrato(500, 0, 1000).poligoni!] };
    expect(superficie(doppio)).toBeCloseTo(1.5, 2);
    const v = spalma([{ forma: quadrato(0, 0, 1000), peso: 1 }, { forma: quadrato(0, 0, 1000), peso: 1 }], griglia);
    expect(v[0]).toBeCloseTo(2, 5);
  });

  it("rispetta i vuoti, le vie e gli intorni", () => {
    const anello: Forma = { poligoni: [[[0, 0, 1000, 0, 1000, 1000, 0, 1000], [250, 250, 750, 250, 750, 750, 250, 750]]] };
    expect(superficie(anello)).toBeCloseTo(0.75, 2);
    expect(contiene(anello, 500, 500)).toBe(false);
    const via: Forma = { linee: [[0, 500, 1000, 500]], raggio: 50 };
    expect(superficie(via)).toBeCloseTo(0.1 + Math.PI * 0.05 ** 2, 2);
    expect(superficie({ punti: [500, 500], raggio: 200 })).toBeCloseTo(Math.PI * 0.04, 2);
    // Un luogo più piccolo di una cella non sparisce.
    expect(massa(spalma([{ forma: { punti: [512, 512], raggio: 5 }, peso: 1 }], griglia))).toBeCloseTo(1, 5);
    expect(copri(via, griglia).length).toBe(new Set(copri(via, griglia)).size);
  });

  it("misura quanto è concentrato un fenomeno", () => {
    expect(concentrazione([{ quantita: 1, km2: 1 }, { quantita: 1, km2: 1 }])).toBeCloseTo(0.5, 5);
    expect(concentrazione([{ quantita: 9, km2: 1 }, { quantita: 1, km2: 9 }])).toBeLessThan(0.06);
    expect(concentrazione([{ quantita: 0, km2: 1 }])).toBeNull();
  });
});

describe("carte e luoghi", () => {
  it("torna alle coordinate di partenza", () => {
    const [lat, lon] = inGradi(...inMetri(38.9758, 16.3185));
    expect(lat).toBeCloseTo(38.9758, 9);
    expect(lon).toBeCloseTo(16.3185, 9);
  });

  it("riconosce il perimetro dal tipo di luogo", () => {
    expect(carta.luogo("quartiere:nicastro")?.metodo).toBe("isolati");
    expect(carta.luogo("loc:07916010011")?.metodo).toBe("confine");
    expect(carta.luogo("anncsu:1245251")?.metodo).toBe("via");
    expect(carta.luogo("edificio:ospedale-giovanni-paolo-ii")?.metodo).toBe("punto");
    expect(carta.luogo("comune")?.metodo).toBe("comune");
    expect(carta.luogo("quartiere:timpone"), "senza un perimetro documentato resta senza").toBeNull();
  });

  it("tiene Nicastro e Sambiase separati, ciascuno intorno al suo riferimento", () => {
    const n = carta.luogo("quartiere:nicastro")!.forma, s = carta.luogo("quartiere:sambiase")!.forma;
    expect(contiene(n, ...inMetri(38.9758, 16.3185))).toBe(true);
    expect(contiene(s, ...inMetri(38.9654, 16.2847))).toBe(true);
    expect(contiene(n, ...inMetri(38.9654, 16.2847))).toBe(false);
  });
});

describe("statistiche dell’Atlante", () => {
  const fatti: Fatti = {
    esaminati: 5, nomi: { "quartiere:nicastro": "Nicastro", "anncsu:1245251": "Via del Progresso" },
    atti: [
      { luoghi: ["quartiere:nicastro"], tipo: "proposta", titolo: "a", data: "2026-01-01", href: "/a" },
      { luoghi: ["quartiere:nicastro", "anncsu:1245251"], tipo: "contratto", titolo: "b", data: "2026-01-01", href: "/b" },
      { luoghi: ["quartiere:timpone"], tipo: "contratto", titolo: "c", data: "2026-01-01", href: "/c" },
    ],
    incidenti: [{ luoghi: ["strada:Via dei Mille"], tipo: "incidente", titolo: "d", data: "2025-01", href: "/d" }],
  };
  const cronaca = { nomi: { comune: "Lamezia Terme" }, tutti: [{ luoghi: ["comune"], tipo: "cronaca", titolo: "e", data: "", href: "" }], ipotesi: [] };

  it("ha nove temi, nomi unici e un approfondimento per ciascuno", () => {
    expect(TEMI).toHaveLength(9);
    expect(new Set(STATISTICHE.map((s) => s.id)).size).toBe(STATISTICHE.length);
    for (const t of TEMI) expect(t.schede.length, t.nome).toBeGreaterThan(0);
  });

  it("ammette solo dati che cambiano da un luogo all’altro", () => {
    for (const s of STATISTICHE) {
      const q = prepara(s, { carta, fatti, cronaca }, false)!;
      if (s.tipo !== "maglia") continue;
      const noti = q.righe.map((r) => r.valore);
      expect(new Set(noti).size, s.id).toBeGreaterThan(3);
      expect(q.conteggi!.filter(Boolean).length, s.id).toBeGreaterThan(2);
      expect(q.conteggi!.reduce((a, b) => a + b, 0), s.id).toBe(noti.length);
    }
  });

  it("divide un fatto fra i suoi luoghi e dichiara chi resta senza perimetro", () => {
    const q = prepara(STATISTICHE.find((s) => s.id === "atti")!, { carta, fatti }, false)!;
    expect(q.posizioni?.reduce((n, p) => n + p.n, 0)).toBeGreaterThanOrEqual(3);
    expect(q.posizioni?.find((p) => p.nome === "Senza perimetro")?.n).toBe(1);
    expect(q.righe[0]).toMatchObject({ nome: "Nicastro", valore: 2 });
    expect(q.frase).toContain("3 su 5 nominano un luogo");
  });

  it("stende su tutto il comune ciò che è noto solo a quel livello", () => {
    const q = prepara(STATISTICHE.find((s) => s.id === "cronaca")!, { carta, cronaca }, false)!;
    expect(q.disegno).toMatchObject({ tipo: "forme", voci: [] });
    expect(q.disegno.tipo === "forme" && q.disegno.base).toBeCloseTo(1 / 161.4, 4);
  });

  it("legge il valore nel punto toccato", () => {
    const s = STATISTICHE.find((x) => x.id === "vendita")!;
    const q = prepara(s, { carta }, false)!;
    expect(leggi(q, s, ...inMetri(38.9195, 16.254))?.testo).toMatch(/^Sant’Eufemia: \d+ € al m²$/);
    expect(leggi(q, s, 0, 0)).toBeNull();
  });

  it("sceglie classi leggibili", () => {
    expect(classeDi(3, [1, 3, 5])).toBe(1);
    expect(classeDi(9, [1, 3, 5])).toBe(3);
    expect(classi(Array.from({ length: 60 }, (_, i) => i))).toHaveLength(5);
    expect(classi([])).toEqual([]);
  });
});
