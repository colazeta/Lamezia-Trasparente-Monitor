// The atlas is a quick comparison, not the complete historical fuel register.
// Keep a rolling 12-month window using at most two published calendar years.
// API-only series remain opt-in in the full fuel page.
export function fuelAtlasPlan(files: readonly string[]): { latest: string[]; previous: string[] } {
  const ordinary = [...new Set(files.filter(file => /^\d{4}_(?:[0-4]|daily)$/.test(file)))].sort();
  const years = [...new Set(ordinary.map(file => file.slice(0, 4)))];
  const latestYear = years.at(-1), previousYear = years.at(-2);
  return {
    latest: ordinary.filter(file => file.slice(0, 4) === latestYear),
    previous: ordinary.filter(file => file.slice(0, 4) === previousYear),
  };
}

function sortedDates(dates: readonly string[]): string[] {
  return [...new Set(dates.filter(date => /^\d{4}-(?:0[1-9]|1[0-2])-\d{2}$/.test(date)))].sort();
}

function windowStart(latest: string): string {
  return new Date(Date.UTC(Number(latest.slice(0, 4)), Number(latest.slice(5, 7)) - 12, 1))
    .toISOString().slice(0, 7);
}

export function needsPreviousFuelAtlas(dates: readonly string[], previous: readonly string[]): boolean {
  if (!previous.length) return false;
  const latest = sortedDates(dates).at(-1);
  // When the newest year reaches December, avoid fetching last year's archive.
  return !latest || previous[0]!.slice(0, 4) >= windowStart(latest).slice(0, 4);
}

export function recentFuelAtlasDates(dates: readonly string[]): string[] {
  const sorted = sortedDates(dates);
  const latest = sorted.at(-1);
  return latest ? sorted.filter(date => date.slice(0, 7) >= windowStart(latest)) : [];
}

export async function loadFuelAtlasDays<T>(
  files: readonly string[],
  read: (file: string) => Promise<Record<string, T>>,
): Promise<{ days: Map<string, T>; priorUnavailable: boolean }> {
  const plan = fuelAtlasPlan(files);
  const latest = await Promise.all(plan.latest.map(read));
  const latestDates = latest.flatMap(part => Object.keys(part));
  let previous: Record<string, T>[] = [];
  let priorUnavailable = false;
  if (needsPreviousFuelAtlas(latestDates, plan.previous)) {
    // A failure in a historical archive is not a failure of the latest data.
    // Preserve other successfully read historical chunks in their index order.
    const results = await Promise.allSettled(plan.previous.map(read));
    previous = results.flatMap(result => result.status === "fulfilled" ? [result.value] : []);
    priorUnavailable = results.some(result => result.status === "rejected");
  }
  const combined = new Map([...previous, ...latest].flatMap(part => Object.entries(part)));
  const dates = recentFuelAtlasDates([...combined.keys()]);
  return {
    days: new Map(dates.map(date => [date, combined.get(date)!])),
    priorUnavailable,
  };
}

export function fuelAtlasNote(priorUnavailable: boolean): string {
  return priorUnavailable
    ? "Benzina self alle 8. Ultimi 12 mesi dall’ultima rilevazione. Archivio precedente parzialmente indisponibile; visibili solo dati acquisiti."
    : "Benzina self alle 8. Ultimi 12 mesi dall’ultima rilevazione. Altri prodotti e storico nella scheda.";
}
