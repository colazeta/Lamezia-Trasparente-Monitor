import { OPEN_DATA_THEME_LIBRARY } from "@/data/opendataThemeCategories";
import {
  listStaticOfficials,
  listStaticOrgani,
} from "@/lib/institutionalStaticData";

import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { councilSessionV0StatusLabels } from "@/data/councilSessionV0";
import { PUBLIC_PROPOSALS, type PublicProposal } from "@/data/propostePubbliche";
import { proposalDossierHref } from "@/data/proposalSessionRelations";

import { poems } from "@/data/poesie";
import { wordById } from "@/lib/vocabolario";
import { calendar, dateLabel, storyPath } from "./civicCalendar";
import { zoneCitta } from "./zoneCitta";

export type CivicSearchKind = "zona" | "poesia" | "memoria" | "dataset" | "organo" | "persona" | "seduta" | "proposta";

export interface CivicSearchItem {
  id: string;
  kind: CivicSearchKind;
  label: string;
  detail: string;
  href: string;
  keywords: string;
  statusLabel: string;
}

export interface CivicSearchResult extends CivicSearchItem {
  score: number;
}

const KIND_PRIORITY: Record<CivicSearchKind, number> = {
  zona: -1,
  seduta: 0,
  persona: 1,
  organo: 2,
  dataset: 3,
  proposta: 4,
  memoria: 5,
  poesia: 6,
};

const DATASET_SEARCH_ALIASES: Record<string, readonly string[]> = {
  "lamezia-air-traffic-monthly": ["aeroporto"],
  "lamezia-demographic-trend": ["trend demografico"],
};

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("it-IT")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function buildOpenDataArchiveHref(
  themeId: string,
  datasetId: string,
): string {
  const params = new URLSearchParams({ tema: themeId, dataset: datasetId });
  return `/opendata?${params.toString()}`;
}

export function buildCivicSearchIndex(): CivicSearchItem[] {
  const organi: CivicSearchItem[] = listStaticOrgani().map((organo) => ({
    id: `organo:${organo.slug}`,
    kind: "organo",
    label: organo.name,
    detail: `Organo istituzionale · ${organo.memberCount} componenti correnti`,
    href: `/organi/${organo.slug}`,
    keywords: [organo.type, organo.description ?? "", "comune composizione"]
      .filter(Boolean)
      .join(" "),
    statusLabel: `${organo.memberCount} componenti`,
  }));

  const officials: CivicSearchItem[] = listStaticOfficials().map(
    (official) => ({
      id: `persona:${official.id}`,
      kind: "persona",
      label: official.name,
      detail: official.roleTitle ?? official.role,
      href: `/amministratori/${official.id}`,
      keywords: [
        official.role,
        official.roleTitle ?? "",
        official.group ?? "",
        official.status,
        "amministratore profilo persona",
      ].join(" "),
      statusLabel: official.status === "cessato" ? "Cessato" : "In carica",
    }),
  );

  const datasets: CivicSearchItem[] = OPEN_DATA_THEME_LIBRARY.flatMap((theme) =>
    theme.datasets.map((dataset) => ({
      id: `dataset:${dataset.id}`,
      kind: "dataset" as const,
      label: dataset.label,
      detail: `${theme.label} · ${dataset.dataType}`,
      href: buildOpenDataArchiveHref(theme.id, dataset.id),
      keywords: [
        theme.label,
        theme.shortLabel,
        theme.description,
        theme.civicQuestion,
        dataset.description,
        dataset.dataType,
        dataset.sourceLabel,
        dataset.updateCadence,
        ...(DATASET_SEARCH_ALIASES[dataset.id] ?? []),
      ].join(" "),
      statusLabel: dataset.statusLabel,
    })),
  );

  const sessions: CivicSearchItem[] = councilSessionV0ReviewedRecords
    .filter((session) => !session.isDemoFixture)
    .map((session) => ({
      id: `seduta:${session.id}`,
      kind: "seduta",
      label: session.title.value ?? "Seduta senza titolo",
      detail: [
        session.kind === "council"
          ? "Consiglio comunale"
          : "Commissione consiliare",
        session.scheduledAt.value?.slice(0, 10) ?? "Data da verificare",
        session.provenance
          ? "Fonti nella scheda"
          : "Contesto da fonti editoriali",
      ].join(" · "),
      href: `/convocazioni/${session.id}`,
      keywords: [
        "seduta convocazione ordine del giorno",
        ...(session.agenda.value ?? []),
        ...(session.contextResearch.editorialAgenda ?? []).map(
          (item) => item.title,
        ),
        ...session.contextResearch.articles.map((item) => item.title),
      ].join(" "),
      statusLabel:
        councilSessionV0StatusLabels[
          session.sessionStatus.value ?? "non_verificata"
        ],
    }));

  // Links expose only the existing archive’s public title and theme. Do not
  // index editor notes, documents in review, or seed records without a public source.
  const proposals: CivicSearchItem[] = (PUBLIC_PROPOSALS as readonly PublicProposal[])
    .filter((proposal) => Boolean(proposal.sourceUrl) && proposal.evidenceLevel !== "fonte_interna_documentale")
    .map((proposal) => ({
      id: `proposta:${proposal.id}`,
      kind: "proposta",
      label: proposal.title,
      detail: proposal.theme,
      href: proposalDossierHref(proposal.id),
      keywords: "dossier proposta civica",
      statusLabel: "Scheda e fonti",
    }));

  const memories: CivicSearchItem[] = calendar.episodes.map((event) => ({
    id: "memoria:" + event.id,
    kind: "memoria",
    label: event.title,
    detail: dateLabel(event) + " · " + calendar.places[event.place].label,
    href: storyPath(event),
    keywords: "calendario accadde oggi " + calendar.themes[event.theme] + " " + event.story,
    statusLabel: event.year === null ? "Tradizione" : "Memoria documentata",
  }));
  const poetry: CivicSearchItem[] = poems.map((p) => ({
    id: "poesia:" + p.id,
    kind: "poesia",
    label: p.title,
    detail: p.author ?? "Firma non indicata",
    href: "/poesie/?testo=" + encodeURIComponent(p.id),
    keywords: [
      "poesia poesie dialetto lametino",
      p.excerpt,
      ...p.words.flatMap((id) => {
        const word = wordById.get(id);
        return word ? [word.lemma, word.italian] : [];
      }),
    ].join(" "),
    statusLabel: "Versi e fonte",
  }));
  const zones: CivicSearchItem[] = zoneCitta.map((z) => ({
    id: "zona:" + z.id,
    kind: "zona",
    label: z.nome,
    detail: `${z.residenti.toLocaleString("it-IT", { useGrouping: "always" })} residenti nel 2023`,
    href: "/zone/" + z.id,
    keywords: "zona quartiere rione frazione contrada",
    statusLabel: "Pagina della zona",
  }));
  return [...zones, ...sessions, ...officials, ...organi, ...datasets, ...proposals, ...memories, ...poetry];
}

