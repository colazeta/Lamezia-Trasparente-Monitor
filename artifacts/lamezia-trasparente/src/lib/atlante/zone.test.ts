import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import catalogo from "../../../../../data/processed/territorio/zone_analisi_lamezia.json";
import { luoghi } from "../cronacaLuoghi";
import { zoneDellaCronaca } from "../zoneLuoghi";
import { componi, formaDi, type Fatti, type Fatto } from "./carta";
import { inMetri } from "./proiezione";
import { contiene, superficie } from "./spalma";
import { STATISTICHE, leggi, perZona, prepara } from "./statistiche";
import { MINIMO, RAPPORTI, componiZone, fattiDi, mediaCitta, quoteDi, ripartisci, zonaIn, zoneDelLuogo } from "./zone";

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
    const { parti, comune } = ripartisci(["quartiere:bella", "quartiere:savutano", "comune"], zone);
    expect([...parti.values()]).toEqual([0.5, 0.5]);
    expect(comune).toBe("");
    expect(ripartisci(["comune"], zone).parti.size).toBe(0);
  });

  it("divide «a Nicastro» fra le zone comprese, in base ai residenti", () => {
    for (const [luogo, lettera, quante] of [["quartiere:nicastro", "A", 18], ["catasto:B", "B", 12], ["loc:07916010011", "C", 9]] as const) {
      const comprese = zone.zone.filter((z) => z.comune === lettera), residenti = comprese.reduce((n, z) => n + z.dati.residenti, 0);
      expect(comprese).toHaveLength(quante);
      const { parti, comune } = ripartisci([luogo], zone);
      expect(comune).toBe(lettera);
      expect(parti.size).toBe(quante);
      for (const [i, q] of parti) expect(q).toBeCloseTo(zone.zone[i].dati.residenti / residenti, 9);
    }
    // Vale anche per un teatro di cui si sa solo il vecchio comune.
    expect(ripartisci(["edificio:teatro-costabile"], zone)).toEqual(ripartisci(["quartiere:sambiase"], zone));
    // Chi sta nell’abitato di Sant’Eufemia ha già una zona.
    expect(nomeDi("edificio:media-sant-eufemia")).toEqual(["sant-eufemia"]);
    expect(nomeDi("area:ponte-sant-antonio")).toEqual(["nicastro-centro-storico"]);
  });

  it("al nome largo preferisce il luogo preciso che ci sta dentro", () => {
    const soloVia = ripartisci(["anncsu:1245568"], zone);
    expect(ripartisci(["quartiere:nicastro", "anncsu:1245568"], zone)).toEqual(soloVia);
    // Un luogo di Nicastro e «Sambiase» sono due posti diversi.
    const { parti, comune } = ripartisci(["anncsu:1245568", "quartiere:sambiase"], zone);
    expect(parti.size).toBe(13);
    expect(comune).toBe("");
    expect(parti.get(zone.zone.findIndex((z) => z.id === "bella"))).toBe(0.5);
    // Due nomi dello stesso comune contano una volta.
    expect(ripartisci(["catasto:A", "quartiere:nicastro", "quartiere:bella", "quartiere:savutano"], zone).parti.size).toBe(2);
  });

  it("separa ciò che sta in una zona da ciò che la attraversa", () => {
    const fatti = [fatto(["quartiere:bella"], "2025-01-01"), fatto(["quartiere:nicastro"]), fatto(["comune"]), fatto(["quartiere:sambiase", "anncsu:1245568"])];
    const { propri, larghi, delComune } = fattiDi("bella", fatti, zone);
    expect(propri.map((f) => f.luogo)).toEqual(["anncsu:1245568", "quartiere:bella"]);
    expect(larghi).toEqual([]);
    expect(delComune.map((f) => f.luogo)).toEqual(["quartiere:nicastro"]);
    // Viale Marconi attraversa Bella e altre zone.
    expect(fattiDi("bella", [fatto(["strada:Via Guglielmo Marconi"])], zone).larghi).toHaveLength(1);
    // «A Nicastro, in via Lazio» sta a Bella e in nessun’altra zona di Nicastro.
    const precisa = [fatto(["quartiere:nicastro", "anncsu:1245568"])];
    expect(fattiDi("bella", precisa, zone).propri).toHaveLength(1);
    for (const altra of ["scina", "savutano"])
      expect(fattiDi(altra, precisa, zone)).toEqual({ propri: [], larghi: [], delComune: [] });
    expect(fattiDi("inesistente", fatti, zone)).toEqual({ propri: [], larghi: [], delComune: [] });
  });
});

