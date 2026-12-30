import { sourceLink, usePlaying } from "@/lib/sessionPlayback";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { z } from "zod";
import {
  clock,
  maxWords,
  occurrences,
  readWords,
  wordsChapters,
} from "@/lib/sessionWords";
import { SessionText } from "@/components/launch/SessionText";
import { readSessionText, type SessionDocument } from "@/lib/sessionText";
import "./councilReader.css";

const ms = z.number().int().min(0).max(86400000);
const digest = z.string().regex(/^[a-f0-9]{64}$/);
const positive = z.number().int().positive();
const stamp = z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/);
const decision = z
  .object({
    type: z.literal("lt:AdministrativeDecision"),
    number: positive,
    proposal: positive,
    date: stamp,
    proposed: stamp,
    publication: z
      .string()
      .regex(/^\d{4}\/\d+$/)
      .nullable(),
    canonicalId: z.null(),
    source: z.string().max(80),
    record: positive,
    sourceHash: digest,
    status: z.literal("candidate"),
  })
  .strict();
const chapter = z
  .object({
    key: z.string().min(1).max(40),
    title: z.string().min(1).max(200),
    type: z.literal("lt:SessionItem").nullable(),
    decision: decision.nullable(),
    original: z.array(z.object({ ms, text: z.string().min(1).max(32000) }).strict()).min(1).max(12000).optional(),
    blocks: z
      .array(
        z
          .object({
            ms,
            label: z.string().max(200),
            text: z.string().trim().min(1).max(32000),
            evidence: z.string().max(1500),
          })
          .strict(),
      )
      .min(1)
      .max(2000),
  })
  .strict();
export const readingSchema = z
  .object({
    version: z.literal("lt-reading-1"),
    type: z.literal("lt:InstitutionalSession"),
    authority: z.string().regex(/^\d{6}$/),
    organ: z.enum(["CC", "GC"]),
    date: z.string().date(),
    video: z
      .string()
      .regex(/^(?:[a-zA-Z0-9_-]{11}|facebook:[1-9][0-9]{5,19})$/),
    mode: z.enum(["automatic", "editorial"]),
    publish: z.literal(false),
    inputHash: digest,
    gaps: z.array(z.tuple([ms, ms]).refine(([a, b]) => a < b)).max(500),
    chapters: z.array(chapter).min(1).max(500),
  })
  .strict()
  .refine((b) => {
    let last = -1;
    let originalTime = -1;
    const compare = Boolean(b.chapters[0]?.original);
    if (compare && b.mode !== "editorial") return false;
    const keys = new Set<string>();
    for (const c of b.chapters) {
      if (
        keys.has(c.key) ||
        (b.mode === "automatic" && (c.type || c.decision)) ||
        (c.decision &&
          (!c.type ||
            c.decision.date !== b.date.split("-").reverse().join("/")))
      )
        return false;
      keys.add(c.key);
      if (Boolean(c.original) !== compare) return false;
      for (const row of c.original ?? []) {
        if (row.ms < originalTime) return false;
        originalTime = row.ms;
      }
      for (const line of c.blocks) {
        if (line.ms < last) return false;
        last = line.ms;
      }
    }
    return true;
  });
type Book = z.infer<typeof readingSchema>;
type Page = Pick<Book, "mode" | "gaps"> & {
  title: string;
  video: string | null;
  chapters: (Pick<Book["chapters"][number], "key" | "title" | "original"> & {
    decision?: Book["chapters"][number]["decision"];
    blocks: { ms: number; text: string; label?: string; evidence?: string }[];
  })[];
};
function Marked({ text, term }: { text: string; term: string }) {
  const found = occurrences(text, term);
  if (!found.length) return text;
  const size = term.trim().length;
  return (
    <>
      {text.slice(0, found[0])}
      {found.map((at, i) => (
        <span key={at}>
          <mark>{text.slice(at, at + size)}</mark>
          {text.slice(at + size, found[i + 1])}
        </span>
      ))}
    </>
  );
}

