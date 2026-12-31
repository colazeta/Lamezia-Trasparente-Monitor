import { readFileSync } from "node:fs";
import type { CivicInput, GeoHint } from "../../../lib/civic-atlas/src/types";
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
import { regionalProjectForContract, regionalProjectSource, regionalProjectSummary } from "../src/lib/regionalContractProjects";
import { buyerPages } from "../src/lib/contractBuyerActs";
import { priorActs } from "../src/lib/contractPriorActs";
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
import { reviewedLotPages, sensitiveTitle } from "./civic-publications";
import { JCITYGOV_ALBO_OFFICIAL_URL } from "../src/lib/jcitygovAlboSnapshot";

const municipality = "Comune di Lamezia Terme";
const alboId = (number: string) => "albo:albo-" + number.replace("/", "-");

// Read each commitment in its own numbered paragraph. “Umberto”, “palazzetto”
// and “scalo” alone are ambiguous outside these explicit programme contexts.
// The coastline is one area. Never distribute its mentions across beaches.
function programmeSites(p: (typeof proposteMandato)[number]): GeoHint[] {
  let ids: string[] = [];
  if (
    p.id === "murone-2025-04-11" &&
    p.luogo === "Grandinetti, Politeama e Umberto"
  )
    ids = [
      "edificio:teatro-grandinetti",
      "edificio:teatro-costabile",
      "edificio:teatro-umberto",
    ];
  if (
    p.pagina === 17 &&
    /^(?:Premessa · quartiere|Litorale ·|Ambiente marino · punto 1$|Servizi balneari ·|Ultimo paragrafo · manifestazioni)/.test(
      p.riferimento,
    )
  )
    ids = ["area:litorale-lametino"];
  if (
    p.pagina === 19 &&
    p.luogo === "Palazzetto dello Sport" &&
    p.riferimento.startsWith("Palazzetto ·")
  )
    ids = ["edificio:nuovo-palazzetto"];
  if (
    p.pagina === 21 &&
    p.luogo &&
    /aeroporto|area aeroportuale/i.test(p.luogo)
  )
    ids = ["loc:07916030011"];
  return ids.map((placeId) => ({
    placeId,
    text: "",
    method: "documento",
    source: {
      label: "Programma · pag. " + p.pagina + " · " + p.riferimento,
      url: fonteProposta(p),
    },
  }));
}

