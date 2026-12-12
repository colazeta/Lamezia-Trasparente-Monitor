import type { Official } from "@workspace/api-client-react";
import candidates from "@/data/generated/councilPreferences2025.json";

export type ElectionResult = (typeof candidates)[number];

export function electionFor(person: Pick<Official, "name" | "slug">) {
  return candidates.find(
    (row) => row.slug === person.slug && row.name === person.name,
  );
}

export function sectionResults(
  result: ElectionResult,
  query: string,
  byNumber: boolean,
) {
  const sections = result.votes.map((votes, index) => ({
    number: index + 1,
    votes,
  }));
  if (query.trim()) {
    return /^\d+$/.test(query.trim())
      ? sections.filter((row) => row.number === Number(query.trim()))
      : [];
  }
  return byNumber
    ? sections
    : sections.sort((a, b) => b.votes - a.votes || a.number - b.number);
}
