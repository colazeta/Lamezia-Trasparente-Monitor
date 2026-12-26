/** Public projection of Tracce. The period is the editor's reading of a trace,
 * not a precise date or an assertion of political control. No coordinates,
 * generated calendar events, or changes to the administrative index. */
type Node = { "@id": string; [key: string]: unknown };
type Source = { url: string; label?: string; locator?: string };
type Site = {
  id: string;
  name: string;
  kind: string;
  dating: string;
  confidence: string;
  settlement: boolean;
};
type Period = {
  id: string;
  name: string;
  years: string;
  note?: string;
  sights: {
    id: string;
    title: string;
    place?: string;
    site?: Site;
    plain?: string;
    compare?: string[];
    sources: Source[];
  }[];
  names?: {
    items: { name: string; place: string }[];
    source: Source;
  };
  words: { voce: string; lemma: string; italian: string }[];
};
type Places = Record<string, { name: string; atlas?: string; within?: string }>;

const ref = (id: string) => ({ "@id": id });
const trace = (id: string) => "/tracce/#" + encodeURIComponent(id);
const local = (id: string) =>
  "/data/atlante-civico.jsonld#tracce-" + encodeURIComponent(id);

function append(node: Node, key: string, id: string) {
  const values = [node[key] ?? []].flat() as Node[];
  if (!values.some((v) => v["@id"] === id)) node[key] = [...values, ref(id)];
}

export function projectHistory(
  graph: { "@graph": Node[] },
  periods: Period[],
  places: Places,
) {
  const nodes = new Map(graph["@graph"].map((n) => [n["@id"], n]));
  const sites = new Map<string, Node>();
  const entries = new Map<string, Node>();
  let testimonies = 0;
  let unlocated = 0;
  function add(node: Node) {
    if (nodes.has(node["@id"]))
      throw Error("Duplicate history IRI " + node["@id"]);
    nodes.set(node["@id"], node);
    graph["@graph"].push(node);
    return node;
  }
  function atlas(id: string) {
    const place = nodes.get("/temi?luogo=" + encodeURIComponent(id));
    if (!place || ![place["@type"]].flat().includes("lt:PlaceIdentity"))
      throw Error("Missing historical place in atlas " + id);
    return place;
  }
  function location(place?: string, site?: Site) {
    if (place) {
      if (!Object.hasOwn(places, place))
        throw Error("Unknown Tracce place " + place);
      const record = places[place];
      if (record.atlas) return atlas(record.atlas);
      const href = "/tracce/?vista=luoghi&luogo=" + encodeURIComponent(place);
      if (!sites.has(href)) {
        const node = add({
          "@id": href,
          "@type": "schema:Place",
          "dct:identifier": place,
          "schema:name": record.name,
        });
        // A locality card gives context only. It never inherits a historical trace.
        if (record.within)
          node["dct:relation"] = ref(atlas(record.within)["@id"]);
        sites.set(href, node);
      }
      return sites.get(href);
    }
    if (!site) return;
    if (!site.id || !site.name) throw Error("Missing site identity");
    const id = local("sito-" + site.id);
    if (!sites.has(id))
      sites.set(
        id,
        add({
          "@id": id,
          "@type": "schema:Place",
          "dct:identifier": site.id,
          "schema:name": site.name,
        }),
      );
    const n = sites.get(id)!;
    if (n["schema:name"] !== site.name)
      throw Error("Conflicting site " + site.id);
    return n;
  }

  for (const p of periods) {
    if (!p.id || !p.name || !p.years)
      throw Error("Incomplete historical period");
    const period = add({
      "@id": trace(p.id),
      "@type": "lt:HistoricalPeriod",
      "dct:identifier": p.id,
      "dct:title": p.name,
      "dct:temporal": p.years,
      ...(p.note && { "dct:description": p.note }),
    });
    function evidence(
      id: string,
      key: string,
      title: string,
      sources: Source[],
      place?: string,
      site?: Site,
      plain?: string,
    ) {
      if (!key || !title || !sources.length)
        throw Error("Incomplete historical trace " + key);
      const node = add({
        "@id": id,
        "@type": "schema:CreativeWork",
        "dct:identifier": key,
        "dct:title": title,
        "dct:temporal": ref(period["@id"]),
        ...(plain && { "dct:subject": plain }),
      });
      // A shared page can contain several catalogue sheets. Preserve the citation
      // on each work without inventing a fragment on the external website.
      const citations = sources
        .filter((s) => s.locator)
        .map((s) => (s.label ?? s.locator) + " · " + s.url);
      if (citations.length) node["dct:bibliographicCitation"] = citations;
      for (const { url } of sources) {
        const u = new URL(url);
        if (u.protocol !== "https:" || u.username || u.password)
          throw Error("Invalid historical source " + key);
        append(node, "prov:wasDerivedFrom", url);
      }
      if (site) {
        node["dct:type"] = site.kind;
        node["schema:temporalCoverage"] = site.dating;
        node["dct:description"] = site.name + " · " + site.confidence;
        if (site.settlement) node["schema:keywords"] = "insediamento";
      }
      append(period, "dct:isReferencedBy", id);
      testimonies++;
      const target = location(place, site);
      if (!place) unlocated++;
      if (!target) return;
      node["dct:spatial"] = ref(target["@id"]);
      append(target, "dct:isReferencedBy", id);
      if (place && places[place].atlas)
        append(target, "lt:hasHistoricalTrace", period["@id"]);
    }
    for (const s of p.sights)
      evidence(trace(s.id), s.id, s.title, s.sources, s.place, s.site, s.plain);
    if (p.names)
      for (const n of p.names.items) {
        const key = "nome-" + p.id + "-" + n.place;
        evidence(local(key), key, n.name, [p.names.source], n.place);
      }
    for (const w of p.words) {
      const href = "/vocabolario/?voce=" + encodeURIComponent(w.voce);
      if (!entries.has(href))
        entries.set(
          href,
          add({
            "@id": href,
            "@type": "lt:LexicalEntry",
            "dct:identifier": w.voce,
            "dct:title": w.lemma,
            "dct:description": w.italian,
          }),
        );
      const entry = entries.get(href)!;
      append(entry, "lt:entryRecallsPeriod", period["@id"]);
      // Tracce is the source of the editorial association, not proof of etymology.
      append(entry, "prov:wasDerivedFrom", period["@id"]);
    }
  }
  // Resolve only after all periods are indexed. A comparison is not identity.
  const sightIds = new Set(periods.flatMap((p) => p.sights.map((s) => s.id)));
  for (const p of periods)
    for (const s of p.sights)
      for (const target of s.compare ?? []) {
        if (target === s.id || !sightIds.has(target))
          throw Error("Invalid historical comparison " + s.id + " / " + target);
        const a = nodes.get(trace(s.id))!,
          b = nodes.get(trace(target))!;
        append(a, "dct:relation", b["@id"]);
        append(b, "dct:relation", a["@id"]);
      }
  return {
    historical_period: periods.length,
    historical_trace: testimonies,
    lexical_entry: entries.size,
    local_site: sites.size,
    unlocated,
  };
}
