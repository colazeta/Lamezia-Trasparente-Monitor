import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { retryOnce } from "./queryRetry";

describe("retryOnce", () => {
  it("riprova una volta dopo un errore temporaneo", () => {
    expect(retryOnce(0, new Error("rete"))).toBe(true);
    expect(retryOnce(0, { status: 503, data: null })).toBe(true);
    expect(retryOnce(1, new Error("rete"))).toBe(false);
  });

  it("non riprova un servizio che non fa parte della pubblicazione", () => {
    expect(retryOnce(0, { status: 503, data: { status: "source-unavailable" } })).toBe(false);
  });

  it("non riprova una scheda che manca", () => {
    expect(retryOnce(0, { status: 404, data: null })).toBe(false);
  });

  it("riprova i contratti, che l’edge pubblica", () => {
    const data = { status: "source-unavailable", path: "/api/contracts/7/storyline" };
    expect(retryOnce(0, { status: 503, data })).toBe(true);
  });

  it("usa lo stesso stato restituito dal worker", () => {
    const worker = readFileSync(
      path.resolve(import.meta.dirname, "../../public/_worker.js"),
      "utf8",
    );
    expect(worker).toContain('status: "source-unavailable"');
  });
});
