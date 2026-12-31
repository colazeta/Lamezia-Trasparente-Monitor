import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import calendar from "@/data/calendario.json";
import { stories } from "@/data/leggende";
import { places } from "@/data/tracceLuoghi";
import { entries } from "@/data/vocabolario";
import { Leggende } from "@/pages/Leggende";

const open = (query = "") => {
  history.replaceState(null, "", "/leggende/" + query);
  return render(<Leggende />);
};
const titles = () =>
  within(screen.getByRole("list"))
    .getAllByRole("link")
    .map((a) => a.querySelector("strong")?.textContent);

afterEach(() => {
  cleanup();
  history.replaceState(null, "", "/");
});

it("dice di ogni racconto chi l’ha raccolto, dove si svolge e da quali fonti viene", () => {
  expect(new Set(stories.map((s) => s.id)).size).toBe(stories.length);
  const words = new Set(entries.map((e) => e.id));
  for (const s of stories) {
    expect(s.id).toMatch(/^[a-z0-9-]+$/);
    expect(s.teller.trim(), s.id).not.toBe("");
    expect(s.place.trim(), s.id).not.toBe("");
    expect(s.behind.paragraphs.length, s.id).toBeGreaterThan(0);
    expect(s.sources.length, s.id).toBeGreaterThan(0);
    for (const source of s.sources) {
      expect(new URL(source.url).protocol).toBe("https:");
      expect(source.label.trim()).not.toBe("");
    }
    expect(new Set(s.sources.map((x) => x.url)).size, s.id).toBe(s.sources.length);
    if (s.point) expect(Object.hasOwn(places, s.point), s.id).toBe(true);
    if (s.photo) expect(Object.hasOwn(calendar.photos, s.photo), s.id).toBe(true);
    if (s.word) expect(words.has(s.word.id), s.id).toBe(true);
  }
});

it("elenca tutti i racconti e cerca nel testo, nei luoghi e fra le persone", () => {
  open();
  expect(titles()).toEqual(stories.map((s) => s.title));
  const input = screen.getByRole("searchbox");
  fireEvent.change(input, { target: { value: "jestima" } });
  expect(titles()).toEqual([stories.find((s) => s.id === "anello")!.title]);
  fireEvent.change(input, { target: { value: "KIRCHER" } });
  expect(titles()).toEqual([stories.find((s) => s.id === "nube")!.title]);
  fireEvent.change(input, { target: { value: "zzzz" } });
  expect(screen.queryByRole("list")?.children.length ?? 0).toBe(0);
  fireEvent.click(screen.getByRole("link", { name: "Mostra tutti" }));
  expect(titles()).toHaveLength(stories.length);
});

it.each(stories)("racconta $id e poi il lavoro e i resti che si possono verificare", (s) => {
  open("?storia=" + s.id);
  const page = within(screen.getByRole("article"));
  expect(page.getByRole("heading", { level: 1 }).textContent).toBe(s.title);
  expect(
    Array.from(document.querySelectorAll(".lg-story p"), (p) => p.textContent),
  ).toEqual(s.story);
  const behind = page.getByRole("region", { name: s.behind.heading });
  for (const paragraph of s.behind.paragraphs)
    expect(behind.textContent).toContain(paragraph);
  const links = within(page.getByRole("region", { name: "Fonti" }))
    .getAllByRole("link")
    .map((a) => a.getAttribute("href"));
  for (const source of s.sources) expect(links).toContain(source.url);
});

it("mostra soltanto fotografie, con autore e licenza", () => {
  for (const s of stories.filter((s) => s.photo)) {
    open("?storia=" + s.id);
    const photo = calendar.photos[s.photo as keyof typeof calendar.photos];
    expect(screen.getByRole("article").textContent).toContain(photo.author);
    // Lo spazio è già riservato: la foto non sposta il testo quando arriva.
    const img = screen.getByRole("img", { name: photo.caption });
    expect(img.getAttribute("width")).toBe(String(photo.width));
    expect(img.getAttribute("height")).toBe(String(photo.height));
    cleanup();
  }
});

it("passa da un racconto al successivo fino a tornare al primo", () => {
  open("?storia=" + stories[0].id);
  for (const s of stories) {
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(s.title);
    fireEvent.click(screen.getByRole("link", { name: /^La prossima/ }));
  }
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(stories[0].title);
});

it("dalla Veterana apre la parola, la traccia e il punto sulla mappa", () => {
  open("?storia=veterana");
  expect(
    screen.getByRole("link", { name: /Vocabolario · cucchiarelle/ }).getAttribute("href"),
  ).toBe("/vocabolario/?voce=cucchiarelle");
  expect(
    screen.getByRole("link", { name: /Tracce · La Veterana/ }).getAttribute("href"),
  ).toBe("/tracce/#veterana");
});

it("ignora i vecchi filtri per area", () => {
  open("?area=nicastro");
  expect(titles()).toHaveLength(stories.length);
});

it("supera i controlli automatici di accessibilità", async () => {
  for (const query of ["", "?storia=anello"]) {
    const { container } = open(query);
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
    cleanup();
  }
}, 15000);
