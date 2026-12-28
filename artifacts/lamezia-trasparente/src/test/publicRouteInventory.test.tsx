// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { Router } from "../Router";
import source from "../Router.tsx?raw";
import { COUNCIL_SESSION_V0_DEMO_PATH, PERSONAL_PATHS, PUBLIC_INDEXABLE_PATHS } from "../data/publicRoutes";
import { BRANCHES, OFF_MENU } from "../components/layout/branches";

vi.mock("../components/layout/MainLayout", () => ({
  MainLayout: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("wouter", async (original) => ({
  ...(await original<typeof import("wouter")>()),
  Redirect: ({ to, replace }: { to: string; replace?: boolean }) =>
    <output data-mode={replace ? "replace" : "push"}>{to}</output>,
}));

const retired = [
  ["/bandi", "/contratti"],
  ["/bandi/:slug", "/contratti"],
  ["/archivio-proposte", "/proposte-civiche"],
  ["/legalita/timeline", "/legalita"],
  ["/performance/confronta", "/performance"],
  ["/roadmap", "/novita"],
] as const;
const normalise = (path: string) => path.replace(/\/+$/, "") || "/";
const routes = [...source.matchAll(/\bpath="(\/[^"]*)"/g)]
  .map(match => normalise(match[1]))
  .filter(path => !/^\/(admin|redazione)(\/|$)/.test(path));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("public route inventory", () => {
  it("accounts for every static address and prevents duplicate registrations", () => {
    expect(new Set(routes).size).toBe(routes.length);
    const canonical = PUBLIC_INDEXABLE_PATHS.filter(p => p !== COUNCIL_SESSION_V0_DEMO_PATH);
    const expected = [
      ...canonical, ...PERSONAL_PATHS,
      // Contextual links from Convocazioni and Monitoraggio.
      "/archivio-sedute", "/monitoraggio/nuovo",
      ...retired.map(([path]) => path),
    ].filter(p => !p.includes(":")).map(normalise);
    expect(routes.filter(p => !p.includes(":")).sort()).toEqual(expected.sort());
    expect(routes).toContain("/convocazioni/:id");
  });

  it("keeps retired paths out of the navigation and the search inventory", () => {
    const links = [...BRANCHES.flatMap(b => b.items.map(i => i.href)), ...Object.keys(OFF_MENU)];
    for (const href of links) {
      const path = normalise(href.split(/[?#]/)[0]);
      for (const [old] of retired) {
        expect(path).not.toMatch(new RegExp("^" + old.replace(":slug", "[^/]+") + "$"));
      }
    }
  });

  it.each(retired)("routes %s to %s without losing bookmarked state", (old, target) => {
    const suffix = "?q=citt%C3%A0&tag=a&tag=b#fonti";
    window.history.replaceState(null, "", old.replace(":slug", "esempio") + suffix);
    const { container } = render(<Router />);
    expect(container.querySelector('output[data-mode="replace"]')?.textContent).toBe(target + suffix);
    expect(routes).toContain(target);
    expect(retired.some(([path]) => path === String(target))).toBe(false);
  });
});
