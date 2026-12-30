import { readFileSync } from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { apertura } from "./aperture";
import { Zona, giorno } from "./Zona";
import { Zone } from "./Zone";

const dati = path.resolve(import.meta.dirname, "../../../public/data");
const atto = (luogo: string, tipo: string, titolo: string, data: string) => [[luogo], tipo, titolo, data, "/delibere"];
const fatti = {
  esaminati: 8,
  nomi: { "quartiere:bella": "Bella", "quartiere:nicastro": "Nicastro" },
  atti: [
    ...[1, 2, 3, 4, 5].map((n) => atto("quartiere:bella", "contratto", "lavoro " + n, `2026-0${n}-01`)),
    atto("quartiere:nicastro", "progetto", "parcheggi di Nicastro", "2026-06-01"),
    atto("quartiere:savutano", "contratto", "altrove", "2026-06-01"),
  ],
  incidenti: [],
};

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  vi.stubGlobal("fetch", async (url: string) => {
    const file = String(url).split("/data/")[1];
    return new Response(file === "atlante-civico.fatti.json" ? JSON.stringify(fatti) : readFileSync(path.join(dati, file), "utf8"));
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("apre ogni zona con la sua veduta", async () => {
  const { zone } = JSON.parse(readFileSync(path.join(dati, "atlante/zone.json"), "utf8")) as { zone: { id: string }[] };
  const vedute = [apertura(), ...zone.map(({ id }) => apertura(id))];
  expect(vedute.every(Boolean)).toBe(true);
  expect(new Set(vedute).size).toBe(zone.length + 1);
  window.history.replaceState({}, "", "/zone/bella");
  const { container } = render(<Zona />);
  await screen.findByRole("heading", { level: 1, name: "Bella" });
  expect(container.querySelector(".lumera-art img")).toHaveAttribute("src", apertura("bella"));
});

it("elenca le zone sotto i tre comuni storici e dice che i confini sono nostri", async () => {
  window.history.replaceState({}, "", "/zone");
  render(<Zone />);
  expect(screen.getByText(/I confini sono nostri, non del Comune/)).toBeVisible();
  const nicastro = await screen.findByRole("region", { name: "Nicastro" });
  expect(within(nicastro).getAllByRole("link")).toHaveLength(18);
  expect(within(screen.getByRole("region", { name: "Sambiase" })).getAllByRole("link")).toHaveLength(12);
  expect(within(screen.getByRole("region", { name: "Sant’Eufemia Lamezia" })).getAllByRole("link")).toHaveLength(9);
  expect(within(nicastro).getByRole("link", { name: /^Bella/ })).toHaveAttribute("href", "/zone/bella");
  expect(screen.getByRole("link", { name: /GeoJSON/ })).toHaveAttribute("download");
}, 20000);

it("raccoglie in una zona chi ci vive e che cosa la riguarda", async () => {
  window.history.replaceState({}, "", "/zone/bella");
  render(<Zona />);
  expect(await screen.findByRole("heading", { level: 1, name: /Bella/ })).toBeVisible();
  const vive = screen.getByRole("region", { name: "Chi ci vive" });
  expect(within(vive).getAllByRole("link")).toHaveLength(8);
  expect(within(vive).getByRole("link", { name: /65 anni e più/ })).toHaveAttribute("href", "/esplora/mappe?dato=anziani");
  const muoversi = screen.getByRole("region", { name: "Abitare e muoversi" });
  expect(within(muoversi).getAllByRole("link")).toHaveLength(4);
  expect(within(muoversi).getByRole("link", { name: /Vendita/ })).toHaveAttribute("href", "/esplora/mappe?dato=vendita");
  expect(within(muoversi).getByText(/Le quotazioni OMI non sono prezzi di mercato/)).toBeVisible();
  const lavori = await screen.findByRole("region", { name: "Lavori e contratti" }, { timeout: 15000 });
  expect(within(lavori).getAllByRole("listitem")).toHaveLength(4);
  expect(within(lavori).queryByText(/altrove/)).toBeNull();
  fireEvent.click(within(lavori).getByRole("button", { name: "Mostra altri 2" }));
  expect(within(lavori).getByRole("heading", { name: "A Nicastro, senza una zona precisa" })).toBeVisible();
  expect(within(lavori).getByText("Parcheggi di Nicastro")).toBeVisible();
  expect(screen.getByRole("navigation", { name: "Zone vicine" })).toBeVisible();
  const fatta = screen.getByRole("region", { name: "Com’è fatta la zona" });
  expect(within(fatta).getByText("Centro abitato riconosciuto dal Comune.")).toBeVisible();
  expect(within(fatta).getByText(/centri abitati dell’Ufficio elettorale/)).toHaveAttribute("href", expect.stringContaining("203.pdf"));
}, 30000);

it("risponde a una zona che non esiste", async () => {
  window.history.replaceState({}, "", "/zone/atlantide");
  render(<Zona />);
  expect(await screen.findByRole("heading", { name: /Zona non trovata/ })).toBeVisible();
  await waitFor(() => expect(screen.getByRole("link", { name: "Zone" })).toHaveAttribute("href", "/zone"));
}, 20000);

it("scrive solo la parte nota di una data", () => {
  expect([giorno("2026-05-03"), giorno("2023-02"), giorno("2024"), giorno("")]).toEqual(["3 mag 2026", "feb 2023", "2024", ""]);
});