const shownResults = 30;
function around(text: string, at: number) {
  const from = at > 60 ? text.indexOf(" ", at - 60) + 1 : 0;
  return (from ? "… " : "") + text.slice(from, at + 110) + (at + 110 < text.length ? " …" : "");
}

function Reading({ page: source, close, seek }: {
  page: Page;
  close: () => void;
  /** Porta il video già aperto nella pagina al momento scelto. */
  seek?: (ms: number) => void;
}) {
  const [version, choose] = useState<"Revisione" | "Originale" | "Confronto">("Revisione");
  const page = useMemo<Page>(() => version !== "Originale" ? source : {
    ...source,
    chapters: source.chapters.map(c => ({ ...c, blocks: c.original ?? c.blocks })),
  }, [source, version]);
  const [index, select] = useState(0);
  const [query, search] = useState("");
  const timeline = useMemo(() => page.chapters.flatMap((c) => c.blocks), [page]);
  const active = usePlaying(timeline, page.gaps);
  useEffect(() => {
    if (!active || query) return;
    const n = page.chapters.findIndex((c) => c.blocks.includes(active));
    if (n >= 0) select(n);
  }, [active, query, page]);
  const [target, aim] = useState("");
  const top = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const current = page.chapters[index]!;
  const act = current.decision;
  function move(n: number) {
    select(n);
    aim("");
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView?.({ block: "start" });
  }
  useEffect(() => {
    if (!target) return;
    const block = document.getElementById(target);
    block?.focus({ preventScroll: true });
    block?.scrollIntoView?.({ block: "center" });
  }, [target, index]);
  const term = query.trim();
  const matches =
    term.length < 2
      ? []
      : page.chapters.flatMap((c, i) => [
          ...(occurrences(
            [c.title, c.decision?.number, c.decision?.proposal, c.decision?.publication]
              .filter(Boolean)
              .join(" "),
            term,
          ).length
            ? [{ i, j: 0, ms: c.blocks[0]!.ms, text: c.title }]
            : []),
          ...c.blocks.flatMap((b, j) => {
            const text = [b.label, b.text].filter(Boolean).join(" · ");
            const at = occurrences(text, term);
            return at.length ? [{ i, j, ms: b.ms, text: around(text, at[0]!) }] : [];
          }),
        ]);
  return (
    <>
      <div className="cr-row">
        <strong>{page.title}</strong>
        <button type="button" onClick={close}>
          Chiudi testo
        </button>
      </div>
      <p>
        {page.mode === "automatic"
          ? "Sottotitoli automatici, con errori e senza nomi di chi parla."
          : "Testo organizzato per capitoli. Attribuzioni provvisorie."}{" "}
        Non è un verbale.
      </p>
      {page.gaps.length > 0 && (
        <details>
          <summary>Intervalli senza testo ({page.gaps.length})</summary>
          {page.gaps.map(([a, b]) => clock(a) + "–" + clock(b)).join(", ")}
        </details>
      )}
      {current.original && (
        <div className="cr-row" role="group" aria-label="Versione del testo">
          {(["Revisione", "Originale", "Confronto"] as const).map(v =>
            <button type="button" key={v} aria-pressed={version === v}
              className={version === v ? "cr-go" : undefined}
              onClick={() => { choose(v); aim(""); search(""); }}>{v}</button>)}
        </div>
      )}
      <label>
        {version === "Confronto" ? "Cerca nella revisione" : "Cerca una parola nella seduta"}
        <input
          type="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {term.length > 1 && (
        <div className="cr-found">
          <p role="status">
            {matches.length === 1 ? "Un passaggio" : matches.length + " passaggi"}
            {matches.length > shownResults && `, i primi ${shownResults} qui sotto`}
          </p>
          <ul>
            {matches.slice(0, shownResults).map(({ i, j, ms, text }, n) => (
              <li key={n}>
                <button
                  type="button"
                  onClick={() => {
                    select(i);
                    aim(id + "-" + i + "-" + j);
                  }}
                >
                  <b>{clock(ms)}</b>
                  <span>
                    <Marked text={text} term={term} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <label>
        {index + 1} di {page.chapters.length} · Vai a
        <select value={index} onChange={(e) => move(Number(e.target.value))}>
          {page.chapters.map((c, i) => (
            <option value={i} key={c.key}>
              {c.title}
            </option>
          ))}
        </select>
      </label>
      <h3 ref={top} tabIndex={-1}>
        {current.title}
      </h3>
      {act && (
        <details key={current.key}>
          <summary>
            Proposta {act.proposal} → Delibera {act.number}
          </summary>
          <p>
            Collegamento proposto dal file locale. Proposta del {act.proposed},
            delibera del {act.date}.
          </p>
          <p>
            {act.source} · Riga {act.record}
            {act.publication && " · Albo " + act.publication}
          </p>
        </details>
      )}
      <div className={version === "Confronto" ? "cr-compare" : undefined}>
      {version === "Confronto" && current.original && (
        <section aria-label="Originale">
          <h4>Sottotitoli originali</h4>
          {current.original.map((row, i) => (
            <p key={i}>
              {page.video && <a className="cr-time" href={sourceLink(page.video, row.ms)}
                target="_blank" rel="noopener noreferrer">{clock(row.ms)}</a>}{" "}
              {row.text}
            </p>
          ))}
        </section>
      )}
      <div>
      {version === "Confronto" && <h4>Revisione editoriale</h4>}
      {current.blocks.map((b, i) => (
        <article aria-current={active === b ? "time" : undefined} key={current.key + "-" + i} id={id + "-" + index + "-" + i} tabIndex={-1}>
          <div className="cr-row">
            {b.label && <strong>{b.label}</strong>}
            {seek ? (
              <button type="button" className="cr-time" onClick={() => seek(b.ms)}>
                {clock(b.ms)}
                <span className="sr-only"> · ascolta da qui</span>
              </button>
            ) : page.video ? (
              <a
                className="cr-time"
                target="_blank"
                rel="noopener noreferrer"
                href={sourceLink(page.video, b.ms)}
              >
                {clock(b.ms)}
                <span className="sr-only"> · apri il video da qui</span>
              </a>
            ) : (
              <span className="cr-time">{clock(b.ms)}</span>
            )}
          </div>
          {b.evidence && (
            <details>
              <summary>Nota editoriale</summary>
              {b.evidence}
            </details>
          )}
          <div className="cr-text">
            <Marked text={b.text} term={query} />
          </div>
        </article>
      ))}
      </div>
      </div>
      <div className="cr-row">
        <button type="button" disabled={!index} onClick={() => move(index - 1)}>
          ← Precedente
        </button>
        <button
          type="button"
          disabled={index + 1 === page.chapters.length}
          onClick={() => move(index + 1)}
        >
          Successivo →
        </button>
      </div>
    </>
  );
}

const longDate = (day: string) =>
  new Date(day + "T12:00:00Z").toLocaleDateString("it-IT", { dateStyle: "long", timeZone: "UTC" });

export function CouncilReader({ day, video = null, seek, erm = false }: {
  erm?: boolean;
  day?: string;
  /** Il video di YouTube della seduta, quando il lettore sta nella sua scheda. */
  video?: string | null;
  seek?: (ms: number) => void;
}) {
  const [page, set] = useState<Page | null>(null);
  // Il testo preparato per la firma, da guardare com’è prima di pubblicarlo.
  const [draft, preview] = useState<SessionDocument | null>(null);
  const [error, fail] = useState(false);
  const seq = useRef(0);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const clear = () => {
      seq.current++;
      set(null);
      preview(null);
      fail(false);
    };
    window.addEventListener("pagehide", clear);
    return () => {
      seq.current++;
      window.removeEventListener("pagehide", clear);
    };
  }, []);
  function read(raw: string): Page | SessionDocument {
    if (raw.trimStart().startsWith("{")) {
      const data = JSON.parse(raw);
      const ready = readSessionText(data);
      if (ready && !erm) {
        if (day && !ready.days.some((d) => d.day === day && (!video || !d.video || d.video === video))) throw Error();
        return ready;
      }
      const book = readingSchema.parse(data);
      if (erm && (book.authority !== "079160" || book.organ !== "CC")) throw Error();
      if ((day && book.date !== day) || (video && book.video !== video)) throw Error();
      return {
        ...book,
        title: (book.organ === "CC" ? "Consiglio" : "Giunta") + " · " + longDate(book.date),
      };
    }
    if (erm) throw Error();
    const steps = readWords(raw);
    if (!steps) throw Error();
    return {
      title: day ? "Seduta del " + longDate(day) : "Testo aperto da te",
      video,
      mode: "automatic",
      gaps: [],
      chapters: wordsChapters(steps),
    };
  }
  async function open(source: File | string) {
    const request = ++seq.current;
    fail(false);
    try {
      if (typeof source !== "string" && source.size > maxWords) throw Error();
      const next = read(typeof source === "string" ? source : await source.text());
      if (request !== seq.current) return;
      if ("format" in next) preview(next);
      else set(next);
    } catch {
      if (request === seq.current) fail(true);
    }
  }
  return (
    <section className="council-reader" aria-label="Lettura sul dispositivo">
      {draft ? (
        <>
          <div className="cr-row">
            <p role="status">
              Anteprima sul tuo dispositivo. Non è pubblicata.
            </p>
            <button type="button" onClick={() => preview(null)}>
              Chiudi testo
            </button>
          </div>
          {draft.days
            .filter((d, _, all) => !all.some((x) => x.day === day) || d.day === day)
            .map((d) => (
              <SessionText key={d.day} text={draft} day={d.day} seek={seek} />
            ))}
        </>
      ) : page ? (
        <Reading page={page} close={() => set(null)} seek={seek} />
      ) : (
        <>
          {erm ? <p>Apri il confronto JSON della seduta. Il testo resta sul tuo dispositivo.</p> : <>
          <ol>
            <li>
              {video ? (
                <a href={sourceLink(video, 0)} target="_blank" rel="noopener noreferrer">
                  Apri il video su YouTube
                </a>
              ) : (
                "Apri su YouTube il video della seduta"
              )}
              .
            </li>
            <li>Nella descrizione scegli «Mostra trascrizione», se il video la offre.</li>
            <li>Copia il testo e incollalo qui.</li>
          </ol>
          <label>
            Trascrizione copiata
            <textarea ref={box} rows={5} spellCheck={false} autoComplete="off" placeholder={"0:00\nBuongiorno a tutti…"} />
          </label>
          </>}
          <div className="cr-row">
            {!erm && <button type="button" className="cr-go" onClick={() => void open(box.current?.value ?? "")}>
              Leggi il testo
            </button>}
            <label className="cr-file">
              {erm ? "Apri confronto" : "Oppure apri un file"}
              <input
                type="file"
                accept={erm ? ".json,application/json" : ".srt,.vtt,.txt,.json,text/plain,text/vtt,application/json"}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void open(file);
                }}
              />
            </label>
          </div>
          {error && (
            <p role="alert">
              {erm ? "Controlla il formato del file e la data della seduta." : "Qui non trovo minuti e parole. Copia l’intera trascrizione, minuti compresi."}
            </p>
          )}
          <p>
            Il testo resta sul tuo dispositivo e sparisce quando chiudi la
            pagina.
          </p>
          {!erm && <p>File SRT, VTT, TXT o JSON di ’a Lumera, fino a 4 MB.</p>}
        </>
      )}
    </section>
  );
}
