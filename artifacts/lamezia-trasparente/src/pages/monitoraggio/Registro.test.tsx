import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Registro } from "./Registro";
import { chiave } from "./fascicoli";
vi.mock("../../lib/apiBaseUrl", () => ({ configuredApiBaseUrl: null }));

vi.mock("./cronologie", () => ({ cronologie: [] }));

function archivio(fatto: string, errore = false) {
  const fonte = { data: "2026-01-01", url: "/contratti", titolo: "Fonte pubblica" };
  const caso = {
    id: "B000000001",
    titolo: "CIG B000000001",
    stato: "da_verificare",
    fatto,
    atti: [fonte],
  };
  const p = { id: "anac-avvio", unita: "CIG", scheda: "APP-14", domanda: "Avvio?", casi: [caso] };
  const s = {
    version: 1,
    generatedAt: fonte.data,
    rules: [{ code: "offerte", label: "Un solo offerente", hits: [], count: 0 }],
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const presidi = url.endsWith("presidi.json");
      return {
        ok: presidi || !errore,
        json: async () => (presidi ? { versione: "0.4", generata: fonte.data, prove: [p] } : s),
      };
    }),
  );
  return render(<Registro />);
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
  window.history.replaceState(null, "", "/monitoraggio");
});
it("salva solo stato e firma, segnala cambiamenti e non trasmette lo stato nel link", async () => {
  const vista = archivio("Prima lettura");
  const pannello = within(await screen.findByRole("article"));
  fireEvent.click(pannello.getByRole("button", { name: "Segui" }));
  fireEvent.change(pannello.getByRole("combobox"), { target: { value: "Richiesta inviata" } });
  expect(localStorage.getItem(chiave)).not.toContain("Prima lettura");
  expect(window.location.search).not.toContain("inviata");
  vista.unmount();
  archivio("Seconda lettura");
  fireEvent.click(await screen.findByRole("button", { name: /Dati cambiati/ }));
  expect(screen.queryByText(/Dati cambiati/)).toBeNull();
  expect(within(screen.getByRole("article")).getByRole("combobox")).toHaveProperty(
    "value",
    "Richiesta inviata",
  );
});
it("in caso di fonte assente sospende il confronto e mantiene le altre verifiche", async () => {
  archivio("Prima lettura", true);
  expect(await screen.findByText("Prima lettura")).toBeTruthy();
  expect(screen.getByText(/Confronto con i fascicoli salvati sospeso/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Riprova" })).toBeTruthy();
  expect(screen.queryByText(/Dati cambiati/)).toBeNull();
});
it("non apre un altro fascicolo al posto di un link obsoleto", async () => {
  window.history.replaceState(null, "", "/monitoraggio?fascicolo=cig%3Ainesistente");
  archivio("Prima lettura");
  expect(await screen.findByText(/Fascicolo non presente/)).toBeTruthy();
  expect(screen.queryByRole("article")).toBeNull();
  fireEvent.click(screen.getByText("Azzera filtri"));
  expect(await screen.findByText("Prima lettura")).toBeTruthy();
});
