import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const src = path.resolve(import.meta.dirname, "..");
const read = (file: string) =>
  readFileSync(path.join(src, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const rules = (css: string) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body,
  }));
const hasColour = (body: string) => /(?:^|[;\s])color\s*:/.test(body);

// Pannelli che cambiano fondo e testo insieme: un titolo senza colore proprio
// prenderebbe quello della pagina e sparirebbe in uno dei due temi.
const PANELS = [
  ["lx-banner", "pages/illustratedIndex.css"],
  ["sa-main", "components/opendata/statistical-atlas.css"],
  ["cr-edizione", "pages/cronaca.css"],
  ["cr-rhythm", "pages/cronaca.css"],
  ["vl-head", "pages/vivere.css"],
  ["spesa-hero", "pages/spesa.css"],
  ["dc-hero", "pages/decisioni.css"],
  ["cg-hero", "pages/chiGoverna.css"],
] as const;

describe("Titoli nei pannelli con fondo proprio", () => {
  const shared = rules(read("index.css")).filter(
    ({ selector, body }) => /:is\(h1/.test(selector) && /color:\s*inherit/.test(body),
  );

  it.each(PANELS)("il titolo di .%s segue il colore del pannello", (panel, file) => {
    const css = rules(read(file));
    const name = new RegExp(`\\.${panel}(?![\\w-])`);
    expect(
      css.some(({ selector, body }) => name.test(selector) && hasColour(body)),
      `${file} non assegna più un colore a .${panel}`,
    ).toBe(true);
    const own = css.some(
      ({ selector, body }) =>
        name.test(selector) && /\bh[1-3]\b/.test(selector) && hasColour(body),
    );
    expect(own || shared.some(({ selector }) => name.test(selector))).toBe(true);
  });

  it("allinea il comando Segnala agli altri strumenti della testata", () => {
    const nav = rules(read("components/layout/civicNavigation.css"));
    const tools = nav.filter(({ selector }) => /\.civic-nav-tools > :is\(button, a\)/.test(selector));
    expect(tools.some(({ body }) => /align-items:\s*center/.test(body))).toBe(true);
    expect(tools.some(({ body }) => /height:\s*2\.75rem/.test(body))).toBe(true);
  });

  it("trova i fogli di stile indicati", () => {
    const files = new Set(
      readdirSync(src, { recursive: true, encoding: "utf8" }).map((f) => f.replaceAll("\\", "/")),
    );
    for (const [, file] of PANELS) expect(files.has(file)).toBe(true);
  });
});
