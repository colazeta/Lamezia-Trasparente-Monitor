// Proiezione in sola lettura. Le identità appartengono all'Incarichimetro
// e all'Atlante. Non si creano nuove chiavi da denominazioni o indirizzi.
import { readFileSync } from "node:fs";

const SINGLE = "OPERATORE ECONOMICO MONOSOGGETTIVO";
const roles = new Set([SINGLE, "MANDATARIA", "MANDANTE", "CONSORZIO STABILE"]);
const licence = "https://creativecommons.org/licenses/by-sa/4.0/";
const operatorsSource = "https://dati.anticorruzione.it/opendata/dataset/aggiudicatari";
const atlasSource = "/data/atlante-civico.json";
const dateOk = (date) =>
  typeof date === "string" &&
  /^\d{4}-\d\d-\d\d$/.test(date) &&
  Number.isFinite(Date.parse(date)) &&
  new Date(date).toISOString().startsWith(date);
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function unique(rows, field = "cig") {
  const index = new Map();
  for (const row of rows) index.set(row[field], index.has(row[field]) ? null : row);
  return index;
}

// Stessa estrazione societaria già pubblicata da buildIncarichimetro.py.
// L'operatore compare nell'aggiudicazione, non necessariamente in esecuzione.
// Anche se l'estratto è più vecchio, verificare la stessa gara e data oggi.
function suppliersFor(cigs, { suppliers, awards, authority, anac, execution }) {
  const operatorsByCig = {};
  if (!suppliers || !awards || !authority || !anac || !execution)
    return { operatorsByCig, observedOn: null };
  if (
    awards.schemaVersion !== "anac-awards.v1" ||
    authority.schemaVersion !== "anac-authority-discovery.v1" ||
    anac.schemaVersion !== "anac-bdncp-sync.v1" ||
    execution.schemaVersion !== "anac-execution.v1" ||
    !Array.isArray(execution.withheldCigs) ||
    !dateOk(suppliers.checkedAt) ||
    suppliers.licenceUrl !== licence
  )
    throw Error("Fonti dell’Incarichimetro non riconosciute");
  const cards = unique(anac.cigDetails.records);
  const registry = unique(authority.records);
  const tenders = unique(anac.records);
  const decisions = unique(awards.records);
  const blocked = new Set(execution.withheldCigs);
  for (const e of execution.records) {
    if (e.kind !== "design" && e.date < decisions.get(e.cig)?.awardDate) blocked.add(e.cig);
  }
  const groups = new Map();
  for (const row of suppliers.records) {
    if (!groups.has(row.cig)) groups.set(row.cig, []);
    groups.get(row.cig).push(row);
  }
  for (const cig of cigs) {
    const card = cards.get(cig);
    const contract = registry.get(cig);
    const award = decisions.get(cig);
    const tender = tenders.get(cig);
    const group = groups.get(cig);
    if (
      !group ||
      !card ||
      card.cancelled ||
      tender === null ||
      blocked.has(cig) ||
      contract?.contractingAuthorityTaxId !== "00301390795" ||
      !contract.recordId ||
      contract.outcome !== "AGGIUDICATA" ||
      award?.outcome !== "AGGIUDICATA" ||
      !dateOk(award.awardDate) ||
      award.awardDate > suppliers.checkedAt ||
      [card, tender].some((r) => r?.outcome && r.outcome !== award.outcome)
    )
      continue;
    const seen = new Set();
    const rows = [];
    for (const { operatorKey: key, role, solo, date, tenderId } of group) {
      if (
        typeof key !== "string" ||
        !/^[0-9a-f]{32}$/.test(key) ||
        seen.has(key) ||
        !roles.has(role) ||
        typeof solo !== "boolean" ||
        (solo && (role !== SINGLE || group.length !== 1)) ||
        tenderId !== contract.recordId ||
        date !== award.awardDate
      )
        break;
      seen.add(key);
      rows.push({ key, role, solo, date });
    }
    // Non trasformare un raggruppamento dubbio in un singolo aggiudicatario.
    if (rows.length === group.length) operatorsByCig[cig] = rows.sort((a, b) => cmp(a.key, b.key));
  }
  return { operatorsByCig, observedOn: suppliers.checkedAt };
}

