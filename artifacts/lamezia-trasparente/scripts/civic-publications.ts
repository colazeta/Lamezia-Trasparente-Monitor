/** Projection shared by the static edition and a verified public API edition.
 * Use only public presentation fields. Never recover a withheld title from
 * the subject, the search string, attachments or another copy of the act.
 */
import type { CivicInput, CivicSource, GeoHint } from "../../../lib/civic-atlas/src/types";
import {
  assertCivicPublicSnapshot,
  type CivicPublicSnapshot,
} from "@workspace/publication-standardisation/canonical-public";
import { canonicalDelibereArchiveData } from "../src/data/delibereArchive";
import {
  ALBO_DELIBERE_URL,
  delibereRecenti,
} from "../src/data/delibereRecenti";
import { mergeDelibere } from "../src/lib/delibereView";
import { describeProject } from "../src/lib/pnrrTopics";
import payments from "../src/data/generated/pnrrPagamenti.json";
import type { LameziaPnrrStaticProject } from "../src/data/lameziaPnrr";

import { ALBO_PORTAL_URL } from "../src/lib/albo";
import { extractCigs } from "../src/lib/canonicalAlboTaxonomy";
import {
  contractActEvidence,
  reviewedActCig,
} from "../src/lib/contractActEvidence";
import { earlierPdf } from "../src/lib/contractEarlierPdf";

const reduced = "Oggetto non riprodotto";
const municipality = "Comune di Lamezia Terme";
const clean = (x: unknown) => (typeof x === "string" ? x.trim() : "");

// These fields can describe a person's circumstances, home or legal case.
// The existing reader remains the place to inspect the approved public copy.
export function sensitiveTitle(title: string) {
  return /\b(?:proprietari[aoie]|iniziativa privata|sanatoria|condono|permesso di costruire|residenza|domicilio|abitazione privata|notifiche?|diffida|abusiv\w*|decreto ingiuntivo|contenzioso|dimissioni|dipendente|minori|beneficiari|assistenza domiciliare|disabili|ben[ei] confiscat[oi]|codice fiscale|[A-Z]{6}\d\d[A-Z]\d\d[A-Z]\d{3}[A-Z])\b|@/iu.test(
    title,
  );
}

function description(
  title: string,
  label: string,
  visible: boolean,
  themeId: unknown,
) {
  if (!visible || !title || title === reduced) {
    return { title: label + " · " + reduced, noGeo: true };
  }
  const restricted = sensitiveTitle(title);
  return {
    title: restricted ? label + " · Oggetto nella scheda" : title,
    noGeo: restricted,
    themeIds: clean(themeId) ? [clean(themeId)] : [],
  };
}

// Only page-specific, digest-checked statements of the exact CIG. Neither
// notes on suppliers nor the scope of the investment or adjacent lots qualify.
// Cite the register + publication number + page, never a temporary PDF.
export function reviewedLotPages(cig: string): GeoHint[] {
  const hints: GeoHint[] = [];
  for (const entry of contractActEvidence(cig)) {
    if (sensitiveTitle(entry.label)) continue;
    hints.push({
      text: entry.label,
      method: "documento",
      source: {
        label: entry.reference + " · pag. " + entry.page,
        url: ALBO_PORTAL_URL,
      },
    });
  }
  for (const entry of earlierPdf(cig)) {
    if (entry.context || !entry.label || sensitiveTitle(entry.label)) continue;
    hints.push({
      text: entry.label,
      method: "documento",
      source: {
        label: entry.source,
        url: ALBO_PORTAL_URL,
      },
    });
  }
  return hints;
}

// Each act gets only evidence from its own reviewed pages. In particular,
// a second payment under the same CIG does not inherit these passages.
function contractActGeoHints(
  act: CivicPublicSnapshot["albo"]["items"][number],
): GeoHint[] {
  if (
    !act ||
    act.public_visibility !== "publishable" ||
    act.privacy_risk !== "low" ||
    !act.publication_number
  )
    return [];
  const title = clean(
    (act.presentation as { display_title?: unknown } | null)?.display_title,
  );
  if (!title || sensitiveTitle(title)) return [];
  const reviewed = reviewedActCig(clean(act.publication_number));
  const cigs = new Set(extractCigs(title));
  if (reviewed) cigs.add(reviewed.cig);
  const prefix = "Albo " + act.publication_number + " · ";
  return [...cigs]
    .flatMap(reviewedLotPages)
    .filter((h) => h.source.label.startsWith(prefix));
}