// A city plan has a municipal scope. A planned facility without an identified
// site, a regional measure or a generic “comunale” in the text does not.
const cityPlans = new Set([
  "Piano di protezione civile",
  "Piano di accessibilità urbana",
  "Revisione del piano del traffico",
  "Piano di trasformazione digitale",
  "Piano comunale del verde",
  "Piano contro il randagismo",
  "Piano urbano della mobilità sostenibile",
]);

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
      geoHints: programmeSites(p),
      citywide:
        cityPlans.has(p.titolo) ||
        /tutti i servizi comunali|in città e in periferia|nelle aree urbane e nei quartieri periferici/i.test(
          p.azione,
        ),
      date: programmaMandato.dataPubblicazione,
      body: "Programma elettorale 2025",
      href: "/promessometro?proposta=" + encodeURIComponent(p.id),
      relations: links.flatMap((link) =>
        // Un atto uscito dall'Albo resta una fonte citata, senza nodo proprio.
        link.internalId && !link.fuoriAlbo
          ? [
              (link.actType === "contratto"
                ? "contratto:"
                : link.actType === "delibera"
                  ? "delibera:"
                  : "albo:") + link.internalId,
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

// Exact CIGs from public notices whose ANAC subjects omit the site. Keep
// these on the lot. The school annex lists service locations, not a finding
// that every school was served or that a work at any one of them is related.
const documentedSites: Record<
  string,
  { label: string; url: string; ids: string[] }
> = {
  BD3715C785: {
    label: "Comune · bando del 6 ottobre 2026 · MePA 6616180 · CIG BD3715C785",
    url: "https://comune.lamezia-terme.cz.it/it/news/2052268",
    ids: ["edificio:stadio-dippolito"],
  },
  "8854501560": {
    label: "Ministero della Cultura · edificio 0791600606 · CIG 8854501560",
    url: "https://trasparenza.cultura.gov.it/archivio96_atti-a-rilevanza-esterna-o-provvedimenti-di-tutela-e-valorizzazione_0_309019_950_1.html",
    ids: ["edificio:scuola-maggiore-perri"],
  },
  "8262800643": {
    label:
      "Gazzetta Ufficiale · 5ª serie speciale n. 42, 8 aprile 2022 · CIG 8262800643",
    url: "https://www.gazzettaufficiale.it/atto/contratti/caricaDettaglioAtto/originario?atto.codiceRedazionale=TX22BGA7156&atto.dataPubblicazioneGazzetta=2022-04-08",
    ids: [
      "area:parco-impastato",
      "area:parco-xxv-aprile",
      "area:parco-mastroianni",
    ],
  },
  B312BA58C7: {
    label:
      "TuttoGare · refezione 2024–2027 · CIG B312BA58C7 · allegato C, plessi scolastici",
    url: "https://cmdrc.tuttogare.it/allegati/open.php?codice=67&filename=YWxsZWdhdG8tYy5wbGVzc2ktc2NvbGFzdGljaS5wZGY%3D&general_connection=1&sourceID=7&sourceType=Z2FyZS1wdWJsaWM%3D",
    // Only named campuses already in the gazetteer. The primary school
    // Nicotera is distinct from the secondary school of the same name.
    ids: [
      "edificio:scuola-maggiore-perri",
      "edificio:scuola-bella",
      "edificio:scuola-don-milani-san-teodoro",
      "edificio:scuola-scina",
      "edificio:scuola-fronti",
      "edificio:scuola-nicholas-green",
      "edificio:scuola-borrello",
      "edificio:scuola-san-pietro",
      "quartiere:savutano",
      "loc:07916010011",
    ],
  },
};

function lotSites(cig: string): GeoHint[] {
  const sites = reviewedLotPages(cig);
  const document = documentedSites[cig];
  if (document) {
    const { label, url, ids } = document;
    for (const placeId of ids)
      sites.push({
        method: "documento",
        text: "",
        placeId,
        source: { label, url },
      });
  }
  // These citations identify the CIG and the fact on specific pages.
  for (const step of priorActs(cig)) {
    if (step.context || !step.label || !step.url || sensitiveTitle(step.label))
      continue;
    sites.push({
      text: step.label,
      method: "documento",
      source: { label: step.source, url: step.url },
    });
  }
  for (const page of buyerPages) {
    const lot = page.lots.find((entry) => entry.cig === cig);
    if (lot && !sensitiveTitle(lot.title))
      sites.push({
        text: lot.title,
        method: "documento",
        source: { label: "TuttoGare · CIG " + cig, url: page.url },
      });
  }
  return sites;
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
  const regionalIds = new Set<string>();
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

    const regional =
      !journey.withheld && !isCancelled(journey) && !ref.discrepancies?.length
        ? regionalProjectForContract(cig, cup, data.procurementEvents)
        : undefined;
    if (
      regional &&
      !regionalIds.has(regional.cup) &&
      !canonical.pnrr.projects.some((project) => project.cup === regional.cup)
    ) {
      regionalIds.add(regional.cup);
      const source = regionalProjectSource(regional);
      rows.push({
        id: "progetto:" + regional.cup,
        kind: "progetto",
        title: regional.title,
        body: regionalProjectSummary(regional),
        date: regional.date,
        href: source.url,
        phase: "finanziato",
        phaseEvidence: "PAC regionale, non PNRR. Anticipazione autorizzata; pagamento non verificato.",
        relations: ["contratto:" + cig],
        sources: [source, {
          label: "Albo · " + regional.binding.publicationNumber,
          url: JCITYGOV_ALBO_OFFICIAL_URL,
        }],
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
      geoHints: sensitive || journey.withheld ? [] : lotSites(cig),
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

type SheetMap = Record<string, { geometry: Section["geometry"] }>;
const cadastral = JSON.parse(
  readFileSync(new URL("../src/data/casa/fogli.json", import.meta.url), "utf8"),
) as { sheets: SheetMap; sources: { catalog: string } };

// The web outlines are simplified by 1–3 m. Reject proximity to ANY edge,
// including holes or another sheet, even when only one polygon contains
// the point. Local tangent-plane distances suffice for the 10 m exclusion.
function nearEdge([lon, lat]: Point, ring: Point[]) {
  const east = 111320 * Math.cos((lat * Math.PI) / 180);
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const x = (ring[j][0] - lon) * east,
      y = (ring[j][1] - lat) * 111000;
    const dx = (ring[i][0] - ring[j][0]) * east,
      dy = (ring[i][1] - ring[j][1]) * 111000;
    const lengthSq = dx * dx + dy * dy;
    const t = lengthSq
      ? Math.min(1, Math.max(0, -(x * dx + y * dy) / lengthSq))
      : 0;
    if ((x + t * dx) ** 2 + (y + t * dy) ** 2 <= 100) return true;
  }
  return false;
}
export function sheetOfPoint(
  point: Point,
  maps: SheetMap = cadastral.sheets,
): string | undefined {
  if (!point.every(Number.isFinite)) return;
  let hit: string | undefined;
  for (const [code, { geometry: g }] of Object.entries(maps)) {
    const parts = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    for (const part of parts) {
      if (part.some((ring) => nearEdge(point, ring))) return;
      const [outer, ...holes] = part;
      if (
        inRing(point, outer) !== true ||
        holes.some((ring) => inRing(point, ring) !== false)
      )
        continue;
      if (hit && hit !== code) return;
      hit = code;
    }
  }
  return hit;
}

function sheetHints(cuts: { lon: number; lat: number }[]): GeoHint[] {
  const ids = new Set(cuts.map((p) => sheetOfPoint([p.lon, p.lat])));
  return [...ids].flatMap((id) =>
    id
      ? [
          {
            method: "intersezione" as const,
            text: "",
            placeId: "foglio:" + id,
            source: {
              label:
                "Punto di osservazione del dossier nel foglio " +
                id +
                " · Agenzia delle Entrate tramite AgID",
              url: cadastral.sources.catalog,
            },
          },
        ]
      : [],
  );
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
    geoHints: sheetHints(road.cuts),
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
      "Tratto da verificare. Le sezioni e gli eventuali fogli riguardano solo i punti di osservazione del dossier.",
    sources: [
      {
        label: "Dossier · " + road.posizione,
        url: "/notte/dossier/" + road.file,
      },
    ],
  }));
}

const studiosCup = "F81B21005660002";
const studiosRegistry = {
  label: "OpenCUP · Studios di Lamezia Terme",
  url: "https://www.opencup.gov.it/portale/web/opencup/home/progetto/-/cup/" + studiosCup,
};

// Progetto di un ente esterno: non è un atto del Comune e non va nella
// serie dei pagamenti PNRR. L'inquadratura è dell'area, non del cantiere.
const studiosProject: CivicInput = {
  id: "progetto:" + studiosCup,
  kind: "progetto",
  title: "Studios di Lamezia Terme",
  date: "2026-12-10",
  body:
    "La Regione Calabria ha autorizzato il trasferimento anticipato di 300.000 € alla Calabria Film Commission: è il saldo dell’addendum, non un nuovo finanziamento né un pagamento verificato. Il decreto fissa il collaudo entro il 31 dicembre 2026 e il rendiconto entro il 31 gennaio 2027. Collaudo e apertura non sono attestati.",
  href: studiosRegistry.url,
  sources: [
    {
      label: "Regione Calabria · decreto 21670/2026, dispositivo",
      url: "https://www.regione.calabria.it/wp-content/uploads/2026/12/Atto_numero_21670_del_10-12-2026.pdf#page=10",
    },
    studiosRegistry,
    {
      label: "Calabria Film Commission · gara degli Studios, CIG 935705560E",
      url: "https://www.calabriafilmcommission.it/bandi-avvisi/appalto-integrato-studios/",
    },
  ],
  themeIds: ["cultura_sport_turismo"],
  phase: "finanziato",
  phaseEvidence: "Fondi regionali; trasferimento anticipato autorizzato. Esito del collaudo non attestato.",
  geoHints: [
    {
      text: "Area ex SIR",
      placeId: "area:industriale-papa",
      source: studiosRegistry,
      method: "documento",
    },
  ],
  relations: ["contratto:935705560E"],
};

export function civicOtherActs(): CivicInput[] {
  return [
    ...programme(),
    ...relatedWorks(),
    studiosProject,
    ...procurement(),
    ...nightReports(),
  ];
}
