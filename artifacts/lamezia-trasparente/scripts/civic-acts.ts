import { readFileSync } from "node:fs";
import type { CivicInput } from "../../../lib/civic-atlas/src/types";
import canonical from "../../../data/public/canonical/civic-snapshot.json";
import tracked from "../../../data/public/contracts/anac-bdncp/latest.json";
import authority from "../../../data/public/contracts/anac-authority/latest.json";
import awards from "../../../data/public/contracts/anac-awards/latest.json";
import execution from "../../../data/public/contracts/anac-execution/latest.json";
import { validateAnacBdncpSyncSnapshot } from "../src/lib/anacBdncpSync";
import { validateAnacAuthorityDiscoverySnapshot } from "../src/lib/anacAuthorityDiscovery";
import { buildStaticContractsDataset } from "../src/lib/staticContractsDataset";
import { municipalContractEvents } from "../src/lib/municipalContractEvents";
import { buildJourneys } from "../src/lib/buildJourneys";
import { buildContractIndex } from "../src/lib/contractIndex";
import { contractProcess } from "../src/lib/contractProcess";
import { contractPlan } from "../src/lib/contractPlans";
import { procurementText } from "../src/lib/procurementText";
import { isCancelled } from "../src/lib/contractJourney";
import { bdncpUrlForCig } from "../src/lib/bdncp";
import { pnrrLiquidations } from "../src/lib/pnrrSpending";
import { getNurseryExteriorProject } from "../src/lib/pnrrNurseryExteriorProjects";
import { describeProject } from "../src/lib/pnrrTopics";
import {
  fonteProposta,
  programmaMandato,
  proposteMandato,
} from "../src/data/programmaMandato";
import { riscontriMandato } from "../src/data/programmaRiscontri";
import roads from "../src/components/notte/tratti.json";
import { sensitiveTitle } from "./civic-publications";
import { JCITYGOV_ALBO_OFFICIAL_URL } from "../src/lib/jcitygovAlboSnapshot";

const municipality = "Comune di Lamezia Terme";
const alboId = (number: string) => "albo:albo-" + number.replace("/", "-");

function programme(): CivicInput[] {
  return proposteMandato.map((p) => {
    const links = riscontriMandato.filter(
      (link) => link.promiseId === p.id && !link.isPlaceholder,
    );
    return {
      id: "programma:" + p.id,
      kind: "programma",
      title: p.titolo,
      text: [p.tema, p.azione, p.luogo].filter(Boolean).join(" · "),
      themeIds: [p.area],
      date: programmaMandato.dataPubblicazione,
      body: "Programma elettorale 2025",
      href: "/promessometro?proposta=" + encodeURIComponent(p.id),
      relations: links.flatMap((link) =>
        link.internalId
          ? [
              (link.actType === "delibera" ? "delibera:" : "albo:") +
                link.internalId,
            ]
          : [],
      ),
      sources: [
        { label: "Programma · pag. " + p.pagina, url: fonteProposta(p) },
        ...links.flatMap((link) =>
          link.externalUrl
            ? [{ label: "Riscontro · " + link.title, url: link.externalUrl }]
            : [],
        ),
      ],
    };
  });
}

// Keep the PNRR building, the municipal exterior project and each individual
// payment decision separate. A liquidation never certifies completion.
function relatedWorks(): CivicInput[] {
  const rows: CivicInput[] = [];
  for (const project of canonical.pnrr.projects) {
    const exterior = getNurseryExteriorProject(project.cup);
    if (!exterior) continue;
    const decision = "delibera:giunta:2026:" + exterior.decisionNumber;
    rows.push({
      id: "progetto:" + exterior.cup,
      kind: "progetto",
      title: describeProject(project).name + " · Opere supplementari",
      body: "Giunta comunale",
      date: "2026-12-07",
      href: "/pnrr/" + project.cup,
      phase: "deliberato",
      phaseEvidence:
        "Approvato il progetto esecutivo delle opere supplementari del Comune.",
      relations: [decision, "progetto:" + project.cup],
      sources: [
        {
          label: "Giunta · delibera n. " + exterior.decisionNumber + "/2026",
          url: JCITYGOV_ALBO_OFFICIAL_URL,
        },
      ],
    });
  }
  for (const act of pnrrLiquidations) {
    const number = /Albo (\d{4}\/\d+)/.exec(act.source)?.[1];
    const register = /Registro generale (\d+)\/(\d{4})/.exec(act.source);
    if (!register && !number)
      throw new Error("Missing public act reference: " + act.source);
    rows.push({
      id: number
        ? alboId(number)
        : "determina:rg:" + register![2] + ":" + register![1],
      kind: "determina",
      title: act.title + " · Liquidazione · " + act.scope,
      body: municipality,
      date: act.date,
      href: "/pnrr/" + act.cup,
      phase: "menzione",
      phaseEvidence:
        "La liquidazione disposta non dimostra l’esecuzione del pagamento o l’ultimazione dei lavori.",
      relations: ["progetto:" + act.cup],
      sources: [
        {
          label: act.source,
          url: number ? JCITYGOV_ALBO_OFFICIAL_URL : act.url,
        },
      ],
    });
  }
  return rows;
}

