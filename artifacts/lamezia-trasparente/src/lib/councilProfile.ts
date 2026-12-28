import type { OfficialProfile } from "@workspace/api-client-react";
import {
  decisions,
  participants,
  sittingId,
  voteFor,
  type Choice,
} from "@/data/sessionVotes";
export type Ballot = {
  day: string;
  title: string;
  choice: Choice | undefined;
  href?: string;
  time?: string;
  topic: string;
};
export function applies(date: string | null | undefined, year: string) {
  return !year || date?.slice(0, 4) === year;
}
export function overlaps(
  start: string | null | undefined,
  end: string | null | undefined,
  year: string,
) {
  if (!year) return true;
  if (!start && !end) return false;
  return (
    (!start || start.slice(0, 4) <= year) && (!end || end.slice(0, 4) >= year)
  );
}
export function ballots(
  person: Pick<OfficialProfile, "slug" | "name" | "votes">,
) {
  const named =
    Object.hasOwn(participants, person.slug) &&
    participants[person.slug as keyof typeof participants] === person.name;
  const day = sittingId.slice(-10);
  const rows: Ballot[] = named
    ? decisions.map((d) => ({
        day,
        title: d.number + " · " + d.title,
        topic: [60, 61].includes(d.number) ? "Bilancio" : "Tributi",
        time: d.time,
        choice: voteFor(d, person.slug),
        href:
          "/convocazioni/" +
          sittingId +
          "?delibera=" +
          d.number +
          "#ordine-del-giorno",
      }))
    : [];
  const seen = new Set<number>();
  for (const v of person.votes ?? []) {
    const date = v.dataAtto?.slice(0, 10) ?? "";
    // A publication ID and a decision number are different keys. Keep the
    // reviewed edition authoritative for this sitting, even where a vote is missing.
    if (seen.has(v.publicationId) || (named && date === day)) continue;
    seen.add(v.publicationId);
    const choice = (
      {
        favorevole: "Favorevole",
        contrario: "Contrario",
        assente: "Assente",
        astenuto: "Astenuto",
      } as const
    )[v.vote];
    rows.push({
      day: date,
      title: v.oggetto,
      choice,
      topic: v.subcategory || "Altri atti",
    });
  }
  return rows.sort((a, b) => b.day.localeCompare(a.day));
}
export function totals(rows: Ballot[]) {
  const known = rows.filter((b) => !!b.choice);
  const present = known.filter((b) => b.choice !== "Assente");
  return {
    known: known.length,
    present: present.length,
    missing: rows.length - known.length,
  };
}
export function groups<T>(rows: T[], key: (item: T) => string) {
  const map = new Map<string, T[]>();
  for (const item of rows) {
    const label = key(item).trim() || "Altro";
    const group = map.get(label) ?? [];
    group.push(item);
    map.set(label, group);
  }
  return Array.from(map).sort(
    (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "it"),
  );
}
export function areaSearch(area: string) {
  return (
    "/atlante-territoriale?cercaLuogo=" +
    encodeURIComponent(area.split(/[,;·]/)[0].trim().slice(0, 100))
  );
}
