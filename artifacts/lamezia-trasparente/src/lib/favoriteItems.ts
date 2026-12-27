import { stories } from "@/data/leggende";
import { poems } from "@/data/poesie";
import { readings } from "@/data/vocabolario";
import type { FavoriteKey } from "./favorites";
import {
  displayForms,
  itemKey,
  readingLabel,
  sayings,
  topics,
  wordById,
  type Item,
} from "./vocabolario";

export const favoriteGroups = [
  { id: "detti", title: "Proverbi e modi di dire" },
  { id: "parole", title: "Parole" },
  { id: "testi", title: "Poesie e testi" },
  { id: "leggende", title: "Leggende" },
] as const;

export interface FavoriteItem {
  key: FavoriteKey;
  group: (typeof favoriteGroups)[number]["id"];
  title: string;
  /** Meaning, author or place. */
  detail: string;
  href: string;
}

const poemById = new Map(poems.map((poem) => [poem.id, poem]));
const readingById = new Map(readings.map((reading) => [reading.id, reading]));
const storyById = new Map(stories.map((story) => [story.id, story]));

/** A poem has one place in the list, whether it was saved here or there. */
export function favoriteKeyOf(item: Item): FavoriteKey {
  if (itemKey(item) === "voce") return `v.${item.id}`;
  return poemById.has(item.id) ? `p.${item.id}` : `t.${item.id}`;
}

/** Null when a correction has taken the record out of its collection. */
export function favoriteItem(key: FavoriteKey): FavoriteItem | null {
  const id = key.slice(2);
  if (key.startsWith("v.")) {
    const word = wordById.get(id);
    return word
      ? {
          key,
          group: "parole",
          title: displayForms(word),
          detail: word.italian,
          href: `/vocabolario?voce=${id}`,
        }
      : null;
  }
  if (key.startsWith("p.")) {
    const poem = poemById.get(id);
    return poem
      ? {
          key,
          group: "testi",
          title: poem.title,
          detail: poem.author ?? "Firma non indicata",
          href: `/poesie?testo=${id}`,
        }
      : null;
  }
  if (key.startsWith("l.")) {
    const story = storyById.get(id);
    return story
      ? {
          key,
          group: "leggende",
          title: story.title,
          detail: story.place,
          href: `/leggende?storia=${id}`,
        }
      : null;
  }
  const reading = readingById.get(id);
  if (!reading) return null;
  return reading.saying
    ? {
        key,
        group: "detti",
        title: `«${reading.excerpt}»`,
        detail: reading.saying.translation,
        href: `/vocabolario?vista=proverbi&testo=${id}`,
      }
    : {
        key,
        group: "testi",
        title: reading.title,
        detail: readingLabel(reading),
        href: `/vocabolario?testo=${id}`,
      };
}

export const favoriteItems = (keys: readonly FavoriteKey[]) =>
  keys
    .map(favoriteItem)
    .filter((item): item is FavoriteItem => item !== null);

/** One saying for each of the first topics, to try the heart on. */
export const firstSuggestions = topics
  .slice(0, 4)
  .map((topic) => sayings.find((text) => text.saying?.topic === topic)!)
  .map(favoriteKeyOf);
