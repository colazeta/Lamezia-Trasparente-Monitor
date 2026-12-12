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
  median,
  ratio,
} from "./model";
import {
  layers,
  levels,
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
import { numberOf, related, roadName } from "./microModel";
import "./changes.css";

const tone = (n: number | null) =>
  n == null ? "na" : n > 0 ? "up" : n < 0 ? "down" : "flat";
const amount = (n: number | null, v: View) =>
  fmt(n, v.metric === "sale" ? 2 : 3);
const friendly = (v: View) =>
  v.layer === "zone"
    ? "Zone OMI a confini costanti"
    : "Stima a civici costanti";
const noun = { zone: "zone", vie: "vie", sezioni: "sezioni", fogli: "fogli" };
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
    <figure className="vr-chart">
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
    q.set(
      v.layer === "vie" ? "via" : v.layer === "fogli" ? "foglio" : "sezione",
      v.id,
    );
    q.set("mappa", v.metric);
  }
  return "?" + q;
}
function Card({ r, v, choose }: { r: Row; v: View; choose: Select }) {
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
      <div className="vr-kicker">{friendly(v)}</div>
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
                <small>{short(p)}</small>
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
          <div className="vr-quality">
            <b>
              {fmt(r.included)} su {fmt(r.total)}
            </b>{" "}
            civici confrontabili
            {r.coverage != null ? " · " + fmt(r.coverage * 100, 1) + "%" : ""}
          </div>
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
            <div className="vr-pairs">
              <h3>Zone dei civici confrontati</h3>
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
            </div>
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
      <a className="vr-open" href={areaLink(v)}>
        {local ? "Vedi la scheda territoriale" : "Serie storica della zona"}
        <ArrowRight size={15} />
      </a>
      {local && ok && v.end === last && (
        <div className="vr-zlinks">
          Confronta le zone attuali{" "}
          {[...new Set(r.pairs.map((p) => p.to))].map((id) => (
            <button key={id} onClick={() => choose("zone", id)}>
              {id}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
function Overview({
  v,
  rows,
  choose,
}: {
  v: View;
  rows: Row[];
  choose: Select;
}) {
  const comp = rows.filter((r) => r.change != null),
    med = median(comp.map((r) => r.change!));
  const up = comp.filter((r) => r.change! > 0).length,
    down = comp.filter((r) => r.change! < 0).length;
  return (
    <section className="vr-summary">
      <div className="vr-kicker">Lamezia Terme · {noun[v.layer]}</div>
      <h2>
        {fmt(comp.length)} su {fmt(rows.length)} {noun[v.layer]} confrontabili
      </h2>
      {med != null && (
        <>
          <div className={"vr-impact " + tone(med)}>
            <strong>{percent(med)}</strong> <b>variazione mediana</b>
          </div>
          <div className="vr-bar" aria-hidden="true">
            <i style={{ width: (100 * up) / comp.length + "%" }} />
            <i
              style={{
                width: (100 * (comp.length - up - down)) / comp.length + "%",
              }}
            />
            <i style={{ width: (100 * down) / comp.length + "%" }} />
          </div>
          <div className="vr-counts">
            <span className="up">{fmt(up)} in aumento</span>
            <span>{fmt(comp.length - up - down)} stabili</span>
            <span className="down">{fmt(down)} in calo</span>
          </div>
        </>
      )}
      <p>
        {v.layer === "zone"
          ? "Ogni zona conta una volta. I valori sono ricondotti ai perimetri del " +
            short(last) +
            "."
          : "Ogni area conta una volta. Le stime combinano le quotazioni delle zone OMI in cui ricadono gli stessi civici nei due semestri."}
      </p>
      {comp.some((r) => r.changed > 0) && (
        <p className="vr-warn">
          Aree con almeno un cambio di codice OMI ·{" "}
          {fmt(comp.filter((r) => r.changed > 0).length)}. Una riclassificazione
          può incidere sulla variazione.
        </p>
      )}
      {!comp.length && (
        <p className="vr-warn">
          Nessun confronto valido. Prova un periodo più breve o cambia mercato.
        </p>
      )}
      <h3>Esplora da vicino</h3>
      {(
        [
          ["vie", "CORSO GIOVANNI NICOTERA", "Corso Giovanni Nicotera"],
          ["sezioni", "0791600000016", "Sezione 16 · Nicastro"],
          ["vie", "VIA EROI DI SAPRI", "Via Eroi di Sapri"],
          ["zone", "E21", "Sant’Eufemia · E21"],
        ] as [Level, string, string][]
      ).map(([k, id, name]) => (
        <button className="vr-case" key={id} onClick={() => choose(k, id)}>
          {name}
          <ArrowRight size={16} />
        </button>
      ))}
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
const searchName = (r: Row) => norm(r.name + " " + r.id);
function Finder({ rows, v, choose }: { rows: Row[]; v: View; choose: Select }) {
  const [txt, type] = useState(""),
    [shown, show] = useState(false);
  const query = norm(txt);
  const results = useMemo(
    () =>
      rows
        .filter((r) => query.split(" ").every((q) => searchName(r).includes(q)))
        .sort((a, b) => {
          const priority = (r: Row) =>
            !query
              ? 0
              : [
                    norm(r.name),
                    norm(r.id),
                    v.layer === "sezioni" ? String(numberOf(r.id)) : "",
                  ].includes(query)
                ? 0
                : norm(r.name).startsWith(query)
                  ? 1
                  : 2;
          return priority(a) - priority(b);
        })
        .slice(0, 12),
    [rows, query, v.layer],
  );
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
        }
      }}
    >
      <Search size={16} />
      <input
        aria-label="Cerca nella mappa"
        placeholder={
          {
            vie: "Via o contrada",
            zone: "Zona o codice OMI",
            sezioni: "Numero di sezione",
            fogli: "Foglio, es. A-12",
          }[v.layer]
        }
        type="search"
        autoComplete="off"
        value={txt}
        onFocus={() => show(true)}
        onClick={() => show(true)}
        onChange={(e) => {
          type(e.target.value);
          show(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && results.length) {
            pick(results[0].id);
            e.currentTarget.blur();
          }
        }}
      />
      {shown && (
        <div className="vr-dropdown">
          {!results.length && (
            <p role="status">Nessun risultato in questo livello.</p>
          )}
          {results.map((r) => (
            <button key={r.id} onClick={() => pick(r.id)}>
              <span>{r.name}</span>
              <b className={tone(r.change)}>{percent(r.change)}</b>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
function Grid({ rows, v, choose }: { rows: Row[]; v: View; choose: Select }) {
  const [sort, order] = useState("down"),
    [filter, limit] = useState("all"),
    [page, move] = useState(0);
  const list = useMemo(
    () =>
      rows
        .filter(
          (r) =>
            filter === "all" ||
            filter === tone(r.change) ||
            (filter === "changed" && r.changed > 0),
        )
        .sort((a, b) => {
          if (sort === "abc")
            return a.name.localeCompare(b.name, "it", { numeric: true });
          if (a.change == null || b.change == null)
            return Number(a.change == null) - Number(b.change == null);
          return (sort === "down" ? -1 : 1) * (a.change - b.change);
        }),
    [rows, sort, filter],
  );
  const pages = Math.max(1, Math.ceil(list.length / 12)),
    pos = Math.min(page, pages - 1);
  const local = v.layer !== "zone";
  return (
    <section className="hm-bottom vr-grid">
      <div className="vr-tools">
        <h2>Confronta {noun[v.layer]}</h2>
        <select
          aria-label="Filtra le variazioni"
          value={filter}
          onChange={(e) => {
            limit(e.target.value);
            move(0);
          }}
        >
          <option value="all">Tutti gli esiti</option>
          <option value="up">Aumenti</option>
          <option value="down">Cali</option>
          <option value="flat">Stabili</option>
          <option value="na">Non confrontabili</option>
          {local && <option value="changed">Con cambio di zona</option>}
        </select>
        <select
          aria-label="Ordina i risultati"
          value={sort}
          onChange={(e) => {
            order(e.target.value);
            move(0);
          }}
        >
          <option value="down">Variazione decrescente</option>
          <option value="up">Variazione crescente</option>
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
              <th>{layers[v.layer]}</th>
              <th>Variazione</th>
              <th>{short(v.start)}</th>
              <th>{short(v.end)}</th>
              <th>Differenza</th>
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
                    {r.name}
                  </button>
                </td>
                <td>
                  <Badge n={r.change} />
                </td>
                <td>{amount(r.before, v)}</td>
                <td>{amount(r.after, v)}</td>
                <td>
                  {r.diff == null
                    ? "—"
                    : sign(r.diff, v.metric === "sale" ? 2 : 3)}
                </td>
                <td>
                  {local
                    ? fmt(r.included) + " / " + fmt(r.total)
                    : r.coverage != null
                      ? fmt(r.coverage * 100, 2) + "%"
                      : "—"}
                </td>
                <td>
                  {r.change == null
                    ? "—"
                    : local
                      ? r.changed
                        ? fmt(r.changed) + " civ."
                        : "Nessuno"
                      : r.estimated
                        ? "Raccordo"
                        : "Diretto"}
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
          {friendly(v)}. Seleziona un nome per vedere il dettaglio.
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
  const container = useRef<HTMLDivElement>(null);
  const byId = useMemo(
    () => compute(layer, { start, end, metric, real }),
    [layer, start, end, metric, real],
  );
  const rows = useMemo(() => Object.values(byId), [byId]);
  const patch = (p: Partial<View>) => {
    set((a) => ({ ...a, ...p }));
    tell("");
  };
  const choose: Select = (layer, id) => {
    patch({ layer, id });
    if (container.current && container.current.getBoundingClientRect().top < 0)
      container.current.scrollIntoView({ block: "start" });
  };
  useEffect(() => {
    if (
      location.protocol === "https:" &&
      new URLSearchParams(location.search).get("scala") === "variazioni"
    )
      history.replaceState(history.state, "", linkTo(v));
  }, [v]);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => tell(""), 6000);
    return () => clearTimeout(t);
  }, [msg]);
  async function share() {
    const link =
      (location.protocol === "file:"
        ? "https://lamezia-trasparente.pages.dev/atlante-territoriale/"
        : location.origin + location.pathname) + linkTo(v);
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
        <a href="?tema=casa">Torna alle zone OMI</a>
      </section>
    );
  return (
    <div className="atlas-explorer hm vr-root" ref={container}>
      <header className="hm-head">
        <AtlasSwitcher edition="housing" />
        <a className="hm-icon vr-atlas" href="?tema=casa">
          <ArrowLeft size={16} />
          Atlante
        </a>
        <button
          className="hm-icon"
          aria-label="Copia link al confronto"
          onClick={share}
        >
          <Copy size={16} />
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
            <h1>Variazioni dei prezzi per microarea</h1>
            <p>
              Agenzia Entrate - OMI · Abitazioni civili in stato normale ·{" "}
              {friendly(v)}
            </p>
          </div>
          <div className="hm-group">
            {(["sale", "rent"] as const).map((x) => (
              <button
                key={x}
                aria-pressed={metric === x}
                onClick={() => patch({ metric: x })}
              >
                {x === "sale" ? "Vendite" : "Affitti"}
              </button>
            ))}
          </div>
        </div>
        <div className="vr-controls">
          <div className="hm-group">
            {levels.map((k) => (
              <button
                key={k}
                aria-pressed={layer === k}
                onClick={() => choose(k, "")}
              >
                {layers[k]}
              </button>
            ))}
          </div>
          <Finder rows={rows} v={v} choose={choose} key={layer + id} />
          <button
            className="hm-icon"
            aria-pressed={real}
            onClick={() => patch({ real: !real })}
          >
            {real ? "Euro 2025" : "Euro correnti"} ⇄
          </button>
        </div>
        <div className="vr-period">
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
          <span className="vr-explain">
            {r && comparisons.some((x) => x?.changed)
              ? "* Almeno un civico cambia zona OMI"
              : "Variazioni cumulate · S1 e S2 indicano i semestri"}
          </span>
        </div>
      </div>
      <div className="hm-layout">
        <div className="hm-left">
          <ChangeMap
            layer={layer}
            active={id}
            rows={byId}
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
              <Card r={r} v={v} choose={choose} />
            </>
          ) : (
            <Overview rows={rows} v={v} choose={choose} />
          )}
        </aside>
      </div>
      <div className="vr-wrap vr-source">
        I valori derivano dal punto medio fra minimo e massimo OMI.{" "}
        {layer !== "zone" && "Ogni civico abbinato ha lo stesso peso. "}Le
        variazioni descrivono le quotazioni di zona, senza misurare i prezzi
        degli atti di vendita o dei singoli immobili.
      </div>
      <Grid
        v={v}
        rows={rows}
        choose={choose}
        key={layer + start + "-" + end + metric + real}
      />
      <details className="hm-bottom vr-method">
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
          <b>Vie, sezioni e fogli.</b> Per ognuno dei{" "}
          {fmt(panel.audit.civicsJoined)} civici abbinati a Lamezia si
          ricostruisce la zona di ciascun semestre. Le due medie usano solo i
          medesimi accessi confrontabili. Occorrono almeno tre civici e il 95%
          degli accessi abbinati all’area. Il grafico si interrompe se manca un
          dato per il gruppo. Lo stradario è fisso al 1° dicembre 2026 e include
          accessi non residenziali. I civici non misurano il numero di case né
          di vendite.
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
        </p>
        <p>
          <a href="https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/index.htm">
            Agenzia Entrate - OMI
          </a>{" "}
          ·{" "}
          <a href="https://app.zornade.com/api/quotazioni-omi/">
            Dati elaborati da Zornade
          </a>{" "}
          ·{" "}
          <a href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/geo/casa/VARIAZIONI.md">
            Metodo, fonti e limiti
          </a>
        </p>
      </details>
    </div>
  );
}
