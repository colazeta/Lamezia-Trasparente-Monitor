import { describe, it, expect } from "vitest";
import { readView, linkTo, compute, downloadRows } from "./changeModel";
import { overview, highlights, displayed, readFilter } from "./sheetView";

const view = readView(new URLSearchParams("tema=casa"));
const rows = Object.values(compute(view.layer, view));

describe("Fogli catastali nella vista Casa", () => {
  it("uses sheets for the default and generic view, preserving published detail links", () => {
    expect(view.layer).toBe("fogli");
    expect(
      readView(new URLSearchParams("scala=variazioni&livello=sezioni")),
    ).toEqual(view);
    expect(
      readView(new URLSearchParams("scala=fogli&foglio=C-9_Z&mappa=rent")),
    ).toMatchObject({ layer: "fogli", id: "C-9_Z", metric: "rent" });
    const old = { ...view, layer: "sezioni" as const, id: "0791600000016" };
    expect(readView(new URLSearchParams(linkTo(old)))).toEqual(old);
    expect(readView(new URLSearchParams("livello=vie&area=__proto__"))).toEqual(
      view,
    );
    expect(readFilter(new URLSearchParams("esito=__proto__"))).toBe("all");
    expect(readFilter(new URLSearchParams("esito=down"))).toBe("down");
  });
  it("distinguishes zero from missing results in medians, highlights and exports", () => {
    const result = overview(rows);
    expect(result.counts).toEqual({
      all: 237,
      up: 117,
      down: 8,
      na: 112,
      flat: 0,
      changed: 1,
    });
    expect(result.mid).toBeCloseTo(5.14, 2);
    const five = Object.values(
      compute("fogli", { ...view, start: view.end - 10 }),
    );
    expect(overview(five).counts).toMatchObject({
      flat: 37,
      changed: 104,
      na: 122,
    });
    expect(overview(displayed(five, "na", "asc")).mid).toBeNull();
    expect(overview(displayed(five, "flat", "asc")).mid).toBe(0);
    expect(highlights(rows, "na")).toEqual([]);
    expect(highlights(rows, "all").every((r) => r.included! >= 10)).toBe(true);
    const down = displayed(rows, "down", "asc");
    expect(downloadRows(down, view).split("\r\n")).toHaveLength(9);
    expect(down[0].change).toBeLessThan(down[7].change!);
    expect(displayed(rows, "all", "asc").at(-1)?.change).toBeNull();
    expect(displayed(rows, "all", "euros")[0].diff).toBeDefined();
  });
  it("displays signed €/m² alongside percent on the same geographic scale", () => {
    const byId = compute("fogli", view);
    expect(byId["B-75"]).toMatchObject({
      before: 885,
      after: 930,
      diff: 45,
      changed: 0,
    });
    expect(byId["C-14"]).toMatchObject({
      before: 885,
      after: 840,
      diff: -45,
      changed: 0,
    });
    expect(byId["C-14"].change).toBeCloseTo(-byId["B-75"].change!, 6);
  });
});