function publications(snapshot: CivicPublicSnapshot): CivicInput[] {
  const archive = canonicalDelibereArchiveData(snapshot.alboArchive);
  const decisions = mergeDelibere(archive.items, [], delibereRecenti);
  const withheld = new Set(
    [...snapshot.albo.items, ...snapshot.alboArchive.items]
      .filter(
        (row) =>
          row.public_visibility !== "publishable" || row.privacy_risk !== "low",
      )
      .map((row) => row.id),
  );
  const rows: CivicInput[] = decisions.map((item) => {
    const body =
      item.organ === "giunta"
        ? "Giunta comunale"
        : item.organ === "consiglio"
          ? "Consiglio comunale"
          : municipality;
    const label =
      item.origin === "citation"
        ? "Citazione in altro documento"
        : item.origin === "trasparenza"
          ? "Amministrazione trasparente"
          : "Albo pretorio";
    const number = item.publicationNumber || item.actNumber || item.publicId;
    const visible =
      !withheld.has(item.publicId) && item.publicVisibility !== "metadata_only";
    const aliases = item.publicationNumber ? ["albo:" + item.publicId] : [];
    if (item.actNumber && item.actDate && item.organ !== "altro")
      aliases.push(
        ["delibera", item.organ, item.actDate.slice(0, 4), item.actNumber].join(
          ":",
        ),
      );
    return {
      id: "delibera:" + item.publicId,
      aliases,
      kind: "delibera",
      body,
      date: item.actDate ?? item.publicationStart,
      href: "/delibere/" + encodeURIComponent(item.publicId),
      ...description(item.subject, "Delibera " + number, visible, item.themeId),
      // Only the reader can check the current publication window at click time.
      sources: [
        {
          label: label + " · " + number,
          url:
            item.origin === "jcitygov"
              ? ALBO_DELIBERE_URL
              : item.sourceUrl || ALBO_DELIBERE_URL,
        },
      ],
      ...(item.origin === "citation"
        ? {
            phase: "menzione" as const,
            phaseEvidence:
              "Il riferimento proviene da una citazione in un altro documento.",
          }
        : {}),
    };
  });
  const seen = new Set(decisions.map((item) => item.publicId));
  for (const row of snapshot.albo.items) {
    const id = clean(row.id);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const number = clean(row.publication_number) || id;
    const act = clean(row.act_type);
    const visible = !withheld.has(id);
    const presentation = row.presentation as {
      display_title?: unknown;
      area_theme?: { theme_id?: unknown };
    } | null;
    rows.push({
      id: "albo:" + id,
      kind: /^DETERMIN/i.test(act)
        ? "determina"
        : /^DELIBER/i.test(act)
          ? "delibera"
          : "atto",
      date: clean(row.act_date) || clean(row.publication_start) || null,
      body: (visible && clean(row.office)) || municipality,
      href: "/albo/" + encodeURIComponent(id),
      geoHints: visible ? contractActGeoHints(row) : [],
      ...description(
        clean(presentation?.display_title),
        "Albo " + number,
        visible,
        presentation?.area_theme?.theme_id,
      ),
      sources: [
        {
          label: "Albo pretorio · " + number,
          url: /\/papca\/display\/|\/data\/public\/albo\/documents\//i.test(
            clean(row.source_url),
          )
            ? ALBO_DELIBERE_URL
            : clean(row.source_url) || ALBO_DELIBERE_URL,
        },
      ],
    });
  }
  return rows;
}

// Reviewed, permanent documents in the municipal PNRR register. These are
// cycle routes, not street names. Withdraw a link with its source attachment.
const cycleRoutes = [
  ["693", "1223", "tre-borghi"],
  ["790", "1508", "mare"],
  ["1383", "2449", "ulivi"],
  ["1384", "2450", "scavi-terme"],
] as const;

