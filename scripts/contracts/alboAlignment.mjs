// Run with tsx in an isolated checkout. No network except the explicit
// "cards" command. Keep registry facts separate from spatial review hints.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { municipalContractEvents } from "../../artifacts/lamezia-trasparente/src/lib/municipalContractEvents.ts";
import { buildStaticContractsDataset } from "../../artifacts/lamezia-trasparente/src/lib/staticContractsDataset.ts";
import { buildJourneys } from "../../artifacts/lamezia-trasparente/src/lib/buildJourneys.ts";
import { buildContractIndex } from "../../artifacts/lamezia-trasparente/src/lib/contractIndex.ts";
import { contractProcess } from "../../artifacts/lamezia-trasparente/src/lib/contractProcess.ts";
import { linkPnrrSpending } from "../../artifacts/lamezia-trasparente/src/lib/pnrrSpending.ts";
import { validateAnacBdncpSyncSnapshot } from "../../artifacts/lamezia-trasparente/src/lib/anacBdncpSync.ts";
import { validateAnacAuthorityDiscoverySnapshot } from "../../artifacts/lamezia-trasparente/src/lib/anacAuthorityDiscovery.ts";
import { collectDetails } from "./anacCigDetailsSync.ts";
import { requireSafeContractSnapshot } from "./alboCurrentContracts.mjs";