const labelOk = (s) => typeof s === "string" && s.trim() && !/[<>@\u0000-\u001f]/.test(s);
function geography(cigs, cups, { atlas, snapshotHash }) {
  const placesByCig = {},
    placesByCup = {},
    worksByCup = {};
  const available =
    !!snapshotHash &&
    atlas?.sourceHash === snapshotHash &&
    Array.isArray(atlas.records) &&
    !!atlas.places;
  const result = { atlas: available, placesByCig, placesByCup, worksByCup };
  if (!available) return result;
  const records = unique(atlas.records, "id");
  function places(kind, code, target) {
    const record = records.get(kind + ":" + code);
    if (record?.kind !== kind || record.geoScope !== "locale") return;
    const items = [];
    for (const id of [...new Set(record.placeIds)].sort()) {
      if (!/^(?:quartiere|anncsu|area|loc|edificio):[a-z0-9._-]+$/i.test(id)) continue;
      const place = atlas.places[id];
      const proof = record.placeEvidence?.[id];
      // Una menzione diretta non si propaga ad altri CUP o CIG dello stesso progetto.
      if (
        place?.id !== id ||
        !labelOk(place.label) ||
        record.placeConfidence?.[id] !== "alta" ||
        !proof?.source?.url ||
        proof.via ||
        !["testo", "documento"].includes(proof.method)
      )
        continue;
      items.push({ id, label: place.label, method: proof.method });
    }
    if (items.length) target[code] = items;
  }
  for (const cig of cigs) places("contratto", cig, placesByCig);
  for (const cup of cups) {
    places("progetto", cup, placesByCup);
    const work = records.get("intervento:piano:" + cup);
    if (
      work?.kind === "intervento" &&
      work.phase === "proposto" &&
      work.relations?.includes("progetto:" + cup) &&
      work.sources?.some((s) => s.url) &&
      labelOk(work.title)
    )
      worksByCup[cup] = { id: work.id, title: work.title };
  }
  return result;
}

export function buildEntities(links, sources) {
  const denied = new Set(
    links.rows.filter((r) => !["linked", "no-cup"].includes(r.status)).map((r) => r.cig),
  );
  const cigs = Object.keys(links.byCig)
    .filter((cig) => !denied.has(cig))
    .sort();
  const cups = Object.keys(links.byCup)
    .filter((cup) => links.byCup[cup].some((cig) => !denied.has(cig)))
    .sort();
  const suppliers = suppliersFor(cigs, sources);
  const geo = geography(cigs, cups, sources);
  const operators = Object.values(suppliers.operatorsByCig).flat();
  const places = [...Object.values(geo.placesByCig), ...Object.values(geo.placesByCup)].flat();
  return {
    schemaVersion: "civic-entities.v1",
    ...suppliers,
    ...geo,
    coverage: {
      operators: new Set(operators.map((r) => r.key)).size,
      cigsWithOperator: Object.keys(suppliers.operatorsByCig).length,
      places: new Set(places.map((p) => p.id)).size,
      works: Object.keys(geo.worksByCup).length,
    },
  };
}

export function readEntitySources() {
  const read = (path) =>
    JSON.parse(readFileSync(new URL("../../" + path, import.meta.url), "utf8"));
  const app = "artifacts/lamezia-trasparente/";
  const contracts = (name) => read("data/public/contracts/anac-" + name + "/latest.json");
  let atlas;
  try {
    atlas = read(app + "public" + atlasSource);
  } catch (error) {
    // Il controllo semantico può precedere la generazione dell'Atlante.
    if (error.code !== "ENOENT") throw error;
  }
  return {
    suppliers: read(app + "src/data/generated/incarichimetroAwards.json"),
    awards: contracts("awards"),
    authority: contracts("authority"),
    anac: contracts("bdncp"),
    execution: contracts("execution"),
    atlas,
    snapshotHash: atlas && read("data/public/canonical/civic-snapshot.json").body_hash,
  };
}

