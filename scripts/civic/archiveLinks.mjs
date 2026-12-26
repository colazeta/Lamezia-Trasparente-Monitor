// node scripts/civic/archiveLinks.mjs > indice.json
// Una riga per pubblicazione con CIG, non per acquisto. Nessuna inferenza da
// argomento, titolo o importo. I CUP si leggono solo nelle schede ANAC.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { reviewedCigs } from "./reviewedCigs.mjs";
import { requireSafeRegister } from "../albo-registro.mjs";

const paths = {
  albo: "data/public/albo/registro.json",
  anac: "data/public/contracts/anac-bdncp/latest.json",
  pnrr: "data/public/canonical/civic-snapshot.json",
};
const endpoint = "https://api.anticorruzione.it/apicig/1.0.0/getSmartCig/";
const isCup = (value) => typeof value === "string" && /^[A-Z]\d{2}[A-Z]\d{11}$/.test(value);
const codes = (values) => [...new Set(values)].sort();
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function timestamp(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value) ||
    !Number.isFinite(Date.parse(value)) ||
    !new Date(value).toISOString().startsWith(value.slice(0, 19))
  ) throw Error("Data di acquisizione non valida");
  return new Date(value).toISOString();
}

function add(index, key, value) {
  if (!index.has(key)) index.set(key, new Set());
  index.get(key).add(value);
}
function inverse(index) {
  return Object.fromEntries([...index.keys()].sort().map((key) => [key, codes(index.get(key))]));
}

// L'edizione comunale è un riscontro sul progetto, mai una fonte sostitutiva
// del CUP del contratto. Una scheda dubbia non basta per il rimando al PNRR.
function projectsOf(pnrr) {
  const projects = new Set();
  const exclude = new Set();
  const byNumber = new Map();
  if (pnrr) {
    if (pnrr.schema_version !== 4 || !Array.isArray(pnrr.projects)) {
      throw Error("Edizione PNRR non riconosciuta");
    }
    for (const project of pnrr.projects) {
      const { cup, opencup, verification_status } = project;
      if (!isCup(cup)) continue;
      if (projects.has(cup) || verification_status !== "official_municipal_project_page" ||
          (opencup?.cup != null && opencup.cup !== cup)) exclude.add(cup);
      projects.add(cup);
    }
    for (const cup of exclude) projects.delete(cup);
    for (const evidence of pnrr.albo_evidence ?? []) {
      if (evidence.public_visibility !== "publishable" || evidence.privacy_risk !== "low") continue;
      for (const cup of evidence.cups ?? []) add(byNumber, evidence.publication_number, cup);
    }
  }
  return { projects, byNumber };
}

function validatedCards(anac) {
  const details = anac?.cigDetails;
  if (anac?.schemaVersion !== "anac-bdncp-sync.v1" || details?.source !== endpoint ||
      !Array.isArray(details.records)) throw Error("Schede CIG non riconosciute");
  const cards = new Map();
  const dates = [];
  for (const card of details.records) {
    const { cig, cups, cancelled } = card;
    if (typeof cig !== "string" || !/^[A-Z0-9]{10}$/.test(cig)) throw Error("CIG non valido");
    const acquiredAt = timestamp(card.acquiredAt);
    dates.push(acquiredAt);
    // Due schede con lo stesso CIG rendono ambiguo il riferimento puntuale.
    // Mai scegliere l'ultima né scartare silenziosamente un CUP malformato.
    if (cards.has(cig) || cancelled ||
        (cups !== undefined && (!Array.isArray(cups) || !cups.length || !cups.every(isCup)))) {
      cards.set(cig, null);
    } else {
      cards.set(cig, { acquiredAt, cups: codes(cups ?? []) });
    }
  }
  dates.sort();
  return { cards, dates, details };
}

