export interface PrecipitationObservation {
  date: string;
  precipitation: number | null;
}

export interface PrecipitationDay {
  date: string;
  millimeters: number | null;
}

export interface PrecipitationMonth {
  month: number;
  days: PrecipitationDay[];
  observedDays: number;
  total: number | null;
  normal: number | null;
}

function readObservations(records: readonly PrecipitationObservation[]) {
  const values = new Map<string, number | null>();
  for (const { date, precipitation } of records) {
    // Duplicate dates are ambiguous, even when values coincide.
    values.set(
      date,
      values.has(date) ||
        precipitation === null ||
        !Number.isFinite(precipitation) ||
        precipitation < 0
        ? null
        : precipitation,
    );
  }
  return values;
}

function readMonth(
  values: ReadonlyMap<string, number | null>,
  year: number,
  month: number,
) {
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const prefix = `${year}-${String(month).padStart(2, "0")}-`;
  const days = Array.from({ length }, (_, i) => {
    const date = prefix + String(i + 1).padStart(2, "0");
    return { date, millimeters: values.get(date) ?? null };
  });
  const observed = days.flatMap((day) =>
    day.millimeters === null ? [] : [day.millimeters],
  );
  return {
    days,
    observedDays: observed.length,
    total: observed.length
      ? observed.reduce((sum, value) => sum + value, 0)
      : null,
  };
}

/**
 * Calendar-month sums, without imputing missing dates or zeros.
 * Compare only complete months against 30 complete monthly sums.
 */
export function summarizePrecipitation(
  records: readonly PrecipitationObservation[],
  year: number,
): PrecipitationMonth[] {
  const values = readObservations(records);
  return Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const observed = readMonth(values, year, month);
    const reference = Array.from({ length: 30 }, (_, j) =>
      readMonth(values, 1991 + j, month),
    );
    const normal =
      observed.observedDays === observed.days.length &&
      reference.every((r) => r.observedDays === r.days.length && r.total !== null)
        ? reference.reduce((sum, r) => sum + (r.total ?? 0), 0) / 30
        : null;
    return { month, ...observed, normal };
  });
}
