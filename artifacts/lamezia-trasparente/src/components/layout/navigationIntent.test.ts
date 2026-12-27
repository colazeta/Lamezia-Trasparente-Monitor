import { describe, expect, it } from "vitest";
import { intentKey } from "./navigationIntent";

const current = new URL("https://example.org/albo/");

function anchor(href: string) {
  const link = document.createElement("a");
  link.href = new URL(href, current).href;
  return link;
}

describe("navigation intent", () => {
  it("uses a single chunk for all collections and ignores query strings", () => {
    expect(intentKey(anchor("/esplora/dati/"), current)).toBe("/esplora");
    expect(intentKey(anchor("/esplora?raccolta=mappe"), current)).toBe("/esplora");
    expect(intentKey(anchor("/"), current)).toBe("/");
    expect(intentKey(anchor("/contratti/"), current)).toBe("/contratti");
  });

  it("skips costly networks and destinations outside the public allowlist", () => {
    for (const href of ["/albo?anno=2026", "#atti", "/admin", "https://example.net/esplora"]) {
      expect(intentKey(anchor(href), current)).toBeUndefined();
    }
    const link = anchor("/esplora");
    expect(intentKey(link, current, { saveData: true })).toBeUndefined();
    expect(intentKey(link, current, { effectiveType: "slow-2g" })).toBeUndefined();
    link.target = "_blank";
    expect(intentKey(link, current)).toBeUndefined();
    link.target = "";
    link.download = "file";
    expect(intentKey(link, current)).toBeUndefined();
  });
});