const root = new URL("../../", import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const save = (path, value) =>
  writeFileSync(new URL(path, root), JSON.stringify(value, null, 2) + "\n");
const file = (name) => "data/public/contracts/" + name + "/latest.json";
const get = (name) => read(file(name));
const count = (rows, fn) => rows.filter(fn).length;
const byCig = (rows) => new Map(rows.map((r) => [r.cig, r]));

// Overlay only normalised cards in the runner. Do not lose an earlier CUP
// on a partial response. Surface disagreements instead of silently switching.
async function cards() {
  const pending = read("pending.json");
  if (!pending) return;
  requireSafeContractSnapshot(pending);
  const db = get("anac-bdncp");
  const old = byCig(db.cigDetails?.records ?? []);
  const details = await collectDetails(
    pending.records.map((r) => r.cig),
    db.cigDetails,
    new Date().toISOString(),
  );
  const conflicts = [];
  for (const [i, row] of details.records.entries()) {
    const prev = old.get(row.cig);
    if (
      prev?.cups?.length &&
      [...prev.cups].sort().join() !== [...(row.cups ?? [])].sort().join()
    ) {
      conflicts.push(row.cig);
      details.records[i] = prev;
    }
  }
  save("card-conflicts.json", conflicts);
  const next = { ...db, cigDetails: details };
  validateAnacBdncpSyncSnapshot(next);
  if (JSON.stringify(db) !== JSON.stringify(next))
    save(file("anac-bdncp"), next);
}

export function facts() {
  const { albo, pnrr } = read("data/public/canonical/civic-snapshot.json");
  const snapshot = get("albo-current");
  const db = validateAnacBdncpSyncSnapshot(get("anac-bdncp"));
  const authority = validateAnacAuthorityDiscoverySnapshot(
    get("anac-authority"),
  );
  const awards = get("anac-awards"),
    execution = get("anac-execution");
  const data = buildStaticContractsDataset(
    albo,
    db,
    authority,
    municipalContractEvents(albo, snapshot),
  );
  const observation = buildJourneys(data, awards, execution, db.cigDetails);
  const { register } = buildContractIndex(data, observation, db.cigDetails);
  assert(data.coverage.unionInvariantSatisfied);
  assert.equal(register.albo.currentItems, snapshot.records.length);
  const contracts = byCig(data.contracts);
  assert.equal(contracts.size, data.contracts.length);
  assert.equal(new Set(data.contracts.map((r) => r.id)).size, contracts.size);
  const spending = linkPnrrSpending(
    pnrr.projects.map((p) => ({ ...p, key: p.cup })),
    observation.journeys,
    register.refs,
  );
  const profiles = byCig(db.cigDetails?.records ?? []);
  return snapshot.records.map(({ publicationNumber, cig, kind }) => {
    const contract = contracts.get(cig),
      journey = observation.journeys[cig],
      ref = register.refs[cig];
    assert(contract && ref && journey?.id === contract.id, "Missing contract");
    assert.equal(
      count(
        journey.acts ?? [],
        (a) => a.number === publicationNumber && a.provider === "jcitygov",
      ),
      1,
      "Missing or duplicate reference " + publicationNumber,
    );
    const { category, stage } = contractProcess(contract, journey, ref);
    const card = profiles.get(cig);
    const cup = journey.cup ?? null;
    return {
      publicationNumber,
      cig,
      kind,
      contractId: contract.id,
      category,
      stage,
      source: ref.source,
      cpv: ref.cpvCode ?? null,
      cardAt: card?.acquiredAt ?? null,
      awardRecord: awards.records.some((r) => r.cig === cig),
      executionRecords: count(execution.records, (r) => r.cig === cig),
      withheld: !!journey.withheld,
      discrepancies: ref.discrepancies?.length ?? 0,
      cup,
      cardCups: card?.cups ?? [],
      cancelled: !!card?.cancelled,
      pnrr: !!spending.get(cup)?.contracts.some((r) => r.cig === cig),
    };
  });
}

// Both aliases and explicit edges are part of the production atlas.
// No recursive traversal via sibling lots, sessions or a shared district.
export function reconcile(atlas, rows, signals = [], conflicts = []) {
  const nodes = new Map();
  for (const r of atlas.records)
    for (const id of [r.id, ...(r.aliases ?? [])]) {
      assert(!nodes.has(id), "Duplicate atlas key");
      nodes.set(id, r);
    }
  const codes = new Map(signals.map((s) => [s.publicationNumber, s]));
  const observations = new Map();
  for (const s of signals) {
    if (!observations.has(s.cig)) observations.set(s.cig, new Set());
    observations.get(s.cig).add(s.cup);
  }
  const related = new Set([
    "programma",
    "proposta",
    "consiglio",
    "commissione",
    "intervento",
    "delibera",
    "determina",
    "atto",
    "monitoraggio",
    "segnalazione",
    "tema",
  ]);
  const civic = atlas.records.filter((r) => related.has(r.kind));
  const archives = atlas.archiveIndex.references;
  const places = (r) =>
    r.placeIds.map((id) => {
      const e = r.placeEvidence?.[id],
        p = atlas.places[id];
      assert(
        p && e?.source?.url && r.placeConfidence[id],
        "Missing geographical evidence",
      );
      return {
        id,
        kind: p.kind,
        precision: p.precision,
        confidence: r.placeConfidence[id],
        method: e.method,
        via: e.via,
        source: e.source.url,
      };
    });
  return rows.map((row) => {
    const { publicationNumber, cig, cup } = row;
    const actId = "albo:albo-" + publicationNumber.replace("/", "-"),
      contractId = "contratto:" + cig;
    const act = nodes.get(actId),
      contract = nodes.get(contractId);
    assert(
      contract?.kind === "contratto" &&
        contract.href === "/contratti/" + row.contractId,
      "Missing dossier " + cig,
    );
    assert(
      act?.relations?.includes(contractId) &&
        contract.relations?.includes(actId),
      "Missing act edge " + publicationNumber,
    );
    const signal = codes.get(publicationNumber);
    assert(!signal || signal.cig === cig);
    const projectId = cup ? "progetto:" + cup : null;
    if (cup)
      assert(
        contract.relations.includes(projectId),
        "Missing project edge " + cig,
      );
    if (row.pnrr)
      assert(nodes.get(projectId)?.kind === "progetto", "Missing PNRR project");
    const distinct = new Set([
      ...(observations.get(cig) ?? []),
      ...row.cardCups,
      ...(cup ? [cup] : []),
    ]);
    const issues = [];
    if (
      conflicts.includes(cig) ||
      distinct.size > 1 ||
      distinct.has("ambiguous")
    )
      issues.push("cup_incoerente");
    if (row.discrepancies) issues.push("discordanza_fonti");
    if (row.cancelled) issues.push("cig_annullato");
    if (row.withheld) issues.push("limitato");
    if (
      act.relations.some(
        (id) => id.startsWith("contratto:") && id !== contractId,
      )
    )
      issues.push("atto_multicig");
    const blocked = issues.length > 0;
    if (!row.cardAt) issues.push("scheda_anac_assente");
    if (!cup && distinct.size) issues.push("cup_da_verificare");
    const actPlaces = blocked ? [] : places(act);
    const contractPlaces = blocked ? [] : places(contract);
    const local = new Set(
      [...actPlaces, ...contractPlaces]
        .filter(
          (p) =>
            p.confidence !== "bassa" &&
            ["strada", "edificio", "area", "microarea"].includes(p.kind),
        )
        .map((p) => p.id),
    );
    if (
      !actPlaces.length &&
      !contractPlaces.length &&
      !blocked &&
      contract.geoScope === "da_verificare"
    )
      issues.push("luogo_da_verificare");
    const references = [],
      candidates = [];
    if (!blocked) {
      const keys = new Set([
        act.id,
        ...(act.aliases ?? []),
        contractId,
        ...(cup ? [projectId] : []),
      ]);
      for (const r of civic) {
        if (r === act) continue;
        const via = (r.relations ?? []).filter((key) => keys.has(key));
        if (via.length)
          references.push({ id: r.id, kind: r.kind, via, href: r.href });
        else if (["programma", "proposta"].includes(r.kind)) {
          const shared = r.placeIds.filter(
            (id) => local.has(id) && r.placeConfidence[id] !== "bassa",
          );
          if (shared.length)
            candidates.push({ id: r.id, kind: r.kind, shared, href: r.href });
        }
      }
    }
    const codedArchives = blocked
      ? []
      : archives
          .filter(
            (r) =>
              (r.archive === "gare" && r.id === cig) ||
              (row.pnrr && r.archive === "pagamenti" && r.id === cup),
          )
          .map((r) => r.archive + ":" + r.id);
    return {
      ...row,
      actId,
      href: contract.href,
      alboCup: signal?.cup ?? null,
      pnrr: !blocked && row.pnrr,
      issues,
      blocked,
      actScope: act.geoScope,
      contractScope: contract.geoScope,
      actPlaces,
      contractPlaces,
      references,
      candidates,
      codedArchives,
    };
  });
}

function report() {
  const pending = read("pending.json");
  if (pending) requireSafeContractSnapshot(pending);
  const queue = new Map(
    (pending?.records ?? []).map((r) => [r.publicationNumber, r.cig]),
  );
  const atlas = read(
    "artifacts/lamezia-trasparente/public/data/atlante-civico.json",
  );
  for (const kind of ["programma", "proposta", "contratto", "progetto"])
    assert(
      atlas.records.some((r) => r.kind === kind),
      "Missing atlas module " + kind,
    );
  const rows = reconcile(
    atlas,
    facts(),
    read("cup-signals.json"),
    read("card-conflicts.json"),
  );
  const todo = rows.filter((r) => queue.get(r.publicationNumber) === r.cig);
  assert.equal(todo.length, queue.size);
  for (const r of rows) r.pending = queue.has(r.publicationNumber);
  function stats(list) {
    return [
      list.length,
      new Set(list.map((r) => r.cig)).size,
      count(list, (r) => r.cardAt),
      count(list, (r) => r.pnrr),
      count(list, (r) => r.actPlaces.length),
      count(list, (r) => r.contractPlaces.length),
      ...["programma", "proposta"].map((k) =>
        count(list, (r) => r.references.some((v) => v.kind === k)),
      ),
      count(list, (r) => r.candidates.length),
      count(list, (r) => r.blocked),
    ];
  }
  const message = [
    "### Controllo dei collegamenti · simulazione",
    "",
    "Determine | Atti | CIG | Scheda ANAC | Progetto portale PNRR | Luogo atto | Luogo fascicolo | Programma | Proposte | Indizi territoriali¹ | Sospese",
    "---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:",
    "In attesa | " + stats(todo).join(" | "),
    "Intero registro Albo | " + stats(rows).join(" | "),
    "",
    "Si contano atti salvo la colonna CIG. ¹ Almeno un confronto territoriale da verificare. Nessuna attestazione di attuazione, finanziamento o pagamento.",
    "",
  ].join("\n");
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, message);
  save("alignment.json", {
    schema: 1,
    base: process.env.GITHUB_SHA,
    atlas: atlas.version,
    sourceHash: atlas.sourceHash,
    rows,
  });
  if (todo.some((r) => r.blocked || !r.cardAt))
    console.warn(
      "::warning::Controllare le sospensioni e le schede ANAC mancanti in alignment.json",
    );
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === "cards") await cards();
  else if (process.argv[2] === "report") report();
  else throw Error("Expected cards or report");
}
