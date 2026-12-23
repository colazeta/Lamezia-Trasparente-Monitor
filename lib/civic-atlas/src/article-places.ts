import { resolveMentions, type GeoMatch } from "./geography";
import { publicLink } from "./index";

type Article = {
  url: string;
  title: string;
  publisher: string;
  publishedAt: string | null;
  reviewedAt: string;
};
export type BodyReview = {
  url: string;
  title: string;
  reviewedAt: string;
  placeIds: readonly string[];
};

// Editorial aid only. Input must be article paragraphs without navigation,
// captions, contact blocks or recommendations. Never persist the input.
export function bodyCandidates(paragraphs: readonly string[]) {
  return paragraphs.flatMap((paragraph, i) => {
    if (
      /\b(?:resident[ei]|domiciliat[oaie]|residenza|abitazione|domicilio|recapito|sede legale|redazione|contatti)\b|@|https?:|www\./i.test(
        paragraph,
      )
    )
      return [];
    const { matches, ambiguous } = resolveMentions(paragraph);
    if (ambiguous.length) return [];
    return matches.map(({ id, confidence }) => ({
      paragraph: i + 1,
      id,
      confidence,
    }));
  });
}

export type ArticleAnchor = {
  url: string;
  publisher: string;
  title: string;
  publishedAt: string | null;
  sessions: string[];
  mentions: {
    id: string;
    headline: boolean;
    bodyReviewedAt?: string;
    confidence?: GeoMatch["confidence"];
  }[];
};

// Only reviewed public articles. A mention is not a site,
// an agenda item, an intervention or an additional institutional occurrence.
export function articlePlaces(
  sessions: readonly {
    id: string;
    isDemoFixture?: boolean;
    contextResearch: { articles: readonly Article[] };
  }[],
  places: Record<string, GeoMatch>,
  reviews: readonly BodyReview[] = [],
) {
  const byUrl = new Map<string, ArticleAnchor>(),
    conflicts = new Set<string>();
  const ambiguous = new Set<string>();
  for (const session of sessions) {
    if (session.isDemoFixture) continue;
    for (const a of session.contextResearch.articles) {
      if (
        !a.reviewedAt ||
        !a.title.trim() ||
        !a.publisher.trim() ||
        !/^https?:\/\//.test(a.url) ||
        !publicLink(a.url)
      )
        continue;
      const prior = byUrl.get(a.url);
      if (prior) {
        if (prior.title !== a.title) conflicts.add(a.url);
        if (!prior.sessions.includes(session.id))
          prior.sessions.push(session.id);
        continue;
      }
      const result = resolveMentions(a.title);
      if (result.ambiguous.length) ambiguous.add(a.url);
      const mentions: ArticleAnchor["mentions"] = result.matches.map(
        ({ id, confidence }) => {
          if (!places[id]) throw Error("Unknown article place " + id);
          return { id, confidence, headline: true };
        },
      );
      byUrl.set(a.url, {
        title: a.title,
        publisher: a.publisher,
        url: a.url,
        publishedAt: a.publishedAt,
        sessions: [session.id],
        mentions,
      });
    }
  }
  const seen = new Set<string>();
  let staleReviews = 0;
  for (const review of reviews) {
    const a = byUrl.get(review.url);
    if (!a || conflicts.has(review.url) || a.title !== review.title) {
      staleReviews++;
      continue;
    }
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(review.reviewedAt) ||
      seen.has(review.url) ||
      !review.placeIds.length ||
      new Set(review.placeIds).size !== review.placeIds.length
    )
      throw Error("Invalid body review " + review.url);
    seen.add(review.url);
    for (const id of review.placeIds) {
      if (!Object.hasOwn(places, id)) throw Error("Unknown body place " + id);
      const prior = a.mentions.find((m) => m.id === id);
      if (prior) prior.bodyReviewedAt = review.reviewedAt;
      else
        a.mentions.push({
          id,
          headline: false,
          bodyReviewedAt: review.reviewedAt,
        });
    }
  }
  const articles = [...byUrl.values()].filter(
    (a) => !conflicts.has(a.url) && a.mentions.length,
  );
  return {
    articles,
    coverage: {
      reviewed: byUrl.size,
      linked: articles.length,
      withHeadline: articles.filter((a) => a.mentions.some((m) => m.headline))
        .length,
      withBody: seen.size,
      staleReviews,
      ambiguous: ambiguous.size,
      conflictingTitles: conflicts.size,
      mentions: articles.reduce((n, a) => n + a.mentions.length, 0),
    },
  };
}