// Follow the same public projections, validation and joins as vite.config.ts.
// The only JCityGov input is the approved minimal contract index.
function procurement(): CivicInput[] {
  const local = municipalContractEvents(canonical.albo);
  const anac = validateAnacBdncpSyncSnapshot(tracked);
  const data = buildStaticContractsDataset(
    canonical.albo,
    anac,
    validateAnacAuthorityDiscoverySnapshot(authority),
    local,
  );
  const observation = buildJourneys(
    data,
    awards,
    execution as Parameters<typeof buildJourneys>[2],
    anac.cigDetails,
  );
  const { register } = buildContractIndex(data, observation, anac.cigDetails);
  const lotTitles = new Map(
    data.authorityDiscovery.records.map((r) => [
      r.cig,
      procurementText(r.title ?? ""),
    ]),
  );
  const rows: CivicInput[] = [];
  const planIds = new Set<string>();
  const urls = new Map<string, string>();
  for (const contract of data.contracts) {
    const cig = contract.cig;
    if (!cig) continue;
    const href = "/contratti/" + contract.id;
    urls.set(cig, href);
    const journey = observation.journeys[cig];
    const ref = register.refs[cig];
    const process = contractProcess(contract, journey, ref);
    // The short register heading can cut off a street or a CUP. Resolve
    // from the public lot title too, without copying it into the index.
    const lot = lotTitles.get(cig) ?? "";
    const sensitive = sensitiveTitle(process.title + " " + lot);
    const cup = journey.cup;
    const plan = contractPlan(cig);
    if (plan && plan.cup === cup && !planIds.has(plan.cup)) {
      planIds.add(plan.cup);
      const inPnrr = canonical.pnrr.projects.some(
        (project) => project.cup === plan.cup,
      );
      rows.push({
        id: "intervento:piano:" + plan.cup,
        kind: "intervento",
        title: plan.title,
        date: plan.date,
        body: municipality,
        href: inPnrr ? "/pnrr/" + plan.cup : href,
        phase: "proposto",
        phaseEvidence:
          "Intervento nello schema del programma triennale. Data dell’avviso.",
        relations: ["progetto:" + plan.cup],
        sources: [
          {
            label: plan.label + " · pag. " + plan.page,
            url: plan.url + "#page=" + plan.page,
          },
        ],
      });
    }

    const decision =
      !journey.withheld && !isCancelled(journey)
        ? journey.events.find(
            (e) =>
              !e.context &&
              e.date &&
              (e.url || e.archive) &&
              (e.kinds.includes("completion") ||
                e.kinds.includes("regularExecution")),
          )
        : undefined;
    const bdncp = bdncpUrlForCig(cig);
    const acts = (journey.acts ?? []).filter((a) =>
      /^\d{4}\/\d+$/.test(a.number),
    );
    rows.push({
      id: "contratto:" + cig,
      kind: "contratto",
      title: sensitive ? "Procedura · CIG " + cig : process.title,
      text: sensitive ? undefined : lot,
      noGeo: sensitive,
      date: decision?.date ?? ref.publication ?? process.lastDay,
      href,
      body: municipality,
      themeIds: [process.category],
      relations: [
        ...(cup ? ["progetto:" + cup] : []),
        ...acts.map((a) => alboId(a.number)),
      ],
      sources: [
        ...(decision
          ? [
              {
                label: decision.source,
                url:
                  decision.url?.includes("/data/public/albo/documents/") ||
                  decision.url?.includes("/papca/display/")
                    ? JCITYGOV_ALBO_OFFICIAL_URL
                    : decision.url || decision.archive!,
              },
            ]
          : []),
        ...(bdncp && ref.source !== "Albo"
          ? [{ label: "ANAC · CIG " + cig, url: bdncp }]
          : []),
        { label: "Fascicolo · CIG " + cig, url: href },
      ],
      // Only explicit completion of this lot counts. Never propagate the
      // conclusion to other CIGs, or to the project sharing its CUP.
      ...(decision
        ? {
            phase: "realizzato" as const,
            phaseEvidence:
              (decision.label || "Ultimazione registrata") +
              ". Solo per il contratto " +
              cig +
              "." +
              (decision.dateLabel
                ? " Data del documento · " + decision.dateLabel + "."
                : ""),
          }
        : {
            phase: "menzione" as const,
            phaseEvidence:
              "Fascicolo della procedura · " + process.stageLabel + ".",
          }),
    });
  }
  for (const event of local.events) {
    const cig = event.contractIdentityCigs[0];
    if (event.albo?.provider !== "jcitygov" || !event.publicationNumber || !cig)
      continue;
    rows.push({
      id: alboId(event.publicationNumber),
      kind: "determina",
      title: event.title,
      body: municipality,
      date: event.date,
      href: urls.get(cig) ?? "/contratti",
      relations: ["contratto:" + cig],
      sources: [
        { label: "Albo · " + event.publicationNumber, url: local.officialUrl },
      ],
    });
  }
  return rows;
}

