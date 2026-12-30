import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { confronti, pariMerito, pesca } from "./confronti";
import { MINIMO, RAPPORTI, componiZone } from "./zone";

const zone = componiZone(JSON.parse(readFileSync(path.resolve(import.meta.dirname, "../../../public/data/atlante/zone.json"), "utf8")));
const tutti = confronti(zone);
const di = (id: string) => tutti.find(({ statistica }) => statistica.id === id)!;

describe("confronti fra zone", () => {
  it("confronta tutte le zone abitate, senza dividerle in gruppi", () => {
    const abitate = zone.zone.filter((z) => z.dati.residenti >= MINIMO).length;
    expect(tutti.length).toBe(12);
    for (const { statistica, voci } of tutti) {
      expect(voci.every(({ zona }) => zona.dati.residenti >= MINIMO)).toBe(true);
      if (statistica.id !== "affitto") expect(voci.length).toBe(abitate);
      expect(voci[0].testo).not.toBe(voci.at(-1)!.testo);
    }
  });

  it("usa i valori dell’Atlante, con gli stessi decimali", () => {
    const { voci } = di("laureati");
    const attesi = zone.zone.map((z) => RAPPORTI.laureati(z.dati, z.km2)).filter((v) => v !== null);
    expect(voci[0].valore).toBe(Math.max(...attesi));
    expect(voci.at(-1)!.valore).toBe(Math.min(...attesi));
    expect(voci.every(({ testo }) => /^\d+,\d%$/.test(testo))).toBe(true);
    expect(di("affitto").voci.every(({ testo }) => /^\d,\d\d €$/.test(testo))).toBe(true);
  });

  it("dice chi è a pari merito", () => {
    for (const confronto of tutti)
      for (const estremo of [confronto.voci[0], confronto.voci.at(-1)!]) {
        const pari = confronto.voci.filter(({ testo }) => testo === estremo.testo);
        expect(pariMerito(confronto, estremo) !== "").toBe(pari.length > 1);
        expect(estremo.zona.dati.residenti).toBe(Math.max(...pari.map(({ zona }) => zona.dati.residenti)));
      }
  });

  it("tiene la cautela accanto a quotazioni e zone piccole, e lascia fuori voto e cronaca", () => {
    expect(di("vendita").limite).toContain("Non è un prezzo di mercato");
    expect(di("affitto").limite).toContain("Non è un canone reale");
    expect(di("anziani").limite).toContain("zone piccole");
    for (const { statistica } of tutti)
      expect(["variazione", "affluenza", "reati", "cronaca", "notizie"]).not.toContain(statistica.id);
  });

  it("mostra tutti i confronti prima di ripetersi e parte da una zona che non è un estremo", () => {
    let visti: string[] = [];
    let seme = 7;
    const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
    const usciti: string[] = [];
    for (let i = 0; i < 40; i++) {
      const esito = pesca(tutti, visti, caso);
      expect(new Set(esito.scelti.map(({ statistica }) => statistica.id)).size).toBe(3);
      expect(esito.scelti.every(({ partenza, voci }) => partenza > 0 && partenza < voci.length - 1)).toBe(true);
      visti = esito.visti;
      usciti.push(...esito.scelti.map(({ statistica }) => statistica.id));
    }
    expect(new Set(usciti.slice(0, tutti.length)).size).toBe(tutti.length);
  });

  it("ignora ciò che non conosce", () => {
    expect(pesca([], ["qualcosa"]).scelti).toEqual([]);
    expect(pesca(tutti, ["non-esiste"]).scelti).toHaveLength(3);
  });
});
