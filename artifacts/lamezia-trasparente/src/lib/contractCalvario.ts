import type { JourneyEvent } from "./contractJourney";

// Exception to an absent CF_SA_DELEGANTE, confirmed by both public bodies.
// The municipal notice, procurement notice and ANAC give the same CIG/CUP.
// The two subsequent metropolitan determinations give another CUP.
export const calvarioNotice =
  "https://amministrazionetrasparente.cittametropolitana.rc.it/page/524/details/402736/pn-per-conto-del-comune-di-lamezia-terme-pnrr-m2c4-inv-22-intervento-di-messa-in-sicurezza-del-territorio-a-rischio-idrogeologico-mediante-regimentazione-idraulica-della-localita-calvario-cup-c87b20000610001.html";
export function verifiedCalvario(
  cig: string,
  authority: unknown,
  cups: string[],
) {
  return (
    cig === "9476260921" &&
    authority === "80000100802" &&
    cups.length === 1 &&
    cups[0] === "C87B20000610001"
  );
}

const sua =
  "https://amministrazionetrasparente.cittametropolitana.rc.it/download/";
const notice = "https://comune.lamezia-terme.cz.it/it/news/2027584";
export function calvarioActs(cig: string): JourneyEvent[] {
  if (cig !== "9476260921") return [];
  return [
    {
      kinds: ["programme"],
      context: true,
      date: "2021-02-23",
      label:
        "Finanziamento dell’intervento di sistemazione idraulica in località Calvario",
      dateLabel: "Decreto di finanziamento",
      url: calvarioNotice,
      source: "Città metropolitana · Avviso di gara",
    },
    {
      kinds: ["decision"],
      date: null,
      label: "Determina a contrarre del Comune, R.G. n. 1089",
      note: "L’avviso indica il 14 novembre 2022. La determina n. 595 a pagina 3 indica il 15 novembre. La data resta da verificare.",
      source: "Avviso della stazione appaltante · pag. 1",
      url: sua + "1444599.html#page=1",
    },
    {
      kinds: ["selection"],
      date: "2022-11-15",
      label: "La stazione appaltante riceve gli atti dal Comune",
      dateLabel: "Protocollo n. 84556",
      source: "Determina n. 595 · pag. 3",
      url: sua + "1445902.html#page=3",
    },
    {
      kinds: ["invitation"],
      date: "2022-11-18",
      label: "Sorteggiati e invitati dieci operatori",
      source: "Determina n. 595 · pagg. 3–4",
      url: sua + "1445902.html#page=4",
    },
    {
      kinds: ["offer"],
      date: "2022-12-06",
      label: "Pervenute sei offerte tra il 23 novembre e il 6 dicembre",
      dateLabel: "Ultima offerta ricevuta",
      source: "Determina n. 595 · pag. 4",
      url: sua + "1445902.html#page=4",
    },
    {
      kinds: ["selection"],
      date: "2022-12-09",
      label: "Prima seduta pubblica di gara",
      dateLabel: "Seduta di gara",
      source: "Determina n. 595 · pag. 4",
      url: sua + "1445902.html#page=4",
    },
    {
      kinds: ["selection"],
      date: "2022-12-29",
      label: "Apertura delle offerte economiche e proposta di aggiudicazione",
      dateLabel: "Proposta di aggiudicazione",
      source: "Determina n. 595 · pag. 4",
      url: sua + "1445902.html#page=4",
    },
    {
      kinds: ["checks"],
      date: "2023-06-16",
      label: "Dichiarata efficace l’aggiudicazione dopo le verifiche",
      dateLabel: "Efficacia dell’aggiudicazione",
      source: "Determina n. 1952 · pagg. 1–3",
      url: sua + "1445903.html#page=1",
    },
    {
      kinds: ["completion"],
      date: "2026-07-11",
      label: "Ultimati i lavori in località Calvario",
      note: "L’avviso del 31 luglio riporta anche il contratto n. 2382 del 4 agosto 2023 e la consegna del 5 ottobre 2023. Non attesta il saldo.",
      source: "Comune · Avviso ai creditori",
      url: notice,
    },
  ];
}
