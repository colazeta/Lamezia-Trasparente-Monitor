import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import axe from "axe-core";
import { poems, searchPoems, signatures } from "@/data/poesie";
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
    const ids = (query: string) => searchPoems(query, "", "").map((p) => p.id);
    expect(ids("CIALU STILLI")).toContain("ninna-bambiniallu");
    expect(ids("brocca muraca")).toContain("vendemmia");
    expect(ids("catini")).toContain("partenza-galli");
    expect(ids("ricordo di una partenza")).toContain("partenza-galli");
    expect(
      searchPoems("tasse", "-", "nicastro").some((p) => p.id === "tasse"),
    ).toBe(true);
    expect(searchPoems("d'ippolito", "", "sambiase").length).toBeGreaterThan(0);
  });
  it("connects a documented area to the Atlas and keeps generic records unlocated", () => {
    show("?area=sambiase&testo=ninna-bambiniallu");
    expect(screen.getByRole("link", { name: "Sambiase nell’Atlante" }))
      .toHaveAttribute("href", "/atlante-territoriale/?luogo=quartiere%3Asambiase");
    cleanup();
    show("?testo=vendemmia");
    expect(screen.queryByRole("link", { name: /nell’Atlante/ })).toBeNull();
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
    expect(page.getByRole("heading", { level: 2 })).toHaveTextContent(
      "vindigna",
    );
    expect(page.getByRole("link", { name: /vozza/ })).toHaveAttribute(
      "href",
      "/vocabolario/?voce=vozza",
    );
    const url = page
      .getByRole("link", { name: /Tutte le voci/ })
      .getAttribute("href");
    cleanup();
    window.history.replaceState(null, "", url);
    render(<Vocabolario />);
    expect(
      screen.getByRole("link", { name: "Le poesie del Lametino" }),
    ).toHaveAttribute("href", "/poesie/?testo=vendemmia");
  });
  it("keeps the selected filters while moving between poems and resets an empty list", () => {
    show();
    fireEvent.change(screen.getByLabelText("Firma"), {
      target: { value: "Antonio Agatone" },
    });
    fireEvent.change(screen.getByLabelText("Area documentata"), {
      target: { value: "sambiase" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Poesia successiva" }));
    const params = new URLSearchParams(location.search);
    expect(params.get("firma")).toBe("Antonio Agatone");
    expect(params.get("area")).toBe("sambiase");
    expect(params.get("testo")).toBe("juachi");
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "zzzzzzzz" },
    });
    expect(screen.queryByRole("article")).toBeNull();
    fireEvent.click(screen.getByText("Mostra tutte le poesie"));
    expect(location.search).toBe("");
    expect(screen.getByRole("article")).toBeVisible();
  });
  it("does not substitute a different work for a broken link", () => {
    show("?testo=inesistente");
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByText(/Poesia non trovata/)).toBeVisible();
  });
  it("has no automated accessibility violations in the reader", async () => {
    const { container } = show();
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  }, 15000);
});
