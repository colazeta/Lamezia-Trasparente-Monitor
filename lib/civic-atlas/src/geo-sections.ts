import { sections } from "./geo-data.generated";

/** Only validated census relationships. A street frame, a landmark or a
 * neighbourhood name is insufficient to identify a census section. */
export function sectionAreas(sectionId: string): string[] {
  if (!Object.hasOwn(sections, sectionId)) return [];
  const [loc] = sections[sectionId];
  return loc ? ["sez:" + sectionId, "loc:" + loc] : ["sez:" + sectionId];
}
