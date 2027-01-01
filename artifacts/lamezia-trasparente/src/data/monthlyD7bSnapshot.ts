// Bilancio mensile comunale ISTAT D7B, CC BY 4.0.
// Proiezione riproducibile dalle edizioni conservate e verificate in data/curated/demografia/d7b.
import type { ChangeDriversResponse } from "@/components/demographics/ChangeDriversPanel";
import snapshot from "./generated/lameziaD7bSnapshot.json";

const dateLabel = (iso: string) => new Intl.DateTimeFormat("it-IT", {
  day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome",
}).format(new Date(iso));
const monthLabel = (period: string) => new Intl.DateTimeFormat("it-IT", {
  month: "long", timeZone: "UTC",
}).format(new Date(`${period}-01T00:00:00Z`));

export const monthlyD7bSnapshot = snapshot.response as ChangeDriversResponse;
export const d7bSnapshotEdition = dateLabel(snapshot.editionDate);
export const d7bSnapshotVerifiedAt = dateLabel(snapshot.retrievedAt);
export const d7bSnapshotReleaseUrl = snapshot.releaseUrl;
const first = monthlyD7bSnapshot.current[0]!.period;
const last = monthlyD7bSnapshot.current.at(-1)!.period;
export const d7bSnapshotPeriod = first.slice(0, 4) === last.slice(0, 4)
  ? `${monthLabel(first)}–${monthLabel(last)} ${last.slice(0, 4)}`
  : `${monthLabel(first)} ${first.slice(0, 4)}–${monthLabel(last)} ${last.slice(0, 4)}`;

// The monthly copy is independent of the annual download and the live API.
export const d7bSnapshotLatestLabel = `${monthLabel(last)} ${last.slice(0, 4)}`;
export const d7bSnapshotPeriodLabel = `Bilancio mensile: ${d7bSnapshotLatestLabel} (provvisorio)`;
