import { ArrowRight, ExternalLink, Search, X } from "lucide-react";
import { useMemo } from "react";
import { Redirect, useLocation, useSearch } from "wouter";

import { PublicationRow } from "@/components/acts/PublicationRow";
import { FeedSubscribeButton } from "@/components/FeedSubscribeButton";
import { PageMeta } from "@/components/seo/PageMeta";
import { ALBO_PUBLIC_RUN_ITEMS } from "@/data/alboPublicRun";
import { REVIEWED_DECISIONS } from "@/data/delibereRecenti";
import {
  ALBO_FAMILIES,
  ALBO_RECORDS,
  ALBO_THEMES,
  alboRegister,
  familyOf,
  findPublication,
  publicationHref,
  publicationId,
  registerCoverage,
  searchPublications,
  type AlboRecord,
} from "@/lib/alboRegister";
import { romeDay } from "@/lib/scadenze";
import { isServiceFragment } from "@/lib/serviceFragments";
import "@/components/layout/civicDirectory.css";
import "@/components/acts/acts.css";

const STEP = 40;
const count = new Intl.NumberFormat("it-IT");
const dayName = new Intl.DateTimeFormat("it-IT", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** Gli oggetti già autorizzati nell’edizione pubblica: servono alla ricerca. */
const TITLES = new Map([
  ...ALBO_PUBLIC_RUN_ITEMS.filter(
    (item) => item.public_visibility === "publishable",
  ).map((item) => [item.id, item.presentation.display_title] as const),
  ...REVIEWED_DECISIONS,
]);
const FAMILY_COUNT = ALBO_RECORDS.reduce(
  (all, record) => all.set(familyOf(record), (all.get(familyOf(record)) ?? 0) + 1),
  new Map<string, number>(),
);

function byDay(records: readonly AlboRecord[]) {
  const days = new Map<string, AlboRecord[]>();
  for (const record of records)
    days.set(record.start, [...(days.get(record.start) ?? []), record]);
  return [...days].sort(([a], [b]) => b.localeCompare(a));
}

function dayLabel(day: string) {
  const label = dayName.format(new Date(`${day}T00:00:00Z`));
  const year = day.slice(0, 4);
  return romeDay().startsWith(year) ? label : `${label} ${year}`;
}

/**
 * `/albo`: ogni pubblicazione del Comune, per giorno.
 *
 * Ricerca e filtri stanno nell’indirizzo, così il tasto Indietro riporta alla
 * stessa lista dopo aver aperto un atto.
 */
export function Albo() {
  const params = new URLSearchParams(useSearch());
  const [, navigate] = useLocation();
  const q = params.get("q") ?? "";
  const family = params.get("tipo") ?? "";
  const theme = params.get("tema") ?? "";
  const steps = Math.max(1, Math.min(100, Number(params.get("mostra")) || 1));

  const found = useMemo(
    () => searchPublications({ q, family, theme }, TITLES),
    [q, family, theme],
  );
  const days = useMemo(
    () => byDay(found.slice(0, steps * STEP)),
    [found, steps],
  );

  // I vecchi indirizzi aprivano una finestra: ora ogni atto ha la sua pagina.
  const linked = findPublication(params.get("atto"));
  if (linked) return <Redirect to={publicationHref(linked)} replace />;
  // Gli avvisi di servizio stavano qui.
  if (isServiceFragment(window.location.hash.slice(1)))
    return <Redirect to={`/avvisi${window.location.hash}`} replace />;

  function update(patch: Record<string, string>, replace = false) {
    const next = new URLSearchParams();
    const values = { q, tipo: family, tema: theme, mostra: "", ...patch };
    for (const [key, value] of Object.entries(values))
      if (value) next.set(key, value);
    navigate(`/albo/${next.size ? `?${next}` : ""}`, { replace });
  }

  const year = ALBO_RECORDS[0].number.slice(0, 4);
  const coverage = registerCoverage(year);
  const filtered = Boolean(q || family || theme);

  return (
    <div className="civic-wrap civic-directory acts-page">
      <PageMeta
        title="Albo Pretorio di Lamezia Terme"
        description="Tutti gli atti che il Comune di Lamezia Terme pubblica all’Albo, divisi per tipo e argomento."
        path="/albo"
      />
      <header>
        <h1 className="civic-title">Albo Pretorio</h1>
        <p className="civic-intro-text">
          Che cosa pubblica il Comune, giorno per giorno. Fa fede l’Albo
          ufficiale.
        </p>
        <a className="acts-official" href={alboRegister.officialUrl}>
          Albo ufficiale <ExternalLink aria-hidden="true" />
        </a>
      </header>

      <form
        role="search"
        aria-label="Cerca nell’Albo"
        className="acts-search"
        onSubmit={(event) => event.preventDefault()}
      >
        <label>
          <Search aria-hidden="true" />
          <input
            type="search"
            value={q}
            aria-label="Cerca atti Albo"
            placeholder="Asilo, Natale, un numero, un CIG…"
            onChange={(event) => update({ q: event.target.value }, true)}
          />
        </label>
      </form>

      <div role="group" aria-label="Tipo di atto" className="acts-kinds">
        <button
          type="button"
          aria-pressed={!family}
          onClick={() => update({ tipo: "" })}
        >
          Tutti
        </button>
        {ALBO_FAMILIES.filter(({ id }) => FAMILY_COUNT.has(id)).map(
          ({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={family === id}
              onClick={() => update({ tipo: family === id ? "" : id })}
            >
              {label}
            </button>
          ),
        )}
      </div>

      <div className="acts-count">
        <p role="status">
          {found.length === 1 ? "1 atto" : `${count.format(found.length)} atti`}
        </p>
        {filtered ? (
          <button type="button" onClick={() => navigate("/albo/")}>
            <X aria-hidden="true" /> Azzera
          </button>
        ) : null}
        <select
          aria-label="Tema"
          value={theme}
          onChange={(event) => update({ tema: event.target.value })}
        >
          <option value="">Tutti i temi</option>
          {ALBO_THEMES.map(({ id, nome }) => (
            <option key={id} value={id}>
              {nome}
            </option>
          ))}
        </select>
      </div>

      {days.map(([day, records]) => (
        <section key={day} aria-labelledby={`giorno-${day}`}>
          <h2 id={`giorno-${day}`} className="acts-day">
            <time dateTime={day}>{dayLabel(day)}</time>
          </h2>
          <ul>
            {records.map((record) => (
              <PublicationRow
                key={record.number}
                record={record}
                title={REVIEWED_DECISIONS.get(publicationId(record.number))}
              />
            ))}
          </ul>
        </section>
      ))}

      {found.length === 0 ? (
        <p className="acts-empty">
          Nessun atto con queste parole. Prova con un argomento, come «scuole».
        </p>
      ) : null}
      {found.length > steps * STEP ? (
        <button
          type="button"
          className="acts-more"
          onClick={() => update({ mostra: String(steps + 1) }, true)}
        >
          Mostra altri atti
        </button>
      ) : null}

      <details className="acts-method">
        <summary>Che cosa c’è e che cosa manca</summary>
        <p>
          Il Comune tiene gli atti in rete pochi giorni. Qui restano, anche dopo.
        </p>
        <p>
          Nel {year} ne ha numerati {count.format(coverage.last)}: ne abbiamo
          raccolti {count.format(coverage.collected)}.
        </p>
        {coverage.gaps.length > 0 ? (
          <p>
            Mancano soprattutto i numeri{" "}
            {coverage.gaps.map(([from, to]) => `${from}–${to}`).join(", ")}: non
            li abbiamo letti in tempo.
          </p>
        ) : null}
        <p>
          Tipo e ufficio vengono dal Comune. L’argomento lo scegliamo noi dalle
          parole dell’oggetto e può sbagliare.
        </p>
        <p>
          Di notifiche, matrimoni e cambi di nome resta solo il tipo: riguardano
          persone.
        </p>
        <p>
          Ultima lettura:{" "}
          <time dateTime={alboRegister.observedAt}>
            {new Intl.DateTimeFormat("it-IT", {
              dateStyle: "long",
              timeZone: "Europe/Rome",
            }).format(new Date(alboRegister.observedAt))}
          </time>
          .
        </p>
        <div>
          <a href="/data/albo-registro.jsonld" download>
            Scarica i dati <ArrowRight aria-hidden="true" />
          </a>
          <FeedSubscribeButton
            feedPath="/feeds/albo.xml"
            title="Albo Pretorio Civico — a Lumera"
            variant="ghost"
            label="RSS"
            className="min-h-11 text-primary"
          />
        </div>
      </details>
    </div>
  );
}
