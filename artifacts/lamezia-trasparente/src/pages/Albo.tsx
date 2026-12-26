import { ArrowRight, ExternalLink, Search, X } from "lucide-react";
import { useMemo } from "react";
import { Redirect, useLocation, useSearch } from "wouter";

import { PublicationRow } from "@/components/acts/PublicationRow";
import { FeedSubscribeButton } from "@/components/FeedSubscribeButton";
import { SectionCover } from "@/components/layout/SectionCover";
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
import "./alboRegistro.css";

const STEP = 40;
const count = new Intl.NumberFormat("it-IT");
const actCount = (n: number) =>
  n === 1 ? "1 atto" : `${count.format(n)} atti`;
const shortDay = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Rome",
});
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
const families = new Set(ALBO_RECORDS.map(familyOf));
const dates = [...new Set(ALBO_RECORDS.map((record) => record.start))]
  .sort()
  .reverse()
  .map((day) => ({ day, label: shortDay.format(new Date(day)) }));

/** Conta tutto il giorno anche quando il pulsante «Mostra altri» lo divide. */
function byDay(records: readonly AlboRecord[], limit: number) {
  const days = new Map<string, { rows: AlboRecord[]; total: number }>();
  for (const [index, record] of records.entries()) {
    let group = days.get(record.start);
    if (!group && index >= limit) continue;
    if (!group) {
      group = { rows: [], total: 0 };
      days.set(record.start, group);
    }
    group.total += 1;
    if (index < limit) group.rows.push(record);
  }
  return [...days];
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
  const search = useSearch();
  const params = new URLSearchParams(search);
  const [, navigate] = useLocation();
  const q = params.get("q") ?? "";
  const family = params.get("tipo") ?? "";
  const theme = params.get("tema") ?? "";
  const date = dates.find(({ day }) => day === params.get("giorno"))?.day ?? "";
  const steps = Math.max(
    1,
    Math.min(
      Math.ceil(ALBO_RECORDS.length / STEP),
      Math.floor(Number(params.get("mostra")) || 1),
    ),
  );

  const matches = useMemo(() => {
    const records = searchPublications({ q, theme }, TITLES);
    if (date) return records.filter((r) => r.start === date);
    // L’ordine dei numeri non coincide sempre con il giorno di pubblicazione.
    // Ordinare prima di paginare mantiene ogni giorno in un solo gruppo.
    return [...records].sort((a, b) => b.start.localeCompare(a.start));
  }, [q, theme, date]);
  const familyCounts = useMemo(() => {
    const totals = new Map<string, number>();
    for (const record of matches) {
      const key = familyOf(record);
      totals.set(key, (totals.get(key) ?? 0) + 1);
    }
    return totals;
  }, [matches]);
  const found = useMemo(
    () => (family ? matches.filter((r) => familyOf(r) === family) : matches),
    [matches, family],
  );
  const days = useMemo(() => byDay(found, steps * STEP), [found, steps]);

  // I vecchi indirizzi aprivano una finestra: ora ogni atto ha la sua pagina.
  const linked = findPublication(params.get("atto"));
  if (linked) return <Redirect to={publicationHref(linked)} replace />;
  // Gli avvisi di servizio stavano qui.
  if (isServiceFragment(window.location.hash.slice(1)))
    return <Redirect to={`/avvisi${window.location.hash}`} replace />;

  function update(patch: Record<string, string>, replace = false) {
    const next = new URLSearchParams();
    const values = {
      q,
      tipo: family,
      tema: theme,
      giorno: date,
      mostra: "",
      ...patch,
    };
    for (const [key, value] of Object.entries(values))
      if (value) next.set(key, value);
    navigate(`/albo/${next.size ? `?${next}` : ""}`, { replace });
  }

  const year = ALBO_RECORDS[0].number.slice(0, 4);
  const coverage = registerCoverage(year);
  const filtered = Boolean(q || family || theme || date);
  const observed = (
    <span>
      Ultima lettura{" "}
      <time dateTime={alboRegister.observedAt}>
        {shortDay.format(new Date(alboRegister.observedAt))}
      </time>
    </span>
  );

  return (
    <div className="civic-wrap civic-directory acts-page albo-register">
      <PageMeta
        title="Albo Pretorio di Lamezia Terme"
        description="Le pubblicazioni raccolte dall’Albo del Comune di Lamezia Terme. Cerca per giorno, tipo, tema o CIG."
        path="/albo"
      />
      <SectionCover section="albo" title="Albo Pretorio">
        <p>
          Archivio parziale. Fa fede l’
          <a className="acts-official" href={alboRegister.officialUrl}>
            Albo ufficiale <ExternalLink aria-hidden="true" />
          </a>
          .
        </p>
      </SectionCover>

      <form
        role="search"
        aria-label="Cerca nell’Albo"
        className="acts-search albo-search"
        onSubmit={(event) => event.preventDefault()}
      >
        <label>
          <Search aria-hidden="true" />
          <input
            type="search"
            value={q}
            aria-label="Cerca atti Albo"
            placeholder="Parola, numero o CIG"
            onChange={(event) => update({ q: event.target.value }, true)}
          />
        </label>
        <select
          aria-label="Giorno di pubblicazione"
          value={date}
          onChange={(event) => update({ giorno: event.target.value })}
        >
          <option value="">Tutti i giorni</option>
          {dates.map(({ day, label }) => (
            <option key={day} value={day}>
              {label}
            </option>
          ))}
        </select>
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
      </form>

      <div
        role="group"
        aria-label="Tipo di atto"
        className="acts-kinds albo-kinds"
      >
        <button
          type="button"
          aria-describedby="albo-total"
          aria-pressed={!family}
          onClick={() => update({ tipo: "" })}
        >
          Tutti
          <span id="albo-total" aria-hidden="true">
            {count.format(matches.length)}
          </span>
        </button>
        {ALBO_FAMILIES.filter(({ id }) => families.has(id)).map(
          ({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-describedby={`albo-total-${id}`}
              aria-pressed={family === id}
              onClick={() => update({ tipo: family === id ? "" : id })}
            >
              {label}
              <span id={`albo-total-${id}`} aria-hidden="true">
                {count.format(familyCounts.get(id) ?? 0)}
              </span>
            </button>
          ),
        )}
      </div>

      <div className="acts-count">
        <p role="status">
          {actCount(found.length)}
          {family &&
            ` · ${ALBO_FAMILIES.find(({ id }) => id === family)?.label ?? "Tipo sconosciuto"}`}
        </p>
        {observed}
        {filtered && (
          <button type="button" onClick={() => navigate("/albo/")}>
            <X aria-hidden="true" /> Azzera
          </button>
        )}
      </div>

      {days.map(([day, { rows, total }]) => (
        <section key={day} aria-labelledby={`giorno-${day}`}>
          <h2 id={`giorno-${day}`} className="acts-day">
            <time dateTime={day}>{dayLabel(day)}</time>
            <span>
              {rows.length < total ? `${count.format(rows.length)} di ` : ""}
              {actCount(total)}
            </span>
          </h2>
          <ul>
            {rows.map((record) => (
              <PublicationRow
                key={record.number}
                record={record}
                returnSearch={search}
                title={REVIEWED_DECISIONS.get(publicationId(record.number))}
              />
            ))}
          </ul>
        </section>
      ))}

      {found.length === 0 ? (
        <p className="acts-empty">
          {q
            ? "Nessun atto con queste parole. Prova con un argomento, come «scuole»."
            : "Nessun atto con questi filtri. Prova un altro giorno o un altro tipo."}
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
          Il Comune tiene gli atti in rete pochi giorni. Qui restano, anche
          dopo.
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
