// @vitest-environment node
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import { JSDOM } from "jsdom";
import { expect, test, vi } from "vitest";

const read = (file: string) => readFileSync("public/semantic/" + file, "utf8");
const profile = JSON.parse(
  readFileSync("../../architecture/data-domain-registry.v1.json", "utf8"),
).conceptualCatalog;
const side = (title: string, href?: string) => ({ title, ...(href && { href }) });
const agenda = [
  {
    from: side("Seduta del 9 ottobre", "/convocazioni/nove-ottobre"),
    to: side("Regolamento sui controlli"),
  },
  {
    from: side("Seduta del 21 settembre", "/convocazioni/ventuno-settembre"),
    to: side("Programmazione", "https://example.org/programmazione"),
  },
];
const counts: Record<string, number> = {
  "lt:hasAgendaItem": 9,
  "lt:holdsSession": 4,
  "lt:sessionMentionsPlace": 2,
  "lt:usesLexicalEntry": 7,
  // Joins nodes that only serve the graph: never offered to the reader.
  "lt:assignedConcept": 5,
};
const load = (ok: boolean, search = "") => {
  const dom = new JSDOM(read("index.html"), {
    runScripts: "outside-only",
    url: "https://example.org/semantic/" + search,
  });
  const w = dom.window;
  const classes = profile.concepts
    .filter((c) => c.rdfClass)
    .map((c) => ({ id: c.id, label: c.label, instances: 3 }));
  const relations = profile.relationships.map((r) => ({
    ...r,
    assertions: counts[r.rdfProperty] ?? 0,
    examples: r.rdfProperty === "lt:hasAgendaItem" ? agenda : [],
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
const ready = (w) =>
  vi.waitFor(() =>
    expect(w.document.querySelector(".explorer").getAttribute("aria-busy")).toBe("false"),
  );

test("la mappa mostra solo ciò che è legato e naviga nei due sensi", async () => {
  const w = load(true);
  try {
    const doc = w.document;
    await ready(w);
    expect(w.fetch).toHaveBeenCalledWith("/data/atlante-civico.relazioni.json");
    const select = doc.querySelector("#entity") as HTMLSelectElement;
    expect(select.value).toBe("session");
    expect([...select.options].map((o) => o.value).sort()).toEqual(
      ["cultural_text", "lexical_entry", "organisation", "place", "session", "session_item"],
    );
    expect(doc.querySelectorAll("#ring .node")).toHaveLength(6);
    expect(doc.querySelectorAll("#ring path")).toHaveLength(4);
    expect(doc.querySelectorAll("#ring path.on")).toHaveLength(3);
    expect(doc.querySelector("#graph-summary")?.textContent).toBe("22 legami fra 18 schede.");
    expect(doc.querySelector("#pending")?.textContent).toMatch(/^1 rimando su 10/);

    const rows = () => doc.querySelectorAll<HTMLButtonElement>("#entity-links button");
    expect([...rows()].map((b) => b.querySelector("span")?.textContent)).toEqual([
      "Punti all’ordine del giorno",
      "Organi",
      "Luoghi",
    ]);
    rows()[1].click();
    expect(select.value).toBe("organisation");
    expect(doc.activeElement).toBe(select);
    expect(w.location.search).toBe("?da=organisation");
    // The sentence keeps its subject also when read from the other end.
    rows()[0].click();
    expect(rows()[1].getAttribute("aria-label")).toBe(
      "Organizzazione o organo: tiene sedute. 4 legami. Vai a Organi",
    );
    for (const option of [...select.options]) {
      select.value = option.value;
      select.dispatchEvent(new w.Event("change"));
      expect(rows().length).toBeGreaterThan(0);
      expect(doc.querySelector("#here")?.textContent).toBe(option.text);
    }
  } finally {
    w.close();
  }
});

test("ogni legame porta esempi veri, con la pagina da aprire quando c’è", async () => {
  const w = load(true, "?da=session_item");
  try {
    const doc = w.document;
    await ready(w);
    expect((doc.querySelector("#entity") as HTMLSelectElement).value).toBe("session_item");
    const row = doc.querySelector("#entity-links li")!;
    const [first, second] = row.querySelectorAll(".case");
    expect(first.querySelector("a")?.getAttribute("href")).toBe("/convocazioni/nove-ottobre");
    expect(first.querySelector("span")?.textContent).toBe("→ Regolamento sui controlli");
    expect(row.querySelector("details")?.contains(second)).toBe(true);
    const outside = second.querySelectorAll("a")[1];
    expect(outside.target).toBe("_blank");
    expect(outside.rel).toContain("noopener");
  } finally {
    w.close();
  }
});

test("un indirizzo sconosciuto apre le sedute", async () => {
  const w = load(true, "?da=non-esiste");
  try {
    await ready(w);
    expect(w.document.querySelector("#here")?.textContent).toBe("Sedute");
  } finally {
    w.close();
  }
});

test("senza il resoconto restano le regole e i file", async () => {
  const w = load(false);
  try {
    await ready(w);
    const doc = w.document;
    expect(doc.querySelector(".explorer").hidden).toBe(true);
    expect(doc.querySelector("#graph-summary").textContent).toMatch(/non si apre/);
    expect(doc.querySelector("#pending").hidden).toBe(true);
    expect(doc.querySelector('a[href="/data/atlante-civico.jsonld"]')).not.toBeNull();
    expect(doc.querySelector('a[href$="conceptual-catalog.md"]')).not.toBeNull();
  } finally {
    w.close();
  }
});
