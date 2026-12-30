import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import catalogo from "../../../../../data/processed/territorio/zone_analisi_lamezia.json";
import { componi, type Fatti, type Fatto } from "./carta";
import { inMetri } from "./proiezione";
import { contiene, superficie } from "./spalma";
import { STATISTICHE, haZone, leggi, prepara } from "./statistiche";
import { MINIMO, RAPPORTI, componiZone, fattiDi, quoteDi, ripartisci, zonaIn } from "./zone";

const file = (nome: string) => JSON.parse(readFileSync(path.resolve(import.meta.dirname, "../../../public/data/atlante", nome), "utf8"));
const carta = componi(file("carta.json"), file("luoghi.json"));
const zone = componiZone(file("zone.json"));
const nomeDi = (luogo: string) => quoteDi(luogo, zone).map(([i]) => zone.zone[i].id);
const statistica = (id: string) => STATISTICHE.find((s) => s.id === id)!;
const fatto = (luoghi: string[], data = "2026-01-01"): Fatto => ({ luoghi, tipo: "proposta", titolo: luoghi.join(), data, href: "/x" });

describe("il catalogo delle zone", () => {
  it("mette ogni sezione di censimento in una zona sola", () => {
    const sezioni = catalogo.zone.flatMap((z) => z.sezioni);
    expect(sezioni).toHaveLength(carta.sezioni.nomi.length);
    expect(new Set(sezioni).size).toBe(sezioni.length);
    expect(new Set(catalogo.zone.map((z) => z.id)).size).toBe(39);
  });

  it("non inventa nomi: ognuno ha una fonte o si dichiara un riferimento", () => {
    for (const z of catalogo.zone) {
      expect(z.id, z.nome).toMatch(/^[a-z]+(-[a-z0-9]+)*$/);
      expect(Object.keys(catalogo.origineDelNome)).toContain(z.nomeDa);
      for (const f of z.fonti) expect(Object.keys(catalogo.fonti), z.nome).toContain(f);
      expect(z.dove.split(/\s+/).length, z.nome).toBeLessThanOrEqual(20);
    }
  });

  it("copre il comune senza buchi e con le vicine reciproche", () => {
    const somma = zone.zone.reduce((n, z) => n + superficie(z.forma), 0);
    expect(Math.abs(somma - superficie(carta.comune))).toBeLessThan(0.3);
    expect(carta.comune.poligoni).toHaveLength(1);
    for (const z of zone.zone) {
      expect(z.forma.poligoni, z.nome).toHaveLength(1);
      expect(contiene(z.forma, ...z.centro), z.nome).toBe(true);
      for (const id of z.vicine) expect(zone.zone.find((q) => q.id === id)!.vicine, `${z.id} ${id}`).toContain(z.id);
    }
  });

  it("somma alla città", () => {
    for (const k of ["residenti", "famiglie", "auto"] as const)
      expect(zone.zone.reduce((n, z) => n + z.dati[k], 0)).toBe(zone.citta[k]);
    expect(zone.citta.residenti).toBe(67240);
  });
});

describe("i nomi", () => {
  it("dichiara riferimento solo dove manca un nome attestato", () => {
    expect(catalogo.zone.filter((z) => z.nomeDa === "riferimento").map((z) => z.id)).toEqual(["stazione-nicastro", "statale-280"]);
    expect(catalogo.zone.filter((z) => !z.fonti.length && z.nomeDa !== "riferimento").map((z) => z.nomeDa)).toEqual(["uso"]);
  });

  it("mette Scinà fra via Scarpino, via Murat e via Guiscardo", () => {
    expect(nomeDi("area:parco-impastato")).toEqual(["scina"]);
    expect(nomeDi("area:calvario")).toEqual(["calvario"]);
    // Senza perimetro, ma con una zona documentata.
    expect(nomeDi("quartiere:timpone")).toEqual(["nicastro-centro-storico"]);
  });
});

describe("i luoghi nelle zone", () => {
  it("dividono un luogo in quote che fanno uno", () => {
    for (const id of Object.keys(zone.luoghi))
      expect(Math.abs(quoteDi(id, zone).reduce((n, [, q]) => n + q, 0) - 1), id).toBeLessThan(0.08);
    expect(quoteDi("comune", zone)).toEqual([]);
    expect(quoteDi("constructor", zone)).toEqual([]);
  });

  it("segue il tracciato della via, non i civici sbagliati", () => {
    expect(nomeDi("anncsu:1245267")[0]).toBe("caronte"); // via delle Terme
    expect(nomeDi("anncsu:1245267")).not.toContain("scina");
    expect(nomeDi("anncsu:1245568")).toEqual(["bella"]); // via Lazio
    expect(nomeDi("anncsu:1245675")).toEqual(["sant-eufemia"]); // via Montello
    expect(nomeDi("quartiere:bella")).toEqual(["bella"]);
    expect(nomeDi("quartiere:san-teodoro")).toEqual(["nicastro-centro-storico"]);
  });

  it("trova la zona di un punto", () => {
    expect(zonaIn([38.9195, 16.254], zone)?.id).toBe("sant-eufemia");
    expect(zonaIn([38.5, 16], zone)).toBeUndefined();
  });

  it("divide un fatto prima fra i luoghi, poi fra le zone", () => {
    const parti = ripartisci(["quartiere:bella", "quartiere:savutano", "comune"], zone);
    expect([...parti.values()]).toEqual([0.5, 0.5]);
    expect(ripartisci(["comune"], zone).size).toBe(0);
  });

  it("separa ciò che sta in una zona da ciò che la attraversa", () => {
    const fatti = [fatto(["quartiere:bella"], "2025-01-01"), fatto(["quartiere:nicastro"]), fatto(["comune"]), fatto(["quartiere:sambiase", "anncsu:1245568"])];
    const { propri, larghi } = fattiDi("bella", fatti, zone);
    expect(propri.map((f) => f.luogo)).toEqual(["anncsu:1245568", "quartiere:bella"]);
    expect(larghi.map((f) => f.luogo)).toEqual(["quartiere:nicastro"]);
    // La cronaca nota solo «a Nicastro» non diventa un episodio di Bella.
    expect(quoteDi("catasto:A", zone).length).toBeGreaterThan(10);
    expect(fattiDi("bella", [fatto(["catasto:A"])], zone)).toEqual({ propri: [], larghi: [] });
    expect(ripartisci(["catasto:A"], zone).size).toBe(0);
    expect(fattiDi("inesistente", fatti, zone)).toEqual({ propri: [], larghi: [] });
  });
});

