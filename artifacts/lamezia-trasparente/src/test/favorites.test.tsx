import axe from "axe-core";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stories } from "@/data/leggende";
import { poems } from "@/data/poesie";
import { entries, readings } from "@/data/vocabolario";
import {
  favoriteItem,
  favoriteKeyOf,
  firstSuggestions,
} from "@/lib/favoriteItems";
import {
  addFavorites,
  FAVORITES_KEY,
  readShared,
  removeFavorite,
  sharedPath,
  type FavoriteKey,
} from "@/lib/favorites";
import { Preferiti } from "@/pages/Preferiti";
import { Vocabolario } from "@/pages/Vocabolario";

vi.mock("sonner", () => ({ toast: vi.fn() }));

const saying = readings.find((text) => text.saying)!;
const word = entries[0];
const keys: FavoriteKey[] = [
  `v.${word.id}`,
  favoriteKeyOf(saying),
  `p.${poems[0].id}`,
  `l.${stories[0].id}`,
];
const stored = () => JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]");
const visit = (path: string) => {
  window.history.replaceState(null, "", path);
  return render(<Preferiti />);
};

afterEach(() => {
  cleanup();
  for (const key of stored()) removeFavorite(key);
  localStorage.clear();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("what can be saved", () => {
  it("resolves every record to its own page and never repeats a poem", () => {
    const all = [
      ...[...entries, ...readings].map(favoriteKeyOf),
      ...poems.map(({ id }) => `p.${id}` as const),
      ...stories.map(({ id }) => `l.${id}` as const),
    ];
    for (const key of all) {
      const item = favoriteItem(key);
      expect(item?.title.trim(), key).toBeTruthy();
      expect(item?.detail.trim(), key).toBeTruthy();
      expect(item?.href).toContain(key.slice(2));
    }
    const poem = readings.find(({ id }) => poems.some((p) => p.id === id))!;
    expect(favoriteKeyOf(poem)).toBe(`p.${poem.id}`);
    expect(favoriteItem("v.voce-che-non-esiste")).toBeNull();
  });

  it("keeps only codes, newest first and once", () => {
    addFavorites([keys[0]]);
    addFavorites([keys[1]]);
    addFavorites([keys[0]]);
    expect(stored()).toEqual([keys[0], keys[1]]);
    removeFavorite(keys[0]);
    expect(stored()).toEqual([keys[1]]);
  });

  it("travels in a link and refuses what is not a code", () => {
    const search = sharedPath(keys).split("?")[1];
    expect(readShared(search)).toEqual(keys);
    expect(readShared("elenco=v.a_x.b_<script>_v._l.c")).toEqual(["v.a", "l.c"]);
  });

  it("survives a list damaged by something else", () => {
    localStorage.setItem(FAVORITES_KEY, "{non è un elenco");
    addFavorites([keys[2]]);
    expect(stored()).toEqual([keys[2]]);
  });
});

describe("the heart in the dictionary", () => {
  it("saves a saying and takes it off", () => {
    window.history.replaceState(
      null,
      "",
      `/vocabolario?vista=proverbi&testo=${saying.id}`,
    );
    render(<Vocabolario />);
    const panel = screen.getByRole("article", { name: saying.excerpt! });
    const row = within(panel.previousElementSibling as HTMLElement);
    fireEvent.click(row.getByRole("button", { name: /^Salva nei preferiti:/ }));
    expect(stored()).toEqual([favoriteKeyOf(saying)]);
    fireEvent.click(
      row.getByRole("button", { name: /^Salvato\. Togli dai preferiti:/ }),
    );
    expect(stored()).toEqual([]);
  });
});

describe("the page of the favourites", () => {
  it("lets a new visitor try the heart at once", () => {
    visit("/preferiti");
    const hearts = screen.getAllByRole("button", { name: /^Salva nei preferiti/ });
    expect(hearts).toHaveLength(firstSuggestions.length);
    fireEvent.click(hearts[0]);
    expect(stored()).toEqual([firstSuggestions[0]]);
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute(
      "content",
      expect.stringContaining("noindex"),
    );
  });

  it("groups the records and lets a slip be undone", async () => {
    addFavorites(keys);
    const { container } = visit("/preferiti");
    expect(
      screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent),
    ).toEqual([
      "Proverbi e modi di dire 1",
      "Parole 1",
      "Poesie e testi 1",
      "Leggende 1",
    ]);
    const words = within(screen.getByRole("region", { name: /^Parole/ }));
    fireEvent.click(words.getByRole("button", { name: /^Salvato/ }));
    expect(stored()).not.toContain(keys[0]);
    fireEvent.click(words.getByRole("button", { name: /^Salva nei/ }));
    expect(stored()).toContain(keys[0]);
    expect(
      (
        await axe.run(container, {
          rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
        })
      ).violations,
    ).toEqual([]);
  });

  it("copies the list as a link where the device cannot share", async () => {
    addFavorites(keys);
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    visit("/preferiti");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Condividi l’elenco" }));
    });
    expect(writeText).toHaveBeenCalledWith(
      window.location.origin + sharedPath(keys),
    );
    expect(screen.getByRole("button", { name: "Link copiato" })).toBeVisible();
    Reflect.deleteProperty(navigator, "clipboard");
  });

  it("opens a shared list without touching the own one until asked", () => {
    addFavorites([keys[0]]);
    visit(sharedPath(keys));
    expect(
      screen.getByRole("heading", { level: 1, name: "Elenco condiviso" }),
    ).toBeVisible();
    expect(stored()).toEqual([keys[0]]);
    fireEvent.click(screen.getByRole("button", { name: "Salva tutti" }));
    expect([...stored()].sort()).toEqual([...keys].sort());
    expect(window.location.search).toBe("");
    expect(
      screen.getByRole("heading", { level: 1, name: "Preferiti" }),
    ).toBeVisible();
  });
});
