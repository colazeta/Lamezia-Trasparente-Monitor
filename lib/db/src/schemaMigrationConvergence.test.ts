import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { assertMigrationCreatedTablesPresent } from "./baselineLogic";

const here = path.dirname(fileURLToPath(import.meta.url));
const migrations = path.resolve(here, "..", "migrations");
const sql = readFileSync(
  path.join(migrations, "0017_conversations_messages_convergence.sql"),
  "utf8",
);
const journal = JSON.parse(
  readFileSync(path.join(migrations, "meta", "_journal.json"), "utf8"),
);

test("legacy application tables are reproducible without breaking push-bootstrapped databases", () => {
  assert.match(sql, /CREATE TABLE IF NOT EXISTS "conversations"/);
  assert.match(sql, /"title" text NOT NULL/);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS "messages"/);
  assert.match(sql, /"conversation_id" integer NOT NULL/);
  assert.match(
    sql,
    /FOREIGN KEY \("conversation_id"\) REFERENCES "conversations"\("id"\)[\s\S]*ON DELETE cascade/,
  );
});

test("schema convergence migration remains tracked by the Drizzle journal", () => {
  const entry = journal.entries.find(
    (candidate: { tag?: string }) =>
      candidate.tag === "0017_conversations_messages_convergence",
  );
  assert.ok(entry, "0017 convergence migration must remain in the journal");
  assert.equal(entry.idx, 17);
  assert.equal(entry.breakpoints, true);

  const duplicateEntries = journal.entries.filter(
    (candidate: { tag?: string }) =>
      candidate.tag === "0017_conversations_messages_convergence",
  );
  assert.equal(duplicateEntries.length, 1);
});

test("baseline refuses to mark private Lumera tables as present until both exist", async () => {
  const privateTables = new Set<string>();
  const checked: string[] = [];
  const client = {
    async query(text: string, params?: unknown[]) {
      assert.match(text, /to_regclass/u);
      const relation = String(params?.[0]);
      checked.push(relation);
      const present = relation.startsWith("lumera_private.")
        ? privateTables.has(relation)
        : true;
      return { rows: [{ present }] };
    },
  };

  await assert.rejects(
    () => assertMigrationCreatedTablesPresent(client, migrations),
    (error: unknown) =>
      error instanceof Error &&
      error.message.includes("lumera_private.devices") &&
      error.message.includes("lumera_private.vapid"),
  );
  assert.ok(checked.includes("public.categories"));
  assert.ok(checked.includes("lumera_private.devices"));
  assert.ok(checked.includes("lumera_private.vapid"));

  privateTables.add("lumera_private.devices");
  await assert.rejects(
    () => assertMigrationCreatedTablesPresent(client, migrations),
    (error: unknown) =>
      error instanceof Error &&
      !error.message.includes("lumera_private.devices") &&
      error.message.includes("lumera_private.vapid"),
  );

  privateTables.add("lumera_private.vapid");
  await assert.doesNotReject(() =>
    assertMigrationCreatedTablesPresent(client, migrations),
  );
});
