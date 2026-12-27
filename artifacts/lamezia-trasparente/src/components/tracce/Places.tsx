import { useEffect, useRef, useState } from "react";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowUpRight, MapPin, X } from "lucide-react";
import {
  MapContainer,
  Marker,
  useMap,
  useMapEvents,
  type MarkerProps,
} from "react-leaflet";
import { Link, useLocation, useSearch } from "wouter";
import { textures } from "@/assets/tracce";
import { BaseMap } from "@/components/territory/BaseMap";
import { periods, traceHref, tracesIn } from "@/data/tracce";
import {
  areas,
  isPlace,
  placeIds,
  places,
  type HistoricPlace,
} from "@/data/tracceLuoghi";
import { MoreLinks } from "./MoreLinks";

const entries = placeIds.map((id) => {
  const found = tracesIn(id);
  return {
    id,
    place: places[id] as HistoricPlace,
    found,
    layers: periods.filter((p) => found.some((t) => t.period === p)),
    heard: found.every((t) => t.heard),
  };
});
type Entry = (typeof entries)[number];
type LeafletMap = ReturnType<typeof useMap>;

const mapped = periods.filter((p) => entries.some((e) => e.layers.includes(p)));
// The first view stays on the city. The surroundings are in the list.
const city = entries.filter((e) => e.place.area !== "dintorni");
const points = (items: Entry[]) => items.map((e) => e.place.at);
const middle = (items: Entry[]): [number, number] => [
  items.reduce((sum, e) => sum + e.place.at[0], 0) / items.length,
  items.reduce((sum, e) => sum + e.place.at[1], 0) / items.length,
];
const still = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** Places closer than a fingertip share a mark until the map is enlarged. */
function group(map: LeafletMap, items: Entry[], selected?: Entry) {
  const groups: { items: Entry[]; at: ReturnType<LeafletMap["project"]> }[] =
    [];
  for (const entry of items) {
    const at = map.project(entry.place.at);
    const near =
      entry !== selected &&
      groups.find((g) => g.items[0] !== selected && g.at.distanceTo(at) < 36);
    if (near) near.items.push(entry);
    else groups.push({ items: [entry], at });
  }
  return groups.map((g) => g.items);
}

