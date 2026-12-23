import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Map as MapIcon,
  MapPin,
  Search,
  X,
} from "lucide-react";
import {
  CircleMarker,
  GeoJSON as Geometry,
  Pane,
  MapContainer,
  TileLayer,
  Tooltip,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { stories, zones, type Zone } from "@/data/leggende";
import "./leggende.css";

const keys = Object.keys(zones) as Zone[];
const bounds = keys.map(
  (k) => [zones[k].lat, zones[k].lon] as [number, number],
);
const labels: Record<Zone, string> = {
  nicastro: "Nicastro",
  zangarona: "Zangarona",
  sambiase: "Caronte",
  eufemia: "Sant’Eufemia",
};
const panels = [
  "anello",
  "canne",
  "ingrid",
  "caronte",
  "ligea",
  "lamo",
  "portosalvo",
  "scheria",
];
const clean = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "")
    .toLowerCase()
    .trim();
function Print({ id }: { id: string }) {
  const i = panels.indexOf(id);
  return (
    <div aria-hidden="true" className="lt-print">
      <span
        className={i < 0 ? "lt-hill" : undefined}
        style={
          i < 0
            ? undefined
            : {
                backgroundPosition:
                  ((i % 4) * 100) / 3 + "% " + (i < 4 ? 0 : 100) + "%",
              }
        }
      />
    </div>
  );
}
function EditorialNote() {
  return (
    <details>
      <summary>Fonti e illustrazioni</summary>
      <p>
        Raccolta parziale. I racconti sono riscritture redazionali delle
        versioni citate. Le scene immaginate e i raccordi fra le storie sono
        scelte narrative. Le interpretazioni sono ipotesi degli autori. Le
        illustrazioni sono di fantasia, generate con IA.
      </p>
    </details>
  );
}
function atlas(area?: Zone) {
  return (
    <a
      className="lt-atlas"
      href={
        "/atlante-territoriale/" +
        (area ? "?luogo=" + encodeURIComponent(zones[area].atlas) : "")
      }
    >
      Apri l’Atlante territoriale <ArrowUpRight size={16} />
    </a>
  );
}
function BaseMap() {
  const [missing, setMissing] = useState(false);
  const [sections, setSections] = useState<GeoJSON.FeatureCollection>();
  useEffect(() => {
    if (!missing) return;
    const controller = new AbortController();
    fetch(
      "/data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
      { signal: controller.signal },
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.type === "FeatureCollection" && Array.isArray(data.features))
          setSections(data);
      })
      .catch(() => {
        /* Zone links and markers still work without either layer. */
      });
    return () => controller.abort();
  }, [missing]);
  return (
    <>
      <TileLayer
        eventHandlers={{ tileerror: () => setMissing(true) }}
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />

      {sections && (
        <Pane
          name="leggende-sezioni"
          style={{ zIndex: 190, pointerEvents: "none" }}
        >
          <Geometry
            data={sections}
            interactive={false}
            attribution='Sezioni ISTAT 2021 · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>'
            style={{
              color: "hsl(var(--foreground))",
              opacity: 0.36,
              weight: 1,
              fillColor: "hsl(var(--card))",
              fillOpacity: 0.73,
            }}
          />
        </Pane>
      )}
    </>
  );
}
export function Leggende() {
  const [path, navigate] = useLocation();
  const params = new URLSearchParams(useSearch());
  const selected = stories.find((s) => s.id === params.get("storia"));
  const area = keys.find((k) => k === params.get("area"));
  const map = params.get("vista") === "mappa";
  const q = params.get("q") || "";
  const matches = stories.filter((s) =>
    clean(
      [
        s.title,
        s.genre,
        s.place,
        ...s.story,
        zones[s.zone].name,
        s.credit,
        s.context.heading,
        ...s.context.paragraphs,
        s.context.credit,
      ].join(" "),
    ).includes(clean(q)),
  );
  const visible = matches.filter((s) => !area || s.zone === area);
  const reader = useRef<HTMLHeadingElement>(null);
  const previous = useRef(selected?.id);
  useEffect(() => {
    if (selected) {
      reader.current?.focus({ preventScroll: true });
      document
        .querySelector(".lt-reader")
        ?.scrollIntoView?.({ block: "start" });
    } else if (previous.current)
      document.getElementById("racconto-" + previous.current)?.focus();
    previous.current = selected?.id;
  }, [selected]);
  function href(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) =>
      v ? next.set(k, v) : next.delete(k),
    );
    return path + (next.size ? "?" + next : "");
  }
  const storyLink = (id: string) => href({ storia: id });
  if (selected) {
    const list = visible.includes(selected) ? visible : stories;
    const next = list[(list.indexOf(selected) + 1) % list.length];
    return (
      <div className="lt-tales lt-reader">
        <Link href={storyLink("")} className="lt-back">
          <ArrowLeft size={18} />
          {map ? "Torna alla mappa" : "Torna ai racconti"}
        </Link>
        <article>
          <Print id={selected.id} />
          <div>
            <p className="lt-kind">
              {selected.genre} · {list.indexOf(selected) + 1} di {list.length}
            </p>
            <h1 ref={reader} tabIndex={-1}>
              {selected.title}
            </h1>
            <Link
              href={href({
                storia: "",
                area: selected.zone,
                vista: "mappa",
                q: "",
              })}
              className="lt-place"
            >
              <MapPin size={16} />
              {selected.place} · {labels[selected.zone]}
            </Link>
            <div className="lt-body">
              {selected.story.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
            <a className="lt-credit" href={selected.url}>
              Fonte · {selected.credit}&nbsp;
              <ArrowUpRight size={15} />
            </a>
          </div>
        </article>
        <section className="lt-context" aria-labelledby="lt-context-heading">
          <div>
            <p className="lt-kind">Il contesto</p>
            <h2 id="lt-context-heading">{selected.context.heading}</h2>
          </div>
          <div>
            {selected.context.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <a className="lt-credit" href={selected.context.url}>
              Per approfondire · {selected.context.credit}{" "}
              <ArrowUpRight size={15} />
            </a>
          </div>
        </section>
        {list.length > 1 && (
          <Link className="lt-next lt-journey" href={storyLink(next.id)}>
            <Print id={next.id} />
            <div>
              <span className="lt-kind">
                {next.id === list[0].id
                  ? "Torna all’inizio"
                  : "Prosegui il viaggio"}{" "}
                · {labels[next.zone]}
              </span>
              {selected.onward.id === next.id && <p>{selected.onward.lead}</p>}
              <span className="lt-destination">
                {next.title} <ArrowRight size={19} />
              </span>
            </div>
          </Link>
        )}
        <div className="lt-foot">
          <div>
            {atlas(selected.zone)}
            <EditorialNote />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="lt-tales">
      <header className="lt-night">
        <p>
          <span aria-hidden="true">✦</span> Lamezia Terme
        </p>
        <h1>
          Leggende <em>del Lametino</em>
        </h1>
        <div>
          {!q && !area && !map ? (
            <Link className="lt-start" href={storyLink(stories[0].id)}>
              Inizia il viaggio <ArrowRight size={17} />
            </Link>
          ) : null}
          <small>
            {stories.length} racconti <span>·</span> {keys.length} zone
          </small>
        </div>
      </header>
      <div className="lt-tools">
        <nav aria-label="Esplora la raccolta">
          <Link
            aria-current={!map ? "page" : undefined}
            href={href({ vista: "" })}
          >
            <BookOpen size={18} />
            Racconti
          </Link>
          <Link
            aria-current={map ? "page" : undefined}
            href={href({ vista: "mappa" })}
          >
            <MapIcon size={18} />
            Mappa
          </Link>
        </nav>
        <label className="lt-find">
          <Search size={17} />
          <input
            type="search"
            aria-label="Cerca nei racconti"
            value={q}
            onChange={(e) =>
              navigate(href({ q: e.target.value }), { replace: true })
            }
            placeholder="Cerca…"
          />
        </label>
        <label className="lt-area">
          <MapPin size={16} />
          <select
            aria-label="Zona"
            value={area ?? ""}
            onChange={(e) => navigate(href({ area: e.target.value }))}
          >
            <option value="">Tutte le zone</option>
            {keys.map((k) => (
              <option key={k} value={k}>
                {labels[k]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <span className="sr-only" role="status">
        {visible.length} di {stories.length} racconti
      </span>
      <div className={map ? "lt-spread" : undefined}>
        {map && (
          <aside>
            <MapContainer
              className="lt-map"
              bounds={bounds}
              boundsOptions={{ padding: [58, 52] }}
              zoomSnap={0.25}
              scrollWheelZoom={false}
            >
              <BaseMap />
              {keys.map((k) => {
                const count = matches.filter((s) => s.zone === k).length;
                return count ? (
                  <CircleMarker
                    key={k}
                    center={[zones[k].lat, zones[k].lon]}
                    radius={area === k ? 15 : 11}
                    pathOptions={{
                      color: "hsl(var(--card))",
                      weight: 3,
                      fillColor:
                        area === k
                          ? "hsl(var(--brand))"
                          : "hsl(var(--primary))",
                      fillOpacity: 1,
                    }}
                    eventHandlers={{
                      click: () =>
                        navigate(href({ area: k === area ? "" : k })),
                    }}
                  >
                    <Tooltip
                      permanent
                      direction={k === "nicastro" ? "top" : "bottom"}
                      offset={[
                        k === "eufemia" ? 9 : k === "zangarona" ? -6 : 0,
                        k === "nicastro" ? -12 : 12,
                      ]}
                    >
                      {labels[k]} · {count}
                    </Tooltip>
                  </CircleMarker>
                ) : null;
              })}
            </MapContainer>
            <p>
              Le posizioni indicano le zone dei racconti e sono approssimative.
            </p>
          </aside>
        )}
        <section aria-label="Racconti" className="lt-shelf">
          {visible.map((s) => (
            <article key={s.id}>
              <Link href={storyLink(s.id)} id={"racconto-" + s.id}>
                <Print id={s.id} />
                <div className="lt-info">
                  <p className="lt-kind">{s.genre}</p>
                  <h2>{s.title}</h2>
                  <p className="lt-location">
                    <MapPin size={14} />
                    {labels[s.zone]}
                    <ArrowRight size={17} />
                  </p>
                </div>
              </Link>
            </article>
          ))}
          {!visible.length && (
            <div className="lt-empty">
              <p>Nessun racconto trovato.</p>
              <Link href={href({ area: "", q: "" })}>
                <X size={16} />
                Azzera i filtri
              </Link>
            </div>
          )}
        </section>
      </div>
      <div className="lt-foot">
        {atlas(area)}
        <EditorialNote />
      </div>
    </div>
  );
}
