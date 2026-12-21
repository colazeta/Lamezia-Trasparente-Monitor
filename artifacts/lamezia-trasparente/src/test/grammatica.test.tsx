import manual from "@/data/manuale.json";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Grammatica } from "@/pages/Grammatica";
import { lessons } from "@/data/grammatica.json";

afterEach(() => {
  cleanup();
  localStorage.removeItem("lt:grammatica:v1");
  window.history.replaceState(null, "", "/");
});

it("corregge gli esercizi e conserva una sola volta ogni lezione risolta", () => {
  localStorage.removeItem("lt:grammatica:v1");
  lessons.forEach((lesson, i) => {
    window.history.replaceState(null, "", "/grammatica/?lezione=" + lesson.id);
    const view = render(<Grammatica />);
    const progress = screen.getByRole("progressbar") as HTMLProgressElement;
    expect(progress.value).toBe(i);
    fireEvent.click(screen.getByText(lesson.options[lesson.answer ? 0 : 1], { selector: "button" }));
    expect(progress.value).toBe(i);
    const correct = screen.getByText(lesson.options[lesson.answer], { selector: "button" });
    fireEvent.click(correct);
    fireEvent.click(correct);
    expect(screen.getByRole("status").textContent).toContain(lesson.feedback);
    expect(progress.value).toBe(i + 1);
    view.unmount();
  });
});

it("apre il manuale completo senza richiedere esercizi e cerca anche senza accenti", () => {
  window.history.replaceState(null, "", "/grammatica/");
  render(<Grammatica />);
  expect(screen.getAllByRole("article")).toHaveLength(manual.chapters.length);
  expect(screen.queryByRole("progressbar")).toBeNull();
  expect(document.getElementById("par-4-3")?.textContent).toContain("si martiallu");
  const links = document.querySelectorAll<HTMLAnchorElement>('.gm-layout a[href^="#"]');
  expect(links.length).toBeGreaterThan(50);
  links.forEach(a => expect(document.getElementById(a.hash.slice(1))).toBeTruthy());
  const field = screen.getByRole("searchbox");
  fireEvent.change(field, { target: { value: "pinsatu" } });
  expect(screen.getByText("hàju pinsàtu")).toBeTruthy();
  fireEvent.click(screen.getByText("Mostra tutto"));
  expect(screen.getAllByRole("table").length).toBeGreaterThanOrEqual(23);
});

it("mantiene i rimandi tra manuale, corso e fonti", () => {
  const keys = manual.chapters.map(c => c.id);
  expect(new Set(keys).size).toBe(keys.length);
  for (const chapter of manual.chapters) {
    expect(lessons.some(l => l.id === chapter.id)).toBe(true);
    for (const section of chapter.sections) {
      expect(section.examples.length).toBeGreaterThan(0);
      for (const e of section.examples) {
        expect(manual.sources[e.ref as keyof typeof manual.sources].url).toMatch(/^https:/);
        expect([e.form, e.note, e.it, section.text].every(v => v.trim())).toBe(true);
      }
    }
  }
});

it("collega ogni analisi agli esempi, al ripasso e alla soluzione", () => {
  render(<Grammatica />);
  const forms = manual.chapters.flatMap(c => c.sections.flatMap(s => s.examples.map(e => e.form)));
  for (const chapter of manual.chapters) {
    const unit = chapter.workshop;
    const block = document.getElementById("analisi-" + chapter.id);
    expect(block?.querySelector("h3")?.textContent).toBe(unit.title);
    for (const form of unit.forms) expect(forms).toContain(form);
    expect(block?.querySelector("details p")?.textContent).toBe(unit.answer);
    expect(block?.querySelectorAll('a[href^="#par-"]')).toHaveLength(2);
  }
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "quale azione viene prima" } });
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(document.getElementById("analisi-passato")).toBeTruthy();
});
