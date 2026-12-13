import type { CivicIndex, CivicKind } from "./types";
import { civicPhases } from "./query";

const types: Record<CivicKind, string> = {
  delibera: "AdministrativeDecision",
  determina: "AdministrativeAct",
  atto: "AdministrativeAct",
  consiglio: "InstitutionalActivity",
  commissione: "InstitutionalActivity",
  segnalazione: "CivicReport",
  monitoraggio: "MonitoringCase",
  proposta: "CivicProposal",
  progetto: "PublicProject",
  intervento: "PolicyIntervention",
  contratto: "PublicProcurementRecord",
  programma: "CivicProposal",
  tema: "CivicTheme",
};
const iri = (key: string, id: string) =>
  "/temi?" + key + "=" + encodeURIComponent(id);
const ref = (id: string) => ({ "@id": iri("rif", id) });

// Project the same identities onto the existing federated ontology. A mention
// is a qualified association, never a schema:location of a completed project.
export function civicGraph(data: CivicIndex) {
  const canonical = new Map(
    data.records.flatMap((r) =>
      [r.id, ...(r.aliases ?? [])].map((k) => [k, r.id] as const),
    ),
  );
  const themes = new Map(
    data.records.flatMap((r) => r.themes.map((t) => [t.id, t.label] as const)),
  );
  return {
    "@context": {
      "@base": "https://lamezia-trasparente.pages.dev/",
      lt: "https://lamezia-trasparente.pages.dev/ontology#",
      dct: "http://purl.org/dc/terms/",
      schema: "https://schema.org/",
      skos: "http://www.w3.org/2004/02/skos/core#",
      prov: "http://www.w3.org/ns/prov#",
    },
    "@graph": [
      ...[...themes].map(([id, label]) => ({
        "@id": iri("argomento", id),
        "@type": ["skos:Concept", "lt:TaxonomyConcept"],
        "skos:prefLabel": label,
      })),
      ...Object.entries(civicPhases).map(([id, label]) => ({
        "@id": iri("fase", id),
        "@type": "skos:Concept",
        "skos:prefLabel": label,
      })),
      ...Object.values(data.places).map((p) => ({
        "@id": iri("luogo", p.id),
        "@type": "lt:PlaceIdentity",
        "dct:title": p.label,
        "dct:identifier": p.id,
        "dct:type": p.kind,
        "dct:source": p.sourceUrl ? { "@id": p.sourceUrl } : p.source,
        "dct:isPartOf": p.parentId
          ? { "@id": iri("luogo", p.parentId) }
          : undefined,
      })),
      ...data.records.map((r) => ({
        ...ref(r.id),
        "@type": "lt:" + types[r.kind],
        "dct:identifier": [r.id, ...(r.aliases ?? [])],
        "dct:title": r.title,
        "dct:date": r.date,
        "schema:url": { "@id": r.href },
        "prov:wasDerivedFrom": r.sources.map((s) => ({ "@id": s.url })),
        "dct:relation": r.relations?.map((id) => ref(canonical.get(id) ?? id)),
        "dct:subject": r.themes.map((t) => ({ "@id": iri("argomento", t.id) })),
        "schema:mentions": r.placeIds.map((id) => ({
          "@id": iri("luogo", id),
        })),
        "schema:hasPart": [
          ...r.placeIds.map((id) => ({
            "@type": "lt:LocationEvidence",
            "schema:about": { "@id": iri("luogo", id) },
            "schema:value": r.placeConfidence[id],
          })),
          ...r.themes.map((t) => ({
            "@type": "lt:ClassificationAssignment",
            "schema:about": { "@id": iri("argomento", t.id) },
            "schema:value": t.confidence,
            "dct:description": t.evidence,
          })),
          {
            "@type": "lt:SourceAssertion",
            "schema:about": { "@id": iri("fase", r.phase) },
            "dct:description": r.phaseEvidence,
          },
        ],
      })),
    ],
  };
}
