import { useEffect, useState } from "react";
import { z } from "zod";
import { officialSessionDate } from "@/components/launch/UpcomingSessions";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";

export const archiveKinds = {
  notice: "Convocazione",
  agenda: "Ordine del giorno",
  minutes: "Verbale",
  transcript: "Trascrizione",
  audio: "Estratto da audio",
  video: "Estratto da video",
  speech: "Intervento",
  present: "Presenza",
  absent: "Assenza",
  vote: "Votazione",
  motion: "Mozione",
  question: "Interrogazione",
  interpellation: "Interpellanza",
  resolution: "Deliberazione",
  attachment: "Allegato",
  pledge: "Impegno",
};

export const archiveOrigins = {
  official: "Documento ufficiale",
  technical: "Trascrizione tecnica",
  automatic: "Elaborazione automatica",
  editorial: "Ricostruzione editoriale",
};

export const sessions = councilSessionV0ReviewedRecords
  .flatMap((record) => {
    const date = officialSessionDate(record);
    return date ? [{ record, day: date.slice(0, 10) }] : [];
  })
  .sort((a, b) => b.day.localeCompare(a.day));

const byId = new Map(sessions.map((s) => [s.record.id, s]));
const field = (max: number) =>
  z
    .string()
    .max(max)
    .refine(
      (value) =>
        !!value.trim() &&
        !/[<>@\u0000-\u0008\u000b-\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e]|https?:\/\//i.test(
          value,
        ),
    );
const identifier = z.string().regex(/^[a-f0-9]{32}$/);
const position = z.number().int().nonnegative().max(86400).nullable();
const item = z
  .object({
    id: identifier,
    session: z.string().regex(/^albo-[a-z0-9-]{1,135}$/),
    organ: z.enum(["council", "commission"]),
    date: z.string().date(),
    kind: z.custom<keyof typeof archiveKinds>(
      (k) => typeof k === "string" && Object.hasOwn(archiveKinds, k),
    ),
    origin: z.custom<keyof typeof archiveOrigins>(
      (k) => typeof k === "string" && Object.hasOwn(archiveOrigins, k),
    ),
    source: field(140),
    topic: field(120),
    person: field(80).nullable(),
    context: field(500),
    text: field(32000),
    page: z.number().int().positive().nullable(),
    start: position,
    end: position,
    related: z.array(identifier).max(50),
  })
  .strict();

export type ArchiveItem = z.infer<typeof item>;

const release = z
  .object({
    version: z.literal(1),
    expires: z
      .string()
      .datetime({ offset: true })
      .regex(/(Z|\+00:00)$/),
    items: z.array(item),
  })
  .strict();

// The worker checks the signature. Refuse an entire edition on schema drift,
// a missing reference or a disagreement with the local reviewed calendar.
export function readEdition(raw: unknown) {
  const result = release.safeParse(raw);
  if (!result.success) return null;
  const { items, expires } = result.data;
  const expiry = Date.parse(expires);
  const remaining = expiry - Date.now();
  if (!(remaining > 0 && remaining <= 86400000)) return null;
  const ids = new Set(items.map((entry) => entry.id));
  if (ids.size !== items.length) return null;
  for (const entry of items) {
    const session = byId.get(entry.session);
    if (
      !session ||
      session.day !== entry.date ||
      session.record.kind !== entry.organ ||
      (["present", "absent", "minutes", "vote"].includes(entry.kind) &&
        entry.origin !== "official") ||
      (entry.person === null
        ? ["present", "absent"].includes(entry.kind)
        : ![
            "present",
            "absent",
            "speech",
            "pledge",
            "motion",
            "question",
            "interpellation",
          ].includes(entry.kind)) ||
      (["audio", "video"].includes(entry.kind) && entry.start === null) ||
      new Set(entry.related).size !== entry.related.length ||
      (entry.start === null) !== (entry.end === null) ||
      (entry.start !== null && entry.end! <= entry.start) ||
      entry.related.some((id) => !ids.has(id) || id === entry.id)
    )
      return null;
  }
  return { items, expiry };
}

type Feed = {
  items: ArchiveItem[];
  status: "loading" | "ready" | "unavailable";
  revision: number;
};

// Deliberately separate from the shared query cache, browser storage,
// site-wide search index, analytics and the assistant.
export function useSessionArchive() {
  const [feed, setFeed] = useState<Feed>({
    items: [],
    status: "loading",
    revision: 0,
  });
  useEffect(() => {
    let current: AbortController | undefined;
    let expiryTimer: number | undefined;
    function clear() {
      current?.abort();
      window.clearTimeout(expiryTimer);
      setFeed((old) => ({
        status: "unavailable",
        items: [],
        revision: old.revision + (old.items.length ? 1 : 0),
      }));
    }
    async function update() {
      if (document.hidden || !navigator.onLine) return clear();
      current?.abort();
      const request = new AbortController();
      current = request;
      const timeout = window.setTimeout(() => {
        if (current === request) clear();
      }, 10000);
      try {
        const response = await fetch("/api/archivio-sedute", {
          signal: request.signal,
          cache: "no-store",
          credentials: "omit",
          mode: "same-origin",
          redirect: "error",
          referrerPolicy: "no-referrer",
        });
        if (
          !response.ok ||
          !/^application\/json\b/i.test(
            response.headers.get("content-type") ?? "",
          ) ||
          !/\bno-store\b/i.test(response.headers.get("cache-control") ?? "") ||
          !/\bnoindex\b/i.test(response.headers.get("x-robots-tag") ?? "")
        ) {
          if (!request.signal.aborted) clear();
          return;
        }
        const edition = readEdition(await response.json());
        if (request.signal.aborted) return;
        if (!edition) return clear();
        window.clearTimeout(expiryTimer);
        expiryTimer = window.setTimeout(clear, edition.expiry - Date.now());
        setFeed((old) => {
          if (
            old.status === "ready" &&
            JSON.stringify(old.items) === JSON.stringify(edition.items)
          )
            return old;
          return {
            status: "ready",
            items: edition.items,
            revision: old.revision + (old.items.length ? 1 : 0),
          };
        });
      } catch {
        if (!request.signal.aborted) clear();
      } finally {
        window.clearTimeout(timeout);
      }
    }
    void update();
    const poll = window.setInterval(update, 60000);
    window.addEventListener("pagehide", clear);
    window.addEventListener("offline", clear);
    window.addEventListener("pageshow", update);
    window.addEventListener("online", update);
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      current?.abort();
      current = undefined;
      window.clearTimeout(expiryTimer);
      window.clearInterval(poll);
      window.removeEventListener("pagehide", clear);
      window.removeEventListener("offline", clear);
      window.removeEventListener("pageshow", update);
      window.removeEventListener("online", update);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return feed;
}

// Follow explicit, reviewed links in either direction. A shared topic is
// insufficient to associate an undertaking with a subsequent decision.
export function relatedItems(items: ArchiveItem[], selected: ArchiveItem) {
  const graph = new Map(items.map((i) => [i.id, new Set(i.related)]));
  for (const i of items) for (const id of i.related) graph.get(id)?.add(i.id);
  const component = new Set([selected.id]);
  for (const id of component) {
    for (const neighbor of graph.get(id) ?? []) component.add(neighbor);
  }
  return items
    .filter((i) => component.has(i.id))
    .sort((a, b) => a.date.localeCompare(b.date));
}
