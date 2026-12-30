// Agenda, council and videos of one sitting: the input of session_text.py.
//   node --import tsx civic/sessionCard.mjs SEDUTA > scheda.json   (from scripts/)
// Public data already on the site. No document text, no words of the sitting.
import { INSTITUTIONAL_OFFICIALS } from "../../lib/db/src/institutional-officials-data.ts";
import { participants } from "../../artifacts/lamezia-trasparente/src/data/councilMembers.ts";
import { councilSessionV0ReviewedRecords as sessions } from "../../artifacts/lamezia-trasparente/src/data/councilSessionV0Reviewed.ts";
import { decisions } from "../../artifacts/lamezia-trasparente/src/data/sessionVotes.ts";
import {
  recordingsFor,
  youtubeId,
} from "../../artifacts/lamezia-trasparente/src/data/sessionRecordings.ts";

const wanted = process.argv[2];
const s = sessions.find((x) => x.id === wanted && !x.isDemoFixture);
if (!s) throw new Error("Seduta non trovata");
const days = recordingsFor(s.id).map((r) => ({ day: r.day, video: youtubeId(r.url) }));
const date = s.scheduledAt.value?.slice(0, 10) ?? days.at(-1)?.day;
if (!days.length && date) days.push({ day: date, video: null });
// The council that voted in July and August is not the one of today.
const people = INSTITUTIONAL_OFFICIALS.filter((p) => p.status === "in_carica").map(
  ({ slug, name, role }) => ({ slug, name, role }),
);
if (date <= "2026-08-31")
  for (const [slug, name] of Object.entries(participants))
    if (!people.some((p) => p.slug === slug)) people.push({ slug, name, role: "consigliere" });
const agenda = (s.agenda.sourceStatus === "verificato" ? (s.agenda.value ?? []) : []).map(
  (row, i) => {
    const proposal = /[Pp]roposta n\. (\d+)/.exec(row)?.[1];
    const act = proposal && decisions.find((d) => d.proposal === Number(proposal))?.number;
    const title = row
      .replace(/^Proposta n\. \d+: /, "")
      .replace(/ \(proposta n\. \d+\)$/, "")
      .replace(/\.$/, "");
    return {
      key: String(i + 1),
      title: title[0].toUpperCase() + title.slice(1),
      ...(proposal && { proposal: Number(proposal) }),
      ...(act && { act }),
    };
  },
);
process.stdout.write(JSON.stringify({ session: s.id, days, people, agenda }, null, 1) + "\n");
