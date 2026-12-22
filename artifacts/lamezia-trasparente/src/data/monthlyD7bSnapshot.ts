// Bilancio mensile comunale provvisorio ISTAT D7B, CC BY 4.0.
// La risposta comunale verificata e la sua impronta sono conservate nel file generato.
import type { ChangeDriversResponse } from "@/components/demographics/ChangeDriversPanel";
import snapshot from "./generated/lameziaD7bSnapshot.json";

export const d7bSnapshotEdition = new Intl.DateTimeFormat("it-IT", {
  day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome",
}).format(new Date(snapshot.retrievedAt));
export const monthlyD7bSnapshot = snapshot.response as ChangeDriversResponse;
export const d7bSnapshotPeriod = (() => {
  const { from, to } = monthlyD7bSnapshot.summaries.full;
  if (!from || !to) return "periodo non disponibile";
  const month = (period: string) => new Intl.DateTimeFormat("it-IT", {
    month: "long", timeZone: "UTC",
  }).format(new Date(period + "-01T00:00:00Z"));
  return from.slice(0,4) === to.slice(0,4)
    ? month(from) + "–" + month(to) + " " + to.slice(0,4)
    : month(from) + " " + from.slice(0,4) + "–" + month(to) + " " + to.slice(0,4);
})();