export const CIVIC_SEARCH_INDEX = buildCivicSearchIndex();

function prepareText(item: CivicSearchItem) {
  const label = normalizeSearchText(item.label);
  const detail = normalizeSearchText(item.detail);
  const keywords = normalizeSearchText(item.keywords);
  const combined = `${label} ${detail} ${keywords}`;
  return {
    sourceLabel: item.label,
    sourceDetail: item.detail,
    sourceKeywords: item.keywords,
    label, detail, keywords, combined,
  };
}

// Keep only the latest text per live record, never the visitor's queries.
const prepared = new WeakMap<CivicSearchItem, ReturnType<typeof prepareText>>();

function textFor(item: CivicSearchItem) {
  const cached = prepared.get(item);
  if (
    cached &&
    cached.sourceLabel === item.label &&
    cached.sourceDetail === item.detail &&
    cached.sourceKeywords === item.keywords
  ) return cached;

  const text = prepareText(item);
  prepared.set(item, text);
  return text;
}

function scoreItem(
  item: CivicSearchItem,
  normalizedQuery: string,
  tokens: readonly string[],
): number {
  const { label, detail, keywords, combined } = textFor(item);

  if (tokens.some((token) => !combined.includes(token))) return 0;

  let score = 0;
  if (label === normalizedQuery) score += 240;
  else if (label.startsWith(normalizedQuery)) score += 160;
  else if (label.includes(normalizedQuery)) score += 110;
  else if (combined.includes(normalizedQuery)) score += 60;

  for (const token of tokens) {
    if (label === token) score += 70;
    else if (label.startsWith(token)) score += 45;
    else if (label.includes(token)) score += 30;
    else if (detail.includes(token)) score += 18;
    else if (keywords.includes(token)) score += 10;
  }

  // A generic word from a poem should not displace a public service or dataset.
  if (item.kind === "poesia" && tokens.length === 1 && !label.includes(normalizedQuery) && !detail.includes(normalizedQuery)) {
    return Math.min(score, 8);
  }
  // One-word topic matches in proposals or historical accounts must not displace existing
  // archive results. A full proposal title or a more specific query keeps
  // its normal relevance score.
  if ((item.kind === "proposta" || item.kind === "memoria") && tokens.length === 1 && label !== normalizedQuery) {
    return Math.min(score, 9);
  }
  return score;
}

export function searchCivicIndex(
  query: string,
  limit = 12,
  index: readonly CivicSearchItem[] = CIVIC_SEARCH_INDEX,
): CivicSearchResult[] {
  const normalizedQuery = normalizeSearchText(query);
  if (normalizedQuery.length < 2 || limit <= 0) return [];

  const tokens = normalizedQuery.split(" ");
  const matches: { item: CivicSearchItem; score: number }[] = [];
  for (const item of index) {
    const score = scoreItem(item, normalizedQuery, tokens);
    if (score > 0) matches.push({ item, score });
  }

  return matches
    .sort(
      (a, b) =>
        b.score - a.score ||
        KIND_PRIORITY[a.item.kind] - KIND_PRIORITY[b.item.kind] ||
        a.item.label.localeCompare(b.item.label, "it"),
    )
    .slice(0, limit)
    .map(({ item, score }) => ({ ...item, score }));
}
