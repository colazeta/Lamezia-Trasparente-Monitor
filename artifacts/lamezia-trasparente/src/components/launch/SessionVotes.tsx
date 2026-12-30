import { useRef, useState, useEffect, useId, type ReactNode } from "react";
import { Link } from "wouter";
import {
  History,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  X,
  Users,
} from "lucide-react";
import {
  actsWithoutText,
  choices,
  decisionsOf,
  deliberaPath,
  participants,
  decisions,
  present,
  voteFor,
  votePath,
  type Decision,
  type Choice,
  type Vote,
} from "@/data/sessionVotes";
import "./sessionVotes.css";

const longDate = (day: string) =>
  new Intl.DateTimeFormat("it-IT", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(day));
const STAGE: Record<Vote["stage"], string> = {
  emendamento: "Emendamento",
  "testo emendato": "Testo emendato",
  testo: "Testo",
};

export function ProfileVotes({ slug }: { slug: string }) {
  const rows = decisions.filter((d) => voteFor(d, slug));
  if (!rows.length) return null;
  return (
    <section className="people-section">
      <h2 className="font-bold">Appelli nominali</h2>
      <p className="text-sm">
        Solo voti finali scritti nelle delibere. Le assenze riguardano il
        singolo appello.
      </p>
      {rows.map((d) => (
        <Link className="sv-person" key={d.number} href={votePath(d)}>
          <span>
            {d.number} · {d.title}
            <small className="block">{longDate(d.date)}</small>
          </span>
          <b>{voteFor(d, slug)}</b>
          <ChevronRight size={16} aria-hidden />
        </Link>
      ))}
    </section>
  );
}

