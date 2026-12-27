import { readFile } from "node:fs/promises";
import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import {
  guardLegacySedute,
  legacySedutePath,
} from "../middlewares/guardLegacySedute";
import publications from "./publications";
import officials from "./officials";
import organi from "./organi";

// No network, database or credentials. Querying any of the excluded tables
// is a test failure even if its data is later filtered from the response.
const state = vi.hoisted(() => ({
  reads: [] as string[],
  canary: "SYNTHETIC_OFFLINE_ONLY",
}));
vi.mock("../lib/briefs", () => ({}));
vi.mock("../lib/ingestion", () => ({ ALBO_SOURCE: "fixture" }));
vi.mock("../middlewares/requireIngestAuth", () => ({
  requireIngestAuth: (_req: unknown, _res: unknown, next: () => void) => next(),
}));
vi.mock("@workspace/db", async () => {
  const schema = await import("@workspace/db/schema");
  const { getTableName } = await import("drizzle-orm");
  const fixtures: Record<string, unknown[]> = {
    publications: [
      {
        id: 1,
        progressivo: "2099/1",
        tipologia: "TEST",
        category: "convocazione",
        cups: [],
        oggetto: state.canary,
        markdownText: state.canary,
        firstSeenAt: new Date("2099-01-01T00:00:00Z"),
      },
    ],
    sedute: [{ id: 1, publicationId: 1, organoId: 1, agenda: state.canary }],
    organi: [{ id: 1, name: "Organo sintetico", slug: "test" }],
    officials: [{ id: 1, name: "Profilo sintetico" }],
  };
  return {
    ...schema,
    db: {
      select: () => ({
        from: (table: Parameters<typeof getTableName>[0]) => {
          const name = getTableName(table);
          state.reads.push(name);
          const rows = [...(fixtures[name] ?? [])];
          const chain = () => rows;
          return Object.assign(rows, {
            where: chain,
            orderBy: chain,
            innerJoin: chain,
          });
        },
      }),
    },
  };
});

function application() {
  const app = express();
  const downstream = vi.fn();
  app.use(guardLegacySedute);
  app.use((_req, _res, next) => {
    downstream();
    next();
  });
  app.use(express.json());
  app.use("/api", publications, officials, organi);
  return { app, downstream };
}

describe("legacy council boundary • synthetic only", () => {
  it("keeps the Worker edition outside legacy routers and generated query caches", async () => {
    const { app } = application();
    const res = await request(app).get("/api/archivio-sedute");
    expect(res.status).toBe(404);
    const client = await readFile(
      new URL(
        "../../../../lib/api-client-react/src/generated/api.ts",
        import.meta.url,
      ),
      "utf8",
    );
    expect(client).not.toContain("/api/archivio-sedute");
    expect(client).not.toContain("upsertSedutaReport");
  });

  it("protects the legacy route paths used by the log serializers", () => {
    for (const path of [
      "/api/CONVOCAZIONI/1/report",
      "/api/officials/1",
      "/api/delibere/1/votes",
      "/api/sedute",
      "/api/organi/test",
    ]) {
      expect(legacySedutePath(path)).toBe(true);
    }
    expect(legacySedutePath("/api/delibere/1")).toBe(false);
  });

  it("retires ingestion before middleware and parsing, including malformed JSON", async () => {
    const { app, downstream } = application();
    for (const body of [
      JSON.stringify({ summary: state.canary }),
      `{"${state.canary}"`,
    ]) {
      const res = await request(app)
        .post("/api/convocazioni/1/report/?id=1")
        .set("Authorization", "Bearer synthetic")
        .set("Content-Type", "application/json")
        .send(body);
      expect(res.status).toBe(410);
      expect(res.headers["cache-control"]).toContain("no-store");
      expect(res.text).not.toContain(state.canary);
    }
    expect(downstream).not.toHaveBeenCalled();
  });

  it("rejects nominal votes at the generated contract boundary for creates and updates", async () => {
    const { app } = application();
    state.reads.length = 0;
    for (const path of ["/api/officials", "/api/officials/1"]) {
      const res = await request(app)
        .post(path)
        .send({
          name: "Profilo sintetico",
          role: "consigliere",
          votes: [{ publicationId: 1, vote: "assente" }],
        });
      expect(res.status).toBe(400);
    }
    expect(state.reads).toEqual([]);
  });

  it.each([
    [
      "/api/convocazioni/1",
      { hasReport: false, interventions: [], summary: null, votes: [] },
    ],
    ["/api/sedute", [{ hasReport: false, agenda: null }]],
    ["/api/organi/test", { sedute: [{ hasReport: false, agenda: null }] }],
    ["/api/officials/1", { votes: [] }],
    ["/api/delibere/1/votes", { votesAvailable: false, votes: [] }],
  ] as const)("does not query private rows for %s", async (path, shape) => {
    const { app } = application();
    state.reads.length = 0;
    const res = await request(app).get(path);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject(shape);
    expect(res.headers["cache-control"]).toContain("no-store");
    expect(res.text).not.toContain(state.canary);
    for (const table of [
      "session_reports",
      "session_interventions",
      "official_votes",
    ]) {
      expect(state.reads).not.toContain(table);
    }
  });
});
