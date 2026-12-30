import production from "../../../config/production.json";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Download,
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronDown,
  CalendarDays,
  Info,
  ArrowUpRight,
  ArrowDownRight,
  MoveRight,
  X,
} from "lucide-react";
import { AtlasSwitcher } from "../AtlasShell";
import { ChangeMap } from "./ChangeMap";
import {
  last,
  times,
  fmt,
  basis,
  unit,
  short,
  saveFile,
  title,
  label,
  ratio,
} from "./model";
import {
  layers,
  available,
  readView,
  compute,
  localRow,
  zoneRow,
  linkTo,
  presets,
  panel,
  ready,
  percent,
  sign,
  downloadRows,
  pathFor,
  type View,
  type Row,
  type Level,
} from "./changeModel";
import { related, roadName, sheets, exportGeo } from "./microModel";
import "./changes.css";
import { findSheets, sheetPlace } from "./sheetSearch";
import {
  filters,
  matches,
  displayed,
  overview,
  highlights,
  readFilter,
  tone,
  type Filter,
} from "./sheetView";

const amount = (n: number | null, v: View) =>
  fmt(n, v.metric === "sale" ? 2 : 3);
const friendly = (v: View) =>
  v.layer === "zone"
    ? "Zone OMI a confini costanti"
    : "Stima a civici costanti";
