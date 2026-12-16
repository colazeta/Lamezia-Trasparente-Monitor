import { calendar, type Memory, storyPath } from "./civicCalendar";
import {
  buildCivicGraph,
  getOutgoingRelations,
  makeCivicNodeId,
  normalizeCivicId,
  makeInverseEdge,
  type CivicGraph,
  type CivicNode,
  type CivicEdgeType,
} from "./civicGraph";

// Keep historical memory separate from administrative acts and LTCEDS events.
export function buildCalendarGraph() {
  const nodes = new Map<string, CivicNode>();
  const edges: CivicGraph["edges"] = [];
  function node(
    type: CivicNode["type"],
    key: string,
    title: string,
    metadata: Record<string, unknown>,
  ) {
    const id = makeCivicNodeId(type, key);
    if (!nodes.has(id))
      nodes.set(id, {
        id,
        type,
        title,
        metadata,
        verificationStatus: "verified",
      });
    return id;
  }
  for (const event of calendar.episodes) {
    const place = calendar.places[event.place];
    const sourceId = node("memory", event.id, event.title, {
      day: event.day,
      year: event.year,
      href: storyPath(event),
      reviewedAt: calendar.reviewedAt,
    });
    function relate(type: CivicEdgeType, targetId: string) {
      const edge = { type, sourceId, targetId };
      edges.push(edge, makeInverseEdge(edge));
    }
    relate(
      "memory_at_place",
      node("place", "memory-" + event.place, place.label, { ...place }),
    );
    if (place.locality)
      relate(
        "memory_at_place",
        node("place", "istat-2021-" + place.locality, place.locality, {
          loc21_id: place.locality,
          atlasId: "loc:" + place.locality,
        }),
      );
    relate(
      "memory_on_topic",
      node("topic", "calendar-" + event.theme, calendar.themes[event.theme], {
        scheme: "calendario",
      }),
    );
    for (const key of event.evidence.sources) {
      const source = calendar.sources[key];
      relate(
        "memory_from_source",
        node("source_document", "calendar-" + key, source.label, {
          url: source.url,
        }),
      );
    }
  }
  return buildCivicGraph({ nodes: [...nodes.values()], edges });
}

const { graph } = buildCalendarGraph();
const stories = new Map(
  calendar.episodes.map((e) => [
    normalizeCivicId(makeCivicNodeId("memory", e.id)),
    e,
  ]),
);
export function samePlace(event: Memory) {
  return getOutgoingRelations(
    graph,
    makeCivicNodeId("place", "memory-" + event.place),
  )
    .flatMap((edge) => {
      const other = stories.get(edge.targetId);
      return other && other.id !== event.id ? [other] : [];
    })
    .sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
}
export function graphExport() {
  return JSON.stringify({ ...calendar, graph }, null, 2);
}
