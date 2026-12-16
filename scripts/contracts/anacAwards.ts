import { AnacAwardsCsvMatcher } from "./anacAwardsStreaming";

export const ANAC_AWARDS_SCHEMA_VERSION = "anac-awards.v1";
export const ANAC_AWARDS_DATASET_URL =
  "https://dati.anticorruzione.it/opendata/dataset/aggiudicazioni";

export interface AnacAwardRecord {
  cig: string;
  numberOfTenderers: number | null;
  admittedOffers: number | null;
  excludedOffers: number | null;
  awardDate: string | null;
  awardAmount: number | null;
  awardCriterion: string | null;
  outcome: string | null;
  sourceArchiveUrl: string;
  acquiredAt: string;
}

export interface AnacAwardsSnapshot {
  schemaVersion: typeof ANAC_AWARDS_SCHEMA_VERSION;
  generatedAt: string;
  source: {
    id: "anac-open-data-aggiudicazioni";
    label: string;
    datasetUrl: typeof ANAC_AWARDS_DATASET_URL;
    archiveUrl: string;
    licenceUrl: string;
  };
  consultedArchives: AnacAwardArchive[];
  trackedCigs: string[];
  recordsScanned: number;
  records: AnacAwardRecord[];
  limitations: string[];
}

export interface AnacAwardArchive {
  url: string;
  sha256: string;
  recordsScanned: number;
  matchedCigs: number;
}

export interface ParsedAnacAwardsCsv {
  recordsScanned: number;
  records: AnacAwardRecord[];
}

export function parseAnacAwardsCsv(
  csv: string,
  trackedCigs: ReadonlySet<string>,
  source: { url: string; acquiredAt: string },
): ParsedAnacAwardsCsv {
  const matcher = new AnacAwardsCsvMatcher(trackedCigs, source);
  matcher.push(csv);
  return matcher.finish();
}

export function buildAnacAwardsSnapshot(input: {
  generatedAt: string;
  trackedCigs: string[];
  archiveUrl: string;
  parsed: ParsedAnacAwardsCsv;
  consultedArchives?: AnacAwardArchive[];
}): AnacAwardsSnapshot {
  return {
    schemaVersion: ANAC_AWARDS_SCHEMA_VERSION,
    generatedAt: input.generatedAt,
    source: {
      id: "anac-open-data-aggiudicazioni",
      label: "ANAC open data — Aggiudicazioni",
      datasetUrl: ANAC_AWARDS_DATASET_URL,
      archiveUrl: input.archiveUrl,
      licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
    consultedArchives: input.consultedArchives ?? [],
    trackedCigs: [...new Set(input.trackedCigs)].sort(),
    recordsScanned: input.parsed.recordsScanned,
    records: input.parsed.records,
    limitations: [
      "Il numero di offerenti proviene dal campo ANAC num_imprese_offerenti e non viene ricostruito dal numero di offerte ammesse.",
      "I dati sono un estratto ANAC filtrato per CIG, senza nominativi degli operatori. Ogni aggiornamento sostituisce per intero il record precedente dello stesso CIG.",
      "Solo l’esito esplicito documenta l’aggiudicazione. Importi nulli o pari a zero non documentano un costo o una spesa nulla.",
      "L'assenza di un CIG nel file consultato non prova l'assenza di un'aggiudicazione nella BDNCP.",
    ],
  };
}

// Preserve the previously published acquisition when only the run clock changed.
export function sameAwardsContent(a: AnacAwardsSnapshot, b: AnacAwardsSnapshot) {
  function stable(snapshot: AnacAwardsSnapshot) {
    return JSON.stringify(snapshot, (key, value) =>
      key === "generatedAt" || key === "acquiredAt" ? undefined : value,
    );
  }
  return stable(a) === stable(b);
}

export function awardRecordByCig(
  snapshot: AnacAwardsSnapshot,
): ReadonlyMap<string, AnacAwardRecord> {
  return new Map(
    snapshot.records.map((record) => [record.cig, record] as const),
  );
}

const baseUrl =
  "https://dati.anticorruzione.it/opendata/download/dataset/aggiudicazioni/filesystem/";
export const ANAC_AWARDS_BASE = baseUrl + "aggiudicazioni_csv.zip";

// The ordinal of the catalogue resources is arbitrary. Always process the
// consolidated extract first, then its deltas in publication month order.
export function selectAwardsArchives(payload: unknown): string[] {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("success" in payload) ||
    payload.success !== true ||
    !("result" in payload)
  )
    return [];
  const pkg = payload.result;
  if (
    typeof pkg !== "object" ||
    pkg === null ||
    !("name" in pkg) ||
    pkg.name !== "aggiudicazioni" ||
    !("resources" in pkg) ||
    !Array.isArray(pkg.resources)
  )
    return [];
  const archives = new Set<string>();
  for (const resource of pkg.resources) {
    const url = resource?.url;
    if (
      typeof url === "string" &&
      url.startsWith(baseUrl) &&
      /^(?:20\d{2}(?:0[1-9]|1[0-2])01-)?aggiudicazioni_csv\.zip$/u.test(
        url.slice(baseUrl.length),
      )
    ) {
      archives.add(url);
    }
  }
  if (!archives.delete(ANAC_AWARDS_BASE)) return [];
  return [ANAC_AWARDS_BASE, ...[...archives].sort()];
}

export function mergeAwardsArchives(
  scans: ParsedAnacAwardsCsv[],
): ParsedAnacAwardsCsv {
  const entries = new Map<string, AnacAwardRecord>();
  let recordsScanned = 0;
  for (const scan of scans) {
    if (!scan.recordsScanned)
      throw new Error("Empty ANAC Aggiudicazioni extract");
    recordsScanned += scan.recordsScanned;
    // Do not fill missing fields on a later update with earlier values.
    for (const record of scan.records) entries.set(record.cig, record);
  }
  return {
    recordsScanned,
    records: [...entries.values()].sort((a, b) => a.cig.localeCompare(b.cig)),
  };
}
