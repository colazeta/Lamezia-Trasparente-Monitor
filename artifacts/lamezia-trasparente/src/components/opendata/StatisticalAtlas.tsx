import { SectionMap } from "./SectionMap";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  pop,
  air,
  weather,
  marrow,
  census,
  fuel,
  topics,
  getSeries,
  ages,
  residentsSeries,
  fmt,
  share,
  rate,
  sign,
  dateLabel,
  type Series,
  type Point,
} from "./series";
import { Skyline } from "./Skyline";
import { AtlasPlot } from "./AtlasPlot";
import "./statistical-atlas.css";

function AgeBands() {
  const [sex, set] = useState<"total" | "male" | "female">("total");
  return (
    <>
      <div className="sa-line">
        <h2>Età e sesso</h2>
        <small>ISTAT · 1° gen {ages.year}</small>
      </div>
      <div className="sa-tabs">
        {(["total", "male", "female"] as const).map((s, i) => (
          <button
            type="button"
            aria-pressed={sex === s}
            key={s}
            onClick={() => set(s)}
          >
            {["Tutti", "Maschi", "Femmine"][i]}
          </button>
        ))}
      </div>
      <div className="sa-band">
        {ages.bands.map((b) => (
          <i key={b.label} style={{ flex: b[sex] }} />
        ))}
      </div>
      {ages.bands.map((b) => (
        <details key={b.label}>
          <summary>
            <span>{b.label} anni</span>
            <b>{fmt(b[sex])}</b>
            <small>{share(b[sex], ages.counts[sex])}</small>
          </summary>
          <p>
            Maschi {fmt(b.male)} · Femmine {fmt(b.female)}
          </p>
        </details>
      ))}
    </>
  );
}
function DataTable({
  series,
  rows,
  id,
}: {
  series: Series;
  rows: Point[];
  id: string;
}) {
  const columns = [
    id === census ? "Sezione" : series.category ? "Categoria" : "Periodo",
    ...series.fields,
  ];
  const previous = rows.some((r) => r.previous);
  if (previous)
    columns.push(
      ...series.fields.map(
        (f) => f + (id === census ? " 2021" : " anno precedente"),
      ),
    );
  const data = rows.map((r) => [
    r.label,
    ...r.values,
    ...(previous ? series.fields.map((_, j) => r.previous?.[j]) : []),
  ]);
  function download() {
    const csv = id === air
      ? [[...columns, "Fonte"], ...data.map(row => [...row, series.source])]
      : [columns, ...data];
    const content = csv
      .map((row) =>
        row
          .map((cell) => '"' + String(cell ?? "").replaceAll('"', '""') + '"')
          .join(","),
      )
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([content], { type: "text/csv;charset=utf-8" }),
    );
    a.download = id + "-" + rows[0]?.label + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  return (
    <details className="sa-table">
      <summary>Tabella e CSV · {rows.length} righe</summary>
      <div tabIndex={0} role="region" aria-label="Valori del grafico">
        <table>
          <caption>
            {series.source}
            {id === census ? " · 2023 e 2021" : ""}
          </caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((r, j) => (
              <tr key={j}>
                {r.map((v, k) => (
                  <td key={k}>{typeof v === "string" ? v : fmt(v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button onClick={download}>Scarica selezione CSV</button>
    </details>
  );
}
type Props = {
  catalog: { id: string; label: string }[];
  open: (id: string) => void;
};
export default function StatisticalAtlas({ catalog, open }: Props) {
  const [id, setId] = useState(pop),
    [loaded, setLoaded] = useState<{ id: string; s: Series } | null>({
      id: pop,
      s: residentsSeries,
    }),
    [error, fail] = useState(false),
    [retry, again] = useState(0);
  const [period, setPeriod] = useState(""),
    [point, pick] = useState(-1),
    [field, setField] = useState(0),
    [base, setBase] = useState(""),
    [both, setBoth] = useState(true),
    [code, search] = useState("");
  useEffect(() => {
    let active = true;
    fail(false);
    getSeries(id)
      .then((s) => {
        if (active) setLoaded({ id, s });
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [id, retry]);
  const change = (key: string) => {
    if (id === key) return;
    setId(key);
    pick(-1);
    setPeriod("");
    setField(0);
    setBase("");
    search("");
    fail(false);
  };
  const series = loaded?.id === id ? loaded.s : null;
  const names = ["Popolazione", "Aeroporto", "Clima"];
  const len = id === air ? 4 : id === weather || id === fuel ? 7 : 0;
  const periods = len
    ? [...new Set(series?.rows.map((r) => r.label.slice(0, len)))].reverse()
    : [];
  const selected = period || periods[0];
  const rows = (series?.rows ?? []).filter((r) =>
    id === census
      ? r.label.includes(code) &&
        (!both || (r.values[field] != null && r.previous?.[field] != null))
      : !len || r.label.startsWith(selected!),
  );
  const index =
    point >= 0 && point < rows.length
      ? point
      : id === marrow
        ? Math.max(
            0,
            rows.findIndex((r) => r.label === "Calabria"),
          )
        : series?.category
          ? 0
          : rows.length - 1;
  const r = rows[index],
    v = r?.values[field];
  const ref =
    id === pop
      ? (rows.find((p) => p.label === base) ?? rows[index - 1])
      : undefined;
  const prior = ref?.values[0] ?? r?.previous?.[field];
  const gap =
    r && id === air && r.values.slice(0, 4).every((n) => n != null)
      ? r.values[0]! - r.values[1]! - r.values[2]! - r.values[3]!
      : null;
  const top = topics.indexOf(id);
  const selectPoint = (n: number) => {
    pick(n);
    if (rows[n]?.label === base) setBase("");
  };
  const title = catalog.find((c) => c.id === id)?.label ?? "Carburanti";
  const max = Math.max(1, ...rows.map((p) => p.values[field] ?? 0));
  const sum = rows.reduce((n, p) => n + (p.values[field] ?? 0), 0);
  const hasShare =
    series?.category && !(series.projects && field === 4) &&
    ![census, marrow, "beni-confiscati-lamezia-documentati"].includes(id);
  const next = (i: number) => {
    setField(i);
    if (id === census) pick(0);
  };
  return (
    <section
      className="sa"
      data-kind={id === air ? "air" : "other"}
      aria-label="Atlante statistico"
    >
      <div className="sa-main">
        <div className="sa-line">
          <h1>Open Data</h1>
          <select
            aria-label="Indicatore dell’Atlante"
            value={id}
            onChange={(e) => change(e.target.value)}
          >
            {topics.map((key, i) => (
              <option key={key} value={key}>
                {names[i] ??
                  catalog.find((c) => c.id === key)?.label ??
                  "Carburanti"}
              </option>
            ))}
          </select>
        </div>
        <div className="sa-tabs">
          {names.map((l, i) => (
            <button
              key={l}
              aria-pressed={top === i}
              onClick={() => change(topics[i]!)}
            >
              {l}
            </button>
          ))}
        </div>
        {!series ? (
          error ? (
            <button onClick={() => again(retry + 1)}>
              Dati non disponibili · Riprova
            </button>
          ) : (
            <p role="status">Caricamento serie…</p>
          )
        ) : (
          <>
            {top > 2 && <h2>{title}</h2>}
            {len > 0 && (
              <select
                aria-label="Periodo della serie"
                value={selected}
                onChange={(e) => {
                  setPeriod(e.target.value);
                  pick(-1);
                }}
              >
                {periods.map((p) => (
                  <option key={p} value={p}>
                    {dateLabel(p)}
                  </option>
                ))}
              </select>
            )}
            {id === census && (
              <>
                <label>
                  Codice sezione{" "}
                  <input
                    value={code}
                    inputMode="numeric"
                    onChange={(e) => {
                      search(e.target.value.replace(/\D/g, ""));
                      pick(0);
                    }}
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={both}
                    onChange={(e) => {
                      setBoth(e.target.checked);
                      pick(0);
                    }}
                  />{" "}
                  Solo confrontabili · {rows.length}
                </label>
              </>
            )}
            {r ? (
              <>
                <div className="sa-value" aria-live="polite">
                  {top < 3 && <Skyline air={id === air} />}
                  <small>
                    {series.fields[field]} · {dateLabel(r.label)}
                  </small>
                  <output>{fmt(v)}</output>
                  {prior != null && v != null ? (
                    <p>
                      {rate(v, prior)} · {sign(v - prior)} su{" "}
                      {ref?.label ??
                        (id === census
                          ? "2021"
                          : dateLabel(
                              +r.label.slice(0, 4) - 1 + r.label.slice(4),
                            ))}
                    </p>
                  ) : id === weather && r.values[4] != null ? (
                    <p>{sign(r.values[4])} °C sulla normale 1991–2020</p>
                  ) : hasShare ? (
                    <p>{share(v, sum)} della selezione</p>
                  ) : id === air ? (
                    <p>Confronto non disponibile</p>
                  ) : null}
                </div>
                {id === census && <SectionMap {...{rows, field, index, pick}} />}
                {series.category ? (
                  <div className="sa-bars">
                    {rows.map((p, j) => (
                      <button
                        key={p.label}
                        aria-pressed={j === index}
                        onClick={() => pick(j)}
                      >
                        <span>{p.label}</span>
                        <b>{fmt(p.values[field])}</b>
                        <i
                          style={{
                            width: (100 * (p.values[field] ?? 0)) / max + "%",
                          }}
                        />
                      </button>
                    ))}
                  </div>
                ) : (
                  <AtlasPlot
                    {...{ id, rows, index, field }}
                    pick={selectPoint}
                  />
                )}
                {id === pop && (
                  <label>
                    Confronta con{" "}
                    <select
                      aria-label="Anno di confronto"
                      value={base}
                      onChange={(e) => setBase(e.target.value)}
                    >
                      <option value="">Anno precedente</option>
                      {rows
                        .filter((p) => p.label !== r.label)
                        .map((p) => (
                          <option key={p.label}>{p.label}</option>
                        ))}
                    </select>
                  </label>
                )}
              </>
            ) : (
              <p role="status">Nessun dato per questa selezione.</p>
            )}
          </>
        )}
        <div className="sa-line sa-source">
          <small>{series?.source}</small>
          {id === fuel ? (
            <Link href="/opendata/carburanti">Distributori e mappa →</Link>
          ) : (
            <button id="atlas-more" onClick={() => open(id)}>
              {id === pop ? "Piramide e bilancio demografico →" : "Approfondisci →"}
            </button>
          )}
        </div>
      </div>
      <div className="sa-side">
        {series && (
          <>
            {id === pop ? (
              <>
                <AgeBands />
                {r?.label !== String(ages.year) && (
                  <p>
                    La struttura per età si riferisce al {ages.year},
                    indipendentemente dall’anno selezionato.
                  </p>
                )}
                <button className="sa-link" onClick={() => change(census)}>
                  Sezioni di censimento · 2021 e 2023 →
                </button>
              </>
            ) : (
              r && (
                <>
                  <div className="sa-line">
                    <h3>
                      {id === air
                        ? "Traffico aereo"
                        : id === weather
                          ? "Temperature"
                          : id === census
                            ? "Sezione"
                            : title}
                    </h3>
                    <small>{dateLabel(r.label)}</small>
                  </div>
                  {id === air && !!r.values[0] && (
                    <div className="sa-band">
                      {[1, 2].map((j) => (
                        <i
                          key={j}
                          style={{
                            width:
                              (100 * (r.values[j] ?? 0)) / r.values[0]! + "%",
                          }}
                        />
                      ))}
                    </div>
                  )}
                  {series.fields.map((f, j) => {
                    const n = r.values[j],
                      prev = r.previous?.[j];
                    return (
                      <button
                        key={f}
                        className="sa-measure"
                        aria-pressed={j === field}
                        onClick={() => next(j)}
                      >
                        <span>
                          {f}
                          <small>
                            {id === air && j >= 1 && j <= 3
                              ? share(n, r.values[0]) + " del totale · "
                              : ""}
                            {id === air
                              ? rate(n, prev) +
                                " su " +
                                (+r.label.slice(0, 4) - 1)
                              : id === census
                                ? "2021 · " + fmt(prev)
                                : ""}
                          </small>
                        </span>
                        <b>{fmt(n)}</b>
                      </button>
                    );
                  })}
                  {gap != null && gap !== 0 && (
                    <p>
                      Totale meno nazionali, internazionali e transiti ·{" "}
                      {sign(gap)} passeggeri.
                    </p>
                  )}
                  {id === weather &&
                    r.values[1] != null &&
                    r.values[2] != null && (
                      <p>
                        Escursione termica ·{" "}
                        {fmt(+(r.values[2] - r.values[1]).toFixed(1))} °C
                      </p>
                    )}
                  {id === "lamezia-foreign-residents-age-sex" && (
                    <button className="sa-link" onClick={() => open(pop)}>Cittadinanze nella scheda demografica →</button>
                  )}
                  {series.projects?.get(r.label)?.map((p,i) => (
                    <details key={i} style={{overflowWrap:"anywhere"}}>
                      <summary>{p.title}</summary>
                      <p>Importo comunale · {fmt(p.amount)} €</p>
                      <p>Pagamenti PNRR · {fmt(p.paid)} € su {fmt(p.funded)} €</p>
                      {p.cup && <Link href={"/pnrr/" + encodeURIComponent(p.cup.trim().toUpperCase())}>CUP {p.cup} →</Link>}
                    </details>
                  ))}
                  {id === marrow && (
                    <p>
                      {field === 0
                        ? "Nuovi iscritti per 10.000 residenti di 18–35 anni."
                        : "Prime donazioni per 10.000 donatori selezionabili."}{" "}
                      Italia · {fmt(rows.at(-1)?.values[field])}
                    </p>
                  )}
                </>
              )
            )}
            <p>{series.note}</p>
            {rows.length > 0 && (
              <DataTable series={series} rows={rows} id={id} />
            )}
          </>
        )}
      </div>
    </section>
  );
}
