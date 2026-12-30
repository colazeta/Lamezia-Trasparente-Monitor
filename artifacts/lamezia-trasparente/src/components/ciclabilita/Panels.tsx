import { useState } from "react";
import { zonaDiSezione, zoneCitta, type ZonaCitta } from "@/lib/zoneCitta";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  type Data,
  type Feature,
  type Service,
  type Section,
  type Segment,
  type XY,
  base,
  categories,
  services,
  reach,
  integer,
  decimal,
  km,
  segmentName,
  sumCounts,
  gradeColor,
  timeLabel,
} from "./model";

export function Profile({ points, route }: { points: XY[]; route: Feature }) {
  const p = route.properties;
  const [index, move] = useState(0);
  const [height, grade] = points[index];
  const heights = points.map((v) => v[0]);
  const min = Math.min(...heights),
    max = Math.max(...heights);
  const x = (i: number) => (320 * i) / (points.length - 1);
  const y = (e: number) => 81 - (72 * (e - min)) / Math.max(1, max - min);
  return (
    <div className="bike-profile">
      <div className="bike-between">
        <b>Profilo del terreno</b>
        <span>
          {integer(min)}–{integer(max)} m
        </span>
      </div>
      <svg
        role="img"
        aria-label={
          "Quote da " +
          integer(heights[0]) +
          " a " +
          integer(heights[heights.length - 1]) +
          " metri"
        }
        viewBox="0 0 320 88"
        preserveAspectRatio="none"
      >
        <path
          d={
            "M0 85 " +
            heights.map((h, i) => "L" + x(i) + " " + y(h)).join(" ") +
            " L320 85 Z"
          }
          fill="currentColor"
          opacity=".07"
        />
        {heights.slice(1).map((v, i) => (
          <line
            key={i}
            x1={x(i)}
            y1={y(heights[i])}
            x2={x(i + 1)}
            y2={y(v)}
            stroke={gradeColor(Math.abs(points[i][1]))}
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
        <line
          x1={x(index)}
          x2={x(index)}
          y1="0"
          y2="85"
          stroke="currentColor"
          strokeDasharray="3 3"
        />
        <circle cx={x(index)} cy={y(height)} r="4" fill="currentColor" />
      </svg>
      <input
        type="range"
        min={0}
        max={points.length - 1}
        aria-label="Posizione sul percorso"
        aria-valuetext={
          km((p.lunghezza_m * index) / (points.length - 1)) +
          ", quota " +
          integer(height) +
          " m, pendenza " +
          decimal(grade) +
          "%"
        }
        value={index}
        onChange={(e) => move(+e.target.value)}
      />
      <div className="bike-between">
        <span>
          {km((p.lunghezza_m * index) / (points.length - 1))} ·{" "}
          {integer(height)} m
        </span>
        <b>
          {grade > 0 ? "+" : ""}
          {decimal(grade)}%
        </b>
      </div>
      <small>
        Picco in valore assoluto dal metro{" "}
        {integer(p.inizio_finestra_massima_m)}. Su 100 m è{" "}
        {decimal(p.pendenza_massima_assoluta_100m_pct)}%, su 200 m il massimo è{" "}
        {decimal(p.pendenza_massima_assoluta_200m_pct)}%.
      </small>
    </div>
  );
}

export function NetworkPanel({
  data,
  selected,
  choose,
  compare,
}: {
  data: Data;
  selected?: Feature;
  choose: (id: string) => void;
  compare: () => void;
}) {
  const tracks = data.network.features.filter(
    (f) => f.properties.conteggio_piste,
  );
  if (!selected)
    return (
      <>
        <div className="bike-big">
          {km(tracks.reduce((t, f) => t + f.properties.lunghezza_m, 0))}
        </div>
        <h2>di piste mappate su OpenStreetMap</h2>
        <p>
          {tracks.length} geometrie in due zone, con raccordi e lati paralleli.
          La continuità e l’apertura vanno verificate sul posto.
        </p>
        <h3>Dove si trovano</h3>
        {["E1", "E2", "E3"].map((id) => {
          const f = data.network.features.find((f) => f.id === id)!;
          return (
            <button className="bike-row" key={id} onClick={() => choose(id)}>
              <span>{f.properties.nome}</span>
              <b>{km(f.properties.lunghezza_m)}</b>
            </button>
          );
        })}
        <small>
          Gli esempi si sovrappongono alle piste. Non sommare le lunghezze.
        </small>
        <h3>Quale asse tra le stazioni?</h3>
        {["D", "E"].map((id) => {
          const f = data.network.features.find((f) => f.id === id)!;
          return (
            <button className="bike-row" key={id} onClick={() => choose(id)}>
              <span>{id === "D" ? "Via Savutano" : "Via Marconi"}</span>
              <b>
                {km(f.properties.lunghezza_m)} · +{f.properties.salita_m} m
              </b>
            </button>
          );
        })}
        <small>
          Due ipotesi tra Sambiase e Nicastro. Via Savutano richiede meno salita
          nella direzione indicata.
        </small>
      </>
    );
  const f = selected,
    p = f.properties;
  const profile = data.comparison.routes[f.id]?.profile;
  return (
    <>
      <span className="bike-tag">{categories[p.categoria]}</span>
      <h2>{p.nome}</h2>
      {p.da && (
        <p>
          {p.da} → {p.a}
        </p>
      )}
      {p.lunghezza_m && (
        <div className="bike-stats">
          <span>
            <b>{km(p.lunghezza_m)}</b>tracciato
          </span>
          {profile && (
            <>
              <span>
                <b>+{p.salita_m} m</b>salita
              </span>
              <span>
                <b>{decimal(p.quota_distanza_entro_3_pct)}%</b>entro il 3%
              </span>
            </>
          )}
        </div>
      )}
      {profile && <Profile key={f.id} points={profile} route={f} />}
      <p>{p.descrizione}</p>
      <small>{p.nota}</small>
      {f.geometry.type === "LineString" && (
        <button className="bike-link" onClick={compare}>
          Confronta con gli incidenti <ArrowRight size={16} />
        </button>
      )}
      <div className="bike-sources">
        {(p.fonti || p.fonte || "")
          .split(" | ")
          .filter(Boolean)
          .map((url) => (
            <a key={url} href={url} target="_blank" rel="noreferrer">
              {new URL(url).hostname.replace("www.", "")}{" "}
              <ArrowUpRight size={13} />
            </a>
          ))}
      </div>
    </>
  );
}

export function AccessPanel({
  data,
  service,
  minutes,
  active,
  zone,
  selectZone,
  select,
}: {
  data: Data;
  service: Service;
  minutes: number;
  active?: Section;
  zone?: ZonaCitta;
  selectZone: (id: string) => void;
  select: (key: Service) => void;
}) {
  const { stops } = data.access;
  const sections = zone
    ? data.access.sections.filter((s) => zonaDiSezione(s.id) === zone)
    : data.access.sections;
  const zones = zone
    ? []
    : zoneCitta
        .map((z) => ({
          z,
          percent: reach(
            sections.filter((s) => zonaDiSezione(s.id) === z),
            service,
            minutes,
          ).percent,
        }))
        .sort(
          (a, b) =>
            (b.percent ?? -1) - (a.percent ?? -1) ||
            a.z.nome.localeCompare(b.z.nome, "it"),
        );
  const info = reach(sections, service, minutes);
  const targets = stops.filter((s) => s.kind === service);
  return (
    <>
      <div aria-live="polite">
        <div className="bike-big">
          {info.percent === null ? "n.d." : decimal(info.percent) + "%"}
        </div>
        <h2>
          {zone && zone.nome + " · "}entro {minutes} minuti in bici
        </h2>
        <p>
          {integer(info.covered)} su {integer(info.estimated)} residenti con
          tempo stimabile verso{" "}
          {targets.length === 1
            ? targets[0].name
            : "la destinazione più vicina per tempo di viaggio"}
          .
        </p>
        <small>
          Fuori dal calcolo ci sono {integer(info.missing)} residenti senza
          tempo stimabile. Per {sections.length - info.matched}{" "}
          {sections.length - info.matched === 1 ? "sezione" : "sezioni"} su{" "}
          {sections.length} manca la popolazione 2023.
        </small>
      </div>
      {active && (
        <div className="bike-focus">
          <b>
            Sezione {Number(active.id.slice(6))} ·{" "}
            {timeLabel(active.times[service])}
          </b>
          <p>
            {active.population === null
              ? "Popolazione non disponibile"
              : integer(active.population) + " residenti nel 2023"}
          </p>
        </div>
      )}
      <h3>
        {active ? "Dalla sezione selezionata" : "Confronto fra i servizi"}
      </h3>
      {(Object.keys(services) as Service[]).map((k) => {
        const pct = reach(sections, k, minutes).percent;
        return (
          <button
            key={k}
            className="bike-row"
            aria-pressed={k === service}
            onClick={() => select(k)}
          >
            <span>{services[k]}</span>
            {!active && (
              <span className="bike-bar">
                <i style={{ width: (pct || 0) + "%" }} />
              </span>
            )}
            <b>
              {active
                ? timeLabel(active.times[k])
                : pct === null
                  ? "n.d."
                  : decimal(pct) + "%"}
            </b>
          </button>
        );
      })}
      {zones.length > 0 && (
        <>
          <h3>Zone · {services[service]}</h3>
          {zones.map(({ z, percent }) => (
            <button
              key={z.id}
              className="bike-row"
              onClick={() => selectZone(z.id)}
            >
              <span>{z.nome}</span>
              <span className="bike-bar">
                <i style={{ width: (percent || 0) + "%" }} />
              </span>
              <b>{percent === null ? "n.d." : decimal(percent) + "%"}</b>
            </button>
          ))}
        </>
      )}
      <details>
        <summary>Destinazioni considerate ({targets.length})</summary>
        <ul>
          {targets.map((s, i) => (
            <li key={i}>{s.name}</li>
          ))}
        </ul>
      </details>
    </>
  );
}
export function IncidentPanel({
  data,
  year,
  route,
  index,
  pick,
  choose,
}: {
  data: Data;
  year: string;
  route?: Feature;
  index: number;
  pick: (index: number) => void;
  choose: (id: string) => void;
}) {
  const { segments, routes, radius } = data.comparison;
  const subset = route
    ? (routes[route.id]?.near.map((i) => segments[i]) ?? [])
    : index >= 0
      ? [segments[index]]
      : segments;
  const [count, fatal, deaths, injured] = sumCounts(subset, year);
  const nearby = data.network.features.filter((f) =>
    routes[f.id]?.near.some((i) => index === i || index < 0),
  );
  function row(s: Segment) {
    const i = segments.indexOf(s);
    return (
      <button className="bike-row" onClick={() => pick(i)} key={i}>
        <span>{segmentName(s)}</span>
        <b>{sumCounts([s], year)[0]} con lesioni</b>
      </button>
    );
  }
  return (
    <>
      <span className="bike-tag">
        {year === "tutti" ? "2023–2025" : year} · ACI / ISTAT
      </span>
      <h2>
        {route?.properties.nome ||
          (index >= 0 ? segmentName(segments[index]) : "A2, SS 18 e SS 280")}
      </h2>
      {!subset.length ? (
        <p role="status">
          Dato non disponibile. Nessun chilometro del campione entro {radius} m
          da questo tracciato. La sicurezza resta da verificare.
        </p>
      ) : (
        <>
          <div className="bike-big">{count}</div>
          <p>
            Incidenti con lesioni su{" "}
            {subset.length === 1
              ? "un intero tratto di 1 km"
              : subset.length + " tratti da 1 km"}
            .{" "}
            {route
              ? "Distanza massima di confronto di " + radius + " m in pianta."
              : ""}
          </p>
          <div className="bike-stats">
            <span>
              <b>{fatal}</b>con decessi
            </span>
            <span>
              <b>{deaths}</b>morti
            </span>
            <span>
              <b>{injured}</b>feriti
            </span>
          </div>
          {route && subset.map(row)}
        </>
      )}
      <small>
        Un ponte può creare una vicinanza senza incrocio. Nessun evento è
        attribuito al percorso. Esclusi i soli danni materiali.
      </small>
      {!route && (
        <>
          <h3>
            {index >= 0
              ? "Tracciati vicini"
              : "Tracciati entro " + radius + " m"}
          </h3>
          {nearby.length ? (
            nearby.map((f) => (
              <button
                key={f.id}
                className="bike-row"
                onClick={() => choose(f.id)}
              >
                {f.id} · {f.properties.nome} <ArrowRight size={16} />
              </button>
            ))
          ) : (
            <small>Nessun tracciato in questa fascia.</small>
          )}
          {index < 0 && (
            <details>
              <summary>Tutti i chilometri censiti</summary>
              {segments.map(row)}
            </details>
          )}
        </>
      )}
      {index >= 0 && (
        <a
          className="bike-link"
          href={
            "https://lis.services.aci.it/localizzato/tratta/2025/" +
            segments[index].code +
            "/18/079"
          }
        >
          Fonte ACI · tratta <ArrowUpRight size={15} />
        </a>
      )}
    </>
  );
}
function coordinates([lat, lon]: XY) {
  return decimal(lat, 5) + "° N · " + decimal(lon, 5) + "° E";
}
export function GradePanel({
  data,
  street,
  select,
}: {
  data: Data;
  street: string;
  select: (s: string) => void;
}) {
  const roads = data.grades.filter(([n]) => !street || street === n);
  const parts = roads.flatMap(([, segments]) =>
    segments.map(([grade]) => grade),
  );
  return (
    <>
      <span className="bike-tag">TINITALY 1.1 · 2023</span>
      <h2>{street || "Quanto è ripida la strada?"}</h2>
      {street ? (
        <>
          <div className="bike-big">{decimal(Math.max(...parts))}%</div>
          <p>Valore più alto tra i {parts.length} segmenti visualizzati.</p>
          <details className="bike-gradients">
            <summary>Pendenza di ogni tratto ({parts.length})</summary>
            <small>
              Gli estremi sono espressi in latitudine e longitudine. Una via può
              comprendere più assi separati.
            </small>
            {roads.map(([name, segments], i) => (
              <table key={i}>
                <caption>
                  {name} · asse {i + 1}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Tratto</th>
                    <th scope="col">Inizio e fine</th>
                    <th scope="col">Pendenza</th>
                  </tr>
                </thead>
                <tbody>
                  {segments.map(([grade, line], j) => (
                    <tr key={j}>
                      <th scope="row">{j + 1}</th>
                      <td>
                        {coordinates(line[0])}
                        <br />
                        {coordinates(line[line.length - 1])}
                      </td>
                      <td>{decimal(grade)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          </details>
        </>
      ) : (
        <p>
          {integer(data.grades.length)} assi con tratti di almeno 100 metri. Scegli
          una strada.
        </p>
      )}
      <small>
        Stime su finestre di 100 m. Il terreno può differire dalla carreggiata,
        specialmente sui ponti.
      </small>
      <h3>Vie da confrontare</h3>
      {["Savutano", "Marconi", "Bizantini", "del Mare"].map((name) => {
        const match = data.grades.find(([n]) => n.includes(name));
        return (
          match && (
            <button
              className="bike-row"
              key={name}
              onClick={() => select(match[0])}
            >
              {match[0]} <ArrowRight size={16} />
            </button>
          )
        );
      })}
      <a className="bike-link" download href={base + "pendenze.json"}>
        Scarica le pendenze · JSON
      </a>
    </>
  );
}
