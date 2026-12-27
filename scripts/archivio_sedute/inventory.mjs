// Feed a public, minimal inventory to the offline operator. No document text.
import { councilSessionV0ReviewedRecords as sessions } from "../../artifacts/lamezia-trasparente/src/data/councilSessionV0Reviewed.ts";

const seen = new Set();
const rows = sessions
  .filter((s) => !s.isDemoFixture && s.provenance)
  .map((s) => {
    if (seen.has(s.id)) throw new Error("Identificativo seduta duplicato");
    seen.add(s.id);
    return {
      id: s.id,
      organ: s.kind,
      date:
        s.scheduledAt.sourceStatus === "verificato"
          ? (s.scheduledAt.value?.slice(0, 10) ?? null)
          : null,
      notice: s.provenance.publicationNumber,
      url: s.provenance.sourceUrl,
      hash: s.provenance.sourceContentHash,
      status: s.sessionStatus.value ?? "non_verificata",
      agenda: s.agenda.sourceStatus,
      recording: s.recording.sourceStatus,
      minutes: s.minutesOrReport.sourceStatus,
    };
  });
process.stdout.write(JSON.stringify(rows) + "\n");
