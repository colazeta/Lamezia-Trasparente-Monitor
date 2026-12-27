import { useState } from "react";
import { Link } from "wouter";
import { LAMEZIA_CLIMATE_DATA } from "@/data/lameziaClimate";
import { LAMEZIA_AIR_TRAFFIC_DATA } from "@/data/lameziaAirTraffic";
import residents from "@/data/generated/lameziaIstatResidentsReference.json";

const fmt=(n:number)=>n.toLocaleString("it-IT",{maximumFractionDigits:1});
const signed=(n:number)=>(n>0?"+":"")+fmt(n);
const short=(iso:string,monthOnly=false)=>new Date(iso+"T12:00Z").toLocaleDateString("it-IT",{
  day:monthOnly?undefined:"numeric",month:"short",year:"numeric",timeZone:"Europe/Rome"
});

type Point = { date: string; value: number };
type Series = {
  id: string; name: string; unit: string; source: string;
  period: string; comparison: string; topic: string; points: Point[];
  bars?: boolean;
};

const years = residents.observations;
const months = LAMEZIA_AIR_TRAFFIC_DATA.monthly.filter(m => m.passengers.total != null);
const days = LAMEZIA_CLIMATE_DATA.daily.filter(d => d.tMean != null);
const year = years.at(-1), previous = years.at(-2), month = months.at(-1), day = days.at(-1);
const series: Series[] = [];

if (year) series.push({
  id: "lamezia-demographic-trend", name: "Residenti", unit: "", source: "ISTAT",
  period: "1° gen " + year.year, topic: "Popolazione",
  comparison: previous ? signed(year.residents - previous.residents) + " rispetto al " + previous.year : "",
  points: years.slice(-8).map(y => ({ date: String(y.year), value: y.residents })),
});
if (month) series.push({
  id: "lamezia-air-traffic-monthly", name: "Passeggeri", unit: "", source: LAMEZIA_AIR_TRAFFIC_DATA.metadata.source,
  period: short(month.month + "-01", true), topic: "Aeroporto", bars: true,
  comparison: month.passengers.total_yoy_pct == null ? "Aeroporto di Lamezia" :
    signed(month.passengers.total_yoy_pct * 100) + "% rispetto a " + short((month.year - 1) + month.month.slice(4) + "-01", true),
  points: months.slice(-6).map(m => ({ date: m.month, value: m.passengers.total! })),
});
if (day) series.push({
  id: "lamezia-climate-daily", name: "Temperatura media", unit: " °C", source: "Open-Meteo",
  period: short(day.date), topic: "Clima",
  comparison: day.anomalyTMean == null ? "Media giornaliera" :
    signed(day.anomalyTMean) + " °C rispetto alla media 1991–2020",
  points: days.slice(-7).map(d => ({ date: d.date, value: d.tMean! })),
});

function Skyline({air}: {air: boolean}) {
  return <svg className="od-sky" viewBox="0 0 170 112" aria-hidden="true">
    <g fill="currentColor">
      <circle cx="98" cy="50" r="44" opacity=".06"/>
      <circle cx="98" cy="50" r="35" opacity=".12"/>
      <circle className="od-sun" cx="98" cy="50" r="25"/>
      <path d="M37 33h4l1-5 1 5h4l-4 1-1 5-1-5zM143 15h3l1-4 1 4h3l-3 1-1 4-1-4z"/>
      <circle cx="61" cy="13" r="1"/><circle cx="155" cy="36" r="1"/>
    </g>
    {air && <path className="od-flight" fill="white" d="M28 34l13-6-12-9 5-2 17 6 13-5q9-2 4 3L52 30l-5 14-4 1 1-13-14 5-7-5 3-1z"/>}
    <path fill="var(--oggi-grid)" d="M0 94L41 71l18 1 44-23 27 9 40-22v76H0z"/>
    <path fill="var(--oggi-art-hillside)" d="M0 96l62-16 31-13 30-3 47-13v61H0z"/>
    <g fill="var(--oggi-art-castle)">
      <path d="M107 64V44h4v3h4v-3h4v8h11v-6h4v3h4v-3h4v18z"/>
      <path fill="var(--oggi-navy)" d="M111 53h3v6h-3zm23 0h3v6h-3zm-13 11v-5a3 3 0 016 0v5z"/>
    </g>
    {Array.from({length: 13}, (_,i) => {
      const x = 14+i*12, y = 93-i*1.65-(i*7%10);
      return <g key={i} transform={"translate("+x+" "+y+")"}>
        <path d="M0 0L7-5 14 0V22H0Z" fill={i%3 ? "var(--oggi-art-sienna)" : "var(--oggi-art-castle)"}/>
        <path fill="var(--oggi-art-roof)" d="M-1 0L7-6 15 0Z M9 0h5v20H9z"/>
        <path className="od-light" style={{animationDelay:i*38+"ms"}} fill="var(--oggi-art-lamp)" d="M2 3h2v3H2zM6 3h2v3H6z"/>
      </g>;
    })}
    <path fill="var(--oggi-navy)" d="M0 89l41 5 38-7 32 6 59-16v35H0z"/>
  </svg>;
}

