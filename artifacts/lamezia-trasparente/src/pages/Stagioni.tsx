import { useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { Landscape } from "@/components/stagioni/Landscape";
import { Weather } from "@/components/stagioni/Weather";
import {
  CHECKED,
  FIRST_YEAR,
  LAST_YEAR,
  SNOW_SOURCE_URL,
  isDark,
  memories,
  modeOf,
  snow,
  snowDaysIn,
  weekIndexAt,
  weekLabel,
  weeks,
  type Mode,
  type Week,
} from "@/data/stagioni";
import "./stagioni.css";

const MODES: { id: Mode; label: string; week: number }[] = [
  { id: "neve", label: "Neve", week: 2 },
  { id: "freddo", label: "Freddo", week: 9 },
  { id: "pioggia", label: "Pioggia", week: 45 },
  { id: "caldo", label: "Caldo", week: 30 },
];
const modes = weeks.map(modeOf);

const whole = (n: number) => Math.round(n).toLocaleString("it-IT", { useGrouping: "always" });
const longDate = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "UTC",
});
const days = (n: number) => (Math.round(n) === 1 ? "1 giorno" : `${whole(n)} giorni`);

function headline(week: Week, mode: Mode): [value: string, meaning: string] {
  if (mode === "freddo") return [`${whole(week.min)}°`, "la minima media"];
  if (mode === "caldo") return [`${whole(week.max)}°`, "la massima media"];
  if (mode === "pioggia")
    return [`${whole(week.rain)} mm`, `di pioggia in media, in ${days(week.rainyDays)}`];
  const seen = snowDaysIn(week);
  if (seen === null)
    return [
      days(snow.daysInAllMonths / snow.observedYears),
      "di neve all’anno in media, all’aeroporto",
    ];
  return [
    seen === 0 ? "0 cm" : days(seen),
    `di neve all’aeroporto in queste date, in ${snow.observedYears} anni osservati`,
  ];
}

function facts(week: Week, mode: Mode) {
  return [
    mode !== "caldo" && ["Massima", `${whole(week.max)}°`],
    mode !== "freddo" && ["Minima", `${whole(week.min)}°`],
    mode !== "pioggia" && [`Pioggia, ${days(week.rainyDays)}`, `${whole(week.rain)} mm`],
  ].filter((fact) => fact !== false);
}

/** Ogni anno una colonna: pioggia da zero, oppure dalla minima alla massima. */
function Years({ week, mode }: { week: Week; mode: Mode }) {
  const wet = mode === "neve" || mode === "pioggia";
  const extreme = week.years.reduce(
    (best, values, index) => {
      const score = wet ? values[2] : mode === "freddo" ? -values[0] : values[1];
      return score > best.score ? { score, index } : best;
    },
    { score: -Infinity, index: 0 },
  ).index;
  const [picked, setPicked] = useState<number | null>(null);
  const selected = picked ?? extreme;
  const top = wet
    ? Math.max(20, Math.ceil(Math.max(...week.years.map((y) => y[2])) / 20) * 20)
    : 40;
  const unit = wet ? " mm" : "°";
  const [min, max, rain] = week.years[selected];

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - box.left) / box.width) * week.years.length);
    setPicked(Math.max(0, Math.min(week.years.length - 1, index)));
  };
  const step = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (move === 0) return;
    event.preventDefault();
    setPicked(Math.max(0, Math.min(week.years.length - 1, selected + move)));
  };
  const reading = wet
    ? `${rain.toLocaleString("it-IT", { useGrouping: "always" })} mm`
    : `da ${whole(min)}° a ${whole(max)}°`;

  return (
    <>
      <p className="sg-reading">
        <strong>{FIRST_YEAR + selected}</strong> {reading}
      </p>
      <div
        className="sg-plot"
        data-floating={!wet || undefined}
        role="slider"
        tabIndex={0}
        aria-label={wet ? "Pioggia per anno" : "Temperature per anno"}
        aria-valuemin={FIRST_YEAR}
        aria-valuemax={LAST_YEAR}
        aria-valuenow={FIRST_YEAR + selected}
        aria-valuetext={`${FIRST_YEAR + selected}, ${reading}`}
        onPointerDown={point}
        onPointerMove={point}
        onKeyDown={step}
      >
        {[top / 2, top].map((tick) => (
          <span
            key={tick}
            className="sg-tick"
            style={{ bottom: `${(tick / top) * 100}%` }}
          >
            <span>
              {tick}
              {unit}
            </span>
          </span>
        ))}
        {week.years.map((values, index) => (
          <i
            key={FIRST_YEAR + index}
            data-on={index === selected || undefined}
            style={
              wet
                ? { height: `${(values[2] / top) * 100}%` }
                : {
                    height: `${((values[1] - values[0]) / top) * 100}%`,
                    marginBottom: `calc(${values[0] / top} * var(--plot))`,
                  }
            }
          />
        ))}
      </div>
      <p className="sg-axis" aria-hidden="true">
        <span>{FIRST_YEAR}</span>
        <span>{LAST_YEAR}</span>
      </p>
    </>
  );
}

