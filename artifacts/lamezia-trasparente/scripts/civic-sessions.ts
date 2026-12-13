import type {
  CivicInput,
  CivicSource,
} from "../../../lib/civic-atlas/src/types";
import {
  ALBO_DELIBERE_URL,
  delibereRecenti,
} from "../src/data/delibereRecenti";
import type { CouncilSessionV0 } from "../src/data/councilSessionV0";
import { councilSessionV0ReviewedRecords } from "../src/data/councilSessionV0Reviewed";
import {
  getCanonicalProposalPresentation,
  getProposalOfficialPaSubjects,
  PUBLIC_PROPOSALS,
  type PublicProposal,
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
      return {
        id: `${sessionId}:${role}:${index + 1}`,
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

function proposalInput(p: PublicProposal, sourceUrl: string): CivicInput {
  const canonical = getCanonicalProposalPresentation(p);
  const geography = getProposalGeography(p.id);
  // A representative marker can lie on a particular street even though
  // the actual proposal concerns a whole district. Use named scope only.
  const scope = geography?.scope !== "citywide" ? geography?.label : undefined;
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
    text: [p.theme, p.title, canonical.request, p.territorialArea, scope]
      .filter(Boolean)
      .join(" · "),
    themeIds: getProposalOfficialPaSubjects(p).map(({ code }) => `pa:${code}`),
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
          (!scheduledDay(s) || event.date === scheduledDay(s)) &&
          s.contextResearch.articles.some(
            (a) =>
              a.relationship === "same_session" && a.url === event.sourceUrl,
          ),
      );
      const session = linked.length === 1 ? linked[0] : null;
      discussions.set(event.id, {
        id: `discussione:${event.id}`,
        kind: organ,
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
