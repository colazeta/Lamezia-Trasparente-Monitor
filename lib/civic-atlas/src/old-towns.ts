/**
 * Sources often say only «a Nicastro», «a Sambiase» or «a Sant’Eufemia»: one of
 * the three towns that became Lamezia Terme in 1968. Such a name counts for all
 * the zones of that town, in proportion to their residents.
 *
 * The letters are the cadastral sections of the zone catalogue. No imports: the
 * Atlante builder loads this file with plain Node.
 * Method: docs/geo/zone-di-analisi.md
 */
export const OLD_TOWNS: Readonly<Record<string, string>> = {
  "catasto:A": "A",
  "quartiere:nicastro": "A",
  "catasto:B": "B",
  "quartiere:sambiase": "B",
  "catasto:C": "C",
  "loc:07916010011": "C",
  // ISTAT counts Nicastro and Sambiase as one built-up area.
  "loc:07916010008": "AB",
};
export const oldTown = (id: string) => (Object.hasOwn(OLD_TOWNS, id) ? OLD_TOWNS[id] : undefined);

/** A place with the zones it touches. `town` is set when only the old town is known. */
export type Located<Z> = { id: string; zones: readonly Z[]; town?: string };
/**
 * Which places of a record count. A town adds nothing when the record also
 * names something inside it: «via Piave, Nicastro» is via Piave, and
 * «Nicastro-Sambiase, Nicastro» is Nicastro. The same town under two names
 * counts once, under the one that says more.
 */
export function telling<Z, T extends Located<Z>>(places: readonly T[]): T[] {
  const known = places.filter((p) => p.zones.length);
  const precise = known.filter((p) => !p.town);
  const towns = new Map<string, T>();
  for (const p of known) {
    if (!p.town || precise.some((q) => q.zones.some((z) => p.zones.includes(z)))) continue;
    if (known.some(({ town }) => town && town !== p.town && p.town!.includes(town))) continue;
    const other = towns.get(p.town);
    if (!other || (oldTown(other.id) && !oldTown(p.id))) towns.set(p.town, p);
  }
  return known.filter((p) => !p.town || towns.get(p.town) === p);
}
