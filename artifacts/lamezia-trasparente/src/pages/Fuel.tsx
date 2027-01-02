import { useState, useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import "./fuel.css";
import { fuelYearCoverage } from "../lib/fuelYearCoverage";
type Row = [
  string,
  string,
  string,
  number | null,
  number | null,
  number,
  string,
];
type Days = Record<string, Record<string, [number, number, Row[]]>>;
const fmt = (v: number) => v.toFixed(3).replace(".", ",");
const stamp = (d: string) => d.split("-").reverse().join("/");
export const median = (r: Row[]) =>
  (r[Math.floor(r.length / 2)]![5] + r[Math.floor((r.length - 1) / 2)]![5]) / 2;
export async function read(name: string): Promise<Days> {
  const response = await fetch("/fuel/" + name + ".bin", { cache: "no-cache" });
  if (!response.ok) throw Error(name);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const stream = new Blob([bytes]).stream();
  return new Response(
    bytes[0] === 31
      ? stream.pipeThrough(new DecompressionStream("gzip"))
      : stream,
  ).json();
}
function MapView({ rows, open }: { rows: Row[]; open: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stopped = false,
      map: import("leaflet").Map | undefined;
    void import("leaflet").then((L) => {
      if (stopped || !ref.current) return;
      const m = (map = L.map(ref.current, {
        scrollWheelZoom: false,
        zoomAnimation: false,
      }).setView([38.96, 16.3], 11));
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(m);
      const coords: [number, number][] = [];
      for (const [id, name, address, x, y, p] of rows) {
        if (!x || !y) continue;
        coords.push([x, y]);
        const button = document.createElement("button");
        button.textContent = name + " · " + address + " · " + fmt(p) + " €/l →";
        button.onclick = () => open(id);
        L.circleMarker([x, y], {
          radius: 8,
          color: "white",
          weight: 2,
          fillOpacity: 1,
          fillColor:
            p === rows[0]![5] ? "var(--fuel-vermillion)" : "var(--fuel-accent)",
        })
          .addTo(m)
          .bindPopup(button);
      }
      if (coords.length)
        m.fitBounds(coords, { padding: [22, 22], maxZoom: 15, animate: false });
    });
    return () => {
      stopped = true;
      map?.remove();
    };
  }, [rows, open]);
  return (
    <>
      <div id="map" ref={ref} />
      <small>
        {rows.filter((r) => r[3]).length} impianti geolocalizzati · In rosso il
        minimo
      </small>
    </>
  );
}
type Sources = Record<string, string>;
function save(
  data: Days,
  sources: Sources,
  n: number,
  date: string,
  year: string,
) {
  const lines = [
    n
      ? "data,prodotto_modalita,impianti,minimo,mediana,massimo,mediana_cz,mediana_calabria,fonte"
      : "data,id_mimit,prodotto_modalita,euro_litro,comunicazione,bandiera,indirizzo,lat,lon,fonte",
  ];
  const points = new Map();
  for (const d of Object.keys(data).sort())
    for (const [k, [cz, cal, r]] of Object.entries(data[d]!)) {
      if (n === 1) {
        lines.push(
          [
            d,
            k,
            r.length,
            r[0]![5],
            median(r),
            r.at(-1)![5],
            cz,
            cal,
            sources[d],
          ].join(","),
        );
        continue;
      }
      for (const [id, name, address, lat, lon, p, time] of r) {
        if (n === 2) {
          if (d === date && lat && lon)
            points.set(id, {
              type: "Feature",
              geometry: { type: "Point", coordinates: [lon, lat] },
              properties: { id, name, address, date, fonte: sources[d] },
            });
        } else
          lines.push(
            [d, id, k, p, time, name, address, lat, lon, sources[d]]
              .map(
                (v) =>
                  '"' +
                  String(v ?? "")
                    .replace(/^([=+@-])/, "'$1")
                    .replaceAll('"', '""') +
                  '"',
              )
              .join(","),
          );
      }
    }
  const link = document.createElement("a");
  link.download =
    "Lamezia-" +
    [
      "prezzi-" + year + ".csv",
      "mediane-" + year + ".csv",
      "impianti-" + date + ".geojson",
    ][n];
  link.href = URL.createObjectURL(
    new Blob(
      [
        n === 2
          ? JSON.stringify({
              type: "FeatureCollection",
              features: [...points.values()],
            })
          : lines.join("\r\n"),
      ],
      { type: n === 2 ? "application/geo+json" : "text/csv" },
    ),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
export function Fuel() {
  const [index, setIndex] = useState<string[]>([]),
    [sources, setSources] = useState<Sources>({}),
    [withApi, setWithApi] = useState(false),
    [hasApi, setHasApi] = useState(false),
    [year, Y] = useState(""),
    [data, D] = useState<Days>({}),
    [error, E] = useState(false);
  const [tab, T] = useState(0),
    [fuel, F] = useState("Benzina"),
    [mode, M] = useState("self"),
    [date, A] = useState(""),
    [month, H] = useState(""),
    [id, I] = useState(""),
    [query, Q] = useState("");
  useEffect(() => {
    fetch("/fuel/index.json", { cache: "no-cache" })
      .then((r) => r.json())
      .then((names: string[]) => {
        setIndex(names);
        Y(names.at(-1)!.slice(0, 4));
      })
      .catch(() => E(true));
  }, []);
  useEffect(() => {
    if (!year) return;
    let active = true;
    D({});
    E(false);
    A("");
    H("");
    const names = index.filter((n) => n.startsWith(year));
    Promise.all(names.map(read))
      .then((parts) => {
        if (!active) return;
        const result: Days = {},
          origins: Sources = {};
        parts.forEach((part, i) => {
          const source =
            names[i] === "2026_0api"
              ? "API Osservaprezzi via Pieno Giusto"
              : names[i] === "2026_0"
                ? "MIMIT via benzina-data"
                : "MIMIT";
          for (const [d, values] of Object.entries(part)) {
            if (d.startsWith(year)) {
              result[d] = values;
              origins[d] = source;
            }
          }
        });
        const extra = Object.keys(origins).filter((d) =>
          origins[d]!.startsWith("API"),
        );
        setHasApi(extra.length > 0);
        if (!withApi) for (const d of extra) delete result[d];
        setSources(origins);
        D(result);
      })
      .catch(() => {
        if (active) E(true);
      });
    return () => {
      active = false;
    };
  }, [year, index, withApi]);
  const coverage = fuelYearCoverage(year, Object.keys(data));
  const key = fuel + " " + mode,
    dates = Object.keys(data)
      .filter((d) => data[d]![key])
      .sort();
  const ds = dates.filter((d) => !month || d.slice(5, 7) === month);
  const day = ds.includes(date) ? date : (ds.at(-1) ?? "");
  const rows = (d: string) => data[d]![key]![2],
    r = day ? rows(day) : [];
  const station = (d: string) => rows(d).find((a) => a[0] === id);
  const selected = ds.map(station).filter(Boolean);
  const current = stationOrNull();
  function stationOrNull() {
    return day && id ? (station(day) ?? selected.at(-1)) : null;
  }
  const price = (d: string) => (id ? station(d)?.[5] : rows(d)[0]![5]);
  const gaps = ds.flatMap((d, i) => {
    const prev = ds[i - 1];
    if (!prev || Date.parse(d) - Date.parse(prev) <= 86400000) return [];
    const start = new Date(Date.parse(prev) + 86400000)
      .toISOString()
      .slice(0, 10);
    const end = new Date(Date.parse(d) - 86400000).toISOString().slice(0, 10);
    return [start === end ? stamp(start) : stamp(start) + " – " + stamp(end)];
  });
  const list = r.filter((a) =>
    a.slice(0, 3).join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  const years = [
    ...new Set(index.filter((n) => n.length > 4).map((n) => n.slice(0, 4))),
  ]
    .sort()
    .reverse();
  function graph() {
    const vals = ds.flatMap((d) => [
      price(d) ?? median(rows(d)),
      median(rows(d)),
    ]);
    const lo = Math.min(...vals),
      hi = Math.max(...vals),
      start = Date.parse(ds[0]!);
    const x = (d: string) =>
        6 +
        (276 * (Date.parse(d) - start)) / (Date.parse(ds.at(-1)!) - start || 1),
      y = (v: number) => 129 - (113 * (v - lo)) / (hi - lo || 1);
    const label = id ? "Impianto" : "Minimo";
    return (
      <div className="panel">
        <div className="line">
          <span className="cap">
            {label} · {stamp(day)}
          </span>
          <select
            aria-label="Periodo"
            value={month}
            onChange={(e) => {
              H(e.target.value);
              A("");
            }}
          >
            <option value="">Anno intero</option>
            {[...new Set(dates.map((d) => d.slice(5, 7)))].map((m) => (
              <option key={m} value={m}>
                {new Date(2020, +m - 1, 1).toLocaleString("it", {
                  month: "long",
                })}
              </option>
            ))}
          </select>
        </div>
        <div className="line">
          <div className="big">
            {price(day) ? fmt(price(day)!) : "n.d."} <i>€/l</i>
          </div>
          <small>Mediana {fmt(median(r))}</small>
        </div>
        <svg
          className="chart"
          viewBox="0 0 336 164"
          fill="var(--fuel-chart-label)"
          fontSize="11"
        >
          {[...new Set([lo, (hi + lo) / 2, hi])].map((v) => (
            <g key={v}>
              <path d={"M6 " + y(v) + "H283"} stroke="var(--fuel-chart-grid)" />
              <text x="332" y={y(v) + 4} textAnchor="end">
                {fmt(v)}
              </text>
            </g>
          ))}
          {["var(--fuel-median)", "var(--fuel-minimum)"].map((color, k) => {
            let path = "",
              last = 0;
            const dots = ds.map((d, i) => {
              const v = k ? price(d) : median(rows(d));
              if (v == null) return null;
              const first = Date.parse(d) - last !== 86400000;
              last = Date.parse(d);
              path += (first ? "M" : "L") + x(d) + " " + y(v);
              return first || d === day || i === ds.length - 1 ? (
                <circle
                  key={d}
                  cx={x(d)}
                  cy={y(v)}
                  r={d === day ? 4 : 2}
                  fill={color}
                />
              ) : null;
            });
            return (
              <g key={color}>
                <path
                  d={path}
                  fill="none"
                  stroke={color}
                  strokeWidth={k ? 2.5 : 1.8}
                  strokeDasharray={k ? undefined : "4 3"}
                />
                {dots}
              </g>
            );
          })}
          {[
            ...new Set([ds[0]!, ds[Math.floor(ds.length / 2)]!, ds.at(-1)!]),
          ].map((d, i) => (
            <text key={d} x={x(d)} y="151" textAnchor={i ? "middle" : "start"}>
              {stamp(d).slice(0, 5)}
            </text>
          ))}
        </svg>
        <input
          aria-label="Giorno rilevato"
          type="range"
          min={0}
          max={ds.length - 1}
          value={ds.indexOf(day)}
          onChange={(e) => A(ds[+e.target.value]!)}
        />
        <div className="legend">
          <span>{label}</span>
          <span>Mediana comunale</span>
        </div>
      </div>
    );
  }
  return (
    <div className="fuel">
      <header>
        <a href="/opendata">← Open Data</a>
        <select
          aria-label="Anno"
          value={year}
          onChange={(e) => Y(e.target.value)}
        >
          {years.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </header>
      <div className="hero">
        <div className="wrap">
          <div className="cap">Lamezia Terme</div>
          <h1>Carburanti</h1>
          <small className="year-coverage">
            {year}
            {coverage && coverage.observed > 0 && (
              <>
                {` · ${coverage.observed}/${coverage.elapsed} giorni in archivio`}
                {coverage.current && ` al ${stamp(coverage.through)}`}
              </>
            )}
          </small>
          <svg className="pump" viewBox="0 0 130 145" aria-hidden="true">
            <circle cx="67" cy="82" r="60" fill="var(--fuel-sun)" />
            <path
              d="M75 69 Q95 70 95 93V110 Q95 125 106 120 Q113 118 110 93L108 54L95 36"
              stroke="var(--fuel-ink)"
              strokeWidth="5"
              fill="none"
            />
            <path fill="var(--fuel-ink)" d="M105 48l8 6v18l-10-5-3-15z" />
            <rect
              x="21"
              y="23"
              width="65"
              height="130"
              rx="9"
              fill="var(--fuel-rust)"
            />
            <rect
              x="26"
              y="23"
              width="58"
              height="130"
              rx="7"
              fill="var(--fuel-pump)"
            />
            <rect
              x="32"
              y="31"
              width="46"
              height="36"
              rx="4"
              fill="var(--fuel-ink)"
            />
            <rect
              x="36"
              y="35"
              width="38"
              height="26"
              rx="2"
              fill="var(--fuel-dial)"
            />
            <path
              d="M41 54a14 14 0 0 1 28 0"
              fill="none"
              stroke="var(--fuel-ink)"
              strokeWidth="2"
            />
            <path
              d="M55 54l8-10"
              stroke="var(--fuel-vermillion)"
              strokeWidth="3"
            />
            <circle cx="55" cy="54" r="3" fill="var(--fuel-ink)" />
            <path
              d="M21 75h65M21 80h65"
              stroke="var(--fuel-light)"
              strokeWidth="2"
            />
            <path d="M55 91q-22 25 0 28q22-3 0-28" fill="var(--fuel-light)" />
            <path d="M15 135h78v10H15z" fill="var(--fuel-ink)" />
          </svg>
        </div>
      </div>
      <div className="body">
        <nav>
          {["Andamento", "Impianti", "Mappa", "Dataset"].map((v, i) => (
            <button
              key={v}
              className={tab === i ? "on" : ""}
              onClick={() => {
                T(i);
                I("");
                Q("");
              }}
            >
              {v}
            </button>
          ))}
        </nav>
        {hasApi && year === "2026" && (
          <div className="note">
            <label className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={withApi}
                onChange={(e) => setWithApi(e.target.checked)}
              />{" "}
              Includi rilevazioni API integrative
            </label>
            {withApi && (
              <p>
                Orario variabile e anagrafica ricostruita. Le rilevazioni API
                entrano anche nei download.
              </p>
            )}
          </div>
        )}
        <div className="filters">
          {["Benzina", "Gasolio", "GPL"].map((f) => (
            <button
              key={f}
              className={fuel === f ? "on" : ""}
              onClick={() => {
                F(f);
                M(f === "GPL" ? "servito" : "self");
                H("");
              }}
            >
              {f}
            </button>
          ))}
          <select
            aria-label="Modalità"
            value={mode}
            onChange={(e) => {
              M(e.target.value);
              H("");
            }}
          >
            <option value="self">Self</option>
            <option value="servito">Servito</option>
          </select>
        </div>
        {day && sources[day] !== "MIMIT" && (
          <p className="note">
            {stamp(day)} · {sources[day]}
          </p>
        )}
        {id && (
          <button className="go" onClick={() => I("")}>
            ← Torna al confronto · MIMIT {id}
          </button>
        )}
        {error ? (
          <p role="alert">
            Archivio non disponibile.{" "}
            <button onClick={() => location.reload()}>Riprova</button>
          </p>
        ) : !day ? (
          <p>
            {Object.keys(data).length
              ? "Nessun prezzo per questa selezione."
              : "Caricamento…"}
          </p>
        ) : (
          <>
            {tab !== 0 && !id && (
              <div className="line title">
                <h2>
                  {tab === 3 ? "Scarica i dati" : r.length + " distributori"}
                </h2>
                <select
                  aria-label="Rilevazione"
                  className="date"
                  value={day}
                  onChange={(e) => {
                    A(e.target.value);
                    H("");
                  }}
                >
                  {dates
                    .slice()
                    .reverse()
                    .map((d) => (
                      <option key={d} value={d}>
                        {stamp(d)}
                      </option>
                    ))}
                </select>
              </div>
            )}
            {tab === 0 || id ? (
              <>
                <div className="grid">
                  <div>
                    {graph()}
                    <p className="note">
                      {ds.length} giorni rilevati · Le interruzioni indicano
                      dati mancanti.
                      {gaps.length > 0 && (
                        <>
                          <br />
                          Senza dati comunali nel periodo selezionato ·{" "}
                          {gaps.join(", ")}
                        </>
                      )}
                    </p>
                  </div>
                  <div>
                    {id ? (
                      <>
                        <h2>{current?.[1] ?? "Impianto " + id}</h2>
                        {current?.[2]}
                        <p>
                          {selected.length ? (
                            <>
                              Minimo in città in{" "}
                              <b>
                                {
                                  ds.filter((d) => price(d) === rows(d)[0]![5])
                                    .length
                                }{" "}
                                giorni su {selected.length}
                              </b>
                              , inclusi i pari merito.
                            </>
                          ) : (
                            "Nessuna rilevazione nel periodo."
                          )}
                        </p>
                        {station(day) && (
                          <small>
                            {sources[day]?.startsWith("API")
                              ? "Data riportata dal servizio"
                              : "Comunicazione del"}{" "}
                            {stamp(station(day)![6].slice(0, 10))} alle{" "}
                            {station(day)![6].slice(11)}
                          </small>
                        )}
                      </>
                    ) : (
                      <div className="summary">
                        {[r[0]![5], median(r), r.at(-1)![5]].map((v, i) => (
                          <div key={i}>
                            <small>{["Minimo", "Mediana", "Massimo"][i]}</small>
                            <strong>{fmt(v)}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                    <h2>Mediane a confronto</h2>
                    {[median(r), data[day]![key]![0], data[day]![key]![1]].map(
                      (v, i) => (
                        <div className="line compare" key={i}>
                          {["Lamezia", "Provincia di CZ", "Calabria"][i]}
                          <b>{fmt(v)} €/l</b>
                        </div>
                      ),
                    )}
                    <button
                      className="go"
                      onClick={() => {
                        T(1);
                        I("");
                        Q("");
                      }}
                    >
                      Confronta {r.length} distributori →
                    </button>
                  </div>
                </div>
                <details>
                  <summary>Tabella giornaliera · €/l</summary>
                  <div className="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Data</th>
                          <th>{id ? "Impianto" : "Minimo"}</th>
                          <th>Mediana</th>
                          <th>Max</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ds
                          .slice()
                          .reverse()
                          .map((d) => (
                            <tr key={d}>
                              <td>{stamp(d)}</td>
                              <td>{price(d) ? fmt(price(d)!) : "—"}</td>
                              <td>{fmt(median(rows(d)))}</td>
                              <td>{fmt(rows(d).at(-1)![5])}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </>
            ) : tab === 1 ? (
              <>
                <input
                  className="search"
                  placeholder="Cerca insegna, via o codice"
                  aria-label="Cerca distributore"
                  value={query}
                  onChange={(e) => Q(e.target.value)}
                />
                {list.map((a) => (
                  <button
                    className="row"
                    key={a[0]}
                    onClick={() => {
                      I(a[0]);
                      window.scrollTo(0, 0);
                    }}
                  >
                    <span>
                      {a[1]}
                      <small>{a[2]}</small>
                    </span>
                    <b>{fmt(a[5])} €</b>
                    <em>→</em>
                  </button>
                ))}
                {!list.length && "Nessun impianto trovato"}
              </>
            ) : tab === 2 ? (
              <MapView rows={r} open={I} />
            ) : (
              <>
                <p className="note">
                  I CSV includono tutti i prodotti del {year}. Il GeoJSON
                  comprende gli impianti geolocalizzati nella data scelta.
                </p>
                {[
                  "Prezzi per impianto",
                  "Statistiche giornaliere",
                  "Impianti con prezzi",
                ].map((l, i) => (
                  <button
                    key={l}
                    className="row"
                    onClick={() => save(data, sources, i, day, year)}
                  >
                    {l}
                    <em>{i === 2 ? "GeoJSON" : "CSV"} ↓</em>
                  </button>
                ))}
              </>
            )}
          </>
        )}
        <footer>
          Fonte ·{" "}
          <a href="https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-archivio-prezzi">
            Archivio MIMIT ↗
          </a>{" "}
          · IODL 2.0
          <details>
            <summary>Copertura e metodo</summary>
            Il conteggio annuale riguarda tutti i carburanti e le fonti selezionate.
            Per l’anno corrente il denominatore è il numero di giorni civili trascorsi, non l’intero anno.
            Prezzi in euro al litro
            comunicati fino a otto giorni prima. Una riga per codice MIMIT,
            giorno, prodotto e modalità. Esclusi i prodotti premium. Mediane
            senza pesi per volume. Provincia e regione includono Lamezia. La
            copertura varia nel tempo. Per il quarto trimestre 2026 usiamo anche
            copie MIMIT di{" "}
            <a href="https://github.com/LucaDDDD/benzina-data">benzina-data</a>.
            Le rilevazioni facoltative di{" "}
            <a href="https://github.com/francesco-cerulli/pieno-giusto">
              Pieno Giusto
            </a>{" "}
            provengono dall’API Osservaprezzi, con impianti invariati nelle due
            anagrafiche disponibili ai lati del periodo. L’orario può differire
            dalle ore 8. Il trimestre ministeriale ha precedenza su entrambe le
            integrazioni. Indirizzi e coordinate indicativi.
          </details>
        </footer>
      </div>
    </div>
  );
}
