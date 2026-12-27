import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ChevronRight,
  Download,
  MapPin,
  Satellite,
} from "lucide-react";
import { AtlasSwitcher } from "../AtlasShell";
import { Air, Details, SirFacts, Sources } from "./Evidence";
import ObservationMap from "./Map";
import {
  cellLocation,
  geo,
  relative,
  hour,
  label,
  level,
  recurrence,
  registry,
  shortDate,
  when,
  type Episode,
} from "./model";
import { useFeed } from "./useFeed";
import "./observatory.css";

const modes = {
  events: "Episodi",
  zones: "Zone ricorrenti",
  air: "Aria e vento",
};
type Mode = keyof typeof modes;
const types = {
  all: "Tutti gli episodi",
  site: "Sito documentato",
  point: "Innesco documentato",
  repeat: "Segnale ripetuto",
  verify: "Da verificare",
};
const selectType = (e: Episode, k: string) =>
  k === "site"
    ? !!e.record
    : k === "point"
      ? !!e.record?.ignition
      : k === "repeat"
        ? !!e.repeat
        : k === "verify"
          ? !e.record && !e.repeat
          : true;
const urlKey = () => new URLSearchParams(location.search).get("episodio") ?? "";
const sir = "ex-sir-20260628";
function save(items: Episode[]) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(geo(items))], { type: "application/geo+json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "lamezia-episodi-ambientali.geojson";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function Filter({
  title,
  value,
  options,
  change,
}: {
  title: string;
  value: string;
  options: Record<string, string>;
  change: (k: string) => void;
}) {
  return (
    <label className="oa-field">
      {title}
      <select value={value} onChange={(ev) => change(ev.target.value)}>
        {Object.entries(options).map(([v, label]) => (
          <option key={v} value={v}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
export default function Explorer() {
  const { feed, status } = useFeed();
  const [mode, setMode] = useState<Mode>("events");
  const [year, setYear] = useState("");
  const [kind, setKind] = useState("all");
  const [active, setActive] = useState(urlKey);
  const [area, setArea] = useState("");
  const [cycle, setCycle] = useState("");
  const [limit, setLimit] = useState(24);
  const panel = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const all = useMemo(() => registry(feed), [feed]);
  const items = useMemo(
    () => all.filter((e) => e.date.startsWith(year) && selectType(e, kind)),
    [all, year, kind],
  );
  const years = [...new Set(all.map((e) => e.date.slice(0, 4)))];
  const cells = useMemo(() => recurrence(items), [items]);
  const cell = mode === "zones" ? cells.find((c) => c.id === area) : undefined;
  const selected = items.find((e) => e.id === active);
  const list = cell?.list ?? items;
  const repeat = all.find(
    (e) =>
      e.repeat &&
      Date.now() - Date.parse(e.repeat) < 3 * 3600000 &&
      Date.parse(e.repeat) <= Date.now(),
  );
  const stale =
    !feed.cycle || Date.now() - Date.parse(feed.cycle) > 2 * 3600000;
  const zoneList = mode === "zones" && !cell;
  const downloadable = zoneList ? cells.flatMap((c) => c.list) : list;
  useEffect(() => {
    const title = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const desc = meta?.getAttribute("content");
    document.title =
      "Osservatorio ambientale · Atlante territoriale | Lamezia Trasparente";
    meta?.setAttribute(
      "content",
      "Segnali termici a Lamezia Terme dal 2012, siti documentati, aree di origine stimate e dati della qualità dell’aria al Municipio.",
    );
    const pop = () => {
      setActive(urlKey());
      setCycle("");
      setArea("");
      setMode("events");
      setYear("");
      setKind("all");
    };
    window.addEventListener("popstate", pop);
    return () => {
      document.title = title;
      if (desc) meta?.setAttribute("content", desc);
      window.removeEventListener("popstate", pop);
    };
  }, []);
  function choose(id: string, focus = false) {
    setActive(id);
    setCycle("");
    const url = new URL(location.href);
    if (id) url.searchParams.set("episodio", id);
    else url.searchParams.delete("episodio");
    if (url.searchParams.get("tema") === "ambiente") {
      url.hash = "";
      window.history.replaceState(window.history.state, "", url);
    }
    if (focus)
      requestAnimationFrame(() => {
        panel.current?.focus({ preventScroll: true });
        const top = map.current?.getBoundingClientRect().top ?? 100;
        if (top < 54 || top > window.innerHeight / 2)
          map.current?.scrollIntoView({ block: "start", behavior: "instant" });
      });
  }
  function reset() {
    choose("");
    setArea("");
    setLimit(24);
  }
  function jump(id: string) {
    setYear("");
    setKind("all");
    setArea("");
    setMode("events");
    choose(id, true);
  }
  function toCell(id: string) {
    choose("");
    setArea(id);
    setLimit(24);
    requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }));
  }
  const common = {
    items,
    selected,
    cycle,
    select: (id: string) => choose(id, true),
    selectCell: toCell,
  };
  return (
    <div className="atlas-explorer oa">
      <header className="oa-line oa-header">
        <AtlasSwitcher edition="environment" />
        <a href="#oa-metodo">
          Fonti e metodo <ArrowDown size={14} aria-hidden />
        </a>
      </header>
      <div className="oa-lead">
        <div>
          <h1>Osservatorio ambientale</h1>
          <p>
            Le prime rilevazioni aiutano a circoscrivere il luogo di origine.
            Per accertare il punto d’innesco serve una fonte documentale.
          </p>
        </div>
        <div className="oa-state">
          <div>
            <Satellite size={16} aria-hidden />{" "}
            {status === "loading"
              ? "Verifica del flusso…"
              : status === "offline"
                ? "Ultima copia disponibile"
                : stale
                  ? "Dati in ritardo"
                  : "Ultimo ciclo Meteosat"}
          </div>
          <strong>{when(feed.cycle)}</strong>
          <small>Ora italiana · Servizio sperimentale</small>
        </div>
      </div>
      {(feed.problems.length > 0 || feed.missing.length > 0) && (
        <p className="oa-note" role="status">
          Acquisizione parziale. {feed.problems.join(", ")} ·{" "}
          {feed.missing.length} cicli da recuperare. Restano visibili i dati
          precedenti.
        </p>
      )}
      {repeat && (
        <button
          type="button"
          className="oa-notice"
          onClick={() => jump(repeat.id)}
        >
          Segnale termico ripetuto alle {hour(repeat.repeat!)} · Apri la scheda
          da verificare <ChevronRight size={16} />
        </button>
      )}
      <div className="oa-line oa-toolbar">
        <div className="oa-nav" role="group" aria-label="Vista osservatorio">
          {(Object.keys(modes) as Mode[]).map((k) => (
            <button
              type="button"
              key={k}
              aria-pressed={mode === k}
              onClick={() => {
                setMode(k);
                reset();
              }}
            >
              {modes[k]}
            </button>
          ))}
        </div>
        {mode !== "air" && (
          <button
            type="button"
            className="oa-clear"
            disabled={!downloadable.length}
            onClick={() => save(downloadable)}
          >
            <Download size={15} aria-hidden /> GeoJSON · {downloadable.length}
          </button>
        )}
      </div>
      {mode === "air" ? (
        <Air feed={feed} />
      ) : (
        <>
          <div className="oa-filters">
            <label className="oa-field">
              Anno
              <select
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  reset();
                }}
              >
                <option value="">Tutti gli anni</option>
                {years.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
            <Filter
              title="Verifica"
              value={kind}
              options={types}
              change={(k) => {
                setKind(k);
                reset();
              }}
            />
            <button className="oa-link" type="button" onClick={() => jump(sir)}>
              Caso ex SIR · 28 giugno 2026{" "}
              <ChevronRight aria-hidden size={16} />
            </button>
          </div>
          {mode === "zones" ? (
            <p className="oa-hint">
              Celle di circa 1 km² con osservazioni in almeno due giorni
              distinti. Le distanze partono dal centro della cella. Il calore
              persistente può produrre più segnali. Le celle non misurano il
              rischio.
            </p>
          ) : (
            <p className="oa-hint">
              {items.length} episodi · {items.filter((e) => e.origin).length}{" "}
              localizzabili · {items.filter((e) => e.record).length} siti
              documentati · {items.filter((e) => e.record?.ignition).length}{" "}
              inneschi documentati. Copertura parziale, soprattutto nel 2026.
            </p>
          )}
          <div className="oa-panes">
            <div ref={map} className="oa-mapblock">
              {selected && !selected.origin ? (
                <div className="oa-unmapped">
                  <MapPin size={28} aria-hidden />
                  <strong>Località senza coordinate verificate</strong>
                  <p>
                    Il sito è citato da una fonte. Non è stato assegnato un
                    punto convenzionale.
                  </p>
                </div>
              ) : (
                <ObservationMap
                  {...common}
                  cells={mode === "zones" ? cells : undefined}
                  cell={cell}
                />
              )}
              <div className="oa-legend">
                {selected ? (
                  selected.origin && (
                    <>
                      <span>
                        <i className="oa-ring" />
                        {selected.record?.ignition
                          ? "Precisione riportata"
                          : "Area di ricerca"}
                      </span>
                      <span>
                        <i className="oa-blue" />
                        VIIRS
                      </span>
                      <span>
                        <i />
                        Meteosat
                      </span>
                      {selected.id === sir && (
                        <small>Sentinel-2 · 27 giugno, prima del rogo</small>
                      )}
                    </>
                  )
                ) : mode === "zones" ? (
                  <>
                    <span>
                      <i className="oa-yellow" />
                      2–3 giorni
                    </span>
                    <span>
                      <i />
                      4–5
                    </span>
                    <span>
                      <i className="oa-red" />6 o più
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      <i className="oa-blue" />
                      Sito documentato
                    </span>
                    <span>
                      <i className="oa-red" />
                      Più letture
                    </span>
                    <span>
                      <i className="oa-yellow" />
                      Una lettura
                    </span>
                  </>
                )}
              </div>
              <p className="oa-small">
                {!selected && mode === "events"
                  ? "I simboli rappresentano centri indicativi. Seleziona un episodio per vedere l’area di ricerca. "
                  : ""}
                Le osservazioni riguardano il calore. La diffusione dei fumi e
                l’esposizione nei quartieri richiedono altre misure.
              </p>
            </div>
            <div className="oa-panel" ref={panel} tabIndex={-1}>
              {selected ? (
                <Details
                  episode={selected}
                  cycle={cycle}
                  onCycle={(next) => {
                    setCycle(next);
                    if (window.matchMedia("(max-width: 899px)").matches)
                      map.current?.scrollIntoView({
                        block: "start",
                        behavior: "instant",
                      });
                  }}
                  close={() => choose("", true)}
                />
              ) : (
                <>
                  <div className="oa-line">
                    <h2 aria-live="polite">
                      {zoneList
                        ? "Zone ricorrenti"
                        : cell
                          ? "Zona " + cell.id
                          : "Registro degli episodi"}
                    </h2>
                    {cell ? (
                      <button
                        type="button"
                        className="oa-clear"
                        onClick={() => toCell("")}
                      >
                        Tutte le zone
                      </button>
                    ) : (
                      <strong>{zoneList ? cells.length : list.length}</strong>
                    )}
                  </div>
                  {active && status !== "loading" && (
                    <p role="status">
                      Scheda non disponibile nella copia corrente.
                    </p>
                  )}
                  {!downloadable.length && (
                    <p role="status">
                      Nessun risultato per questi filtri. Ciò non esclude eventi
                      sul territorio.
                    </p>
                  )}
                  <div className="oa-list">
                    {zoneList
                      ? cells.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => toCell(c.id)}
                          >
                            <span>
                              <b>Zona {c.id}</b>
                              <small>{cellLocation(c.id)}</small>
                              <small>
                                {c.list.length} episodi · {c.years}{" "}
                                {c.years === 1 ? "anno" : "anni"}
                              </small>
                            </span>
                            <strong>{c.days} giorni</strong>
                            <ChevronRight size={16} aria-hidden />
                          </button>
                        ))
                      : list.slice(0, limit).map((e) => (
                          <button
                            key={e.id}
                            type="button"
                            onClick={() => choose(e.id, true)}
                          >
                            <span>
                              <b>{label(e)}</b>
                              {!e.record && e.origin && (
                                <small>{relative(e.origin)}</small>
                              )}
                              <small>
                                {shortDate(e.date)}
                                {e.points[0] && " · " + hour(e.points[0].t)}
                              </small>
                            </span>
                            <span className={e.record ? "oa-tag" : "oa-small"}>
                              {level(e)}
                            </span>
                            <ChevronRight size={16} aria-hidden />
                          </button>
                        ))}
                    {!zoneList && list.length > limit && (
                      <button
                        type="button"
                        className="oa-more"
                        onClick={() => setLimit((n) => n + 24)}
                      >
                        Mostra altri episodi ({list.length - limit})
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
          {selected?.id === sir && <SirFacts />}
        </>
      )}
      <Sources feed={feed} />
    </div>
  );
}
