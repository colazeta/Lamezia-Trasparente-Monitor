import { expect, it } from "vitest";
import { calcolaDensita, forma } from "@/lib/cronacaDensita";
import { superficie } from "@/lib/atlante/spalma";
import { luoghi } from "@/lib/cronacaLuoghi";

it("divide ogni episodio per la superficie del suo luogo, una volta sola", () => {
  const zona = { event_id: "z", luogo: luoghi.nicastro };
  const dati = calcolaDensita([zona, zona, { event_id: "c", luogo: luoghi.comune }, { event_id: "s", luogo: luoghi.progresso }]);
  expect(dati.localizzati).toBe(2);
  expect(dati.soloComune).toBe(1);
  expect(dati.valori.reduce((a, b) => a + b, 0) * 0.025 ** 2).toBeCloseTo(3, 3);
});

it("riconosce un perimetro per ogni luogo del repertorio", () => {
  for (const luogo of Object.values(luoghi)) expect(superficie(forma(luogo)), luogo.nome).toBeGreaterThan(0.02);
  // Ordine di grandezza dei perimetri usati, in km².
  expect(superficie(forma(luoghi.comune))).toBeCloseTo(161.4, 0);
  expect(superficie(forma(luoghi.nicastro))).toBeGreaterThan(superficie(forma(luoghi.sambiase)));
  expect(superficie(forma(luoghi.industriale))).toBeCloseTo(3.3, 0);
  expect(superficie(forma(luoghi.mazzini))).toBeLessThan(0.2);
});
