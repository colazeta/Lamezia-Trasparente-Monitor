import { expect, it } from "vitest";
import { fonti } from "./fonti";
import { voci } from "./registro";
import { categorie, rilievi } from "./rilievi";

it("conserva riferimenti puntuali e collegamenti alle schede", () => {
  expect(new Set(rilievi.map((r) => r.id)).size).toBe(rilievi.length);
  expect(
    Object.keys(categorie).map(
      (k) => rilievi.filter((r) => r.categoria === k).length,
    ),
  ).toEqual([5, 5, 2]);
  for (const r of rilievi) {
    expect(r.fonti.length).toBeGreaterThan(0);
    if (r.scheda) expect(voci.some((v) => v.id === r.scheda)).toBe(true);
    for (const f of r.fonti) {
      const n = fonti[f.documento].pagine;
      if (n) {
        expect(f.pagina).toBeGreaterThan(0);
        expect(f.pagina).toBeLessThanOrEqual(n);
      } else expect(f.punto).toMatch(/misur/);
    }
  }
});

it("riproduce il confronto fra profili e subtotali delle dieci strutture", () => {
  const subtotali = [8, 4, 1, 9, 5, 3, 1, 1, 15, 1];
  const profili = [
    [5, 1, 2],
    [2, 1, 1],
    [1],
    [2, 2, 2, 1, 2],
    [4, 1],
    [2, 2],
    [1],
    [1],
    [1, 1, 1, 1, 1, 5, 1, 1, 2, 1],
    [1],
  ];
  const somma = (v: number[]) => v.reduce((a, b) => a + b, 0);
  expect(profili.map(somma).map((v, i) => v - subtotali[i])).toEqual([
    0, 0, 0, 0, 0, 1, 0, 0, 0, 0,
  ]);
  expect(
    rilievi
      .find((r) => r.id === "fabbisogno")
      ?.confronto?.map((c) => Number(c[0])),
  ).toEqual([somma(subtotali), somma(profili.flat())]);
});
