import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight, ChevronDown, UserRound } from "lucide-react";
import { SourceLink } from "@/components/civic/SourceLink";
import type { CouncilSessionV0 } from "@/data/councilSessionV0";
import {
  agendaRows,
  profileOf,
  resultOf,
  sideOf,
  speakers,
  voicesOf,
  type AgendaRow,
  type Contribution,
  type Outcome,
  type SessionInterventions as Interventions,
  type Speaker,
  type Voice,
} from "@/data/sessionInterventions";
import type { Decision } from "@/data/sessionVotes";
import { VoteResult } from "./SessionVotes";
import "./sessionVotes.css";
import "./sessionInterventions.css";

const list = new Intl.ListFormat("it-IT");
const names = (who: readonly Speaker[]) => list.format(who.map((w) => speakers[w]));
/** Nella riga chiusa bastano i primi: gli altri si leggono aprendola. */
const firstNames = (who: readonly Speaker[]) =>
  who.length > 4
    ? who.slice(0, 3).map((w) => speakers[w]).join(", ") + ` e altri ${who.length - 3}`
    : names(who);
const longDay = (day: string) =>
  new Date(day + "T12:00:00Z").toLocaleDateString("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

const follows = (points: readonly number[]) =>
  points.every((p, i) => i === 0 || p === points[i - 1] + 1);
/** «4–7» se i punti sono di fila, altrimenti il primo: gli altri li dice la riga sotto. */
const numeral = (points: readonly number[]) =>
  points.length > 1 && follows(points) ? `${points[0]}–${points.at(-1)}` : `${points[0] ?? ""}`;
const where = (points: readonly number[]) =>
  !points.length
    ? "Prima dell’ordine del giorno"
    : points.length === 1
      ? `Punto ${points[0]}`
      : `Punti ${follows(points) ? numeral(points).replace("–", " a ") : list.format(points.map(String))}`;

const COUNTS = [
  ["yes", "Favorevole", "favorevole", "favorevoli"],
  ["no", "Contrario", "contrario", "contrari"],
  ["abstained", "Astenuto", "astenuto", "astenuti"],
] as const;

/** L’esito riportato dalla stampa. Con la delibera archiviata al suo posto c’è l’appello. */
function PressOutcome({ outcome }: { outcome: Outcome }) {
  const counts = COUNTS.flatMap(([key, choice, one, many]) => {
    const n = outcome[key];
    return n === undefined ? [] : [{ n, choice, label: n === 1 ? one : many }];
  });
  return (
    <div className="iv-outcome">
      <strong>{outcome.label}</strong>
      {counts.length > 0 && (
        <>
          <span className="sv-bar" aria-hidden="true">
            {counts.map(({ n, choice }) => (
              <i key={choice} data-choice={choice} style={{ flex: n }} />
            ))}
          </span>
          <span>{counts.map(({ n, label }) => `${n} ${label}`).join(" · ")}</span>
        </>
      )}
    </div>
  );
}

const ANSWER = /^(?:Risposta|Replica|Controreplica|Precisazione|Chiarimento)/;
const fromCouncil = ({ who }: Contribution) => who.some((w) => sideOf(w) === "consiglio");

/** Uno scambio in ordine: chi propone, chi risponde, chi replica. */
function Talk({ contributions }: { contributions: readonly Contribution[] }) {
  const told = contributions.filter((c) => c.text);
  const silent = contributions.filter((c) => !c.text).flatMap((c) => c.who);
  return (
    <>
      {told.length > 0 && (
        <ol className="iv-talk">
          {told.map((c, i) => (
            <li key={i} data-reply={i > 0 && ANSWER.test(c.as) && !fromCouncil(c) && fromCouncil(told[i - 1])}>
              <h4>
                {names(c.who)} <span>{c.as}</span>
              </h4>
              <p>{c.text}</p>
            </li>
          ))}
        </ol>
      )}
      {silent.length > 0 && (
        <p className="iv-also">
          {(told.length > 0 ? "Sono intervenuti anche " : "Sono intervenuti ") + names(silent)}.
        </p>
      )}
    </>
  );
}

function Topic({
  row,
  votes,
  publishers,
  reading,
}: {
  row: AgendaRow;
  votes: readonly Decision[];
  publishers: ReadonlyMap<string, string>;
  reading?: ReactNode;
}) {
  const topic = row.topic!;
  return (
    <div className="iv-body">
      {row.official.length > 0 && (
        <ul className="iv-official" aria-label="Dalla convocazione">
          {row.official.map(([point, title]) => (
            <li key={point}>
              {row.official.length > 1 && <b>{point}</b>} {title}{" "}
              {topic.acts?.[point] && (
                <a href={topic.acts[point][1]} target="_blank" rel="noreferrer">
                  Delibera {topic.acts[point][0]}, nota di pubblicazione
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      <Talk contributions={topic.contributions} />
      {reading}
      {topic.note && <p className="iv-note">{topic.note}</p>}
      {votes.length > 0
        ? votes.map((d) => (
            <div className="iv-vote" key={d.number}>
              <VoteResult d={d} />
            </div>
          ))
        : topic.outcomes?.map((o) => <PressOutcome key={o.label} outcome={o} />)}
      <p className="iv-sources">
        {topic.sources.map((url) => (
          <SourceLink key={url} href={url} target="_blank" rel="noreferrer">
            {publishers.get(url) ?? "Fonte"}
            <ArrowUpRight size={14} aria-hidden="true" />
          </SourceLink>
        ))}
      </p>
    </div>
  );
}

function PointView({
  rows,
  open,
  toggle,
  body,
}: {
  rows: readonly AgendaRow[];
  open: string | null;
  toggle: (key: string) => void;
  body: (row: AgendaRow) => ReactNode;
}) {
  // Una seconda convocazione prosegue lo stesso avviso in un altro giorno.
  const days = [...new Set(rows.flatMap((r) => r.day ?? []))];
  const dayOf = (row: AgendaRow) => row.day ?? days[0];
  return (
    <>
      {days.map((day) => (
        <section key={day}>
          <h3 className={days.length > 1 ? "iv-day" : "sr-only"}>{longDay(day)}</h3>
          <ol className="iv-list">
            {rows
              .filter((row) => dayOf(row) === day)
              .map((row) => {
                const said = [...new Set(row.topic?.contributions.flatMap((c) => c.who))];
                const result = resultOf(row.topic);
                const number = numeral(row.points);
                return (
                  <li key={row.key} id={"tema-" + row.key} data-open={open === row.key}>
                    {row.topic ? (
                      <button
                        type="button"
                        aria-expanded={open === row.key}
                        onClick={() => toggle(row.key)}
                      >
                        <i aria-hidden="true" data-long={number.length > 4}>{number}</i>
                        <span>
                          <strong>{row.title}</strong>
                          {/* Il numero da solo non basta fuori dall’avviso o se i punti non sono di fila. */}
                          <small className={follows(row.points) && row.points.length ? "sr-only" : undefined}>
                            {where(row.points)}
                          </small>
                          {said.length > 0 && <small>{firstNames(said)}</small>}
                        </span>
                        {result && <small className="iv-result">{result}</small>}
                        <ChevronDown size={18} aria-hidden="true" />
                      </button>
                    ) : (
                      <p className="iv-plain">
                        <i>{number}</i>
                        <span>{row.title}</span>
                      </p>
                    )}
                    {row.topic && open === row.key && body(row)}
                  </li>
                );
              })}
          </ol>
        </section>
      ))}
    </>
  );
}

const SIDES = [
  ["consiglio", "Consiglieri e gruppi"],
  ["giunta", "Sindaco e Giunta"],
  ["uffici", "Uffici"],
] as const;

function PersonView({
  voices,
  roles,
  open,
  toggle,
  goTo,
}: {
  voices: readonly Voice[];
  roles: Interventions["roles"];
  open: string | null;
  toggle: (key: string) => void;
  goTo: (key: string) => void;
}) {
  return (
    <>
      {SIDES.map(([side, label]) => {
        const group = voices.filter((v) => sideOf(v.who) === side);
        if (!group.length) return null;
        return (
          <section key={side}>
            <h3 className="iv-day">{label}</h3>
            <ul className="iv-list iv-people">
              {group.map(({ who, entries }) => {
                const topics = [...new Set(entries.map((e) => e.row))];
                const profile = profileOf(who);
                return (
                  <li key={who} id={"voce-" + who} data-open={open === who}>
                    <button type="button" aria-expanded={open === who} onClick={() => toggle(who)}>
                      <span>
                        <strong>{speakers[who]}</strong>
                        {roles[who] && <small>{roles[who]}</small>}
                      </span>
                      <small>{topics.length === 1 ? "1 tema" : `${topics.length} temi`}</small>
                      <ChevronDown size={18} aria-hidden="true" />
                    </button>
                    {open === who && (
                      <div className="iv-body">
                        <ol className="iv-topics">
                          {topics.map((row) => (
                            <li key={row.key}>
                              <h4>
                                <button type="button" onClick={() => goTo(row.key)}>
                                  <span>{row.title}</span>
                                  <ArrowRight size={16} aria-hidden="true" />
                                </button>
                              </h4>
                              <small>
                                {[where(row.points), resultOf(row.topic)].filter(Boolean).join(" · ")}
                              </small>
                              {entries
                                .filter((e) => e.row === row && e.contribution.text)
                                .map(({ contribution: c }) => (
                                  <p key={c.as + c.text}>
                                    <b>
                                      {c.as}
                                      {c.who.length > 1 &&
                                        `, con ${names(c.who.filter((w) => w !== who))}`}
                                    </b>
                                    {c.text}
                                  </p>
                                ))}
                            </li>
                          ))}
                        </ol>
                        {profile && (
                          <Link className="iv-profile" href={profile}>
                            <UserRound size={16} aria-hidden="true" />
                            Voti e iniziative di {speakers[who]}
                          </Link>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}

type View = "punto" | "persona";

/** Dall’indirizzo: `?punto=9` apre un punto, `?voce=doris-lo-moro` una persona. */
function asked(rows: readonly AgendaRow[], voices: readonly Voice[]) {
  const query = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const voice = voices.find((v) => v.who === query.get("voce"));
  const n = query.get("punto");
  const row = rows.find((r) => r.topic && (r.key === n || r.points.includes(Number(n))));
  return { voice: voice?.who ?? null, row: row?.key ?? null };
}

/**
 * Gli interventi di una seduta, letti in due modi: per punto all’ordine del
 * giorno e per persona. Sono le stesse frasi. Non ci sono minuti.
 */
export function SessionInterventions({
  session,
  data,
  voted,
  reading,
}: {
  session: CouncilSessionV0;
  data: Interventions;
  /** Le delibere già archiviate: il loro appello prende il posto dell’esito di stampa. */
  voted: readonly Decision[];
  /** Il testo pubblicato di un punto, quando c’è. */
  reading?: (point: number, act?: Decision) => ReactNode;
}) {
  const [rows] = useState(() => agendaRows(data, session.agenda.value ?? []));
  const [voices] = useState(() => voicesOf(rows));
  const [start] = useState(() => asked(rows, voices));
  const [view, setView] = useState<View>(start.voice ? "persona" : "punto");
  const [point, setPoint] = useState<string | null>(
    start.row ?? rows.find((r) => r.topic?.contributions.length)?.key ?? null,
  );
  const [person, setPerson] = useState<string | null>(start.voice);
  const section = useRef<HTMLElement>(null);
  const publishers = new Map(session.contextResearch.articles.map((a) => [a.url, a.publisher]));

  useEffect(() => {
    const target = start.voice ? "voce-" + start.voice : start.row ? "tema-" + start.row : null;
    if (target) document.getElementById(target)?.scrollIntoView?.();
    else if (window.location.hash === "#ordine-del-giorno") section.current?.scrollIntoView?.();
  }, [start]);

  // L’indirizzo segue ciò che è aperto: si può mandare un punto o una persona.
  const remember = (key: "punto" | "voce", value: string | null) => {
    const url = new URL(window.location.href);
    url.searchParams.delete("punto");
    url.searchParams.delete("voce");
    if (value) url.searchParams.set(key, value);
    url.hash = value ? "ordine-del-giorno" : "";
    window.history.replaceState(window.history.state, "", url);
  };
  const show = (next: View) => {
    setView(next);
    if (next === "punto") remember("punto", point);
    else remember("voce", person);
  };
  const goTo = (key: string) => {
    setView("punto");
    setPoint(key);
    remember("punto", key);
    window.setTimeout(() => {
      const row = document.getElementById("tema-" + key);
      row?.querySelector("button")?.focus({ preventScroll: true });
      row?.scrollIntoView?.({ block: "start" });
    }, 0);
  };
  // L’appello si abbina al numero della proposta scritto nell’avviso, mai alla posizione.
  const decisionFor = (title: string) =>
    voted.find((d) => d.proposal && new RegExp(`n\\. ${d.proposal}\\b`).test(title));

  return (
    <section
      id="ordine-del-giorno"
      ref={section}
      aria-labelledby="interventi-titolo"
      className="iv scroll-mt-36"
    >
      <h2 id="interventi-titolo" className="title-section">
        Interventi
      </h2>
      <p className="iv-limit">
        Sintesi dai resoconti dei giornali, non dal verbale. Una posizione in aula non è un voto.
      </p>
      <div className="civic-views" role="group" aria-label="Leggi gli interventi">
        <button type="button" aria-pressed={view === "punto"} onClick={() => show("punto")}>
          Per punto
        </button>
        <button type="button" aria-pressed={view === "persona"} onClick={() => show("persona")}>
          Per persona
        </button>
      </div>
      {view === "punto" ? (
        <PointView
          rows={rows}
          open={point}
          toggle={(key) => {
            const next = point === key ? null : key;
            setPoint(next);
            remember("punto", next);
          }}
          body={(row) => (
            <Topic
              row={row}
              votes={row.official.flatMap(([, title]) => decisionFor(title) ?? [])}
              publishers={publishers}
              reading={
                reading &&
                row.official.map(([n, title]) => (
                  <Fragment key={n}>{reading(n, decisionFor(title))}</Fragment>
                ))
              }
            />
          )}
        />
      ) : (
        <PersonView
          voices={voices}
          roles={data.roles}
          open={person}
          toggle={(key) => {
            const next = person === key ? null : key;
            setPerson(next);
            remember("voce", next);
          }}
          goTo={goTo}
        />
      )}
      {session.agenda.sourceUrl && (
        <a className="iv-notice" href={session.agenda.sourceUrl} target="_blank" rel="noreferrer">
          Convocazione ufficiale
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
    </section>
  );
}
