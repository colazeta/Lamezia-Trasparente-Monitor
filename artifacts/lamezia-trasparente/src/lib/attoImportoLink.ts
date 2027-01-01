import { attiConImportoRegistry, type AttoConImporto } from "@/data/attiConImporto";
import { findPublication, isPersonal, publicationHref, publicationId, type AlboRecord } from "./alboRegister";

/** A verified editorial reading and the civic Albo row must identify the
 * same publication, not just a similarly named act, topic, CIG or amount. */
const readings = new Map<string, AttoConImporto | undefined>();
for (const row of attiConImportoRegistry.records) {
  // Duplicate publication keys are ambiguous even when individual IDs differ.
  readings.set(row.alboPublication, readings.has(row.alboPublication) ? undefined : row);
}

export function amountReadingForPublication(record: AlboRecord) {
  const row = readings.get(record.number);
  if (!row || row.verificationLevel !== "verificato-su-fonte" ||
      record.source !== "jcitygov" || isPersonal(record) ||
      record.detail !== Number(row.alboDetailId) || record.kind !== row.actType ||
      record.act?.number !== row.registroGenerale || record.act.date !== row.date ||
      record.end !== row.publicationEnd) return undefined;
  return row;
}

/** This is the local register, not permission to reopen an expired original. */
export function civicPublicationHrefForAmount(row: AttoConImporto) {
  const record = findPublication(publicationId(row.alboPublication));
  return record && amountReadingForPublication(record) === row
    ? publicationHref(record) : null;
}
