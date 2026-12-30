import { iri, ref } from "./jsonld";
import { publicLink } from "./index";
import type { CivicIndex, CivicRecord } from "./types";
import {
  append,
  connectKnowledge,
  has,
  targets,
  type GraphWriter,
  type Knowledge,
  type Node,
} from "./knowledge-links";

type Graph = { "@graph": Node[]; "@context": Record<string, unknown> };
type Session = {
  id: string;
  kind: "commission" | "council";
  title: string;
  evidence?: {
    noticeId: string;
    publicationNumber: string;
    source: string;
    review: string;
  };
};
export type Sources = {
  register: Graph;
  awards: Node[];
  sessions: Session[];
  events: {
    id: string;
    title: string;
    category: string;
    start: string;
    status?: string;
    sources: string[];
  }[];
  threads: { proposal: string; id: string; label: string }[];
  cards: {
    cig: string;
    cups: string[];
    status: string;
    source: string;
    acquiredAt?: string;
  }[];
  acts: { id: string; cig: string; cup: string; page: number }[];
  knowledge?: Knowledge;
};

const reference = (key: string) => ref(key)["@id"];
const values = (v: unknown): unknown[] =>
  v == null ? [] : Array.isArray(v) ? v : [v];
const route = (id: string) => "/convocazioni/" + encodeURIComponent(id);


// Two exports can describe the very same IRI. Only accept matching identities
// and compatible types. A source must never overwrite a conflicting assertion.
function combine(a: Node, b: Node) {
  if (
    !a["dct:identifier"] ||
    a["dct:identifier"] !== b["dct:identifier"] ||
    (b["@type"] && !has(a, String(b["@type"])))
  )
    throw Error("Incompatible identity " + a["@id"]);
  for (const [k, v] of Object.entries(b)) {
    if (k === "@id" || k === "@type") continue;
    if (a[k] == null) a[k] = v;
    else if (
      ["prov:wasDerivedFrom", "dct:relation", "dct:isReferencedBy"].includes(k)
    ) {
      for (const id of targets(b, k)) append(a, k, id);
    } else if (JSON.stringify(a[k]) !== JSON.stringify(v))
      throw Error("Conflicting " + k + " on " + a["@id"]);
  }
}

function publicationId(key: string) {
  const match = /^albo:albo-(\d{4})-(\d+)$/.exec(key);
  return match && "/albo/albo-" + match[1] + "-" + match[2];
}

const directPlaces = (r: CivicRecord) =>
  r.placeIds.filter((id) => {
    const proof = r.placeEvidence?.[id];
    return proof && !proof.via && ["testo", "documento"].includes(proof.method);
  });


