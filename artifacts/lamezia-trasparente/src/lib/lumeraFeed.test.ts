import assert from "node:assert/strict";
import { test } from "vitest";
import { lumeraNoticeId, parseLumeraFeed } from "./lumeraFeed";

const now = new Date("2026-12-29T12:00:00Z");

test("the offline feed preserves freshness, expiry, identifiers and filters", () => {
  const rows = parseLumeraFeed(
    [
      {
        date: "2026-12-29",
        end: "2026-12-30",
        kind: "albo",
        title: "Sambiase, percorso di Caronte",
        url: "/albo/albo-2026-1",
      },
      {
        date: "2026-12-28",
        end: "2026-12-29",
        kind: "delibere",
        title: "Viabilità a Nicastro",
        url: "/albo/albo-2026-2",
      },
      {
        date: "2026-12-27",
        kind: "contratti",
        title: "PNRR e scuole",
        url: "/contratti/42",
      },
      {
        date: "2026-12-29",
        end: "2026-12-28",
        kind: "albo",
        title: "Atto scaduto",
        url: "/albo/albo-2026-3",
      },
      {
        date: "2026-12-22",
        end: "2026-12-30",
        kind: "albo",
        title: "Atto troppo vecchio",
        url: "/albo/albo-2026-4",
      },
      {
        date: "2026-12-30",
        end: "2026-12-31",
        kind: "albo",
        title: "Atto futuro",
        url: "/albo/albo-2026-5",
      },
    ],
    now,
  );

  assert.deepEqual(
    rows.map((row) => row.date),
    ["2026-12-29", "2026-12-28", "2026-12-27"],
  );
  assert.equal(rows[0]!.id, lumeraNoticeId("/albo/albo-2026-1", "2026-12-29"));
  assert.ok(rows[0]!.tags.includes("sambiase"));
  assert.ok(rows[0]!.tags.includes("caronte"));
  assert.ok(rows[1]!.tags.includes("delibere"));
  assert.ok(rows[1]!.tags.includes("nicastro"));
  assert.ok(rows[1]!.tags.includes("strade"));
  assert.ok(rows[2]!.tags.includes("contratti"));
  assert.ok(rows[2]!.tags.includes("pnrr"));
  assert.ok(rows[2]!.tags.includes("scuole"));
});

test("the offline feed rejects malformed or unsupported rows", () => {
  assert.throws(() =>
    parseLumeraFeed(
      [
        {
          date: "2026-12-29",
          kind: "albo",
          title: " Collegamento esterno",
          url: "https://example.org/atto",
        },
      ],
      now,
    ),
  );
});
