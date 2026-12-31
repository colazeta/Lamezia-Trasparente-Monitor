import type {
  CivicInput,
  CivicRecord,
  CivicSource,
  GeoHint,
} from "../../../lib/civic-atlas/src/types";
import {
  ALBO_DELIBERE_URL,
  delibereRecenti,
} from "../src/data/delibereRecenti";
import { reviewedActCig } from "../src/lib/contractActEvidence";
import type { CouncilSessionV0 } from "../src/data/councilSessionV0";
import { councilSessionV0ReviewedRecords } from "../src/data/councilSessionV0Reviewed";
import {
  getCanonicalProposalPresentation,
  getProposalOfficialPaSubjects,
  PUBLIC_PROPOSALS,
  type PublicProposal,
  type ProposalEvent,
} from "../src/data/propostePubbliche";
import { getProposalGeography } from "../src/data/proposalGeography";
import {
  getProposalSessionRelations,
  proposalDossierHref,
} from "../src/data/proposalSessionRelations";

const sessions = councilSessionV0ReviewedRecords.filter(
  (s) => !s.isDemoFixture,
);

function scheduledDay(s: CouncilSessionV0) {
  // A news publication date is not a sitting date.
  return s.provenance &&
    s.provenance.sourceReviewStatus !== "official_metadata_only" &&
    s.scheduledAt.sourceStatus === "verificato"
    ? (s.scheduledAt.value?.slice(0, 10) ?? null)
    : null;
}

function references(text: string) {
  const links: string[] = [];
  for (const [, year, number] of text.matchAll(
    /\balbo pretorio\s+(?:n\.?\s*)?(\d{4})\/(\d+)\b/gi,
  )) {
    links.push(`albo:albo-${year}-${number}`);
  }
  for (const [, number, year] of text.matchAll(
    /\b(?:proposta|mozione|interrogazione)\s+(?:consiliare\s+)?prot\.?\s*(?:n\.?\s*)?(\d+)\/((?:20)?\d{2})\b/gi,
  )) {
    links.push(
      `protocollo:${year.length === 2 ? "20" + year : year}:${number}`,
    );
  }
  return links;
}

// Only explicit Albo identifiers cited by the reviewed card. Associate the
// decision or follow-up with the sitting, never with every item on the agenda.
export function linkSessionDecisions(acts: CivicInput[]): void {
  const keys = new Map<string, Set<string>>();
  for (const { id, provenance } of sessions) {
    if (
      !provenance ||
      provenance.sourceReviewStatus === "official_metadata_only"
    )
      continue;
    const refs = [provenance.noticeId];
    for (const { publicationNumber } of provenance.supplementalEvidence ?? []) {
      const match = /^(\d{4})\/(\d+)$/.exec(publicationNumber);
      if (match) refs.push(`albo-${match[1]}-${match[2]}`);
    }
    for (const key of refs) {
      const ref = `albo:${key}`;
      const linked = keys.get(ref) ?? new Set<string>();
      linked.add(`seduta:${id}`);
      keys.set(ref, linked);
    }
  }
  for (const act of acts) {
    const links = [act.id, ...(act.aliases ?? [])].flatMap((id) => [
      ...(keys.get(id) ?? []),
    ]);
    if (links.length)
      act.relations = [...new Set([...(act.relations ?? []), ...links])];
  }
}

