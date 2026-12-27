export const JCITYGOV_ALBO_SNAPSHOT_PATH =
  "data/public/albo/jcitygov-current.json";
export const JCITYGOV_ALBO_OFFICIAL_URL =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/igrid/4531/3713";

// The Comune maintains the links to the current and former providers.
export const MUNICIPAL_ALBO_PAGE =
  "https://www.comune.lamezia-terme.cz.it/it/documenti_pubblici/atti-di-albo-pretorio";

const CATEGORIES = [
  "Atti amministrativi",
  "Pubblicazioni generali",
  "Altre pubblicazioni",
  "Pubblicazioni",
] as const;
const MAX_RECORDS = 10_000;
const STALE_AFTER_MS = 48 * 60 * 60 * 1000;
const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

type Category = (typeof CATEGORIES)[number];
export type JCityGovAlboSnapshot = {
  schemaVersion: 1;
  provider: "jcitygov";
  observedAt: string;
  officialUrl: typeof JCITYGOV_ALBO_OFFICIAL_URL;
  total: number;
  categoryCounts: { category: Category; count: number }[];
};

function exactObject(
  value: unknown,
  keys: readonly string[],
): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const actual = Object.keys(value);
  return (
    actual.length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key))
  );
}

function categoryValue(value: unknown): value is Category {
  return CATEGORIES.some((category) => category === value);
}

function countValue(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0 &&
    value <= MAX_RECORDS
  );
}

function validTimestamp(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)
  ) {
    return false;
  }
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value;
}

export function parseJCityGovAlboSnapshot(
  value: unknown,
): JCityGovAlboSnapshot | null {
  if (
    !exactObject(value, [
      "schemaVersion",
      "provider",
      "observedAt",
      "officialUrl",
      "total",
      "categoryCounts",
    ]) ||
    value.schemaVersion !== 1 ||
    value.provider !== "jcitygov" ||
    !validTimestamp(value.observedAt) ||
    value.officialUrl !== JCITYGOV_ALBO_OFFICIAL_URL ||
    !countValue(value.total) ||
    !Array.isArray(value.categoryCounts) ||
    value.categoryCounts.length > CATEGORIES.length
  ) {
    return null;
  }

  const categoryCounts: JCityGovAlboSnapshot["categoryCounts"] = [];
  let previousCategoryIndex = -1;
  for (const entry of value.categoryCounts as unknown[]) {
    if (
      !exactObject(entry, ["category", "count"]) ||
      !categoryValue(entry.category) ||
      !countValue(entry.count) ||
      (entry.category === "Pubblicazioni"
        ? value.categoryCounts.length !== 1
        : entry.count < 5)
    ) {
      return null;
    }
    const categoryIndex = CATEGORIES.indexOf(entry.category);
    if (categoryIndex <= previousCategoryIndex) return null;
    previousCategoryIndex = categoryIndex;
    categoryCounts.push({ category: entry.category, count: entry.count });
  }
  if (categoryCounts.reduce((sum, item) => sum + item.count, 0) !== value.total) {
    return null;
  }
  return {
    schemaVersion: 1,
    provider: "jcitygov",
    observedAt: value.observedAt,
    officialUrl: JCITYGOV_ALBO_OFFICIAL_URL,
    total: value.total,
    categoryCounts,
  };
}

export function jcitygovAlboSnapshotFreshness(
  snapshot: JCityGovAlboSnapshot,
  now = Date.now(),
): "fresh" | "stale" | "future" {
  const age = now - Date.parse(snapshot.observedAt);
  if (age < -MAX_CLOCK_SKEW_MS) return "future";
  return age >= STALE_AFTER_MS ? "stale" : "fresh";
}
