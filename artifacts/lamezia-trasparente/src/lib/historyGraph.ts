import { periods, traceHref, type Sight, type Source } from "@/data/tracce";
import {
  places,
  placeHref,
  type PlaceId,
  type HistoricPlace,
} from "@/data/tracceLuoghi";
import {
  buildCivicGraph,
  makeCivicNodeId,
  makeInverseEdge,
  type CivicGraph,
  type CivicNode,
  type CivicEdgeType,
} from "./civicGraph";

export function buildHistoryGraph() {
  const nodes = new Map<string, CivicNode>();
  const edges: CivicGraph["edges"] = [];
  function node(
    type: CivicNode["type"],
    key: string,
    title: string,
    metadata: Record<string, unknown>,
  ) {
    const id = makeCivicNodeId(type, key);
    nodes.set(id, { id, type, title, metadata, verificationStatus: "partial" });
    return id;
  }
  for (const p of periods) {
    const topic = node("topic", "tracce-" + p.id, p.name, {
      years: p.years,
      note: p.note,
      href: traceHref(p.id),
    });
    function add(
      key: string,
      title: string,
      anchor: string,
      sources: Source[],
      place?: PlaceId,
      evidence?: Sight["site"],
      plain?: Sight["plain"],
    ) {
      const sourceId = node("memory", "tracce-" + key, title, {
        href: traceHref(anchor),
        ...(evidence && { site: evidence }),
        ...(plain && { plain }),
      });
      function relate(type: CivicEdgeType, targetId: string) {
        const edge = { type, sourceId, targetId };
        edges.push(edge, makeInverseEdge(edge));
      }
      relate("memory_on_topic", topic);
      if (place) {
        const site: HistoricPlace = places[place];
        const id = site.atlas?.startsWith("loc:")
          ? "istat-2021-" + site.atlas.slice(4)
          : (site.atlas ?? "tracce-" + place);
        relate(
          "memory_at_place",
          node("place", id, site.name, {
            atlasId: site.atlas,
            within: site.within,
            href: placeHref(place),
            place,
            approximate: !!site.approximate,
          }),
        );
      } else if (evidence) {
        relate(
          "memory_at_place",
          node("place", "tracce-site-" + evidence.id, evidence.name, {
            siteId: evidence.id,
            mapped: false,
          }),
        );
      }
      for (const source of sources) {
        // Keep URL-only IDs for whole documents and distinguish sheets on a shared page.
        const citation = source.locator
          ? source.url + "\u0000" + source.locator
          : source.url;
        const key = Array.from(citation, (c) =>
          c.codePointAt(0)?.toString(16),
        ).join("-");
        relate(
          "memory_from_source",
          node("source_document", "tracce-" + key, source.label, {
            url: source.url,
            locator: source.locator,
          }),
        );
      }
    }
    for (const s of p.sights)
      add(s.id, s.title, s.id, s.sources, s.place, s.site, s.plain);
    if (p.names)
      for (const n of p.names.items)
        add(
          "nome-" + p.id + "-" + n.place,
          n.name,
          p.id,
          [p.names.source],
          n.place,
        );
  }
  for (const p of periods)
    for (const s of p.sights)
      for (const target of s.compare ?? []) {
        const edge = {
          type: "memory_related_to_memory" as const,
          sourceId: makeCivicNodeId("memory", "tracce-" + s.id),
          targetId: makeCivicNodeId("memory", "tracce-" + target),
        };
        edges.push(edge, makeInverseEdge(edge));
      }
  return buildCivicGraph({ nodes: [...nodes.values()], edges });
}
