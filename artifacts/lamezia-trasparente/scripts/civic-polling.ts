import { pollingSource } from "../../../lib/civic-atlas/src/place-graph";
import type { archiveBuilder } from "../../../lib/civic-atlas/src/archive-places";

// Municipal elections 2025. The source identifies entrances, buildings and
// streets. These are unrelated to the 2020 crosswalk for electors' addresses.
const sites: [string, number[]][] = [
  ["anncsu:1246054", [1, 2, 3, 4, 5, 9]],
  ["edificio:scuola-pitagora", [6, 7, 8, 10, 11, 12, 63, 64, 65]],
  ["edificio:liceo-fiorentino", [13, 14]],
  ["anncsu:1245828", [15, 16, 58, 59, 60]],
  ["edificio:scuola-manzoni", [17, 18, 19, 20]],
  ["anncsu:1245087", [21, 22, 23, 24]],
  ["anncsu:1245595", [25, 26, 27, 28]],
  ["edificio:scuola-zangarona", [29]],
  ["edificio:scuola-fronti", [30]],
  ["edificio:scuola-canneto", [31]],
  ["area:piazza-5-dicembre", [32, 33, 34, 35, 36, 37, 44, 47, 48]],
  ["edificio:media-fiorentino", [38, 39, 40, 41, 45, 46]],
  ["edificio:scuola-nicotera", [42, 43, 75, 76, 77]],
  ["edificio:scuola-acquafredda", [49]],
  ["edificio:scuola-caronte", [50, 51]],
  ["edificio:scuola-viale-nazioni", [52, 53, 54, 55, 57]],
  ["edificio:scuola-san-pietro", [56]],
  ["edificio:scuola-mancuso", [61, 62]],
  ["anncsu:1245462", [66, 67]],
  ["edificio:scuola-scina", [68, 69, 70]],
  ["anncsu:1245827", [71, 72, 73, 74]],
  ["edificio:ospedale-giovanni-paolo-ii", [78]],
];
export function pollingPlaces(
  archive: ReturnType<typeof archiveBuilder>["archive"],
) {
  const poll = archive("seggi", "Sedi elettorali del 2025");
  for (const [id, numbers] of sites)
    for (const n of numbers)
      poll(
        {
          id: String(n),
          title: "Seggio " + n + " · comunali 2025",
          href: "/atlante-elettorale?turno=1&sezione=" + n,
          source: pollingSource + "#page=" + (n <= 43 ? 1 : 2),
        },
        (add) => add("seggio", id),
      );
}
