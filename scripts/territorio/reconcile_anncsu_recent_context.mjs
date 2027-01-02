/** Offline-only receipt builder. Supply the public AgID JSON and a baseline
 * atlas JSON; never persist or print individual accesses or coordinates. */
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  parseRegister,
  polyIndex,
  uniqueInterior,
} from "../../lib/civic-atlas/src/street-spatial.mjs";
const [sourcePath, atlasPath, verifiedAt] = process.argv.slice(2);
if (!sourcePath || !atlasPath || !/^\d{4}-\d{2}-\d{2}$/.test(verifiedAt ?? ""))
  throw Error(
    "Usage: node reconcile_anncsu_recent_context.mjs <anncsu.json> <baseline-atlas.json> <verified-date>",
  );
const root = new URL("../../", import.meta.url),
  read = (p) => readFileSync(new URL(p, root), "utf8"),
  sha = (s) => createHash("sha256").update(s).digest("hex");
const registerText = read("data/raw/geo/anncsu_lamezia_stradario_20260602.csv");
const microText = read(
  "artifacts/lamezia-trasparente/src/data/casa/micro.json",
);
const geometryText = read(
  "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
);
const reg = parseRegister(registerText),
  micro = JSON.parse(microText),
  census = JSON.parse(geometryText);
const raw = readFileSync(sourcePath),
  source = JSON.parse(raw),
  sourceSha = sha(raw);
if (
  sourceSha !== micro.sources.anncsuSha256 ||
  source._snapshot_date !== micro.audit.civicsDate ||
  source.punti.length !== source.kpi.n_civici ||
  !source._full ||
  micro.sources.displaySha256 !== sha(geometryText)
)
  throw Error("Source editions differ");
const atlas = JSON.parse(readFileSync(atlasPath, "utf8"));
const old = atlas.streetAreas,
  prior = new Set(
    old.associations
      .filter((x) => x.method !== "anncsu-recent-aggregate-context")
      .map((x) => x.odonymId),
  );
const unresolved = old.registeredIds.filter(
  (x) => atlas.places[x]?.kind === "strada" && !prior.has(x),
);
const names = new Map();
for (const [id, r] of reg)
  names.set(r.label, [...(names.get(r.label) || []), id]);
const points = new Map();
for (const p of source.punti)
  points.set(p.odo, [...(points.get(p.odo) || []), p]);
const oldAccesses = new Map();
for (const line of read("data/raw/geo/anncsu_lamezia_indirizzario_20260602.csv")
  .trim()
  .split(/\r?\n/)
  .slice(1)) {
  const p = line.split(";");
  if (p[0] !== "M208" || p[1] !== "079160") throw Error("wrong municipality");
  const key = JSON.stringify([p[10], p[11] || ""]);
  oldAccesses.set(p[2], [...(oldAccesses.get(p[2]) || []), key]);
}
const cp = census.features.map((f) =>
  polyIndex(
    f.geometry,
    f.properties.sezione_censimento_id,
    f.properties.istat_location_2021.loc21_id,
  ),
);
const dispositions = new Map(
  old.spatial.dispositions.map((x) => [x.odonymId, x.status]),
);
const strict = [],
  rejections = {};
let reviewed = 0;
const incr = (k) => (rejections[k] = (rejections[k] || 0) + 1);
for (const id of unresolved) {
  const r = reg.get(id.slice(7)),
    rows = micro.roads[r.label],
    newer = points.get(r.label) || [];
  if (names.get(r.label).length !== 1) {
    incr("ambiguous-name");
    continue;
  }
  if (!rows) {
    incr("no-aggregate");
    continue;
  }
  const n = rows.reduce((s, v) => s + v[2], 0);
  if (n < 3) {
    incr("limited-addresses");
    continue;
  }
  if (n !== r.count || n !== newer.length) {
    incr("nonmatching-edition-count");
    continue;
  }
  const allSecs = new Set(rows.map((v) => v[0])),
    allLocs = new Set(rows.map((v) => cp.find((p) => p.key === v[0])?.extra));
  if (
    allSecs.size > 1 &&
    (allLocs.size !== 1 || [...allLocs].some((k) => !k || k[6] === "4"))
  ) {
    incr("multiple-localities");
    continue;
  }
  reviewed++;
  const keys = newer.map((p) => JSON.stringify([String(p.civ), p.esp || ""])),
    previous = oldAccesses.get(id.slice(7)) || [];
  if (
    new Set(keys).size !== n ||
    new Set(previous).size !== n ||
    previous.length !== n ||
    keys.some((k) => !previous.includes(k))
  ) {
    incr("nonmatching-access-keys");
    continue;
  }
  const pp = new Map();
  for (const p of newer)
    if (Number.isFinite(p.lon) && Number.isFinite(p.lat))
      pp.set(`${p.lon.toFixed(6)},${p.lat.toFixed(6)}`, [p.lon, p.lat]);
  if (pp.size < 3) {
    incr("limited-positions");
    continue;
  }
  const hits = [...pp.values()].map(([x, y]) => uniqueInterior(cp, x, y));
  if (hits.some((p) => !p)) {
    incr("point-near-boundary-or-no-unique-polygon");
    continue;
  }
  const secs = new Set(hits.map((p) => p.key)),
    locs = new Set(hits.map((p) => p.extra));
  if (
    [...secs].some((s) => !allSecs.has(s)) ||
    [...allSecs].some((s) => !secs.has(s))
  ) {
    incr("aggregate-point-mismatch");
    continue;
  }
  const areas = [];
  if (secs.size === 1) areas.push("sez:" + [...secs][0]);
  if (locs.size === 1 && [...locs][0][6] !== "4")
    areas.push("loc:" + [...locs][0]);
  if (!areas.length || dispositions.get(id) !== "disconnected-positions") {
    incr("no-common-area-or-prior-status");
    continue;
  }
  strict.push({
    id,
    label: r.label,
    sourceAddresses: n,
    distinctPositions: pp.size,
    previousStatus: dispositions.get(id),
    aggregateSections: [...allSecs].sort(),
    areas,
    sameAccessKeys: n,
  });
}
const receipt = {
  schemaVersion: "anncsu-recent-context.v1",
  source: {
    url: micro.sources.anncsu,
    edition: source._snapshot_date,
    sha256: sourceSha,
    verifiedAt,
    licence: "https://creativecommons.org/licenses/by/4.0/",
  },
  inputs: {
    microSha256: sha(microText),
    censusGeometrySha256: sha(geometryText),
    registerSha256: sha(registerText),
  },
  baseline: {
    unresolvedRoads: unresolved.length,
    registeredRoads: old.coverage.roads,
    reviewedCandidates: reviewed,
    acceptedRoads: strict.length,
    acceptedAssociations: strict.reduce((n, r) => n + r.areas.length, 0),
    rejections,
  },
  entries: strict,
};
console.log(JSON.stringify(receipt, null, 2));
