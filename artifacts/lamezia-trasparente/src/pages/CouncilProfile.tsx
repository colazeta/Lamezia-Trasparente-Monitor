import { useState, useMemo } from "react";
import { Link } from "wouter";
import type { OfficialProfile } from "@workspace/api-client-react";
import {
  UserRound,
  Vote,
  Mic,
  Landmark,
  ChevronRight,
  MapPin,
  CalendarDays,
  Files,
} from "lucide-react";
import {
  applies,
  ballots,
  groups,
  totals,
  areaSearch,
  type Ballot,
} from "@/lib/councilProfile";
import { listStaticOfficials } from "@/lib/institutionalStaticData";
import { proposalsFor } from "@/lib/officialProposals";
import {
  archiveKinds,
  archiveOrigins,
  useSessionArchive,
} from "@/lib/sessionArchive";
import {
  getCanonicalProposalPresentation,
  hasCanonicalProposalPresentation,
} from "@/data/propostePubbliche";
import "./councilProfile.css";

type Person = Pick<
  OfficialProfile,
  | "name"
  | "slug"
  | "votes"
  | "organi"
  | "activities"
  | "remunerations"
  | "declarations"
  | "appointmentDate"
>;
type Initiative = ReturnType<typeof proposalsFor>[number];
const tabs = ["Sintesi", "Votazioni", "Interventi", "Mandato"];
const months = "Gen Feb Mar Apr Mag Giu Lug Ago Set Ott Nov Dic".split(" ");
const fmt = (date: string) =>
  date
    ? date.slice(0, 10).split("-").reverse().join("/")
    : "Data da verificare";
const path = (p: Initiative) =>
  "/proposte-civiche?proposta=" + encodeURIComponent(p.proposal.id);
const heading = ({ proposal: p }: Initiative) =>
  hasCanonicalProposalPresentation(p.id)
    ? getCanonicalProposalPresentation(p).title
    : p.title;
