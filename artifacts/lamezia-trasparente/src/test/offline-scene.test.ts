import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";

const source = readFileSync(resolve(process.cwd(), "public/senza-rete.js"), "utf8");
const ORIGIN = "https://lumera.test/";

type Listener = (event: Record<string, unknown>) => void;

/** Runs the published file with stand-ins for the browser’s own objects. */
function start(network: () => Promise<Response>) {
  const on: Record<string, Listener> = {};
  const saved: string[] = [];
  const scope = {
    location: new URL("senza-rete.js", ORIGIN),
    addEventListener: (name: string, listener: Listener) => (on[name] = listener),
    skipWaiting: vi.fn(),
    clients: { claim: vi.fn() },
    registration: {},
  };
  const caches = {
    open: async () => ({ addAll: async (urls: string[]) => void saved.push(...urls) }),
    match: async () => undefined,
  };
  new Function("self", "caches", "fetch", source)(scope, caches, network);
  return { on, saved };
}

async function visit(on: Record<string, Listener>, request: Record<string, string>) {
  let answer: Promise<Response> | undefined;
  on.fetch({ request, preloadResponse: undefined, respondWith: (value: Promise<Response>) => (answer = value) });
  return answer;
}

describe("public/senza-rete.js", () => {
  it("keeps only the three files of the scene, and they exist", async () => {
    const { on, saved } = start(async () => new Response("ok"));
    let done: Promise<unknown> | undefined;
    on.install({ waitUntil: (value: Promise<unknown>) => (done = value) });
    await done;
    expect(saved).toHaveLength(3);
    for (const url of saved)
      expect(readFileSync(resolve(process.cwd(), "public", url.replace(ORIGIN, ""))).length).toBeGreaterThan(0);
  });

  it("leaves a page alone while the network answers, even with an error", async () => {
    const { on } = start(async () => new Response("pagina", { status: 404 }));
    const page = await visit(on, { mode: "navigate", method: "GET", url: `${ORIGIN}albo/` });
    expect(page?.status).toBe(404);
    expect(await page?.text()).toBe("pagina");
  });

  it("answers with the lamp only when the network is missing", async () => {
    const { on } = start(async () => {
      throw new TypeError("Failed to fetch");
    });
    const page = await visit(on, { mode: "navigate", method: "GET", url: `${ORIGIN}albo/` });
    expect(page?.status).toBe(503);
    const html = (await page?.text()) ?? "";
    expect(html).toContain("Non c’è rete");
    expect(html).toContain("Riprova");
  });

  it.each([
    { mode: "cors", method: "GET", url: `${ORIGIN}data/public/albo/registro.json` },
    { mode: "no-cors", method: "GET", url: `${ORIGIN}assets/index.js` },
    { mode: "navigate", method: "POST", url: `${ORIGIN}api/x` },
  ])("does not touch $mode $method $url", async (request) => {
    const { on } = start(async () => new Response("ok"));
    expect(await visit(on, request)).toBeUndefined();
  });
});