// The wider atlas also contains procedures without a publication in the
// current register. Reuse its card checks, including invalidated identities.
export function atlasCards(anac, links) {
  const { cards } = validatedCards(anac);
  const disputed = new Set(links.rows.filter(r => r.status === "conflict").map(r => r.cig));
  return [...cards].map(([cig, card]) => {
    const blocked = !card || disputed.has(cig);
    return {
      cig,
      status: blocked ? "conflict" : card.cups.length ? "linked" : "no-cup",
      cups: blocked ? [] : card.cups,
      acquiredAt: card?.acquiredAt,
      source: endpoint + cig,
    };
  });
}

export function buildArchiveLinks(albo, anac, pnrr, manifest) {
  const { observedAt } = requireSafeRegister(albo);
  const proofs = reviewedCigs(albo, manifest);
  const records = albo.records.map(r => proofs.has(r.number) ? { ...r, cig: proofs.get(r.number).cig } : r);
  const { projects, byNumber } = projectsOf(pnrr);
  const { cards, dates, details } = validatedCards(anac);
  // Se due pubblicazioni dello stesso CIG riportano indicazioni discordanti,
  // sospendere l'intero arco CIG → CUP, anche nella navigazione inversa.
  const disputed = new Set();
  for (const { number, cig } of records) {
    const proof = proofs.get(number);
    const known = byNumber.get(number);
    if (proof?.cup && cards.get(cig)?.cups.length && !cards.get(cig).cups.includes(proof.cup)) disputed.add(cig);
    const cups = cards.get(cig)?.cups;
    if (known && cups?.length &&
        (known.size !== cups.length || cups.some((cup) => !known.has(cup)))) disputed.add(cig);
  }
  const byCig = new Map();
  const byCup = new Map();
  const rows = [];
  for (const { number, start, end, topic, act, cig } of records) {
    if (!cig) continue;
    add(byCig, cig, number); // Il registro documenta questo riferimento anche senza scheda ANAC.
    const card = cards.get(cig);
    let status;
    if (card === undefined) status = "missing";
    else if (!card || disputed.has(cig)) status = "conflict";
    else if (!card.cups.length) status = "no-cup";
    else status = "linked";
    const cups = status === "linked" ? card.cups : [];
    for (const cup of cups) add(byCup, cup, cig);
    rows.push({
      number, start, end, topic: topic ?? null,
      ...(proofs.has(number) && { document: { sha256: proofs.get(number).sha256, page: proofs.get(number).page, determination: proofs.get(number).determination } }),
      act: act ? { number: act.number, date: act.date } : null,
      cig, cups, status, acquiredAt: card?.acquiredAt ?? null,
    });
  }
  rows.sort((a, b) => compare(b.start, a.start) ||
    Number(b.number.split("/")[1]) - Number(a.number.split("/")[1]) || compare(b.number, a.number));
  const count = (status) => rows.filter((row) => row.status === status).length;
  const withCup = count("linked");
  const withoutCup = count("no-cup");
  const pnrrCups = [...byCup.keys()].filter((cup) => projects.has(cup)).sort();
  return {
    schemaVersion: "archive-links.v1",
    sources: {
      albo: { path: paths.albo, observedAt: timestamp(observedAt) },
      // generatedAt riguarda il flusso aggregato, non le singole schede.
      anac: { path: paths.anac, from: dates[0] ?? null, observedAt: dates.at(-1) ?? null },
      ...(pnrr && { pnrr: { path: paths.pnrr, observedAt: timestamp(pnrr.metadata.materialized_at) } }),
    },
    coverage: {
      publications: records.length, withCig: rows.length, withCard: withCup + withoutCup,
      withCup, withoutCup, missingCard: count("missing"), conflicts: count("conflict"),
      cigs: byCig.size, cups: byCup.size, cards: details.records.length, pnrrCups: pnrrCups.length,
    },
    rows, byCig: inverse(byCig), byCup: inverse(byCup), pnrrCups,
  };
}

export function readArchiveLinks(register) {
  const read = (path) => JSON.parse(readFileSync(new URL("../../" + path, import.meta.url), "utf8"));
  return buildArchiveLinks(register ?? read(paths.albo), read(paths.anac), read(paths.pnrr).pnrr,
    read("data/public/albo/documents-manifest.json"));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.stdout.write(JSON.stringify(readArchiveLinks()) + "\n");
}
