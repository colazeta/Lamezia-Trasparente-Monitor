import { CIVIC_CLASSIFICATION_VERSION } from "./classification";
import { isContainment, type PlaceLink } from "./place-graph";
import type { CivicIndex, CivicKind } from "./types";
import { civicPhases } from "./query";
import { cadastralContexts, electoralSource } from "./street-areas";

const types: Record<CivicKind, string> = {
  delibera: "AdministrativeDecision",
  determina: "AdministrativeAct",
  atto: "AdministrativeAct",
  consiglio: "SessionItem",
  commissione: "SessionItem",
  segnalazione: "CivicReport",
  monitoraggio: "MonitoringCase",
  proposta: "CivicProposal",
  progetto: "PublicProject",
  intervento: "PlannedPublicWork",
  contratto: "PublicProcurementRecord",
  programma: "CivicProposal",
  tema: "CivicTheme",
};
export const iri = (key: string, id: string) =>
  "/temi?" + key + "=" + encodeURIComponent(id);
export const ref = (id: string) => ({ "@id": iri("rif", id) });

// Project the same identities onto the existing federated ontology. A mention
// is a qualified association, never a schema:location of a completed project.
export function civicGraph(data: CivicIndex) {
  const placeRef = (id: string) => ({ "@id": iri("luogo", id) });
  const edgeRef = (edge: PlaceLink) => ({
    "@id": iri("legame", [edge.type, edge.from, edge.to].join("|")),
  });
  const byChild = new Map<string, PlaceLink[]>(),
    byParent = new Map<string, PlaceLink[]>();
  for (const edge of data.placeLinks ?? []) {
    byChild.set(edge.from, [...(byChild.get(edge.from) ?? []), edge]);
    byParent.set(edge.to, [...(byParent.get(edge.to) ?? []), edge]);
  }
  const archives = data.archiveIndex?.references ?? [];
  const byPlace = new Map<string, { "@id": string }[]>();
  const archiveRef = (r: (typeof archives)[number]) => ({
    "@id": iri("archivio", r.archive + ":" + r.id),
  });
  for (const r of archives)
    for (const link of r.links) {
      const refs = byPlace.get(link.id) ?? [];
      refs.push(archiveRef(r));
      byPlace.set(link.id, refs);
    }
  const articles = data.articleIndex?.articles ?? [];
  const associations = data.streetAreas?.associations ?? [];
  const relationRef = (id: string) => ({
    "@id": iri("relazione-territoriale", id),
  });
  const registered = new Set(data.streetAreas?.registeredIds ?? []);
  const resolution = data.streetAreas?.resolution ?? {};
  const spatialStatus = new Map(
    data.streetAreas?.spatial?.dispositions.map((r) => [r.odonymId, r.status]),
  );
  const named = new Map(
    (data.streetAreas?.spatial?.references.named ?? []).map((r) => [
      r.odonymId,
      r.targetId,
    ]),
  );
  const electoral = new Map(
    (data.streetAreas?.spatial?.references.electoral ?? []).map((r) => [
      r.odonymId,
      r,
    ]),
  );
  const outgoing = new Map<string, string[]>();
  const incoming = new Map<string, string[]>();
  for (const a of associations) {
    outgoing.set(a.odonymId, [...(outgoing.get(a.odonymId) ?? []), a.id]);
    incoming.set(a.areaId, [...(incoming.get(a.areaId) ?? []), a.id]);
  }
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
        "dct:identifier": "tema:" + id,
        "skos:prefLabel": label,
      })),
      ...Object.entries(civicPhases).map(([id, label]) => ({
        "@id": iri("fase", id),
        "@type": "skos:Concept",
        "skos:prefLabel": label,
      })),
      ...(data.placeLinks ?? []).map((edge) => ({
        ...edgeRef(edge),
        "@type": "lt:PlaceRelation",
        "lt:relationFrom": placeRef(edge.from),
        "lt:relationTo": placeRef(edge.to),
        "dct:type": edge.type,
        "dct:description": edge.source,
        "prov:wasDerivedFrom": { "@id": edge.url },
      })),
      ...archives.map((r) => ({
        ...archiveRef(r),
        "@type": "lt:ArchiveReference",
        "dct:title": r.title,
        "dct:type": r.archive,
        "dct:relation": { "@id": r.href },
        "prov:wasDerivedFrom": { "@id": r.source ?? r.href },
        "lt:archiveEvidence": r.links.map((link) => ({
          "schema:about": placeRef(link.id),
          "dct:type": link.method,
        })),
      })),
      ...articles.map((a) => ({
        "@id": a.url,
        "@type": "schema:Article",
        "schema:headline": a.title,
        "schema:publisher": a.publisher,
        "schema:datePublished": a.publishedAt ?? undefined,
        "schema:mentions": a.mentions.map((m) => placeRef(m.id)),
        "dct:relation": a.sessions.map((id) => ({
          "@id": "/convocazioni/" + encodeURIComponent(id),
        })),
        "lt:bodyEvidence": a.mentions
          .filter((m) => m.bodyReviewedAt)
          .map((m) => ({
            "schema:about": placeRef(m.id),
            "schema:dateModified": m.bodyReviewedAt,
            "prov:wasDerivedFrom": { "@id": a.url },
          })),
        "lt:headlineEvidence": a.mentions
          .filter((m) => m.headline)
          .map((m) => ({
            "schema:about": placeRef(m.id),
            "schema:value": m.confidence,
            "prov:wasDerivedFrom": { "@id": a.url },
          })),
      })),
      ...Object.values(data.places).map((p) => ({
        "@id": iri("luogo", p.id),
        "@type": [
          "lt:PlaceIdentity",
          ...(p.kind === "comune" ? ["lt:Municipality"] : []),
          ...(p.id.startsWith("foglio:") ? ["lt:CadastralSheet"] : []),
          ...(p.id.startsWith("anncsu:") ? ["lt:RegisteredOdonym"] : []),
          ...(p.kind === "strada" ? ["lt:Street"] : []),
          ...(p.kind === "quartiere" ? ["lt:Neighbourhood"] : []),
          ...(p.id.startsWith("loc:") ? ["lt:StatisticalLocality"] : []),
          ...(p.id.startsWith("sez:") ? ["lt:CensusSection"] : []),
          ...(p.id.startsWith("catasto:") ? ["lt:CadastralSection"] : []),
          ...(p.kind === "edificio" ? ["lt:Building"] : []),
          ...(p.kind === "microarea" && p.id.startsWith("area:")
            ? ["lt:NamedArea"]
            : []),
        ],
        "lt:spatialReviewStatus": spatialStatus.get(p.id),
        "lt:areaAssociationStatus": registered.has(p.id)
          ? (resolution[p.id] ?? "unresolved")
          : undefined,
        "lt:odonymNameReference": named.has(p.id)
          ? { "@id": iri("luogo", named.get(p.id)!) }
          : undefined,
        "lt:electoralRegisterReference": electoral.has(p.id)
          ? {
              "dct:date": "2020-10",
              "schema:value": electoral.get(p.id)!.sections,
              "lt:matchMethod": electoral.get(p.id)!.matchMethod,
              "prov:wasDerivedFrom": { "@id": electoralSource },
            }
          : undefined,
        "lt:historicalAreaContext": Object.hasOwn(cadastralContexts, p.id)
          ? {
              "schema:about": {
                "@id": iri(
                  "luogo",
                  cadastralContexts[p.id as keyof typeof cadastralContexts]
                    .historicalArea,
                ),
              },
              "prov:wasDerivedFrom": {
                "@id":
                  cadastralContexts[p.id as keyof typeof cadastralContexts]
                    .reference,
              },
            }
          : undefined,
        "lt:hasStreetAreaAssociation": outgoing.get(p.id)?.map(relationRef),
        "lt:hasAssociatedOdonymRelation": incoming.get(p.id)?.map(relationRef),
        "dct:title": p.label,
        "skos:prefLabel": p.label,
        "skos:altLabel": p.sourceLabel,
        "lt:sourcePlaceLabel": p.sourceLabel ?? p.label,
        "lt:nameSource": p.nameSource ? { "@id": p.nameSource } : undefined,
        "lt:outgoingPlaceRelation": byChild.get(p.id)?.map(edgeRef),
        "lt:incomingPlaceRelation": byParent.get(p.id)?.map(edgeRef),
        "lt:archiveReference": byPlace.get(p.id),
        "lt:mentionedInBody": articles
          .filter((a) =>
            a.mentions.some((m) => m.id === p.id && m.bodyReviewedAt),
          )
          .map((a) => ({ "@id": a.url })),
        "lt:mentionedInHeadline": articles
          .filter((a) => a.mentions.some((m) => m.id === p.id && m.headline))
          .map((a) => ({ "@id": a.url })),
        "lt:censusContext": data.population?.byPlace[p.id]
          ? {
              "lt:residents2023": data.population.byPlace[p.id].population,
              "lt:coveredSections2023": data.population.byPlace[p.id].covered,
              "lt:totalSections": data.population.byPlace[p.id].sections,
              "prov:wasDerivedFrom": { "@id": data.population.source.url },
            }
          : undefined,
        "dct:identifier": p.id,
        "lt:mapSheet":
          p.kind === "edificio" && p.precision === "punto" && p.sheetId
            ? {
                "schema:about": { "@id": iri("luogo", "foglio:" + p.sheetId) },
                "dct:type": "intersezione",
                "schema:value": "media",
                "prov:wasDerivedFrom": {
                  "@id": data.places["foglio:" + p.sheetId].sourceUrl,
                },
              }
            : undefined,
        "lt:siteStreet": p.street
          ? {
              "schema:about": { "@id": iri("luogo", p.street.id) },
              "prov:wasDerivedFrom": { "@id": p.street.url },
              "dct:description": p.street.source,
            }
          : undefined,
        "dct:type": p.kind,
        "dct:source": p.sourceUrl ? { "@id": p.sourceUrl } : p.source,
        "dct:isPartOf": byChild
          .get(p.id)
          ?.filter((e) => isContainment(e.type))
          .map((e) => placeRef(e.to)),
        "dct:hasPart": byParent
          .get(p.id)
          ?.filter((e) => isContainment(e.type))
          .map((e) => placeRef(e.from)),
        "schema:geo":
          p.kind === "edificio" && p.precision === "punto"
            ? {
                "@type": "schema:GeoCoordinates",
                "schema:latitude": p.lat,
                "schema:longitude": p.lon,
              }
            : undefined,
        "prov:wasDerivedFrom": [...new Set([p.sourceUrl, p.frameSourceUrl])]
          .filter(Boolean)
          .map((url) => ({ "@id": url })),
      })),
      ...associations.map((a) => ({
        ...relationRef(a.id),
        "@type": "lt:StreetAreaAssociation",
        "lt:associationOdonym": { "@id": iri("luogo", a.odonymId) },
        "lt:associationArea": { "@id": iri("luogo", a.areaId) },
        "lt:associationExtent": a.extent,
        "lt:associationScope": a.scope,
        "lt:associationMethod": a.method,
        "lt:matchMethod": a.matchMethod,
        "lt:sourceStreetLabel": a.reportedLabel,
        "dct:date": a.source.date,
        "dct:description": a.source.label,
        "lt:supportBand": a.support,
        "lt:associationConfidence": a.confidence,
        "prov:wasDerivedFrom": [
          a.source.url,
          ...(a.additionalSources ?? []),
        ].map((url) => ({ "@id": url })),
      })),
      ...data.records.map((r) => ({
        ...ref(r.id),
        "@type": "lt:" + types[r.kind],
        // The register and atlas share a single qualified node per CUP or CIG.
        // Keep every lookup key, without assigning several primary identifiers.
        "dct:identifier":
          /^(?:contratto:[A-Z0-9]{10}|progetto:[A-Z]\d{2}[A-Z]\d{11})$/.test(
            r.id,
          )
            ? r.id.split(":")[1]
            : r.id,
        "schema:identifier": [r.id, ...(r.aliases ?? [])],
        ...(r.kind === "progetto" && {
          "lt:subjectKind": "entity",
          "lt:domainType": "project.project",
        }),
        ...(r.kind === "delibera" && {
          "lt:subjectKind": "entity",
          "lt:domainType": "document.act",
        }),
        "dct:title": r.title,
        "dct:date": r.date,
        "lt:sessionEvidence": r.sessionEvidence,
        "lt:proponent": r.proponent,
        "lt:firstReported": r.firstReported,
        "lt:reportStatus": r.reportStatus,
        "lt:projectFunding": r.funding
          ? {
              "dct:identifier": r.funding.cup,
              "schema:currency": "EUR",
              "lt:fundedPNRR": r.funding.funded,
              "lt:paidPNRR": r.funding.paid,
              "dct:date": r.funding.asOf,
              "prov:wasDerivedFrom": { "@id": r.funding.source.url },
            }
          : undefined,
        "schema:url": { "@id": r.href },
        "prov:wasDerivedFrom": r.sources.map((s) => ({ "@id": s.url })),
        "dct:relation": r.relations?.map((id) => ref(canonical.get(id) ?? id)),
        "dct:subject": r.themes
          .filter((t) => t.id !== "non_classificato")
          .map((t) => ({ "@id": iri("argomento", t.id) })),
        "dct:spatial":
          r.geoScope === "comunale"
            ? { "@type": "schema:City", "schema:name": "Lamezia Terme" }
            : undefined,
        "lt:geographicScope": r.geoScope,
        "lt:scopeEvidence": r.scopeEvidence,
        "schema:mentions": r.placeIds
          .filter(
            (id) =>
              !r.placeEvidence?.[id] ||
              r.placeEvidence[id].method === "testo" ||
              r.placeEvidence[id].method === "documento",
          )
          .map((id) => ({
            "@id": iri("luogo", id),
          })),
        "schema:hasPart": [
          ...r.placeIds.map((id) => ({
            "@type": "lt:LocationEvidence",
            "dct:identifier": JSON.stringify(["luogo", r.id, id]),
            "schema:about": { "@id": iri("luogo", id) },
            "lt:indicatesPlace": { "@id": iri("luogo", id) },
            "schema:value": r.placeConfidence[id],
            "dct:type": r.placeEvidence?.[id]?.method,
            "dct:description": r.placeEvidence?.[id]?.source.label,
            "prov:wasDerivedFrom": r.placeEvidence?.[id]
              ? { "@id": r.placeEvidence[id].source.url }
              : r.sources.map((s) => ({ "@id": s.url })),
            "dct:relation": r.placeEvidence?.[id]?.via
              ? ref(r.placeEvidence[id].via!)
              : undefined,
          })),
          ...r.themes.map((t) => ({
            "@type": "lt:ClassificationAssignment",
            "dct:identifier": JSON.stringify(["tema", r.id, t.id]),
            "prov:wasDerivedFrom": r.sources.map((s) => ({ "@id": s.url })),
            "lt:classificationMethod": CIVIC_CLASSIFICATION_VERSION,
            "lt:classificationFacet": "tema",
            ...(t.id === "non_classificato"
              ? { "lt:classificationStatus": "review_required" }
              : {
                  "lt:classificationStatus": "classified",
                  "lt:assignedConcept": { "@id": iri("argomento", t.id) },
                }),
            "schema:about": { "@id": iri("argomento", t.id) },
            "schema:value": t.confidence,
            "dct:description": t.evidence,
          })),
          {
            "@type": "lt:SourceAssertion",
            "dct:identifier": JSON.stringify(["fase", r.id]),
            "prov:wasDerivedFrom": r.sources.map((s) => ({ "@id": s.url })),
            "schema:about": { "@id": iri("fase", r.phase) },
            "dct:description": r.phaseEvidence,
          },
        ],
      })),
    ],
  };
}
