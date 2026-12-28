// node --import tsx tools/whisperx/council_inventory.mjs [YYYY-MM-DD]
// Metadata only. Standalone local intake queue, never a download authorisation.
import { councilSessionV0ReviewedRecords as sessions } from "../../artifacts/lamezia-trasparente/src/data/councilSessionV0Reviewed.ts";
import { readFileSync } from "node:fs";

const plan = JSON.parse(readFileSync(new URL("./lamezia-quality-plan.public.json", import.meta.url)));
const until = process.argv[2] ?? new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome",
}).format(new Date());
if (!/^\d{4}-\d{2}-\d{2}$/.test(until) || new Date(until).toISOString().slice(0, 10) !== until)
  throw new Error("Invalid cut-off");

const records = [];
const seen = new Set();
for (const s of sessions) {
  if (s.isDemoFixture || s.kind !== "council") continue;
  const date = s.scheduledAt.sourceStatus === "verificato"
    ? s.scheduledAt.value?.slice(0, 10) ?? null : null;
  if (date && (date < "2025-01-01" || date > until)) continue;
  if (seen.has(s.id)) throw new Error("Duplicate session");
  seen.add(s.id);
  const links = new Map();
  for (const m of s.contextResearch?.media ?? []) {
    if (!["full_recording", "live_stream"].includes(m.mediaType)) continue;
    if (new URL(m.url).protocol !== "https:") continue;
    const { title, publisher, url, relationship, availability, mediaType, reviewedAt } = m;
    links.set(url, {
      title, publisher, url, relationship, availability, mediaType, reviewedAt,
      action: availability !== "replay_available" ? "recheck-availability"
        : !date || relationship !== "same_session" ? "verify-session"
        : "verify-source-and-completeness",
    });
  }
  records.push({
    id: s.id, editorialOnly: !s.provenance, date, recordingStatus: s.recording.sourceStatus,
    recordingLocator: s.recording.value ?? null, candidates: [...links.values()],
  });
}
console.log(JSON.stringify({
  until, scope: "reviewed-council-records-including-undated",
  records, benchmarkOnly: plan.session.date <= until ? {
    date: plan.session.date, url: plan.mediaCandidate.url, role: plan.mediaCandidate.sourceRole,
  } : null,
}, null, 2));