// A venue in a supporting document belongs only to its specific agenda item.
// Check the subject as well as the item number in case the agenda is reordered.
function agendaGeography(
  id: string,
  title: string,
  sources: CivicSource[],
): GeoHint[] | undefined {
  if (
    id === "seduta:albo-2026-3221-consiglio-comunale-2026-10-09:odg:12" &&
    title.includes("base operativa dei Canadair da Lamezia Terme a Crotone")
  ) {
    return [
      {
        text: "Aeroporto di Lamezia Terme",
        method: "documento",
        source: {
          label:
            "Senato · risposta 4-02069 del 3 dicembre 2025, p. 1580 · aeroporto di origine",
          url: "https://www.senato.it/service/PDF/PDFServer/DF/445737.pdf#page=7",
        },
      },
    ];
  }
  if (
    id === "seduta:albo-2026-2673-consiglio-comunale:ricostruzione:9" &&
    title.includes("degrado urbano") &&
    sources.some((s) =>
      s.url.includes(
        "/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
      ),
    )
  ) {
    // This summary also mentions three unrelated matters. Only the question
    // on urban decay (no. 29 in the published list) identifies this park.
    return [
      {
        text: "Parco Barisco",
        method: "documento",
        source: {
          label:
            "City One · Consiglio del 13 agosto 2026, punto 29 · degrado urbano, prot. 54744/2026",
          url: "https://cityonelamezia.it/2026/08/10/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
        },
      },
      {
        text: "Vico secondo di via Garibaldi",
        method: "repertorio",
        source: {
          label:
            "Regione Calabria · decreto 18585 del 4 dicembre 2025, p. 8 · indirizzo del Parco Barisco",
          url: "https://calabriaeuropa.regione.calabria.it/wp-content/uploads/2025/12/AAO-Lamezia-Tereme-decreto-di-approvazione-n.-18585_del_04-12-2025.pdf#page=8",
        },
      },
    ];
  }
  return undefined;
}

function agenda(s: CouncilSessionV0): CivicInput[] {
  const official =
    s.provenance &&
    s.agenda.sourceUrl &&
    ["verificato", "parziale"].includes(s.agenda.sourceStatus) &&
    s.agenda.value?.length;
  const items = official
    ? s.agenda.value!.map((title) => ({
        title,
        sources: [
          {
            label: s.agenda.sourceLinkLabel ?? "Ordine del giorno",
            url: s.agenda.sourceUrl!,
          },
        ],
      }))
    : (s.contextResearch.editorialAgenda ?? []).map(
        ({ title, sourceUrls }) => ({
          title,
          sources: [...new Set(sourceUrls)].map((url) => ({
            label:
              s.contextResearch.articles.find((a) => a.url === url)
                ?.publisher ??
              s.contextResearch.media.find((a) => a.url === url)?.publisher ??
              "Fonte della ricostruzione",
            url,
          })),
        }),
      );
  if (!items.length && s.provenance?.sourceUrl && s.title.value) {
    return [
      {
        id: `seduta:${s.id}`,
        kind: s.kind === "commission" ? "commissione" : "consiglio",
        title: s.title.value,
        sessionEvidence: "notice",
        date: scheduledDay(s),
        href: `/convocazioni/${s.id}`,
        sources: [
          { label: s.provenance.sourceLabel, url: s.provenance.sourceUrl },
        ],
        relations: [`albo:${s.provenance.noticeId}`],
        phase: "menzione",
        phaseEvidence:
          "Solo scheda della seduta. Ordine del giorno non disponibile.",
      },
    ];
  }
  // Keep the scope of each topic separate. Sharing a notice doesn't
  // establish any link between the places or outcomes of different items.
  return items
    .filter((item) => item.sources.length)
    .map(({ title, sources }, index) => {
      const proposed =
        official && /^(?:proposta|mozione)\b/i.test(title.trim());
      const role = official ? "odg" : "ricostruzione";
      const sessionId = `seduta:${s.id}`;
      const relations = [sessionId];
      if (
        official &&
        s.provenance?.sourceReviewStatus ===
          "reviewed_against_official_attachment"
      ) {
        relations.push(`albo:${s.provenance.noticeId}`);
      }
      if (official) relations.push(...references(title));
      const id = `${sessionId}:${role}:${index + 1}`;
      return {
        id,
        geoHints: agendaGeography(id, title, sources),
        sessionEvidence: official ? "agenda" : "reported",
        kind: s.kind === "commission" ? "commissione" : "consiglio",
        title,
        body: [
          s.title.value?.split(" — ")[0],
          official ? "Ordine del giorno" : "Ricostruzione editoriale",
        ]
          .filter(Boolean)
          .join(" · "),
        href: `/convocazioni/${s.id}#${official ? "ordine-del-giorno" : "contenuti-collegati"}`,
        date: scheduledDay(s),
        sources,
        relations,
        phase: proposed ? "proposto" : "menzione",
        phaseEvidence: !official
          ? "Tema ricostruito da fonti di contesto. Ordine del giorno non verificato."
          : s.agenda.sourceStatus === "parziale"
            ? "Ordine del giorno parziale. Discussione ed esito da verificare."
            : "Punto all’ordine del giorno. La convocazione non prova discussione o approvazione.",
      };
    });
}

