import { CouncilReader } from "./CouncilReader";
import { useMemo, useRef, useState } from "react";
import { Link, Redirect } from "wouter";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Search,
} from "lucide-react";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { CivicDateStamp } from "@/components/civic/CivicDateStamp";
import { PageMeta } from "@/components/seo/PageMeta";
import { formatSessionDate } from "@/components/launch/UpcomingSessions";
import { labelForMonth } from "@/components/launch/SessionsCalendar";
import { knownSessionStatus } from "@/data/councilSessionV0";
import {
  archiveKinds,
  archiveOrigins,
  relatedItems,
  sessions,
  useSessionArchive,
  type ArchiveItem,
} from "@/lib/sessionArchive";

const allMonths = [...new Set(sessions.map(({ day }) => day.slice(0, 7)))];
const initial = {
  query: "",
  organ: "",
  month: "",
  topic: "",
  person: "",
  kind: "",
};
const normalize = (value: string) =>
  value.toLocaleLowerCase("it").normalize("NFD").replace(/\p{M}/gu, "");
const options = (values: string[]) =>
  [...new Set(values)].sort((a, b) => a.localeCompare(b, "it"));
const pageSize = 5;
const heading = (title: string | null) =>
  title?.replace(/ — seduta del(?:l[’']| )\d{1,2} [a-z]+ \d{4}$/i, "") ??
  "Seduta";
const control =
  "w-full min-w-0 min-h-12 rounded-lg border border-input bg-background px-3 text-base font-normal focus-visible:outline-2 focus-visible:outline-primary";
const action =
  "inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary hover:underline disabled:no-underline disabled:text-muted-foreground";

function Activity({ items, person }: { items: ArchiveItem[]; person: string }) {
  const attendance = (kind: "present" | "absent") =>
    new Set(
      items
        .filter((entry) => entry.kind === kind && entry.person)
        .map((entry) => JSON.stringify([entry.session, entry.person])),
    ).size;
  const counts = [
    ["Presenze", attendance("present")],
    ["Assenze", attendance("absent")],
    ["Interventi", items.filter((entry) => entry.kind === "speech").length],
    ["Votazioni", items.filter((entry) => entry.kind === "vote").length],
  ] as const;
  if (!items.length) return null;
  return (
    <section
      aria-label="Attività documentata"
      className="mb-6 border-y border-border py-4"
    >
      <div className="grid gap-3 md:grid-cols-2 md:items-center">
        <div>
          <h2
            id="archive-activity"
            tabIndex={-1}
            className="title-block"
          >
            {person || "Attività documentata"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ogni presenza o assenza conta una volta per persona e seduta. Trattino:
            dato mancante.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:flex sm:justify-between">
          {counts.map(([label, count]) =>
            person && label === "Votazioni" ? null : (
              <div className="flex flex-col-reverse" key={label}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="text-2xl font-semibold tabular-nums">
                  {count || "—"}
                </dd>
              </div>
            ),
          )}
        </dl>
      </div>
    </section>
  );
}

function Extract({
  current,
  all,
  open,
}: {
  current: ArchiveItem;
  all: ArchiveItem[];
  open: (item: ArchiveItem) => void;
}) {
  const sequence = useMemo(() => relatedItems(all, current), [all, current]);
  return (
    <>
      <article
        aria-label="Testo validato"
        className="mt-3 border-t border-border py-4 sm:py-6"
      >
        <div className="mb-3 text-sm font-semibold text-primary">
          {archiveKinds[current.kind]} · {archiveOrigins[current.origin]}
        </div>
        <h3 className="text-xl font-semibold tracking-tight">
          {current.topic}
        </h3>
        {current.person && (
          <button className={action} onClick={() => open(current)}>
            {current.person} · scheda attività
          </button>
        )}
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {current.context}
        </p>
        <p className="my-5 max-w-prose whitespace-pre-wrap text-base leading-7">
          {current.text}
        </p>
        <footer className="border-t border-border pt-3 text-sm text-muted-foreground">
          Fonte · {current.source}
          {current.page !== null && <> · pagina {current.page}</>}
          {current.start !== null && (
            <>
              {" "}
              · da {current.start} a {current.end} secondi
            </>
          )}
        </footer>
      </article>
      {sequence.length > 1 && (
        <section className="mt-6">
          <h3 className="text-lg font-semibold">Iter documentato</h3>
          <p className="text-sm text-muted-foreground">
            Collegamenti verificati, anche fuori dai filtri. L’adozione di un
            atto da sola non ne prova l’attuazione.
          </p>
          <ol className="ml-1 mt-3 border-l border-border pl-4">
            {sequence.map((item) => (
              <li key={item.id}>
                <button
                  className={action + " text-left"}
                  aria-current={item.id === current.id ? "step" : undefined}
                  disabled={item.id === current.id}
                  onClick={() => open(item)}
                >
                  {formatSessionDate(item.date)} · {archiveKinds[item.kind]} ·{" "}
                  {item.topic}
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}

function Archive({ items, status }: ReturnType<typeof useSessionArchive>) {
  const [filters, setFilters] = useState(initial);
  const [sessionId, setSessionId] = useState<string>(
    () => window.history.state?.archiveSession ?? "",
  );
  const [itemId, setItemId] = useState("");
  const [page, setPage] = useState(0);
  const [includeNotices, setIncludeNotices] = useState(Boolean(sessionId));
  const reader = useRef<HTMLHeadingElement>(null);
  const topics = useMemo(
    () => options(items.map((entry) => entry.topic)),
    [items],
  );
  const people = useMemo(
    () =>
      options(items.flatMap((entry) => (entry.person ? [entry.person] : []))),
    [items],
  );
  const kinds = useMemo(
    () => [...new Set(items.map((entry) => entry.kind))],
    [items],
  );
  const { query, organ, month, topic, person, kind } = filters;
  const filtered = Object.values(filters).some(Boolean);
  const requireMatch = !!(topic || person || kind);
  const withNotices = !items.length || (includeNotices && !requireMatch);
  const matches = useMemo(() => {
    const terms = normalize(query).trim().split(/\s+/);
    const contains = (text: string) => {
      if (!query.trim()) return true;
      const normalized = normalize(text);
      return terms.every((term) => normalized.includes(term));
    };
    const groups = new Map<string, ArchiveItem[]>();
    for (const entry of items) {
      if (
        (person && entry.person !== person) ||
        (kind && entry.kind !== kind) ||
        (topic && entry.topic !== topic) ||
        !contains(
          [
            entry.topic,
            entry.text,
            entry.context,
            entry.source,
            entry.person,
          ].join(" "),
        )
      )
        continue;
      const group = groups.get(entry.session) ?? [];
      group.push(entry);
      groups.set(entry.session, group);
    }
    return sessions.flatMap(({ record, day }) => {
      if (!day.startsWith(month) || (organ && record.kind !== organ)) return [];
      const entries = groups.get(record.id) ?? [];
      const notice = [
        record.title.value,
        record.provenance?.publicationNumber,
        ...(record.agenda.value ?? []),
      ].join(" ");
      if (!entries.length && (!withNotices || !contains(notice))) return [];
      entries.sort(
        (a, b) =>
          a.source.localeCompare(b.source, "it", { numeric: true }) ||
          (a.page ?? 0) - (b.page ?? 0) ||
          (a.start ?? 0) - (b.start ?? 0),
      );
      return [{ record, day, entries }];
    });
  }, [items, month, organ, person, kind, topic, query, withNotices]);
  const selectedIndex = matches.findIndex(
    ({ record }) => record.id === sessionId,
  );
  const activePage =
    selectedIndex !== -1
      ? Math.floor(selectedIndex / pageSize)
      : page < Math.ceil(matches.length / pageSize)
        ? page
        : 0;
  const visible = matches.slice(
    activePage * pageSize,
    (activePage + 1) * pageSize,
  );
  const selected = matches[selectedIndex] ?? visible[0];
  const entries = selected?.entries ?? [];
  const position = Math.max(
    0,
    entries.findIndex((entry) => entry.id === itemId),
  );
  const current = entries[position];
  const matchingItems = matches.flatMap((s) => s.entries);

  function filter(next: Partial<typeof filters>) {
    setFilters({ ...filters, ...next });
    setSessionId("");
    setItemId("");
    setPage(0);
  }
  function focusReader() {
    window.requestAnimationFrame(() => reader.current?.focus());
  }
  function turnPage(next: number) {
    setSessionId("");
    setItemId("");
    setPage(next);
  }
  function open(entry: ArchiveItem) {
    const activity = current?.id === entry.id;
    filter({ ...initial, person: activity ? (entry.person ?? "") : "" });
    setSessionId(entry.session);
    setItemId(entry.id);
    if (activity)
      window.requestAnimationFrame(() =>
        document.getElementById("archive-activity")?.focus(),
      );
    else focusReader();
  }

  return (
    <>
      <div
        role="search"
        aria-label="Cerca nell’archivio consiliare"
        className={
          "mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 " +
          (items.length ? "lg:grid-cols-6" : "lg:grid-cols-5")
        }
      >
        <label
          className={
            "col-span-2 text-sm font-semibold sm:col-span-3 " +
            (items.length ? "lg:col-span-2" : "")
          }
        >
          {items.length ? "Cerca nei testi" : "Cerca negli avvisi"}
          <span className="civic-search mt-1">
              <Search aria-hidden="true" />
            <input
              type="search"
              autoComplete="off"
              spellCheck={false}
              maxLength={140}
              value={query}
              onChange={(e) => filter({ query: e.target.value })}
              placeholder={
                items.length
                  ? "Parole o riferimento…"
                  : "Argomento o numero d’Albo…"
              }
            />
          </span>
        </label>
        <label className="text-sm font-semibold">
          Periodo
          <select
            className={control + " mt-1"}
            value={month}
            onChange={(e) => filter({ month: e.target.value })}
          >
            <option value="">Tutti i mesi</option>
            {allMonths.map((value) => (
              <option value={value} key={value}>
                {labelForMonth(value)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Organo
          <select
            className={control + " mt-1"}
            value={organ}
            onChange={(e) => filter({ organ: e.target.value })}
          >
            <option value="">Tutti</option>
            <option value="council">Consiglio</option>
            <option value="commission">Commissioni</option>
          </select>
        </label>
        {items.length > 0 && (
          <>
            <label className="text-sm font-semibold">
              Tipo
              <select
                className={control + " mt-1"}
                value={kind}
                onChange={(e) => filter({ kind: e.target.value })}
              >
                <option value="">Tutti</option>
                {kinds.map((value) => (
                  <option key={value} value={value}>
                    {archiveKinds[value]}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Argomento
              <select
                className={control + " mt-1"}
                value={topic}
                onChange={(e) => filter({ topic: e.target.value })}
              >
                <option value="">Tutti</option>
                {topics.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            {people.length > 0 && (
              <label className="col-span-2 text-sm font-semibold">
                Amministratore
                <select
                  className={control + " mt-1"}
                  autoComplete="off"
                  value={person}
                  onChange={(e) => filter({ person: e.target.value })}
                >
                  <option value="">Tutti</option>
                  {people.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
            )}
            {!requireMatch && (
              <label className="col-span-2 flex min-h-11 items-center gap-2 self-end text-sm font-medium">
                <input
                  type="checkbox"
                  checked={includeNotices}
                  onChange={(e) => {
                    setIncludeNotices(e.target.checked);
                    filter({});
                  }}
                  className="size-4 accent-primary"
                />
                Includi gli avvisi senza testi
              </label>
            )}
          </>
        )}
        {filtered && (
          <button
            className={action + " self-end"}
            onClick={() => filter(initial)}
          >
            Azzera filtri
          </button>
        )}
      </div>
      {!items.length && (
        <div className="my-5 flex items-start gap-3 rounded-lg bg-primary/5 p-4 text-sm leading-6">
          <BookOpen
            className="mt-1 shrink-0 text-primary"
            size={18}
            aria-hidden="true"
          />
          {status === "loading" ? (
            "Verifica dell’archivio in corso…"
          ) : (
            <p>
              <strong>Nessun testo validato consultabile al momento.</strong>{" "}
              Gli avvisi indicano le date previste. Da soli non confermano lo
              svolgimento delle sedute.
            </p>
          )}
        </div>
      )}
      <Activity items={matchingItems} person={person} />
      <div className="grid items-start gap-6 md:grid-cols-[minmax(16rem,1fr)_minmax(0,2fr)] lg:gap-10">
        <section aria-label="Cronologia delle sedute">
          <p className="mb-3 font-semibold" role="status">
            {matches.length === 1 ? "1 scheda" : matches.length + " schede"}
            {items.length > 0 &&
              " · " +
                matchingItems.length +
                (matchingItems.length === 1 ? " testo" : " testi")}
          </p>
          {visible.map(({ record, day, entries }) => (
            <button
              key={record.id}
              className="flex w-full items-center gap-3 border-t border-border px-2 py-3 text-left hover:bg-muted/60 aria-pressed:bg-primary/5"
              aria-pressed={record.id === selected.record.id}
              onClick={() => {
                setSessionId(record.id);
                setItemId("");
                focusReader();
              }}
            >
              <CivicDateStamp value={day} compact />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">
                  {heading(record.title.value)}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {entries.length
                    ? entries.length +
                      (entries.length === 1 ? " testo" : " testi")
                    : "Avviso · " + record.provenance?.publicationNumber}
                </span>
              </span>
              <ChevronRight
                className="shrink-0 text-primary"
                size={17}
                aria-hidden="true"
              />
            </button>
          ))}
          {matches.length > pageSize && (
            <nav
              aria-label="Pagine della cronologia"
              className="flex items-center justify-between border-t border-border"
            >
              <button
                aria-label="Schede precedenti"
                disabled={!activePage}
                className={action + " min-w-11"}
                onClick={() => turnPage(activePage - 1)}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <span className="text-sm tabular-nums">
                Pagina {activePage + 1} di{" "}
                {Math.ceil(matches.length / pageSize)}
              </span>
              <button
                aria-label="Schede successive"
                disabled={(activePage + 1) * pageSize >= matches.length}
                className={action + " min-w-11 justify-end"}
                onClick={() => turnPage(activePage + 1)}
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </nav>
          )}
        </section>
        {selected ? (
          <section
            aria-labelledby="archive-reader"
            className="min-w-0 border-t-2 border-primary pt-4"
          >
            <p className="mb-2 text-sm font-medium text-muted-foreground">
              {[
                formatSessionDate(selected.record.scheduledAt.value),
                knownSessionStatus(selected.record),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <h2
              id="archive-reader"
              ref={reader}
              tabIndex={-1}
              className="title-section"
            >
              {heading(selected.record.title.value)}
            </h2>
            <Link
              className={action}
              href={"/convocazioni/" + selected.record.id}
            >
              Scheda e fonti · Albo{" "}
              {selected.record.provenance?.publicationNumber}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            {current ? (
              <>
                {entries.length > 1 && (
                  <nav
                    aria-label="Sfoglia i testi della seduta"
                    className="mt-2 flex items-center justify-between gap-2 border-y border-border"
                  >
                    <button
                      type="button"
                      className={action}
                      disabled={position === 0}
                      onClick={() => setItemId(entries[position - 1].id)}
                    >
                      <ChevronLeft size={16} aria-hidden="true" />
                      Indietro
                    </button>
                    <span aria-live="polite" className="text-sm tabular-nums">
                      Testo {position + 1} di {entries.length}
                    </span>
                    <button
                      type="button"
                      className={action}
                      disabled={position === entries.length - 1}
                      onClick={() => setItemId(entries[position + 1].id)}
                    >
                      Avanti
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </nav>
                )}
                <Extract current={current} all={items} open={open} />
              </>
            ) : (
              <>
                {selected.record.agenda.value?.length ? (
                  <>
                    <h3 className="mb-2 mt-4 text-lg font-semibold">
                      Ordine del giorno dell’avviso
                    </h3>
                    <ol className="list-decimal space-y-3 pl-5 leading-6 marker:text-primary">
                      {selected.record.agenda.value.map((point, index) => (
                        <li key={index}>{point}</li>
                      ))}
                    </ol>
                  </>
                ) : null}
                <p className="mt-3 text-sm text-muted-foreground">
                  {selected.record.agenda.limit}
                </p>
              </>
            )}
          </section>
        ) : (
          <p className="border-t border-border py-5">
            Nessun risultato. Prova a rimuovere un filtro o a cambiare le parole
            cercate.
          </p>
        )}
      </div>
      <p className="mt-6 max-w-prose text-sm leading-6 text-muted-foreground">
        Copie di consultazione, anche parziali e con omissioni.{" "}
        <Link
          href="/contatti#privacy-archivio"
          className="text-primary underline"
        >
          Privacy e richieste di rettifica
        </Link>
      </p>
    </>
  );
}

/**
 * La ricerca dentro i testi pubblicati. Senza testi sarebbe una seconda lista
 * delle stesse sedute: si va all’elenco, che le ha già tutte.
 */
export function ArchivioSedute() {
  const feed = useSessionArchive();
  const day = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("anteprima");
  if (day && /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day))) {
    const date = new Date(day + "T12:00:00Z").toLocaleDateString("it-IT", { dateStyle: "long", timeZone: "UTC" });
    return (
      <CivicDirectory section="Anteprima privata" title={"Consiglio comunale · " + date}
        description="Lettura per punto dell’ordine del giorno. Le revisioni possono riunire più interventi."
        related={{ href: "/convocazioni", label: "Calendario delle sedute" }}>
        <PageMeta title={"Anteprima · " + date} description="Confronto locale della seduta." path="/archivio-sedute" noIndex />
        <CouncilReader key={day} day={day} erm />
      </CivicDirectory>
    );
  }
  if (feed.status !== "loading" && !feed.revision && !feed.items.length)
    return <Redirect to="/convocazioni" replace />;
  return (
    <CivicDirectory
      section="Sedute e decisioni"
      title="Archivio consiliare"
      description="Avvisi e testi verificati delle sedute del Consiglio e delle commissioni."
      related={{ href: "/convocazioni", label: "Calendario delle sedute" }}
    >
      <PageMeta
        title="Archivio consiliare"
        description="Cronologia, verbali e interventi consultabili con fonti e limiti di copertura."
        path="/archivio-sedute"
        noIndex
      />
      <Archive key={feed.revision} {...feed} />
    </CivicDirectory>
  );
}
