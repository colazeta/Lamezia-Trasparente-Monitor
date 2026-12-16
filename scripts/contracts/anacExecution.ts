import { DelimitedTextParser } from "./anacAuthorityCsv";

export const catalog =
  "https://dati.gov.it/opendata/api/3/action/package_search?fq=organization%3Aanac&rows=100";

const fields = {
  "avvio-contratto": {
    data_appr_prog_ese: "design",
    data_stipula_contratto: "signature",
    data_inizio_effettiva: "start",
    data_verbale_consegna_definitiva: "delivery",
  },
  "stati-avanzamento": { data_emissione_sal: "progress" },
  subappalti: { data_autorizzazione: "subcontract" },
  varianti: { data_approvazione_variante: "change" },
  sospensioni: { data_sospensione: "suspension", data_ripresa: "resumption" },
  "fine-contratto": {
    data_effettiva_ultimazione: "completion",
    data_conclusione_anticipata: "earlyEnd",
  },
  collaudo: {
    data_cert_collaudo: "inspection",
    data_regolare_esec: "regularExecution",
  },
} as const;

type Dataset = keyof typeof fields;
export type Archive = { dataset: Dataset; url: string; member: string };
export type Evidence = {
  cig: string;
  kind: string;
  date: string;
  sourceArchiveUrl: string;
};

type Item = {
  name: string;
  organization: { name: string };
  license_title: string;
  resources: { url: string }[];
};

// Use the national catalogue for discovery. A resource must still be a canonical
// ANAC archive, not an arbitrary link or a URL supplied by the caller.
export function executionSources(response: unknown, asOf: string): Archive[] {
  const page = response as {
    success: boolean;
    result: { results: Item[]; count: number };
  };
  if (
    !page.success ||
    !Array.isArray(page.result.results) ||
    page.result.results.length !== page.result.count
  )
    throw Error("Incomplete ANAC catalogue");
  const archives: Archive[] = [];
  for (const dataset of Object.keys(fields) as Dataset[]) {
    const matches = page.result.results.filter(
      (x) => x.organization?.name === "anac" && x.name === dataset,
    );
    if (
      matches.length !== 1 ||
      !matches[0].license_title?.includes("(CC BY-SA 4.0)")
    )
      throw Error("Check ANAC publisher and licence for " + dataset);
    const prefix =
      "https://dati.anticorruzione.it/opendata/download/dataset/" +
      dataset +
      "/filesystem/";
    const base = dataset + "_csv.zip";
    const seen = new Set<string>();
    for (const { url } of matches[0].resources) {
      if (!url.endsWith("_csv.zip")) continue;
      const name = url.slice(prefix.length);
      const month = name.slice(0, 6);
      if (
        !url.startsWith(prefix) ||
        (name !== base &&
          (!/^20\d{2}(0[1-9]|1[0-2])$/.test(month) ||
            name !== month + "01-" + base ||
            month > asOf.slice(0, 7).replace("-", "")))
      )
        throw Error("Unexpected ANAC CSV archive for " + dataset);
      if (seen.has(name)) continue;
      seen.add(name);
      archives.push({ dataset, url, member: name.slice(0, -4) + ".csv" });
    }
    if (!seen.has(base)) throw Error("Missing base archive for " + dataset);
  }
  return archives.sort((a, b) => (a.url < b.url ? -1 : a.url > b.url ? 1 : 0));
}

function isPastDay(day: string, asOf: string) {
  if (!/^20\d\d-\d\d-\d\d$/.test(day) || day > asOf) return false;
  const value = new Date(day);
  return (
    Number.isFinite(value.getTime()) && value.toISOString().slice(0, 10) === day
  );
}

export async function scanExecutionCsv(
  source: Archive,
  input: AsyncIterable<string>,
  tracked: ReadonlySet<string>,
  asOf: string,
) {
  const records: Evidence[] = [];
  let cigIndex = -1;
  let width = 0;
  let rows = 0;
  let columns: [number, string][] = [];
  const parser = new DelimitedTextParser(";", (row) => {
    if (!width) {
      const header = row.map((v) => v.toLowerCase().trim());
      const required = (key: string) => {
        const i = header.indexOf(key);
        if (i < 0 || i !== header.lastIndexOf(key))
          throw Error("Missing or repeated ANAC column " + key);
        return i;
      };
      width = header.length;
      cigIndex = required("cig");
      columns = Object.entries(fields[source.dataset]).map(([key, kind]) => [
        required(key),
        kind,
      ]);
      return;
    }
    if (row.length === 1 && row[0] === "") return;
    if (row.length !== width)
      throw Error("Inconsistent columns in " + source.member);
    rows++;
    const cig = row[cigIndex].trim().toUpperCase();
    if (!tracked.has(cig)) return;
    for (const [index, kind] of columns) {
      const date = row[index].trim();
      if (isPastDay(date, asOf))
        records.push({ cig, kind, date, sourceArchiveUrl: source.url });
    }
  });
  let size = 0;
  for await (const chunk of input) {
    if (size === 0 && !chunk) continue;
    if (size + chunk.length > 300_000_000) throw Error("ANAC CSV too large");
    parser.push(size ? chunk : chunk.replace(/^\uFEFF/, ""));
    size += chunk.length;
  }
  parser.finish();
  if (!rows) throw Error("Empty " + source.member);
  return { rows, records };
}

// One observation per CIG, type and date. A later delta can repeat the base
// archive. Multiple actual suspensions, resumptions or SAL dates remain distinct.
export function reconcileExecution(
  events: Evidence[],
  awardDates: ReadonlyMap<string, string>,
) {
  const byCig = new Map<string, Map<string, Evidence>>();
  for (const e of events) {
    const list = byCig.get(e.cig) ?? new Map<string, Evidence>();
    const key = e.kind + "/" + e.date;
    const previous = list.get(key);
    if (!previous || period(previous) < period(e)) list.set(key, e);
    byCig.set(e.cig, list);
  }
  const records: Evidence[] = [];
  let withheld = 0;
  const withheldCigs = new Set<string>();
  for (const group of byCig.values()) {
    const all = [...group.values()];
    const distinct = new Set([
      "design",
      "signature",
      "start",
      "delivery",
      "completion",
      "earlyEnd",
    ]);
    for (const e of all) {
      const conflictingDates =
        distinct.has(e.kind) &&
        all.some((x) => x.kind === e.kind && x.date !== e.date);
      // Publication and notice of outcome can follow activity. Compare only
      // against the separate Aggiudicazioni award date when available.
      const awardDate = awardDates.get(e.cig);
      const beforeAward =
        e.kind !== "design" && awardDate && e.date < awardDate;
      const lateSignature =
        e.kind === "signature" &&
        all.some(
          (x) =>
            (x.kind === "completion" || x.kind === "earlyEnd") &&
            e.date > x.date,
        );
      const earlySal =
        e.kind === "progress" &&
        all.some((x) => x.kind === "start" && e.date < x.date);
      if (conflictingDates || beforeAward || lateSignature || earlySal) {
        withheld++;
        withheldCigs.add(e.cig);
        continue;
      }
      records.push(e);
    }
  }
  return {
    records: records.sort(
      (a, b) =>
        a.cig.localeCompare(b.cig) ||
        a.date.localeCompare(b.date) ||
        a.kind.localeCompare(b.kind),
    ),
    withheld,
    withheldCigs: [...withheldCigs].sort(),
  };
}

function period(e: Evidence) {
  return e.sourceArchiveUrl.match(/\/(\d{8})-/)?.[1] ?? "";
}