// Match the exact reviewed municipal path before replacing temporary links.
// The portal's query parameters identify the browser view, not the act.
const decisionsByUrl = new Map(
  delibereRecenti.flatMap((item) =>
    item.origin === "jcitygov" && item.sourceUrl?.includes("/papca/display/")
      ? [[item.sourceUrl.split("?")[0], "delibera:" + item.publicId] as const]
      : [],
  ),
);

function stableSources(row: CivicInput): CivicInput {
  const links = new Set(row.relations);
  const sources = row.sources.map((source) => {
    if (!source.url.includes("/papca/display/")) return source;
    const decision = decisionsByUrl.get(source.url.split("?")[0]);
    if (decision) links.add(decision);
    return { label: source.label, url: ALBO_DELIBERE_URL };
  });
  return { ...row, sources, relations: [...links] };
}

// Use only the principal public attribution from the reviewed proposal.
// Co-signatures lack their own role field. A private petitioner, a named
// supporter or a spokesperson is never turned into a public office holder.
function proposalProponent(p: PublicProposal): string | undefined {
  const name = p.promoter.trim();
  if (!name || /@|https?:|[\r\n]/i.test(name)) return undefined;
  switch (p.promoterType) {
    case "consigliere":
    case "associazione":
    case "categoria":
      return name;
    case "amministrazione":
      return /\b(?:sindac[oa]|assessor[ea]|giunta|comune di)\b/i.test(name)
        ? name
        : undefined;
    case "forza_politica": {
      // The public political label may name an individual without a public
      // mandate. Retain the declared affiliation only, not a party endorsement.
      const match =
        /(?:\((UDC|PD Lamezia)\)| — (Forza Italia Lamezia Terme|Partito Democratico di Lamezia Terme))$/u.exec(
          name,
        );
      if (match) return "Esponente · " + (match[1] ?? match[2]);
      return /^(?:Grupp[oi] (?:consiliar[ei]|territoriale)|Commissione Sanità PD|Movimento Territorio e Lavoro|Fratelli d'Italia|I Liberali Lamezia Terme|La Casa di Vetro|Nuovo CDU|Progetto Civico Italia|Lamezia Bene Comune|Azione Lamezia Terme|Italia delle Identità|Giovani Democratici|Partito della Rifondazione Comunista)(?:\s|$)/u.test(
        name,
      )
        ? name
        : undefined;
    }
    default:
      return undefined;
  }
}