function Trend({item}: {item: Series}) {
  const {points,bars} = item;
  const [picked, pick] = useState<number | null>(null);
  const last = points.length - 1;
  const [hovered, hover] = useState<number | null>(null);
  const active = hovered ?? picked ?? last;
  const point = points[active];
  const values = points.map(p => p.value);
  const min = bars ? 0 : Math.min(...values), max = Math.max(...values);
  const x = (i: number) => (i + .5) * 320 / points.length;
  const y = (v: number) => max === min ? 50 : 94 - 76 * (v-min)/(max-min);
  const path = points.map((p,i) => (i ? "L" : "M")+x(i)+" "+y(p.value)).join(" ");
  const date = (d: string) => d.length === 4 ? "1° gen "+d : d.length === 7 ? short(d+"-01",true) : short(d);
  return <>
    <div className="od-scene">
      <Skyline air={!!bars}/>
      <div className="od-readout" aria-live="polite">
        <b>{item.name}</b>
        <div>{fmt(point.value)}{item.unit}</div>
        <time dateTime={point.date}>{date(point.date)}</time>
      </div>
    </div>
    <div className="od-change">{active === last ? item.comparison : "Ultimo dato · "+fmt(values[last])+item.unit+" · "+item.period}</div>
    <div className="od-plot" role="group" aria-label={"Serie storica · "+item.name}>
      <svg viewBox="0 0 320 106" aria-hidden="true">
        <defs><linearGradient id="oggi-fill" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".33"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/>
        </linearGradient></defs>
        <path d="M0 18H320 M0 56H320 M0 94H320" stroke="var(--oggi-grid)" strokeDasharray="2 5"/>
        {!bars && <>
          <path d={path+"V106H"+x(0)+"Z"} fill="url(#oggi-fill)" className="od-wash"/>
          <path className="od-line" d={path} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" pathLength="1"/>
        </>}
        {points.map((p,i) => bars ?
          <rect key={p.date} className="od-bar" x={x(i)-15} y={y(p.value)} width="30" height={94-y(p.value)} rx="4"
            fill={active===i ? "currentColor" : "var(--oggi-grid)"} style={{animationDelay:i*45+"ms"}}/> :
          <g key={p.date}>
            {active===i && <circle className="od-halo" cx={x(i)} cy={y(p.value)} r="12" fill="currentColor" opacity=".23"/>}
            <circle cx={x(i)} cy={y(p.value)} r={active===i ? 5 : 3} stroke="currentColor" strokeWidth="2"
              fill={active===i ? "currentColor" : "var(--oggi-navy)"}/>
          </g>)}
      </svg>
      <div className="od-ticks" onPointerLeave={() => hover(null)}>
        {points.map((p,i) => <button key={p.date} type="button" onPointerEnter={event => { if (event.pointerType === "mouse") hover(i); }}
          onClick={() => { hover(null); pick(i); }}
          aria-pressed={i===(picked ?? last)} data-active={i===active} aria-label={date(p.date)+", "+fmt(p.value)+item.unit}>
          {bars ? date(p.date).slice(0,3) : item.unit ? p.date.slice(8) : p.date}
        </button>)}
      </div>
    </div>
    <div className="od-source"><span>{item.source}</span>
      <Link href={"/opendata?dataset="+item.id}>Scheda dati →</Link>
    </div>
  </>;
}

export default function Numbers(_props: {now: Date}) {
  const [index, select] = useState(0);
  const item = series[index];
  if (!item) return null;
  return <section className="oggi-numbers" aria-labelledby="oggi-data" data-topic={item.topic}>
    <div className="home-today-head"><h2 id="oggi-data">Lamezia in numeri</h2><Link href="/opendata">Open data →</Link></div>
    <div className="od-switch" role="group" aria-label="Indicatore">
      {series.map((entry,i) => <button className="od-choice" type="button" key={entry.id}
        aria-pressed={index===i} onClick={()=>select(i)}>{entry.topic}</button>)}
    </div>
    <Trend key={item.id} item={item}/>
  </section>;
}