function Sheet({
  d,
  close,
  start,
}: {
  d: Decision;
  close: () => void;
  /** Index of the roll call to open, or the history of the act. */
  start: number | "history";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [index, setIndex] = useState(start === "history" ? 0 : start);
  const [filter, setFilter] = useState<Choice | null>(null);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const vote = d.votes[index];
  const people = choices
    .flatMap((choice) =>
      filter && choice !== filter
        ? []
        : vote.roll[choice].map((slug) => ({ slug, choice })),
    )
    .filter(({ slug }) =>
      participants[slug].toLowerCase().includes(query.trim().toLowerCase()),
    );
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className="sv-sheet"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <div className="sv-top">
          <h3 id={id}>
            {start === "history"
              ? "Cronologia · 2026"
              : "Voto nominale · " + vote.time}
          </h3>
          <button type="button" aria-label="Chiudi" onClick={close}>
            <X size={20} />
          </button>
        </div>
        <strong>
          Delibera {d.number} · {d.title}
        </strong>
        {start === "history" ? (
          <div className="sv-steps">
            {[
              [d.proposed, "Proposta n. " + d.proposal],
              ["17 lug", "Avviso di convocazione"],
              ["21 lug", "Riunione alle 12:08"],
              ["21 lug", `Delibera n. ${d.number} · voto alle ${d.time}`],
              [d.published, "Pubblicazione all’Albo · " + d.publication],
            ].map(([date, label]) => (
              <div key={label}>
                <b>{date}</b>
                <span>{label}</span>
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="my-2 text-sm">
              {longDate(d.date)}. Le assenze si riferiscono a questo appello.
            </p>
            {d.votes.length > 1 && (
              <div className="sv-filters" role="group" aria-label="Votazione">
                {d.votes.map((v, i) => (
                  <button
                    type="button"
                    key={v.time}
                    aria-pressed={i === index}
                    onClick={() => {
                      setIndex(i);
                      setFilter(null);
                    }}
                  >
                    {STAGE[v.stage]} · {v.time}
                  </button>
                ))}
              </div>
            )}
            <input
              type="search"
              aria-label="Cerca per nome"
              placeholder="Cerca per nome"
              value={query}
              onChange={(e) => setQuery(e.currentTarget.value)}
            />
            <div className="sv-filters" role="group" aria-label="Esito">
              {choices.map((c) => (
                <button
                  type="button"
                  key={c}
                  aria-pressed={filter === c}
                  onClick={() => setFilter(filter === c ? null : c)}
                >
                  {c} · {vote.roll[c].length}
                </button>
              ))}
            </div>
            {!people.length && (
              <p role="status">Nessun nominativo per questa selezione.</p>
            )}
            {people.map(({ slug, choice }) => (
              <Link
                key={slug}
                className="sv-person"
                href={"/amministratori/" + slug}
              >
                <span>
                  {participants[slug]}
                  {slug === "mario-murone" && <small> · Sindaco</small>}
                </span>
                <b>{choice}</b>
                <ChevronRight aria-hidden size={16} />
              </Link>
            ))}
          </>
        )}
        {d.copy ? (
          <a
            href={d.copy}
            target="_blank"
            rel="noreferrer"
            className="sv-person"
          >
            Testo della delibera <ArrowUpRight size={17} aria-hidden />
          </a>
        ) : (
          <Link href={deliberaPath(d)} className="sv-person">
            Vai alla delibera <ArrowRight size={17} aria-hidden />
          </Link>
        )}
      </div>
    </dialog>
  );
}

const COUNTED = [
  ["Favorevole", "favorevoli"],
  ["Contrario", "contrari"],
  ["Astenuto", "astenuti"],
] as const;
const Counts = ({ roll }: Pick<Vote, "roll">) => (
  <>
    {COUNTED.map(([one, many]) => (
      <span key={one}>
        <b>{roll[one].length}</b>{" "}
        {roll[one].length === 1 ? one.toLowerCase() : many}
      </span>
    ))}
  </>
);

/** Every roll call of one act: the decisive one large, the earlier ones below. */
export function VoteResult({
  d,
  children,
}: {
  d: Decision;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState<number | "history" | null>(null);
  const last = d.votes.length - 1;
  return (
    <>
      <button type="button" className="sv-result" onClick={() => setOpen(last)}>
        <span>
          <strong>Approvata · {d.time}</strong>
          {present(d)} presenti
        </span>
        <span className="sv-bar" aria-hidden>
          {choices
            .slice(0, 3)
            .map(
              (c) =>
                d.roll[c].length > 0 && (
                  <i key={c} data-choice={c} style={{ flex: d.roll[c].length }} />
                ),
            )}
        </span>
        <span>
          <Counts roll={d.roll} />
        </span>
        <span className="sv-see">
          <Users size={17} aria-hidden /> Voti individuali e assenze{" "}
          <ChevronRight size={16} aria-hidden />
        </span>
      </button>
      {d.votes.slice(0, last).map((v, i) => (
        <button
          type="button"
          key={v.time}
          className="sv-before"
          onClick={() => setOpen(i)}
        >
          <strong>
            {STAGE[v.stage]} · {v.time}
          </strong>
          <span>
            <Counts roll={v.roll} />
          </span>
          <ChevronRight size={16} aria-hidden />
        </button>
      ))}
      {(d.proposal || children) && (
        <div className="sv-actions">
          {d.proposal && (
            <button type="button" onClick={() => setOpen("history")}>
              <History size={17} aria-hidden />
              Cronologia
            </button>
          )}
          {children}
        </div>
      )}
      {open !== null && (
        <Sheet d={d} start={open} close={() => setOpen(null)} />
      )}
    </>
  );
}

function VoteItem({
  d,
  index,
  open,
  toggle,
  reading,
  children,
}: {
  d: Decision;
  index: number;
  open: boolean;
  toggle: () => void;
  reading?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li>
      <button
        type="button"
        className="sv-item"
        aria-expanded={open}
        onClick={toggle}
      >
        <i aria-hidden>{String(index + 1).padStart(2, "0")}</i>
        <span>
          {d.title}
          <small>
            {d.proposal && `(proposta n. ${d.proposal}) · `}Delibera {d.number}
          </small>
        </span>
        <ChevronDown size={18} aria-hidden />
      </button>
      {open && (
        <div className="sv-body">
          <VoteResult d={d}>{children}</VoteResult>
          {reading}
        </div>
      )}
    </li>
  );
}

/** The page arrives after its address: go to the votes once they are there. */
function useVotesAnchor(id: string) {
  useEffect(() => {
    if (window.location.hash === "#" + id)
      document.getElementById(id)?.scrollIntoView?.();
  }, [id]);
}

/** «Voto in Consiglio» on the page of one act. */
export function ActVote({ d }: { d: Decision }) {
  useVotesAnchor("votazioni");
  return (
    <section
      id="votazioni"
      className="sv-vote scroll-mt-36"
      aria-labelledby="delibera-voto"
    >
      <h2 id="delibera-voto">Voto in Consiglio</h2>
      <VoteResult d={d} />
    </section>
  );
}

/** The act named in the address opens first, otherwise the first of the list. */
function useOpen(rows: readonly Decision[]) {
  const [open, setOpen] = useState<number | null>(() => {
    const asked =
      typeof window === "undefined"
        ? null
        : new URLSearchParams(window.location.search).get("delibera");
    return (rows.find((d) => String(d.number) === asked) ?? rows[0])?.number;
  });
  return (d: Decision) => ({
    open: open === d.number,
    toggle: () => setOpen(open === d.number ? null : d.number),
  });
}

/** Votes inside the agenda of the notice, matched by proposal number. */
export function VoteAgenda({
  items,
  sources,
  rowsForSession = decisions,
  links,
}: {
  items: readonly string[];
  rowsForSession?: readonly Decision[];
  links?: (point: number, title: string, act?: Decision) => ReactNode;
  sources: readonly { publicationNumber: string; sourceUrl?: string | null }[];
}) {
  useVotesAnchor("ordine-del-giorno");
  const rows = items.map((title) =>
    rowsForSession.find(
      (d) => d.proposal && title.includes("(proposta n. " + d.proposal + ")"),
    ),
  );
  const state = useOpen(rows.filter((d) => !!d));
  return (
    <ol className="sv-agenda">
      {items.map((title, i) => {
        const d = rows[i];
        if (!d) return <li key={title}>{title}{links?.(i + 1, title)}</li>;
        const url = sources.find(
          (x) => x.publicationNumber === d.publication,
        )?.sourceUrl;
        return (
          <VoteItem key={d.number} d={d} index={i} {...state(d)} reading={links?.(i + 1, title, d)}>
            {url && (
              <a href={url} target="_blank" rel="noreferrer">
                Delibera {d.number}
                <ArrowUpRight size={17} aria-hidden />
              </a>
            )}
          </VoteItem>
        );
      })}
    </ol>
  );
}

/** Votes of a sitting whose agenda was never published as text. */
export function SessionVoteList({ session }: { session: string }) {
  useVotesAnchor("votazioni");
  const rows = decisionsOf(session);
  const state = useOpen(rows);
  const missing = actsWithoutText(session);
  return (
    <section
      id="votazioni"
      aria-labelledby="session-votes-title"
      className="scroll-mt-36"
    >
      <div className="session-agenda">
        <h2 id="session-votes-title" className="title-section mb-4">
          Votazioni
        </h2>
        <ol className="sv-agenda">
          {rows.map((d, i) => (
            <VoteItem key={d.number} d={d} index={i} {...state(d)}>
              <Link href={deliberaPath(d)}>
                Delibera {d.number}
                <ArrowRight size={17} aria-hidden />
              </Link>
            </VoteItem>
          ))}
        </ol>
        {missing > 0 && (
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            In ordine di voto. Altre {missing} delibere della seduta sono uscite
            all’Albo, ma il testo manca in archivio.
          </p>
        )}
      </div>
    </section>
  );
}
