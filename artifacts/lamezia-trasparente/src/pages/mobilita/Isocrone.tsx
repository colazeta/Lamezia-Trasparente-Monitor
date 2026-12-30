import { Fragment, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Plus,
  Clock3,
  ArrowLeftRight,
  BusFront,
  Footprints,
  MapPin,
  RotateCcw,
} from "lucide-react";
import { asset, load, type Data } from "./load";
import { IsoMap, colors } from "./Map";
import {
  asMinutes,
  clock,
  duplicate,
  geo,
  limits,
  number,
  population,
  route,
  service,
  useStop,
  type Leg,
  type Stop,
  type Trip,
} from "./routing";
import { zonaCitta, zonaDiSezione, zoneInOrdine } from "@/lib/zoneCitta";
import "./iso.css";

const days = {
  I: "Feriale invernale",
  E: "Feriale estivo",
  F: "Festivo invernale",
  D: "Festivo estivo",
};
const names: Record<string, string> = {
  "1": "Savutano",
  "211": "Capizzaglie",
  "3": "Scinà",
  "4": "Marinella",
  "5": "San Pietro Lametino",
  "6": "Fronti",
  "8": "Caronte",
  "9": "Gabella",
  "10": "Mare",
  "12": "Nicastro",
  "13": "Mitoio",
  "14": "San Minà",
  "15": "Bella",
  "17": "Crozzano",
  "17-BIS": "Mercuri",
  "18": "Serra Castagna",
  "90": "Aeroporto",
  "91": "INAIL",
};
const lines = [
  "1",
  "211",
  "3",
  "4",
  "5",
  "6",
  "8",
  "9",
  "10",
  "12",
  "13",
  "14",
  "15",
  "17",
  "17-BIS",
  "18",
  "90",
  "91",
];
const url = "https://www.lameziamultiservizi.it/";
const short = (s: string) => s.replace("-BIS", " bis");
const sheet = (l: string) =>
  url +
  "wp-content/uploads/LINEA" +
  (["1", "90"].includes(l) ? "" : "-") +
  l +
  ".pdf";
const allKeys = (trips: Trip[]) =>
  Array.from(new Set(trips.flatMap((t) => t[2].map((c) => c[0]))));
function Reference({ stop }: { stop: Stop }) {
  const { ref, check } = stop;
  const ids = [ref, check?.cross, check?.near, ...(check?.between ?? [])];
  return (
    <li>
      <strong>{stop.name}</strong>
      {check && (
        <>
          {check.note}
          {check.near && (
            <> Palina senza nome a {check.offset} m dal tratto OSM.</>
          )}
        </>
      )}
      {stop.gap !== null && stop.gap > 100 && " Senza raccordo pedonale."}
      {ids.map(
        (id) =>
          id &&
          /^[nw]\d+$/.test(id) && (
            <Fragment key={id}>
              {" "}
              <a
                href={`https://www.openstreetmap.org/${id[0] === "n" ? "node" : "way"}/${id.slice(1)}`}
              >
                OSM {id} ↗
              </a>
            </Fragment>
          ),
      )}
    </li>
  );
}