function projectGeography(
  project: LameziaPnrrStaticProject,
  cup: string,
): Pick<CivicInput, "geoHints" | "citywide"> & { scopeSource?: CivicSource } {
  if (project.verification_status !== "official_municipal_project_page")
    return {};
  const geoHints: GeoHint[] = [];
  if (cup === "C81B21003540001") {
    const base =
      "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2397-piste-ciclabili/";
    for (const [act, proposal, name] of cycleRoutes) {
      const url =
        base +
        "copia_attoesecutivo_n_" +
        act +
        "_prop_2025_" +
        proposal +
        "_1.pdf";
      if (!project.attachments?.some((a) => a.url === url)) continue;
      geoHints.push({
        text: "",
        placeId: "area:ciclabile-" + name,
        method: "documento",
        source: {
          url: url + "#page=1",
          label:
            "Comune · determina R.G. " +
            act +
            "/2025 · tracciato indicato nell’oggetto, pag. 1",
        },
      });
    }
  }

  // The regional list specifies actual desks (including the mobile stop at
  // the hospital). The municipal PNRR page establishes the CUP and ATS.
  // Never reuse the administrative reference address or out-of-town desks.
  if (
    cup === "C83J23000100006" &&
    project.source_url ===
      "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/3303" &&
    project.attuatore === "Regione Calabria" &&
    /servizi di facilitazione digitale/i.test(project.title)
  ) {
    for (const placeId of [
      "anncsu:1245416",
      "anncsu:1245020",
      "anncsu:1245064",
      "edificio:ospedale-giovanni-paolo-ii",
    ]) {
      geoHints.push({
        text: "",
        placeId,
        method: "repertorio",
        source: {
          label:
            "Regione Calabria · punti di facilitazione digitale, ambito di Lamezia Terme",
          url: "https://www.regione.calabria.it/comunicazione-centri-di-facilitazione-digitale/ambito-di-lamezia-terme/",
        },
      });
    }
  }
  if (
    project.attuatore === "Comune di Lamezia Terme" &&
    ((cup === "C81F22000650006" &&
      /esperienza del cittadino nei servizi pubblici/i.test(project.title)) ||
      (cup === "C51F24004830006" &&
        /adesione allo stato civile digitale/i.test(project.title)))
  )
    return { geoHints, citywide: true };
  // Reviewed municipal documents establish scope independently of retained
  // OpenCUP copies. An entire network is not evidence of each installation.
  const municipalScopes = [
    {
      cup: "C81C22001090006",
      page: "3226",
      title: /abilitazione al cloud per le PA locali/i,
      act: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/digitale/attopubblicato_2023_3_1159.pdf",
      pdfPage: 1,
      label: "Comune · determina R.G. 1159 del 07/11/2023 · migrazione cloud di 18 servizi, pag. 1",
    },
    {
      cup: "C81E23000070006",
      page: "3311",
      title: /raccolta differenziata città di lamezia terme attraverso strutture intelligenti/i,
      act: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/miglioramento-raccolta-differenziata-citt-di-lamezia-terme-attraverso-strutture-intelligenti/copia_delibera_n_190_prop_2025_1657_1.pdf",
      pdfPage: 2,
      label: "Comune · D.G.C. 190 del 04/06/2025 · rete comunale, siti puntuali non attestati, pag. 2 (CUP a pag. 4)",
    },
  ] as const;
  const municipalScope = municipalScopes.find(
    (entry) =>
      entry.cup === cup &&
      project.attuatore === "Comune di Lamezia Terme" &&
      project.source_url ===
        "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/" + entry.page &&
      entry.title.test(project.title) &&
      project.attachments?.some((a) => a.url === entry.act),
  );
  if (municipalScope)
    return {
      geoHints,
      citywide: true,
      scopeSource: {
        label: municipalScope.label,
        url: municipalScope.act + "#page=" + municipalScope.pdfPage,
      },
    };
  const oc = project.opencup;
  if (
    !oc ||
    oc.cup !== cup ||
    oc.verification_status !== "official_opencup_project_page" ||
    project.opencup_acquisition?.status !== "fresh" ||
    project.opencup_acquisition.fallback_used ||
    oc.source_url !==
      "https://www.opencup.gov.it/portale/it/web/opencup/home/progetto/-/cup/" +
        cup ||
    clean(oc.location?.municipality).toUpperCase() !== "LAMEZIA TERME" ||
    clean(oc.location?.province).toUpperCase() !== "CATANZARO"
  )
    return { geoHints };

  const address = clean(oc.reference_address).toUpperCase();
  const citywide =
    address === "TERRITORIO COMUNALE" ||
    (cup === "C81E23000070006" &&
      /raccolta differenziata città di lamezia terme/i.test(project.title));
  const scopeSource = address === "TERRITORIO COMUNALE"
    ? { label: "OpenCUP · " + cup + " · ambito comunale", url: oc.source_url }
    : undefined;
  // A registered address for online services, training or a municipal
  // department is not proof of where an intervention takes place.
  if (oc.classification?.nature !== "LAVORI PUBBLICI")
    return { geoHints, citywide, scopeSource };
  const link = (text: string, label: string) =>
    geoHints.push({
      text,
      method: "repertorio",
      source: { url: oc.source_url, label: "OpenCUP · " + cup + " · " + label },
    });
  const description = clean(oc.description);
  if (!sensitiveTitle(description) && !sensitiveTitle(project.title)) {
    if (address === "VIA EX COMUNE DI SAMBIASE") {
      link(
        "Sambiase",
        "ambito storico dell’ex Comune di Sambiase · più siti possibili",
      );
    } else if (address === "VIA PERUGINI") {
      // Only include the street when a work on the space in front of
      // the municipal building is expressly described in the same source.
      if (/spazio antistante la sede comunale/i.test(description))
        link(
          "via Perugini",
          "spazio antistante il Municipio · progetto su più siti",
        );
    } else if (
      address &&
      !/PERUGINI|SEDE |PRIVAT|ABITAZION|DOMICILI|RESIDEN|@/.test(address)
    ) {
      // Use only a reviewed public-site street or neighbourhood. Never
      // publish civic numbers, postcodes or the original address field.
      const place = address.replace(/\s+SNC\b.*$/, "");
      if (
        /^(VIA (DELLA VITTORIA|DELLE ROSE|ROBERTO IL GUISCARDO|SAVUTANO|BOCCIONI)|PIANO API)$/.test(
          place,
        )
      ) {
        link(
          place === "VIA BOCCIONI" ? "Via Umberto Boccioni" : place,
          "area di riferimento dell’opera pubblica",
        );
      }
    }
    if (
      /piazza antistante la concattedrale di san benedetto/i.test(description)
    )
      link(
        "Concattedrale di San Benedetto",
        "piazza antistante la Concattedrale · progetto su più siti",
      );
  }
  return { geoHints, citywide, scopeSource };
}