function InitiativeRow({ entry }: { entry: Initiative }) {
  const p = entry.proposal;
  return (
    <div className="cp-entry">
      <Link href={path(entry)}>
        <span>
          <small>
            {fmt(p.firstSeen)} ·{" "}
            {entry.role === "copromotore"
              ? "Co-promozione"
              : p.channel.replaceAll("_", " ")}
          </small>
          {heading(entry)}
        </span>
        <ChevronRight size={17} aria-hidden />
      </Link>
      {p.territorialArea && (
        <Link className="cp-area" href={areaSearch(p.territorialArea)}>
          <MapPin size={16} aria-hidden />
          Cerca nell’Atlante · {p.territorialArea}
        </Link>
      )}
    </div>
  );
}
function VoteRow({ row }: { row: Ballot }) {
  const child = (
    <>
      <span>
        <small>
          {fmt(row.day)} {row.time}
        </small>
        {row.title}
      </span>
      <b data-choice={row.choice}>{row.choice ?? "Da verificare"}</b>
    </>
  );
  return row.href ? (
    <Link className="cp-vote" href={row.href}>
      {child}
    </Link>
  ) : (
    <div className="cp-vote">{child}</div>
  );
}
function Ballots({ rows }: { rows: Ballot[] }) {
  const [grouped, setGrouped] = useState(false);
  const [filter, setFilter] = useState("");
  const selected = rows.filter((v) => !filter || v.choice === filter);
  const list = (items: Ballot[]) =>
    items.map((row, i) => <VoteRow row={row} key={i} />);
  return (
    <section>
      <h2>Votazioni</h2>
      <div className="cp-controls">
        <button
          type="button"
          aria-pressed={grouped}
          onClick={() => setGrouped(!grouped)}
        >
          Per tema
        </button>
        <select
          aria-label="Esito individuale"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">Tutti gli esiti</option>
          {["Favorevole", "Contrario", "Astenuto", "Assente"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      {!selected.length ? (
        <p>Nessun appello documentato per la selezione.</p>
      ) : grouped ? (
        groups(selected, (b) => b.topic).map(([label, items]) => (
          <details key={label}>
            <summary>
              {label} · {items.length}
            </summary>
            {list(items)}
          </details>
        ))
      ) : (
        list(selected)
      )}
    </section>
  );
}
function Calendar({ rows, year }: { rows: Ballot[]; year: string }) {
  const [month, setMonth] = useState("");
  const dated = rows.filter((v) => v.day && v.choice);
  const years = year
    ? [year]
    : Array.from(new Set(dated.map((v) => v.day.slice(0, 4))));
  if (!years.length)
    return <p>Presenze non calcolabili dai dati disponibili.</p>;
  return (
    <>
      {years.map((y) => (
        <div key={y} className="cp-calendar">
          <strong>
            <CalendarDays size={18} aria-hidden />
            Presenze agli appelli · {y}
          </strong>
          <div>
            {months.map((label, i) => {
              const key = y + "-" + String(i + 1).padStart(2, "0");
              const { known, present } = totals(
                dated.filter((v) => v.day.startsWith(key)),
              );
              return (
                <button
                  type="button"
                  key={key}
                  disabled={!known}
                  aria-label={
                    label +
                    " " +
                    y +
                    (known ? " · " + present + " su " + known : " · senza dati")
                  }
                  aria-pressed={month === key}
                  onClick={() => setMonth(month === key ? "" : key)}
                >
                  {label.slice(0, 1)}
                  <i />
                </button>
              );
            })}
          </div>
          <small>Solo appelli verificati. Grigio indica dati mancanti.</small>
        </div>
      ))}
      {month &&
        dated
          .filter((v) => v.day.startsWith(month))
          .map((row, i) => <VoteRow row={row} key={i} />)}
    </>
  );
}
const clock = (s: number) =>
  [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export function CouncilProfile({
  person,
  year,
  setYear,
  tab,
  setTab,
}: {
  person: Person;
  year: string;
  setYear: (y: string) => void;
  tab: number;
  setTab: (i: number) => void;
}) {
  const { items, status } = useSessionArchive();
  const [query, setQuery] = useState("");
  const [more, setMore] = useState(false);
  const all = useMemo(() => proposalsFor(person), [person.name, person.slug]);
  const allVotes = ballots(person);
  const identities = listStaticOfficials().filter(
    (p) => p.name === person.name,
  );
  const attributed =
    identities.length === 1 && identities[0].slug === person.slug
      ? items.filter((a) => a.person === person.name)
      : [];
  const byName = attributed.filter((a) => a.kind === "speech");
  const attendance = attributed.filter(
    (a) =>
      a.origin === "official" &&
      (a.kind === "present" || a.kind === "absent") &&
      applies(a.date, year),
  );
  const years = Array.from(
    new Set(
      [
        year,
        person.appointmentDate,
        ...(identities.length === 1 ? ["2025"] : []),
        ...all.map((x) => x.proposal.firstSeen),
        ...allVotes.map((v) => v.day),
        ...attributed.map((a) => a.date),
        ...person.organi.flatMap((o) => [o.startDate, o.endDate]),
        ...person.activities.map((a) => a.date),
        ...person.remunerations.map((r) => String(r.year)),
        ...person.declarations.map((d) => d.date),
      ]
        .map((d) => d?.slice(0, 4) ?? "")
        .filter((y) => /^\d{4}$/.test(y)),
    ),
  )
    .sort()
    .reverse();
  const rows = allVotes.filter((v) => applies(v.day, year));
  const initiatives = all.filter((p) => applies(p.proposal.firstSeen, year));
  const topics = groups(initiatives, (p) => p.proposal.theme);
  const speeches = byName.filter((a) => applies(a.date, year));
  const counts = totals(rows);
  const match = (s: string) =>
    s.toLowerCase().includes(query.trim().toLowerCase());
  const filteredInitiatives = initiatives.filter((p) =>
    match(
      [
        heading(p),
        p.proposal.theme,
        p.proposal.territorialArea,
        p.proposal.summary,
      ].join(" "),
    ),
  );
  const timeline = [
    ...(person.appointmentDate && applies(person.appointmentDate, year)
      ? [
          {
            date: person.appointmentDate,
            title: "Inizio incarico",
            href: undefined,
          },
        ]
      : []),
    ...initiatives.map((p) => ({
      date: p.proposal.firstSeen,
      title: heading(p),
      href: path(p),
    })),
    ...rows
      .filter((v) => v.day)
      .map((v) => ({
        date: v.day,
        title: v.title + " · " + (v.choice ?? "Da verificare"),
        href: v.href,
      })),
    ...person.organi.flatMap((o) =>
      [o.startDate, o.endDate].flatMap((date, i) =>
        date && applies(date, year)
          ? [
              {
                date,
                title:
                  (i ? "Fine incarico" : "Data di riferimento") +
                  " · " +
                  o.name,
                href: "/organi/" + o.slug,
              },
            ]
          : [],
      ),
    ),
    ...person.activities.flatMap((a) =>
      a.date && applies(a.date, year)
        ? [{ date: a.date, title: a.title, href: undefined }]
        : [],
    ),
    ...speeches.map((a) => ({
      date: a.date,
      title: archiveKinds[a.kind] + " · " + a.topic,
      href: "/convocazioni/" + a.session,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const navigate = (index: number) => {
    setTab(index);
    setQuery("");
    setMore(false);
  };
  return (
    <div className="cp">
      <nav aria-label="Profilo del consigliere">
        {[UserRound, Vote, Mic, Landmark].map((Icon, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={tab === i}
            onClick={() => navigate(i)}
          >
            <Icon aria-hidden size={21} />
            {tabs[i]}
          </button>
        ))}
      </nav>
      <div className="cp-controls">
        <label>
          Periodo{" "}
          <select
            aria-label="Periodo del profilo"
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setQuery("");
              setMore(false);
            }}
          >
            <option value="">Tutti gli anni</option>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        <details>
          <summary>Copertura</summary>
          <p>
            {counts.known} appelli verificati su {rows.length} atti censiti.{" "}
            {initiatives.length} iniziative con promotori espliciti.{" "}
            {status === "ready"
              ? speeches.length + " interventi in archivio."
              : "Interventi non conteggiati durante il caricamento o se l’archivio non risponde."}
          </p>
          <p>
            Le proposte seguono la prima rilevazione. Le assenze riguardano il
            singolo voto. Le fonti possono essere incomplete.
          </p>
        </details>
      </div>
      {tab === 0 && (
        <>
          <div className="cp-stats">
            <span>
              <b>
                {counts.known ? counts.present + " / " + counts.known : "—"}
              </b>
              Presenze agli appelli
            </span>
            <button type="button" onClick={() => navigate(1)}>
              <b>{counts.known ? counts.present : "—"}</b>Voti espressi
            </button>
            <button type="button" onClick={() => navigate(2)}>
              <b>{initiatives.length || "—"}</b>Iniziative
            </button>
          </div>
          <div className="cp-grid">
            <section>
              <h2>Di cosa si occupa</h2>
              <p>
                {initiatives.length
                  ? "Iniziative censite nel registro · " +
                    initiatives.length +
                    " · Voti esclusi"
                  : "Il registro non consente ancora di ricostruire i temi."}
              </p>
              {topics.slice(0, more ? undefined : 4).map(([t, list]) => (
                <details key={t}>
                  <summary className="cp-topic">
                    <span>
                      {t}
                      <i
                        style={{
                          width: (100 * list.length) / initiatives.length + "%",
                        }}
                      />
                    </span>
                    <b>{list.length}</b>
                    <ChevronRight size={16} aria-hidden />
                  </summary>
                  {list.map((entry) => (
                    <InitiativeRow key={entry.proposal.id} entry={entry} />
                  ))}
                </details>
              ))}
              {topics.length > 4 && (
                <button type="button" onClick={() => setMore(!more)}>
                  {more ? "Riduci" : "Tutti i temi"}
                </button>
              )}
            </section>
            <section>
              <Calendar key={year} rows={rows} year={year} />
              {attendance.length > 0 && (
                <details>
                  <summary>
                    Presenze in seduta · {attendance.length} riscontri
                  </summary>
                  {attendance.map((a) => (
                    <Link
                      className="cp-area"
                      key={a.id}
                      href={"/convocazioni/" + a.session}
                    >
                      {fmt(a.date)} · {archiveKinds[a.kind]} · {a.source}
                    </Link>
                  ))}
                </details>
              )}
              {initiatives[0] && (
                <>
                  <h2>Ultima iniziativa</h2>
                  <InitiativeRow entry={initiatives[0]} />
                </>
              )}
            </section>
          </div>
        </>
      )}
      {tab === 1 && <Ballots key={year} rows={rows} />}
      {tab === 2 && (
        <>
          <input
            type="search"
            aria-label="Cerca iniziative e interventi"
            placeholder="Cerca temi, luoghi o parole"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="cp-grid">
            <section>
              <h2>Iniziative</h2>
              {!filteredInitiatives.length && (
                <p>Nessuna iniziativa per la selezione.</p>
              )}
              {filteredInitiatives.map((entry) => (
                <InitiativeRow key={entry.proposal.id} entry={entry} />
              ))}
              <Link className="cp-area" href="/proposte-civiche">
                Registro delle proposte <ChevronRight size={16} />
              </Link>
            </section>
            <section>
              <h2>Interventi in aula</h2>
              {status !== "ready" ? (
                <p>
                  {status === "loading"
                    ? "Caricamento archivio…"
                    : "Archivio degli interventi non disponibile."}
                </p>
              ) : (
                !speeches.length && (
                  <p>Nessun intervento attribuito nel periodo.</p>
                )
              )}
              {speeches
                .filter((a) => match(a.topic + " " + a.text))
                .map((a) => (
                  <details key={a.id}>
                    <summary>
                      {fmt(a.date)} · {a.topic}
                    </summary>
                    <small>
                      {archiveKinds[a.kind]} · {archiveOrigins[a.origin]} ·{" "}
                      {a.source} {a.start !== null && clock(a.start)}{" "}
                      {a.end !== null && "– " + clock(a.end)}
                    </small>
                    <p>{a.context}</p>
                    <p className="whitespace-pre-wrap">{a.text}</p>
                    <Link
                      className="cp-area"
                      href={"/convocazioni/" + a.session}
                    >
                      Apri la seduta
                    </Link>
                  </details>
                ))}
              <Link className="cp-area" href="/archivio-sedute">
                Archivio degli interventi <ChevronRight size={16} />
              </Link>
            </section>
          </div>
        </>
      )}
      {tab === 3 && (
        <>
          <h2>Storico del mandato</h2>
          {timeline.slice(0, more ? undefined : 6).map((e, i) => (
            <div className="cp-event" key={i}>
              <time>{fmt(e.date)}</time>
              {e.href ? (
                <Link href={e.href}>{e.title}</Link>
              ) : (
                <span>{e.title}</span>
              )}
            </div>
          ))}
          {timeline.length > 6 && (
            <button type="button" onClick={() => setMore(!more)}>
              {more ? "Riduci" : "Mostra tutto"}
            </button>
          )}
          <a
            className="cp-area"
            href="https://comune.lamezia-terme.cz.it/it/page/amministrazione-trasparente"
          >
            <Files size={18} />
            Compensi e dichiarazioni · Portale comunale
          </a>
        </>
      )}
    </div>
  );
}
