// Il registro dell’Albo come grafo: ogni pubblicazione è un nodo, con il tipo,
// l’argomento e l’atto che pubblica. Il file si ricostruisce a ogni build.
//
//   node scripts/albo-registro-grafo.mjs            scrive il JSON-LD del sito
//   node scripts/albo-registro-grafo.mjs --stdout   lo stampa, per i controlli
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { atlasCards, readArchiveLinks } from "./civic/archiveLinks.mjs";
import { atlasAwardNodes, buildEntities, entityNodes, readEntitySources } from "./civic/entities.mjs";
import { requireSafeRegister, voci } from "./albo-registro.mjs";

const output = new URL(
  "../artifacts/lamezia-trasparente/public/data/albo-registro.jsonld",
  import.meta.url,
);
const TINNVISION = "https://albo.tinnvision.cloud/?ente=00301390795";
const concept = (scheme, id) => ({ "@id": `/data/albo-registro.jsonld#${scheme}-${id}` });
const it = (text) => ({ "@value": text, "@language": "it" });
export const publicationPath = (number) =>
  `/albo/albo-${number.replace("/", "-")}`;

const SCHEMES = [
  ["tipo", "tipi", "Tipi di pubblicazione dell’Albo"],
  ["ufficio", "uffici", "Uffici che pubblicano sull’Albo"],
  ["tema", "temi", "Temi civici degli atti"],
  ["argomento", "argomenti", "Argomenti degli atti"],
];

function vocabulary() {
  return SCHEMES.flatMap(([scheme, list, title]) => {
    const node = { "@id": `/data/albo-registro.jsonld#${list}` };
    return [
      {
        ...node,
        "@type": ["skos:ConceptScheme", "lt:TaxonomyScheme"],
        "dct:identifier": `albo:${list}:${voci.versione}`,
        "dct:title": it(title),
        "owl:versionInfo": voci.versione,
        "lt:hasTaxonomyConcept": voci[list].map(({ id }) => concept(scheme, id)),
      },
      ...voci[list].map((entry) => ({
        ...concept(scheme, entry.id),
        "@type": ["skos:Concept", "lt:TaxonomyConcept"],
        "dct:identifier": `albo:${scheme}:${entry.id}`,
        "skos:notation": entry.id,
        "skos:prefLabel": it(entry.nome),
        "skos:inScheme": node,
        ...(entry.tema && { "skos:broader": concept("tema", entry.tema) }),
      })),
    ];
  });
}

// Le sedute portano nell’identificativo il numero della loro convocazione,
// oppure quello della scheda comunale.
const sessions = [
  ...new Set(
    [
      ...readFileSync(
        new URL(
          "../artifacts/lamezia-trasparente/src/data/councilSessionV0Reviewed.ts",
          import.meta.url,
        ),
        "utf8",
      ).matchAll(/\bid: "(albo-20\d\d-\d+-[a-z0-9-]+)"/g),
    ].map((match) => match[1]),
  ),
];
const sessionsOf = ({ number, detail }) => {
  const [year, n] = number.split("/");
  return sessions
    .filter((id) =>
      [n, detail].some((key) => key && id.startsWith(`albo-${year}-${key}-`)),
    )
    .map((id) => ({ "@id": `/convocazioni/${id}` }));
};

const theme = new Map(voci.argomenti.map((a) => [a.id, a.tema]));

// Le URI coincidono con l'Atlante. Un CIG citato senza riscontro rimane una
// menzione. Solo i CUP verificati nel catalogo comunale ricevono il rinvio PNRR.
const contractRef = (cig) => ({ "@id": "/temi?rif=contratto%3A" + cig });
const projectRef = (cup) => ({ "@id": "/temi?rif=progetto%3A" + cup });
const reference = (number) => ({ "@id": publicationPath(number) });
function archiveNodes(links) {
  const cards = new Map(links.rows.map((row) => [row.cig, row]));
  const pnrr = new Set(links.pnrrCups);
  return [
    ...Object.entries(links.byCig).map(([cig, numbers]) => {
      const row = cards.get(cig);
      const confirmed = row.status === "linked" || row.status === "no-cup";
      return {
        ...contractRef(cig),
        ...(confirmed && { "@type": "lt:PublicProcurementRecord" }),
        "dct:identifier": cig,
        "dct:isReferencedBy": numbers.map(reference),
        ...(row.cups.length && { "dct:relation": row.cups.map(projectRef) }),
        "prov:wasDerivedFrom": [
          ...numbers.map(reference),
          ...(confirmed ? [{ "@id": "https://api.anticorruzione.it/apicig/1.0.0/getSmartCig/" + cig }] : []),
        ],
      };
    }),
    ...Object.entries(links.byCup).map(([cup, cigs]) => ({
      ...projectRef(cup),
      "@type": "lt:PublicProject",
      "lt:subjectKind": "entity",
      "lt:domainType": "project.project",
      "dct:identifier": cup,
      "dct:relation": cigs.map(contractRef),
      "prov:wasDerivedFrom": cigs.map(contractRef),
      ...(pnrr.has(cup) && { "dct:isPartOf": { "@id": "/data/public/canonical/civic-snapshot.json#/pnrr" } }),
    })),
  ];
}

