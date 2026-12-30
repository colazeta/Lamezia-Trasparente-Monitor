import { useEffect, useRef, useState, type ReactNode } from "react";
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
import type { SessionDocument, SessionTurn } from "@/lib/sessionText";
import { VoteResult } from "./SessionVotes";
import { SpokenWords, spokenOn } from "./SpokenWords";
import "./sessionVotes.css";
import "./sessionInterventions.css";

const list = new Intl.ListFormat("it-IT");
const names = (who: readonly Speaker[]) => list.format(who.map((w) => speakers[w]));
/** Nella riga chiusa bastano i primi: gli altri si leggono aprendola. */
const firstNames = (who: readonly Speaker[]) =>
  who.length > 4
    ? who.slice(0, 3).map((w) => speakers[w]).join(", ") + ` e altri ${who.length - 3}`
    : names(who);
const longDay = (day: string, weekday = true) =>
  new Date(day + "T12:00:00Z").toLocaleDateString("it-IT", {
    ...(weekday && { weekday: "long" }),
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

const follows = (points: readonly number[]) =>
  points.every((p, i) => i === 0 || p === points[i - 1] + 1);
const where = (points: readonly number[]) =>
  !points.length
    ? "Fuori ordine del giorno"
    : points.length === 1
      ? `Punto ${points[0]}`
      : `Punti ${follows(points) ? `${points[0]}–${points.at(-1)}` : list.format(points.map(String))}`;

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

/** Sintesi o tutto ciò che si sa: il testo della seduta se è pubblicato, altrimenti i resoconti. */
function Depth({ full, set, words }: { full: boolean; set: (full: boolean) => void; words: boolean }) {
  return (
    <div className="civic-switch" role="group" aria-label="Quanto leggere">
      <button type="button" aria-pressed={!full} onClick={() => set(false)}>
        Sintesi
      </button>
      <button type="button" aria-pressed={full} onClick={() => set(true)}>
        {words ? "Parola per parola" : "Nel dettaglio"}
      </button>
    </div>
  );
}

/** Uno scambio in ordine: chi propone, chi risponde, chi replica. */
function Talk({ contributions, full }: { contributions: readonly Contribution[]; full: boolean }) {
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
              {full && c.more && <p>{c.more}</p>}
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

interface Reading {
  text: SessionDocument | null;
  /** I passaggi della seduta su un tema, se il testo è pubblicato. */
  turns: (row: AgendaRow) => readonly SessionTurn[];
  full: boolean;
  setFull: (full: boolean) => void;
}

function Topic({
  row,
  votes,
  articles,
  reading: { text, turns, full, setFull },
}: {
  row: AgendaRow;
  votes: readonly Decision[];
  articles: CouncilSessionV0["contextResearch"]["articles"];
  reading: Reading;
}) {
  if (!row.topic) return <div className="iv-body">{votes.map((d) => <VoteResult key={d.number} d={d} />)}</div>;
  const topic = row.topic;
  const spoken = turns(row);
  const told = topic.contributions.some((c) => c.text);
  const deeper = spoken.length > 0 || topic.contributions.some((c) => c.more) || (told && !!topic.more);
  const sources = topic.sources.map((url) => articles.find((a) => a.url === url) ?? { url, publisher: "Fonte", publishedAt: null });
  return (
    <div className="iv-body">
      {deeper && <Depth full={full} set={setFull} words={spoken.length > 0} />}
      {full && text && spoken.length > 0 ? (
        <SpokenWords key={row.key} text={text} turns={spoken} />
      ) : (
        <Talk contributions={topic.contributions} full={full} />
      )}
      {topic.note && <p className="iv-note">{topic.note}</p>}
      {topic.more && (full || !told) && <p className="iv-note">{topic.more}</p>}
      {votes.length > 0
        ? votes.map((d) => (
            <div className="iv-vote" key={d.number}>
              <VoteResult d={d} />
            </div>
          ))
        : topic.outcomes?.map((o) => <PressOutcome key={o.label} outcome={o} />)}
      <p className="iv-sources">
        <span>Fonti</span>
        {sources.map(({ url, publisher, publishedAt }) => (
          <SourceLink key={url} href={url} target="_blank" rel="noreferrer">
            {publisher}
            {/* Due articoli della stessa testata si distinguono dal giorno. */}
            {publishedAt && sources.filter((s) => s.publisher === publisher).length > 1 &&
              `, ${longDay(publishedAt, false)}`}
            <ArrowUpRight size={14} aria-hidden="true" />
          </SourceLink>
        ))}
      </p>
      {topic.acts && (
        <p className="iv-sources">
          <span>Note di pubblicazione</span>
          {Object.values(topic.acts).map(([number, url]) => (
            <a
              key={number}
              href={url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Delibera ${number}, nota di pubblicazione`}
            >
              Delibera {number}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ))}
        </p>
      )}
      {row.official.length > 0 && (
        <details className="iv-official">
          <summary>Testo della convocazione</summary>
          <ul>
            {row.official.map(([point, title]) => (
              <li key={point}>
                {row.official.length > 1 && <b>{point}.</b>} {title}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function PointView({
  rows,
  open,
  toggle,
  body,
  hasVotes,
}: {
  rows: readonly AgendaRow[];
  open: string | null;
  toggle: (key: string) => void;
  hasVotes: (row: AgendaRow) => boolean;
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
                return (
                  <li key={row.key} id={"tema-" + row.key} data-open={open === row.key}>
                    {row.topic || hasVotes(row) ? (
                      <button
                        type="button"
                        aria-expanded={open === row.key}
                        onClick={() => toggle(row.key)}
                      >
                        <span>
                          <small className="iv-point">{where(row.points)}</small>
                          <strong>{row.title}</strong>
                          {/* Aperto, chi ha parlato e com’è finita si leggono sotto. */}
                          {open !== row.key && said.length > 0 && <small>{firstNames(said)}</small>}
                        </span>
                        {open !== row.key && result && <small className="iv-result">{result}</small>}
                        <ChevronDown size={18} aria-hidden="true" />
                      </button>
                    ) : (
                      <p className="iv-plain">
                        <small className="iv-point">{where(row.points)}</small>
                        {row.title}
                      </p>
                    )}
                    {open === row.key && body(row)}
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
  reading: { text, turns, full, setFull },
}: {
  voices: readonly Voice[];
  roles: Interventions["roles"];
  open: string | null;
  toggle: (key: string) => void;
  goTo: (key: string) => void;
  reading: Reading;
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
                const saidOn = (row: AgendaRow) => turns(row).filter((t) => t.who === who);
                const words = open === who && topics.some((row) => saidOn(row).length > 0);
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
                        {(words || entries.some((e) => e.contribution.more)) && (
                          <Depth full={full} set={setFull} words={words} />
                        )}
                        <ol className="iv-topics">
                          {topics.map((row) => (
                            <li key={row.key}>
                              <h4>
                                <button type="button" onClick={() => goTo(row.key)}>
                                  <small className="iv-point">
                                    {[where(row.points), resultOf(row.topic)].filter(Boolean).join(" · ")}
                                  </small>
                                  {row.title}
                                  <ArrowRight size={16} aria-hidden="true" />
                                </button>
                              </h4>
                              {full && text && saidOn(row).length > 0 ? (
                                <SpokenWords text={text} turns={saidOn(row)} who={who} />
                              ) : (
                                entries
                                  .filter((e) => e.row === row && e.contribution.text)
                                  .map(({ contribution: c }) => (
                                    <div key={c.as + c.text}>
                                      <b>
                                        {c.as}
                                        {c.who.length > 1 &&
                                          `, con ${names(c.who.filter((w) => w !== who))}`}
                                        {/* Accanto alle parole vere, una parafrasi si dichiara. */}
                                        {full && words && ", dai resoconti dei giornali"}
                                      </b>
                                      <p>{c.text}</p>
                                      {full && c.more && <p>{c.more}</p>}
                                    </div>
                                  ))
                              )}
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

const matchesProposal = (title: string, d: Decision) =>
  d.proposal && new RegExp(`n\\. ${d.proposal}\\b`).test(title);

/** Dall’indirizzo: `?punto=9` apre un punto, `?voce=doris-lo-moro` una persona. */
function asked(rows: readonly AgendaRow[], voices: readonly Voice[], voted: readonly Decision[]) {
  const query = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const voice = voices.find((v) => v.who === query.get("voce"));
  const n = query.get("punto");
  const decision = voted.find((d) => String(d.number) === query.get("delibera"));
  const row = rows.find((r) => (r.topic && (r.key === n || (n && r.points.includes(Number(n)))) ||
    (decision?.proposal && r.official.some(([, title]) => matchesProposal(title, decision)))));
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
  text = null,
}: {
  session: CouncilSessionV0;
  data: Interventions;
  /** Le delibere già archiviate: il loro appello prende il posto dell’esito di stampa. */
  voted: readonly Decision[];
  /** Il testo della seduta, quando è pubblicato: si legge dentro il punto. */
  text?: SessionDocument | null;
}) {
  const [rows] = useState(() => agendaRows(data, session.agenda.value ?? []));
  const [voices] = useState(() => voicesOf(rows));
  const [start] = useState(() => asked(rows, voices, voted));
  const [point, setPoint] = useState<string | null>(start.row);
  const [person, setPerson] = useState<string | null>(start.voice);
  // Chi sceglie il dettaglio lo ritrova anche nel punto dopo.
  const [full, setFull] = useState(false);
  const section = useRef<HTMLElement>(null);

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
    url.searchParams.delete("delibera");
    if (value) url.searchParams.set(key, value);
    url.hash = value ? (key === "voce" ? "interventi" : "ordine-del-giorno") : "";
    window.history.replaceState(window.history.state, "", url);
  };
  const goTo = (key: string) => {
    setPerson(null);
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
    voted.find((d) => matchesProposal(title, d));

  const reading: Reading = {
    text,
    full,
    setFull,
    turns: ({ points, topic, official }) =>
      text
        ? spokenOn(text, session.scheduledAt.value?.slice(0, 10), {
            points,
            acts: official.flatMap(([, title]) => decisionFor(title)?.number ?? []),
            day: topic?.day,
            match: topic?.match,
          })
        : [],
  };

  return (
    <>
    <section
      id="ordine-del-giorno"
      ref={section}
      aria-labelledby="iv-agenda-title"
      className="iv scroll-mt-36"
    >
      <h2 id="iv-agenda-title" className="title-section">
        Ordine del giorno
      </h2>
      <p className="iv-limit">
        Sintesi dai resoconti dei giornali, non dal verbale. Una posizione in aula non è un voto.
      </p>
        <PointView
          rows={rows}
          open={point}
          toggle={(key) => {
            const next = point === key ? null : key;
            setPerson(null);
            setPoint(next);
            remember("punto", next);
          }}
          hasVotes={(row) => row.official.some(([, title]) => !!decisionFor(title))}
          body={(row) => (
            <Topic
              row={row}
              votes={row.official.flatMap(([, title]) => decisionFor(title) ?? [])}
              articles={session.contextResearch.articles}
              reading={reading}
            />
          )}
        />
      {session.agenda.sourceUrl && (
        <a className="iv-notice" href={session.agenda.sourceUrl} target="_blank" rel="noreferrer">
          Convocazione ufficiale
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
    </section>
    <section id="interventi" className="iv scroll-mt-36" aria-labelledby="interventi-titolo">
      <h2 id="interventi-titolo" className="title-section">Interventi</h2>
        <PersonView
          voices={voices}
          roles={data.roles}
          open={person}
          toggle={(key) => {
            const next = person === key ? null : key;
            setPoint(null);
            setPerson(next);
            remember("voce", next);
          }}
          goTo={goTo}
          reading={reading}
        />
    </section>
    </>
  );
}
