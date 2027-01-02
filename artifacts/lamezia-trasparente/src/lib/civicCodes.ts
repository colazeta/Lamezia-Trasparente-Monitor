import { archiveBuilder } from "../../../../lib/civic-atlas/src/archive-places";
import type { CivicIndex } from "../../../../lib/civic-atlas/src/types";
import { identity } from "../../../../lib/civic-atlas/src/query";
import awards from "../data/generated/incarichimetroAwards.json";
import payments from "../data/generated/pnrrPagamenti.json";
// Rebuild only from the current public register. A person or a contractor
// never becomes the subject of a place link.
export function codedReferences(data: CivicIndex) {
  const { archive, index } = archiveBuilder(data.places);
  const contract = archive("gare", "Incarichimetro · gare");
  const funding = archive("pagamenti", "Pagamenti dei progetti");
  // Aliases are explicitly reconciled identities, not similar names or code
  // mentions. Only a record of the matching kind can supply its place links.
  const byId = new Map(
    data.records.flatMap((r) => identity(r).map((id) => [id, r] as const)),
  );
  for (const id of new Set(awards.records.map((a) => a.cig))) {
    const key = "contratto:" + id;
    const record = byId.get(key);
    const row = record?.kind === "contratto" ? record : undefined;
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
  }
  for (const { cup: id } of payments.projects) {
    const record = byId.get("progetto:" + id);
    const row = record?.kind === "progetto" ? record : undefined;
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
  }
  return index;
}
