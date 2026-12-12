import snapshot from "../../../../data/public/canonical/civic-snapshot.json";
import { contractPlan } from "./contractPlans";

type ProjectEvent = {
  kind: "delivery" | "partial" | "progress" | "completion";
  also?: "liquidation";
  source?: string;
  note?: string;
  label: string;
  dateLabel?: string;
  date: string;
  url: string;
};
type ProjectContext = { cup: string; title: string; events: ProjectEvent[] };

// Exact CIG references verified in signed notices and municipal determinations.
// The contract index is built in Node, outside the UI and its route aliases.
const municipalSources: Record<string, Omit<ProjectContext, "title">> = {
  B63A87D3EA: {
    cup: "C86F24000150006",
    events: [
      {
        kind: "progress",
        also: "liquidation",
        label: "SAL 1 dei lavori: disposta la liquidazione di 117.580,10 € IVA inclusa",
        date: "2026-05-19",
        source: "Comune · R.G. 747/2026 · pag. 6",
        url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-nike/lavori-relativi-all-intervento-di-realizzazione-asilo-nido-nike-liquidazione-sal-n-1-atto-n-78-del-18-05-2026.pdf#page=6",
      },
      {
        kind: "completion",
        dateLabel: "Pubblicato avviso ai creditori",
        label: "Pubblicato l’avviso ai creditori per i lavori ultimati",
        date: "2026-12-04",
        note: "Il 4 dicembre è la data di pubblicazione dell’avviso. Il documento non indica quando siano terminati i lavori e non attesta collaudo, saldo o apertura del nido.",
        source: "Comune · Avviso ai creditori · pag. 1",
        url: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso-ai-creditori-asilo-nido-nike_signed.pdf#page=1",
      },
    ],
  },
  A0187A63A4: {
    cup: "C81B21003520001",
    events: [
      {
        kind: "delivery",
        label: "Consegna dei lavori riportata nell’avviso ai creditori",
        date: "2025-10-24",
        url: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso-ai-creditori-piu-servizi-al-territorio_signed.pdf",
      },
      {
        kind: "completion",
        dateLabel: "Pubblicato avviso ai creditori",
        label: "Pubblicato l’avviso ai creditori per i lavori ultimati",
        date: "2026-12-04",
        note: "Il 4 dicembre è la data di pubblicazione dell’avviso. Il documento non indica quando siano terminati i lavori e non attesta collaudo, saldo o apertura al pubblico.",
        source: "Comune · Avviso ai creditori · pag. 1",
        url: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso-ai-creditori-piu-servizi-al-territorio_signed.pdf#page=1",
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
        dateLabel: "Pubblicato avviso di fine parziale",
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
  const notice = municipalSources[code];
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
