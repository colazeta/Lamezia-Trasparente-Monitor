import { archiveBuilder } from "../../../../lib/civic-atlas/src/archive-places";
import type { CivicIndex } from "../../../../lib/civic-atlas/src/types";
import awards from "../data/generated/incarichimetroAwards.json";
import payments from "../data/generated/pnrrPagamenti.json";
// Rebuild only from the current public register. A person or a contractor
// never becomes the subject of a place link.
export function codedReferences(data: CivicIndex) {
  const { archive, index } = archiveBuilder(data.places);
  const contract = archive("gare", "Incarichimetro · gare");
  const funding = archive("pagamenti", "Pagamenti dei progetti");
  const byId = new Map(data.records.map((r) => [r.id, r]));
  for (const id of new Set(awards.records.map((a) => a.cig))) {
    const row = byId.get("contratto:" + id);
    contract(
      { id, title: "Gara " + id, href: "/incarichimetro", source: row?.href },
      (add) => {
        for (const place of row?.placeIds ?? []) add("contratto", place);
      },
    );
  }
  for (const { cup: id } of payments.projects) {
    const row = byId.get("progetto:" + id);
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
