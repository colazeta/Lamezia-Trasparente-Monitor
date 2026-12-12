import "./electoralAtlas.css";
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowDownToLine, Info, MapPinned, Search } from "lucide-react";
import { ElectoralMap } from "@/components/atlas/ElectoralMap";
import {
  base,
  candidates,
  canMap,
  count,
  indicator,
  loadMap,
  loadResults,
  loadStreets,
  percent,
  points,
  section,
  share,
  type List,
  type MapData,
  type Result,
  type Results,
  type Round,
  type Street,
} from "@/data/electoralAtlas";

const panel = "rounded-2xl border border-border bg-card p-4 sm:p-5";
const field =
  "min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base text-foreground sm:text-sm";
const link =
  "font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary";
const note = "text-sm leading-relaxed text-muted-foreground";

function useResource<T>(loader: (signal: AbortSignal) => Promise<T>) {
  const [data, setData] = useState<T | null | undefined>();
  useEffect(() => {
    const abort = new AbortController();
    loader(abort.signal)
      .then((result) => {
        if (!abort.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!abort.signal.aborted) setData(null);
      });
    return () => abort.abort();
  }, [loader]);
  return data;
}

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
function StreetSearch({
  streets,
  select,
}: {
  streets: Street[];
  select: (n: number) => void;
}) {
  const [term, setTerm] = useState("");
  const q = normalize(term);
  const hits =
    q.length >= 3
      ? streets.filter(([, name]) => normalize(name).includes(q))
      : [];
  return (
    <div className="space-y-2">
      <label className="relative block">
        <Search
          aria-hidden="true"
          size={16}
          className="absolute left-3 top-3.5 text-muted-foreground"
        />
        <input
          type="search"
          className={field + " pl-9"}
          placeholder="Cerca una via nello stradario 2020"
          aria-label="Cerca una via nello stradario 2020"
          value={term}
          autoComplete="off"
          onChange={(e) => setTerm(e.target.value)}
        />
      </label>
      {q.length > 0 && (
        <p className={note} role="status">
          {q.length < 3
            ? "Digita almeno tre caratteri."
            : hits.length
              ? hits.length +
                " voci dello stradario 2020. Verifica gli intervalli dei civici e la data di validità."
              : "Nessuna corrispondenza. Prova il cognome o una parte del nome."}
        </p>
      )}
      {hits.length > 0 && (
        <ul className="max-h-52 divide-y overflow-auto rounded-lg border">
          {hits.map(([id, name], i) => (
            <li key={i}>
              <button
                className="flex min-h-11 w-full items-center justify-between gap-2 p-2 text-left text-xs hover:bg-muted"
                onClick={() => {
                  select(id);
                  setTerm("");
                }}
              >
                {name}
                <strong className="shrink-0 text-primary">Sez. {id}</strong>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Details({
  r,
  turn,
  lists,
  theme,
  choose,
}: {
  r: Result;
  turn: Round;
  lists: List[];
  theme: string;
  choose: (id: string) => void;
}) {
  const people = candidates
    .slice(0, turn === 1 ? 3 : 2)
    .sort((a, b) => r.votes[b.id] - r.votes[a.id]);
  const activeList = lists.find((l) => l.id === theme);
  return (
    <>
      <div aria-live="polite" aria-atomic="true" className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">{section(r.id)}</h2>
          <p className={note}>
            {count(r.voters)} votanti · {count(r.valid)} voti validi per il
            sindaco
          </p>
          {r.id === 78 && (
            <p className={note}>
              Sezione ospedaliera senza iscritti propri. L’affluenza non è
              calcolabile.
            </p>
          )}
        </div>
        <dl className="grid grid-cols-2 gap-3 border-y py-3">
          <div>
            <dt className={note}>Affluenza</dt>
            <dd className="font-display text-2xl font-bold">
              {percent(r.turnout)}
            </dd>
          </div>
          <div>
            <dt className={note}>Iscritti</dt>
            <dd className="font-display text-2xl font-bold">
              {count(r.registered)}
            </dd>
          </div>
        </dl>
        {theme === "delta" && (
          <p className="text-sm">
            Variazione fra i due turni <strong>{points(r.delta)}</strong>
          </p>
        )}
        {people.map((c) => (
          <div key={c.id}>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="text-sm font-semibold">{c.name}</span>
              <span className="text-sm text-muted-foreground">
                {count(r.votes[c.id])}{" "}
                <strong className="ml-1 text-base text-foreground">
                  {percent(share(r, c.id))}
                </strong>
              </span>
            </div>
            <div
              aria-hidden="true"
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: share(r, c.id) + "%",
                  backgroundColor: c.color,
                }}
              />
            </div>
          </div>
        ))}
        {activeList && (
          <div className="rounded-lg bg-muted p-3 text-sm">
            <p className="font-semibold">{activeList.name}</p>
            {count(r.votes[theme])} voti su {count(r.listValid)} validi di lista
            · <strong>{percent(share(r, theme))}</strong>
          </div>
        )}
      </div>
      {turn === 1 && (
        <details className="border-t pt-3">
          <summary className="cursor-pointer text-sm font-semibold">
            Le 14 liste · {count(r.listValid)} voti validi
          </summary>
          <p className={note + " pt-2"}>
            Seleziona una lista per visualizzarla sulla mappa.
          </p>
          <ul className="divide-y">
            {[...lists]
              .sort((a, b) => r.votes[b.id] - r.votes[a.id])
              .map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => choose(l.id)}
                    aria-pressed={theme === l.id}
                    className="flex w-full items-center justify-between gap-2 py-2 text-left text-xs hover:bg-muted aria-pressed:text-primary"
                  >
                    <span>
                      {l.name}
                      <span className="block text-muted-foreground">
                        {l.mayor}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      {count(r.votes[l.id])}
                      <strong className="block">
                        {percent(share(r, l.id))}
                      </strong>
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </details>
      )}
    </>
  );
}

type Sources = {
  data: Results;
  map: MapData | null | undefined;
  streets: Street[] | null | undefined;
};
function Explorer({ data, map, streets }: Sources) {
  const params = new URLSearchParams(window.location.search);
  const [turn, setTurn] = useState<Round>(params.get("turno") === "2" ? 2 : 1);
  const [id, select] = useState(() => {
    const n = Number(params.get("sezione"));
    return Number.isInteger(n) && n >= 1 && n <= 78 ? n : 0;
  });
  const [soft, setSoft] = useState(true);
  const [sort, setSort] = useState("id");
  const { lists, rounds } = data;
  const rows = rounds[turn];
  const people = candidates.slice(0, turn === 1 ? 3 : 2);
  const standard = [
    { id: "first", name: "Candidato prevalente" },
    { id: "turnout", name: "Affluenza" },
    { id: "delta", name: "Variazione affluenza fra i turni" },
    ...people,
    { id: "support", name: "Supporto geografico" },
  ];
  const choices = turn === 1 ? [...standard, ...lists] : standard;
  const [requested, choose] = useState(params.get("tema") || "first");
  const active = choices.find((x) => x.id === requested) ?? choices[0];
  const theme = active.id;
  const view = indicator(theme, turn, lists);
  const properties = new Map(
    map?.geo.features.map((f) => [f.properties.sezione, f.properties]),
  );
  const quality = (n: number) => properties.get(n)?.supporto || "";
  const evidence = properties.get(id);
  const target = useRef<HTMLSelectElement>(null);
  const focusSection = (n: number) => {
    select(n);
    target.current?.focus();
  };
  const ordered = rows.slice(1);
  if (sort !== "id")
    ordered.sort((a, b) => {
      const x = view.score(a, quality(a.id)),
        y = view.score(b, quality(b.id));
      if (x === null || y === null)
        return x === y ? a.id - b.id : x === null ? 1 : -1;
      return (sort === "asc" ? x - y : y - x) || a.id - b.id;
    });
  const selected = rows[id];
  useEffect(() => {
    const url = new URL(window.location.href);
    for (const [key, value] of [
      ["turno", turn === 2 ? "2" : ""],
      ["sezione", id ? String(id) : ""],
      ["tema", theme === "first" ? "" : theme],
    ]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== window.location.href)
      window.history.replaceState(window.history.state, "", url);
  }, [turn, id, theme]);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div
          role="group"
          aria-label="Turno elettorale"
          className="flex w-full gap-1 rounded-xl border bg-muted p-1 sm:w-auto"
        >
          {([1, 2] as const).map((n) => (
            <button
              key={n}
              aria-pressed={turn === n}
              className="flex-1 rounded-lg px-3 py-2 text-sm font-bold text-muted-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:min-w-40"
              onClick={() => {
                setTurn(n);
                if (
                  n === 2 &&
                  (theme === "bevila" || lists.some((l) => l.id === theme))
                )
                  choose("first");
              }}
            >
              {n === 1 ? "Primo turno" : "Ballottaggio"}
              <span className="block text-xs font-normal">
                {n === 1 ? "25–26 maggio" : "8–9 giugno"}
              </span>
            </button>
          ))}
        </div>
        <a href="#confronto" className={link + " text-sm"}>
          Confronta le 78 sezioni ↓
        </a>
      </div>
      <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.8fr)_minmax(335px,1fr)]">
        <div className={panel + " min-w-0 space-y-3"}>
          <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-0 flex-1 basis-60 text-sm font-semibold">
              Indicatore
              <select
                aria-label="Indicatore"
                className={field + " mt-1.5 font-normal"}
                value={theme}
                onChange={(e) => choose(e.target.value)}
              >
                {standard.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
                {turn === 1 && (
                  <optgroup label="Liste · Primo turno">
                    {lists.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </label>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={soft}
                onChange={(e) => setSoft(e.target.checked)}
              />
              Attenua oltre 150 m
            </label>
          </div>
          <ul
            className="flex flex-wrap gap-x-4 gap-y-1 text-sm"
            aria-label="Legenda"
          >
            {view.legend.map(([label, color]) => (
              <li className="inline-flex items-center gap-1.5" key={label}>
                <span
                  className="size-3 rounded-sm border border-foreground/10"
                  style={{ backgroundColor: color }}
                />
                {label}
              </li>
            ))}
          </ul>
          {map ? (
            <ElectoralMap
              geo={map.geo}
              far={soft ? map.far : null}
              selected={id}
              select={select}
              colour={(n) => view.color(rows[n], quality(n))}
              caption={(n) =>
                section(n) +
                " · " +
                view.value(rows[n], quality(n)) +
                " · Supporto " +
                quality(n)
              }
            />
          ) : (
            <p role="status" className="rounded-xl bg-muted p-6">
              {map === null
                ? "Cartografia non disponibile. I risultati restano consultabili nella scheda e nella tabella."
                : "Caricamento della mappa…"}
            </p>
          )}
          <p className={note}>
            {view.note}{" "}
            {theme === "first" &&
              people
                .map(
                  (c) =>
                    c.short +
                    " " +
                    rows.slice(1, 78).filter((r) => r.first === c.short).length,
                )
                .join(" · ")}
            {theme === "first" ? " (su 77 sezioni territoriali)." : ""}
          </p>
        </div>
        <section
          aria-label="Risultati per sezione"
          className={panel + " min-w-0 space-y-4"}
        >
          <label className="block text-sm font-semibold">
            Comune o sezione
            <select
              aria-label="Comune o sezione"
              ref={target}
              className={field + " mt-1.5 scroll-mt-24 font-normal"}
              value={id}
              onChange={(e) => select(Number(e.target.value))}
            >
              {rows.map((r) => (
                <option key={r.id} value={r.id}>
                  {section(r.id)}
                </option>
              ))}
            </select>
          </label>
          {streets ? (
            <StreetSearch streets={streets} select={focusSection} />
          ) : (
            streets === null && (
              <p className={note}>Ricerca nello stradario non disponibile.</p>
            )
          )}
          <Details
            r={selected}
            turn={turn}
            lists={lists}
            theme={theme}
            choose={choose}
          />
          {evidence && (
            <p className={note + " border-t pt-3"}>
              <strong>Supporto geografico {evidence.supporto}.</strong>{" "}
              Riscontri per {evidence.n_voci} voci su {evidence.tot_voci} dello
              stradario. Il {percent(evidence.pct_150m)} dell’area stimata è
              entro 150 m dai civici utilizzati.
            </p>
          )}
          {id > 0 && (
            <button className={link + " text-sm"} onClick={() => select(0)}>
              Torna ai totali comunali
            </button>
          )}
        </section>
      </div>
      <section id="confronto" className={panel + " scroll-mt-20 space-y-3"}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Confronta le 78 sezioni</h2>
          <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
            Ordina per
            <select
              aria-label="Ordina per"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className={field + " sm:w-auto"}
            >
              <option value="id">Numero di sezione</option>
              <option value="desc">
                {theme === "first" ? "Quota del primo" : "Valore"} decrescente
              </option>
              <option value="asc">
                {theme === "first" ? "Quota del primo" : "Valore"} crescente
              </option>
            </select>
          </label>
        </div>
        <div
          className="max-h-96 overflow-auto rounded-lg border"
          tabIndex={0}
          role="region"
          aria-label="Dati delle sezioni"
        >
          <table className="w-full whitespace-nowrap text-right text-sm">
            <caption className="sr-only">
              {turn === 1 ? "Primo turno" : "Ballottaggio"} · {active.name}
            </caption>
            <thead className="sticky top-0 bg-muted">
              <tr>
                {[
                  "Sezione",
                  active.name,
                  "Votanti",
                  ...(theme === "turnout" ? [] : ["Affluenza"]),
                  "Validi sindaco",
                  ...(theme === "support" ? [] : ["Supporto geografico"]),
                ].map((text, i) => (
                  <th
                    key={i}
                    scope="col"
                    className="max-w-56 whitespace-normal px-3 py-2 first:text-left"
                  >
                    {text}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ordered.map((r) => (
                <tr
                  key={r.id}
                  className={
                    "border-t hover:bg-muted/70 " +
                    (id === r.id ? "bg-accent" : "")
                  }
                >
                  <th scope="row" className="text-left">
                    <button
                      onClick={() => focusSection(r.id)}
                      aria-current={id === r.id ? "true" : undefined}
                      className={
                        link +
                        " min-h-11 px-3 dark:text-foreground aria-current:font-bold"
                      }
                    >
                      {section(r.id)}
                    </button>
                  </th>
                  <td className="px-3">
                    {view.value(r, quality(r.id))}
                    {theme === "first"
                      ? " · " + percent(view.score(r, quality(r.id)))
                      : ""}
                  </td>
                  <td className="px-3">{count(r.voters)}</td>
                  {theme !== "turnout" && (
                    <td className="px-3">{percent(r.turnout)}</td>
                  )}
                  <td className="px-3">{count(r.valid)}</td>
                  {theme !== "support" && (
                    <td className="px-3">{quality(r.id) || "—"}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={note}>
          Seleziona il numero di sezione per leggere i dettagli. La sezione
          ospedaliera 78 contribuisce ai totali comunali. Per questa sezione
          l’affluenza è indicata come “n.d.” perché non ha iscritti propri.
        </p>
      </section>
    </>
  );
}

const downloads = [
  ["Risultati per sezione · CSV", "risultati_2025.csv"],
  ["Totali comunali · CSV", "totali_2025.csv"],
  ["Legenda liste · CSV", "liste_2025.csv"],
  ["Fonti di scrutinio · CSV", "fonti.csv"],
  ["Confini stimati · GeoJSON", "sezioni_2025.geojson"],
  ["Confini stimati · Shapefile ZIP", "sezioni_2025.zip"],
  ["Controlli geometrici · JSON", "controlli_geometrie.json"],
  ["Metodo · Markdown", "metodo.md"],
  ["Versione e impronte · JSON", "manifesto.json"],
];
function SourcesAndData() {
  return (
    <section id="fonti" className={panel + " scroll-mt-20 space-y-4"}>
      <h2 className="text-xl font-bold">Fonti, metodo e dati</h2>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <h3 className="font-semibold">Scrutinio ufficioso</h3>
          <p className={note}>
            Il{" "}
            <a
              className={link}
              href="https://www.comune.lamezia-terme.cz.it/it/page/elezioni-comunali-del-25-e-26-maggio-2025"
            >
              Comune di Lamezia Terme
            </a>{" "}
            pubblica i dati delle 78 sezioni. Le percentuali dei candidati sono
            calcolate sui voti validi per il sindaco. Per le 14 liste il
            denominatore è il totale dei voti validi di lista al primo turno. Il
            voto disgiunto impedisce di ricavare i voti al sindaco dalla somma
            delle liste.
          </p>
          <p className={note}>
            I risultati riguardano intere sezioni. Non consentono di attribuire
            il voto a una strada né di ricostruire le scelte individuali fra i
            due turni.
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold">Perimetri sperimentali</h3>
          <p className={note}>
            Abbiamo associato le vie dello{" "}
            <a
              className={link}
              href="https://lamezia-terme-api.municipiumapp.it/system/attachments/attachment/attachment/1/8/6/7/8/1/Stradario_elettorale.pdf"
            >
              stradario di ottobre 2020
            </a>{" "}
            a 21.617 civici{" "}
            <a
              className={link}
              href="https://cruscotto-italia.dati.gov.it/comune.html?istat=079160"
            >
              ANNCSU di dicembre 2026
            </a>
            . Entro il confine ISTAT del 2025, ogni area è attribuita alla
            sezione del punto più vicino. Le sedi dei seggi non determinano i
            perimetri.
          </p>
          <p className={note}>
            Solo il 25,99% del territorio dista al massimo 150 m dai punti
            usati. Le stime sono particolarmente deboli per le sezioni 45, 52 e
            56. La ricerca per via si riferisce al 2020. Per sapere dove votare
            consulta il Comune.
          </p>
        </div>
      </div>
      <ul className="grid gap-2 border-t pt-4 sm:grid-cols-2 lg:grid-cols-3">
        {downloads
          .filter(([, file]) => canMap || !file.startsWith("sezioni_"))
          .map(([label, file]) => (
            <li key={file}>
              <a
                className={
                  link + " inline-flex min-h-10 items-center gap-2 text-sm"
                }
                download
                href={base + file}
              >
                <ArrowDownToLine size={16} aria-hidden="true" />
                {label}
              </a>
            </li>
          ))}
      </ul>
      <p className={note}>
        Edizione LT079160-2025-v01 · 11 dicembre 2026. La validità dei confini
        alle date del voto resta da accertare. Per confronti con altre elezioni
        occorre verificare le variazioni di sezione.
      </p>
    </section>
  );
}

export function AtlanteElettorale() {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!window.location.hash && window.scrollY > 0) {
      heading.current?.scrollIntoView?.({ block: "start" });
    }
  }, []);
  const data = useResource(loadResults);
  const map = useResource(loadMap);
  const streets = useResource(loadStreets);
  return (
    <div className="electoral-atlas mx-auto w-full max-w-[1360px] min-w-0 space-y-5 px-3 py-6 tabular-nums sm:px-6 lg:py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-widest text-brand">
            Lamezia Terme · Comunali 2025
          </p>
          <h1
            ref={heading}
            className="scroll-mt-32 text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Atlante elettorale
          </h1>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <Link
            className={link + " inline-flex items-center gap-1"}
            href="/atlante-territoriale"
          >
            <MapPinned size={16} aria-hidden="true" />
            Atlante territoriale
          </Link>
          <a className={link} href="#fonti">
            Fonti e dati ↓
          </a>
        </div>
      </header>
      <p className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm leading-relaxed text-amber-950">
        <Info className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
        <span>
          <strong>Risultati ufficiosi e confini stimati.</strong> I 77 perimetri
          sono sperimentali e privi di conferma comunale. La sezione ospedaliera
          78 compare solo nei risultati.
        </span>
      </p>
      {data ? (
        <Explorer data={data} map={map} streets={streets} />
      ) : (
        <p role="status" className={panel}>
          {data === null
            ? "Impossibile verificare i risultati. Consulta i file e le fonti qui sotto."
            : "Caricamento dello scrutinio…"}
        </p>
      )}
      <SourcesAndData />
    </div>
  );
}
