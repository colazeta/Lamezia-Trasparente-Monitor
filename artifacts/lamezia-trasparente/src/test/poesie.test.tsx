import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import axe from "axe-core";
import { canti, collections } from "@/data/canti";
import { poems, searchPoems, signatures } from "@/data/poesie";
import { poets } from "@/data/poeti";
import { readings } from "@/data/vocabolario";
import { formsIn, textsFor, wordById } from "@/lib/vocabolario";
import { Poesie } from "@/pages/Poesie";
import { Vocabolario } from "@/pages/Vocabolario";

function show(query = "") {
  window.history.replaceState(null, "", "/poesie/" + query);
  return render(<Poesie />);
}

afterEach(cleanup);

describe("Le poesie del Lametino", () => {
  it("uses only dialect poetry from the dictionary and keeps every source traceable", () => {
    expect(poems.map((p) => p.id)).toEqual(
      readings.filter((r) => r.genre === "Poesia").map((r) => r.id),
    );
    expect(new Set(poems.map((p) => p.id)).size).toBe(poems.length);
    for (const poem of poems) {
      expect(poem.id).toMatch(/^[a-z0-9-]+$/);
      expect(new URL(poem.url).protocol).toBe("https:");
      expect(poem.credit.trim()).not.toBe("");
      expect(poem.note.length).toBeGreaterThan(30);
      if (!poem.author) expect(poem.caution).toBeTruthy();
      expect(poem.words.length).toBeGreaterThan(0);
      for (const id of poem.words) {
        const reading = textsFor(id).find((t) => t.id === poem.id)!;
        expect(reading?.genre).toBe("Poesia");
        expect(formsIn(reading, wordById.get(id)!).length).toBeGreaterThan(0);
        expect(poem.comparisons ?? []).not.toContain(id);
      }
    }
    expect(poems.find((p) => p.id === "africano")?.url).toMatch(/#page=74$/);
    expect(signatures).not.toContain("La Nuova Stampa");
    expect(signatures).toEqual(
      expect.arrayContaining(["Antonella Muraca", "Antonietta Muraca"]),
    );
  });
  it("finds a verse, a linked Italian gloss and both titles of the Galli reading", () => {
    const ids = (query: string) => searchPoems(query).map((p) => p.id);
    expect(ids("CIALU STILLI")).toContain("ninna-bambiniallu");
    expect(ids("brocca muraca")).toContain("vendemmia");
    expect(ids("catini")).toContain("partenza-galli");
    expect(ids("ricordo di una partenza")).toContain("partenza-galli");
    expect(searchPoems("tasse", "-").some((p) => p.id === "tasse")).toBe(true);
    expect(searchPoems("d'ippolito").length).toBeGreaterThan(0);
  });
  it("tells who each poet was, with a trade, a life and a source", () => {
    expect(new Set(poets.map((p) => p.name)).size).toBe(poets.length);
    for (const poet of poets) {
      expect(poet.trade.trim(), poet.name).not.toBe("");
      expect(poet.life.length, poet.name).toBeGreaterThan(0);
      expect(poet.sources.length, poet.name).toBeGreaterThan(0);
      for (const source of poet.sources)
        expect(new URL(source.url).protocol).toBe("https:");
      expect(signatures.includes(poet.name) || !!poet.reading, poet.name).toBe(true);
      show("?firma=" + encodeURIComponent(poet.name));
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(poet.name);
      expect(screen.getByText(poet.trade)).toBeVisible();
      cleanup();
    }
  });
  it("prints the songs of 1893 in full, each line beside its translation", () => {
    expect(new Set([...canti, ...poems].map((c) => c.id)).size).toBe(
      canti.length + poems.length,
    );
    for (const canto of canti) {
      expect(new URL(collections[canto.group].url).protocol).toBe("https:");
      show("?testo=" + canto.id);
      const lines = Array.from(document.querySelectorAll(".pz-verses li"), (li) =>
        Array.from(li.children, (span) => span.textContent),
      );
      expect(lines).toEqual(canto.verses);
      expect(screen.getByRole("article")).toHaveTextContent("1893");
      cleanup();
    }
  });
  it("shows only an excerpt of the texts still under copyright", () => {
    for (const poem of poems.filter((p) => p.excerpt)) {
      show("?testo=" + poem.id);
      expect(
        screen.getByRole("link", { name: "Leggi tutta la poesia nella fonte" }),
      ).toHaveAttribute("href", poem.url);
      cleanup();
    }
  });
  it("links the stars in the lullaby to the actual spelling in the verse", () => {
    const reading = textsFor("stilli").find((t) => t.id === "ninna-bambiniallu")!;
    expect(formsIn(reading, wordById.get("stilli")!).map((f) => f.spelling))
      .toContain("stilli");
  });
  it("distinguishes the toys of Agatone from fish and records the lullaby spellings", () => {
    const games = poems.find((p) => p.id === "juachi")!;
    expect(games.words).toContain("strumbulu");
    expect(games.words).not.toContain("strumbi");
    const lullaby = readings.find((r) => r.id === "ninna-bambiniallu")!;
    for (const [id, spelling] of [
      ["vinella", "vinelli"],
      ["fhurnesta", "furnesta"],
      ["mbambiniallu", "Bambiniallu"],
    ] as const) {
      expect(formsIn(lullaby, wordById.get(id)!).map((f) => f.spelling)).toContain(spelling);
    }
  });
  it("distinguishes a lexical comparison from an attestation", () => {
    window.history.replaceState(null, "", "/vocabolario/?voce=ammucciari");
    render(<Vocabolario />);
    expect(screen.getByRole("link", { name: /Per confronto.*I juachi/ }))
      .toHaveAttribute("href", "/poesie/?testo=juachi");
  });
  it("opens a deep link and returns from the dictionary to the same poem", () => {
    show("?testo=vendemmia");
    const page = within(screen.getByRole("article"));
    expect(page.getByRole("heading", { level: 1 })).toHaveTextContent("vindigna");
    expect(page.getByRole("link", { name: /vozza/ })).toHaveAttribute(
      "href",
      "/vocabolario/?voce=vozza",
    );
    cleanup();
    window.history.replaceState(null, "", "/vocabolario/?testo=vendemmia");
    render(<Vocabolario />);
    expect(
      screen.getByRole("link", { name: "Le poesie del Lametino" }),
    ).toHaveAttribute("href", "/poesie/?testo=vendemmia");
  });
  it("goes from a poet to the poems and from a poem to the next one", () => {
    show();
    fireEvent.click(screen.getByRole("link", { name: /^Antonio Agatone/ }));
    expect(new URLSearchParams(location.search).get("firma")).toBe("Antonio Agatone");
    const own = searchPoems("", "Antonio Agatone");
    const list = within(screen.getByRole("region", { name: "Poesie" }));
    expect(list.getAllByRole("link")).toHaveLength(own.length);
    fireEvent.click(list.getAllByRole("link")[0]);
    expect(new URLSearchParams(location.search).get("testo")).toBe(own[0].id);
    fireEvent.click(screen.getByRole("link", { name: /^Ancora Antonio Agatone/ }));
    expect(new URLSearchParams(location.search).get("testo")).toBe(own[1].id);
  });
  it("searches songs, poems, poets and trades, and starts again from an empty list", () => {
    show();
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "muratore" } });
    expect(
      within(screen.getByRole("region", { name: "I poeti" })).getByRole("link", {
        name: /^Salvatore Borelli/,
      }),
    ).toBeVisible();
    fireEvent.change(search, { target: { value: "calamita" } });
    expect(screen.getByRole("region", { name: "Canti raccolti nel 1893" })).toBeVisible();
    fireEvent.change(search, { target: { value: "zzzzzzzz" } });
    expect(screen.getByRole("status")).toHaveTextContent("Nessun risultato");
    fireEvent.click(screen.getByRole("link", { name: "Mostra tutto" }));
    expect(location.search).toBe("");
    expect(screen.getByRole("region", { name: "I poeti" })).toBeVisible();
  });
  it("does not substitute a different work for a broken link", () => {
    show("?testo=inesistente");
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByRole("searchbox")).toBeVisible();
  });
  it.each(["", "?testo=vendemmia", "?testo=canto-calamita", "?firma=Franco+Costabile"])(
    "has no automated accessibility violations at %s",
    async (query) => {
      const { container } = show(query);
      const result = await axe.run(container, {
        rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
      });
      expect(result.violations.map((v) => v.id)).toEqual([]);
    },
    15000,
  );
});
