import { cronologie } from "./cronologie";
import { esiti, giorno, revisioni } from "./fascicoli";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import {
  ReportLocali,
  SchedaLocale,
  DettaglioLocale,
  soloSchedeLocali,
  testoLocale,
} from "./SchedaLocale";

vi.mock("../../lib/apiBaseUrl", () => ({ configuredApiBaseUrl: null }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/monitoraggio");
});

it("mantiene attivi il server locale e le pubblicazioni con API configurata", () => {
  const site = "https://lamezia-trasparente.pages.dev";
  expect(soloSchedeLocali(site, null)).toBe(true);
  for (const origin of [
    "http://localhost:5173",
    "https://example.org",
    site + ".example.org",
    "",
  ]) {
    expect(soloSchedeLocali(origin, null)).toBe(false);
  }
  expect(soloSchedeLocali(site, "https://api.example.org")).toBe(false);
});

it("distingue l’indisponibilità dei report dalle cronologie pubbliche", () => {
  render(
    <>
      <ReportLocali />
      <DettaglioLocale />
    </>,
  );
  expect(screen.getByText("Prepara una scheda").getAttribute("href")).toBe("/monitoraggio/nuovo");
  expect(screen.getByText("Apri le cronologie").getAttribute("href")).toBe(
    "/monitoraggio?verifica=cronologie",
  );
  expect(screen.queryByText("Report non trovato")).toBeNull();
});

it("mantiene le fonti della cronologia e separa gli appunti dall’esito pubblicato", () => {
  const testo = testoLocale(
    "cig:BCB680D8DC",
    "Riferimento",
    "Osservazione",
    "Fonte locale",
    "Altra ipotesi",
  );
  expect(testo).toContain("42,84 euro");
  expect(testo).toContain(".pdf#page=2");
  expect(testo).toContain("fascicolo=cig%3ABCB680D8DC");
  expect(testo.indexOf("Osservazione")).toBeGreaterThan(testo.indexOf("Appunti personali"));
  expect(testo).toContain("Altra ipotesi");
});

it("conserva esito, criterio, limiti e fonti di ogni cronologia prima degli appunti", () => {
  for (const { id, verifica: v } of cronologie) {
    const [pubblico] = testoLocale(id, "", "", "", "").split("Appunti personali da verificare");
    expect(pubblico).toContain(esiti[v.esito]);
    expect(pubblico).toContain(giorno(revisioni(id, v).at(-1)!.data));
    for (const campo of [v.domanda, v.fatto, v.metodo, v.limite, v.prossimo]) {
      expect(pubblico).toContain(campo);
    }
    for (const fonte of v.riferimenti) expect(pubblico).toContain(fonte.url);
  }
});

it("prepara una bozza privata anche partendo da un collegamento diretto, senza invii o archiviazione", () => {
  const query = "?fascicolo=cig%3ABCB680D8DC";
  window.history.replaceState(null, "", "/monitoraggio/nuovo" + query);
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  const storage = vi.spyOn(Storage.prototype, "setItem");
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  const create = vi.fn(() => "blob:local");
  class Url extends URL {
    static createObjectURL = create;
    static revokeObjectURL = vi.fn();
  }
  vi.stubGlobal("URL", Url);
  vi.useFakeTimers();
  render(<SchedaLocale />);
  expect(screen.getByText(/Come si ricava l’imponibile/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Cosa hai osservato e quando"), {
    target: { value: "Rilevazione di prova" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Scarica scheda/ }));
  expect(create).toHaveBeenCalledWith(expect.any(Blob));
  expect(click).toHaveBeenCalledOnce();
  vi.advanceTimersByTime(2000);
  expect(Url.revokeObjectURL).toHaveBeenCalledWith("blob:local");
  expect(request).not.toHaveBeenCalled();
  expect(storage).not.toHaveBeenCalled();
  expect(location.search).toBe(query);
});

it("ignora codici interni ambigui e riferimenti esterni arbitrari", () => {
  window.history.replaceState(
    null,
    "",
    "/monitoraggio/nuovo?contractId=4&pnrrProjectId=1&fascicolo=esterno",
  );
  render(<SchedaLocale />);
  expect(screen.getByDisplayValue("Nuova osservazione")).toBeTruthy();
  expect((screen.getByLabelText(/Luogo, servizio/) as HTMLInputElement).value).toBe("");
});
