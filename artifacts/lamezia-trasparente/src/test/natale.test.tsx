import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { canti, giorni, piatti, poeti, versi } from "@/data/natale";
import calendario from "@/data/calendario.json";
import vivere from "@/data/vivere.json";
import { poems } from "@/data/poesie";
import { wordById } from "@/lib/vocabolario";
import { Natale } from "@/pages/Natale";

afterEach(cleanup);

const cards = [...giorni, ...piatti, ...canti];

it("ogni scheda ha un identificativo unico e almeno una fonte https", () => {
  expect(new Set(cards.map((card) => card.id)).size).toBe(cards.length);
  for (const card of cards) {
    expect(card.sources.length).toBeGreaterThan(0);
    for (const source of card.sources)
      expect(new URL(source.url).protocol).toBe("https:");
  }
});

it("i rimandi interni portano a voci, poesie, storie ed eventi esistenti", () => {
  const links = [...cards.flatMap((card) => card.links ?? []), ...versi.words];
  expect(links.length).toBeGreaterThan(0);
  for (const { href } of links) {
    const url = new URL(href, "https://example.org");
    const id = [...url.searchParams.values()].at(-1)!;
    if (url.pathname === "/vocabolario/")
      expect(wordById.has(id), href).toBe(true);
    else if (url.pathname === "/poesie/")
      expect(poems.some((poem) => poem.id === id), href).toBe(true);
    else if (url.pathname === "/calendario-civico/")
      expect(calendario.episodes.some((e) => e.id === id), href).toBe(true);
    else if (url.pathname === "/vivere-lamezia/")
      expect(vivere.events.some((event) => event.id === id), href).toBe(true);
    else throw new Error("Rimando non previsto: " + href);
  }
});

it("dichiara che la poesia è nuova e rimanda ai poeti del sito", async () => {
  render(<Natale />);
  expect(versi.stanzas.every((lines) => lines.length === 4)).toBe(true);
  expect(screen.getByRole("heading", { name: versi.title })).toBeTruthy();
  expect(screen.getByText(versi.notice).textContent).toContain("scritti con IA");
  for (const id of poeti) {
    const poem = poems.find((p) => p.id === id)!;
    const link = await screen.findByRole("link", {
      name: new RegExp("Apri la scheda.*" + poem.title),
    });
    expect(link.getAttribute("href")).toBe("/poesie/?testo=" + id);
    expect(poem.excerpt).toBeTruthy();
  }
});

it("mostra giorni, piatti e canti con un’illustrazione per scheda", () => {
  render(<Natale />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(
    "Natale lametino",
  );
  // Una per scheda più la veduta iniziale e i portoni della poesia.
  // I livelli animati sono decorativi.
  expect(screen.getAllByRole("img")).toHaveLength(cards.length + 2);
  for (const image of screen.getAllByRole("img")) {
    expect(image.getAttribute("src")).toBeTruthy();
    expect(image.getAttribute("alt")).toBeTruthy();
  }
  expect(screen.getByText(/realizzate con IA/)).toBeTruthy();
});

it("permette di fermare e riavviare l’animazione", () => {
  render(<Natale />);
  const button = screen.getByRole("button");
  expect(button.textContent).toBe("Ferma l’animazione");
  fireEvent.click(button);
  expect(button.textContent).toBe("Avvia l’animazione");
  expect(document.querySelector('.na-scene[data-paused="true"]')).toBeTruthy();
});
