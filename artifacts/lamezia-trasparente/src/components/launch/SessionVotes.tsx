import { useRef, useState, useEffect, useId } from "react";
import { Link } from "wouter";
import {
  History,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  X,
  Users,
} from "lucide-react";
import {
  choices,
  participants,
  decisions,
  voteFor,
  sittingId,
  type Decision,
  type Choice,
} from "@/data/sessionVotes";
import "./sessionVotes.css";

export function ProfileVotes({ slug }: { slug: string }) {
  const rows = decisions.filter((d) => voteFor(d, slug));
  if (!rows.length) return null;
  return (
    <section className="people-section">
      <h2 className="font-bold">Appelli nominali · 21 luglio 2026</h2>
      <p className="text-sm">
        Solo voti documentati sul merito. Le assenze riguardano il singolo
        appello.
      </p>
      {rows.map((d) => (
        <Link
          className="sv-person"
          key={d.number}
          href={
            "/convocazioni/" +
            sittingId +
            "?delibera=" +
            d.number +
            "#ordine-del-giorno"
          }
        >
          <span>
            {d.number} · {d.title}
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
  mode,
  close,
}: {
  d: Decision;
  mode: "history" | "votes";
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [filter, setFilter] = useState<Choice | null>(null);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const people = choices
    .flatMap((choice) =>
      filter && choice !== filter
        ? []
        : (d.roll?.[choice] ?? []).map((slug) => ({ slug, choice })),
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
            {mode === "history"
              ? "Cronologia · 2026"
              : "Voto nominale · " + d.time}
          </h3>
          <button type="button" aria-label="Chiudi" onClick={close}>
            <X size={20} />
          </button>
        </div>
        <strong>
          Delibera {d.number} · {d.title}
        </strong>
        {mode === "history" ? (
          <div className="sv-steps">
            {[
              [d.proposed, "Proposta n. " + d.proposal],
              ["17 lug", "Avviso di convocazione"],
              ["21 lug", "Riunione alle 12:08"],
              [
                "21 lug",
                "Delibera n. " +
                  d.number +
                  (d.time ? " · voto alle " + d.time : ""),
              ],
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
              Voto sul merito del 21 luglio 2026. Le assenze si riferiscono a
              questo appello.
            </p>
            <input
              type="search"
              aria-label="Cerca per nome"
              placeholder="Cerca per nome"
              value={query}
              onChange={(e) => setQuery(e.currentTarget.value)}
            />
            <div className="sv-filters">
              {choices.map((c) => (
                <button
                  type="button"
                  key={c}
                  aria-pressed={filter === c}
                  onClick={() => setFilter(filter === c ? null : c)}
                >
                  {c} · {d.roll?.[c].length}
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
        {d.copy && (
          <a
            href={d.copy}
            target="_blank"
            rel="noreferrer"
            className="sv-person"
          >
            Testo della delibera su Delibo{" "}
            <ArrowUpRight size={17} aria-hidden />
          </a>
        )}
      </div>
    </dialog>
  );
}

export function VoteAgenda({
  items,
  sources,
}: {
  items: readonly string[];
  sources: readonly { publicationNumber: string; sourceUrl?: string | null }[];
}) {
  const initial =
    typeof window === "undefined"
      ? null
      : new URLSearchParams(window.location.search).get("delibera");
  const [open, setOpen] = useState<number | null>(
    decisions.find((d) => String(d.number) === initial)?.number ?? 60,
  );
  const [sheet, setSheet] = useState<{
    d: Decision;
    mode: "history" | "votes";
  } | null>(null);
  return (
    <>
      <ol className="sv-agenda">
        {items.map((title, i) => {
          const d = decisions.find((row) =>
            title.includes("(proposta n. " + row.proposal + ")"),
          );
          if (!d) return <li key={title}>{title}</li>;
          const url = sources.find(
            (x) => x.publicationNumber === d.publication,
          )?.sourceUrl;
          const r = d.roll;
          const expanded = d.number === open;
          return (
            <li key={d.number}>
              <button
                type="button"
                className="sv-item"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : d.number)}
              >
                <i aria-hidden>{String(i + 1).padStart(2, "0")}</i>
                <span>
                  {d.title}
                  <small>
                    (proposta n. {d.proposal}) · Delibera {d.number}
                  </small>
                </span>
                <ChevronDown size={18} aria-hidden />
              </button>
              {expanded && (
                <div className="sv-body">
                  {r ? (
                    <button
                      type="button"
                      className="sv-result"
                      onClick={() => setSheet({ d, mode: "votes" })}
                    >
                      <span>
                        <strong>Approvata · {d.time}</strong>
                        {r.Favorevole.length +
                          r.Contrario.length +
                          r.Astenuto.length}{" "}
                        presenti
                      </span>
                      <span className="sv-bar" aria-hidden>
                        {choices
                          .slice(0, 3)
                          .map(
                            (c) =>
                              r[c].length > 0 && (
                                <i key={c} style={{ flex: r[c].length }} />
                              ),
                          )}
                      </span>
                      <span>
                        <span>
                          <b>{r.Favorevole.length}</b> favorevoli
                        </span>
                        <span>
                          <b>{r.Contrario.length}</b> contrari
                        </span>
                        <span>
                          <b>{r.Astenuto.length}</b> astenuti
                        </span>
                      </span>
                      <span className="sv-see">
                        <Users size={17} aria-hidden /> Voti individuali e
                        assenze <ChevronRight size={16} aria-hidden />
                      </span>
                    </button>
                  ) : (
                    <p className="pb-3 text-sm">Conteggio da verificare</p>
                  )}
                  <div className="sv-actions">
                    <button
                      type="button"
                      onClick={() => setSheet({ d, mode: "history" })}
                    >
                      <History size={17} aria-hidden />
                      Cronologia
                    </button>
                    {url && (
                      <a href={url} target="_blank" rel="noreferrer">
                        Delibera {d.number}
                        <ArrowUpRight size={17} aria-hidden />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {sheet && <Sheet {...sheet} close={() => setSheet(null)} />}
    </>
  );
}
