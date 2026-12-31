import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Incroci } from "./Incroci";

const observedAt = "2026-04-04T10:00:00.000Z";
const cup = "C00X00000000001";
const second = "C00X00000000002";
const row = { start: "2026-04-03", act: null, topic: null, acquiredAt: observedAt };
const example = {
  schemaVersion: "archive-links.v1",
  sources: { albo: { observedAt }, anac: { observedAt }, pnrr: { observedAt } },
  coverage: {
    publications: 12,
    withCig: 6,
    withCard: 4,
    withCup: 3,
    missingCard: 1,
    withoutCup: 1,
    conflicts: 1,
    cigs: 5,
    cups: 2,
  },
  rows: [
    {
      ...row,
      number: "2026/6",
      cig: "B000000001",
      cups: [cup],
      status: "linked",
      act: { number: "101", date: "2026-04-02" },
      topic: "strade",
    },
    { ...row, number: "2026/5", cig: "B000000001", cups: [cup], status: "linked" },
    { ...row, number: "2026/4", cig: "B000000002", cups: [cup, second], status: "linked" },
    { ...row, number: "2026/3", cig: "B000000003", cups: [], status: "missing", acquiredAt: null },
    { ...row, number: "2026/2", cig: "B000000004", cups: [], status: "no-cup" },
    { ...row, number: "2026/1", cig: "B000000005", cups: [], status: "conflict", acquiredAt: null },
  ],
  byCig: {
    B000000001: ["2026/5", "2026/6"],
    B000000002: ["2026/4"],
    B000000003: ["2026/3"],
    B000000004: ["2026/2"],
    B000000005: ["2026/1"],
  },
  byCup: { [cup]: ["B000000001", "B000000002"], [second]: ["B000000002"] },
  pnrrCups: [cup],
};

function open(search: string, value: unknown = example) {
  const request = vi.fn(async () => ({ ok: true, json: async () => value }));
  vi.stubGlobal("fetch", request);
  window.history.replaceState(null, "", "/monitoraggio" + search);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Incroci archivio={[{ id: "cup:" + cup, titolo: "Progetto", verifiche: [] }]} />
    </QueryClientProvider>,
  );
  return request;
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/monitoraggio");
});

it("carica solo su richiesta e conserva il filtro dei fascicoli", async () => {
  const request = open("?verifica=segnale");
  expect(request).not.toHaveBeenCalled();
  const button = screen.getByRole("button", { name: "Cerca atti, gare e progetti collegati" });
  fireEvent.click(button);
  expect(await screen.findByText("6 pubblicazioni")).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(1);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "b000000001" } });
  expect(await screen.findByText("2 pubblicazioni")).toBeTruthy();
  expect(new URLSearchParams(location.search).get("incrocio")).toBe("b000000001");
  fireEvent.click(button);
  expect(location.search).toBe("?verifica=segnale");
});

it("con più atti e più CUP conta pubblicazioni e collega solo i progetti PNRR riscontrati", async () => {
  open("?incrocio=" + cup);
  expect(await screen.findByText("3 pubblicazioni")).toBeTruthy();
  expect(screen.getByRole("status").textContent).toContain(
    "3 pubblicazioni · 2 CIG distinti · 2 CUP distinti",
  );
  fireEvent.click(screen.getByText("Albo 2026/4"));
  const opened = within(screen.getByText("Albo 2026/4").closest("details")!);
  const link = (name: string) => opened.getByRole("link", { name }).getAttribute("href");
  expect(link("Apri pubblicazione 2026/4")).toBe("/albo/albo-2026-4");
  expect(link("Cerca B000000002 nei contratti")).toBe("/contratti?q=B000000002");
  expect(link("Apri scheda PNRR " + cup)).toBe("/pnrr/" + cup);
  expect(screen.queryByRole("link", { name: "Apri scheda PNRR " + second })).toBeNull();
  expect(link("Progetto " + cup + " · 2 CIG")).toBe("/monitoraggio?incrocio=" + cup);
  fireEvent.click(screen.getByRole("link", { name: "Progetto " + second + " · 1 CIG" }));
  expect(await screen.findByText("1 pubblicazione")).toBeTruthy();
});

it("distingue gli esiti e non sostituisce un codice assente con il primo risultato", async () => {
  open("?incrocio=2026%2F1234");
  expect(await screen.findByText(/Nessuna corrispondenza/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Mostra tutte" }));
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "conflict" } });
  expect(await screen.findByText("Albo 2026/1")).toBeTruthy();
  expect(screen.queryByText("Albo 2026/2")).toBeNull();
  expect(screen.queryByText("Albo 2026/3")).toBeNull();
  fireEvent.click(screen.getByText("Albo 2026/1"));
  expect(screen.queryByRole("link", { name: /Progetto|PNRR/ })).toBeNull();
  expect(new URLSearchParams(location.search).get("statoIncrocio")).toBe("conflict");
});

