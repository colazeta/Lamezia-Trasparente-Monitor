/** Count only the catalogued classes and predicates actually asserted in this
 * edition. An omitted edge is unknown, never a negative statement. */
type Entry = Record<string, unknown>;
type Catalog = {
  semanticProfile: { version: string };
  concepts: { id: string; label: string; rdfClass?: string | null }[];
  relationships: {
    source: string;
    target: string;
    rdfProperty: string;
    label: string;
    cardinality: string;
  }[];
};
const list = (v: unknown): unknown[] =>
  v == null ? [] : Array.isArray(v) ? v : [v];

export function modelCoverage(graph: { "@graph": Entry[] }, catalog: Catalog) {
  const index = new Map(graph["@graph"].map((n) => [n["@id"], n]));
  const classes = new Map<
    string,
    { id: string; label: string; rdfClass: string; instances: number }
  >();
  for (const { id, label, rdfClass } of catalog.concepts)
    if (rdfClass) classes.set(rdfClass, { id, label, rdfClass, instances: 0 });
  const concepts = new Map(
    [...classes.values()].map((c) => [c.id, c.rdfClass]),
  );
  const links = new Map(
    catalog.relationships.map(
      ({ rdfProperty, source, target, cardinality, label }) => [
        rdfProperty,
        { rdfProperty, source, target, cardinality, label, assertions: 0 },
      ],
    ),
  );
  const uniqueOwners = new Map<string, Set<string>>();
  function check(n: Entry) {
    const types = list(n["@type"]);
    for (const type of types) {
      const match = classes.get(String(type));
      if (match) match.instances++;
    }
    for (const [key, value] of Object.entries(n)) {
      const rule = links.get(key);
      const items = list(value);
      if (rule && items.length) {
        const [left, right] = rule.cardinality.split(":");
        if (!types.includes(concepts.get(rule.source)))
          throw Error("Invalid source type for " + key + " on " + n["@id"]);
        if (right === "1" && items.length > 1)
          throw Error("Multiple targets for " + key + " on " + n["@id"]);
        const seen = new Set<string>();
        for (const item of items) {
          const id = (item as Entry | null)?.["@id"];
          const other = index.get(id);
          if (
            typeof id !== "string" ||
            !other ||
            !list(other["@type"]).includes(concepts.get(rule.target))
          )
            throw Error("Invalid target for " + key + " -> " + id);
          if (seen.has(id) || n["@id"] === id)
            throw Error("Duplicate or self link for " + key + " -> " + id);
          seen.add(id);
          if (left === "1") {
            const owners = uniqueOwners.get(key) ?? new Set<string>();
            if (owners.has(id))
              throw Error("Multiple sources for " + key + " -> " + id);
            owners.add(id);
            uniqueOwners.set(key, owners);
          }
          rule.assertions++;
        }
      }
      // Include typed blank nodes such as theme assignments and location
      // evidence. A plain @id reference is not another instance.
      for (const item of items)
        if (
          item &&
          typeof item === "object" &&
          !("@value" in item) &&
          (!("@id" in item) || "@type" in item)
        )
          check(item as Entry);
    }
  }
  for (const node of graph["@graph"]) check(node);
  return {
    version: catalog.semanticProfile.version,
    populatedClasses: [...classes.values()].filter((c) => c.instances).length,
    populatedRelations: [...links.values()].filter((r) => r.assertions).length,
    classes: [...classes.values()],
    relations: [...links.values()],
  };
}
