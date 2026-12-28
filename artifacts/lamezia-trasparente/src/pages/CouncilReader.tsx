import { useEffect, useRef, useState } from "react";
import { z } from "zod";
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
      for (const line of c.blocks) {
        if (line.ms < last) return false;
        last = line.ms;
      }
    }
    return true;
  });
type Book = z.infer<typeof readingSchema>;
export function sourceLink(video: string, ms: number) {
  const seconds = Math.floor(ms / 1000);
  return video.startsWith("facebook:")
    ? "https://www.facebook.com/watch/?v=" + video.slice(9) + "&t=" + seconds
    : "https://www.youtube.com/watch?v=" + video + "&t=" + seconds + "s";
}
function clock(n: number) {
  return [
    Math.floor(n / 3600000),
    Math.floor(n / 60000) % 60,
    Math.floor(n / 1000) % 60,
  ]
    .map((i) => String(i).padStart(2, "0"))
    .join(":");
}
function Reading({ book, close }: { book: Book; close: () => void }) {
  const [index, select] = useState(0);
  const [query, search] = useState("");
  const top = useRef<HTMLHeadingElement>(null);
  const current = book.chapters[index]!;
  const act = current.decision;
  function move(n: number) {
    select(n);
    search("");
    top.current?.focus();
    top.current?.scrollIntoView({ block: "start" });
  }
  const term = query.trim().toLocaleLowerCase("it");
  const matches = term
    ? book.chapters.flatMap((c, i) =>
        [
          c.title,
          c.decision?.number,
          c.decision?.proposal,
          c.decision?.publication,
          ...c.blocks.flatMap((t) => [t.label, t.text]),
        ]
          .join(" ")
          .toLocaleLowerCase("it")
          .includes(term)
          ? [i]
          : [],
      )
    : [];
  return (
    <>
      <div className="cr-row">
        <strong>
          {book.organ === "CC" ? "Consiglio" : "Giunta"} ·{" "}
          {book.date.split("-").reverse().join("/")}
        </strong>
        <button type="button" onClick={close}>
          Chiudi testo
        </button>
      </div>
      <p>
        {book.mode === "automatic"
          ? "Sottotitoli automatici per intervalli di tempo."
          : "Testo organizzato per capitoli. Attribuzioni provvisorie."}{" "}
        Bozza locale, senza valore di verbale.
      </p>
      {book.gaps.length > 0 && (
        <details>
          <summary>Intervalli senza testo ({book.gaps.length})</summary>
          {book.gaps.map(([a, b]) => clock(a) + "–" + clock(b)).join(", ")}
        </details>
      )}
      <label>
        Cerca nel testo o negli atti
        <input
          type="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {term && (
        <div>
          <p role="status">{matches.length} capitoli trovati</p>
          {matches.map((i) => (
            <button type="button" key={i} onClick={() => move(i)}>
              {book.chapters[i]!.title}
            </button>
          ))}
        </div>
      )}
      <label>
        {index + 1} di {book.chapters.length} · Sfoglia
        <select value={index} onChange={(e) => move(Number(e.target.value))}>
          {book.chapters.map((c, i) => (
            <option value={i} key={c.key}>
              {i + 1}. {c.title}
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
      {current.blocks.map((b, i) => (
        <article key={current.key + "-" + i}>
          <div className="cr-row">
            <strong>{b.label}</strong>
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={sourceLink(book.video, b.ms)}
            >
              Video · {clock(b.ms)}
            </a>
          </div>
          {b.evidence && (
            <details>
              <summary>Nota editoriale</summary>
              {b.evidence}
            </details>
          )}
          <div className="cr-text">{b.text}</div>
        </article>
      ))}
      <div className="cr-row">
        <button type="button" disabled={!index} onClick={() => move(index - 1)}>
          ← Precedente
        </button>
        <button
          type="button"
          disabled={index + 1 === book.chapters.length}
          onClick={() => move(index + 1)}
        >
          Successivo →
        </button>
      </div>
    </>
  );
}
export function CouncilReader() {
  const [book, set] = useState<Book | null>(null);
  const [error, fail] = useState(false);
  const seq = useRef(0);
  useEffect(() => {
    const clear = () => {
      seq.current++;
      set(null);
      fail(false);
    };
    window.addEventListener("pagehide", clear);
    return () => {
      seq.current++;
      window.removeEventListener("pagehide", clear);
    };
  }, []);
  async function open(file: File) {
    const request = ++seq.current;
    fail(false);
    try {
      if (file.size > 4000000) throw Error();
      const parsed = readingSchema.parse(JSON.parse(await file.text()));
      if (request === seq.current) set(parsed);
    } catch {
      if (request === seq.current) fail(true);
    }
  }
  return (
    <section className="council-reader" aria-label="Lettura locale">
      {book ? (
        <Reading book={book} close={() => set(null)} />
      ) : (
        <>
          <label>
            Apri una trascrizione locale
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void open(file);
              }}
            />
          </label>
          <p>
            File di lettura JSON di ’a Lumera, fino a 4 MB. Il testo resta sul
            dispositivo.
          </p>
          {error && (
            <p role="alert">
              File troppo grande o formato di lettura non valido.
            </p>
          )}
        </>
      )}
    </section>
  );
}