function connectArchives(
  { nodes, add, get }: GraphWriter,
  data: CivicIndex,
  canonical: Map<string, string>,
  events: Sources["events"],
) {
  const appointments = new Map(events.map((e) => [e.id, e]));
  if (appointments.size !== events.length)
    throw Error("Duplicate appointment ID");
  for (const a of data.archiveIndex?.references ?? []) {
    const key = a.archive + ":" + a.id;
    const entry = iri("archivio", key);
    function link(id: string) {
      append(get(entry), "schema:about", id);
      append(get(id), "dct:isReferencedBy", entry);
    }
    if (a.archive === "gare" || a.archive === "pagamenti") {
      const code = (a.archive === "gare" ? "contratto:" : "progetto:") + a.id;
      const id = canonical.get(code);
      if (!id) throw Error("Missing archive record " + code);
      link(id);
      continue;
    }
    if (a.archive === "storie") {
      const memory = "/calendario-civico?storia=" + encodeURIComponent(a.id);
      if (nodes.has(memory) && has(get(memory), "lt:CivicMemory")) link(memory);
      continue;
    }
    if (a.archive !== "eventi" && a.archive !== "serie") continue;
    if (!a.source || !publicLink(a.source) || !publicLink(a.href))
      throw Error("Missing archive provenance " + key);
    const item = add({
      "@id": a.href,
      "@type":
        a.archive === "eventi" ? "lt:PublicEvent" : "lt:ObservationSeries",
      "dct:identifier": key,
      "dct:title": a.title,
      "prov:wasDerivedFrom": { "@id": a.source },
    });
    link(a.href);
    if (a.archive === "serie") {
      for (const place of a.links.filter((p) => p.method === "serie")) {
        const id = iri("luogo", place.id);
        append(item, "dct:spatial", id);
        append(get(id), "dct:isReferencedBy", a.href);
      }
      continue;
    }
    const e = appointments.get(a.id);
    if (
      !e ||
      !e.category ||
      !e.start ||
      e.status === "cancelled" ||
      e.status === "postponed" ||
      !e.sources.includes(a.source)
    )
      throw Error("Inconsistent appointment " + key);
    item["dct:title"] = e.title;
    item["schema:startDate"] = e.start;
    const category =
      "/data/atlante-civico.jsonld#categoria-evento-" +
      encodeURIComponent(e.category);
    if (!nodes.has(category))
      add({
        "@id": category,
        "@type": ["lt:TaxonomyConcept", "skos:Concept"],
        "skos:prefLabel": e.category,
        "dct:identifier": "categoria-evento:" + e.category,
        "prov:wasDerivedFrom": { "@id": "/vivere-lamezia" },
      });
    append(item, "lt:hasEventCategory", category);
    append(get(category), "dct:isReferencedBy", a.href);
    // Area and address matches describe context, never the programmed venue.
    for (const place of a.links.filter((p) => p.method === "sede")) {
      const id = iri("luogo", place.id);
      if (has(get(id), "lt:Street") || has(get(id), "lt:RegisteredOdonym"))
        continue;
      append(item, "lt:takesPlaceIn", id);
      append(get(id), "dct:isReferencedBy", a.href);
    }
  }
}

function connectInstitutions(
  { nodes, add, get }: GraphWriter,
  inputs: Sources,
  canonical: Map<string, string>,
) {
  const sessions = new Map<string, string>();
  const notices = new Map<string, string>();
  const noticeNumbers = new Map<string, string>();
  for (const s of inputs.sessions) {
    const source = s.evidence;
    const id = route(s.id);
    const editorial = !source || source.review === "official_metadata_only";
    if (source && !publicLink(source.source))
      throw Error("Unsafe session source " + s.id);
    const session = add({
      "@id": id,
      "@type": editorial ? "schema:Collection" : "lt:InstitutionalSession",
      "dct:identifier": "seduta:" + s.id,
      "dct:title": s.title,
      "dct:type": editorial ? "editoriale" : source.review,
      "prov:wasDerivedFrom": source ? [{ "@id": source.source }] : [],
    });
    sessions.set("seduta:" + s.id, id);
    // A later decision can document a sitting without ever announcing it.
    if (!source || source.review !== "reviewed_against_official_attachment")
      continue;
    const { noticeId, publicationNumber } = source;
    if (
      !noticeId ||
      !publicationNumber ||
      (noticeNumbers.has(noticeId) &&
        noticeNumbers.get(noticeId) !== publicationNumber)
    )
      throw Error("Ambiguous notice " + noticeId);
    noticeNumbers.set(noticeId, publicationNumber);
    const key = "albo:" + noticeId;
    const notice = reference(key) + "#convocazione";
    if (!notices.has(key)) {
      notices.set(key, notice);
      add({
        "@id": notice,
        "@type": "lt:DocumentResource",
        "dct:identifier": "convocazione:" + noticeId,
        "dct:title": "Convocazione n. " + publicationNumber,
        "lt:subjectKind": "entity",
        "lt:domainType": "document.document",
      });
    }
    const document = get(notice);
    append(document, "prov:wasDerivedFrom", source.source);
    append(session, "lt:hasSessionDocument", notice);
    append(document, "dct:isReferencedBy", id);
    // jCity detail IDs and publication numbers are different namespaces.
    // Accept a register link only with the full number and matching organ.
    if (!/^\d{4}\/\d+$/.test(publicationNumber)) continue;
    const pub = nodes.get("/albo/albo-" + publicationNumber.replace("/", "-"));
    const organ = s.kind === "commission" ? "commissione" : "consiglio";
    if (
      !pub ||
      !has(pub, "lt:PublicationEvent") ||
      !targets(pub, "lt:hasPublicationType").includes(
        "/data/albo-registro.jsonld#tipo-convocazione-" + organ,
      )
    )
      continue;
    append(session, "lt:isAnnouncedBy", pub["@id"]);
    append(pub, "dct:relation", id);
    append(document, "dct:source", pub["@id"]);
    document["schema:url"] = { "@id": pub["@id"] };
    append(pub, "dct:isReferencedBy", notice);
  }
  const threads = new Set<string>();
  for (const t of inputs.threads) {
    const member = canonical.get("proposta:" + t.proposal);
    const key = "filone:" + t.id;
    if (!member || !t.id || !t.label) continue;
    const id = reference(key);
    if (!threads.has(key)) {
      add({
        "@id": id,
        "@type": ["lt:ProposalThread", "schema:Collection"],
        "dct:identifier": key,
        "dct:title": [],
      });
      threads.add(key);
    }
    const group = get(id);
    const labels = group["dct:title"] as string[];
    if (!labels.includes(t.label)) labels.push(t.label);
    append(group, "prov:wasDerivedFrom", member);
  }

  return { sessions, notices, threads };
}