export function Stagioni({ now }: { now?: Date }) {
  const opened = useMemo(() => now ?? new Date(), [now]);
  const today = weekIndexAt(opened);
  const [index, setIndex] = useState(today);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  const week = weeks[index];
  const mode = modes[index];
  const dark = isDark(week, opened);
  const [value, meaning] = headline(week, mode);
  const label = weekLabel(week);

  return (
    <div className="sg-page">
      <header
        className="sg-hero"
        data-mode={mode}
        data-dark={dark || undefined}
        data-paused={!playing}
      >
        <div className="sg-stage">
          <Weather mode={mode} dark={dark} playing={playing} />
          <div className="sg-text">
            <h1>
              Che tempo fa <em>di solito</em>
            </h1>
            <div className="sg-now" aria-live="polite">
              <p className="sg-when">
                {index === today ? `In questi giorni, ${label}` : label}
              </p>
              <p className="sg-value">{value}</p>
              <p className="sg-meaning">{meaning}</p>
            </div>
            <dl>
              {facts(week, mode).map(([name, amount]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{amount}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Landscape noSnow={snowDaysIn(week) === 0} />
          <button
            type="button"
            className="sg-pause"
            onClick={() => setPlaying(!playing)}
          >
            {playing ? (
              <Pause size={18} aria-hidden />
            ) : (
              <Play size={18} aria-hidden />
            )}
            <span className="sr-only">
              {playing ? "Ferma l’animazione" : "Avvia l’animazione"}
            </span>
          </button>
        </div>
        <div className="sg-controls">
          <div className="sg-modes" role="group" aria-label="Vai a un periodo">
            {MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                data-mode={item.id}
                aria-pressed={mode === item.id}
                onClick={() => setIndex(modes[today] === item.id ? today : item.week)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="sg-year">
            <div className="sg-strip" aria-hidden="true">
              {weeks.map((item, i) => (
                <i
                  key={item.from}
                  data-mode={modes[i]}
                  data-on={i === index || undefined}
                  style={{
                    height: `${(item.max - item.min) * 2.75}px`,
                    marginBottom: `${item.min * 2.75}px`,
                  }}
                />
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={weeks.length - 1}
              value={index}
              aria-label="Settimana dell’anno"
              aria-valuetext={label}
              onChange={(event) => setIndex(Number(event.target.value))}
            />
          </div>
          <p className="sg-months" aria-hidden="true">
            {[..."GFMAMGLASOND"].map((letter, i) => (
              <span key={i}>{letter}</span>
            ))}
          </p>
          <p className="sg-note">
            <span>
              Medie {FIRST_YEAR}–{LAST_YEAR} da un modello meteorologico, non da una
              stazione.
            </span>
            <button
              type="button"
              data-idle={index === today || undefined}
              tabIndex={index === today ? -1 : 0}
              onClick={() => setIndex(today)}
            >
              Torna a oggi
            </button>
          </p>
        </div>
      </header>

      <section aria-labelledby="sg-anni">
        <h2 id="sg-anni">
          {mode === "neve" || mode === "pioggia" ? "La pioggia" : "Minima e massima"},
          anno per anno
        </h2>
        <p className="sg-sub">{label}</p>
        <Years key={index} week={week} mode={mode} />
      </section>

      <section aria-labelledby="sg-neve">
        <h2 id="sg-neve">Quando la neve si è vista</h2>
        <ul className="sg-memories">
          {memories.map((item) => (
            <li key={item.date} className="row-target">
              <h3>{longDate.format(new Date(item.date))}</h3>
              <p>{item.text}</p>
              <a className="row-open" href={item.url}>
                Il Lametino <ArrowUpRight size={15} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <footer className="sg-foot">
        <details>
          <summary>Fonti e metodo</summary>
          <p>
            Temperature e pioggia vengono dalla serie climatica del sito, basata su
            Open-Meteo ed ERA5: valori stimati su una griglia, utili per confrontare gli
            anni. Non sono previsioni né allerte. Un giorno conta come piovoso da 1 mm in
            su. Ogni settimana confronta le stesse date in tutti gli anni.
          </p>
          <p>
            I giorni di neve sono quelli segnalati dalla stazione dell’aeroporto e
            ripubblicati da <a href={SNOW_SOURCE_URL}>Tutiempo</a>:{" "}
            {snow.daysInAllMonths} in {snow.observedYears} anni, tra il 1996 e il 2023.
            Mancano il 2000 e il 2005. In collina può nevicare quando all’aeroporto
            piove.
          </p>
          <p>
            Da dicembre a febbraio la pagina mostra la neve. Poi il freddo, se la minima
            media è sotto i 9°, il caldo, se la massima arriva a 22°, e negli altri casi la
            pioggia. Dopo il tramonto si fa sera anche nel disegno, che è di fantasia e
            realizzato con IA. Fonti controllate il {longDate.format(new Date(CHECKED))}.
          </p>
        </details>
        <a className="sg-link" href="/opendata?tema=climate-territory&dataset=lamezia-climate-daily">
          Apri la serie climatica <ArrowRight size={15} aria-hidden />
        </a>
      </footer>
    </div>
  );
}
