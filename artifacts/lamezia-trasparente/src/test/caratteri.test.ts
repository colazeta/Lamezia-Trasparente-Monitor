import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const radice = resolve(import.meta.dirname, "../..");
const pagina = readFileSync(resolve(radice, "index.html"), "utf8");
const caratteri = readFileSync(resolve(radice, "src/fonts.css"), "utf8");

describe("caratteri ospitati dal sito", () => {
  it("la pagina non chiede caratteri ad altri servizi", () => {
    expect(pagina).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
    expect(caratteri).not.toMatch(/https?:\/\//);
  });

  it("ogni file dichiarato e quello precaricato esistono", () => {
    const dichiarati = [...caratteri.matchAll(/url\("\.\/([^"]+)"\)/g)].map((m) => `src/${m[1]}`);
    const precaricato = pagina.match(/rel="preload" as="font"[^>]*href="\/([^"]+)"/)?.[1];
    expect(precaricato).toBeTruthy();
    expect(dichiarati).toContain(precaricato);
    for (const file of dichiarati) expect(existsSync(resolve(radice, file)), file).toBe(true);
  });
});
