import { appendFile, readFile, writeFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { fileURLToPath } from "node:url";
import {
  collect,
  requireSafeContractSnapshot,
} from "./alboCurrentContracts.mjs";

// Carry only pending references across runs. Approval may have incorporated
// some of them independently. Never replace an entry with a conflicting one.
export function reviewBase(published, previous) {
  requireSafeContractSnapshot(published);
  if (previous === null) return published;
  requireSafeContractSnapshot(previous);
  const rows = new Map(published.records.map((r) => [r.publicationNumber, r]));
  for (const row of previous.records) {
    const known = rows.get(row.publicationNumber);
    if (known && !isDeepStrictEqual(row, known)) throw Error("conflict");
    rows.set(row.publicationNumber, row);
  }
  if (rows.size === published.records.length) return published;
  const combined = {
    ...published,
    observedAt: [published.observedAt, previous.observedAt].sort().at(-1),
    records: [...rows.values()].sort(
      (a, b) =>
        b.publicationDate.localeCompare(a.publicationDate) ||
        b.publicationNumber.localeCompare(a.publicationNumber, "it", {
          numeric: true,
        }),
    ),
  };
  requireSafeContractSnapshot(combined);
  return combined;
}

export function reviewDelta(published, base, candidate) {
  requireSafeContractSnapshot(candidate);
  const map = new Map(candidate.records.map((r) => [r.publicationNumber, r]));
  for (const row of base.records) {
    if (!isDeepStrictEqual(map.get(row.publicationNumber), row))
      throw Error("lost reference");
  }
  const publishedIds = new Set(
    published.records.map((r) => r.publicationNumber),
  );
  const pending = candidate.records.filter(
    (r) => !publishedIds.has(r.publicationNumber),
  );
  return {
    added: candidate.records.length - base.records.length,
    pending: pending.length,
    cigs: new Set(pending.map((r) => r.cig)).size,
    snapshot: pending.length ? { ...candidate, records: pending } : null,
  };
}

export function reviewSignals(records, previous, active) {
  const saved = new Map(
    previous.map(({ publicationNumber, cig, cup }) => [
      publicationNumber,
      { cig, cup },
    ]),
  );
  if (saved.size !== previous.length) throw Error("duplicate signal");
  return records.flatMap(({ publicationNumber, cig }) => {
    const prior = saved.get(publicationNumber);
    if (
      prior &&
      (prior.cig !== cig ||
        (prior.cup !== "ambiguous" &&
          (typeof prior.cup !== "string" ||
            !/^[A-Z]\d{2}[A-Z]\d{11}$/.test(prior.cup))))
    )
      throw Error("invalid signal");
    let cup = prior?.cup;
    if (active.has(publicationNumber)) {
      const current = active.get(publicationNumber);
      cup = cup && current !== cup ? "ambiguous" : current;
    }
    return cup ? [{ publicationNumber, cig, cup }] : [];
  });
}

async function run() {
  const file = new URL(
    "../../data/public/contracts/albo-current/latest.json",
    import.meta.url,
  );
  const read = async (path) => JSON.parse(await readFile(path, "utf8"));
  const published = await read(file);
  const prev = process.argv[2] ? await read(process.argv[2]) : null;
  const base = reviewBase(published, prev);
  const active = new Map();
  const result = await collect(base, fetch, undefined, active);
  const oldSignals = process.argv[3] ? await read(process.argv[3]) : [];
  await writeFile(
    "cup-signals.json",
    JSON.stringify(reviewSignals(result.records, oldSignals, active), null, 2) +
      "\n",
    { flag: "wx" },
  );
  const { added, pending, cigs, snapshot } = reviewDelta(
    published,
    base,
    result,
  );
  // Files remain in the runner. A release always requires separate approval.
  await writeFile("pending.json", JSON.stringify(snapshot, null, 2) + "\n", {
    flag: "wx",
  });
  if (pending) await writeFile(file, JSON.stringify(result, null, 2) + "\n");
  const message =
    [
      "### Contratti dall’Albo comunale",
      "Controllo del " +
        new Date().toISOString() +
        " · base " +
        process.env.GITHUB_SHA,
      "",
      "Nuove determine rispetto al controllo precedente | In attesa | CIG distinti in attesa",
      "---: | ---: | ---:",
      [added, pending, cigs].join(" | "),
      "",
      "Dati da verificare. Nessuna pubblicazione automatica.",
    ].join("\n") + "\n";
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY)
    await appendFile(process.env.GITHUB_STEP_SUMMARY, message);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  run().catch(() => {
    console.error(
      "Acquisizione incompleta o incoerente. Conservare il precedente registro.",
    );
    process.exitCode = 1;
  });
}
