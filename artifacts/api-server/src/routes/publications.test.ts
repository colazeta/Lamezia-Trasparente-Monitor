import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { eq } from "drizzle-orm";

import request from "supertest";
import app from "../app";
import {
  db,
  pool,
  publicationsTable,
  sessionReportsTable,
  sessionInterventionsTable,
} from "@workspace/db";

const INGEST_TOKEN = "test-ingest-token";

async function createPublication(category: string): Promise<number> {
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const [publication] = await db
    .insert(publicationsTable)
    .values({
      progressivo: `test/${unique}`,
      tipologia: "TEST",
      category,
      subcategory: "consiglio",
      oggetto: `Seduta di test ${unique}`,
    })
    .returning();
  return publication.id;
}

async function deleteReportFor(publicationId: number): Promise<void> {
  const reports = await db
    .select()
    .from(sessionReportsTable)
    .where(eq(sessionReportsTable.publicationId, publicationId));
  for (const report of reports) {
    await db
      .delete(sessionInterventionsTable)
      .where(eq(sessionInterventionsTable.reportId, report.id));
  }
  await db
    .delete(sessionReportsTable)
    .where(eq(sessionReportsTable.publicationId, publicationId));
}

const createdPublicationIds: number[] = [];

beforeAll(() => {
  process.env.INGEST_API_TOKEN = INGEST_TOKEN;
});

afterAll(async () => {
  await pool.end();
});

afterEach(async () => {
  for (const id of createdPublicationIds.splice(0)) {
    await deleteReportFor(id);
    await db.delete(publicationsTable).where(eq(publicationsTable.id, id));
  }
});

async function makeConvocazione(): Promise<number> {
  const id = await createPublication("convocazione");
  createdPublicationIds.push(id);
  return id;
}

describe("GET /api/convocazioni/:id", () => {
  it("returns the seduta with an empty report state when none exists", async () => {
    const id = await makeConvocazione();

    const res = await request(app).get(`/api/convocazioni/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(id);
    expect(res.body.hasReport).toBe(false);
    expect(res.body.summary).toBeNull();
    expect(res.body.interventions).toEqual([]);
  });

  it("returns 404 for a publication that is not a convocazione", async () => {
    const id = await createPublication("delibera");
    createdPublicationIds.push(id);

    const res = await request(app).get(`/api/convocazioni/${id}`);

    expect(res.status).toBe(404);
  });

  it("returns 404 for an unknown id", async () => {
    const res = await request(app).get("/api/convocazioni/99999999");
    expect(res.status).toBe(404);
  });
});

describe("retired report ingestion and historical text", () => {
  it("does not accept input with or without a token", async () => {
    const id = await makeConvocazione();
    for (const token of ["", INGEST_TOKEN]) {
      const res = await request(app)
        .post(`/api/convocazioni/${id}/report`)
        .set("Authorization", `Bearer ${token}`)
        .send({ interventions: [{ speakerName: "TEST", content: "PRIVATE_CANARY" }] });
      expect(res.status).toBe(410);
      expect(res.text).not.toContain("PRIVATE_CANARY");
    }
    const reports = await db
      .select()
      .from(sessionReportsTable)
      .where(eq(sessionReportsTable.publicationId, id));
    expect(reports).toHaveLength(0);
  });

  it("keeps historical rows private even when the publication is visible", async () => {
    const id = await makeConvocazione();
    const [report] = await db.insert(sessionReportsTable)
      .values({ publicationId: id, summary: "PRIVATE_CANARY" }).returning();
    await db.insert(sessionInterventionsTable).values({
      reportId: report.id, speakerName: "PRIVATE_CANARY", content: "PRIVATE_CANARY",
    });
    const res = await request(app).get(`/api/convocazioni/${id}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id, hasReport: false, summary: null, interventions: [], votes: [],
    });
    expect(res.text).not.toContain("PRIVATE_CANARY");
  });
});
