import type { AnacArchiveCandidate } from "./anacBdncpSyncCore";

export const ANAC_CKAN_PACKAGE_SHOW_URL =
  "https://dati.anticorruzione.it/opendata/api/3/action/package_show";

/** A denial or an HTML landing page is not a dataset, even on HTTP 200.
 * Do not retry it within the job or put the returned document in CI logs.
 * Callers handle legitimate "not published" responses before this check. */
export class AnacSourceRefusal extends Error {
  readonly status?: number;
  readonly retryAfter: boolean;
  constructor(message: string, status?: number, retryAfter = false) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

/** Per producer run, defer only the affected archive host. A missing resource,
 * a malformed response or a transient error is not proof of systematic refusal.
 * A later scheduled run starts with a new budget; no alternative route is attempted. */
export class AnacArchiveAccessGuard {
  private denied = new Map<string, number>();
  private deferred = new Set<string>();

  shouldDefer(url: string): boolean {
    return this.deferred.has(new URL(url).hostname);
  }

  observe(url: string, error?: unknown): void {
    const host = new URL(url).hostname;
    if (this.deferred.has(host)) return;
    if (error instanceof AnacSourceRefusal) {
      if (error.status === 401 || error.status === 429 || error.retryAfter) {
        this.deferred.add(host);
        return;
      }
      if (error.status === 403) {
        const count = (this.denied.get(host) ?? 0) + 1;
        this.denied.set(host, count);
        if (count >= 3) this.deferred.add(host);
        return;
      }
    }
    this.denied.delete(host);
  }
}

export async function checkAnacDataResponse(response: Response): Promise<void> {
  const media = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const html = media === "text/html" || media === "application/xhtml+xml";
  const { status } = response;
  if (
    (status >= 400 && status < 500 && status !== 408) ||
    (!response.ok && response.headers.has("retry-after")) ||
    (response.ok && html)
  ) {
    await response.body?.cancel().catch(() => undefined);
    throw new AnacSourceRefusal(
      response.ok ? "HTTP " + status + " con pagina HTML, dati non acquisiti" : "HTTP " + status,
      status,
      !response.ok && response.headers.has("retry-after"),
    );
  }
}

const MONTHS: Record<string, string> = {
  gennaio: "01",
  febbraio: "02",
  marzo: "03",
  aprile: "04",
  maggio: "05",
  giugno: "06",
  luglio: "07",
  agosto: "08",
  settembre: "09",
  ottobre: "10",
  novembre: "11",
  dicembre: "12",
};

export function buildAnacCigPackageIds(
  referenceDate: Date,
  lookbackMonths: number,
): string[] {
  const periods = buildPeriods(referenceDate, lookbackMonths);
  return Array.from(new Set(periods.map((period) => period.slice(0, 4))))
    .map((year) => `cig-${year}`)
    .sort((a, b) => b.localeCompare(a));
}

export function selectAnacCigArchiveCandidates(
  payload: unknown,
  referenceDate: Date,
  lookbackMonths: number,
): AnacArchiveCandidate[] {
  const periods = buildPeriods(referenceDate, lookbackMonths);
  const target = new Set(periods);
  const candidates = new Map<
    string,
    { candidate: AnacArchiveCandidate; score: number }
  >();

  for (const resource of extractResources(payload)) {
    const url = stringValue(resource.url);
    if (!url || !isOfficialAnacHttpsUrl(url) || !isZipUrl(url)) continue;

    const name = stringValue(resource.name) ?? "";
    const description = stringValue(resource.description) ?? "";
    const format = stringValue(resource.format) ?? "";
    // The path can also contain a package year, and descriptions often contain
    // an update date. Use the archive name first, without path or query string.
    const filename = new URL(url).pathname.split("/").pop() ?? "";
    const period = inferResourcePeriod(filename, name, description);
    if (!period || !target.has(period)) continue;

    const score = scoreCsvArchive(name, format, filename);
    if (score === 0) continue;
    const previous = candidates.get(period);
    if (!previous || score > previous.score) {
      candidates.set(period, {
        candidate: { period, url },
        score,
      });
    }
  }

  return periods
    .map((period) => candidates.get(period)?.candidate ?? null)
    .filter(
      (candidate): candidate is AnacArchiveCandidate => candidate !== null,
    );
}

function extractResources(value: unknown): Record<string, unknown>[] {
  if (!isRecord(value) || value.success !== true || !isRecord(value.result)) {
    return [];
  }
  const resources = value.result.resources;
  if (!Array.isArray(resources)) return [];
  return resources.filter(isRecord);
}

function inferResourcePeriod(...fields: string[]): string | null {
  for (const value of fields) {
    const periods = new Set<string>();
    // Compact YYYYMM[DD] has fixed-width fields. In YYYY-M[-D] the
    // day needs its own separator, so November cannot mean 1 January.
    const numeric =
      /(?:^|\D)(20\d{2})(?:(\d{2})(\d{2})?|([-_/])(\d{1,2})(?:\4(\d{1,2}))?)(?!\d)/gu;
    for (const match of value.matchAll(numeric)) {
      // Do not recover the final month of a range or a mixed-format date.
      if (/^[-_/]\d/u.test(value.slice(match.index + match[0].length)))
        return null;
      const year = Number(match[1]);
      const month = Number(match[2] ?? match[5]);
      const day = Number(match[3] ?? match[6] ?? "1");
      const date = new Date(Date.UTC(year, month - 1, day));
      if (date.getUTCMonth() !== month - 1) return null;
      periods.add(date.toISOString().slice(0, 7));
    }

    const normalized = value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/gu, "")
      .toLowerCase();
    const names = new Set(
      normalized
        .split(/[^a-z]+/u)
        .filter((token) => Object.hasOwn(MONTHS, token)),
    );
    if (names.size > 1) return null;
    for (const month of names) {
      const number = MONTHS[month];
      const pattern = new RegExp(
        `(?:^|[^a-z0-9])(?:${month}[^a-z0-9]*(20\\d{2})|(20\\d{2})[^a-z0-9]*${month})(?![a-z0-9])`,
        "gu",
      );
      for (const match of normalized.matchAll(pattern)) {
        periods.add(`${match[1] ?? match[2]}-${number}`);
      }
    }
    if (periods.size > 1) return null;
    if (periods.size === 1) return [...periods][0];
  }
  return null;
}

