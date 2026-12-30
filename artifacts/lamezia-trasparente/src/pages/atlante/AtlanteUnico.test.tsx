import { readFileSync } from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import AtlanteUnico from "./AtlanteUnico";

const dati = path.resolve(import.meta.dirname, "../../../public/data");
const fatti = {
  esaminati: 4,
  nomi: { "quartiere:nicastro": "Nicastro", "quartiere:bella": "Bella" },
  atti: [
    [["quartiere:nicastro"], "proposta", "Marciapiedi", "2026-05-01", "/proposte-civiche"],
    [["quartiere:bella"], "contratto", "Villetta", "2026-05-01", "/contratti"],
  ],
  incidenti: [],
};

beforeEach(() => {
  window.history.replaceState({}, "", "/esplora/mappe");
  // jsdom non disegna: qui contano comandi, testi ed elenchi.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  vi.stubGlobal("fetch", async (url: string) => {
    const file = String(url).split("/data/")[1];
    return new Response(file === "atlante-civico.fatti.json"
      ? JSON.stringify(fatti)
      : readFileSync(path.join(dati, file), "utf8"));
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("passa da un tema all’altro sulla stessa mappa e conserva la scelta nell’indirizzo", async () => {
  render(<AtlanteUnico />);
  const temi = screen.getByRole("group", { name: "Temi dell’Atlante" });
  expect(within(temi).getAllByRole("button")).toHaveLength(9);
  expect(await screen.findByText(/^In tutta la città: 417/)).toBeVisible();
  fireEvent.click(within(temi).getByRole("button", { name: "Atti e proposte" }));
  expect(await screen.findByRole("heading", { name: "Di quali luoghi si occupa il Comune" })).toBeVisible();
  expect(await screen.findByText("1 atto in una zona o più. 1 diviso fra le zone di Nicastro.")).toBeVisible();
  expect(window.location.search).toBe("?dato=atti");
  const riga = screen.getByRole("button", { name: /^Bella/ });
  fireEvent.click(riga);
  expect(riga).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText("Bella: 1 atto su 0,54 km², più una parte di 1 noto solo «a Nicastro»")).toBeVisible();
  expect(screen.getByRole("link", { name: /Apri la zona/ })).toHaveAttribute("href", "/zone/bella");
}, 20000);

it("legge per zona e tiene il dettaglio della fonte a un tocco", async () => {
  window.history.replaceState({}, "", "/esplora/mappe?dato=atti");
  render(<AtlanteUnico />);
  const unita = await screen.findByRole("group", { name: "Leggi la mappa per" });
  expect(within(unita).getByRole("button", { name: "Zone" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(within(unita).getByRole("button", { name: "Luoghi" }));
  await waitFor(() => expect(window.location.search).toBe("?dato=atti&per=dettaglio"));
  expect(await screen.findByText(/2 su 4 nominano un luogo/)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /^Nicastro/ }));
  expect(screen.getByText(/^Nicastro: 1 atto su 10,\d km²$/)).toBeVisible();
}, 20000);

it("lascia il voto nelle sezioni elettorali", async () => {
  window.history.replaceState({}, "", "/esplora/mappe?dato=affluenza");
  render(<AtlanteUnico />);
  expect(await screen.findByText(/^Metà delle sezioni sta fra/)).toBeVisible();
  expect(screen.queryByRole("group", { name: "Leggi la mappa per" })).toBeNull();
}, 20000);

it("aggiunge un secondo tema senza ripetere quello in mappa", async () => {
  window.history.replaceState({}, "", "/esplora/mappe?dato=vendita&sopra=piste");
  render(<AtlanteUnico />);
  const sopra = screen.getByRole("group", { name: "Aggiungi sopra la mappa" });
  expect(within(sopra).getByRole("button", { name: "Piste ciclabili" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(within(sopra).getByRole("button", { name: "Atti" }));
  await waitFor(() => expect(window.location.search).toBe("?dato=vendita&sopra=atti,piste"));
  fireEvent.click(screen.getByRole("button", { name: "Atti e proposte" }));
  expect(within(sopra).queryByRole("button", { name: "Atti" })).toBeNull();
}, 20000);

it("ordina le zone dal valore più basso", async () => {
  window.history.replaceState({}, "", "/esplora/mappe?dato=vendita");
  render(<AtlanteUnico />);
  fireEvent.click(await screen.findByRole("button", { name: "Mostra i più bassi" }));
  expect(screen.getByRole("heading", { name: "Dove di meno" })).toBeVisible();
  const elenco = screen.getByRole("region", { name: "Dove di meno" });
  expect(within(elenco).getAllByRole("listitem")[0]).toHaveTextContent(/Statale 280/);
}, 20000);