function projectEvidence(
  { nodes, add, get }: GraphWriter,
  data: CivicIndex,
  inputs: Sources,
  canonical: Map<string, string>,
) {
  const cards = new Map(inputs.cards.map((c) => [c.cig, c]));
  if (cards.size !== inputs.cards.length)
    throw Error("Duplicate validated card");
  const documented = new Map<string, string>();
  for (const r of data.records) {
    // Only public CIG and CUP already present together. A scope restriction
    // excludes location, title, operators and PDF enrichment for this record.
    if (r.kind !== "contratto") continue;
    const cig = r.id.slice("contratto:".length);
    const card = cards.get(cig);
    if (!card || card.status === "conflict") continue;
    const proofs =
      r.geoScope === "limitato"
        ? []
        : inputs.acts.filter(
            (a) =>
              a.cig === cig &&
              r.relations?.includes(a.id) &&
              canonical.has(a.id),
          );
    const known = new Set(proofs.map((a) => a.cup));
    if (
      card.status === "linked" &&
      [...known].some((cup) => !card.cups.includes(cup))
    ) {
      cards.set(cig, { ...card, cups: [], status: "conflict" });
      continue;
    }
    for (const key of r.relations ?? []) {
      if (!/^progetto:[A-Z]\d{2}[A-Z]\d{11}$/.test(key)) continue;
      const cup = key.slice(9);
      const confirmed = card.status === "linked" && card.cups.includes(cup);
      const reviewed =
        card.status === "no-cup" && known.size === 1 && known.has(cup);
      if (!confirmed && !reviewed) continue;
      const id = reference(key);
      const project =
        nodes.get(id) ??
        add({
          "@id": id,
          "@type": "lt:PublicProject",
          "lt:subjectKind": "entity",
          "lt:domainType": "project.project",
          "dct:identifier": cup,
        });
      if (!has(project, "lt:PublicProject"))
        throw Error("Invalid project " + key);
      if (confirmed) {
        if (!publicLink(card.source))
          throw Error("Unsafe project evidence " + key);
        append(project, "prov:wasDerivedFrom", card.source);
      } else {
        documented.set(r.id, key);
        for (const a of proofs)
          append(project, "prov:wasDerivedFrom", canonical.get(a.id)!);
      }
      const source = confirmed ? card.source : canonical.get(proofs[0].id)!;
      const assertion = {
        "@type": "lt:EvidenceBackedRelation",
        "dct:identifier": "cig-cup:" + cig + ":" + cup,
        "dct:type": confirmed ? "ANAC" : "determina",
        "schema:about": { "@id": id },
        "prov:wasDerivedFrom": { "@id": source },
        ...(confirmed
          ? { "dct:modified": card.acquiredAt }
          : { "schema:pagination": String(proofs[0].page) }),
      };
      const record = get(reference(r.id));
      record["schema:hasPart"] = [
        ...values(record["schema:hasPart"]),
        assertion,
      ];
    }
  }

  // Apply the same decision to existing register edges and new references.
  // A publication can still cite a CIG even if its CUP was withdrawn.
  function accepts(cigKey: string, cupKey: string) {
    const card = cards.get(cigKey.slice("contratto:".length));
    return (
      documented.get(cigKey) === cupKey ||
      (card?.status === "linked" &&
        card.cups.includes(cupKey.slice("progetto:".length)))
    );
  }
  const cigPrefix = reference("contratto:"),
    cupPrefix = reference("progetto:");
  for (const [id, node] of nodes) {
    const project = id.startsWith(cupPrefix);
    if (!project && !id.startsWith(cigPrefix)) continue;
    const prefix = project ? cigPrefix : cupPrefix;
    const rejected = (target: string) => {
      if (!target.startsWith(prefix)) return false;
      const cig = (project ? target : id).slice(cigPrefix.length);
      const cup = (project ? id : target).slice(cupPrefix.length);
      return !accepts("contratto:" + cig, "progetto:" + cup);
    };
    for (const property of [
      "dct:relation",
      "dct:references",
      "dct:isReferencedBy",
      "prov:wasDerivedFrom",
    ]) {
      const refs = targets(node, property);
      if (!refs.some(rejected)) continue;
      const keep = refs.filter((target) => !rejected(target));
      if (keep.length)
        node[property] = keep.map((target) => ({ "@id": target }));
      else delete node[property];
      // The register can introduce a project solely on the strength of the
      // suspended edge. Do not retain it without any independent evidence.
      if (project && property === "prov:wasDerivedFrom" && !keep.length)
        nodes.delete(id);
    }
  }
  return accepts;
}

