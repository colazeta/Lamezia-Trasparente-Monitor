import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import publicRouter from "../routes/public";
import mcpRouter from "../routes/mcp";
import { publicSearchCoverage } from "./publicSearchCoverage";

// Test the mounted read-only routes and real query parsing in database-free CI.
// Only the two SELECT shapes for an empty public index are simulated.
vi.mock("@workspace/db", async () => {
  const schema = await import("@workspace/db/schema");
  return {
    ...schema,
    db: {
      select: (fields?: { count?: unknown }) => ({
        from: (table: unknown) => ({
          where() {
            if (table === schema.publicationsTable)
              return { orderBy: () => [] };
            if (table !== schema.contractsTable)
              throw new Error("Unexpected table");
            if (fields?.count) return [{ count: 0 }];
            return { orderBy: () => ({ limit: () => ({ offset: () => [] }) }) };
          },
        }),
      }),
    },
  };
});

const app = express();
app.use(express.json());
app.use("/api/public/v1", publicRouter);
app.use("/api/mcp", mcpRouter);

describe("public search coverage", () => {
  it.each(["documents", "contracts"] as const)(
    "reports empty %s consistently over REST and both MCP result formats",
    async (collection) => {
      const rest = await request(app)
        .get(`/api/public/v1/${collection}?pageSize=1`)
        .expect(200);
      expect(rest.body).toMatchObject({
        data: [],
        pagination: { page: 1, pageSize: 1, total: 0, totalPages: 0 },
        coverage: {
          collection,
          state: "empty_collection",
          filtered: false,
          reference:
            collection === "documents"
              ? "/api/public/v1/civic-snapshot"
              : "https://lamezia-trasparente.pages.dev/contratti",
        },
      });
      const response = await request(app)
        .post("/api/mcp")
        .set("Accept", "application/json, text/event-stream")
        .set("MCP-Protocol-Version", "2025-06-18")
        .send({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: { name: `search_${collection}`, arguments: { pageSize: 1 } },
        })
        .expect(200);
      // The stateless transport can return either JSON or one SSE message.
      const result =
        response.type === "text/event-stream"
          ? JSON.parse(
              response.text
                .split(/\r?\n/)
                .find((line) => line.startsWith("data:"))!
                .slice(5),
            ).result
          : response.body.result;
      expect(JSON.parse(result.content[0].text)).toEqual(rest.body);
      expect(result.structuredContent.data).toEqual(rest.body);
      expect(result.structuredContent.verification.publicOnly).toBe(true);
    },
  );

  it.each([
    ["documents", "q=prova"],
    ["documents", "isPnrr=false"],
    ["documents", "hasMarkdown=0"],
    ["documents", "category=delibera"],
    ["contracts", "minAmount=0"],
    ["contracts", "supplier=prova"],
  ])(
    "separates active filters on %s from an empty collection (%s)",
    async (collection, filter) => {
      const { body } = await request(app)
        .get(`/api/public/v1/${collection}?${filter}`)
        .expect(200);
      expect(body.coverage).toMatchObject({
        filtered: true,
        state: "no_matches",
      });
      expect(JSON.stringify(body.coverage)).not.toContain("prova");
    },
  );

  it("does not mistake ignored parameters or pagination for filters", async () => {
    const { body } = await request(app)
      .get("/api/public/v1/documents?from=invalid&q=%20&page=3&unknown=1")
      .expect(200);
    expect(body.coverage).toMatchObject({
      filtered: false,
      state: "empty_collection",
    });
  });

  it("distinguishes an empty page from an empty search", () => {
    const pagination = { page: 2, total: 3, totalPages: 2 };
    expect(publicSearchCoverage("documents", true, pagination).state).toBe(
      "results",
    );
    expect(
      publicSearchCoverage("contracts", false, { ...pagination, page: 3 })
        .state,
    ).toBe("page_out_of_range");
  });

  it("describes coverage only on the two affected REST collections", async () => {
    const { body } = await request(app)
      .get("/api/public/v1/openapi.json")
      .expect(200);
    for (const path of ["/documents", "/contracts", "/themes", "/pnrr"]) {
      const schema =
        body.paths[path].get.responses["200"].content["application/json"]
          .schema;
      if (path === "/documents" || path === "/contracts") {
        expect(schema.required).toContain("coverage");
        expect(schema.properties.coverage.$ref).toBe(
          "#/components/schemas/SearchCoverage",
        );
      } else {
        expect(schema.properties).not.toHaveProperty("coverage");
      }
    }
  });
});
