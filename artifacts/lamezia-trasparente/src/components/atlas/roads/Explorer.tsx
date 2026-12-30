import { nomiZone, zoneInOrdine } from "@/lib/zoneCitta";
import { ArchivePlaces } from "@/components/ArchivePlaces";
import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUpRight, Download, Search, X } from "lucide-react";
import { AtlasSwitcher } from "../AtlasShell";
import { RoadMap } from "./RoadMap";
import {
  areas,
  asOf,
  canMap,
  caution,
  coverage,
  csv,
  hours,
  locate,
  locations,
  municipality,
  outcome,
  outcomes,
  outlets,
  reports,
  selectReports,
  selectSegments,
  inZone,
  zonesOf,
  sources,
  states,
  sum,
} from "./model";
import "./roads.css";

const modes = {
  news: "Cronaca locale",
  aci: "Tratti ACI",
  time: "Orari ACI",
  town: "Comune ISTAT",
};
type Mode = keyof typeof modes;
const bands = ["0-6", "6-9", "10-13", "14-17", "18-20", "21-24"];
const roads = ["A2", "SS 18", "SS 280"];
const months = "gen feb mar apr mag giu lug ago set ott nov dic".split(" ");
const date = (month: string) =>
  months[Number(month.slice(5)) - 1] + " " + month.slice(0, 4);
const lis = (code: string, year: string) =>
  "https://lis.services.aci.it/localizzato/tratta/" +
  (year || "2025") +
  "/" +
  code +
  "/18/079";
const labels = [
  "Incidenti con lesioni",
  "Mortali",
  "Persone decedute",
  "Persone ferite",
];

function Stats({
  numbers,
  names,
}: {
  numbers: (number | string)[];
  names: string[];
}) {
  return (
    <dl className="rs-stats" aria-live="polite">
      {numbers.map((n, i) => (
        <div key={names[i]}>
          <dt>{names[i]}</dt>
          <dd>{n}</dd>
        </div>
      ))}
    </dl>
  );
}

