/** Links between archives that already publish the two ends: bodies, sittings
 * and decisions, regulations and their texts, assets and projects, datasets
 * and files, traditions, words and texts. Every link comes from a field of a
 * reviewed record. No names of people, no verses, no location inferred. */
export type Node = { "@id": string; [key: string]: unknown };
export type GraphWriter = {
  nodes: Map<string, Node>;
  add: (n: Node) => Node;
  get: (id: string) => Node;
};
export type Knowledge = {
  bodies: { slug: string; name: string; source: string; numeral?: string }[];
  /** Civil day of a verified sitting. A joint sitting names no single body. */
  sittings: { id: string; kind: "commission" | "council"; numeral?: string; day: string | null }[];
  regulations: {
    id: string;
    title: string;
    acts: { id: string; body: string; number: string; date: string; publication: string | null }[];
    versions: { id: string; act: string; url: string; sha256: string }[];
  }[];
  assets: {
    slug: string;
    name: string;
    cup: string | null;
    act: { number: string; date: string } | null;
    source: string;
  }[];
  sources: { id: string; label: string }[];
  datasets: {
    id: string;
    title: string;
    theme: string;
    source: string;
    url: string | null;
    files: { id: string; title: string; format: string; url: string | null }[];
  }[];
  words: { id: string; title: string; description: string; source: string; places: string[] }[];
  texts: {
    href: string;
    id: string;
    title: string;
    genre: string;
    source: string;
    /** Area of the witness, never the setting of the story. */
    attested?: string;
    setting?: string;
    words: string[];
  }[];
  traditions: { href: string; id: string; title: string; sources: string[]; links: string[] }[];
  lessons: { id: string; title: string; source: string; places: string[]; words: string[] }[];
  products: { id: string; title: string; source: string; places: string[]; specification?: string }[];
  /** Pages that an editor already joined by hand: [address, address]. */
  related: [string, string][];
};

const values = (v: unknown): unknown[] =>
  v == null ? [] : Array.isArray(v) ? v : [v];
export const targets = (n: Node, p: string) =>
  values(n[p]).flatMap((v) =>
    v && typeof v === "object" && "@id" in v && typeof v["@id"] === "string"
      ? [v["@id"]]
      : [],
  );
export const has = (n: Node | undefined, type: string) =>
  Boolean(n) && values(n!["@type"]).includes(type);
export function append(n: Node, property: string, id: string) {
  if (!targets(n, property).includes(id))
    n[property] = [...values(n[property]), { "@id": id }];
}

const place = (id: string) => "/temi?luogo=" + encodeURIComponent(id);
const word = (id: string) => "/vocabolario/?voce=" + encodeURIComponent(id);
const body = (slug: string) => "/organi/" + encodeURIComponent(slug);
const project = (cup: string) =>
  "/temi?rif=" + encodeURIComponent("progetto:" + cup);

/** Two spellings of the same page: the slash before the query, and the day
 * that the calendar adds to a memory without making it another memory. */
export function pageKey(href: string) {
  const url = new URL(href, "https://a-lumera.invalid");
  const path = url.pathname.replace(/(?<=.)\/+$/, "");
  const query = [...url.searchParams].filter(
    ([key]) => !(path === "/calendario-civico" && key === "giorno"),
  );
  return path + (query.length ? "?" + new URLSearchParams(query) : "") + url.hash;
}

