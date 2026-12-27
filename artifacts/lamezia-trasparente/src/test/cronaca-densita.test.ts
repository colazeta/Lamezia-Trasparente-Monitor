import { expect, it } from "vitest";
import { calcolaCalore, lato } from "@/lib/cronacaCalore";
import { luoghi } from "@/lib/cronacaLuoghi";

it("conserva il peso di strada e zona, esclude il comune e ignora duplicati", () => {
  const zona = { event_id:"z", luogo:luoghi.nicastro };
  const dati = calcolaCalore([zona,zona,{event_id:"c",luogo:luoghi.comune},
    {event_id:"s",luogo:luoghi.progresso}],
    new Map([[luoghi.progresso.nome, [[[38.96,16.31],[38.94,16.32]]]]]));
  expect(lato).toBe(520);
  expect(dati.localizzati).toBe(2);
  expect(dati.soloComune).toBe(1);
  expect(dati.valori.reduce((a,b)=>a+b,0)/400).toBeCloseTo(2,7);
});
