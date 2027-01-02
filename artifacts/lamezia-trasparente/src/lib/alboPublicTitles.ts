import { ALBO_PUBLIC_RUN_ITEMS } from "../data/alboPublicRun";
import { REVIEWED_DECISIONS } from "../data/delibereRecenti";
import {
  publicationId,
  publicationTitle,
  type AlboRecord,
} from "./alboRegister";

/** Titoli già autorizzati nell’edizione pubblica, condivisi da Albo e Lumera. */
export const PUBLIC_PUBLICATION_TITLES: ReadonlyMap<string, string> = new Map([
  ...ALBO_PUBLIC_RUN_ITEMS.filter(
    (item) => item.public_visibility === "publishable",
  ).map((item) => [item.id, item.presentation.display_title] as const),
  ...REVIEWED_DECISIONS,
]);

export function publicPublicationTitle(
  record: AlboRecord,
  titles: ReadonlyMap<string, string> = PUBLIC_PUBLICATION_TITLES,
) {
  return publicationTitle(record, titles.get(publicationId(record.number)));
}
