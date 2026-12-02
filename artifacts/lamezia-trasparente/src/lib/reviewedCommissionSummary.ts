import type { CouncilSessionV0, CouncilSessionV0Field } from "@/data/councilSessionV0";

interface ReviewedSessionSummaryInput {
  kind: "council" | "commission";
  title: { value: string | null };
  provenance?: unknown;
}

type CommissionGroup = string;

const ROMAN_DIGITS: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
};

function romanToInteger(value: string): number {
  return [...value].reduceRight((total, digit, index, digits) => {
    const current = ROMAN_DIGITS[digit] ?? 0;
    const next = ROMAN_DIGITS[digits[index + 1]] ?? 0;
    return total + (current < next ? -current : current);
  }, 0);
}

function isRomanNumeral(value: string): boolean {
  return /^(?=[IVXLCDM]+$)M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(
    value,
  );
}

function commissionGroup(title: string): CommissionGroup | null {
  const joint = title.match(
    /^([IVXLCDM]+) e ([IVXLCDM]+) Commissioni consiliari/i,
  );
  if (joint && isRomanNumeral(joint[1]) && isRomanNumeral(joint[2])) {
    return `${joint[1]}-${joint[2]}`;
  }

  const single = title.match(/^([IVXLCDM]+) Commissione consiliare/i);
  if (!single || !isRomanNumeral(single[1])) return null;

  return single[1];
}

function compareCommissionGroups(
  left: CommissionGroup,
  right: CommissionGroup,
) {
  const leftParts = left.split("-");
  const rightParts = right.split("-");
  if (leftParts.length !== rightParts.length) {
    return leftParts.length - rightParts.length;
  }
  return romanToInteger(leftParts[0]) - romanToInteger(rightParts[0]);
}