function Filter({
  label,
  value,
  options,
  change,
}: {
  label: string;
  value: string;
  options: Record<string, string>;
  change: (value: string) => void;
}) {
  return (
    <label className="rs-field">
      <span>{label}</span>
      <select value={value} onChange={(e) => change(e.target.value)}>
        {Object.entries(options).map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

function Mapped({ local }: { local: boolean }) {
  const [year, setYear] = useState("");
  const [result, setResult] = useState("");
  const [query, setQuery] = useState(() => {
    const id = new URLSearchParams(window.location.search).get("episodio");
    return local && id && reports.some((r) => r.id === id) ? id : "";
  });
  const [zone, setZone] = useState("");
  const [active, setActive] = useState("");
  const change = (set: (s: string) => void) => (value: string) => {
    set(value);
    setActive("");
  };
  const select = (place: string) => setActive(active === place ? "" : place);
  const items = useMemo(
    () =>
      local
        ? selectReports(year, result, query).filter((r) =>
            inZone(r.place, zone),
          )
        : [],
    [local, year, result, query, zone],
  );
  const kms = useMemo(
    () =>
      local
        ? []
        : selectSegments(year, result, query).filter((s) =>
            inZone(s.place, zone),
          ),
    [local, year, result, query, zone],
  );
  const present = useMemo(
    () =>
      new Set(
        (local ? reports : selectSegments("", "", "")).flatMap((r) =>
          zonesOf(r.place),
        ),
      ),
    [local],
  );
  const groups = useMemo(
    () => (local ? areas(items) : kms),
    [local, items, kms],
  );
  const news = items.filter((r) => !active || r.place === active);
  const selected = kms.filter((s) => !active || s.place === active);
  const total = sum(selected);
  const source = local ? sources.news : sources.aci;
  const enabled = canMap(source);
  const placed = groups
    .filter((g) => locations.has(g.place))
    .reduce((acc, r) => acc + r.count, 0);
  const rows = local
    ? [
        [
          "ID",
          "Mese",
          "Zona",
          "Luogo",
          "Livello",
          "Dinamica",
          "Esito",
          "Nota",
          "Fonti",
        ],
        ...news.map((r) => [
          r.id,
          r.month,
          nomiZone(zonesOf(r.place)),
          r.place,
          locate(r.place),
          r.kind,
          outcome(r.outcome),
          r.note ?? "",
          r.links.join(" | "),
        ]),
      ]
    : [
        [
          "Periodo",
          "Zona",
          "Tratto",
          "Esito selezionato",
          "Incidenti",
          "Mortali",
          "Deceduti",
          "Feriti",
          "Fonte ACI (CC BY 4.0)",
        ],
        ...selected.map((s) => [
          year || "2023–2025",
          nomiZone(zonesOf(s.place)),
          s.place,
          result ? outcome(result) : "Tutti",
          s.count,
          s.fatal,
          s.deaths,
          result ? "n.d." : s.injured,
          lis(s.code, year),
        ]),
      ];
  return (
    <>
      <div className="rs-filters">
        <label className="rs-field rs-search">
          <span>
            {local
              ? "Cerca un luogo o una dinamica"
              : "Cerca una strada o un chilometro"}
          </span>
          <span>
            <Search size={16} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => change(setQuery)(e.target.value)}
              placeholder={
                local
                  ? "Es. Marconi, pedone, bicicletta"
                  : "Es. SS 280 o A2 km 320"
              }
            />
          </span>
        </label>
        <Filter
          label="Zona"
          value={zone}
          change={change(setZone)}
          options={{
            "": "Tutta la città",
            ...Object.fromEntries(
              zoneInOrdine
                .filter((z) => z.id === zone || present.has(z))
                .map((z) => [z.id, z.nome]),
            ),
          }}
        />
        <Filter
          label="Periodo"
          value={year}
          change={change(setYear)}
          options={Object.fromEntries([
            ["", local ? "2023–2026" : "2023–2025"],
            ...(local
              ? ["2026", "2025", "2024", "2023"]
              : ["2025", "2024", "2023"]
            ).map((y) => [y, y]),
          ])}
        />
        <Filter
          label="Esito"
          value={result}
          change={change(setResult)}
          options={{
            "": "Tutti gli esiti",
            ...(local
              ? outcomes
              : { M: "Mortale", F: "Con feriti, senza decessi" }),
          }}
        />
        <button
          type="button"
          className="rs-action"
          onClick={() => {
            setYear("");
            setResult("");
            setQuery("");
            setZone("");
            setActive("");
          }}
        >
          Azzera filtri
        </button>
      </div>
      {active && (
        <div className="rs-choice">
          <strong>{active}</strong>
          <a href="#inventario">
            Vai al dettaglio <ArrowDown size={14} aria-hidden />
          </a>
          <button
            type="button"
            aria-label="Rimuovi selezione"
            onClick={() => setActive("")}
          >
            <X size={17} aria-hidden />
          </button>
        </div>
      )}
      {local ? (
        <Stats
          numbers={[
            news.length,
            ...Object.keys(outcomes).map(
              (code) => news.filter((r) => r.outcome === code).length,
            ),
          ]}
          names={[
            "Episodi distinti",
            "Mortali",
            "Con feriti",
            "Senza feriti",
            "Esito incerto",
          ]}
        />
      ) : (
        <Stats
          numbers={[
            total.count,
            total.fatal,
            total.deaths,
            result ? "n.d." : total.injured,
          ]}
          names={labels}
        />
      )}
      <div className="rs-plot">
        {enabled ? (
          <RoadMap
            items={groups}
            local={local}
            active={active}
            select={select}
          />
        ) : (
          <p className="rs-blank">
            Mappa sospesa in attesa di verifica delle fonti.
          </p>
        )}
        <section className="rs-places" aria-label="Selezione dei luoghi">
          <div>
            <h2>
              {local ? "Vie, incroci e località" : "Chilometri di strada"}
            </h2>
            <p>
              {local
                ? enabled
                  ? placed + " su " + items.length + " episodi in mappa"
                  : "Solo elenco"
                : groups.length + " tratti nei risultati"}
            </p>
          </div>
          <div className="rs-ranking">
            {!groups.length && (
              <p>Nessun risultato. Prova a cambiare i filtri.</p>
            )}
            {groups.map((g) => (
              <button
                type="button"
                key={g.place}
                aria-pressed={g.place === active}
                onClick={() => select(g.place)}
              >
                <span>
                  {g.place}
                  <small>
                    {nomiZone(zonesOf(g.place)) ||
                      (enabled ? locate(g.place) : "Solo elenco")}
                    {g.fatal > 0 && (
                      <strong>
                        {" "}
                        · {g.fatal} {g.fatal === 1 ? "mortale" : "mortali"}
                      </strong>
                    )}
                  </small>
                </span>
                <b>{g.count}</b>
              </button>
            ))}
          </div>
        </section>
      </div>
      <p className="rs-explain">
        {local
          ? "Linee: la via citata. Cerchi: un incrocio. I casi senza un riferimento univoco restano nell’elenco."
          : "Tratti indicativi su rete OpenStreetMap. Lo zero vale solo per la rilevazione scelta. Con il filtro esito i feriti sono n.d.: comprendono quelli degli incidenti mortali."}{" "}
        {caution}
      </p>
      <section id="inventario" aria-label="Inventario filtrato">
        <div className="rs-line">
          <h2>
            {local ? "Inventario della cronaca" : "Dettaglio per chilometro"} ·{" "}
            {rows.length - 1}
          </h2>
          {rows.length > 1 && (
            <a
              className="rs-action"
              download={
                "Lamezia-" + (local ? "cronaca" : "tratti-aci") + ".csv"
              }
              href={
                "data:text/csv;charset=utf-8," + encodeURIComponent(csv(rows))
              }
            >
              <Download size={15} aria-hidden /> Scarica CSV
            </a>
          )}
        </div>
        {rows.length === 1 ? (
          <p>Nessun dato con i filtri selezionati.</p>
        ) : (
          <div
            className="rs-grid"
            tabIndex={0}
            role="region"
            aria-label="Tabella scorrevole dei risultati"
          >
            {local ? (
              <table className="rs-register">
                <thead>
                  <tr>
                    {[
                      "Mese",
                      "Luogo",
                      "Dinamica",
                      "Esito riportato",
                      "Fonti",
                    ].map((label) => (
                      <th key={label} scope="col">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {news.map((r) => (
                    <tr key={r.id}>
                      <td className="rs-nowrap">
                        {date(r.month)}
                        <small>{r.id}</small>
                        <ArchivePlaces archive="incidenti" id={r.id} />
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => {
                            setActive(r.place);
                            document
                              .getElementById("rs-results")
                              ?.scrollIntoView();
                          }}
                        >
                          {r.place}
                        </button>
                        <small>
                          {[nomiZone(zonesOf(r.place)), locate(r.place)]
                            .filter(Boolean)
                            .join(" · ")}
                        </small>
                      </td>
                      <td>
                        {r.kind}
                        {r.note && <small>{r.note}</small>}
                      </td>
                      <td>
                        <span className={"rs-outcome rs-" + r.outcome}>
                          {outcome(r.outcome)}
                        </span>
                      </td>
                      <td>
                        {r.links.map((link, i) => (
                          <a
                            key={link}
                            className="rs-source"
                            href={link}
                            rel="noreferrer"
                            target="_blank"
                          >
                            {outlets[new URL(link).hostname]} {i + 1}
                            <ArrowUpRight size={13} aria-hidden />
                          </a>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table>
                <thead>
                  <tr>
                    {["Tratto", ...labels, "Dati"].map((l) => (
                      <th key={l} scope="col">
                        {l}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {selected.map((s) => (
                    <tr key={s.place}>
                      <th scope="row">
                        {s.place}
                        <small>{nomiZone(zonesOf(s.place))}</small>
                      </th>
                      <td>{s.count}</td>
                      <td>{s.fatal}</td>
                      <td>{s.deaths}</td>
                      <td>{result ? "n.d." : s.injured}</td>
                      <td>
                        <a
                          href={lis(s.code, year)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          ACI · JSON
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>
    </>
  );
}

function HourView() {
  const [year, setYear] = useState("");
  const [road, setRoad] = useState("");
  const [band, setBand] = useState("");
  const take = (row: { year: number; road: string }) =>
    (!road || row.road === road) && (!year || row.year === Number(year));
  const all = hours.filter(take);
  const selected = all.filter((h) => !band || h.band === band);
  const total = sum(selected);
  const audit = coverage.filter(take);
  const n = audit.reduce((s, v) => s + v.available, 0);
  const count = audit.reduce((s, v) => s + v.expected, 0);
  const far = audit.reduce((s, v) => s + v.far, 0);
  return (
    <>
      <div className="rs-filters">
        <Filter
          label="Strada"
          value={road}
          change={setRoad}
          options={Object.fromEntries([
            ["", "Tutte le strade"],
            ...roads.map((r) => [r, r]),
          ])}
        />
        <Filter
          label="Periodo"
          value={year}
          change={setYear}
          options={{ "": "2024–2025", "2025": "2025", "2024": "2024" }}
        />
        <Filter
          label="Fascia oraria"
          value={band}
          change={setBand}
          options={Object.fromEntries([
            ["", "Tutte le fasce"],
            ...bands.map((b) => [b, b]),
          ])}
        />
      </div>
      <Stats
        numbers={[total.count, total.fatal, total.deaths, total.injured]}
        names={labels}
      />
      <div
        className="rs-grid"
        tabIndex={0}
        role="region"
        aria-label="Distribuzione per fascia oraria"
      >
        <table>
          <thead>
            <tr>
              {["Orario ACI", ...labels].map((s) => (
                <th key={s} scope="col">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bands
              .filter((b) => !band || band === b)
              .map((b) => {
                const row = sum(selected.filter((h) => h.band === b));
                return (
                  <tr key={b}>
                    <th scope="row">{b}</th>
                    <td>
                      <strong>{row.count}</strong>{" "}
                      <meter
                        value={row.count}
                        max={n || 1}
                        aria-label={"Quota sul totale con orario, fascia " + b}
                      />
                    </td>
                    <td>{row.fatal}</td>
                    <td>{row.deaths}</td>
                    <td>{row.injured}</td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      <p className="rs-explain">
        {n} schede su {count} incidenti nel comune, tratti di confine compresi. In{" "}
        {far} la coordinata dista oltre 100 metri dal tratto. Zero: nessuna scheda
        in quella fascia.
      </p>
    </>
  );
}

function Municipality() {
  const totals = municipality.reduce(
    (a, t) => [
      a[0] + t.count,
      a[1] + t.urban,
      a[2] + t.deaths,
      a[3] + t.injured,
    ],
    [0, 0, 0, 0],
  );
  return (
    <>
      <Stats
        names={[labels[0], "Di cui urbani", labels[2], labels[3]]}
        numbers={totals}
      />
      <div
        className="rs-grid"
        tabIndex={0}
        role="region"
        aria-label="Dati annuali del comune"
      >
        <table>
          <thead>
            <tr>
              {[
                "Anno",
                "Ambito",
                "Con lesioni",
                "Deceduti",
                "Feriti",
                "Tavole 17 e 18",
              ].map((l) => (
                <th scope="col" key={l}>
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          {municipality.map((t) => (
            <tbody key={t.year}>
              <tr>
                <th scope="row">{t.year}</th>
                <th scope="row">Comune</th>
                <td>{t.count}</td>
                <td>{t.deaths}</td>
                <td>{t.injured}</td>
                <td rowSpan={3}>
                  <a href={t.url}>ISTAT {t.year} · XLSX</a>
                </td>
              </tr>
              <tr>
                <td />
                <td>Urbano</td>
                <td>{t.urban}</td>
                <td>{t.urbanDeaths}</td>
                <td>{t.urbanInjured}</td>
              </tr>
              <tr>
                <td />
                <td>Extraurbano</td>
                <td>{t.count - t.urban}</td>
                <td>{t.deaths - t.urbanDeaths}</td>
                <td>{t.injured - t.urbanInjured}</td>
              </tr>
            </tbody>
          ))}
        </table>
      </div>
      <p className="rs-explain">
        Ogni incidente conta una volta. Deceduti entro 30 giorni. Esclusi i soli
        danni materiali.
      </p>
    </>
  );
}

const descriptions: Record<Mode, string> = {
  news: "Episodi documentati nel comune dal 2023 al 2026, comprese le strade urbane. La copertura della cronaca è parziale.",
  aci: "Incidenti con lesioni su 27 tratti da un chilometro interamente nel comune, dal 2023 al 2025.",
  time: "Schede ACI attribuite a Lamezia Terme nel 2024 e 2025, aggregate per strada e fascia oraria. Copertura parziale.",
  town: "Tutti gli incidenti con lesioni rilevati nel comune dal 2023 al 2025, distinti per ambito stradale.",
};
export default function Explorer() {
  const [mode, setMode] = useState<Mode>("news");
  useEffect(() => {
    const old = document.title;
    document.title = "Sicurezza stradale · Atlante territoriale — a Lumera";
    return () => {
      document.title = old;
    };
  }, []);
  return (
    <div className="atlas-explorer rs">
      <h1 className="sr-only">Sicurezza stradale a Lamezia Terme</h1>
      <header className="rs-line rs-header">
        <AtlasSwitcher edition="roads" />
        <a
          href="#rs-sources"
          onClick={() => {
            const info =
              document.querySelector<HTMLDetailsElement>("#rs-sources");
            if (info) info.open = true;
          }}
        >
          Fonti e metodo <ArrowDown size={14} aria-hidden />
        </a>
      </header>
      <div className="rs-modes" role="group" aria-label="Vista">
        {(Object.keys(modes) as Mode[]).map((k) => (
          <button
            type="button"
            aria-pressed={mode === k}
            key={k}
            onClick={() => setMode(k)}
          >
            {modes[k]}
          </button>
        ))}
      </div>
      <p className="rs-description">
        {descriptions[mode]}{" "}
        <strong>
          Le quattro viste si sovrappongono. I conteggi non vanno sommati.
        </strong>
      </p>
      <div id="rs-results">
        {mode === "town" ? (
          <Municipality />
        ) : mode === "time" ? (
          <HourView />
        ) : (
          <Mapped key={mode} local={mode === "news"} />
        )}
      </div>
      <details id="rs-sources">
        <summary>Fonti e metodo · Verifica del {asOf}</summary>
        <p>
          La cronaca contiene {reports.length} episodi tratti da{" "}
          {reports.reduce((n, r) => n + r.links.length, 0)} articoli. La data è
          il mese del fatto. Lo spoglio degli indici pubblici è seguito da una
          verifica manuale di luogo, data, dinamica e aggiornamenti. L’elenco
          comprende anche località e collegamenti extraurbani. Le categorie
          della cronaca non coincidono con l’ambito urbano ISTAT.
        </p>
        <p>
          Un decesso riferito dalla cronaca prevale sull’esito iniziale. “Con
          feriti” richiede lesioni riportate, “senza feriti” un’indicazione
          esplicita. I soli soccorsi e le ipotesi di assenza di lesioni
          rientrano negli esiti incerti. Per ogni episodio si usa una sola voce
          territoriale. Gli incroci sono distinti dai conteggi dell’intera via.
        </p>
        <p>
          Per un’analisi completa occorre un estratto anonimo e periodico, con
          codice stabile del sinistro, mese, fascia, strada o incrocio, esito
          anche senza lesioni, numero di persone ferite e decedute, metadati e
          licenza. Per stimare il rischio servono anche dati sul traffico.
        </p>
        <ul>
          {Object.values(sources).map((s) => (
            <li key={s.name}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.name}
              </a>{" "}
              <b>· {states[s.status]}</b>
              <br />
              {s.scope}. {s.reason} {s.reuse}
            </li>
          ))}
        </ul>
        <p>
          Dati ACI e ISTAT rielaborati con licenza{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
          Geometrie derivate da OpenStreetMap in{" "}
          <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>.{" "}
          <a href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/geo/sicurezza-stradale.md">
            Metodo e aggiornamenti
          </a>
        </p>
        <p>
          Altri indici della cronaca ·{" "}
          <a href="https://www.lameziaterme.it/sitemap_index.xml">
            LameziaTerme.it
          </a>{" "}
          · <a href="https://cityonelamezia.it/sitemap.xml">City One</a>
        </p>
      </details>
    </div>
  );
}