function proposalInput(p: PublicProposal, sourceUrl: string): CivicInput {
  const canonical = getCanonicalProposalPresentation(p);
  const geography = getProposalGeography(p.id);
  // A representative marker can lie on a particular street even though
  // the actual proposal concerns a whole district. Use named scope only.
  const scope = geography?.scope !== "citywide" ? geography?.label : undefined;
  // Some records tag the local origin of a regional petition or a national
  // campaign as citywide. This alone does not establish a municipal scope.
  const citywide =
    geography?.scope === "citywide" &&
    !/petizione indirizzata alla regione|adesione locale a campagna nazionale/i.test(
      geography.label,
    );
  const geoHints: GeoHint[] = [];
  // Only the requested measures belong to the proposal. Notes and timelines
  // can name a petition stand, a separate project or a later development.
  // Never project such venues or updates back to the original proposal.
  if (
    p.events.every(
      (event) =>
        event.sourceUrl && event.evidenceLevel !== "fonte_interna_documentale",
    )
  ) {
    for (const measure of canonical.measures) {
      if (
        /\b(?:indisponibilita|raccolta firme|luogo di incontro|sede legale|domicilio|abitazione privata)\b/iu.test(
          measure.normalize("NFD").replace(/\p{M}/gu, ""),
        )
      )
        continue;
      geoHints.push({
        text: measure,
        method: "documento",
        source: {
          label: `Misure richieste · dossier aggiornato il ${p.lastUpdated}`,
          url: proposalDossierHref(p.id),
        },
      });
    }
  }
  // An exact landmark can provide a street even when the proposal names
  // only the building. Filter tags, representative streets and centroids
  // are for navigation only. Parentheses may contain an outdated venue name.
  if (geography?.scope === "point" || geography?.scope === "multi_point") {
    for (const point of geography.points) {
      if (point.precision !== "exact_landmark" || !point.sourceUrl) continue;
      geoHints.push({
        text: point.label.replace(/\([^)]*\)/g, " "),
        method: "repertorio",
        source: { label: point.sourceLabel, url: point.sourceUrl },
      });
    }
  }
  const sources = new Map<string, CivicSource>();
  sources.set(sourceUrl, { url: sourceUrl, label: p.sourceLabel });
  const eventLinks: string[] = [];
  for (const event of p.events) {
    if (event.evidenceLevel !== "fonte_interna_documentale" && event.sourceUrl)
      eventLinks.push(...references(event.sourceLabel));
    if (
      event.evidenceLevel !== "fonte_interna_documentale" &&
      event.sourceUrl &&
      !sources.has(event.sourceUrl)
    ) {
      sources.set(event.sourceUrl, {
        url: event.sourceUrl,
        label: event.sourceLabel,
      });
    }
  }
  return {
    id: `proposta:${p.id}`,
    kind: "proposta",
    title: canonical.title,
    ...(citywide && { citywide: true }),
    ...(geoHints.length > 0 && { geoHints }),
    text: [p.theme, p.title, canonical.request, p.territorialArea, scope]
      .filter(Boolean)
      .join(" · "),
    themeIds: getProposalOfficialPaSubjects(p).map(({ code }) => `pa:${code}`),
    proponent: proposalProponent(p),
    body: p.institutionalRecipient,
    date: p.firstSeen,
    href: proposalDossierHref(p.id),
    sources: [...sources.values()],
    relations: [
      `filone:${p.threadId}`,
      ...p.linkedActs.flatMap(references),
      ...eventLinks,
      ...getProposalSessionRelations(p.id).map((r) => `seduta:${r.session.id}`),
    ],
    phase: "proposto",
    phaseEvidence:
      "Proposta alla prima emersione pubblica. Gli sviluppi successivi sono nel dossier.",
  };
}

// Bind a discussion only to an identified sitting. Neither an equal date
// nor a shared title is enough. Sources describing a second call can refer
// to the same dossier even though its header gives the first call's date.
function discussionMatches(s: CouncilSessionV0, event: ProposalEvent) {
  const day = scheduledDay(s);
  const sameSource = s.contextResearch.articles.find(
    (a) => a.relationship === "same_session" && a.url === event.sourceUrl,
  );
  if (sameSource && (!day || event.date === day)) return true;
  if (
    sameSource?.publishedAt === event.date &&
    event.id === "polizia-locale-mobilita-serratore-vescio-2026-discussione" &&
    event.date === "2026-10-12" &&
    s.id === "albo-2026-3221-consiglio-comunale-2026-10-09" &&
    day === "2026-10-09" &&
    s.scheduledAt.limit?.includes(
      "seconda convocazione è fissata al 12 ottobre 2026",
    ) &&
    s.agenda.value?.some((t) =>
      t.includes("mobilità per agenti di Polizia Locale"),
    )
  )
    return true;
  // The published editorial reconstruction names the ex cinema specifically.
  // The Teatro comunale Grandinetti in a different item is a separate venue.
  return (
    event.id === "grandinetti-mozione-approvata-13-agosto" &&
    event.sourceUrl ===
      "https://www.lameziaterme.it/ex-cinema-grandinetti-vescio-mozione-da-primi-risultati/" &&
    event.date === "2026-08-13" &&
    day === event.date &&
    s.id === "albo-2026-2673-consiglio-comunale" &&
    s.contextResearch.editorialAgenda?.some(
      (item) =>
        item.title.includes("ex Cinema Grandinetti") &&
        item.confidence === "high" &&
        item.sourceUrls.length >= 2,
    ) === true
  );
}