function Marks({
  items,
  frame,
  selected,
  choose,
}: {
  items: Entry[];
  frame: Entry[];
  selected?: Entry;
  choose: (entry: Entry) => void;
}) {
  const map = useMap();
  const [, redraw] = useState(map.getZoom());
  useMapEvents({ zoomend: () => redraw(map.getZoom()) });
  const framed = frame.map((e) => e.id).join();
  const opened = useRef(false);
  useEffect(() => {
    const motion = { animate: opened.current && !still() };
    opened.current = true;
    if (selected)
      map.setView(
        selected.place.at,
        selected.place.approximate ? 14 : 16,
        motion,
      );
    else
      map.fitBounds(points(frame), {
        padding: [36, 36],
        maxZoom: 15,
        ...motion,
      });
    // The ids stand for the frame, which is rebuilt at each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, selected, framed]);
  return group(map, items, selected).map((g) => {
    const [first] = g;
    const many = g.length > 1;
    const kind = many
      ? "tr-many"
      : [
          first.heard && "tr-heard",
          first.place.approximate && "tr-near",
          first === selected && "tr-on",
        ]
          .filter(Boolean)
          .join(" ");
    return (
      <Marker
        key={g.map((e) => e.id).join()}
        position={middle(g)}
        title={g.map((e) => e.place.name).join(", ")}
        zIndexOffset={first === selected ? 1000 : 0}
        icon={
          divIcon({
            className: "tr-pin " + kind,
            html: `<i>${many ? g.length : ""}</i>`,
            iconSize: [44, 44],
          }) as unknown as MarkerProps["icon"]
        }
        eventHandlers={{
          click: () =>
            many
              ? map.fitBounds(points(g), {
                  padding: [56, 56],
                  maxZoom: 17,
                  animate: !still(),
                })
              : choose(first),
        }}
      />
    );
  });
}

function Card({ entry, close }: { entry: Entry; close: string }) {
  const { place, found, layers } = entry;
  const more = [
    ...new Map(
      [...(place.related ?? []), ...found.flatMap((t) => t.related)].map(
        (r) => [r.href, r],
      ),
    ).values(),
  ];
  return (
    <section className="tr-card" aria-labelledby="tr-card">
      <Link className="tr-close" href={close} aria-label="Chiudi la scheda">
        <X size={20} aria-hidden="true" />
      </Link>
      <h2 id="tr-card" tabIndex={-1}>
        {place.name}
      </h2>
      <ol>
        {layers.map((p) => (
          <li
            key={p.id}
            style={
              { "--tile": `url("${textures[p.id]}")` } as React.CSSProperties
            }
          >
            <p>
              {p.name} <small>{p.years}</small>
            </p>
            {found
              .filter((t) => t.period === p)
              .map((t) => (
                <Link key={t.id + t.title} href={traceHref(t.id)}>
                  {t.title}
                </Link>
              ))}
          </li>
        ))}
      </ol>
      <p className="tr-links">
        <MoreLinks items={more} />
        {place.atlas && (
          <Link
            className="tr-more"
            href={
              "/atlante-territoriale/?luogo=" + encodeURIComponent(place.atlas)
            }
          >
            <MapPin size={16} aria-hidden="true" />
            <span>Atlante territoriale</span>
          </Link>
        )}
        {place.osm && (
          <a
            href={"https://www.openstreetmap.org/" + place.osm}
            target="_blank"
            rel="noopener noreferrer"
          >
            OpenStreetMap <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        )}
      </p>
    </section>
  );
}

export default function Places() {
  const [, navigate] = useLocation();
  const params = new URLSearchParams(useSearch());
  const id = params.get("luogo");
  const selected = isPlace(id) ? entries.find((e) => e.id === id) : undefined;
  const period = mapped.find((p) => p.id === params.get("epoca"));
  const shown = entries.filter((e) => !period || e.layers.includes(period));
  const drawn =
    selected && !shown.includes(selected) ? [...shown, selected] : shown;
  const frame = period ? shown : city;
  const root = useRef<HTMLDivElement>(null);
  const arrived = useRef(false);
  const previous = useRef<string | undefined>(undefined);

  function href(changes: { luogo?: string; epoca?: string }) {
    const next = new URLSearchParams({ vista: "luoghi" });
    const epoca = changes.epoca ?? period?.id;
    if (epoca) next.set("epoca", epoca);
    if (changes.luogo) next.set("luogo", changes.luogo);
    return "/tracce/?" + next;
  }

  useEffect(() => {
    const first = !arrived.current;
    arrived.current = true;
    const card = document.getElementById("tr-card");
    if (!card) {
      if (previous.current)
        document
          .getElementById("luogo-" + previous.current)
          ?.focus({ preventScroll: true });
      previous.current = undefined;
      return;
    }
    previous.current = selected?.id;
    card.focus({ preventScroll: true });
    const { top } = card.getBoundingClientRect();
    if (first || top < 0 || top > window.innerHeight - 140)
      root.current?.scrollIntoView?.({ block: "start" });
  }, [selected]);

  return (
    <div className="tr-places" ref={root}>
      <div className="tr-map">
        <MapContainer
          bounds={points(city)}
          boundsOptions={{ padding: [36, 36] }}
          zoomSnap={0.25}
          scrollWheelZoom={false}
        >
          <BaseMap />
          <Marks
            items={drawn}
            frame={frame}
            selected={selected}
            choose={(e) => navigate(href({ luogo: e.id }))}
          />
        </MapContainer>
      </div>
      <div className="tr-sheet">
        {selected && <Card entry={selected} close={href({})} />}
        <label className="tr-filter">
          <span>Epoca</span>
          <select
            value={period?.id ?? ""}
            onChange={(e) => navigate(href({ epoca: e.target.value }))}
          >
            <option value="">Tutte</option>
            {mapped.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <p className="sr-only" role="status">
          {shown.length} luoghi
        </p>
        {Object.entries(areas).map(([area, name]) => {
          const list = shown.filter((e) => e.place.area === area);
          return (
            list.length > 0 && (
              <div key={area}>
                <h2>{name}</h2>
                <ul>
                  {list.map((e) => (
                    <li key={e.id}>
                      <Link
                        id={"luogo-" + e.id}
                        href={href({ luogo: e.id })}
                        aria-current={e === selected ? "true" : undefined}
                      >
                        <span>{e.place.name}</span>
                        <small>{e.layers.map((p) => p.name).join(", ")}</small>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )
          );
        })}
      </div>
    </div>
  );
}