export function connectKnowledge(
  { nodes, add, get }: GraphWriter,
  k: Knowledge,
  records: { decision: string; keys: string[] }[],
) {
  const skipped: string[] = [];
  const decisions = new Map(records.flatMap((r) => r.keys.map((key) => [key, r.decision])));

  // 1. Bodies. A sitting belongs to one body: a joint one stays unassigned.
  const byNumeral = new Map<string, string>();
  for (const b of k.bodies) {
    add({
      "@id": body(b.slug),
      "@type": "lt:InstitutionalOrganisation",
      "dct:identifier": "organo:" + b.slug,
      "dct:title": b.name,
      "prov:wasDerivedFrom": [{ "@id": b.source }],
    });
    if (b.numeral) byNumeral.set(b.numeral, body(b.slug));
  }
  const council = body("consiglio-comunale"),
    executive = body("giunta-comunale");
  const councilDays = new Map<string, string[]>();
  for (const s of k.sittings) {
    const id = "/convocazioni/" + encodeURIComponent(s.id);
    if (!has(nodes.get(id), "lt:InstitutionalSession")) continue;
    const owner =
      s.kind === "council" ? council : byNumeral.get(s.numeral ?? "");
    if (!owner) {
      skipped.push("seduta:" + s.id);
      continue;
    }
    append(get(owner), "lt:holdsSession", id);
    append(get(id), "dct:isReferencedBy", owner);
    if (s.kind === "council" && s.day)
      councilDays.set(s.day, [...(councilDays.get(s.day) ?? []), id]);
  }

  // 2. Decisions. One identity per act: its page when there is one, otherwise
  // the entry in the register. The council decides only while sitting, so a
  // single sitting on the date of the act is the one that adopted it.
  const issued = new Map<string, string>();
  function issue(owner: string, act: string) {
    if (issued.has(act)) {
      if (issued.get(act) !== owner) throw Error("Two bodies for " + act);
      return;
    }
    issued.set(act, owner);
    append(get(owner), "lt:issuesDecision", act);
  }
  function adopted(act: string, day: string) {
    const sittings = councilDays.get(day) ?? [];
    if (sittings.length !== 1) return;
    const sitting = get(sittings[0]);
    if (targets(sitting, "lt:hasSessionDecision").includes(act)) return;
    append(sitting, "lt:hasSessionDecision", act);
    append(get(act), "dct:isReferencedBy", sitting["@id"]);
    sitting["schema:hasPart"] = [
      ...values(sitting["schema:hasPart"]),
      {
        "@type": "lt:EvidenceBackedRelation",
        "dct:identifier": "seduta-atto:" + sitting["dct:identifier"] + ":" + act,
        "dct:type": "stesso organo e stesso giorno, una sola seduta",
        "schema:about": { "@id": act },
        "prov:wasDerivedFrom": targets(get(act), "prov:wasDerivedFrom").map(
          (id) => ({ "@id": id }),
        ),
      },
    ];
  }
  const day = (n: Node) => {
    const v = n["dct:date"] as { "@value"?: string } | string | undefined;
    return typeof v === "string" ? v : (v?.["@value"] ?? "");
  };
  for (const [key, id] of decisions) {
    const organ = /^delibera:(giunta|consiglio):\d{4}:\d+$/.exec(key)?.[1];
    if (!organ || !has(nodes.get(id), "lt:AdministrativeDecision")) continue;
    issue(organ === "giunta" ? executive : council, id);
    if (organ === "consiglio") adopted(id, day(get(id)));
  }
  for (const [id, n] of nodes) {
    const match =
      /^comune-lamezia-terme:delibera-(giunta|consiglio):[^:]+:\d+:(\d{4}-\d{2}-\d{2})$/.exec(
        String(n["dct:identifier"]),
      );
    if (!match || !has(n, "lt:AdministrativeDecision")) continue;
    if (targets(n, "dct:relation").some((other) => issued.has(other))) continue;
    issue(match[1] === "giunta" ? executive : council, id);
    if (match[1] === "consiglio") adopted(id, match[2]);
  }

  // 3. What a page says about one act of the register belongs to that act:
  // the place named in its own text, the project it cites by CUP.
  for (const n of nodes.values()) {
    if (!has(n, "lt:AdministrativeAct")) continue;
    const acts = targets(n, "schema:about").filter((id) =>
      has(nodes.get(id), "lt:AdministrativeDecision"),
    );
    if (acts.length !== 1) continue;
    for (const part of values(n["schema:hasPart"]) as Node[]) {
      if (!has(part, "lt:LocationEvidence") || targets(part, "dct:relation").length)
        continue;
      if (!["testo", "documento"].includes(String(part["dct:type"])))
        continue;
      for (const id of targets(part, "schema:about"))
        if (has(nodes.get(id), "lt:PlaceIdentity"))
          append(get(acts[0]), "lt:actMentionsPlace", id);
    }
    for (const id of targets(n, "dct:references"))
      if (has(nodes.get(id), "lt:PublicProject"))
        append(get(acts[0]), "lt:actConcernsProject", id);
  }

  // 4. Regulations: the rule, its texts, the act that brought in each text.
  for (const r of k.regulations) {
    const rule = "/regolamenti/" + encodeURIComponent(r.id);
    add({
      "@id": rule,
      "@type": "lt:Regulation",
      "dct:identifier": "regolamento:" + r.id,
      "dct:title": r.title,
      "prov:wasDerivedFrom": r.versions.map((v) => ({ "@id": v.url })),
    });
    for (const v of r.versions) {
      const act = r.acts.find((a) => a.id === v.act);
      if (!act) throw Error("Missing act " + v.act + " of " + r.id);
      const text = rule + "?a=" + encodeURIComponent(v.id);
      const document = text + "#documento";
      add({
        "@id": text,
        "@type": "lt:RegulationVersion",
        "dct:identifier": "regolamento:" + r.id + ":" + v.id,
        "dct:title": r.title + " " + v.id,
        "prov:wasDerivedFrom": [{ "@id": v.url }],
        "lt:regulationVersionDocument": [{ "@id": document }],
      });
      add({
        "@id": document,
        "@type": "lt:DocumentResource",
        "dct:identifier": "sha256:" + v.sha256,
        "dct:title": r.title + " " + v.id + ", documento del Comune",
        "schema:url": { "@id": v.url },
        "lt:subjectKind": "entity",
        "lt:domainType": "document.document",
        "prov:wasDerivedFrom": [{ "@id": v.url }],
        "dct:isReferencedBy": [{ "@id": text }],
      });
      append(get(rule), "lt:hasRegulationVersion", text);
      let id = act.publication
        ? (decisions.get("albo:" + act.publication) ??
          "/albo/" + act.publication + "#atto")
        : rule + "#atto-" + act.id;
      if (!nodes.has(id)) id = rule + "#atto-" + act.id;
      if (!nodes.has(id))
        add({
          "@id": id,
          "@type": "lt:AdministrativeDecision",
          "dct:identifier": "atto:" + act.id,
          "dct:title":
            "Delibera n. " + act.number + " del " + act.date.split("-").reverse().join("/"),
          "dct:date": { "@value": act.date, "@type": "xsd:date" },
          "schema:url": { "@id": rule },
          "lt:subjectKind": "entity",
          "lt:domainType": "document.act",
          "prov:wasDerivedFrom": [{ "@id": v.url }],
        });
      append(get(id), "lt:introducesRegulationVersion", text);
      append(get(text), "dct:isReferencedBy", id);
      if (act.body === "consiglio") issue(council, id);
    }
  }

  // 5. Reused assets. The project joins by CUP only; the place stays out
  // while the position is under review.
  for (const a of k.assets) {
    const id = "/beni-confiscati/" + encodeURIComponent(a.slug);
    const asset = add({
      "@id": id,
      "@type": "lt:AssetIdentity",
      "dct:identifier": "riuso:" + a.slug,
      "dct:title": a.name,
      "prov:wasDerivedFrom": [{ "@id": a.source }],
    });
    if (a.cup && has(nodes.get(project(a.cup)), "lt:PublicProject")) {
      append(asset, "lt:hasAssetProject", project(a.cup));
      append(get(project(a.cup)), "dct:isReferencedBy", id);
    } else if (a.cup) skipped.push("progetto:" + a.cup);
    if (!a.act) continue;
    const act = id + "#atto-giunta-" + a.act.number;
    add({
      "@id": act,
      "@type": "lt:AdministrativeDecision",
      "dct:identifier":
        "atto:giunta:" + a.act.date.slice(0, 4) + ":" + a.act.number,
      "dct:title":
        "Delibera di Giunta n. " + a.act.number + " del " + a.act.date.split("-").reverse().join("/"),
      "dct:date": { "@value": a.act.date, "@type": "xsd:date" },
      "schema:url": { "@id": id },
      "lt:subjectKind": "entity",
      "lt:domainType": "document.act",
      "prov:wasDerivedFrom": [{ "@id": a.source }],
    });
    append(asset, "lt:isSubjectOfDecision", act);
    issue(executive, act);
    if (a.cup && nodes.has(project(a.cup)))
      append(get(act), "lt:actConcernsProject", project(a.cup));
  }

  // 6. The catalogue: who publishes, which dataset, which files.
  const publishers = new Map(k.sources.map((s) => [s.id, s]));
  for (const d of k.datasets) {
    const source = publishers.get(d.source);
    if (!source) throw Error("Unknown publisher " + d.source);
    const owner =
      "/data/atlante-civico.jsonld#fonte-" + encodeURIComponent(source.id);
    if (!nodes.has(owner))
      add({
        "@id": owner,
        "@type": "lt:InformationSource",
        "dct:identifier": "fonte:" + source.id,
        "dct:title": source.label,
      });
    const page =
      "/opendata?tema=" + encodeURIComponent(d.theme) + "&dataset=" + encodeURIComponent(d.id);
    const id = page + "#dataset";
    const dataset = add({
      "@id": id,
      "@type": "lt:DatasetDefinition",
      "dct:identifier": "dataset:" + d.id,
      "dct:title": d.title,
      "schema:url": { "@id": page },
      "prov:wasDerivedFrom": [{ "@id": d.url ?? owner }],
      "dct:spatial": { "@id": place("comune:079160") },
    });
    append(get(owner), "lt:publishesDataset", id);
    if (has(nodes.get(page), "lt:ObservationSeries")) {
      append(dataset, "dct:relation", page);
      append(get(page), "dct:relation", id);
    }
    for (const f of d.files) {
      const file = page + "#file-" + encodeURIComponent(f.id);
      add({
        "@id": file,
        "@type": "lt:DatasetDistribution",
        "dct:identifier": "file:" + d.id + ":" + f.id,
        "dct:title": f.title,
        "dct:format": f.format,
        "schema:url": { "@id": f.url ?? page },
        "prov:wasDerivedFrom": [{ "@id": id }],
      });
      append(dataset, "lt:hasDatasetDistribution", file);
    }
  }

  // 7. Words, texts, traditions, grammar. A word enters the graph only when
  // something else points to it, or when a town attests one of its forms.
  const dictionary = new Map(k.words.map((w) => [w.id, w]));
  if (dictionary.size !== k.words.length) throw Error("Duplicate word");
  function entry(id: string) {
    const w = dictionary.get(id);
    if (!w) throw Error("Unknown word " + id);
    const known = nodes.get(word(id));
    if (known && has(known, "lt:LexicalEntry")) {
      append(known, "prov:wasDerivedFrom", w.source);
      return known;
    }
    return add({
      "@id": word(id),
      "@type": "lt:LexicalEntry",
      "dct:identifier": id,
      "dct:title": w.title,
      "dct:description": w.description,
      "prov:wasDerivedFrom": [{ "@id": w.source }],
    });
  }
  const attest = (n: Node, property: string, id: string) => {
    if (!has(nodes.get(place(id)), "lt:PlaceIdentity"))
      throw Error("Missing place " + id);
    append(n, property, place(id));
  };
  for (const w of k.words)
    if (w.places.length) {
      const n = entry(w.id);
      for (const id of w.places) attest(n, "lt:formAttestedIn", id);
    }
  for (const t of k.texts) {
    const n = add({
      "@id": t.href,
      "@type": "lt:CulturalText",
      "dct:identifier": t.id,
      "dct:title": t.title,
      "dct:type": t.genre,
      "prov:wasDerivedFrom": [{ "@id": t.source }],
    });
    if (t.attested) attest(n, "lt:textAttestedIn", t.attested);
    if (t.setting) attest(n, "dct:spatial", t.setting);
    for (const id of t.words) append(n, "lt:usesLexicalEntry", entry(id)["@id"]);
  }
  const pages = new Map<string, string>();
  for (const [id, n] of nodes)
    if (
      ["lt:CivicMemory", "lt:CulturalText", "lt:PublicEvent", "lt:LexicalEntry"].some((t) => has(n, t)) ||
      id.startsWith("/tracce/#") ||
      (id.startsWith("/temi?luogo=") && has(n, "lt:PlaceIdentity"))
    )
      pages.set(pageKey(id), id);
  function page(href: string) {
    const key = pageKey(href);
    const voce = /^\/vocabolario\?voce=(.+)$/.exec(key)?.[1];
    if (voce) return entry(decodeURIComponent(voce))["@id"];
    return pages.get(key);
  }
  const role: Record<string, string> = {
    "lt:LexicalEntry": "lt:traditionNamedBy",
    "lt:CulturalText": "lt:traditionToldIn",
    "lt:PublicEvent": "lt:traditionCelebratedAt",
    "lt:CivicMemory": "lt:traditionRememberedIn",
  };
  for (const t of k.traditions) {
    if (!t.sources.length) throw Error("Tradition without a source " + t.id);
    const n = add({
      "@id": t.href,
      "@type": "lt:LocalTradition",
      "dct:identifier": "tradizione:" + t.id,
      "dct:title": t.title,
      "prov:wasDerivedFrom": [...new Set(t.sources)].map((id) => ({ "@id": id })),
    });
    for (const href of t.links) {
      const target = page(href);
      const type = target && Object.keys(role).find((x) => has(get(target), x));
      // An appointment leaves the agenda once it is over.
      if (!target || !type) skipped.push(href);
      else {
        append(n, role[type], target);
        append(get(target), "dct:isReferencedBy", t.href);
      }
    }
  }
  for (const l of k.lessons) {
    const n = add({
      "@id": "/grammatica/?lezione=" + encodeURIComponent(l.id),
      "@type": "lt:GrammarTopic",
      "dct:identifier": "grammatica:" + l.id,
      "dct:title": l.title,
      "prov:wasDerivedFrom": [{ "@id": l.source }],
    });
    for (const id of l.places) attest(n, "lt:topicAttestedIn", id);
    for (const id of l.words) append(n, "lt:topicIllustratedBy", entry(id)["@id"]);
  }
  for (const p of k.products) {
    const id = "/sapori/#prodotto-" + encodeURIComponent(p.id);
    const n = add({
      "@id": id,
      "@type": "lt:LocalProduct",
      "dct:identifier": "prodotto:" + p.id,
      "dct:title": p.title,
      "prov:wasDerivedFrom": [{ "@id": p.source }],
    });
    for (const at of p.places) attest(n, "lt:producedIn", at);
    if (!p.specification) continue;
    const document = id + "-disciplinare";
    add({
      "@id": document,
      "@type": "lt:DocumentResource",
      "dct:identifier": "disciplinare:" + p.id,
      "dct:title": p.specification,
      "schema:url": { "@id": p.source },
      "lt:subjectKind": "entity",
      "lt:domainType": "document.document",
      "prov:wasDerivedFrom": [{ "@id": p.source }],
      "dct:isReferencedBy": [{ "@id": id }],
    });
    append(n, "lt:hasProductSpecification", document);
  }
  // 8. Hand-made cross references between two pages of the site.
  let joined = 0;
  for (const [a, b] of k.related) {
    const from = page(a),
      to = page(b);
    if (!from || !to || from === to) {
      skipped.push(a + " → " + b);
      continue;
    }
    append(get(from), "dct:relation", to);
    append(get(to), "dct:relation", from);
    joined++;
  }
  return { decisions: issued.size, joined, skipped: [...new Set(skipped)].sort() };
}
