import { resolveMentions, type GeoMatch } from "./geography";
import { publicLink } from "./index";

type Article = {
  url: string;
  title: string;
  publisher: string;
  publishedAt: string | null;
  reviewedAt: string;
};
export type ArticleAnchor = {
  url: string;
  publisher: string;
  title: string;
  publishedAt: string | null;
  sessions: string[];
  mentions: { id: string; confidence: GeoMatch["confidence"] }[];
};

// Only previously reviewed, public headlines. A mention is not a site,
// an agenda item, an intervention or an additional institutional occurrence.
export function articlePlaces(
  sessions: readonly {
    id: string;
    isDemoFixture?: boolean;
    contextResearch: { articles: readonly Article[] };
  }[],
  places: Record<string, GeoMatch>,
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
      const mentions = result.matches.map(({ id, confidence }) => {
        if (!places[id]) throw Error("Unknown article place " + id);
        return { id, confidence };
      });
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
  const articles = [...byUrl.values()].filter(
    (a) => !conflicts.has(a.url) && a.mentions.length,
  );
  return {
    articles,
    coverage: {
      reviewed: byUrl.size,
      linked: articles.length,
      ambiguous: ambiguous.size,
      conflictingTitles: conflicts.size,
      mentions: articles.reduce((n, a) => n + a.mentions.length, 0),
    },
  };
}