it("se l’indice è incoerente offre un nuovo tentativo invece di mostrare uno zero", async () => {
  const request = open("?incrocio=", { ...example, byCup: {} });
  expect(await screen.findByText(/Collegamenti tra Albo e ANAC non disponibili/)).toBeTruthy();
  expect(screen.queryByText("0 pubblicazioni")).toBeNull();
  request.mockResolvedValueOnce({ ok: true, json: async () => example });
  fireEvent.click(screen.getByRole("button", { name: "Riprova" }));
  expect(await screen.findByText("6 pubblicazioni")).toBeTruthy();
});

it("separa la ricorrenza di un CIG da più CIG associati allo stesso CUP", async () => {
  open("?incrocio=&statoIncrocio=repeated");
  expect(await screen.findByText("2 pubblicazioni")).toBeTruthy();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "multiple" } });
  expect(await screen.findByText("3 pubblicazioni")).toBeTruthy();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "no-cup" } });
  expect(await screen.findByText("Albo 2026/2")).toBeTruthy();
  expect(screen.queryByText("Albo 2026/3")).toBeNull();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "missing" } });
  expect(await screen.findByText("Albo 2026/3")).toBeTruthy();
  expect(screen.queryByText("Albo 2026/2")).toBeNull();
});

it("mostra solo i rinvii ai fascicoli esistenti, anche con due progetti", async () => {
  open("?incrocio=B000000002");
  const row = (await screen.findByText("Albo 2026/4")).closest("details")!;
  fireEvent.click(row.querySelector("summary")!);
  expect(
    within(row)
      .getByText("Fascicolo del progetto " + cup)
      .getAttribute("href"),
  ).toBe("/monitoraggio?fascicolo=cup%3A" + cup);
  expect(within(row).queryByText("Fascicolo del progetto " + second)).toBeNull();
});

it("lega il rinvio alla pagina verificata senza accettare un indirizzo arbitrario", async () => {
  const hash = "1".repeat(64);
  const rows = example.rows.map((r, n) =>
    n ? r : { ...r, document: { sha256: hash, page: 2, determination: "42" } },
  );
  open("?incrocio=2026%2F6", { ...example, rows });
  const row = (await screen.findByText("Albo 2026/6")).closest("details")!;
  fireEvent.click(row.querySelector("summary")!);
  expect(
    within(row)
      .getByText(/CIG verificato nell’atto/)
      .getAttribute("href"),
  ).toBe("/data/public/albo/documents/2026/" + hash + ".pdf#page=2");
  expect(within(row).getByText("Determina 42 del 02/04/2026 · Registro generale 101")).toBeTruthy();
});

it("distingue i numeri della determina e del registro generale nei CIG letti sul documento", async () => {
  const rows = example.rows.map((r, n) =>
    n ? r : { ...r, document: { sha256: "1".repeat(64), page: 1, determination: "42" } },
  );
  open("?incrocio=Determina+42&statoIncrocio=document", { ...example, rows });
  expect(await screen.findByText("1 pubblicazione")).toBeTruthy();
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "RG 42" } });
  expect(await screen.findByText("0 pubblicazioni")).toBeTruthy();
  fireEvent.change(search, { target: { value: "RG 101" } });
  expect(await screen.findByText("1 pubblicazione")).toBeTruthy();
});

const key = "a".repeat(32);
const entities = {
  schemaVersion: "civic-entities.v1",
  observedOn: "2026-04-04",
  atlas: true,
  coverage: { operators: 1, cigsWithOperator: 1, places: 1, works: 1 },
  operatorsByCig: {
    B000000001: [
      { key, role: "OPERATORE ECONOMICO MONOSOGGETTIVO", solo: true, date: "2026-02-01" },
    ],
  },
  placesByCig: { B000000001: [{ id: "area:bella", label: "Bella", method: "documento" }] },
  placesByCup: {},
  worksByCup: { [cup]: { id: "intervento:piano:" + cup, title: "Marciapiedi" } },
};

it("ricerca le menzioni dirette senza trasferirle ad altre gare dello stesso CUP", async () => {
  open("?incrocio=Bella&statoIncrocio=place", { ...example, entities });
  expect(await screen.findByText("2 pubblicazioni")).toBeTruthy();
  const summary = screen.getByText("Albo 2026/6");
  fireEvent.click(summary);
  const links = within(summary.closest("details")!);
  expect(links.getByRole("link", { name: /Aggiudicatario/ }).getAttribute("href")).toBe(
    "/incarichimetro?fornitore=" + key,
  );
  expect(links.getByRole("link", { name: /Bella/ }).getAttribute("href")).toBe(
    "/temi?luogo=area%3Abella",
  );
  expect(links.getByRole("link", { name: /Intervento proposto/ }).getAttribute("href")).toBe(
    "/temi?rif=intervento%3Apiano%3A" + cup,
  );
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "" } });
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "work" } });
  expect(await screen.findByText("3 pubblicazioni")).toBeTruthy();
});

it("sospende un indice che assegna un operatore a una gara in conflitto", async () => {
  open("?incrocio=", {
    ...example,
    entities: { ...entities, operatorsByCig: { B000000005: entities.operatorsByCig.B000000001 } },
  });
  expect(await screen.findByText(/Collegamenti tra Albo e ANAC non disponibili/)).toBeTruthy();
});
