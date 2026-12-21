import { useState } from "react";
import { useSearch } from "wouter";
import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { stories, zones, type Zone } from "@/data/leggende";
import hill from "@/assets/vocabolario.webp";

const keys = Object.keys(zones) as Zone[];
const clean = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "")
    .toLowerCase()
    .trim();

export function Leggende() {
  const params = new URLSearchParams(useSearch());
  const selected = stories.find((s) => s.id === params.get("storia"));
  const area = selected?.zone ?? keys.find((k) => k === params.get("area"));
  const [query, setQuery] = useState("");
  const matches = stories.filter((s) =>
    clean(
      [s.title, s.genre, s.place, s.story, zones[s.zone].name, s.credit].join(
        " ",
      ),
    ).includes(clean(query)),
  );
  const visible = matches.filter((s) =>
    selected ? selected.id === s.id : !area || s.zone === area,
  );
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header
        className="rounded-3xl bg-foreground bg-cover bg-center px-6 py-10 text-background md:p-12"
        style={{
          backgroundImage:
            "linear-gradient(90deg,hsl(var(--foreground) / .99),hsl(var(--foreground) / .88) 60%,hsl(var(--foreground) / .68)), url(" +
            hill +
            ")",
        }}
      >
        <p className="text-xs font-bold uppercase tracking-widest text-background">
          Memoria orale e scritta · Lamezia Terme
        </p>
        <h1 className="my-4 font-serif text-4xl md:text-6xl">
          Leggende del Lametino
        </h1>
        <p>
          Di giorno le fate ballano a Zangarona. Di notte scendono lungo il
          Canne.
        </p>
      </header>
      <nav aria-label="Zone dei racconti" className="my-5 flex flex-wrap gap-2">
        {(["", ...keys] as (Zone | "")[]).map((k) => (
          <a
            key={k}
            href={k ? "/leggende/?area=" + k : "/leggende/"}
            aria-current={(!k && !area) || k === area ? "page" : undefined}
            className="rounded-full border px-4 py-3 text-sm font-medium aria-[current=page]:bg-foreground aria-[current=page]:text-background"
          >
            {k ? zones[k].name : "Tutte le zone"}
          </a>
        ))}
      </nav>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <aside className="lg:sticky lg:top-24">
          <MapContainer
            className="isolate z-0 h-64 rounded-2xl lg:h-[420px]"
            bounds={keys.map(
              (k) => [zones[k].lat, zones[k].lon] as [number, number],
            )}
            boundsOptions={{ padding: [32, 36] }}
            scrollWheelZoom={false}
          >
            <TileLayer
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            {keys.map((k) => {
              const z = zones[k];
              const count = matches.filter((s) => s.zone === k).length;
              return count ? (
                <CircleMarker
                  key={k}
                  center={[z.lat, z.lon]}
                  radius={area === k ? 16 : 12}
                  pathOptions={{
                    color: "hsl(var(--card))",
                    weight: 3,
                    fillColor:
                      area === k ? "hsl(var(--brand))" : "hsl(var(--primary))",
                    fillOpacity: 1,
                  }}
                  eventHandlers={{
                    click: () => window.location.assign("/leggende/?area=" + k),
                  }}
                >
                  <Tooltip direction="top">
                    {z.name} · {count}
                  </Tooltip>
                </CircleMarker>
              ) : null;
            })}
          </MapContainer>
          <p className="my-3 text-sm text-muted-foreground">
            Seleziona un cerchio per leggere le storie della zona. I cerchi
            indicano riferimenti geografici, anche per racconti che abbracciano
            l’intera piana.
          </p>
          <a
            className="underline"
            href={
              "/atlante-territoriale/" +
              (area ? "?luogo=" + encodeURIComponent(zones[area].atlas) : "")
            }
          >
            Apri l’Atlante territoriale →
          </a>
        </aside>
        <section aria-label="Racconti">
          {!selected && (
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca fate, Ligea, castello…"
              aria-label="Cerca nei racconti"
              className="w-full rounded-xl border bg-background p-3"
            />
          )}
          <p role="status" className="my-4 text-sm text-muted-foreground">
            {visible.length} di {stories.length} · Raccolta parziale
          </p>
          {!visible.length && (
            <button className="underline" onClick={() => setQuery("")}>
              Nessun risultato. Cancella la ricerca
            </button>
          )}
          {visible.map((s) => (
            <article key={s.id} className="border-t py-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {s.genre} · {zones[s.zone].name}
              </p>
              <h2 className="my-2 font-serif text-3xl">
                <a
                  className="hover:underline"
                  href={"/leggende/?storia=" + s.id}
                >
                  {s.title}
                </a>
              </h2>
              <p className="text-sm font-medium">{s.place}</p>
              <p className="my-4 leading-7">{s.story}</p>
              <a className="text-sm underline underline-offset-4" href={s.url}>
                Fonte · {s.credit} ↗
              </a>
            </article>
          ))}
          <p className="border-t py-4 text-sm">
            Sintesi redazionali. Le fonti documentano le versioni dei racconti.
            Le interpretazioni sono ipotesi degli autori.
          </p>
        </section>
      </div>
    </div>
  );
}