export function civicSessions(): CivicInput[] {
  // Only permanent public cards. Expiring verbatim extracts, attendance,
  // and internal evidence never enter the shared index.
  const inputs = sessions.flatMap(agenda);
  const discussions = new Map<string, CivicInput & { relations: string[] }>();
  for (const p of PUBLIC_PROPOSALS as readonly PublicProposal[]) {
    if (!p.sourceUrl || p.evidenceLevel === "fonte_interna_documentale")
      continue;
    const proposal = proposalInput(p, p.sourceUrl);
    inputs.push(proposal);
    for (const event of p.events) {
      if (
        event.type !== "discussione" ||
        !event.sourceUrl ||
        event.evidenceLevel === "fonte_interna_documentale"
      )
        continue;
      const organ = /\bcommissione\b/i.test(event.title)
        ? "commissione"
        : /\bconsiglio\b/i.test(event.title)
          ? "consiglio"
          : null;
      if (!organ) continue;
      const existing = discussions.get(event.id);
      if (existing) {
        // The same sitting can be cited by several proposals. Avoid giving
        // one proposal's wording, or its promoter, priority over the others.
        existing.title = `Discussione · ${event.title}`;
        existing.relations.push(proposal.id);
        existing.themeIds = [
          ...new Set([
            ...(existing.themeIds ?? []),
            ...(proposal.themeIds ?? []),
          ]),
        ];
        if (
          !existing.sources.some((source) => source.url === event.sourceUrl)
        ) {
          existing.sources.push({
            label: event.sourceLabel,
            url: event.sourceUrl,
          });
        }
        continue;
      }
      const linked = sessions.filter(
        (s) =>
          (s.kind === "council") === (organ === "consiglio") &&
          discussionMatches(s, event),
      );
      const session = linked.length === 1 ? linked[0] : null;
      discussions.set(event.id, {
        id: `discussione:${event.id}`,
        kind: organ,
        sessionEvidence: "discussion",
        title: `Discussione · ${proposal.title}`,
        date: event.date,
        body:
          organ === "consiglio"
            ? "Consiglio comunale"
            : "Commissione consiliare",
        href: session
          ? `/convocazioni/${session.id}#contenuti-collegati`
          : proposal.href,
        sources: [{ label: event.sourceLabel, url: event.sourceUrl }],
        relations: [proposal.id, ...(session ? [`seduta:${session.id}`] : [])],
        themeIds: proposal.themeIds,
        phase: "menzione",
        phaseEvidence:
          "Discussione riportata dalla fonte. Non certifica l’esito di una votazione o l’attuazione.",
      });
    }
  }
  return [...inputs, ...discussions.values()].map(stableSources);
}

// Only the descriptors used in the public graph. The atlas already filters
// eligible proposals, verified agenda points and editorial reconstructions.
export function institutionalSources(records: CivicRecord[]) {
  // reviewedActCig rechecks both the publication decision and the PDF digest.
  const acts = records.flatMap((row) => {
    const match = /^albo:albo-(\d{4})-(\d+)$/.exec(row.id);
    if (!match || row.geoScope === "limitato" || row.kind !== "determina")
      return [];
    const proof = reviewedActCig(match[1] + "/" + match[2]);
    return proof?.cup
      ? [{ id: row.id, cig: proof.cig, cup: proof.cup, page: proof.page }]
      : [];
  });
  return {
    acts,
    sessions: sessions.map((s) => ({
      id: s.id,
      kind: s.kind,
      day: scheduledDay(s),
      title:
        s.title.value ??
        (s.kind === "commission" ? "Commissione" : "Consiglio comunale"),
      evidence: s.provenance && {
        noticeId: s.provenance.noticeId,
        publicationNumber: s.provenance.publicationNumber,
        source: s.provenance.sourceUrl.includes("/papca/display/")
          ? ALBO_DELIBERE_URL
          : s.provenance.sourceUrl,
        review: s.provenance.sourceReviewStatus,
      },
    })),
    threads: PUBLIC_PROPOSALS.filter(
      (p) => p.sourceUrl && p.evidenceLevel !== "fonte_interna_documentale",
    ).map((p) => ({ proposal: p.id, id: p.threadId, label: p.threadLabel })),
  };
}
