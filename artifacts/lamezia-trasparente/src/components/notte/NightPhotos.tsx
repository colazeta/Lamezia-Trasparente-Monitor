import { useRef, useState, type PointerEvent } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { ArrowUpRight, MapPin } from "lucide-react";
import "./nightPhotos.css";

export interface PhotoRoad {
  posizione: number;
  titolo: string;
  text: string[];
  xy: number[][];
  bb: number[];
  orto: number[];
  cuts: {
    x: number;
    y: number;
    m: number;
    lat: number;
    lon: number;
    sv: string;
    osm: string;
  }[];
}

// Images and centre lines use the same north-up UTM 33N coordinates.
function project([west, south, east, north]: number[], x: number, y: number) {
  return [(x - west) / (east - west), (north - y) / (north - south)];
}

function RoadLine({
  road,
  compare = false,
}: {
  road: PhotoRoad;
  compare?: boolean;
}) {
  const height = compare ? 440 : 600;
  const points = road.xy.map(([x, y]) => {
    const [u, v] = project(compare ? road.bb : road.orto, x, y);
    return `${(600 * u).toFixed(2)},${(height * v).toFixed(2)}`;
  });
  return (
    <svg aria-hidden="true" viewBox={`0 0 600 ${height}`}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polyline
          stroke="var(--nt-edge)"
          strokeWidth="8"
          points={points.join(" ")}
        />
        <polyline
          stroke={compare ? "var(--nt-halo)" : "var(--nt-sun)"}
          strokeWidth="4"
          points={points.join(" ")}
        />
      </g>
      {[points[0], points[points.length - 1]].map((at, i) => (
        <g key={i} transform={`translate(${at})`}>
          <circle
            r={compare ? 17 : 6}
            fill="var(--nt-contrast)"
            stroke="var(--nt-halo)"
            strokeWidth="2"
          />
          {compare && (
            <text
              textAnchor="middle"
              fill="var(--nt-halo)"
              y="7"
              fontSize="20"
              fontWeight="700"
            >
              {"AB"[i]}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

function Comparison({ road, src }: { road: PhotoRoad; src: string }) {
  const [day, setDay] = useState(50);
  function drag(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const fraction = (event.clientX - left) / width;
    setDay(Math.round(100 * Math.max(0, Math.min(1, fraction))));
  }
  return (
    <>
      <div
        className="nt-photo-frame nt-photo-split"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            drag(event);
        }}
      >
        <img
          src={src + "_v.png"}
          alt={`Radianza notturna VIIRS lungo ${road.titolo}`}
        />
        <img
          src={src + "_s.png"}
          alt={`Vista diurna Sentinel-2C lungo ${road.titolo}`}
          style={{ clipPath: `inset(0 ${100 - day}% 0 0)` }}
        />
        {day > 0 && day < 100 && (
          <div className="nt-photo-divider" style={{ left: day + "%" }} />
        )}
        <RoadLine road={road} compare />
        {day > 23 && <span className="nt-photo-label">Giorno</span>}
        {day < 77 && (
          <span className="nt-photo-label nt-photo-night">Notte</span>
        )}
      </div>
      <div className="nt-photo-range">
        <button type="button" onClick={() => setDay(0)}>
          Solo notte
        </button>
        <input
          type="range"
          min="0"
          max="100"
          value={day}
          aria-label="Porzione della scena diurna"
          aria-valuetext={`${day}% giorno, ${100 - day}% notte`}
          onChange={(e) => setDay(e.currentTarget.valueAsNumber)}
        />
        <button type="button" onClick={() => setDay(100)}>
          Solo giorno
        </button>
      </div>
      <div className="nt-photo-legend">
        Meno luce
        <span />
        Più luce
      </div>
      <p className="nt-photo-note">
        Sposta il cursore per confrontare lo stesso tratto da A a B. Di giorno,
        Sentinel-2C del 17 luglio 2026. Di notte, radianza mediana VIIRS
        2023–25. Ogni cella copre circa 360 × 460 m e include anche luci
        private. Il grigio indica dati filtrati.
      </p>
    </>
  );
}

export default function NightPhotos({ road }: { road: PhotoRoad }) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const src = `${import.meta.env.BASE_URL}notte/foto/${String(road.posizione).padStart(2, "0")}`;
  return (
    <Tabs.Root className="nt-photos" key={road.posizione} defaultValue="0">
      <Tabs.List aria-label="Viste fotografiche" className="nt-photo-tabs">
        {["Tratto", "Punto 1", "Punto 2", "Giorno / notte"].map((label, i) => (
          <Tabs.Trigger
            key={label}
            value={String(i)}
            ref={(el) => {
              buttons.current[i] = el;
            }}
          >
            {label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <Tabs.Content value="0">
        <div className="nt-photo-frame nt-photo-road">
          <img
            src={src + ".jpg"}
            alt={`Ortofoto del tratto di ${road.titolo}`}
          />
          <RoadLine road={road} />
          {road.cuts.map((point, i) => {
            const [u, v] = project(road.orto, point.x, point.y);
            return (
              <button
                type="button"
                key={i}
                className="nt-photo-pin"
                aria-label={`Punto ${i + 1}, ${road.text[2 + 2 * i]}`}
                style={{ left: 100 * u + "%", top: 100 * v + "%" }}
                onClick={() =>
                  buttons.current[i + 1]?.focus({ preventScroll: true })
                }
              >
                {i + 1}
              </button>
            );
          })}
          <span className="nt-photo-label">AgEA 2024 · N ↑</span>
        </div>
        <p className="nt-photo-note">
          La linea gialla segue gli 800 m selezionati. Scegli un numero per
          vedere cosa verificare sul posto. La data locale del volo è incerta.
        </p>
      </Tabs.Content>
      {road.cuts.map((point, i) => (
        <Tabs.Content key={i} value={String(i + 1)}>
          <div className="nt-photo-frame nt-photo-detail">
            <img
              src={`${src}_${i + 1}.jpg`}
              alt={`Ortofoto di dettaglio, ${road.text[2 + 2 * i]}`}
            />
            <span className="nt-photo-label">AgEA 2024 · {point.m} m da A</span>
          </div>
          <div className="nt-photo-check">
            <strong>{road.text[2 + 2 * i]}</strong>
            <p>{road.text[3 + 2 * i]}</p>
          </div>
          <div className="nt-photo-links">
            <a href={point.sv} target="_blank" rel="noopener noreferrer">
              Street View <ArrowUpRight size={15} aria-hidden />
            </a>
            <a href={point.osm} target="_blank" rel="noopener noreferrer">
              <MapPin size={14} aria-hidden />
              <span className="sr-only">OpenStreetMap, </span>
              {point.lat.toFixed(5)}, {point.lon.toFixed(5)}
            </a>
          </div>
          <p className="nt-photo-note">
            Il cerchio indica il punto da verificare. Street View cerca il
            panorama più vicino, se presente. Controlla la data e la
            carreggiata.
          </p>
        </Tabs.Content>
      ))}
      <Tabs.Content value="3">
        <Comparison road={road} src={src} />
      </Tabs.Content>
    </Tabs.Root>
  );
}
