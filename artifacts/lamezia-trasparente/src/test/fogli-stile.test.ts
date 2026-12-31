import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const src = path.resolve(import.meta.dirname, "..");
const sheets = readdirSync(src, { recursive: true, encoding: "utf8" })
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => file.endsWith(".css"));

/** Le classi che un foglio definisce da sole, senza un contenitore davanti. */
function ownClasses(file: string) {
  const css = readFileSync(path.join(src, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const names = new Set<string>();
  for (const [, selectors] of css.matchAll(/([^{}]+)\{/g))
    for (const selector of selectors.split(",")) {
      const name = /^\.([a-zA-Z][\w-]*)$/.exec(selector.trim())?.[1];
      if (name) names.add(name);
    }
  return names;
}

// Pagine diverse, fogli che restano caricati quando si passa dall’una all’altra:
// un nome in comune cambia la pagina che arriva dopo.
const PAGES = [
  ["pages/homeToday.css", "pages/opendata.css"],
  ["pages/poesie.css", "pages/presidi.css"],
  ["components/launch/sessionRegister.css", "pages/sapori.css"],
] as const;

describe("fogli di stile delle pagine", () => {
  it.each(PAGES)("%s e %s non usano gli stessi nomi", (first, second) => {
    expect(sheets).toContain(first);
    expect(sheets).toContain(second);
    const other = ownClasses(second);
    expect([...ownClasses(first)].filter((name) => other.has(name))).toEqual([]);
  });
});

// Un elenco usa la riga comune di acts.css e la ridisegna. Con la stessa forza
// decide l’ordine di caricamento, che cambia da una pagina all’altra.
const weight = (selector: string) => {
  const plain = selector.replace(/::?[a-z-]+(\([^)]*\))?/g, "");
  return [
    (selector.match(/\.[a-zA-Z][\w-]*/g) ?? []).length,
    (plain.match(/(^|[\s>+~])[a-z][\w-]*/g) ?? []).length,
  ];
};

describe("righe degli atti", () => {
  it.each([
    ["pages/delibereRegistro.css", "decision-entry"],
    ["pages/alboRegistro.css", "register-entry"],
  ])("%s prevale sempre su acts.css", (file, row) => {
    const css = readFileSync(path.join(src, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...css.matchAll(/([^{}]+)\{/g)]
      .flatMap(([, group]) => group.split(/,(?![^(]*\))/))
      .map((selector) => selector.trim())
      .filter((selector) => selector.includes("." + row));
    expect(selectors.length).toBeGreaterThan(5);
    for (const selector of selectors)
      expect(weight(selector)[0], selector).toBeGreaterThan(1);
  });
});
