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
