// @vitest-environment node
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import { JSDOM } from "jsdom";
import { expect, test, vi } from "vitest";

const read = (file: string) => readFileSync("public/semantic/" + file, "utf8");
const profile = JSON.parse(
  readFileSync("../../architecture/data-domain-registry.v1.json", "utf8"),
).conceptualCatalog;
const load = (ok: boolean) => {
  const dom = new JSDOM(read("index.html"), { runScripts: "outside-only" });
  const w = dom.window;
  const classes = profile.concepts
    .filter((c) => c.rdfClass)
    .map((c) => ({ ...c, instances: 1 }));
  const relations = profile.relationships.map((r) => ({
    ...r,
    assertions: r.rdfProperty === "lt:hasAgendaItem" ? 9 : 0,
  }));
  w.fetch = vi.fn(async () => ({
    ok,
    status: ok ? 200 : 404,
    json: async () => ({
      references: { resolved: 9, total: 10, pending: 1 },
      model: { classes, relations },
    }),
  }));
  new Script(read("relazioni.js")).runInContext(dom.getInternalVMContext());
  return w;
};
test("la mappa naviga nei due sensi e distingue dati esportati e sole definizioni", async () => {
  const w = load(true);
  try {
    const doc = w.document;
    const select = doc.querySelector("#entity") as HTMLSelectElement;
    const panel = doc.querySelector(".explorer");
    expect(panel.hidden).toBe(false);
    expect(panel.getAttribute("aria-busy")).toBe("true");
    expect(doc.querySelector("#graph-placeholder").hidden).toBe(false);
    expect(doc.querySelector("#graph-data").hidden).toBe(true);
    await vi.waitFor(() =>
      expect(panel.getAttribute("aria-busy")).toBe("false"),
    );
    expect(doc.querySelector("#graph-placeholder").hidden).toBe(true);
    expect(doc.querySelector("#graph-data").hidden).toBe(false);
    expect(doc.querySelector(".explorer")).toBe(panel);
    expect(w.fetch).toHaveBeenCalledWith("/data/atlante-civico.relazioni.json");
    expect(doc.querySelector("#graph-summary")?.textContent).toContain(
      "9 rimandi risolti su 10",
    );
    const rows = () =>
      doc.querySelectorAll<HTMLButtonElement>("#entity-links button");
    expect(rows()).toHaveLength(1);
    expect(rows()[0].textContent).toMatch(/ordine del giorno/i);
    rows()[0].click();
    expect(select.value).toBe("session_item");
    expect(doc.activeElement).toBe(select);
    rows()[0].click();
    expect(select.value).toBe("session");
    select.value = "contract";
    select.dispatchEvent(new w.Event("change"));
    expect(rows()[0].textContent).toContain("Mostra");
    rows()[0].click();
    expect(doc.querySelector("#include-model").checked).toBe(true);
    for (const option of select.options) {
      select.value = option.value;
      select.dispatchEvent(new w.Event("change"));
      expect(rows().length).toBeGreaterThan(0);
      expect(rows()[0].getAttribute("aria-label")).toContain("Esplora");
    }
  } finally {
    w.close();
  }
});
test("la pagina conserva il catalogo quando il resoconto manca", async () => {
  const w = load(false);
  try {
    await vi.waitFor(() =>
      expect(w.document.querySelector("#graph-summary").textContent).toContain(
        "non disponibile",
      ),
    );
    expect(w.document.querySelector(".explorer").hidden).toBe(false);
    expect(w.document.querySelector("#graph-placeholder").hidden).toBe(true);
    expect(w.document.querySelector("#graph-data").hidden).toBe(true);
    expect(
      w.document.querySelector('a[href$="conceptual-catalog.md"]'),
    ).not.toBeNull();
  } finally {
    w.close();
  }
});
