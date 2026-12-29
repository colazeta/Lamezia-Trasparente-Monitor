import assert from "node:assert/strict";
import { test } from "vitest";
import {
  ALBO_RECORDS,
  isPersonal,
  publicationHref,
  publicationId,
} from "./alboRegister";
import { notificationDigest } from "./notificationDigest";
import type { ContractIndex } from "./contractIndex";
import type { StaticContractsDataset } from "./staticContractsDataset";

test("the digest uses approved public titles for place and topic filters", () => {
  const record = ALBO_RECORDS.filter((item) => !isPersonal(item)).sort((a, b) =>
    b.start.localeCompare(a.start),
  )[0];
  assert.ok(record, "a recent public record is required");
  const approved = "Sambiase, percorso di Caronte";
  const titles = new Map([[publicationId(record.number), approved]]);

  const rows = notificationDigest(
    {} as ContractIndex,
    { contracts: [] } as StaticContractsDataset,
    titles,
  );
  const item = rows.find((row) => row.url === publicationHref(record));
  assert.ok(item, "the recent record must be present in the digest");
  assert.ok(item.title.startsWith(`${approved} · `));
});