// An Albo publication is not an act. Preserve both public IRIs and connect
// the descriptions only when the municipality, kind, date and source agree.
function linkDecisions({ nodes, get }: GraphWriter, data: CivicIndex) {
  const register = new Map<
    string,
    { node: Node; key: string; kind: string; number: string; date: string }
  >();
  const groups = new Map<string, Set<string>>();
  const repeated: { identifier: string; publications: string[] }[] = [];
  for (const pub of nodes.values()) {
    if (!has(pub, "lt:PublicationEvent")) continue;
    const ids = targets(pub, "lt:publishesAdministrativeDecision");
    if (ids.length !== 1) continue;
    const act = get(ids[0]);
    const key = String(act["dct:identifier"]);
    const match =
      /^comune-lamezia-terme:([^:]+):([^:]+):(\d+):(\d{4}-\d{2}-\d{2})$/.exec(
        key,
      );
    if (!match || !has(act, "lt:AdministrativeDecision")) continue;
    const [, kind, office, number, date] = match;
    if (
      !targets(pub, "lt:hasPublicationType").includes(
        "/data/albo-registro.jsonld#tipo-" + kind,
      ) ||
      (act["dct:date"] as EntryDate)?.["@value"] !== date
    )
      continue;
    register.set(pub["@id"], { node: act, key, kind, number, date });
    // Without an office, identical numbers in two publications are insufficient.
    if (
      office === "ufficio-non-indicato" ||
      !targets(act, "dct:creator").includes(
        "/data/albo-registro.jsonld#ufficio-" + office,
      )
    )
      continue;
    const publications = groups.get(key) ?? new Set<string>();
    publications.add(pub["@id"]);
    groups.set(key, publications);
  }
  for (const [identifier, group] of groups) {
    if (group.size < 2) continue;
    const publications = [...group].sort();
    repeated.push({ identifier, publications });
    for (const p of publications) {
      const current = register.get(p)!.node;
      for (const q of publications)
        if (q !== p)
          append(current, "dct:relation", register.get(q)!.node["@id"]);
    }
  }
  let decisions = 0,
    descriptions = 0;
  for (const row of data.records) {
    if (!["delibera", "determina", "atto"].includes(row.kind)) continue;
    const record = get(reference(row.id));
    const matches = targets(record, "dct:source").flatMap(
      (id) => register.get(id) ?? [],
    );
    if (matches.length !== 1) continue;
    const { node, kind, number, date, key } = matches[0];
    if (row.date !== date) continue;
    if (row.kind === "delibera") {
      const organ = /^delibera-(giunta|consiglio)$/.exec(kind)?.[1];
      if (
        !organ ||
        ![row.id, ...(row.aliases ?? [])].includes(
          ["delibera", organ, date.slice(0, 4), number].join(":"),
        )
      )
        continue;
      append(record, "dct:relation", node["@id"]);
      append(node, "dct:relation", record["@id"]);
      record["schema:identifier"] = [
        ...new Set([...values(record["schema:identifier"]), key]),
      ];
      decisions++;
    } else {
      if (
        row.kind === "determina"
          ? kind !== "determina"
          : !["decreto", "ordinanza"].includes(kind)
      )
        continue;
      append(record, "schema:about", node["@id"]);
      append(node, "dct:isReferencedBy", record["@id"]);
      descriptions++;
    }
  }
  return { decisions, descriptions, repeated };
}
type EntryDate = { "@value"?: string };