export function registerGraph(register, links) {
  const { records, officialUrl, observedAt } = requireSafeRegister(register);
  const indexed = new Map(links?.rows.map(row => [row.number, row]));
  const source = (r) => ({
    "@id": r.source === "tinnvision" ? TINNVISION : officialUrl,
  });
  return {
    "@context": {
      "@base": "https://lamezia-trasparente.pages.dev/",
      lt: "https://lamezia-trasparente.pages.dev/ontology#",
      dct: "http://purl.org/dc/terms/",
      schema: "https://schema.org/",
      skos: "http://www.w3.org/2004/02/skos/core#",
      prov: "http://www.w3.org/ns/prov#",
      owl: "http://www.w3.org/2002/07/owl#",
      xsd: "http://www.w3.org/2001/XMLSchema#",
      "dct:issued": { "@type": "xsd:date" },
      "dct:date": { "@type": "xsd:date" },
      "dct:modified": { "@type": "xsd:dateTime" },
    },
    "@graph": [
      {
        "@id": "/albo/",
        "@type": "schema:Dataset",
        "dct:title": it("Registro dell’Albo Pretorio di Lamezia Terme"),
        "dct:modified": observedAt,
        "prov:wasDerivedFrom": [{ "@id": officialUrl }, { "@id": TINNVISION }],
        "schema:size": records.length,
      },
      ...vocabulary(),
      ...(links ? archiveNodes(links) : []),
      ...entityNodes(links?.entities),
      ...records.flatMap((r) => {
        const path = publicationPath(r.number);
        const row = indexed.get(r.number);
        const cig = r.cig ?? row?.cig;
        const proof = row?.document;
        const pdf = proof && { "@id": "/data/public/albo/documents/" + r.number.slice(0, 4) + "/" +
          proof.sha256 + ".pdf#page=" + proof.page };
        const act = r.act && {
          "@id": `${path}#atto`,
          "@type": "lt:AdministrativeDecision",
          "dct:identifier": [
            "comune-lamezia-terme",
            r.kind,
            r.office ?? "ufficio-non-indicato",
            r.act.number,
            r.act.date,
          ].join(":"),
          "lt:subjectKind": "entity",
          "lt:domainType": "document.act",
          "dct:date": r.act.date,
          ...(r.office && { "dct:creator": concept("ufficio", r.office) }),
          ...(r.topic && {
            "dct:subject": concept("argomento", r.topic),
            "lt:hasActTheme": concept("tema", theme.get(r.topic)),
          }),
          ...(cig && { "dct:relation": contractRef(cig) }),
          "prov:wasDerivedFrom": pdf ? [source(r), pdf] : source(r),
        };
        const announced = r.kind.startsWith("convocazione") ? sessionsOf(r) : [];
        return [
          {
            "@id": path,
            "@type": "lt:PublicationEvent",
            "dct:identifier": `albo:${r.number}`,
            "lt:subjectKind": "event",
            "lt:domainType": "document.publication",
            "dct:isPartOf": { "@id": "/albo/" },
            "dct:issued": r.start,
            ...(cig && { "dct:references": contractRef(cig) }),
            "lt:hasPublicationType": concept("tipo", r.kind),
            ...(r.topic && { "dct:subject": concept("argomento", r.topic) }),
            ...(act && {
              "lt:publishesAdministrativeDecision": { "@id": act["@id"] },
            }),
            ...(announced.length && { "dct:relation": announced }),
            "prov:wasDerivedFrom": source(r),
          },
          ...(act ? [act] : []),
        ];
      }),
    ],
  };
}

export function registerEdition(withAtlas = false) {
  const register = JSON.parse(
    readFileSync(
      new URL("../data/public/albo/registro.json", import.meta.url),
      "utf8",
    ),
  );
  const links = readArchiveLinks(register);
  const sources = readEntitySources();
  links.entities = buildEntities(links, sources);
  return {
    graph: registerGraph(register, links),
    links,
    cards: withAtlas ? atlasCards(sources.anac, links) : [],
    awards: withAtlas ? atlasAwardNodes(links, sources) : [],
  };
}

export function writeRegister({ graph, links }) {
  writeFileSync(output, JSON.stringify(graph) + "\n");
  writeFileSync(new URL("incroci-archivi.json", output), JSON.stringify(links) + "\n");
  console.log("Registro dell’Albo", { pubblicazioni: links.coverage.publications });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const edition = registerEdition();
  if (process.argv.includes("--stdout")) process.stdout.write(JSON.stringify(edition.graph) + "\n");
  else writeRegister(edition);
}
