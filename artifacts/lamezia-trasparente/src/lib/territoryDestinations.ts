import {
  calendarPath,
  storiesAtAtlasPlace,
  storiesInLocality,
} from "./civicCalendar";
import { storiesInZone } from "./calendarZones";
import { zoneDiLuogo } from "./zoneDiLuogo";
import type { CivicRecord, GeoMatch } from "./civicAtlas";
import {
  sections,
  sheets,
} from "../../../../lib/civic-atlas/src/geo-data.generated";
import { nightSegments } from "../../../../lib/civic-atlas/src/geo-frames.generated";

const dossiers = new Set(
  Object.values(nightSegments).map(
    ([, position]) => "/atlante-notturno#dossier-" + position,
  ),
);

type Destination = { label: string; href: string; detail: string };
const atlas = (params: Record<string, string>) =>
  "/atlante-territoriale?" + new URLSearchParams(params);
const housing = (
  livello: "sezioni" | "fogli" | "vie",
  area: string,
  context: string,
): Destination => ({
  label: "Mercato immobiliare",
  href: atlas({ tema: "casa", scala: "variazioni", livello, area }),
  detail: "Stime OMI · " + context,
});

const topics = [
  ["lavori_infrastrutture", "Opere e infrastrutture"],
  ["servizi_civici", "Servizi civici"],
  ["scuola_educazione", "Scuola e infanzia"],
  ["welfare_salute", "Salute e servizi sociali"],
  ["mobilita_sicurezza", "Mobilità e sicurezza"],
] as const;

/** Pass only the references of the selected place, including its sites.
 * Context links never add observations or change the unit of comparison.
 * The housing viewer checks its own periods and coverage when opened. */
export function territoryDestinations(
  place: GeoMatch,
  records: readonly CivicRecord[] = [],
): Destination[] {
  const links: Destination[] = [];
  const { id } = place;
  const section = id.startsWith("sez:")
    ? id.slice(4)
    : place.kind === "edificio" && place.precision === "punto"
      ? place.sectionId
      : undefined;
  const zone = zoneDiLuogo(id)[0];
  if (section && Object.hasOwn(sections, section)) {
    const context = "sezione ISTAT " + Number(section.slice(6));
    links.push(
      {
        label: "Residenti nel tempo",
        href: atlas({ sezione: section, indicatore: "variazione-residenti" }),
        detail: "2021–2023 · " + context,
      },
      housing("sezioni", section, context),
    );
  } else if (zone) {
    links.push({
      label: "Popolazione",
      href: atlas({ zona: zone.id, indicatore: "popolazione-residente" }),
      detail: "Zona · " + zone.nome,
    });
  }
  if (id.startsWith("zona:"))
    links.push({
      label: "Pagina della zona",
      href: "/zone/" + zone!.id,
      detail: "Statistiche, atti e notizie",
    });
  if (id.startsWith("foglio:") && Object.hasOwn(sheets, id.slice(7))) {
    links.push(housing("fogli", id.slice(7), "foglio " + id.slice(7)));
  } else if (id.startsWith("anncsu:") && place.housingStreet) {
    // The generator checks both street-name uniqueness and panel membership.
    links.push(housing("vie", place.sourceLabel ?? place.label, "civici associati"));
  }

  // Distinguish an observed road segment from a nearby landmark that merely
  // uses that road as its map frame. Keep multiple stretches accessible.
  const night = new Set(
    records
      .filter(
        (r) =>
          r.kind === "segnalazione" &&
          r.id.startsWith("segnalazione:notte:") &&
          dossiers.has(r.href),
      )
      .map((r) => r.href),
  );
  if (
    !night.size &&
    place.kind === "strada" &&
    place.frameSourceUrl &&
    dossiers.has(place.frameSourceUrl)
  )
    night.add(place.frameSourceUrl);
  if (night.size) {
    links.push({
      label: "Luce e traffico",
      href:
        night.size === 1
          ? [...night][0]
          : "/temi?" +
            new URLSearchParams({
              luogo: id,
              tipo: "segnalazione",
              q: "Lamezia di notte",
            }),
      detail:
        night.size === 1
          ? "Dossier sul tratto osservato"
          : night.size + " tratti osservati",
    });
  }
  const present = new Set(records.flatMap((r) => r.themes.map((t) => t.id)));
  for (const [argomento, label] of topics) {
    if (!present.has(argomento)) continue;
    links.push({
      label,
      href: "/temi?" + new URLSearchParams({ luogo: id, argomento }),
      detail: "Riferimenti del luogo · tutti gli anni",
    });
  }
  // Context only. Never count historical stories as administrative references.
  const loc = id.startsWith("loc:") ? id.slice(4) : null;
  const memories = id.startsWith("zona:")
    ? storiesInZone(id.slice(5))
    : loc
      ? storiesInLocality(loc)
      : storiesAtAtlasPlace(id);
  if (memories.length) {
    const params = new URLSearchParams(
      id.startsWith("zona:")
        ? { zona: id.slice(5) }
        : loc
          ? { localita: loc }
          : { sito: id },
    );
    links.push({
      label: "Calendario civico",
      href: calendarPath + "?" + params,
      detail: memories.length === 1 ? "1 storia" : memories.length + " storie",
    });
  }
  return links;
}