// Resolve references from the edition in memory. The public search index,
// territorial weights and original archive records are never mutated.
export function connectAtlas(base: Graph, data: CivicIndex, inputs: Sources) {
  const nodes = new Map<string, Node>();
  function add(node: Node) {
    if (!node["@id"] || nodes.has(node["@id"]))
      throw Error("Duplicate graph IRI " + node["@id"]);
    nodes.set(node["@id"], node);
    return node;
  }
  function get(id: string) {
    const n = nodes.get(id);
    if (!n) throw Error("Unknown graph endpoint " + id);
    return n;
  }
  const canonical = new Map<string, string>();
  for (const row of data.records) {
    for (const key of [row.id, ...(row.aliases ?? [])]) {
      if (canonical.has(key)) throw Error("Ambiguous identifier " + key);
      canonical.set(key, reference(row.id));
    }
  }
  for (const n of base["@graph"]) add({ ...n });
  // Rebuild only the record references below, after reconciliation.
  for (const row of data.records) delete get(reference(row.id))["dct:relation"];
  for (const key of ["@base", "lt", "dct", "prov", "schema", "skos"])
    if (inputs.register["@context"][key] !== base["@context"][key])
      throw Error("Incompatible context " + key);
  for (const source of [inputs.register["@graph"], inputs.awards]) {
    const seen = new Set<string>();
    for (const raw of source) {
      const id = raw["@id"];
      if (seen.has(id)) throw Error("Repeated archive IRI " + id);
      seen.add(id);
      const n = { ...raw };
      // The register's date coercions cannot be applied to partial atlas dates.
      for (const key of ["dct:issued", "dct:modified", "dct:date"]) {
        if (typeof n[key] === "string")
          n[key] = {
            "@value": n[key],
            "@type": key === "dct:modified" ? "xsd:dateTime" : "xsd:date",
          };
      }
      const prior = nodes.get(id);
      if (prior) combine(prior, n);
      else add(n);
    }
  }

  const writer = { nodes, add, get };
  const { sessions, notices, threads } = connectInstitutions(
    writer,
    inputs,
    canonical,
  );
  const acceptsProject = projectEvidence(writer, data, inputs, canonical);

  const pending: { from: string; key: string; reason: string }[] = [];
  const counts: Record<string, { total: number; resolved: number }> =
    Object.create(null);
  let local = 0;
  let publications = 0;
  let resolved = 0;
  for (const row of data.records) {
    const from = reference(row.id);
    const n = get(from);
    for (const key of [row.id, ...(row.aliases ?? [])]) {
      const pubId = publicationId(key);
      if (!pubId || !nodes.has(pubId)) continue;
      const publication = get(pubId);
      if (!has(publication, "lt:PublicationEvent"))
        throw Error("Invalid publication " + key);
      append(n, "dct:source", pubId);
      append(publication, "dct:isReferencedBy", from);
      publications++;
    }
    const links = new Map<string, string>();
    for (const key of new Set(row.relations ?? [])) {
      const group = (counts[key.split(":")[0]] ??= { total: 0, resolved: 0 });
      group.total++;
      const pubId = publicationId(key);
      const target =
        canonical.get(key) ??
        sessions.get(key) ??
        notices.get(key) ??
        (pubId && nodes.has(pubId) ? pubId : reference(key));
      const other = nodes.get(target);
      const cig = row.kind === "contratto" ? row.id : key;
      const cup = row.kind === "progetto" ? row.id : key;
      const badCup =
        /^progetto:[A-Z0-9]{15}$/.test(key) &&
        !/^progetto:[A-Z]\d{2}[A-Z]\d{11}$/.test(key);
      const conflict =
        cig.startsWith("contratto:") &&
        cup.startsWith("progetto:") &&
        !acceptsProject(cig, cup);
      if (from === target) throw Error("Self-reference " + row.id);
      if (!other || !other["@type"] || conflict || badCup) {
        pending.push({
          from: row.id,
          key,
          reason: badCup
            ? "invalid-format"
            : conflict
              ? "conflict"
              : "no-target",
        });
        n["schema:mentions"] = [
          ...values(n["schema:mentions"]),
          {
            "@type": "schema:PropertyValue",
            "schema:propertyID": key.split(":")[0],
            "schema:value": key,
          },
        ];
        continue;
      }
      links.set(key, target);
      if (canonical.has(key)) local++;
      group.resolved++;
      resolved++;
      append(n, "dct:relation", target);
      append(n, "dct:references", target);
      append(other, "dct:isReferencedBy", from);
      if (
        threads.has(key) ||
        (sessions.has(key) && row.sessionEvidence === "agenda")
      ) {
        append(n, "dct:isPartOf", target);
        append(other, "dct:hasPart", from);
        if (threads.has(key)) append(other, "lt:hasThreadProposal", from);
        else if (
          has(other, "lt:InstitutionalSession") &&
          has(n, "lt:SessionItem")
        )
          append(other, "lt:hasAgendaItem", from);
      }
      if (
        sessions.has(key) &&
        has(other, "schema:Collection") &&
        row.sessionEvidence === "reported"
      )
        for (const source of row.sources)
          append(other, "prov:wasDerivedFrom", source.url);
      if (sessions.has(key) && has(other, "lt:InstitutionalSession")) {
        if (row.kind === "delibera")
          append(other, "lt:hasSessionDecision", from);
        if (row.sessionEvidence === "agenda")
          for (const place of directPlaces(row))
            append(other, "lt:sessionMentionsPlace", iri("luogo", place));
      }
      if (has(other, "lt:PublicProject")) {
        if (
          row.kind === "intervento" &&
          row.id === "intervento:piano:" + key.slice(9)
        )
          append(n, "lt:plannedForProject", target);
        if (row.kind === "delibera") append(n, "lt:actConcernsProject", target);
      }
      if (has(n, "lt:CivicProposal") && has(other, "lt:AdministrativeDecision"))
        append(n, "lt:proposalTracedInAct", target);
    }
    // A geography via a quoted code remains evidence even when its target
    // has no individual record. Never substitute a location on a conflict.
    n["schema:hasPart"] = values(n["schema:hasPart"]).flatMap((part) => {
      const proof = part as Node;
      const via = targets(proof, "dct:relation")[0];
      if (!via) return [part];
      const key = decodeURIComponent(via.slice("/temi?rif=".length));
      if (links.has(key))
        return [{ ...proof, "dct:relation": { "@id": links.get(key) } }];
      if (
        pending.some(
          (x) => x.from === row.id && x.key === key && x.reason === "conflict",
        )
      )
        return [];
      const copy: Node = { ...proof, "schema:identifier": key };
      delete copy["dct:relation"];
      return [copy];
    });
    const predicate = {
      "lt:AdministrativeDecision": "lt:actMentionsPlace",
      "lt:CivicProposal": "lt:proposalConcernsPlace",
      "lt:CivicReport": "lt:reportRefersToPlace",
      "lt:PublicProject": "lt:projectRefersToPlace",
      "lt:PlannedPublicWork": "lt:workRefersToPlace",
    }[String(n["@type"])];
    for (const p of directPlaces(row)) {
      const place = iri("luogo", p);
      if (predicate) append(n, predicate, place);
      append(get(place), "dct:isReferencedBy", from);
    }
    for (const concept of targets(n, "dct:subject"))
      append(get(concept), "dct:isReferencedBy", from);
  }

  const actLinks = linkDecisions(writer, data);
  connectArchives(writer, data, canonical, inputs.events);
  // Last: it joins nodes that every previous step may still introduce.
  const knowledge =
    inputs.knowledge &&
    connectKnowledge(
      writer,
      inputs.knowledge,
      data.records
        .filter((r) => r.kind === "delibera")
        .map((r) => ({
          decision: reference(r.id),
          keys: [r.id, ...(r.aliases ?? [])],
        })),
    );
  for (const node of nodes.values()) {
    if (
      has(node, "schema:Role") ||
      has(node, "lt:LocationEvidence") ||
      has(node, "schema:Article")
    ) {
      for (const id of [
        ...targets(node, "schema:about"),
        ...targets(node, "dct:relation"),
      ])
        append(get(id), "dct:isReferencedBy", node["@id"]);
    }
    if (has(node, "lt:LocationEvidence"))
      for (const id of targets(node, "schema:about"))
        if (has(get(id), "lt:PlaceIdentity"))
          append(node, "lt:indicatesPlace", id);
    if (has(node, "lt:CivicMemory") || has(node, "lt:ControlRequirement")) {
      for (const id of [
        ...targets(node, "dct:subject"),
        ...targets(node, "lt:isMemoryOfPlace"),
      ])
        append(get(id), "dct:isReferencedBy", node["@id"]);
    }
    if (has(node, "lt:PublicationEvent")) {
      for (const id of targets(node, "lt:publishesAdministrativeDecision"))
        append(get(id), "dct:source", node["@id"]);
    }
  }
  const graph = {
    "@context": {
      ...base["@context"],
      owl: "http://www.w3.org/2002/07/owl#",
      xsd: "http://www.w3.org/2001/XMLSchema#",
    },
    "@graph": [...nodes.values()],
  };
  const audit = {
    version: 1,
    sourceHash: data.sourceHash,
    records: data.records.length,
    nodes: nodes.size,
    sessions: sessions.size,
    notices: notices.size,
    threads: threads.size,
    publications,
    actLinks,
    ...(knowledge && { knowledge }),
    references: {
      total: resolved + pending.length,
      local,
      resolved,
      pending: pending.length,
      byKind: counts,
    },
    ...auditConnections(graph),
    pending,
  };
  return { graph, audit };
}

