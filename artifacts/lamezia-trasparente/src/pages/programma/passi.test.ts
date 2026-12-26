import { describe, expect, it } from "vitest";
import { ripreseLinee } from "@/data/programmaLinee";
import { proposteMandato } from "@/data/programmaMandato";
import { schemaDup } from "@/data/programmaRiscontri";
import { PROGRAMME_PROMISES, PROMISE_ACT_LINKS } from "@/data/promessometro";
import {
  esportaCsv,
  haPasso,
  luce,
  passi,
  perConcretezza,
  percorso,
  type Voce,
} from "./passi";

const voci: Voce[] = proposteMandato.map((proposal) => ({
  proposal,
  promise: PROGRAMME_PROMISES.find((p) => p.id === proposal.id)!,
  acts: PROMISE_ACT_LINKS.filter(
    (a) => a.promiseId === proposal.id && !a.isPlaceholder,
  ),
}));

describe("Passi del programma", () => {
  it("mostra il documento più concreto senza cancellare gli altri", () => {
    const natale = voci.find((v) => v.proposal.id === "murone-2025-14-10")!;
    expect(luce(natale)).toBe("risultato");
    for (const passo of ["risultato", "atto", "citazione", "linee"] as const)
      expect(haPasso(natale, passo)).toBe(true);
    expect(haPasso(natale, "nessuno")).toBe(false);
  });

  it("non tratta la programmazione come un atto", () => {
    const soloDup = voci.filter(
      ({ acts }) =>
        acts.length > 0 &&
        acts.every((a) => a.externalUrl?.startsWith(schemaDup.pdf)),
    );
    expect(soloDup.length).toBeGreaterThan(0);
    for (const voce of soloDup) expect(luce(voce)).toBe("citazione");
  });

  it("lascia spente soltanto le proposte senza alcun documento successivo", () => {
    for (const voce of voci)
      expect(luce(voce) === "nessuno").toBe(
        !voce.acts.length && !ripreseLinee.has(voce.proposal.id),
      );
  });

  it("ordina per concretezza e mantiene ogni proposta una volta sola", () => {
    const ordinate = perConcretezza(voci);
    const chiavi = passi.map((p) => p.key);
    const pesi = ordinate.map((v) => chiavi.indexOf(luce(v)));
    expect(pesi).toEqual([...pesi].sort((a, b) => a - b));
    expect(new Set(ordinate).size).toBe(voci.length);
  });

  it("esporta una riga per documento, con indirizzi completi e virgolette protette", () => {
    const righe = esportaCsv(voci).split("\r\n");
    expect(righe).toHaveLength(
      1 + voci.reduce((n, v) => n + percorso(v).length, 0),
    );
    expect(righe[0]).toBe(
      '"id";"tema";"proposta";"passo";"data";"documento";"nota";"fonte"',
    );
    for (const riga of righe.slice(1))
      expect(riga).toMatch(/;"https:\/\/[^"\s]+"$/);
    const voce = voci[0];
    const finta: Voce = {
      ...voce,
      proposal: { ...voce.proposal, titolo: 'Detta "prova"' },
      acts: [],
    };
    expect(esportaCsv([finta])).toContain('"Detta ""prova"""');
  });
});
