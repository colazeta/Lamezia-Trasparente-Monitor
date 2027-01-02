import {
  archiveBuilder,
  type ArchiveCoverage,
  type UnlinkedReason,
} from "../../../../lib/civic-atlas/src/archive-places";
import type { CivicIndex, CivicRecord } from "../../../../lib/civic-atlas/src/types";
import { identity } from "../../../../lib/civic-atlas/src/query";
import awards from "../data/generated/incarichimetroAwards.json";
import payments from "../data/generated/pnrrPagamenti.json";
// Only classify a failed publication attempt; no new place is inferred and
// no record-level reasons are projected. Counts are mutually exclusive.
function unlinkedReason(
  record: CivicRecord | undefined,
  kind: "contratto" | "progetto",
): UnlinkedReason {
  if (!record) return "identita_assente";
  if (record.kind !== kind) return "tipo_diverso";
  if (kind === "progetto" && !record.funding) return "finanziamento";
  if (record.placeIds.length) return "non_pubblicabile";
  if (
    record.geoScope === "comunale" ||
    record.geoScope === "generale" ||
    record.geoScope === "limitato"
  )
    return record.geoScope;
  return "da_verificare";
}
function countUnlinked(coverage: ArchiveCoverage, reason: UnlinkedReason) {
  const counts = (coverage.unlinked ??= {});
  counts[reason] = (counts[reason] ?? 0) + 1;
}

// Rebuild only from the current public register. A person or a contractor
// never becomes the subject of a place link.
export function codedReferences(data: CivicIndex) {
  const { archive, index } = archiveBuilder(data.places);
  const contract = archive("gare", "Incarichimetro · gare");
  const funding = archive("pagamenti", "Pagamenti dei progetti");
  const gare = index.coverage.gare;
  const pagamenti = index.coverage.pagamenti;
  gare.unlinked = {};
  pagamenti.unlinked = {};
  // Aliases are explicitly reconciled identities, not similar names or code
  // mentions. Only a record of the matching kind can supply its place links.
  const byId = new Map(
    data.records.flatMap((r) => identity(r).map((id) => [id, r] as const)),
  );
  for (const id of new Set(awards.records.map((a) => a.cig))) {
    const key = "contratto:" + id;
    const record = byId.get(key);
    const row = record?.kind === "contratto" ? record : undefined;
    const before = gare.linked;
    contract(
      {
        id,
        title: "Gara " + id,
        href: "/temi?rif=" + encodeURIComponent(row?.id ?? key),
        source: row?.href,
      },
      (add) => {
        for (const place of row?.placeIds ?? []) add("contratto", place);
      },
    );
    if (gare.linked === before)
      countUnlinked(gare, unlinkedReason(record, "contratto"));
  }
  for (const { cup: id } of payments.projects) {
    const record = byId.get("progetto:" + id);
    const row = record?.kind === "progetto" ? record : undefined;
    const before = pagamenti.linked;
    funding(
      {
        id,
        title: "Progetto " + id,
        href: row?.href ?? "/pnrr",
        source: payments.sourceUrl,
      },
      (add) => {
        if (row?.funding)
          for (const place of row.placeIds) add("progetto", place);
      },
    );
    if (pagamenti.linked === before)
      countUnlinked(pagamenti, unlinkedReason(record, "progetto"));
  }
  for (const coverage of [gare, pagamenti]) {
    const omitted = Object.values(coverage.unlinked ?? {}).reduce<number>(
      (a, b) => a + (b ?? 0), 0,
    );
    if (coverage.linked + omitted !== coverage.examined)
      throw Error("Coverage mismatch: " + coverage.label);
  }
  return index;
}