export function auditConnections(graph: Graph) {
  const nodes = new Map(graph["@graph"].map((n) => [n["@id"], n]));
  if (nodes.size !== graph["@graph"].length)
    throw Error("Repeated graph identity");
  const types: Record<string, number> = Object.create(null);
  const properties: Record<string, number> = Object.create(null);
  for (const n of nodes.values()) {
    for (const t of values(n["@type"]))
      types[String(t)] = (types[String(t)] ?? 0) + 1;
    for (const key of Object.keys(n)) {
      if (key === "schema:url" || key === "prov:wasDerivedFrom") continue;
      for (const id of targets(n, key)) {
        const to = nodes.get(id);
        if (!to) {
          if (
            key === "dct:references" ||
            (/^\/(?:temi\?|convocazioni\/|albo\/albo-|incarichimetro\?fornitore=|data\/(?:albo-registro|atlante-civico)\.jsonld#)/.test(
              id,
            ) &&
              key !== "dct:source")
          )
            throw Error("Missing endpoint " + n["@id"] + " -> " + id);
          continue;
        }
        if (n["@id"] === id) throw Error("Loop on " + id);
        properties[key] = (properties[key] ?? 0) + 1;
        if (
          key === "dct:references" &&
          !targets(to, "dct:isReferencedBy").includes(n["@id"])
        )
          throw Error("Missing inverse " + id);
      }
    }
  }
  return { types, properties };
}
