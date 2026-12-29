/**
 * Le registrazioni più lunghe di ogni seduta del Consiglio, dalla più recente.
 *
 * Titolo, indirizzo e durata vengono dalle note già revisionate in
 * `councilSessionV0Reviewed.ts` (`contextResearch.media`). Il giorno è quello
 * scritto nel titolo del video. Sono riprese di testate, non del Comune: non
 * provano completezza, presenze o voti. Una seduta nuova aggiunge qui la riga.
 */
export interface SessionRecording {
  /** Identificativo della scheda seduta. */
  session: string;
  url: string;
  day: string;
  publisher: string;
  /** Assente se la fonte non la dichiara. */
  seconds?: number;
  /** La durata letta sulla pagina è arrotondata. */
  about?: boolean;
}

export const sessionRecordings: readonly SessionRecording[] = [
  {
    session: "albo-2026-297027-consiglio-comunale-2026-12-28",
    url: "https://www.youtube.com/watch?v=R51NsBJswlo",
    day: "2026-12-28",
    publisher: "City One",
    seconds: 23400,
    about: true,
  },
  {
    session: "editorial-consiglio-aperto-scordovillo-2026-11",
    url: "https://www.youtube.com/watch?v=BZYuyK6nhbw",
    day: "2026-11-19",
    publisher: "City One",
    seconds: 11388,
  },
  {
    session: "albo-2026-3221-consiglio-comunale-2026-10-09",
    url: "https://www.youtube.com/watch?v=38oLusBfODw",
    day: "2026-10-12",
    publisher: "City One",
    seconds: 19490,
  },
  {
    session: "albo-2026-3221-consiglio-comunale-2026-10-09",
    url: "https://www.youtube.com/watch?v=36nih-4G2GA",
    day: "2026-10-09",
    publisher: "City One",
    seconds: 15429,
  },
  {
    session: "albo-2026-2673-consiglio-comunale",
    url: "https://www.cityonelamezia.it/episodio/video/consiglio-comunale-del-13-agosto-consiglio-comunale/?format=video",
    day: "2026-08-13",
    publisher: "City One",
  },
];

export const recordingsFor = (session: string) =>
  sessionRecordings.filter((r) => r.session === session);

/** L'identificativo del video, solo per gli indirizzi di YouTube. */
export function youtubeId(url: string) {
  return /^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/.exec(url)?.[1] ?? null;
}

export function recordingLength({ seconds, about }: SessionRecording) {
  if (!seconds) return "";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h} ${h === 1 ? "ora" : "ore"} e ${m} minuti${about ? " circa" : ""}`;
}
