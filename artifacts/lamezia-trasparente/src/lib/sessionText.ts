import { useEffect, useState } from "react";
import { z } from "zod";
import { ARCHIVE_EMAIL } from "./archiveContact";
import { clock } from "./sessionWords";

/**
 * Il testo di una seduta: `lt-seduta-1`.
 *
 * Lo prepara `scripts/archivio_sedute/session_text.py`, lo firma il titolare e
 * lo serve il Worker, che controlla firma e forma. Qui si ricontrolla la forma.
 */
const line = (max: number) =>
  z
    .string()
    .max(max)
    .refine(
      (s) =>
        !!s.trim() &&
        !/[<>@\u0000-\u0008\u000b-\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e]|https?:\/\//i.test(s),
    );
const slug = z.string().regex(/^[a-z]+(?:-[a-z]+)+$/);
const turn = z
  .object({
    ms: z.number().int().min(0).max(86400000),
    /** Chi parla: una persona dell’elenco, la presidenza o nessuno. */
    who: z.union([slug, z.literal("presidenza")]).nullable(),
    /** Come lo sappiamo. Mai dalla voce. */
    by: z.enum(["presidenza", "rilettura"]).nullable(),
    /** `null`: il passaggio aspetta una rilettura. */
    text: line(4000).nullable(),
    read: z.boolean(),
  })
  .strict();
const chapter = z
  .object({
    key: z.string().regex(/^[a-z0-9-]{1,40}$/),
    title: line(300),
    /** Numero della delibera. I voti vengono da lì, non dal parlato. */
    act: z.number().int().positive().nullable(),
    turns: z.array(turn).min(1).max(5000),
  })
  .strict();
const day = z
  .object({
    day: z.string().date(),
    video: z.string().regex(/^[\w-]{11}$/).nullable(),
    chapters: z.array(chapter).min(1).max(200),
  })
  .strict();
const document_ = z
  .object({
    format: z.literal("lt-seduta-1"),
    session: z.string().regex(/^(?:albo|editorial)-[a-z0-9-]{1,135}$/),
    maker: line(140),
    updated: z.string().date(),
    until: z.string().regex(/^\d{4}-\d\d-\d\dT00:00:00\+00:00$/),
    people: z.array(z.tuple([slug, line(80)])).max(200),
    days: z.array(day).min(1).max(10),
  })
  .strict()
  .refine((d) => {
    const voices = new Set(["presidenza", ...d.people.map(([s]) => s)]);
    return d.days.every((x) =>
      x.chapters.every((c) =>
        c.turns.every(
          (t) =>
            (t.who === null) === (t.by === null) &&
            (t.who === null || (t.text !== null && voices.has(t.who))),
        ),
      ),
    );
  });
export type SessionDocument = z.infer<typeof document_>;
export type SessionDay = z.infer<typeof day>;
export type SessionTurn = z.infer<typeof turn>;

/** `null` se la forma non torna, se è scaduto o se parla di un’altra seduta. */
export function readSessionText(raw: unknown, session?: string) {
  const result = document_.safeParse(raw);
  if (!result.success) return null;
  const doc = result.data;
  return Date.parse(doc.until) > Date.now() && (!session || doc.session === session) ? doc : null;
}

/** Il testo pubblicato della seduta, se c’è. Nessuna copia resta sul dispositivo. */
export function useSessionText(session: string) {
  const [unavailable, report] = useState(false);
  const [found, set] = useState<SessionDocument | null>(null);
  useEffect(() => {
    if (!session) return;
    let request = new AbortController();
    async function load() {
      request.abort();
      const mine = (request = new AbortController());
      try {
        const response = await fetch("/api/archivio-sedute/" + session, {
          signal: mine.signal,
          cache: "no-store",
          credentials: "omit",
          mode: "same-origin",
          redirect: "error",
          referrerPolicy: "no-referrer",
        });
        const text = response.status === 200 ? readSessionText(await response.json(), session) : null;
        if (!mine.signal.aborted) {
          report(response.status >= 400 || (response.status === 200 && !text));
          set(text);
        }
      } catch {
        if (!mine.signal.aborted) { report(true); set(null); }
      }
    }
    // Una pagina ripresa dalla memoria del browser non deve mostrare un testo ritirato.
    const back = (e: PageTransitionEvent) => {
      if (e.persisted) void load();
    };
    void load();
    window.addEventListener("pageshow", back);
    return () => {
      request.abort();
      window.removeEventListener("pageshow", back);
    };
  }, [session]);
  return { text: found?.session === session ? found : null, unavailable };
}

/** Una lettera già pronta: seduta, minuto e frase da correggere. */
export function correctionLink(session: string, day: string, turn: SessionTurn) {
  const phrase = turn.text!.length > 160 ? turn.text!.slice(0, 160).trimEnd() + "…" : turn.text!;
  const subject = `Correzione al testo della seduta, ${day} ${clock(turn.ms)}`;
  const body = `Seduta: ${session}\nMinuto: ${clock(turn.ms)}\nOra c’è scritto: «${phrase}»\n\nSi sente invece: \nParla: \n`;
  return `mailto:${ARCHIVE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
