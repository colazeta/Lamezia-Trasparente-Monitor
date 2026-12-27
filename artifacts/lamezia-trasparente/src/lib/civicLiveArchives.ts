import {
  listOversightOpinions,
  listBandi,
  listQuestions,
  listConfiscatedAssets,
  listPerformanceIndicators,
  listOpendataDatasets,
} from "@workspace/api-client-react";
import { archiveBuilder } from "../../../../lib/civic-atlas/src/archive-places";
import type { CivicIndex } from "../../../../lib/civic-atlas/src/types";

export async function readArchives(request: AbortSignal) {
  const options = {
    signal: AbortSignal.any([request, AbortSignal.timeout(4000)]),
    cache: "no-store" as const,
  };
  return Promise.all([
    listOversightOpinions(undefined, options).catch(() => null),
    listBandi(undefined, options).catch(() => null),
    listQuestions(undefined, options).catch(() => null),
    listPerformanceIndicators(undefined, options).catch(() => null),
    listOpendataDatasets(undefined, options).catch(() => null),
    listConfiscatedAssets(undefined, options).catch(() => null),
  ]);
}
const liveKeys = ["pareri", "bandi", "domande", "indicatori", "dati", "beni"];
// Only public endpoints. An unavailable or withdrawn archive cannot be
// reconstructed from an older response, free text or editorial data.
export async function attachArchives(
  data: CivicIndex,
  [opinions, tenders, questions, indicators, datasets, assets]: Awaited<
    ReturnType<typeof readArchives>
  >,
  replace: boolean,
) {
  const { archive, index } = archiveBuilder(data.places);
  const privateTitle =
    /@|\b(?:minori|vittima|famiglia|abitazione|domicilio|privat[oa]|residenza|assistenza|disabili|violenza|sanitari[oa]|paziente|residente|domiciliat[oa])\b/iu;
  function titles<T extends { id: number }>(
    key: string,
    label: string,
    rows: T[] | null,
    select: (r: T) => { title: string; href: string } | null,
  ) {
    if (!Array.isArray(rows)) return;
    const visit = archive(key, label);
    const seen = new Set<number>();
    for (const r of rows) {
      if (!Number.isSafeInteger(r?.id) || r.id <= 0 || seen.has(r.id)) continue;
      const item = select(r);
      if (
        !item ||
        typeof item.title !== "string" ||
        !item.title.trim() ||
        privateTitle.test(item.title)
      )
        continue;
      seen.add(r.id);
      visit({ id: String(r.id), ...item }, (_, match) =>
        match("titolo", item.title),
      );
    }
  }
  titles("pareri", "Pareri pubblicati", opinions, (r) =>
    r.status === "pubblicato"
      ? { title: r.title, href: "/pareri/" + r.id }
      : null,
  );
  titles("bandi", "Bandi con fonte ufficiale", tenders, (r) =>
    r.officialUrl?.startsWith("https://")
      ? { title: r.title, href: r.officialUrl }
      : null,
  );
  titles("domande", "Domande della redazione", questions, (r) =>
    r.status === "published"
      ? { title: r.text, href: "/domande?topic=" + encodeURIComponent(r.topic) }
      : null,
  );
  titles("indicatori", "Indicatori di performance", indicators, (r) => ({
    title: r.title,
    href: "/performance/" + r.id,
  }));
  titles("dati", "Catalogo dei dati aperti", datasets, (r) => ({
    title: r.title,
    href: "/opendata/" + r.id,
  }));
  if (Array.isArray(assets)) {
    const visit = archive("beni", "Beni confiscati con quartiere pubblico");
    const seen = new Set<number>();
    for (const r of assets) {
      if (
        !Number.isSafeInteger(r?.id) ||
        r.id <= 0 ||
        seen.has(r.id) ||
        !r.slug ||
        typeof r.geoQuartiere !== "string" ||
        !r.geoQuartiere.trim()
      )
        continue;
      seen.add(r.id);
      // No address fallback. The public API suppresses geoQuartiere unless
      // spatial publication is approved. Restrict matches to an exact quarter.
      visit(
        {
          id: String(r.id),
          title: "Scheda del bene " + r.id,
          href: "/beni-confiscati/" + encodeURIComponent(r.slug),
        },
        (add) => {
          const ids = Object.values(data.places).filter(
            (p) =>
              p.kind === "quartiere" &&
              p.label.toLocaleLowerCase("it") ===
                r.geoQuartiere!.trim().toLocaleLowerCase("it"),
          );
          if (ids.length === 1) add("zona", ids[0].id);
        },
      );
    }
  }
  const coverage = { ...data.archiveIndex?.coverage };
  for (const key of liveKeys) delete coverage[key];
  if (replace) {
    const { codedReferences } = await import("./civicCodes");
    const coded = codedReferences(data);
    Object.assign(index.coverage, coded.coverage);
    index.references.push(...coded.references);
  }
  const retained = (data.archiveIndex?.references ?? []).filter(
    (r) =>
      !liveKeys.includes(r.archive) &&
      !Object.hasOwn(index.coverage, r.archive),
  );
  return {
    ...data,
    archiveIndex: {
      coverage: { ...coverage, ...index.coverage },
      references: [...retained, ...index.references],
    },
  };
}