function options(keys: string[], stops: Record<string, Stop>) {
  return keys.map((k) => (
    <option key={k} value={k}>
      {stops[k].name}
      {stops[k].quality === "riferimento" ? " ≈" : ""}
    </option>
  ));
}
function Itinerary({
  legs,
  stops,
}: {
  legs: Leg[];
  stops: Record<string, Stop>;
}) {
  return legs.length ? (
    <ol>
      {legs.map((l, i) => (
        <li key={i}>
          <b>
            {l.extra ? "Ipotesi · " : ""}Linea {short(l.line)}
          </b>{" "}
          · {clock(l.dep)} {stops[l.from].name} → {clock(l.arr)}{" "}
          {stops[l.to].name}
        </li>
      ))}
    </ol>
  ) : (
    <p>Interamente a piedi.</p>
  );
}
const initial = {
  day: "I",
  time: "07:05",
  origin: "fs",
  target: "terminal",
  line: "",
  band: 2,
  speed: 4.5,
  strict: false,
  mode: 2,
  point: -1,
  census: false,
  extra: false,
  model: "",
  delay: 10,
  stay: 60,
};
const afternoon = { ...initial, time: "17:25", extra: true };
export function Explorer({ data }: { data: Data }) {
  const { graph, sections, trips } = data;
  const n = graph.network,
    { stops } = n;
  const [expanded, expand] = useState("");
  const [s, set] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const origin = params.get("fermata");
    if (origin && Object.hasOwn(stops, origin) && useStop(stops[origin], true)) {
      return { ...initial, origin, target: origin === "terminal" ? "fs" : "terminal" };
    }
    return params.get("esempio") === "1725" ? afternoon : initial;
  });
  const [section, setSection] = useState(-1);
  const [zona, setZona] = useState("");
  const patch = (delta: Partial<typeof initial>) =>
    set((prev) => ({ ...prev, ...delta }));
  const { day, origin, line, speed, strict, mode, band } = s;
  const start = asMinutes(s.time);
  const keys = useMemo(
    () =>
      Object.keys(stops)
        .filter((k) => useStop(stops[k], strict))
        .sort((a, b) => stops[a].name.localeCompare(stops[b].name, "it")),
    [stops, strict],
  );
  const active = useMemo(() => service(trips, day, line), [trips, day, line]);
  const source = origin ? stops[origin].node! : s.point;
  const q = useMemo(
    () => ({
      origin: source,
      start: Number.isFinite(start) ? start : 425,
      speed,
      strict,
      maxRides: mode,
    }),
    [source, start, speed, strict, mode],
  );
  const base = useMemo(() => route(graph, active, q), [graph, active, q]);
  const models = useMemo(
    () =>
      active
        .flatMap((t, i) =>
          t[2].flatMap(([k, time], j) => {
            if (k !== origin || time < 0 || time >= 1440) return [];
            const end = t[2]
              .slice(j + 1)
              .filter(([dest]) => useStop(stops[dest], strict))
              .at(-1)?.[0];
            return end ? [{ id: i + "-" + j, trip: t, j, time, end }] : [];
          }),
        )
        .sort((a, b) => a.time - b.time),
    [active, origin, strict, stops],
  );
  const chosen =
    models.find((m) => m.id === s.model) ??
    models.find(
      (m) =>
        m.time >= start &&
        m.trip[2].slice(m.j + 1).some(([k]) => k === s.target),
    ) ??
    models.find((m) => m.time >= start) ??
    models[0];
  const simulated = !!(s.extra && mode && chosen && start + s.delay < 1440);
  const plan = useMemo(
    () =>
      simulated
        ? [...active, duplicate(chosen.trip, chosen.j, start + s.delay)]
        : active,
    [simulated, active, chosen, start, s.delay],
  );
  const best = useMemo(
    () => (simulated ? route(graph, plan, q).best : base.best),
    [simulated, graph, plan, q, base],
  );
  const people = useMemo(
    () => population(sections, best.time, q),
    [sections, best, q],
  );
  const comparison = useMemo(
    () => population(sections, simulated ? base.best.time : base.foot.time, q),
    [sections, simulated, base, q],
  );
  const local = sections[section];
  const fraction = people.results[section]?.[band];
  const place = zonaCitta(zona);
  const within = useMemo(() => {
    if (!place) return null;
    let residents = 0,
      reached = 0,
      split = 0;
    sections.forEach(([id, population], i) => {
      if (!population || zonaDiSezione(id) !== place) return;
      residents += population;
      const value = people.results[i]?.[band];
      if (value === undefined) return;
      split += population;
      reached += value;
    });
    return { residents, share: split ? (100 * reached) / split : null };
  }, [place, sections, people, band]);
  const total = people.totals[band],
    diff = total - comparison.totals[band];
  const shown = useMemo(
    () => (line ? allKeys(active) : keys),
    [line, active, keys],
  );
  const goal = stops[s.target],
    dest = goal.node!,
    arr = best.time[dest];
  const back = useMemo(
    () =>
      !Number.isFinite(arr) || arr + s.stay >= 1440 || source === dest
        ? null
        : route(graph, plan, {
            ...q,
            origin: dest,
            start: Math.ceil(arr) + s.stay,
          }).best,
    [arr, s.stay, source, dest, q, graph, plan],
  );
  const reached = keys
    .filter(
      (k) =>
        best.time[stops[k].node!] - start <= limits[band] &&
        stops[k].node !== source,
    )
    .sort((a, b) => best.time[stops[a].node!] - best.time[stops[b].node!]);
  // Il filtro cambia solo la rete su cui si può salire o scendere.
  // Origine e destinazione già scelte restano punti di confronto fissi.
  function restrict(value: boolean) {
    patch({ strict: value, extra: false, model: "" });
  }
  const footOnly = (key: string) =>
    strict && !!key && stops[key].quality === "riferimento";
  function chooseLine(l: string) {
    if (!l) {
      patch({ line: "", extra: false, model: "" });
      return;
    }
    const d = trips.some((t) => t[0] === l && t[1].includes(day))
      ? day
      : trips.find((t) => t[0] === l)![1][0];
    const examples = service(trips, d, l)
      .map((t) => t[2].filter(([key]) => useStop(stops[key], strict)))
      .filter((c) => c.length > 1 && c[0][1] >= 0 && c[0][1] < 1440);
    const first = examples.find((c) => c.at(-1)![0] !== c[0][0]) ?? examples[0];
    patch({
      line: l,
      day: d,
      mode: 2,
      extra: false,
      model: "",
      ...(first
        ? {
            origin: first[0][0],
            target: (first
              .slice()
              .reverse()
              .find(([k]) => k !== first[0][0]) ?? first[1])[0],
            time: clock(Math.max(0, first[0][1] - 5)),
          }
        : {}),
    });
  }
  const point = geo(n, source);
  const dayTrips = trips.filter(
    (t) => t[1].includes(day) && (!line || t[0] === line),
  );
  const using = dayTrips.filter(
    (t) =>
      new Set(t[2].filter(([k]) => useStop(stops[k], strict)).map((c) => c[0]))
        .size >= 2,
  );
  const modelKeys = allKeys(dayTrips);
  return (
    <section className="lt-iso" aria-labelledby="iso-title">
      <div className="iso-title">
        <div>
          <p>Atlante della mobilità · Studio sperimentale</p>
          <h1 id="iso-title">Lamezia senza auto</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            set(initial);
            setSection(-1);
            setZona("");
          }}
          aria-label="Ripristina"
        >
          <RotateCcw size={15} /> Ripristina
        </button>
      </div>
      <div className="iso-settings">
        <label>
          <span>
            <MapPin size={14} />
            Partenza
          </span>
          <select
            value={origin}
            onChange={(e) =>
              patch({ origin: e.target.value, model: "", extra: false })
            }
          >
            {!origin && <option value="">Punto sulla rete</option>}
            {footOnly(origin) && (
              <option value={origin}>{stops[origin].name} ≈</option>
            )}
            {options(keys, stops)}
          </select>
        </label>
        <label>
          <span>
            <Clock3 size={14} />
            Alle
          </span>
          <input
            type="time"
            required
            value={s.time}
            onChange={(e) => patch({ time: e.target.value, model: "" })}
            onBlur={() => {
              if (!s.time) patch({ time: initial.time });
            }}
          />
        </label>
        <label>
          <span>Servizio</span>
          <select
            value={day}
            onChange={(e) =>
              patch({ day: e.target.value, model: "", extra: false })
            }
          >
            {Object.entries(days).map(([v, d]) => (
              <option key={v} value={v}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>
            <BusFront size={15} />
            Rete
          </span>
          <select value={line} onChange={(e) => chooseLine(e.target.value)}>
            <option value="">Tutte le linee</option>
            {lines.map((l) => (
              <option key={l} value={l}>
                {short(l)} · {names[l]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!Number.isFinite(start) ? (
        <p role="alert">Inserisci un’ora di partenza valida.</p>
      ) : (
        <>
          <div className="iso-ribbon">
            <div role="group" aria-label="Tempo massimo di viaggio">
              {limits.map((limit, k) => (
                <button
                  type="button"
                  key={limit}
                  style={{ "--ink": colors[k] } as React.CSSProperties}
                  aria-label={limit + " minuti"}
                  aria-pressed={band === k}
                  onClick={() => patch({ band: k })}
                >
                  <i />
                  {limit}
                  <span> min</span>
                </button>
              ))}
            </div>
            <span>
              {mode === 0
                ? "Solo a piedi"
                : using.length
                  ? new Set(using.map((t) => t[0])).size +
                    (line ? " linea · " : " linee · ") +
                    using.length +
                    " corse nel giorno"
                  : "Solo tragitti a piedi"}
            </span>
          </div>
          {(footOnly(origin) || footOnly(s.target)) && (
            <p className="iso-warn">
              I luoghi indicativi già scelti restano fissi. Con il filtro attivo
              puoi salire e scendere solo nelle fermate OSM.
            </p>
          )}
          {line && (
            <p className="iso-warn">
              {using.length
                ? "Linea " +
                  short(line) +
                  " · " +
                  modelKeys.filter((k) => useStop(stops[k], strict)).length +
                  " su " +
                  modelKeys.length +
                  " località utilizzabili. Selezionando una linea si carica un esempio di viaggio."
                : dayTrips.length
                  ? "Troppo pochi punti utilizzabili con questo filtro. Prova a includere le posizioni indicative."
                  : "Nessuna corsa in tabella per questo servizio. Cambia periodo."}{" "}
              <a href={sheet(line)}>Scheda LMS ↗</a>
            </p>
          )}
          {simulated && (
            <p className="iso-warn">
              Simulazione · Corsa aggiuntiva della {short(chosen.trip[0])} alle{" "}
              {clock(start + s.delay)}.{" "}
              <button onClick={() => patch({ extra: false })}>
                Torna agli orari pubblicati
              </button>
            </p>
          )}
          {origin && stops[origin].quality === "riferimento" && !strict && (
            <p className="iso-warn">
              ≈ Per la partenza usiamo una posizione indicativa di{" "}
              {stops[origin].name}. {stops[origin].check?.note}
              {(stops[origin].gap ?? 0) > 100 && " Senza raccordo pedonale."}
            </p>
          )}
          <div className="iso-stage">
            <div className="iso-geo">
              <IsoMap
                section={section}
                zone={zona}
                setSection={(i) => {
                  setSection(i);
                  setZona(
                    (sections[i] && zonaDiSezione(sections[i][0])?.id) ?? "",
                  );
                }}
                data={data}
                q={q}
                times={best}
                band={band}
                target={s.target}
                keys={shown}
                census={s.census}
                counts={people}
                pick={(point) =>
                  patch({ origin: "", point, extra: false, model: "" })
                }
                select={(target) => patch({ target })}
              />
              <div className="iso-key">
                <span>
                  <i /> Partenza
                </span>
                <span>● Fermata OSM</span>
                <span>○ Posizione indicativa</span>
                <label>
                  <input
                    type="checkbox"
                    checked={s.census}
                    onChange={(e) => patch({ census: e.target.checked })}
                  />{" "}
                  Sezioni ISTAT
                </label>
              </div>
              <p className="iso-hint">
                {s.census
                  ? "Blu più scuro: quota maggiore. Grigio: dato assente. Ocra: popolazione non ripartita."
                  : "Tocca una strada per partire, un punto per arrivare. Il colore è il tempo totale."}
              </p>
              {s.census && (
                <div className="iso-section">
                  <label>
                    Zona
                    <select
                      value={zona}
                      onChange={(event) => {
                        setZona(event.target.value);
                        setSection(-1);
                      }}
                    >
                      <option value="">Scegli una zona</option>
                      {zoneInOrdine.map((z) => (
                        <option value={z.id} key={z.id}>
                          {z.nome}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p role="status">
                    {place && within
                      ? number(within.residents) +
                        " residenti nel 2023" +
                        (within.share === null
                          ? ". Stima non disponibile su questa rete. "
                          : ", ≈ " +
                            number(within.share) +
                            "% entro " +
                            limits[band] +
                            " minuti. ")
                      : ""}
                    {local && "Sezione " + Number(local[0].slice(6)) + ". "}
                    {local
                      ? local[1] === null
                        ? "Popolazione 2023 non disponibile."
                        : local[1] === 0
                          ? "0 residenti censiti nel 2023."
                          : number(local[1]) +
                            " residenti nel 2023. " +
                            (fraction === undefined
                              ? "Stima non disponibile su questa rete."
                              : "Stima ≈ " +
                                number((100 * fraction) / local[1]) +
                                "% entro " +
                                limits[band] +
                                " minuti.")
                      : place
                        ? ""
                        : "I contorni sulla mappa sono semplificati."}
                  </p>
                </div>
              )}
            </div>
            <aside className="iso-side">
              <div className="iso-summary" aria-live="polite">
                <span>
                  Residenti nelle zone raggiungibili in {limits[band]} min
                </span>
                <strong>≈ {number(Math.round(total / 10) * 10)}</strong>
                <p>
                  {mode
                    ? "+" +
                      number(Math.round(diff / 10) * 10) +
                      (simulated
                        ? " con la corsa ipotetica"
                        : " rispetto al solo cammino")
                    : "Stima per il solo cammino"}
                </p>
                <div className="iso-bars">
                  {limits.map((limit, i) => (
                    <button
                      type="button"
                      key={limit}
                      onClick={() => patch({ band: i })}
                      aria-label={
                        limit +
                        " minuti, circa " +
                        number(Math.round(people.totals[i] / 10) * 10) +
                        " residenti"
                      }
                      aria-pressed={band === i}
                    >
                      <span>{limit}′</span>
                      <span>
                        <i
                          style={{
                            width:
                              (100 * people.totals[i]) / people.allocated + "%",
                            background: colors[i],
                          }}
                        />
                      </span>
                      <b>{number(Math.round(people.totals[i] / 10) * 10)}</b>
                    </button>
                  ))}
                </div>
                <small>
                  Stima su {number(people.allocated)} dei {number(people.known)}{" "}
                  residenti ISTAT 2023. Ripartizione per lunghezza delle strade
                  locali.
                </small>
              </div>
              <div className="iso-trip">
                <label>
                  <span>
                    <ArrowRight size={15} />
                    Destinazione
                  </span>
                  <select
                    value={s.target}
                    onChange={(e) => patch({ target: e.target.value })}
                  >
                    {footOnly(s.target) && (
                      <option value={s.target}>{goal.name} ≈</option>
                    )}
                    {options(keys, stops)}
                  </select>
                </label>
                {goal.quality === "riferimento" && (
                  <small>
                    ≈ Posizione indicativa. {goal.check?.note}
                    {(goal.gap ?? 0) > 100 && " Senza raccordo pedonale."}
                  </small>
                )}
                {source === dest ? (
                  <p>Sei già al punto scelto.</p>
                ) : Number.isFinite(arr) ? (
                  <>
                    <h2>
                      {clock(arr)} <span>· {Math.ceil(arr - start)} min</span>
                    </h2>
                    {arr - start > limits[band] && (
                      <p>Fuori dalla fascia selezionata.</p>
                    )}
                    <Itinerary legs={best.legs[dest]} stops={stops} />
                    <p className="iso-quiet">
                      {Math.ceil(
                        arr -
                          start -
                          best.legs[dest].reduce(
                            (v, l) => v + l.arr - l.dep,
                            0,
                          ),
                      )}{" "}
                      min complessivi a piedi e in attesa
                    </p>
                    <label className="iso-stay">
                      Rientro dopo
                      <select
                        aria-label="Durata della sosta"
                        value={s.stay}
                        onChange={(e) => patch({ stay: +e.target.value })}
                      >
                        {[15, 30, 60, 90, 120, 180].map((v) => (
                          <option key={v} value={v}>
                            {v} min
                          </option>
                        ))}
                      </select>
                    </label>
                    {back && Number.isFinite(back.time[source]) ? (
                      <details>
                        <summary>
                          Rientro alle {clock(back.time[source])}
                        </summary>
                        <Itinerary legs={back.legs[source]} stops={stops} />
                      </details>
                    ) : (
                      <p>
                        {back
                          ? "Nessun rientro trovato entro 90 min dalla fine della sosta."
                          : "Rientro il giorno successivo non calcolato."}
                      </p>
                    )}
                  </>
                ) : (
                  <p>
                    Nessun viaggio trovato entro 90 minuti con queste
                    impostazioni. La copertura delle fermate è parziale.
                  </p>
                )}
                {source !== dest && (
                  <button
                    type="button"
                    className="iso-invert"
                    onClick={() =>
                      patch({
                        origin: s.target,
                        target: origin || "fs",
                        extra: false,
                        model: "",
                      })
                    }
                  >
                    <ArrowLeftRight size={15} />
                    {origin ? "Inverti le fermate" : "Parti da qui"}
                  </button>
                )}
              </div>
            </aside>
          </div>
          <div className="iso-tools">
            <label>
              <span>Viaggio</span>
              <select
                value={mode}
                onChange={(e) => patch({ mode: +e.target.value, extra: false })}
              >
                <option value={2}>Bus e piedi · un cambio</option>
                <option value={1}>Bus e piedi · diretto</option>
                <option value={0}>Solo a piedi</option>
              </select>
            </label>
            <label>
              <span>
                <Footprints size={15} />
                Passo
              </span>
              <select
                value={speed}
                onChange={(e) => patch({ speed: +e.target.value })}
              >
                {[3, 4.5, 5.5].map((v) => (
                  <option key={v} value={v}>
                    {v.toLocaleString("it-IT")} km/h
                  </option>
                ))}
              </select>
            </label>
            <label className="iso-check">
              <input
                type="checkbox"
                checked={strict}
                onChange={(e) => restrict(e.target.checked)}
              />{" "}
              Solo fermate OSM identificate
            </label>
            <button
              type="button"
              className="iso-demo"
              onClick={() => set(afternoon)}
            >
              Prova l’esempio delle 17:25
            </button>
          </div>
          <details
            className="iso-drawer"
            open={s.extra || undefined}
            onToggle={(e) => {
              if (!e.currentTarget.open && s.extra) patch({ extra: false });
            }}
          >
            <summary>
              <Plus size={16} /> Cosa cambia con una corsa in più?
            </summary>
            <p>
              Duplica i tempi di una corsa dalla partenza scelta. La nuova corsa
              è un’ipotesi e non compare negli orari del gestore.
            </p>
            {mode && chosen ? (
              <div className="iso-tools">
                <label>
                  <span>Corsa da copiare</span>
                  <select
                    value={chosen.id}
                    onChange={(e) => patch({ model: e.target.value })}
                  >
                    {models.map((m) => (
                      <option key={m.id} value={m.id}>
                        {short(m.trip[0])} · {clock(m.time)} →{" "}
                        {stops[m.end].name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Nuova partenza</span>
                  <select
                    value={s.delay}
                    onChange={(e) => patch({ delay: +e.target.value })}
                  >
                    {[0, 5, 10, 15, 20, 30].map((v) => (
                      <option key={v} value={v} disabled={start + v >= 1440}>
                        {clock(start + v)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="iso-check">
                  <input
                    type="checkbox"
                    checked={simulated}
                    disabled={start + s.delay >= 1440}
                    onChange={(e) =>
                      patch({ extra: e.target.checked, model: chosen.id })
                    }
                  />{" "}
                  Mostra la simulazione
                </label>
              </div>
            ) : (
              <p>
                Seleziona un servizio bus e una fermata con partenze
                disponibili.
              </p>
            )}
            {simulated && (
              <p>
                Entro {limits[band]} minuti si passa da circa{" "}
                {number(Math.round(comparison.totals[band] / 10) * 10)} a{" "}
                {number(Math.round(total / 10) * 10)} residenti.{" "}
                {Number.isFinite(base.best.time[dest])
                  ? "Arrivo di base a " +
                    goal.name +
                    " alle " +
                    clock(base.best.time[dest]) +
                    "."
                  : "Nessun arrivo di base entro 90 minuti."}
              </p>
            )}
          </details>
          <details className="iso-drawer">
            <summary>
              {reached.length} punti raggiungibili entro {limits[band]} minuti
            </summary>
            <div className="iso-list">
              {reached.map((key) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => patch({ target: key })}
                >
                  <span>
                    {stops[key].name}
                    {stops[key].quality === "riferimento" ? " ≈" : ""}
                  </span>
                  <b>{clock(best.time[stops[key].node!])}</b>
                </button>
              ))}
            </div>
          </details>
          <details className="iso-drawer">
            <summary>Copertura delle 18 linee e orari originali</summary>
            <p>
              Seleziona un numero per vedere i luoghi e le fonti. «≈» indica una
              posizione stimata, anche quando c’è una palina senza nome. Le
              località senza coordinate restano negli orari. Qui il modello non
              consente di salire o scendere.
            </p>
            <div className="iso-table">
              <table>
                <thead>
                  <tr>
                    <th>Linea e scheda</th>
                    <th>Fermate OSM</th>
                    <th>Indicative</th>
                    <th>Senza posizione</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((l) => {
                    const local = allKeys(trips.filter((t) => t[0] === l));
                    return (
                      <Fragment key={l}>
                        <tr>
                          <th scope="row">
                            <a href={sheet(l)}>
                              {short(l)} · {names[l]} ↗
                            </a>
                          </th>
                          {(["fermata", "riferimento", "assente"] as const).map(
                            (type) => {
                              const count = local.filter(
                                (k) => stops[k].quality === type,
                              ).length;
                              const id = l + "-" + type;
                              const label = {
                                fermata: "fermate OSM",
                                riferimento: "posizioni indicative",
                                assente: "senza posizione",
                              }[type];
                              return (
                                <td key={type}>
                                  {count ? (
                                    <button
                                      type="button"
                                      aria-expanded={id === expanded}
                                      aria-label={`Linea ${short(l)}, ${count} ${label}`}
                                      onClick={() =>
                                        expand(id === expanded ? "" : id)
                                      }
                                    >
                                      {count}{" "}
                                      <span aria-hidden="true">
                                        {id === expanded ? "−" : "+"}
                                      </span>
                                    </button>
                                  ) : (
                                    "0"
                                  )}
                                </td>
                              );
                            },
                          )}
                        </tr>
                        {expanded.startsWith(l + "-") &&
                          local.some(
                            (k) => expanded === l + "-" + stops[k].quality,
                          ) && (
                            <tr>
                              <td colSpan={4}>
                                <ul>
                                  {local
                                    .filter(
                                      (k) =>
                                        expanded === l + "-" + stops[k].quality,
                                    )
                                    .map((k) => (
                                      <Reference key={k} stop={stops[k]} />
                                    ))}
                                </ul>
                              </td>
                            </tr>
                          )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </details>
          <details className="iso-drawer">
            <summary>Come leggere la mappa e i dati ISTAT</summary>
            <p>
              Partenza a {point[0].toFixed(5)}° N, {point[1].toFixed(5)}° E. Le
              isocrone colorano le strade in base al primo arrivo possibile. La
              fascia include cammino, attesa e viaggio, con almeno 5 minuti in
              più per il cambio. Percorsi fino a 90 minuti. I luoghi in grigio
              possono avere dati insufficienti.
            </p>
            <p>
              Usiamo{" "}
              {
                Object.values(stops).filter((s) => s.quality === "fermata")
                  .length
              }{" "}
              riferimenti di fermata OSM e{" "}
              {
                Object.values(stops).filter((s) => s.quality === "riferimento")
                  .length
              }{" "}
              posizioni indicative. Collegamento al nodo pedonale più vicino
              entro 100 m. Senza raccordo pedonale, solo in bus, restano{" "}
              {Object.values(stops)
                .filter((stop) => (stop.gap ?? 0) > 100)
                .map((stop) => stop.name)
                .join(", ")}
              . Le posizioni non identificano la banchina precisa. Pendenze,
              attraversamenti sicuri, barriere, ritardi e variazioni giornaliere
              possono cambiare i tempi.
            </p>
            <p>
              Le 317 sezioni geografiche ISTAT 2021 comprendono {people.missing}{" "}
              sezioni senza dato P1 del 2023 e {people.zero} con zero residenti.
              Su {number(people.known)} persone,{" "}
              {number(people.known - people.allocated)} non sono ripartibili.
              Distribuiamo P1 in proporzione ai metri di strada locale della
              sezione e contiamo ogni tratto una sola volta. Arrotondamento alle
              decine. La stima misura chi abita nelle zone raggiungibili dalla
              partenza scelta. Non indica quanti abitanti possono raggiungerla
              nel verso opposto.
            </p>
            <p>
              Orari di Lamezia Multiservizi S.p.A., consultati il 18 dicembre
              2026 e rielaborati da Lumera. Usiamo le schede di
              linea anche in caso di differenze con il prospetto festivo. Per
              cautela le corse via Sirio sono escluse nei festivi. Festività
              speciali e cambi stagionali richiedono verifica con{" "}
              <a href={url + "trasporti/orari-e-linee/"}>
                Lamezia Multiservizi
              </a>
              .
            </p>
            <p>
              <a href="https://www.istat.it/notizia/dati-per-sezioni-di-censimento/">
                ISTAT · popolazione
              </a>{" "}
              ·{" "}
              <a href="https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/">
                confini
              </a>{" "}
              ·{" "}
              <a href="https://www.openstreetmap.org/copyright">
                © OpenStreetMap contributors · ODbL
              </a>{" "}
              via{" "}
              <a href="https://download.geofabrik.de/europe/italy/sud.html">
                Geofabrik
              </a>{" "}
              ·{" "}
              <a href="https://www.inail.it/content/dam/inail-hub-site/documenti/eventi/2025/03/progr-evento-Patronati-lamezia.pdf">
                Polo INAIL
              </a>
              .
            </p>
            <p>
              Per le località abbiamo confrontato anche lo stradario{" "}
              <a href="https://www.dati.gov.it/node/view-dataset/dataset?id=c069fc68-1d79-4eb4-a01f-c78da6bd053f">
                ANNCSU
              </a>{" "}
              e le basi territoriali ISTAT. Per i dati orari applichiamo il
              criterio di apertura dell’art. 52 CAD con attribuzione della
              fonte. Le schede non riportano una licenza specifica.{" "}
              <a href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/data-sources/mobilita-isocrone.md#riuso-degli-orari">
                Metodo e condizioni di riuso ↗
              </a>
            </p>
            <p>
              Dati elaborati scaricabili ·{" "}
              <a href={asset("rete.json.gz")} download>
                rete e fermate
              </a>{" "}
              ·{" "}
              <a href={asset("sezioni.json.gz")} download>
                sezioni e pesi
              </a>{" "}
              ·{" "}
              <a href={asset("orari.json")} download>
                orari
              </a>
              .
            </p>
          </details>
        </>
      )}
      <p className="iso-footer">
        Studio sperimentale · Orari programmati, senza aggiornamenti in tempo
        reale. Verifica la corsa con{" "}
        <a href={url + "trasporti/orari-e-linee/"}>Lamezia Multiservizi ↗</a>.
      </p>
    </section>
  );
}
export default function Isocrone() {
  const [data, setData] = useState<Data>(),
    [failed, fail] = useState(false),
    [retry, reload] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    fail(false);
    load(c.signal)
      .then((result) => {
        if (!c.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!c.signal.aborted) fail(true);
      });
    return () => c.abort();
  }, [retry]);
  if (failed)
    return (
      <div role="alert" className="lt-iso">
        Impossibile caricare rete e orari.{" "}
        <button type="button" onClick={() => reload(retry + 1)}>
          Riprova
        </button>
      </div>
    );
  return data ? (
    <Explorer data={data} />
  ) : (
    <p role="status" className="lt-iso">
      Caricamento della rete pedonale e degli orari…
    </p>
  );
}
