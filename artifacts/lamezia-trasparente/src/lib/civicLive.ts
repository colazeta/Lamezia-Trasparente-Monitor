import { readArchives, attachArchives } from "./civicLiveArchives";
import {
  listReports,
  listThemes,
  listMonitoringReports,
  listFundamentalActs,
  type MonitoringReport,
  type FundamentalAct,
  type Report,
  type Theme,
} from "@workspace/api-client-react";
import {
  CIVIC_PUBLIC_SNAPSHOT_API,
  verifyCivicPublicSnapshot,
} from "@workspace/publication-standardisation/canonical-public";
import { apiFetch } from "./apiBaseUrl";
import type {
  CivicIndex,
  CivicInput,
} from "../../../../lib/civic-atlas/src/types";
import {
  buildCivicIndex,
  publicLink,
  sortRecords,
  reconcileGeography,
} from "../../../../lib/civic-atlas/src";

function isoDay(date: string | null | undefined) {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(date) ||
    !Number.isFinite(Date.parse(date))
  )
    return null;
  const day = date.slice(0, 10);
  return new Date(day).toISOString().slice(0, 10) === day ? day : null;
}

// Mirror the public register's outcome labels. Workflow and moderation
// fields are distinct from the user-visible outcome of a report.
const reportOutcomes: Record<Report["outcome"], string> = {
  aperta: "Aperta",
  risolta: "Risolta",
  parzialmente_risolta: "Parzialmente risolta",
  non_risolta: "Non risolta",
  non_verificabile: "Non verificabile",
  archiviata: "Archiviata",
};

// Never inspect form drafts, identities, free-form descriptions, or legacy
// transcripts. A resolved report cannot establish delivery of public works.
export function liveInputs(
  reports: Report[],
  themes: Theme[],
  monitoring: MonitoringReport[] = [],
  fundamentals: FundamentalAct[] = [],
): CivicInput[] {
  const inputs: CivicInput[] = [];
  for (const r of reports) {
    const published = isoDay(r?.publishedAt);
    if (
      !r ||
      !Number.isSafeInteger(r.id) ||
      !published ||
      typeof r.title !== "string" ||
      !r.title.trim()
    )
      continue;
    const href = "/criticita-pubbliche?segnalazione=" + r.id;
    const restricted =
      /@|\b(?:minori|vittima|famiglia|abitazione|domicilio|privat[oa]|residenza|assistenza|disabili|violenza|sanitari[oa]|paziente|civico|n[.]?\s*\d+)\b/iu.test(
        r.title + " " + r.location,
      );
    const emergence = restricted ? null : isoDay(r.publicEmergenceDate);
    // A publication date is an observation date, not the onset of a problem.
    const firstReported =
      emergence && emergence <= published ? emergence : undefined;
    inputs.push({
      id: "segnalazione:" + r.id,
      kind: "segnalazione",
      href,
      date: firstReported ?? published,
      firstReported,
      reportStatus:
        !restricted && Object.hasOwn(reportOutcomes, r.outcome)
          ? reportOutcomes[r.outcome]
          : undefined,
      title: restricted ? "Segnalazione pubblica " + r.id : r.title,
      themeIds: [r.category],
      text: restricted ? "" : r.location,
      noGeo: restricted,
      phase: "menzione",
      phaseEvidence:
        "Segnalazione pubblicata. L’esito indicato nel registro non attesta la realizzazione di un’opera.",
      sources: [
        { label: "Registro delle criticità pubbliche", url: href },
        ...(!restricted && r.initialSourceUrl && publicLink(r.initialSourceUrl)
          ? [{ label: "Fonte della segnalazione", url: r.initialSourceUrl }]
          : []),
      ],
    });
  }
  for (const t of themes) {
    if (
      !t ||
      !Number.isSafeInteger(t.id) ||
      typeof t.title !== "string" ||
      !t.title.trim() ||
      !isoDay(t.updatedAt)
    )
      continue;
    const href = "/temi/" + t.id;
    inputs.push({
      id: "tema:" + t.id,
      kind: "tema",
      title: t.title,
      body: "Redazione",
      date: isoDay(t.updatedAt),
      text: t.categoryName,
      href,
      phase: "menzione",
      phaseEvidence: "Aggiornamento della scheda tematica della redazione.",
      sources: [{ label: "Tema monitorato", url: href }],
    });
  }
  for (const item of monitoring) {
    if (
      item?.status !== "pubblicato" ||
      !Number.isSafeInteger(item.id) ||
      !isoDay(item.publishedAt) ||
      !item.title?.trim()
    )
      continue;
    const href = "/monitoraggio/" + item.id;
    const limited =
      /@|\b(?:minori|vittima|famiglia|abitazione|domicilio|privat[oa]|residenza|assistenza|disabili|violenza|sanitari[oa]|paziente|civico n[.]?\s*\d+)\b/iu.test(
        item.title + " " + item.subjectTitle,
      );
    const identifiers = [
      item.cig && "CIG " + item.cig,
      item.cup && "CUP " + item.cup,
    ]
      .filter(Boolean)
      .join(" · ");
    inputs.push({
      id: "monitoraggio:" + item.id,
      kind: "monitoraggio",
      href,
      date: isoDay(item.publishedAt),
      reportStatus: limited ? undefined : "Monitoraggio pubblicato",
      title: limited ? "Monitoraggio civico " + item.id : item.title,
      text: limited ? "" : [item.subjectTitle, identifiers].join(" · "),
      noGeo: limited,
      phase: "menzione",
      phaseEvidence:
        "Osservazione pubblicata su un contratto o un progetto. Lo stato di attuazione richiede riscontri amministrativi.",
      sources: [{ label: "Monitoraggio civico", url: href }],
    });
  }
  // Automatically populated cards already refer to indexed Albo publications.
  for (const act of fundamentals) {
    if (
      act?.source !== "manual" ||
      !act.slug?.trim() ||
      !act.attachments?.length ||
      !isoDay(act.updatedAt)
    )
      continue;
    const href = "/atti-fondamentali#atto-" + encodeURIComponent(act.slug);
    inputs.push({
      id: "atto-manuale:" + act.slug,
      kind: "atto",
      title: act.title?.trim() || act.label,
      href,
      text: act.label,
      date: isoDay(act.updatedAt),
      phase: "menzione",
      phaseEvidence:
        "La data indica l’aggiornamento della scheda dell’atto fondamentale.",
      sources: [{ label: act.label, url: href }],
    });
  }
  return inputs;
}

