import snapshot from "../../../../data/public/canonical/civic-snapshot.json";
import { contractPlan } from "./contractPlans";

type ProjectEvent = {
  kind: "delivery" | "partial";
  label: string;
  date: string;
  url: string;
};
type ProjectContext = { cup: string; title: string; events: ProjectEvent[] };

// Exact CIG references in the signed notices used by pnrrEvidenceTimeline.
// The contract index is built in Node, outside the UI and its route aliases.
const signedNotices: Record<string, Omit<ProjectContext, "title">> = {
  A0187A63A4: {
    cup: "C81B21003520001",
    events: [
      {
        kind: "delivery",
        label: "Consegna dei lavori riportata nell’avviso ai creditori",
        date: "2025-10-24",
        url: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso-ai-creditori-piu-servizi-al-territorio_signed.pdf",
      },
    ],
  },
  A01B55677B: {
    cup: "C81B21003510001",
    events: [
      {
        kind: "delivery",
        label: "Consegna dei lavori riportata nell’avviso ai creditori",
        date: "2025-04-24",
        url: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso-ai-creditori-riqualificazione-quartiere-anzaro_signed.pdf",
      },
    ],
  },
  A01D5289C5: {
    cup: "C84E21000290001",
    events: [
      {
        kind: "partial",
        label:
          "Pubblicato l’avviso di ultimazione per un solo immobile del lotto (foglio 9, particella 85)",
        date: "2026-12-07",
        url: "https://comune.lamezia-terme.cz.it/it/news/2094885",
      },
    ],
  },
};

export function contractProjectContext(
  cig: string,
  cup: string | null | undefined,
): ProjectContext | null {
  const code = cig.trim().toUpperCase();
  const notice = signedNotices[code];
  const planCup = contractPlan(code)?.cup;
  if (notice && planCup && notice.cup !== planCup) return null;
  const linkedCup = notice?.cup ?? planCup;
  const supplied = cup?.trim().toUpperCase();
  if (supplied && linkedCup && supplied !== linkedCup) return null;
  const key = supplied || linkedCup;
  if (!key) return null;
  const projects = snapshot.pnrr.projects.filter(
    (project) => project.cup === key,
  );
  if (projects.length !== 1) return null;

  // A shared CUP gives project context only. No project-level dates,
  // attachments, finances or completion claims carry over to another CIG.
  return {
    cup: key,
    title: projects[0]!.title,
    events: notice?.events.map((event) => ({ ...event })) ?? [],
  };
}