describe("le statistiche per zona", () => {
  const fatti: Fatti = {
    esaminati: 5, nomi: {}, incidenti: [fatto(["quartiere:bella"])],
    atti: [
      fatto(["quartiere:bella"]), fatto(["quartiere:nicastro"]), fatto(["area:fiala"]), fatto(["comune"]),
      fatto(["quartiere:bella", "quartiere:savutano"]),
    ],
  };
  const cronaca = { nomi: {}, tutti: [fatto(["quartiere:bella"])], ipotesi: [fatto(["catasto:A"])] };
  const leggila = (id: string) => prepara(statistica(id), { carta, zone, fatti, cronaca })!;
  const valoreIn = (id: string, zona: string) => {
    const { disegno } = leggila(id);
    return disegno.tipo === "maglia" ? disegno.valori[zone.zone.findIndex((z) => z.id === zona)] : undefined;
  };

  it("legge per zona tutto, tranne il voto", () => {
    for (const s of STATISTICHE) {
      const voto = s.tipo === "maglia" && s.maglia === "seggi";
      expect(perZona(s), s.id).toBe(!voto);
      const q = leggila(s.id);
      if (voto) {
        // Le sezioni elettorali restano la tessera. Le zone danno confini e nomi.
        expect(q.disegno.tipo === "maglia" && q.disegno.valori.length, s.id).toBe(77);
        expect(q.confini, s.id).toHaveLength(39);
        continue;
      }
      expect(s.dettaglio, s.id).toBeTruthy();
      expect(s.zona?.come, s.id).toBeTruthy();
      expect(q.disegno.tipo === "maglia" && q.disegno.valori, s.id).toHaveLength(39);
      expect(q.confini, s.id).toBeUndefined();
      for (const r of q.righe) expect(r.href, s.id).toBe("/zone/" + r.chiave.slice("aree:".length));
      expect(q.conteggi!.reduce((a, b) => a + b, 0), s.id).toBeLessThanOrEqual(39);
    }
    expect(RAPPORTI).toHaveProperty("residenti");
  });

  it("tace sulle quote quando i residenti sono pochi", () => {
    const poche = zone.zone.filter((z) => z.dati.residenti < MINIMO).map((z) => z.id);
    expect(poche).toEqual(["statale-280", "gabella", "serra-castagna", "aeroporto", "area-industriale"]);
    const q = leggila("anziani");
    expect(q.righe).toHaveLength(34);
    expect(q.frase).toBe("In tutta la città: 21,8%.");
    for (const id of ["autobus", "bici"]) expect(valoreIn(id, "aeroporto"), id).toBeNull();
  });

  it("fa la media dei prezzi sulle case, dentro i valori di partenza", () => {
    const [minimo, massimo] = [Math.min, Math.max].map((f) => f(...carta.zone.valori.vendita.filter((v) => v !== null)));
    for (const { nome, letture: { vendita } } of zone.zone) {
      if (!vendita) continue;
      const [medio, basso, alto] = vendita;
      expect(medio, nome).toBeGreaterThanOrEqual(Math.floor(minimo));
      expect(medio, nome).toBeLessThanOrEqual(Math.ceil(massimo));
      expect(basso, nome).toBeLessThanOrEqual(alto);
    }
    expect(leggila("vendita").righe.find((r) => r.nome === "Calvario")?.detto).toMatch(/^Calvario: \d+ € al m², fra \d+ e \d+$/);
    // Senza una quotazione per metà delle case resta senza un valore.
    expect(valoreIn("affitto", "san-mina")).toBeNull();
    expect(mediaCitta(zone, "vendita")).toBeGreaterThan(700);
  });

  it("non perde incidenti né segnali nel passaggio alle zone", () => {
    const strade = zone.zone.reduce((n, z) => n + (z.letture.strade?.[0] ?? 0), 0);
    expect(strade).toBeCloseTo(carta.tratti.reduce((n, t) => n + t.incidenti, 0), 0);
    const segnali = leggila("termici").righe.reduce((n, r) => n + r.valore, 0);
    expect(segnali / carta.termici.length).toBeGreaterThan(0.97);
    expect(segnali).toBeLessThanOrEqual(carta.termici.length);
  });

  it("conta un fatto in ogni zona che tocca, ma lo divide nella mappa", () => {
    const s = statistica("atti"), q = leggila("atti");
    expect(q.frase).toBe("2 atti in una zona o più. 1 diviso fra le zone di Nicastro. 2 senza una zona.");
    expect(q.posizioni).toEqual([
      { nome: "In una zona o più", n: 2, grado: "Punto" }, { nome: "Diviso fra le zone di Nicastro", n: 1, grado: "Zona" },
      { nome: "Solo il comune", n: 1 }, { nome: "Senza perimetro", n: 1 },
    ]);
    const valori = q.disegno.tipo === "maglia" ? q.disegno.valori : [];
    expect(valori.reduce<number>((n, v, i) => n + v! * zone.zone[i].km2, 0)).toBeCloseTo(3, 9);
    expect(q.righe[0]).toMatchObject({ nome: "Bella", testo: "2 atti", nota: "su 0,54 km², 1 anche in altre zone, più una parte di 1 noto solo «a Nicastro»", href: "/zone/bella" });
    expect(q.righe.find((r) => r.nome === "Zangarona")).toMatchObject({ testo: "una parte", detto: "Zangarona: una parte di 1 noto solo «a Nicastro»" });
    expect(q.righe.find((r) => r.nome === "Marinella")).toBeUndefined();
    // Le parti dell’elenco, sommate, fanno di nuovo i fatti: due a Bella, uno a Savutano, uno diviso.
    expect(q.righe.reduce((n, r) => n + r.valore, 0)).toBeCloseTo(4, 9);
    const [x, y] = inMetri(38.985, 16.3085);
    expect(leggi(q, s, x, y)?.testo).toContain(zonaIn([38.985, 16.3085], zone)!.nome);
  });

  it("ignora un confine che sborda di poco", () => {
    // Il centro storico dell’Agenzia delle Entrate e San Teodoro stanno in una zona.
    expect(zoneDelLuogo("omi:B5", zone).map(([i]) => zone.zone[i].id)).toEqual(["nicastro-centro-storico"]);
  });

  it("aspetta il catalogo prima di disegnare", () => {
    expect(prepara(statistica("anziani"), { carta })).toBeNull();
  });

  it("dà ai fatti di Cronache le stesse zone della carta", () => {
    for (const l of Object.values(luoghi)) {
      const quiCarta = zoneDelLuogo(formaDi(l), zone).map(([i]) => zone.zone[i].id);
      expect([...zoneDellaCronaca(l.id)].sort(), l.nome).toEqual([...quiCarta].sort());
    }
  });
});
