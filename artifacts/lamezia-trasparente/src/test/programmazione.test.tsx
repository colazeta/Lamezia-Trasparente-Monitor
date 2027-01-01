import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import programme from "../../../../data/curated/programmazione/programmazione-2026-2028.json";
import comparison from "../../../../data/curated/programmazione/affidamenti-2026.json";
import historicalPurchases from "../../../../data/curated/programmazione/acquisti-2024-2026-originale.json";
import { spendingLabels } from "@/lib/contractSpending";
import {
  findItem,
  items,
  outsideRow,
  shortEuro,
  sum,
  thresholds,
  type View,
} from "@/lib/programmazione";
import { Programmazione } from "@/pages/Programmazione";

const open = (query = "") => {
  window.history.replaceState(null, "", "/programmazione/" + query);
  return render(<Programmazione />);
};
const section = (name: RegExp) =>
  screen.getByRole("heading", { name, level: 2 }).closest("section")!;

beforeEach(() => {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(cleanup);

it("somma gli stessi totali delle schede ufficiali", () => {
  const { works, purchases } = programme.officialTotals;
  expect(sum(items.lavori)).toBe(works.total);
  expect([0, 1, 2].map((row) => sum(items.lavori, row))).toEqual([
    works["2026"],
    works["2027"],
    works["2028"],
  ]);
  expect(sum(items.acquisti)).toBe(purchases.total);
  expect(sum(items.acquisti, 3)).toBe(purchases.later);
});

it("classifica ogni affidamento del 2026 una volta sola", () => {
  const { coverage, outsideProgramme } = comparison;
  const cigs = [
    ...coverage.cancelled,
    ...coverage.linked.map((row) => row.cig),
    ...coverage.toVerify.map((row) => row.cig),
    ...outsideProgramme.map((row) => row.cig),
  ];
  expect(cigs).toHaveLength(coverage.records);
  expect(new Set(cigs).size).toBe(cigs.length);
  expect([0, 1, 2].map((row) => sum(items.fuori, row))).toEqual([
    3123043.96, 1767290.63, 269098.39,
  ]);
  expect(sum(items.fuori)).toBe(5159432.98);
});

it("applica le soglie giuste a lavori e acquisti", () => {
  for (const item of items.fuori) {
    const limit =
      item.kind === "lavori" ? thresholds.works : thresholds.purchases;
    expect(outsideRow(item) === 0).toBe((item.total ?? 0) >= limit);
  }
});

it("assegna un ambito a ogni voce, senza doppioni", () => {
  const list = Object.values(items).flat();
  expect(new Set(list.map((item) => item.id)).size).toBe(list.length);
  for (const item of list) expect(spendingLabels[item.field]).toBeTruthy();
  // «Da classificare» resta solo dove la scheda non dice a che cosa serve.
  expect(
    [...items.lavori, ...items.acquisti].filter((i) => i.field === "altro"),
  ).toHaveLength(1);
});

it("regge le frasi dei titoli con i dati", () => {
  const top = [...items.lavori].sort((a, b) => b.parts[0] - a.parts[0]);
  expect(top.slice(0, 2).map((item) => item.id)).toEqual([
    "L201900027",
    "L201900008",
  ]);
  expect(Math.round(sum(top.slice(0, 2), 0) / 1e6)).toBe(80);
  expect(Math.round(sum(items.lavori, 0) / 1e6)).toBe(96);
  const lunchAndPower = [findItem("S202600001")!, findItem("F202600003")!];
  expect((sum(lunchAndPower) / 1e6).toFixed(1)).toBe("8.3");
  expect((sum(items.acquisti) / 1e6).toFixed(1)).toBe("27.7");
  expect((sum(items.fuori) / 1e6).toFixed(1)).toBe("5.2");
  expect(items.fuori.filter((item) => outsideRow(item) === 0)).toHaveLength(2);
});

it.each<[View, string]>([
  ["lavori", ""],
  ["acquisti", "?vista=acquisti"],
  ["fuori", "?vista=fuori"],
])("mostra il totale in ogni sezione: %s", (view, query) => {
  const { container } = open(query);
  const total = shortEuro(sum(items[view]));
  const tabs = within(
    screen.getByRole("navigation", { name: "Che cosa vuoi vedere" }),
  );
  for (const key of ["lavori", "acquisti", "fuori"] as const)
    expect(tabs.getByText(shortEuro(sum(items[key])))).toBeTruthy();
  const sections = [...container.querySelectorAll("section")];
  expect(sections.length).toBeGreaterThanOrEqual(3);
  for (const node of sections)
    expect(node.querySelector(".pr-total strong")?.textContent).toMatch(/€$/);
  expect(section(/i soldi/).querySelector(".pr-total")?.textContent).toContain(
    total,
  );
});

it("aggiorna il totale quando si filtra", () => {
  open();
  const list = section(/^57 lavori$/);
  fireEvent.click(within(list).getByRole("button", { name: "2028" }));
  expect(section(/^7 lavori$/).querySelector(".pr-total")?.textContent).toBe(
    "Totale 2028 " + shortEuro(sum(items.lavori, 2)),
  );
});

it("distingue ciò che è comprato da ciò che è eseguito", () => {
  open("?vista=fuori");
  fireEvent.click(screen.getByRole("button", { name: "Eseguito" }));
  expect(section(/^10 voci$/).querySelectorAll(".pr-list li")).toHaveLength(8);
  fireEvent.click(screen.getByRole("button", { name: "Comprato" }));
  expect(section(/^55 voci$/)).toBeTruthy();
});

it("distingue il confronto dai programmi non esaminati e cita la scheda storica", () => {
  open("?vista=fuori");
  expect(
    screen.getByText(
      /Gare e affidamenti senza una voce collegata nei programmi letti/,
    ),
  ).toBeTruthy();
  fireEvent.click(screen.getByText("Fonti e metodo"));
  expect(
    screen.getByRole("link", { name: /piano acquisti adottato nel 2024/i }),
  ).toHaveAttribute("href", historicalPurchases.source);
  expect(screen.getByText(/21 voci nella versione adottata/)).toBeTruthy();
  expect(
    screen.getByText(/Verifica del 29 dicembre 2026: nessun CUI o CUP comune alle 65 voci esaminate/i),
  ).toBeTruthy();
  expect(screen.getByRole("link", { name: /elenco delle delibere del Consiglio/i })).toHaveAttribute(
    "href", "https://trasparenza.tinnvision.cloud/traspamm/sezioni/interactive/00301390795/213/?idperiodosezioni=2",
  );
  expect(screen.getByText(/DUP approvato il 22 aprile 2024 [(]delibera 8[)]/)).toBeTruthy();
  expect(screen.getByText(/testo consiliare finale e gli allegati degli acquisti non sono stati verificati/)).toBeTruthy();
  expect(screen.getByRole("link", { name: /repertorio delle opere pubbliche/i })).toHaveAttribute(
    "href", "https://trasparenza.tinnvision.cloud/traspamm/sezioni/00301390795/236/?idperiodosezioni=2&idannopubblicazione=2024&rows=10&page=1",
  );
  expect(screen.getByText(/prima variazione approvata il 30 luglio 2024 e una seconda adottata il 20 dicembre 2024/)).toBeTruthy();
  expect(screen.getByText(/gli allegati delle due variazioni non sono stati verificati in questo confronto/i)).toBeTruthy();
  expect(screen.queryByText(/degli acquisti dal 2025/)).toBeNull();
});
it("spiega perché una voce è fuori programma, senza accuse", () => {
  open("?voce=BBC3298D5D");
  expect(
    screen.getByRole("heading", { name: /Servizio integrato energia/ }),
  ).toBeTruthy();
  expect(screen.getByText(/non prova un’irregolarità/)).toBeTruthy();
  expect(
    screen.getByRole("heading", { name: "Nessun collegamento trovato" }),
  ).toBeVisible();
  expect(screen.getByText("Programmi esaminati")).toBeVisible();
  expect(
    screen.getByRole("link", { name: /Tutto il fuori programma/ }),
  ).toHaveAttribute("href", "/programmazione/?vista=fuori");
});

it("collega un lavoro ai suoi contratti e non somma gli importi", () => {
  open("?voce=L202200003");
  expect(screen.getAllByRole("link", { name: /^Contratto / })).toHaveLength(3);
  expect(screen.getByText(/gli importi non si sommano/)).toBeTruthy();
});

it("segnala l’importo che la fonte riporta in modo errato", () => {
  expect(findItem("BDE48B3FEE")!.total).toBeNull();
  open("?voce=BDE48B3FEE");
  expect(screen.getByText("Da verificare")).toBeTruthy();
});

it("non mostra i nomi dei responsabili di progetto", () => {
  const { container } = open();
  const leads = [...programme.works, ...programme.purchases].flatMap((row) =>
    row.projectLead ? [row.projectLead] : [],
  );
  for (const lead of new Set(leads))
    expect(container.textContent).not.toContain(lead);
});

it("passa alla scheda storica dopo la scadenza italiana della variazione", () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(new Date("2027-01-05T22:59:59Z"));
    const { container, rerender } = open();
    const source = programme.sources.find(s => s.id === "lavori")!;
    expect(container.querySelector(`a[href="${source.url}"]`)).toBeTruthy();
    vi.setSystemTime(new Date("2027-01-05T23:00:00Z"));
    rerender(<Programmazione />);
    expect(container.querySelector(`a[href="${source.url}"]`)).toBeNull();
    expect(container.querySelector('a[href="/delibere/albo-2026-4227"]')).toBeTruthy();
  } finally {
    vi.useRealTimers();
  }
});
