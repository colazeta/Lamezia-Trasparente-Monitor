import voti from "../../../../data/public/consiglio/voti.json";
import { participants, type Person } from "./councilMembers";
export { participants, type Person };
// Public roll calls only. Names, totals and times come from the council acts in
// the Albo archive through scripts/civic/councilVotes.mjs, which stops when they
// disagree. Never infer a vote from attendance, speech or group membership.
// The four acts of 21 July were also reviewed by hand on 27 Dec 2026.
export const choices = [
  "Favorevole",
  "Contrario",
  "Astenuto",
  "Assente",
] as const;
export type Choice = (typeof choices)[number];
export type Roll = Record<Choice, readonly Person[]>;
export type Vote = {
  stage: "emendamento" | "testo emendato" | "testo";
  time: string;
  roll: Roll;
};
type Note = {
  /** Neutral short subject. No litigants, no private names. */
  title: string;
  topic: string;
  published: string;
  /** From the notice of convocation, where there is one. */
  proposal?: number;
  proposed?: string;
  copy?: string;
};
export type Decision = Note & {
  number: number;
  date: string;
  publication: string;
  /** Every roll call of the act, in order. */
  votes: readonly Vote[];
  /** The roll call that decides the text: always the last one. */
  time: string;
  roll: Roll;
};
const notes: Record<number, Note> = {
  45: {
    title: "Definizione agevolata delle entrate comunali: termini riaperti",
    topic: "Tributi",
    published: "17 lug",
  },
  47: {
    title: "Regolamento sul rimborso delle spese legali degli amministratori",
    topic: "Organi",
    published: "17 lug",
  },
  59: {
    title: "Consiglieri nominati assessori: cessazione e subentro",
    topic: "Organi",
    published: "22 lug",
  },
  60: {
    title: "Rendiconto della gestione 2025",
    topic: "Bilancio",
    published: "27 lug",
    proposal: 1839,
    proposed: "25 giu",
    copy: "https://www.delibo.it/lamezia-terme-079160/delibere/approvazione-del-rendiconto-della-gestione-per-l-esercizio-2025-ai-yrEIi305rqgBSP6-",
  },
  61: {
    title: "Riequilibrio finanziario pluriennale",
    topic: "Bilancio",
    published: "27 lug",
    proposal: 2073,
    proposed: "17 lug",
    copy: "https://www.delibo.it/lamezia-terme-079160/delibere/ricorso-alla-procedura-di-riequilibrio-finanziario-pluriennale-ai-_x3unUTPIAFYIxte",
  },
  62: {
    title: "Modifica del regolamento TARI",
    topic: "Tributi",
    published: "28 lug",
    proposal: 485,
    proposed: "17 feb",
    copy: "https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_at/download_lib.php?key=0900f23080cea2a0&nome=466300_CIMUNIC-03cz26m208d.pdf#page=4",
  },
  63: {
    title: "Definizione agevolata dei carichi iscritti a ruolo",
    topic: "Tributi",
    published: "28 lug",
    proposal: 1719,
    proposed: "12 giu",
    copy: "https://www.delibo.it/lamezia-terme-079160/delibere/adesione-alla-definizione-agevolata-di-cui-all-articolo-1-commi-da-82-c2olVeFCd617X-Gp",
  },
  64: { title: "Tariffe TARI 2026 e scadenze", topic: "Tributi", published: "4 ago" },
  65: {
    title: "Variazione d’urgenza al bilancio: ratifica",
    topic: "Bilancio",
    published: "1 set",
  },
  66: {
    title: "Perdite SACAL: ripiano parziale",
    topic: "Partecipate",
    published: "1 set",
  },
  67: {
    title: "Assestamento di bilancio e salvaguardia degli equilibri 2026",
    topic: "Bilancio",
    published: "1 set",
  },
  68: {
    title: "Debito fuori bilancio da un decreto ingiuntivo",
    topic: "Debiti fuori bilancio",
    published: "1 set",
  },
  78: {
    title: "Debito fuori bilancio dal decreto ingiuntivo 408/2025",
    topic: "Debiti fuori bilancio",
    published: "1 set",
  },
};
export const decisions: readonly Decision[] = voti.acts.map((act) => {
  // A new act needs its line above. A test asks for it, the page never breaks.
  const note = notes[act.number] ?? {
    title: "Delibera del Consiglio",
    topic: "Altri atti",
    published: "",
  };
  const votes = act.votes.map(({ stage, time, roll }) => ({
    stage: stage as Vote["stage"],
    time,
    roll: {
      Favorevole: roll.favorevole as Person[],
      Contrario: roll.contrario as Person[],
      Astenuto: roll.astenuto as Person[],
      Assente: roll.assente as Person[],
    },
  }));
  const { time, roll } = votes[votes.length - 1];
  return {
    ...note,
    number: act.number,
    date: act.date,
    publication: act.publication,
    votes,
    time,
    roll,
  };
});
/**
 * Sittings with their own page. The other votes are read on the act.
 * Where the notice is known, votes sit inside its agenda.
 */
const sittings: Record<string, string> = {
  "2026-07-21": "albo-2026-2491-consiglio-comunale-2026-07-21",
  "2026-08-13": "albo-2026-2673-consiglio-comunale",
};
const dayOf = (session: string) =>
  Object.keys(sittings).find((day) => sittings[day] === session);
export const decisionsOf = (session: string) => {
  const day = dayOf(session);
  return decisions
    .filter((d) => d.date === day)
    .sort((a, b) => a.time.localeCompare(b.time));
};
/** Acts of that sitting published in the Albo whose text is not archived. */
export const actsWithoutText = (session: string) => {
  const day = dayOf(session);
  return day ? voti.withoutText.filter((a) => a.date === day).length : 0;
};
export const deliberaPath = (d: Pick<Decision, "publication">) =>
  "/delibere/albo-" + d.publication.replace("/", "-");
export const votePath = (d: Decision) =>
  sittings[d.date]
    ? `/convocazioni/${sittings[d.date]}?delibera=${d.number}#${d.proposal ? "ordine-del-giorno" : "votazioni"}`
    : deliberaPath(d) + "#votazioni";
export const decisionOf = (publicId: string) =>
  decisions.find((d) => deliberaPath(d) === "/delibere/" + publicId);
export const present = ({ roll }: Pick<Vote, "roll">) =>
  roll.Favorevole.length + roll.Contrario.length + roll.Astenuto.length;
export function voteFor(d: Decision, slug: string) {
  return choices.find((c) => d.roll[c].some((key) => key === slug));
}