function scoreCsvArchive(
  name: string,
  format: string,
  filename: string,
): number {
  const combined = `${name} ${format} ${filename}`.toLowerCase();
  if (/(?:^|[^a-z0-9])(?:json|xml)(?![a-z0-9])/u.test(combined)) return 0;
  let score = 0;
  if (combined.includes("csv")) score += 3;
  if (format.toLowerCase().includes("zip")) score += 2;
  if (/cig/iu.test(combined)) score += 1;
  return score;
}

function isZipUrl(value: string): boolean {
  try {
    return /\.zip$/iu.test(new URL(value).pathname);
  } catch {
    return false;
  }
}

function isOfficialAnacHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (url.hostname === "anticorruzione.it" ||
        url.hostname.endsWith(".anticorruzione.it"))
    );
  } catch {
    return false;
  }
}

function buildPeriods(referenceDate: Date, lookbackMonths: number): string[] {
  if (Number.isNaN(referenceDate.getTime())) {
    throw new Error("A valid reference date is required");
  }
  if (
    !Number.isInteger(lookbackMonths) ||
    lookbackMonths < 1 ||
    lookbackMonths > 60
  ) {
    throw new Error("lookbackMonths must be an integer between 1 and 60");
  }

  return Array.from({ length: lookbackMonths }, (_, index) => {
    const month = new Date(
      Date.UTC(
        referenceDate.getUTCFullYear(),
        referenceDate.getUTCMonth() - index,
        1,
      ),
    );
    return `${month.getUTCFullYear()}-${String(month.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

function stringValue(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