describe("le statistiche per zona", () => {
  const fatti: Fatti = {
    esaminati: 4, nomi: {}, incidenti: [],
    atti: [fatto(["quartiere:bella"]), fatto(["quartiere:nicastro"]), fatto(["area:fiala"])],
  };

  it("legge per zona ogni statistica, tranne il voto", () => {
    expect(STATISTICHE.filter((s) => !haZone(s)).map((s) => s.id)).toEqual(
      ["affluenza", "ballottaggio", "murone1", "lomoro1", "bevilacqua1", "murone2", "lomoro2"]);
    for (const s of STATISTICHE.filter((s) => s.tipo !== "fatti" && haZone(s))) {
      const q = prepara(s, { carta, zone }, true)!;
      expect(q.disegno.tipo === "maglia" && q.disegno.valori, s.id).toHaveLength(39);
      expect(q.righe.length, s.id).toBeGreaterThan(s.id === "strade" ? 8 : 25);
      expect(q.righe.every((r) => r.href?.startsWith("/zone/")), s.id).toBe(true);
      expect(q.frase, s.id).toMatch(/^In tutta la città: /);
      if (!(s.tipo === "maglia" && s.campo in RAPPORTI)) expect(zone.valori, s.id).toHaveProperty(s.id);
    }
  });

  it("lascia il voto alle sezioni elettorali, anche se si chiedono le zone", () => {
    // La decisione di pubblicazione esclude di dire come vota una frazione.
    for (const s of STATISTICHE.filter((s) => !haZone(s))) {
      expect(zone.valori, s.id).not.toHaveProperty(s.id);
      const q = prepara(s, { carta, zone }, true)!;
      expect(q.disegno.tipo === "maglia" && q.disegno.valori, s.id).toHaveLength(77);
      expect(q.righe.some((r) => r.href), s.id).toBe(false);
    }
  });

  it("conta gli incidenti per chilometro e tiene accanto quanti sono", () => {
    const { citta, basi, zone: valori } = zone.valori.strade;
    expect(basi!.citta).toEqual([70, 27]);
    expect(citta).toBeCloseTo(70 / 27, 1);
    basi!.zone.forEach((b, i) => { if (b) expect(b[1]).toBeGreaterThan(0.4); else expect(valori[i]).toBeNull(); });
    expect(basi!.zone.reduce((n, b) => n + (b?.[0] ?? 0), 0)).toBeCloseTo(70, -1);
    const q = prepara(statistica("strade"), { carta, zone }, true)!;
    expect(q.frase).toBe("In tutta la città: 2,6. Sono 70 incidenti su 27 km.");
    expect(q.righe[0]).toMatchObject({ nome: "Bosco Amatello", testo: "9,5", nota: "13 incidenti su 1,4 km" });
  });

  it("tace sulle quote quando i residenti sono pochi", () => {
    const poche = zone.zone.filter((z) => z.dati.residenti < MINIMO).map((z) => z.id);
    expect(poche).toEqual(["statale-280", "gabella", "serra-castagna", "aeroporto", "area-industriale"]);
    const q = prepara(statistica("anziani"), { carta, zone }, true)!;
    expect(q.righe).toHaveLength(34);
    expect(q.frase).toBe("In tutta la città: 21,8%.");
    // Vale anche per le medie «per chi abita»: l’aeroporto ha 47 residenti.
    for (const id of ["autobus", "bici"]) expect(prepara(statistica(id), { carta, zone }, true)!.righe, id).toHaveLength(34);
  });

  it("conserva il numero dei fatti e dice quanti restano fuori", () => {
    const s = statistica("atti"), q = prepara(s, { carta, zone, fatti }, true)!;
    expect(q.frase).toBe("1 atto in una zona o più. 2 atti senza una zona.");
    const valori = q.disegno.tipo === "maglia" ? q.disegno.valori : [];
    expect(valori.reduce<number>((n, v, i) => n + v! * zone.zone[i].km2, 0)).toBeCloseTo(1, 1);
    expect(q.righe[0]).toMatchObject({ nome: "Bella", href: "/zone/bella" });
    const [x, y] = inMetri(38.985, 16.3085);
    const qui = zonaIn([38.985, 16.3085], zone)!;
    expect(leggi(q, s, x, y)?.testo).toContain(qui.nome);
  });

  it("aspetta il catalogo prima di disegnare", () => {
    expect(prepara(statistica("anziani"), { carta }, true)).toBeNull();
  });
});