function joinItalian(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} e ${items.at(-1)}`;
}

export function summarizeReviewedCommissions(
  records: readonly ReviewedSessionSummaryInput[],
): string {
  const commissionRecords = records.filter(
    (record) => record.kind === "commission" && record.provenance !== undefined,
  );
  const counts = new Map<CommissionGroup, number>();

  for (const record of commissionRecords) {
    const group = commissionGroup(record.title.value ?? "");
    if (group) counts.set(group, (counts.get(group) ?? 0) + 1);
  }

  const describedCount = Array.from(counts.values()).reduce(
    (total, count) => total + count,
    0,
  );
  const parts = Array.from(counts.keys())
    .sort(compareCommissionGroups)
    .flatMap((group) => {
      const count = counts.get(group) ?? 0;
      if (count === 0) return [];
      return [
        group.includes("-")
          ? `${count} congiunta ${group.replace("-", "–")}`
          : `${count} della ${group}`,
      ];
    });

  if (describedCount < commissionRecords.length) {
    parts.push(`${commissionRecords.length - describedCount} di altro organo`);
  }

  const sessionLabel = commissionRecords.length === 1 ? "seduta" : "sedute";
  const transcriptionLabel =
    commissionRecords.length === 1 ? "trascritta" : "trascritte";

  return `${commissionRecords.length} ${sessionLabel} di Commissione ${transcriptionLabel} dagli allegati ufficiali: ${joinItalian(parts)}`;
}

// Inventory of the reviewed static archive, not a census of municipal activity.
// Reuse the same organ grouping as the existing archive summary.
const INVENTORY_FIELDS = [
  "agenda",
  "liveStreaming",
  "recording",
  "minutesOrReport",
] as const;
type InventoryField = (typeof INVENTORY_FIELDS)[number];

export type ReviewedEvidenceCounts = {
  verified: number;
  partial: number;
  notDetected: number;
  needsReview: number;
};

export type ReviewedSessionInventoryRow = {
  organ: string;
  month: string | null;
  records: number;
  documentedAsHeld: number;
  fields: Record<InventoryField, ReviewedEvidenceCounts>;
  lastCheckedAt: string | null;
};

function emptyEvidenceCounts(): ReviewedEvidenceCounts {
  return { verified: 0, partial: 0, notDetected: 0, needsReview: 0 };
}

function hasInventoryValue(value: unknown): boolean {
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) {
    return value.some((entry) => typeof entry === "string" && entry.trim().length > 0);
  }
  return false;
}

function hasInventorySource(field: CouncilSessionV0Field<unknown>): boolean {
  return Boolean(field.sourceUrl?.trim());
}

function inventoryEvidence(
  field: CouncilSessionV0Field<unknown>,
): keyof ReviewedEvidenceCounts {
  const hasValue = hasInventoryValue(field.value);
  const hasSource = hasInventorySource(field);
  if (hasValue && hasSource && field.sourceStatus === "verificato") return "verified";
  if (hasValue && hasSource && field.sourceStatus === "parziale") return "partial";
  if (!hasValue && hasSource && field.sourceStatus === "assente") return "notDetected";
  return "needsReview";
}

function inventoryMonth(field: CouncilSessionV0Field<string>): string | null {
  if (inventoryEvidence(field) !== "verified" || !field.value) return null;
  // Preserve the local calendar month in the documented ISO value, not UTC.
  const day = /^\d{4}-\d{2}-\d{2}(?=$|T)/.exec(field.value)?.[0];
  if (!day || !Number.isFinite(Date.parse(field.value))) return null;
  const calendarDay = new Date(day + "T00:00:00Z");
  if (!Number.isFinite(calendarDay.getTime()) || calendarDay.toISOString().slice(0, 10) !== day) {
    return null;
  }
  return day.slice(0, 7);
}

function inventoryOrgan(record: CouncilSessionV0): string {
  if (record.kind === "council") return "council";
  const group = inventoryEvidence(record.title) === "verified"
    ? commissionGroup(record.title.value ?? "")
    : null;
  return group ? "commission:" + group : "commission:unknown";
}

/**
 * Each non-demo archive record belongs to exactly one stratum. Editorial
 * signals stay outside the institutional denominator; joint committees count
 * once. Missing evidence is a state of the archive, not proof of non-publication.
 */
export function buildReviewedSessionInventory(records: readonly CouncilSessionV0[]) {
  const rows = new Map<string, ReviewedSessionInventoryRow>();
  const ids = new Set<string>();
  let editorialRecords = 0;
  let institutionalRecords = 0;
  let excludedFixtures = 0;

  for (const record of records) {
    if (record.isDemoFixture) {
      excludedFixtures += 1;
      continue;
    }
    if (!record.id.trim() || ids.has(record.id)) {
      throw new Error("Missing or duplicate reviewed session ID: " + record.id);
    }
    ids.add(record.id);
    if (!record.provenance) {
      editorialRecords += 1;
      continue;
    }

    institutionalRecords += 1;
    const organ = inventoryOrgan(record);
    const month = inventoryMonth(record.scheduledAt);
    const key = JSON.stringify([organ, month]);
    let row = rows.get(key);
    if (!row) {
      row = {
        organ,
        month,
        records: 0,
        documentedAsHeld: 0,
        fields: {
          agenda: emptyEvidenceCounts(),
          liveStreaming: emptyEvidenceCounts(),
          recording: emptyEvidenceCounts(),
          minutesOrReport: emptyEvidenceCounts(),
        },
        lastCheckedAt: null,
      };
      rows.set(key, row);
    }
    row.records += 1;
    if (record.sessionStatus.value === "svolta" &&
        inventoryEvidence(record.sessionStatus) === "verified") {
      row.documentedAsHeld += 1;
    }
    for (const field of INVENTORY_FIELDS) {
      row.fields[field][inventoryEvidence(record[field])] += 1;
    }
    const checked = record.lastCheckedAt.value;
    if (checked && inventoryEvidence(record.lastCheckedAt) === "verified" &&
        Number.isFinite(Date.parse(checked)) &&
        (!row.lastCheckedAt || Date.parse(checked) > Date.parse(row.lastCheckedAt) ||
          (Date.parse(checked) === Date.parse(row.lastCheckedAt) && checked > row.lastCheckedAt))) {
      row.lastCheckedAt = checked;
    }
  }

  return {
    archiveRecords: institutionalRecords + editorialRecords,
    institutionalRecords,
    editorialRecords,
    excludedFixtures,
    expectedMunicipalSessions: null,
    rows: Array.from(rows.values()).sort((a, b) =>
      (a.month ?? "~").localeCompare(b.month ?? "~") ||
      a.organ.localeCompare(b.organ),
    ),
  };
}
