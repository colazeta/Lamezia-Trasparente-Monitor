import { describe, expect, it } from "vitest";
import { contractSignals } from "../contracts/contractEvidence";
import type { Journeys } from "../../lib/contractJourney";
import type { ContractReferences } from "../../lib/contractIndex";
import type { ProvaFattuale } from "../../lib/presidi/fatto";
import {
  aperte,
  bozza,
  confronti,
  controlli,
  corrisponde,
  firma,
  raggruppa,
  schedaTesto,
  segnali,
} from "./fascicoli";

const a = "B000000001",
  b = "B000000002",
  c = "B000000003";
const cup = "C85H22003140002";
const giorno = "2026-03-20";
function indice() {
  const journeys: Journeys = {},
    refs: ContractReferences = {};
  for (const [i, cig] of [a, b, c].entries()) {
    journeys[cig] = {
      cup,
      id: i + 1,
      method: null,
      headline: "Titolo da escludere",
      outcome: null,
      events: [],
    };
    refs[cig] = {
      day: null,
      publication: ["2026-01-01", "2026-01-31", "2026-03-02"][i],
      source: "ANAC",
      procedure: "Affidamento diretto",
      tender: 100 + i,
      tenderId: "gara" + i,
      cpvCode: ["39314000-6", "39314000", null][i],
    };
  }
  return { journeys, refs };
}
function dati({ journeys, refs } = indice()) {
  return contractSignals(journeys, refs, giorno);
}
function prova(codice: string): ProvaFattuale {
  return {
    id: codice,
    scheda: "APP-14",
    domanda: "Avvio?",
    unita: "CIG",
    periodo: "2026",
    perimetro: "comunale",
    regola: "regola",
    limite: "limite",
    prossimo: "verbale",
    fonti: [],
    casi: [
      {
        id: a,
        titolo: "CIG " + a,
        stato: "da_verificare",
        fatto: "Avvio anticipato",
        evento: giorno,
        atti: [{ data: giorno, titolo: "Pubblicazione", url: "/contratti?q=" + a }],
      },
    ],
  };
}
describe("Fascicoli del monitor", () => {
  it("riunisce per CUP senza estendere transitivamente la finestra né duplicare le coppie", () => {
    const s = dati();
    expect(JSON.stringify(s)).not.toContain("Titolo da escludere");
    const [voce] = segnali(s);
    expect(voce.id).toBe("cup:" + cup);
    expect(confronti(voce.verifica.lotti!)).toEqual([
      { a, b, giorni: 30, stesso: true },
      { a: b, b: c, giorni: 30, stesso: null },
    ]);
    expect(voce.verifica.fatto).toContain("1 su 1");
    expect(voce.verifica.metodo).toContain("3 su 3 CIG");
    const [f] = raggruppa([voce]);
    expect(corrisponde(f, "39314000 " + b)).toBe(true);
    expect(bozza(f, voce.verifica)).toContain([a, b, c].join(", "));
  });
  it("esclude gare uguali, accordi quadro, annullamenti, dati sospesi e CUP diversi", () => {
    for (const modo of ["gara", "quadro", "annullato", "sospeso", "cup", "discordanza", "data"]) {
      const x = indice();
      delete x.journeys[c];
      if (modo === "gara") x.refs[b].tenderId = x.refs[a].tenderId;
      if (modo === "quadro") x.refs[b].frameworkCig = c;
      if (modo === "annullato") x.journeys[b].outcome = "REVOCATA";
      if (modo === "sospeso") x.journeys[b].withheld = true;
      if (modo === "cup") x.journeys[b].cup = "C85H22003140003";
      if (modo === "discordanza") x.refs[b].discrepancies = ["Verificare"];
      if (modo === "data") x.refs[b].publication = null;
      expect(dati(x).rules.find((r) => r.code === "ravvicinati")?.hits).toEqual([]);
    }
  });
  it("incrocia i controlli del CIG ma tiene separata una pubblicazione", () => {
    const x = indice();
    x.refs[a].procedure = "Procedura aperta";
    x.journeys[a].tenderers = 1;
    const rinvio = prova("rinvii-bdncp");
    rinvio.unita = "pubblicazioni";
    rinvio.casi[0].titolo = "Determina n. 12 · CIG " + a;
    const lista = raggruppa([...controlli([prova("anac-avvio"), rinvio]), ...segnali(dati(x))]);
    expect(lista[0].id).toBe("cig:" + a);
    expect(aperte(lista[0])).toBe(2);
    const r = lista.find((f) => f.id === "rinvii-bdncp:" + a)!;
    expect(bozza(r, r.verifiche[0])).toContain("dettaglio_cig/?cig=" + a);
    expect(schedaTesto(r, "21/12", (s) => s)).toContain("limite");
    expect(r.verifiche[0].link).toContain("mandato=tutti");
  });
  it("distingue la consultazione da un documento nuovo e dall’esito", () => {
    const p = prova("anac-avvio");
    const stato = () => firma(raggruppa(controlli([p]))[0]);
    const v = p.casi[0];
    v.atti.push({ titolo: "Consultazione", url: "/presidi", data: giorno, dataOsservazione: true });
    const prima = stato();
    v.atti[1].data = "2026-12-01";
    v.atti.reverse();
    expect(stato()).toBe(prima);
    v.atti[1].url = "/albo/";
    expect(stato()).not.toBe(prima);
    const dopo = stato();
    v.stato = "riscontrato";
    expect(stato()).not.toBe(dopo);
  });
});