export function readEntities(links) {
  return buildEntities(links, readEntitySources());
}

// Apply the same award and revocation checks outside the Albo subset.
// Never silently reinstate an excluded or disputed CIG from that subset.
export function atlasAwardNodes(links, sources) {
  const { atlas, snapshotHash } = sources;
  if (!snapshotHash || atlas?.sourceHash !== snapshotHash) return [];
  const cigs = [...unique(atlas.records, "id").values()]
    .filter((r) => r?.kind === "contratto" && r.geoScope !== "limitato" &&
      /^contratto:[A-Z0-9]{10}$/.test(r.id))
    .map((r) => r.id.slice("contratto:".length))
    .filter((cig) => !Object.hasOwn(links.byCig, cig))
    .sort();
  const awards = suppliersFor(cigs, sources);
  return entityNodes({ ...awards, placesByCig: {}, placesByCup: {}, worksByCup: {} },
    "/data/atlante-civico.jsonld");
}

const ref = (id) => ({ "@id": id });
const record = (id) => ref("/temi?rif=" + encodeURIComponent(id));
const place = (id) => ref("/temi?luogo=" + encodeURIComponent(id));
const operator = (key) => ref("/incarichimetro?fornitore=" + key);
function entity(iri, type, id, source) {
  return { ...iri, "@type": type, "dct:identifier": id, "prov:wasDerivedFrom": ref(source) };
}

// L'atto, il contratto e il progetto sono già definiti nel grafo del registro.
// Per ciascun identificativo stabile emettere un solo nodo più le evidenze.
export function entityNodes(entities, resource = "/data/albo-registro.jsonld") {
  if (!entities) return [];
  const nodes = new Map();
  const add = (node) => nodes.set(node["@id"], node);
  for (const [cig, rows] of Object.entries(entities.operatorsByCig)) {
    for (const { key, role, date } of rows) {
      const supplier = operator(key);
      add({
        ...entity(supplier, "lt:EconomicOperator", key, operatorsSource),
        "dct:license": ref(licence),
      });
      add({
        ...entity(
          ref(resource + "#aggiudicatario-" + cig + "-" + key),
          "schema:Role",
          "aggiudicatario:" + cig + ":" + key,
          operatorsSource,
        ),
        "schema:roleName": role,
        "dct:date": date,
        "dct:license": ref(licence),
        "schema:about": supplier,
        "dct:relation": record("contratto:" + cig),
      });
    }
  }
  for (const [kind, index] of [
    ["contratto", entities.placesByCig],
    ["progetto", entities.placesByCup],
  ]) {
    for (const [code, rows] of Object.entries(index)) {
      const subject = kind + ":" + code;
      for (const { id, label, method } of rows) {
        add({ ...entity(place(id), "lt:PlaceIdentity", id, atlasSource), "dct:title": label });
        const proof = "menzione:" + subject + ":" + id;
        add({
          ...entity(
            ref("/data/albo-registro.jsonld#" + encodeURIComponent(proof)),
            "lt:LocationEvidence",
            proof,
            atlasSource,
          ),
          "schema:about": place(id),
          "dct:relation": record(subject),
          "schema:value": "alta",
          "dct:type": method,
        });
      }
    }
  }
  for (const [cup, { id, title }] of Object.entries(entities.worksByCup)) {
    add({
      ...entity(record(id), "lt:PlannedPublicWork", id, atlasSource),
      "dct:title": title,
      "dct:type": "proposto",
      "dct:relation": record("progetto:" + cup),
    });
  }
  return [...nodes.values()];
}
