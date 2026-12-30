import { participants } from "./councilMembers";
import { october2026 } from "./interventions/2026-10-09";
import { december2026 } from "./interventions/2026-12-28";

/**
 * Chi è intervenuto in Consiglio, su quale punto e che cosa ha sostenuto.
 *
 * Una seduta è un file in `interventions/`. Le frasi sono parafrasi dei
 * resoconti già revisionati nella stessa scheda: niente virgolettati, niente
 * minuti. Una posizione in aula non è un voto. Come si aggiunge una seduta:
 * docs/archivio-sedute/interventi.md.
 */
export const speakers = {
  ...participants,
  "annalisa-spinelli": "Annalisa Spinelli",
  "gennaro-gianturco": "Gennaro Gianturco",
  "maria-nardo": "Maria Nardo",
  "michelangelo-cardamone": "Michelangelo Cardamone",
  "rachele-gatto": "Rachele Gatto",
  // Un gruppo o un ufficio: la fonte non dice chi ha parlato.
  "gruppo-futuro-nazionale": "Gruppo Futuro Nazionale",
  minoranza: "Minoranza",
  maggioranza: "Maggioranza",
  segretaria: "Segretaria comunale",
  dirigente: "Dirigente comunale",
} as const;
export type Speaker = keyof typeof speakers;

const giunta: readonly Speaker[] = [
  "mario-murone",
  "annalisa-spinelli",
  "gennaro-gianturco",
  "maria-nardo",
  "michelangelo-cardamone",
  "rachele-gatto",
];
const uffici: readonly Speaker[] = ["segretaria", "dirigente"];
export type Side = "consiglio" | "giunta" | "uffici";
export const sideOf = (who: Speaker): Side =>
  giunta.includes(who) ? "giunta" : uffici.includes(who) ? "uffici" : "consiglio";

/** Solo chi ha una scheda in /amministratori. */
export const profileOf = (who: Speaker) =>
  Object.hasOwn(participants, who) || (giunta.includes(who) && who !== "rachele-gatto")
    ? "/amministratori/" + who
    : null;

export interface Contribution {
  who: readonly Speaker[];
  /** Che cosa fa chi parla: «Mozione», «Risposta dell’assessora», «Replica». */
  as: string;
  /** Al massimo venti parole. Manca se la fonte dice solo che ha parlato. */
  text?: string;
  /** Il resto di ciò che riportano le fonti, per chi apre il dettaglio. Al massimo quaranta parole. */
  more?: string;
}
export interface Outcome {
  label: string;
  yes?: number;
  no?: number;
  abstained?: number;
}
export interface Topic {
  /** Solo per ciò che si è discusso fuori dall’ordine del giorno. */
  key?: string;
  /** I punti nella numerazione del primo avviso. Più punti se la discussione è una. */
  points: readonly number[];
  /** Parole del titolo ufficiale di ogni punto: se l’avviso cambia, il tema non si sposta. */
  match?: string;
  title: string;
  day: string;
  contributions: readonly Contribution[];
  note?: string;
  /** Il contesto che le fonti non attribuiscono a chi parla. Si legge nel dettaglio. */
  more?: string;
  /** In ordine di votazione: su un punto solo, l’ultimo decide. */
  outcomes?: readonly Outcome[];
  /** Per più punti votati uno per uno: come sono finiti, tutti insieme. */
  result?: string;
  /** Le note di pubblicazione delle delibere, per punto. */
  acts?: Readonly<Record<number, readonly [number: number, url: string]>>;
  /** Articoli presenti nella rassegna della stessa scheda. */
  sources: readonly string[];
}
export interface SessionInterventions {
  session: string;
  reviewedAt: string;
  /** Ruolo e gruppo scritti nei resoconti di quella seduta, non quelli di oggi. */
  roles: Partial<Record<Speaker, string>>;
  topics: readonly Topic[];
}

export const sessionInterventions: readonly SessionInterventions[] = [
  december2026,
  october2026,
];
const bySession = new Map(sessionInterventions.map((s) => [s.session, s]));
export const interventionsOf = (session: string) => bySession.get(session);

export interface AgendaRow {
  key: string;
  points: readonly number[];
  title: string;
  day?: string;
  topic?: Topic;
  /** Numero e titolo dell’avviso, per intero. */
  official: readonly (readonly [number, string])[];
}

/** Tutto l’ordine del giorno: i temi discussi e i punti senza interventi riportati. */
export function agendaRows(
  { topics }: SessionInterventions,
  agenda: readonly string[],
): AgendaRow[] {
  const taken = new Map<number, Topic>();
  for (const topic of topics)
    if (topic.points.every((p) => agenda[p - 1]?.includes(topic.match ?? "")))
      for (const p of topic.points) taken.set(p, topic);
  const row = (topic: Topic): AgendaRow => ({
    key: topic.key ?? String(topic.points[0]),
    points: topic.points,
    title: topic.title,
    day: topic.day,
    topic,
    official: topic.points.map((p) => [p, agenda[p - 1]]),
  });
  return [
    ...topics.filter((t) => t.points.length === 0).map(row),
    ...agenda.flatMap((title, i): AgendaRow[] => {
      const point = i + 1;
      const topic = taken.get(point);
      if (!topic)
        return [{ key: String(point), points: [point], title, official: [[point, title]] }];
      return topic.points[0] === point ? [row(topic)] : [];
    }),
  ];
}

export interface Voice {
  who: Speaker;
  entries: { row: AgendaRow; contribution: Contribution }[];
}

/** Com’è finita, in due parole. Niente per le interrogazioni, che non si votano. */
export const resultOf = (topic?: Topic) => topic?.result ?? topic?.outcomes?.at(-1)?.label;

const surname = (who: Speaker) => /(?:Lo )?\S+$/.exec(speakers[who])![0];
/** Prima le persone, poi i gruppi e gli uffici di cui la fonte non fa il nome. */
const unnamed = (who: Speaker) => Number(!Object.hasOwn(participants, who) && !giunta.includes(who));

/** Le stesse frasi, raccolte per chi le ha dette. In ordine alfabetico, mai di quantità. */
export function voicesOf(rows: readonly AgendaRow[]): Voice[] {
  const voices = new Map<Speaker, Voice>();
  for (const row of rows)
    for (const contribution of row.topic?.contributions ?? [])
      for (const who of contribution.who) {
        const voice = voices.get(who) ?? { who, entries: [] };
        voice.entries.push({ row, contribution });
        voices.set(who, voice);
      }
  return [...voices.values()].sort(
    (a, b) =>
      unnamed(a.who) - unnamed(b.who) ||
      surname(a.who).localeCompare(surname(b.who), "it") ||
      speakers[a.who].localeCompare(speakers[b.who], "it"),
  );
}

/** Gli interventi di una persona in tutte le sedute raccontate, dalla più recente. */
export function interventionsBy(slug: string) {
  return sessionInterventions
    .flatMap(({ session, topics }) =>
      topics.flatMap((topic) =>
        topic.contributions
          .filter((c) => (c.who as readonly string[]).includes(slug))
          .map((c) => ({
            ...c,
            session,
            day: topic.day,
            title: topic.title,
            href: `/convocazioni/${session}?punto=${topic.key ?? topic.points[0]}#ordine-del-giorno`,
          })),
      ),
    )
    .sort((a, b) => b.day.localeCompare(a.day));
}