type Select = (layer: Level, id: string) => void;
function Badge({ n }: { n: number | null }) {
  const Icon = n && n > 0 ? TrendingUp : n && n < 0 ? TrendingDown : Minus;
  return (
    <span className={"vr-badge " + tone(n)}>
      <Icon size={16} aria-hidden="true" />
      {percent(n)}
    </span>
  );
}
function Chart({ v, r }: { v: View; r: Row }) {
  const seq = pathFor(r, v),
    nums = seq.filter((x): x is number => x != null);
  if (!nums.length) return null;
  const lo = Math.min(...nums),
    hi = Math.max(...nums);
  const x = (k: number) => 10 + (300 * k) / (seq.length - 1);
  const y = (n: number) => (hi === lo ? 37 : 62 - (50 * (n - lo)) / (hi - lo));
  return (
    <figure className={"vr-chart " + tone(r.change)}>
      <svg
        viewBox="0 0 320 79"
        role="img"
        aria-label={
          "Andamento semestrale in " +
          unit(v.metric) +
          ". " +
          seq.map((n, k) => short(v.start + k) + " " + amount(n, v)).join(", ")
        }
      >
        <line
          x1="6"
          x2="314"
          y1={y(nums[0])}
          y2={y(nums[0])}
          stroke="var(--dim)"
          strokeDasharray="3 5"
          opacity=".6"
        />
        {seq.map((n, i) =>
          n == null ? null : (
            <g key={i}>
              {i > 0 && seq[i - 1] != null && (
                <line
                  x1={x(i - 1)}
                  x2={x(i)}
                  y1={y(seq[i - 1]!)}
                  y2={y(n)}
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
              )}
              <circle
                cx={x(i)}
                cy={y(n)}
                r={!i || i === seq.length - 1 ? 4.8 : 3.3}
                fill="currentColor"
                stroke="var(--sheet)"
                strokeWidth="1.25"
              >
                <title>
                  {short(v.start + i)} · {amount(n, v)} {unit(v.metric)}
                </title>
              </circle>
            </g>
          ),
        )}
      </svg>
      {nums.length !== seq.length && (
        <figcaption>Interruzioni dove mancano dati comparabili.</figcaption>
      )}
    </figure>
  );
}
function areaLink(v: View) {
  const q = new URLSearchParams({ tema: "casa" });
  if (v.layer === "zone") {
    q.set("zone", v.id);
    q.set("dal", times[v.start]);
    q.set("al", times[v.end]);
    q.set("mercato", v.metric);
    if (v.real) q.set("euro", "2025");
  } else {
    q.set("scala", v.layer);
    q.set(v.layer === "vie" ? "via" : "sezione", v.id);
    q.set("mappa", v.metric);
  }
  return "?" + q;
}
function Card({ r, v }: { r: Row; v: View }) {
  const ok = r.change != null,
    local = v.layer !== "zone";
  const notes =
    v.layer === "sezioni"
      ? related(v.id)
          .slice(0, 3)
          .map((a) => roadName(a.road))
          .join(" · ")
      : "";
  return (
    <section className="vr-focus">
      <div className="vr-kicker">
        {v.layer === "fogli" ? sheetPlace(r.id) : friendly(v)}
      </div>
      <h2>{r.name}</h2>
      {notes && <small>Tra le vie della sezione · {notes}</small>}
      {ok ? (
        <>
          <div className={"vr-impact " + tone(r.change)}>
            <strong>{percent(r.change)}</strong>
            <b>
              {sign(r.diff!, v.metric === "sale" ? 2 : 3)} {unit(v.metric)}
            </b>
          </div>
          <div className="vr-values">
            {[v.start, v.end].map((p, i) => (
              <div key={p}>
                <small>{label(p)}</small>
                <b>{amount(i ? r.after : r.before, v)}</b>
              </div>
            ))}
          </div>
          <Chart r={r} v={v} />
          <div className="vr-unit">
            {unit(v.metric)} · superficie {basis(r.basis)} ·{" "}
            {v.real ? "euro 2025" : "euro correnti"}
          </div>
        </>
      ) : (
        <>
          <h3>Confronto non disponibile</h3>
          <p>{r.reason}</p>
        </>
      )}
      {local ? (
        <>
          {!!r.total && (
            <div className="vr-quality">
              <b>
                {fmt(r.included)} su {fmt(r.total)}
              </b>{" "}
              civici confrontabili
              {r.coverage != null ? " · " + fmt(r.coverage * 100, 1) + "%" : ""}
            </div>
          )}
          {ok && r.included! < 10 && (
            <p className="vr-warn">Base ridotta, meno di 10 civici.</p>
          )}
          {r.changed > 0 && (
            <p className="vr-warn">
              <b>
                Cambio di zona OMI per {fmt(r.changed)}{" "}
                {r.changed === 1 ? "civico" : "civici"}.
              </b>{" "}
              La variazione può dipendere dalla nuova classificazione.
            </p>
          )}
          {ok && (
            <details className="vr-pairs">
              <summary>Zone OMI dei civici confrontati</summary>
              {r.pairs.map((p) => (
                <div key={p.from + "-" + p.to}>
                  <b>{p.from === p.to ? p.to : p.from + " → " + p.to}</b>
                  <span>
                    {fmt(p.n)} {p.n === 1 ? "civico" : "civici"}
                  </span>
                  <b className={tone(ratio(p.b, p.a))}>
                    {percent(ratio(p.b, p.a))}
                  </b>
                </div>
              ))}
            </details>
          )}
        </>
      ) : (
        ok && (
          <p>
            {r.estimated
              ? "Raccordo stimato per superficie"
              : "Stesso perimetro"}{" "}
            · copertura minima {fmt(r.coverage! * 100, 2)}%.{" "}
            {v.start < times.indexOf("20242") &&
              "La revisione del 2024 può incidere sul confronto."}
          </p>
        )
      )}
      {v.layer === "fogli" ? (
        <details className="vr-pairs">
          <summary>Confini e codice catastale</summary>
          <p>
            {sheets[r.id].nationalId} · Quote della superficie del foglio nelle
            zone OMI del {short(last)}. Le sovrapposizioni restano escluse.
          </p>
          {sheets[r.id].parts.map((x) => (
            <div key={x.zone}>
              <b>{x.zone}</b>
              <span>{title(x.zone)}</span>
              <b>{fmt(x.area, 2)}%</b>
            </div>
          ))}
          <button
            className="hm-link"
            onClick={() =>
              saveFile(
                "Foglio_" + r.id + ".geojson",
                exportGeo({ layer: "fogli", id: r.id }),
                "application/geo+json",
              )
            }
          >
            Scarica il perimetro <Download size={15} />
          </button>
        </details>
      ) : (
        <a className="vr-open" href={areaLink(v)}>
          {local ? "Vedi la scheda territoriale" : "Serie storica della zona"}
          <ArrowRight size={15} />
        </a>
      )}
    </section>
  );
}
function Overview({
  v,
  rows,
  choose,
  filter,
}: {
  v: View;
  rows: Row[];
  choose: Select;
  filter: Filter;
}) {
  const part = rows.filter((r) => matches(r, filter));
  const { mid, valid, counts } = overview(part);
  const picks = highlights(rows, filter);
  const n = counts.all;
  const isAll = filter === "all";
  return (
    <section className="vr-summary">
      <div className="vr-kicker">
        {isAll ? "Lamezia Terme" : "Selezione · " + filters[filter]}
      </div>
      <h2>{valid ? "Variazione mediana" : "Confronto non disponibile"}</h2>
      {valid > 0 ? (
        <>
          <div className={"vr-impact " + tone(mid)}>
            <strong>{percent(mid)}</strong>
            <span>
              {valid} {isAll ? "su " + n : ""}{" "}
              {valid === 1 ? "foglio" : "fogli"}
              <br /> {valid === 1 ? "confrontabile" : "confrontabili"}
            </span>
          </div>
          <div className="vr-bar" aria-hidden="true">
            <i style={{ width: (100 * counts.up) / valid + "%" }} />
            <i style={{ width: (100 * counts.flat) / valid + "%" }} />
            <i style={{ width: (100 * counts.down) / valid + "%" }} />
          </div>
          <div className="vr-counts">
            <span className="up">{counts.up} in aumento</span>
            <span>{counts.flat} stabili</span>
            <span className="down">{counts.down} in calo</span>
          </div>
        </>
      ) : (
        <p>
          {n} fogli senza una stima confrontabile. Seleziona un foglio per
          leggere il motivo, oppure cambia periodo.
        </p>
      )}
      {counts.changed > 0 && (
        <p className="vr-warn">
          {counts.changed === 1 ? "Un foglio" : counts.changed + " fogli"} con
          cambi di zona OMI. La riclassificazione può incidere sulla variazione.
        </p>
      )}
      {picks.length > 0 && (
        <>
          <h3>{isAll ? "Variazioni in evidenza" : filters[filter]}</h3>
          {picks.map((row) => (
            <button
              type="button"
              className="vr-case"
              key={row.id}
              onClick={() => choose(v.layer, row.id)}
            >
              <span>
                <b>{row.id}</b> {sheetPlace(row.id)}
                {row.changed > 0 && <sup title="Cambio di zona OMI">*</sup>}
              </span>
              <span className="vr-change">
                <Badge n={row.change} />
                <small>
                  {sign(row.diff!, v.metric === "sale" ? 2 : 3)}{" "}
                  {unit(v.metric)}
                </small>
              </span>
            </button>
          ))}
          <small>
            Esempi con almeno 10 civici confrontabili.
            {picks.some((x) => x.changed) && " * Cambio di zona OMI."}
          </small>
        </>
      )}
      {valid > 0 && !picks.length && (
        <small>
          Meno di 10 civici per ciascun foglio. Leggi i dati con cautela.
        </small>
      )}
      {n > 0 && (
        <a className="vr-open" href="#elenco-fogli">
          Vai all’elenco · {n} <ArrowRight size={16} />
        </a>
      )}
    </section>
  );
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
function Finder({ rows, v, choose }: { rows: Row[]; v: View; choose: Select }) {
  const [txt, type] = useState(""),
    [shown, show] = useState(false);
  const query = norm(txt);
  const hits = useMemo(() => {
    if (v.layer === "fogli") {
      const ids = new Map(rows.map((r) => [r.id, r]));
      return findSheets(txt).flatMap(({ id, hint, road }) => {
        const r = ids.get(id);
        return r ? [{ r, hint, road }] : [];
      });
    }
    return rows
      .filter((r) =>
        query.split(" ").every((q) => norm(r.name + " " + r.id).includes(q)),
      )
      .sort(
        (a, b) =>
          Number(norm(b.id) === query || b.name.endsWith("sezione " + query)) -
          Number(norm(a.id) === query || a.name.endsWith("sezione " + query)),
      )
      .map((r) => ({ r, hint: "", road: false }));
  }, [rows, v.layer, query, txt]);
  const pick = (id: string) => {
    type("");
    show(false);
    choose(v.layer, id);
  };
  return (
    <div
      className="vr-finder"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          type("");
          show(false);
          e.currentTarget.querySelector("input")?.focus();
          show(false);
        }
      }}
    >
      <Search size={17} aria-hidden="true" />
      <input
        aria-label={
          v.layer === "fogli"
            ? "Cerca un foglio, una località o una via"
            : "Cerca nella mappa"
        }
        placeholder={
          v.layer === "fogli" ? "Foglio, località o via" : "Cerca nella mappa"
        }
        type="search"
        autoComplete="off"
        value={txt}
        onFocus={() => show(true)}
        onClick={() => show(true)}
        aria-expanded={shown}
        aria-controls={shown ? "vr-matches" : undefined}
        role="combobox"
        aria-autocomplete="list"
        aria-haspopup="dialog"
        onChange={(e) => {
          type(e.target.value);
          show(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && hits.length) {
            pick(hits[0].r.id);
            e.currentTarget.blur();
          }
          if (e.key === "ArrowDown") {
            e.preventDefault();
            show(true);
            e.currentTarget.parentElement?.querySelector("button")?.focus();
          }
        }}
      />
      {shown && (
        <div
          className="vr-dropdown"
          role="dialog"
          aria-label="Risultati della ricerca"
          id="vr-matches"
          onKeyDown={(e) => {
            if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
            e.preventDefault();
            const btn = e.target as HTMLElement;
            const next =
              e.key === "ArrowDown"
                ? btn.nextElementSibling
                : btn.previousElementSibling;
            if (next instanceof HTMLButtonElement) next.focus();
            else if (e.key === "ArrowUp")
              e.currentTarget.parentElement?.querySelector("input")?.focus();
          }}
        >
          {!hits.length ? (
            <p role="status">
              Nessun risultato. Prova il codice del foglio o la località.
            </p>
          ) : (
            <p role="status">
              {hits.length} {hits.length === 1 ? "risultato" : "risultati"}
              {hits.some((h) => h.road) &&
                " · Vie indicative, in base alle celle di 50 m. Copertura parziale."}
            </p>
          )}
          {hits.map(({ r, hint, road }) => (
            <button type="button" key={r.id} onClick={() => pick(r.id)}>
              <span>
                {r.name}
                {hint && (
                  <small>
                    {hint}
                    {road && " · " + sheetPlace(r.id)}
                  </small>
                )}
              </span>
              <b className={tone(r.change)}>{percent(r.change)}</b>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Grid({
  rows,
  v,
  choose,
  filter,
  reset,
}: {
  rows: Row[];
  v: View;
  choose: Select;
  filter: Filter;
  reset: () => void;
}) {
  const [sort, order] = useState(filter === "down" ? "asc" : "desc"),
    [page, move] = useState(0);
  const list = useMemo(
    () => displayed(rows, filter, sort),
    [rows, filter, sort],
  );
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.change ?? 0)));
  const pages = Math.max(1, Math.ceil(list.length / 12)),
    pos = Math.min(page, pages - 1);
  const local = v.layer !== "zone";
  return (
    <section className="hm-bottom vr-grid" id="elenco-fogli" tabIndex={-1}>
      <div className="vr-tools">
        <h2>
          {v.layer === "fogli" ? "Fogli catastali" : layers[v.layer]}{" "}
          <span>{list.length}</span>
        </h2>
        {filter !== "all" && (
          <button
            className="vr-reset"
            onClick={reset}
            aria-label="Rimuovi filtro"
          >
            {filters[filter]} <X size={14} />
          </button>
        )}
        <select
          aria-label="Ordina i risultati"
          value={sort}
          onChange={(e) => {
            order(e.target.value);
            move(0);
          }}
        >
          <option value="desc">Prima gli aumenti</option>
          <option value="asc">Prima i cali</option>
          <option value="euros">Scarto assoluto in euro</option>
          <option value="abc">Per nome o codice</option>
        </select>
        <button
          className="hm-icon"
          disabled={!list.length}
          onClick={() =>
            saveFile(
              "OMI_" +
                v.layer +
                "_" +
                times[v.start] +
                "_" +
                times[v.end] +
                ".csv",
              downloadRows(list, v),
              "text/csv",
            )
          }
        >
          <Download size={15} />
          CSV · {fmt(list.length)}
        </button>
      </div>
      <div
        className="hm-overflow"
        tabIndex={0}
        role="region"
        aria-label="Tabella delle variazioni"
      >
        <table>
          <thead>
            <tr>
              <th>
                {v.layer === "fogli"
                  ? "Foglio · riferimento OMI"
                  : layers[v.layer]}
              </th>
              <th>Variazione</th>
              <th>{short(v.start)}</th>
              <th>{short(v.end)}</th>
              <th>Scarto · {unit(v.metric)}</th>
              <th>{local ? "Civici inclusi" : "Copertura"}</th>
              <th>{local ? "Cambi di zona" : "Metodo"}</th>
            </tr>
          </thead>
          <tbody>
            {list.slice(pos * 12, pos * 12 + 12).map((r) => (
              <tr key={r.id} aria-current={r.id === v.id}>
                <td>
                  <button
                    className="hm-link"
                    onClick={() => choose(v.layer, r.id)}
                  >
                    <b>{v.layer === "fogli" ? r.id : r.name}</b>
                    {v.layer === "fogli" && <span>{sheetPlace(r.id)}</span>}
                  </button>
                </td>
                <td>
                  <div className="vr-compare">
                    <div aria-hidden="true" className="vr-gauge">
                      {r.change != null && (
                        <i
                          className={tone(r.change)}
                          style={{
                            width: (50 * Math.abs(r.change)) / max + "%",
                          }}
                        />
                      )}
                    </div>
                    <Badge n={r.change} />
                  </div>
                </td>
                <td>{amount(r.before, v)}</td>
                <td>{amount(r.after, v)}</td>
                <td className={tone(r.change)}>
                  {r.diff == null
                    ? "—"
                    : sign(r.diff, v.metric === "sale" ? 2 : 3)}
                </td>
                <td>
                  {local ? (
                    <span
                      className={
                        r.change != null && r.included! < 10 ? "vr-low" : ""
                      }
                    >
                      {fmt(r.included)} / {fmt(r.total)}
                      {r.change != null && r.included! < 10
                        ? " · Base ridotta"
                        : ""}
                    </span>
                  ) : r.coverage != null ? (
                    fmt(r.coverage * 100, 2) + "%"
                  ) : (
                    "—"
                  )}
                </td>
                <td>
                  {r.change == null ? (
                    "—"
                  ) : local ? (
                    r.changed ? (
                      <span className="vr-low">{fmt(r.changed)} civ.</span>
                    ) : (
                      "Nessuno"
                    )
                  ) : r.estimated ? (
                    "Raccordo"
                  ) : (
                    "Diretto"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p>Nessun risultato per il filtro scelto.</p>}
      </div>
      <div className="vr-pagination">
        <small>
          {unit(v.metric)} · {v.real ? "euro 2025" : "euro correnti"} ·{" "}
          {friendly(v)}. Seleziona il codice per i dettagli.
        </small>
        <button
          className="hm-icon"
          disabled={!pos}
          onClick={() => move(pos - 1)}
          aria-label="Pagina precedente"
        >
          <ArrowLeft size={16} />
        </button>
        <span>
          {pos + 1} / {pages}
        </span>
        <button
          className="hm-icon"
          disabled={pos + 1 >= pages}
          onClick={() => move(pos + 1)}
          aria-label="Pagina successiva"
        >
          <ArrowRight size={16} />
        </button>
      </div>
    </section>
  );
}
export default function Changes() {
  const [v, set] = useState(() =>
    readView(new URLSearchParams(location.search)),
  );
  const { layer, id, start, end, metric, real } = v;
  const [msg, tell] = useState("");
  const [filter, limit] = useState<Filter>(() =>
    readFilter(new URLSearchParams(location.search)),
  );
  const sheet = layer === "fogli";
  const [custom, edit] = useState(false);
  const method = useRef<HTMLDetailsElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const byId = useMemo(
    () => compute(layer, { start, end, metric, real }),
    [layer, start, end, metric, real],
  );
  const rows = useMemo(() => Object.values(byId), [byId]);
  const totals = useMemo(() => overview(rows), [rows]);
  const activeFilter =
    totals.counts[filter] && sheet && (!id || matches(byId[id], filter))
      ? filter
      : "all";
  const visible = useMemo(
    () =>
      activeFilter === "all"
        ? undefined
        : new Set(
            rows.filter((r) => matches(r, activeFilter)).map((r) => r.id),
          ),
    [activeFilter, rows],
  );
  const url =
    linkTo(v) + (activeFilter === "all" ? "" : "&esito=" + activeFilter);
  const patch = (p: Partial<View>) => {
    if (p.id && !matches(byId[p.id], activeFilter)) limit("all");
    if (p.id === undefined && id) limit("all");
    set((a) => ({ ...a, ...p }));
    tell("");
  };
  const choose: Select = (layer, id) => {
    patch({ layer: id ? layer : "fogli", id });
    if (container.current && container.current.getBoundingClientRect().top < 0)
      container.current.scrollIntoView({ block: "start" });
  };
  useEffect(() => {
    if (/^https?:$/.test(location.protocol) && location.search !== url)
      history.replaceState(history.state, "", url);
  }, [url]);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => tell(""), 6000);
    return () => clearTimeout(t);
  }, [msg]);
  async function share() {
    const link =
      (location.protocol === "file:"
        ? `${production.origin}/atlante-territoriale/`
        : location.origin + location.pathname) + url;
    try {
      await navigator.clipboard.writeText(link);
      tell("Link copiato");
    } catch {
      tell(link);
    }
  }
  const r = byId[id];
  const comparisons = useMemo(
    () =>
      presets.map(([n]) => {
        const range = { ...v, start: end - n };
        if (!id || !available.includes(end - n)) return null;
        return layer === "zone"
          ? zoneRow(id, range)
          : localRow(layer, id, range);
      }),
    [v],
  );
  if (!ready)
    return (
      <section className="hm">
        <p>Serie geografiche in aggiornamento.</p>
        <a href="?tema=casa&modo=0">Consulta le quotazioni di zona</a>
      </section>
    );
  return (
    <div className="atlas-explorer hm vr-root" ref={container}>
      <header className="hm-head">
        <AtlasSwitcher edition="housing" />
        {!sheet && (
          <a className="hm-icon vr-atlas" href="?tema=casa">
            <ArrowLeft size={16} />
            Fogli catastali
          </a>
        )}
        {sheet && (
          <div className="hm-group vr-market" aria-label="Mercato" role="group">
            {(["sale", "rent"] as const).map((x) => (
              <button
                type="button"
                key={x}
                aria-pressed={metric === x}
                onClick={() => patch({ metric: x })}
              >
                {x === "sale" ? "Vendite" : "Affitti"}
              </button>
            ))}
          </div>
        )}
        <button
          className="hm-icon vr-copy"
          aria-label="Copia link al confronto"
          title="Copia link al confronto"
          onClick={share}
        >
          <Copy size={16} />
          <span>Condividi</span>
        </button>
        {msg && (
          <span className="hm-pop" role="status">
            {msg}
          </span>
        )}
      </header>
      <div className="vr-wrap">
        <div className="vr-title">
          <div>
            <h1>
              {metric === "sale" ? "Valori delle case" : "Affitti delle case"}{" "}
              {sheet ? "per foglio catastale" : "· " + layers[layer]}
            </h1>
            <p>
              {metric === "sale"
                ? "Stime dell’Osservatorio del mercato immobiliare (OMI), non prezzi di rogito."
                : "Stime dell’Osservatorio del mercato immobiliare (OMI), non canoni effettivi."}{" "}
              Abitazioni civili in stato normale.
            </p>
          </div>
          <div className="vr-controls">
            <a
              className="hm-icon vr-atlas"
              href={"?tema=casa&scala=annunci&mercato=" + metric}
            >
              Annunci e servizi
            </a>
            <Finder rows={rows} v={v} choose={choose} key={layer + id} />
            <button
              type="button"
              className="hm-icon"
              aria-pressed={real}
              title="Attiva o disattiva la correzione per l’inflazione"
              onClick={() => patch({ real: !real })}
            >
              {real ? "Euro 2025" : "Euro correnti"} ⇄
            </button>
          </div>
        </div>
        <div className="vr-period">
          <button
            className="vr-dates"
            type="button"
            onClick={() => edit(!custom)}
            aria-expanded={custom}
            aria-controls="vr-bounds"
          >
            <CalendarDays size={16} />
            {label(start)}
            <MoveRight size={16} />
            {label(end)}
            <ChevronDown size={16} />
          </button>
          <div hidden={!custom} id="vr-bounds">
            <div className="vr-bounds">
              <label>
                Dal{" "}
                <select
                  aria-label="Semestre iniziale"
                  value={start}
                  onChange={(e) => patch({ start: +e.target.value })}
                >
                  {available
                    .filter((i) => i < end)
                    .map((i) => (
                      <option key={i} value={i}>
                        {short(i)}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Al{" "}
                <select
                  aria-label="Semestre finale"
                  value={end}
                  onChange={(e) => patch({ end: +e.target.value })}
                >
                  {available
                    .filter((i) => i > start)
                    .map((i) => (
                      <option key={i} value={i}>
                        {short(i)}
                      </option>
                    ))}
                </select>
              </label>
            </div>
          </div>
          <div className={"vr-preset" + (r ? " vr-series" : "")}>
            {presets.map(([n, s], i) => (
              <button
                key={n}
                aria-label={s}
                aria-description={
                  r
                    ? comparisons[i]?.change == null
                      ? "Confronto non disponibile"
                      : percent(comparisons[i]!.change) +
                        ((comparisons[i]?.changed ?? 0) > 0
                          ? " con cambi di codice OMI"
                          : "")
                    : undefined
                }
                disabled={!available.includes(end - n)}
                aria-pressed={end - start === n}
                onClick={() => patch({ start: end - n })}
              >
                {s}
                {r && (
                  <b
                    aria-hidden="true"
                    className={tone(comparisons[i]?.change ?? null)}
                  >
                    {percent(comparisons[i]?.change ?? null)}
                    {(comparisons[i]?.changed ?? 0) > 0 ? "*" : ""}
                  </b>
                )}
              </button>
            ))}
          </div>
          {r && comparisons.some((x) => x?.changed) && (
            <span className="vr-explain">* Cambio di zona OMI</span>
          )}
        </div>
        {sheet && (
          <div
            className="vr-filters"
            role="group"
            aria-label="Filtra mappa ed elenco"
          >
            {(Object.keys(filters) as Filter[]).map((k) => {
              const count = totals.counts[k];
              if (k === "changed" && !count) return null;
              return (
                <button
                  type="button"
                  key={k}
                  className={k}
                  aria-label={filters[k] + " " + count}
                  aria-pressed={activeFilter === k}
                  disabled={!count}
                  onClick={() => {
                    const next = activeFilter === k ? "all" : k;
                    limit(next);
                    tell("");
                    if (r && !matches(r, next)) set({ ...v, id: "" });
                  }}
                >
                  {k === "up" ? (
                    <ArrowUpRight size={16} />
                  ) : k === "down" ? (
                    <ArrowDownRight size={16} />
                  ) : k === "flat" ? (
                    <Minus size={13} />
                  ) : null}
                  {k === "na" ? (
                    <>
                      <span className="vr-wide">Senza confronto</span>
                      <span className="vr-small" title="Senza confronto">
                        N.d.
                      </span>
                    </>
                  ) : (
                    filters[k]
                  )}{" "}
                  <b>{count}</b>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div className="hm-layout">
        <div className="hm-left vr-map">
          <ChangeMap
            layer={layer}
            active={id}
            rows={byId}
            visible={visible}
            select={(id) => choose(layer, id)}
            unit={unit(metric)}
          />
        </div>
        <aside className="hm-side vr-side" aria-live="polite">
          {r ? (
            <>
              <button
                className="vr-clear"
                aria-label="Mostra riepilogo comunale"
                title="Riepilogo comunale"
                onClick={() => choose(layer, "")}
              >
                <X size={18} />
              </button>
              <Card key={id} r={r} v={v} />
            </>
          ) : (
            <Overview rows={rows} v={v} choose={choose} filter={activeFilter} />
          )}
        </aside>
      </div>
      <div className="vr-wrap vr-source">
        <Info size={15} aria-hidden="true" />{" "}
        <span>
          {layer === "zone"
            ? "Punti medi OMI a confini costanti."
            : "Stime dai punti medi OMI sugli stessi civici."}{" "}
          I dati non misurano i prezzi dei singoli immobili o dei rogiti.{" "}
          Verifica campionaria della trascrizione OMI:{" "}
          <a href="https://zornade.com">Dati elaborati da Zornade</a>.{" "}
          Le quotazioni e i calcoli dell’Atlante provengono da fonti autonome.{" "}
          <a
            href="#fonti-casa"
            onClick={() => {
              if (method.current) method.current.open = true;
            }}
          >
            Metodo e fonti
          </a>
        </span>
      </div>
      <Grid
        v={v}
        rows={rows}
        choose={choose}
        filter={activeFilter}
        reset={() => {
          limit("all");
          tell("");
        }}
        key={layer + start + "-" + end + metric + real + activeFilter}
      />
      <details ref={method} className="hm-bottom vr-method" id="fonti-casa">
        <summary>Come leggere le variazioni · fonti e controlli</summary>
        <p>
          I valori sono espressi in euro per metro quadrato, al mese per gli
          affitti. Il confronto usa il punto medio dell’intervallo per
          abitazioni civili in stato normale, mantenendo la stessa base di
          superficie. Si divide il valore finale per quello iniziale, si sottrae
          uno e si moltiplica per cento. L’opzione euro 2025 applica l’indice
          FOI. I calcoli precedono gli arrotondamenti.
        </p>
        <p>
          <b>Stime locali.</b> Per ognuno dei {fmt(panel.audit.civicsJoined)}{" "}
          civici abbinati a Lamezia si ricostruisce la zona di ciascun semestre.
          Le due medie usano solo i medesimi accessi confrontabili. Occorrono
          almeno tre civici e il 95% degli accessi abbinati all’area. Il grafico
          si interrompe se manca un dato per il gruppo. Lo stradario è fisso al
          1° dicembre 2026 e include accessi non residenziali. I civici non
          misurano il numero di case né di vendite.
        </p>
        <p>
          <b>Riferimenti locali.</b> Il nome vicino al codice del foglio indica
          la zona OMI che ne copre la maggiore superficie nella cartografia
          attuale. I civici possono appartenere a più zone. La ricerca per via è
          orientativa e parziale. Usa i centri delle celle di 50 metri con
          almeno tre accessi della via, escludendo quelli ambigui o vicini ai
          confini. Non incide sui calcoli. La mediana dà lo stesso peso a ogni
          foglio confrontabile nella selezione. Le barre dell’elenco hanno lo
          zero al centro e una scala comune al periodo. I fogli comprendono
          allegati e possono sovrapporsi.
        </p>
        <p>
          <b>Zone OMI.</b> Si usano i confini del {short(last)}. In presenza di
          confini diversi la ricostruzione pesa le superfici di intersezione con
          almeno il 95% di copertura. Le stime per civico e i raccordi per
          superficie possono divergere. La revisione del secondo semestre 2024
          può produrre salti nelle serie anche dove il codice resta uguale.
        </p>
        <p>
          <b>Verifica con Zornade.</b> Per cinque particelle il controllo delle
          serie a partire dal 2015 ha confermato 69 combinazioni distinte di
          zona e semestre. Intervalli di vendita e locazione coerenti con i dati
          OMI. Le serie per particella rinviano ai valori della rispettiva zona.
          Il riscontro non alimenta i calcoli e non implica una validazione
          indipendente dei valori immobiliari.
        </p>
        <p>
          <a href="https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/index.htm">
            Agenzia Entrate - OMI
          </a>{" "}
          · Cartografia catastale tramite AgID, elaborazione Lumera ·{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/deed.it">
            CC BY 4.0
          </a>{" "}
          ·{" "}
          <a href="https://zornade.com">Dati elaborati da Zornade</a> (solo
          riscontro campionario){" "}
          ·{" "}
          <a href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/geo/casa/VARIAZIONI.md">
            Metodo, fonti e limiti
          </a>{" "}
          ·{" "}
          <a href="/data/casa/Lamezia_OMI.zip" download>
            Archivio OMI (ZIP)
          </a>
        </p>
      </details>
    </div>
  );
}