// Only the PNRR shares belong in this projection. The national snapshot is
// cumulative at referenceDate, never a transaction on the publication date.
// The caller has already checked CUP uniqueness in the municipal register.
export function projectFunding(
  project: Pick<
    LameziaPnrrStaticProject,
    "cup" | "attuatore" | "verification_status"
  >,
  entries: readonly Pick<
    (typeof payments.projects)[number],
    "cup" | "implementer" | "fundedPnrr" | "paidPnrr"
  >[] = payments.projects,
): CivicInput["funding"] {
  const cup = clean(project.cup).toUpperCase();
  const implementer = clean(project.attuatore).toLowerCase();
  if (
    project.verification_status !== "official_municipal_project_page" ||
    !/^[A-Z]\d{2}[A-Z]\d{11}$/.test(cup) ||
    !implementer
  )
    return undefined;
  const matches = entries.filter((row) => clean(row.cup).toUpperCase() === cup);
  if (matches.length !== 1) return undefined;
  const {
    implementer: authority,
    fundedPnrr: funded,
    paidPnrr: paid,
  } = matches[0];
  // Same case-insensitive comparison as scripts/pnrr/project_payments.py.
  if (
    clean(authority).toLowerCase() !== implementer ||
    !Number.isFinite(funded) ||
    funded <= 0
  )
    return undefined;
  return {
    cup,
    funded,
    ...(paid != null && Number.isFinite(paid) && paid >= 0 && paid <= funded
      ? { paid }
      : {}),
    asOf: payments.referenceDate,
    source: {
      label: "Italia Domani · " + payments.referenceDate + " · CUP " + cup,
      url: payments.sourceUrl,
    },
  };
}

function projects(snapshot: CivicPublicSnapshot): CivicInput[] {
  const data = snapshot.pnrr.projects as unknown as LameziaPnrrStaticProject[];
  const evidence = new Set(snapshot.pnrr.albo_evidence.map((row) => row.id));
  return data.map((project) => {
    const cup = clean(project.cup).toUpperCase();
    const unique =
      /^[A-Z0-9]{15}$/.test(cup) &&
      data.filter((p) => clean(p.cup).toUpperCase() === cup).length === 1;
    const { name, topic } = describeProject(project);
    const { scopeSource, ...area } = unique ? projectGeography(project, cup) : {};
    const funding = unique ? projectFunding(project) : undefined;
    return {
      id: unique ? "progetto:" + cup : "progetto:pnrr:" + project.source_id,
      aliases: unique ? ["progetto:pnrr:" + project.source_id] : [],
      kind: "progetto",
      body: project.attuatore || municipality,
      title: name,
      text: project.title,
      ...area,
      ...(funding ? { funding } : {}),
      date: project.published_at,
      href: unique ? "/pnrr/" + cup : "/pnrr",
      themeIds: topic ? [topic] : [],
      relations: (project.albo_evidence_ids ?? [])
        .filter((id) => evidence.has(id))
        .map((id) => "albo:" + id),
      sources: [
        {
          label: "Scheda comunale PNRR · " + (cup || project.source_id),
          url: project.source_url,
        },
        ...(scopeSource ? [scopeSource] : []),
        ...(funding ? [funding.source] : []),
      ],
      // Neither a payment nor the funding of a project establishes delivery.
      phase: funding ? "finanziato" : "menzione",
      phaseEvidence: funding
        ? "Finanziamento PNRR registrato per il CUP al " +
          funding.asOf +
          ". La data della scheda è quella di pubblicazione."
        : "Il progetto compare nel registro comunale. Fase da verificare.",
    };
  });
}

export function civicPublications(snapshot: CivicPublicSnapshot): CivicInput[] {
  assertCivicPublicSnapshot(snapshot);
  return [...publications(snapshot), ...projects(snapshot)];
}