type Point = [number, number];
type Polygon = Point[][];
type Section = {
  properties: { sezione_censimento_id: string };
  geometry:
    | { type: "Polygon"; coordinates: Polygon }
    | { type: "MultiPolygon"; coordinates: Polygon[] };
};

// A point on a boundary cannot be attributed to either adjoining section.
// Holes, overlaps and points outside the municipal polygons remain unresolved.
function inRing([x, y]: Point, ring: Point[]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[j],
      [c, d] = ring[i];
    if (
      Math.abs((x - a) * (d - b) - (y - b) * (c - a)) < 1e-14 &&
      x >= Math.min(a, c) &&
      x <= Math.max(a, c) &&
      y >= Math.min(b, d) &&
      y <= Math.max(b, d)
    )
      return null;
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a)
      inside = !inside;
  }
  return inside;
}

export function sectionOfPoint(point: Point, sections: Section[]): string[] {
  const hits = sections.filter(({ geometry: g }) => {
    const polygons = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    return polygons.some(
      ([outer, ...holes]) =>
        inRing(point, outer) === true &&
        holes.every((ring) => inRing(point, ring) === false),
    );
  });
  return hits.length === 1
    ? ["sez:" + hits[0].properties.sezione_censimento_id]
    : [];
}

function nightReports(): CivicInput[] {
  const path = new URL(
    "../../../data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
    import.meta.url,
  );
  const { features } = JSON.parse(readFileSync(path, "utf8")) as {
    features: Section[];
  };
  return roads.map((road) => ({
    id: "segnalazione:notte:" + road.centro_lat + ":" + road.centro_lon,
    aliases: ["segnalazione:notte:" + road.posizione],
    kind: "segnalazione",
    title: "Illuminazione e traffico · " + road.titolo,
    text: [
      road.strada,
      road.localita === "Case sparse" ? "" : road.localita,
    ].join(" · "),
    geoIds: [
      ...new Set(
        road.cuts.flatMap((p) => sectionOfPoint([p.lon, p.lat], features)),
      ),
    ],
    themeIds: ["mobilita", "lavori_infrastrutture"],
    href: "/atlante-notturno#dossier-" + road.posizione,
    body: "Lamezia di notte",
    phase: "menzione",
    phaseEvidence:
      "Tratto da verificare. Le sezioni si riferiscono ai punti di osservazione del dossier.",
    sources: [
      {
        label: "Dossier · " + road.posizione,
        url: "/notte/dossier/" + road.file,
      },
    ],
  }));
}

export function civicOtherActs(): CivicInput[] {
  return [
    ...programme(),
    ...relatedWorks(),
    ...procurement(),
    ...nightReports(),
  ];
}
