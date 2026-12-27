// The new Albo is a rolling window. Keep observations when listings expire.
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { acquireDelibere, OFFICIAL_URL } from "./albo-jcitygov-current.mjs";

const output = new URL(
  "../data/public/albo/delibere-jcitygov.json",
  import.meta.url,
);
const fields = "actDate end number observedOn organ registration start";
const exact = (obj, keys) =>
  obj && typeof obj === "object" && Object.keys(obj).sort().join(" ") === keys;
const day = (s) =>
  typeof s === "string" &&
  /^20\d\d-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
const key = (r) => [r.organ, r.actDate.slice(0, 4), r.number].join("/");
const fail = () => {
  throw new Error("invalid-delibere-index");
};

function check(r) {
  if (
    !exact(r, fields) ||
    !["giunta", "consiglio"].includes(r.organ) ||
    typeof r.number !== "string" ||
    !/^[1-9]\d{0,6}$/.test(r.number) ||
    typeof r.registration !== "string" ||
    !/^20\d\d\/[1-9]\d{0,9}$/.test(r.registration) ||
    ![r.actDate, r.start, r.end, r.observedOn].every(day) ||
    r.actDate > r.start ||
    r.start > r.observedOn ||
    r.observedOn > r.end ||
    r.start < "2026-10-12" ||
    !r.registration.startsWith(r.start.slice(0, 4))
  )
    fail();
}

export function requireSafeIndex(index) {
  if (
    !exact(index, "officialUrl records schemaVersion") ||
    index.schemaVersion !== 1 ||
    index.officialUrl !== OFFICIAL_URL ||
    !Array.isArray(index.records)
  )
    fail();
  const acts = new Set(),
    registrations = new Set();
  for (const r of index.records) {
    check(r);
    if (acts.has(key(r)) || registrations.has(r.registration)) fail();
    acts.add(key(r));
    registrations.add(r.registration);
  }
  return index;
}

export function appendObserved(index, incoming) {
  const { records } = requireSafeIndex(index);
  const known = new Map(records.map((r) => [key(r), r]));
  for (const r of incoming) {
    check(r);
    const previous = known.get(key(r));
    if (!previous) known.set(key(r), r);
    // A reissue or corrected date needs review. Do not silently overwrite
    // history or treat repeated observations as new decisions.
    else if (
      ["registration", "actDate", "start", "end"].some(
        (k) => previous[k] !== r[k],
      )
    )
      fail();
  }
  if (known.size === records.length) return index;
  return requireSafeIndex({
    ...index,
    records: [...known.values()].sort(
      (a, b) =>
        a.actDate.localeCompare(b.actDate) ||
        a.organ.localeCompare(b.organ) ||
        Number(a.number) - Number(b.number),
    ),
  });
}

async function run(args) {
  if (
    args.length > 1 ||
    (args.length && !["--validate", "--check"].includes(args[0]))
  )
    fail();
  const prior = requireSafeIndex(JSON.parse(await readFile(output, "utf8")));
  if (args[0] === "--validate") return;
  const next = appendObserved(prior, await acquireDelibere());
  if (next !== prior && !args.length) {
    const tmp = new URL(randomUUID() + ".tmp", output);
    try {
      await writeFile(tmp, JSON.stringify(next, null, 2) + "\n", {
        flag: "wx",
      });
      await rename(tmp, output);
    } finally {
      await rm(tmp, { force: true });
    }
  }
  console.log(
    JSON.stringify({
      total: next.records.length,
      added: next.records.length - prior.records.length,
    }),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  run(process.argv.slice(2)).catch(() => {
    console.error(
      "Delibere non aggiornate. Verificare fonte e coerenza degli estremi.",
    );
    process.exitCode = 1;
  });
}
