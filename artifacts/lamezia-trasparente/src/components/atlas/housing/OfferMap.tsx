import { etichetteRade } from "@/lib/zoneCitta";
import { useEffect, useRef } from "react";
import L from "leaflet";
import { readNetwork } from "@/pages/mobilita/load";
import { geo } from "@/pages/mobilita/routing";
import { atlasColors as colors } from "@/lib/spatial/atlasView";
import { features } from "./Map";
import { last } from "./model";
import {
  archive,
  services,
  type Observation,
  type Point,
  type Service,
} from "./offerModel";

type Pin = Pick<Observation, "id" | "street" | "market"> &
  Partial<Pick<Observation, "price" | "priceReview">>;
type Props = {
  streets?: typeof archive.streets;
  rows: Pin[];
  selected: Pin;
  select: (id: string) => void;
  service: Service;
  focus: boolean;
};

const places = etichetteRade(1.4).map(
  ({ name, lat, lon }): [string, Point] => [name, [lat, lon]],
);

export function OfferMap({
  rows,
  selected,
  select,
  service,
  focus,
  streets = archive.streets,
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const instance = useRef<L.Map | null>(null);
  useEffect(() => {
    const map = L.map(box.current!, {
      scrollWheelZoom: false,
      preferCanvas: true,
      zoomSnap: 0.25,
      minZoom: 10,
      maxZoom: 18,
    }).setView([38.962, 16.3], 13);
    instance.current = map;
    map.attributionControl.setPrefix(false);
    map.attributionControl.addAttribution(
      'ANNCSU · OMI · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>',
    );
    L.geoJSON(features(last, true), {
      interactive: false,
      style: {
        weight: 1,
        color: colors.missing,
        fillColor: colors.symbolArea,
        fillOpacity: 0.37,
        opacity: 0.6,
      },
    }).addTo(map);
    const stop = new AbortController();
    // Reuse the local mobility layer. No street or listing goes to a tile provider.
    readNetwork(stop.signal)
      .then((net) => {
        if (stop.signal.aborted) return;
        const lines: Point[][] = [];
        for (let i = 0; i < net.edges.length; i += 4) {
          const a = net.edges[i],
            b = net.edges[i + 1];
          if (a < net.walking && b < net.walking)
            lines.push([geo(net, a), geo(net, b)]);
        }
        L.polyline(lines, {
          weight: 1,
          opacity: 0.38,
          color: colors.missingEdge,
          interactive: false,
        })
          .addTo(map)
          .bringToBack();
      })
      .catch(() => {
        /* The local zones and list remain available offline. */
      });
    for (const [name, point] of places)
      L.marker(point, {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          className: "of-place",
          html: name,
          iconSize: [100, 18],
        }),
      }).addTo(map);

    return () => {
      stop.abort();
      map.remove();
      instance.current = null;
    };
  }, []);
  useEffect(() => {
    const map = instance.current!;
    const layer = L.layerGroup().addTo(map);
    const bounds = L.latLngBounds([]);
    const tags: { pin: L.Marker; current: boolean }[] = [];
    const byStreet = new Map<string, Pin[]>();
    for (const row of rows) {
      if (!byStreet.has(row.street)) byStreet.set(row.street, []);
      byStreet.get(row.street)!.push(row);
    }
    const local = focus && streets[selected.street].cells.length > 0;
    for (const [street, items] of byStreet) {
      const on = street === selected.street;
      const { cells, nearby } = streets[street];
      if (!cells.length || (local && !on)) continue;
      const target = on ? selected : items[0];
      // A repeated tap on a grouped marker cycles through the offers on the street.
      const next = on
        ? items[(items.indexOf(selected) + 1) % items.length]
        : target;
      for (const p of cells) {
        bounds.extend(p);
        L.circleMarker(p, {
          radius: on ? 6 : 4,
          weight: 1,
          color: colors.sectionEdge,
          fillColor: on ? colors.selected : colors.symbol,
          fillOpacity: 0.94,
        })
          .on("click", () => select(next.id))
          .addTo(layer);
      }
      const text = document.createElement("span");
      text.textContent = street;
      const middle = cells[Math.floor(cells.length / 2)];
      const label =
        items.length > 1
          ? items.length + " annunci"
          : target.price === undefined
            ? "1 annuncio"
            : target.priceReview
              ? "Da verificare"
              : target.price.toLocaleString("it-IT", { useGrouping: "always" }) +
                " €" +
                (target.market === "rent" ? "/mese" : "");
      if (!local) {
        const pin = L.marker(middle, {
          title:
            street + " · " + label + (items.length > 1 ? " · Sfoglia" : ""),
          zIndexOffset: on ? 1000 : 50,
          icon: L.divIcon({
            className: "of-marker" + (on ? " is-current" : ""),
            html: label,
            iconSize: [86, 28],
            iconAnchor: [43, 36],
          }),
        })
          .bindTooltip(text)
          .on("click", () => select(next.id))
          .addTo(layer);
        tags.push({ pin, current: on });
      }
      if (on)
        for (const p of nearby[service]?.points ?? []) {
          bounds.extend(p);
          const title = document.createElement("span");
          title.textContent = nearby[service]?.name || services[service];
          L.circleMarker(p, {
            radius: 6,
            weight: 2,
            color: colors.sectionEdge,
            fillColor: colors.pin,
            fillOpacity: 1,
          })
            .bindTooltip(title, {
              permanent: local,
              direction: "top",
              offset: [0, -6],
            })
            .addTo(layer);
        }
    }
    // Keep the selected price readable. Others reappear on zoom.
    tags.sort((a, b) => Number(b.current) - Number(a.current));
    const arrange = () => {
      const occupied: L.Point[] = [];
      for (const { pin } of tags) {
        const p = map.latLngToContainerPoint(pin.getLatLng());
        const visible = !occupied.some(
          (q) => Math.abs(p.x - q.x) < 92 && Math.abs(p.y - q.y) < 33,
        );
        const el = pin.getElement();
        if (el) el.hidden = !visible;
        if (visible) occupied.push(p);
      }
    };
    const fit = () => {
      map.invalidateSize();
      if (bounds.isValid())
        map.fitBounds(bounds, {
          animate: false,
          padding: [55, 48],
          maxZoom: local ? 16.5 : 15,
        });
      else map.setView([38.95, 16.3], 12, { animate: false });
      arrange();
    };
    const resize = new ResizeObserver(fit);
    resize.observe(box.current!);
    map.on("zoomend", arrange);
    fit();
    return () => {
      resize.disconnect();
      map.off("zoomend", arrange);
      layer.remove();
    };
  }, [rows, selected, select, service, focus, streets]);
  return (
    <div
      ref={box}
      className="of-map"
      role="region"
      aria-label="Vie degli annunci e servizi censiti"
    />
  );
}