async function currentSnapshot(signal: AbortSignal) {
  const response = await apiFetch(CIVIC_PUBLIC_SNAPSHOT_API, {
    signal,
    cache: "no-cache",
  });
  if (!response.ok) return null;
  return verifyCivicPublicSnapshot(await response.json(), async (text) =>
    Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)),
      ),
      (n) => n.toString(16).padStart(2, "0"),
    ).join(""),
  );
}

export async function refreshAtlas(
  base: CivicIndex,
  request: AbortSignal,
): Promise<CivicIndex> {
  const signal = AbortSignal.any([request, AbortSignal.timeout(12000)]);
  const [reports, themes, snapshot, monitoring, fundamentals, extra] =
    await Promise.all([
      listReports({ signal, cache: "no-store" }).catch(() => null),
      listThemes(undefined, { signal, cache: "no-store" }).catch(() => null),
      currentSnapshot(signal).catch(() => null),
      listMonitoringReports(undefined, { signal, cache: "no-store" }).catch(
        () => null,
      ),
      listFundamentalActs({ signal, cache: "no-store" }).catch(() => null),
      readArchives(signal),
    ]);
  const live = {
    reports: Array.isArray(reports),
    themes: Array.isArray(themes),
    canonical: !!snapshot,
    monitoring: Array.isArray(monitoring),
    fundamental: Array.isArray(fundamentals),
  };
  const additions = liveInputs(
    Array.isArray(reports) ? reports : [],
    Array.isArray(themes) ? themes : [],
    Array.isArray(monitoring) ? monitoring : [],
    Array.isArray(fundamentals) ? fundamentals : [],
  );
  const replace = snapshot && snapshot.body_hash !== base.sourceHash;
  if (replace) {
    const [{ civicPublications }, { linkSessionDecisions }] = await Promise.all(
      [
        import("../../scripts/civic-publications"),
        import("../../scripts/civic-sessions"),
      ],
    );
    const acts = civicPublications(snapshot);
    linkSessionDecisions(acts);
    additions.push(
      ...acts.map((row) => ({ ...row, edition: "canonical" as const })),
    );
  }
  const withArchives = (data: CivicIndex) =>
    attachArchives(data, extra, !!replace);
  if (!additions.length && !replace) return withArchives({ ...base, live });
  // Canonical data are replaced as a complete verified edition. Withheld
  // items and un-published reports must disappear on the next refresh.
  const current = buildCivicIndex(
    additions,
    snapshot?.body_hash ?? base.sourceHash,
  );
  const keys = new Set(
    current.records.flatMap((row) => [row.id, ...(row.aliases ?? [])]),
  );
  const retained = base.records.filter(
    (row) =>
      !(replace && row.edition === "canonical") &&
      ![row.id, ...(row.aliases ?? [])].some((k) => keys.has(k)),
  );
  return withArchives(
    reconcileGeography({
      ...current,
      population: base.population,
      zones: base.zones,
      streetAreas: base.streetAreas,
      placeLinks: base.placeLinks,
      articleIndex: base.articleIndex,
      archiveIndex: base.archiveIndex,
      live,
      places: { ...current.places, ...base.places },
      records: sortRecords([...retained, ...current.records]),
    }),
  );
}
