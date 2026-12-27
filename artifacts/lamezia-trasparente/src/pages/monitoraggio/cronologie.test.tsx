import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { cronologie } from "./cronologie";
import { corrisponde, firma, raggruppa, schedaTesto } from "./fascicoli";
import { Registro } from "./Registro";
vi.mock("../../lib/apiBaseUrl", () => ({ configuredApiBaseUrl: null }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/monitoraggio");
});

it("mantiene riferimenti ordinati e distingue i cinque servizi, i due progetti e il limite delle verifiche", () => {
  const archivio = raggruppa(cronologie);
  expect(new Set(cronologie.map((c) => c.verifica.ambito)).size).toBeGreaterThanOrEqual(5);
  expect(archivio.length).toBe(cronologie.length);
  for (const { verifica: v } of cronologie) {
    const dates = v.riferimenti.map((r) => r.data);
    expect(dates).toEqual([...dates].sort());
    expect(v.data).toBe(dates.at(-1));
    expect(dates.length).toBeGreaterThan(1);
    expect(v.riferimenti.every((r) => /^(?:https:\/\/|\/(?:data|albo)\/)/.test(r.url))).toBe(true);
    expect(v.limite && v.prossimo).toBeTruthy();
  }
  expect(archivio.filter((f) => corrisponde(f, "Nike B9D855CBB2")).map((f) => f.id)).toEqual([
    "cup:C86F25000170004",
  ]);
  expect(archivio.find((f) => corrisponde(f, "B63A87D3EA"))?.id).toBe("cup:C86F24000150006");
});

it("un nuovo passaggio sullo stesso CUP cambia il fascicolo seguito senza duplicarlo", () => {
  const caso = cronologie[0];
  const [iniziale] = raggruppa([caso]);
  const aggiornato = structuredClone(caso);
  aggiornato.verifica.riferimenti[0].titolo += " · rettifica";
  const [nuovo] = raggruppa([aggiornato]);
  expect(firma(nuovo)).not.toBe(firma(iniziale));
  const presidi = { ...caso, verifica: { ...caso.verifica, codice: "pnrr-rendiconti" } };
  const elenco = raggruppa([presidi, caso]);
  expect(elenco).toHaveLength(1);
  expect(elenco[0].verifiche).toHaveLength(2);
  expect(schedaTesto(nuovo, "Edizione", (s) => s)).toContain("rettifica");
});

it("apre il caso e il documento alla pagina indicata anche se gli indici dinamici mancano", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: false })),
  );
  window.history.replaceState(
    null,
    "",
    "/monitoraggio?verifica=cronologie&fascicolo=cup%3AC86F25000170004",
  );
  render(<Registro />);
  const scheda = within(await screen.findByRole("article"));
  const corrente = within(scheda.getByRole("list", { name: "Riferimenti in ordine cronologico" }));
  expect(corrente.getByRole("link", { name: /Stesso atto · 33233/ }).getAttribute("href")).toMatch(
    /#page=3$/,
  );
  expect(scheda.getByRole("link", { name: /Cerca atti/ }).getAttribute("href")).toBe(
    "/monitoraggio?incrocio=C86F25000170004",
  );
  expect(screen.getByText(/Conteggi parziali/)).toBeTruthy();
  expect(scheda.getByText(/Storico degli esiti · [2-9]/)).toBeTruthy();
  expect(scheda.getByText(/La differenza può essere un refuso/)).toBeTruthy();
  expect(scheda.getByText(/L’impegno 1280\/1 è sul capitolo/)).toBeTruthy();
});

it("distingue la ripartizione motivata da un capitolo ancora da chiarire", () => {
  const archivio = raggruppa(cronologie);
  const ripartizione = archivio.find((f) => corrisponde(f, "2026/2746 BCBA16AF4C"))!;
  expect(ripartizione.verifiche[0].esito).toBe("riscontrato");
  expect(ripartizione.verifiche[0].riferimenti.some((a) => a.url.endsWith(".pdf#page=8"))).toBe(
    true,
  );
  expect(archivio.find((f) => corrisponde(f, "33233/1"))?.verifiche[0].esito).toBe("da_verificare");
});

it("una scheda con più stati apre una verifica sul CIG, senza attribuirla a un progetto", () => {
  const f = raggruppa(cronologie).find((f) => corrisponde(f, "2026/2783"))!;
  expect(f.id).toBe("cig:BCB680D8DC");
  const testo = schedaTesto(f, "Edizione", (s) => s);
  expect(testo).toContain("42,84 euro");
  expect(testo).toContain("Revisione 2 del 26/12/2026");
  expect(testo).toContain("Revisione 1 del 26/12/2026");
  expect(f.verifiche[0].esito).toBe("da_verificare");
  expect(f.verifiche[0].riferimenti.some((a) => a.url.endsWith(".pdf#page=5"))).toBe(true);
});
