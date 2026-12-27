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
  period: string; comparison: string; field: string; points: Point[];
  bars?: boolean;
};

const years = residents.observations;
const months = LAMEZIA_AIR_TRAFFIC_DATA.monthly.filter(m => m.passengers.total != null);
const days = LAMEZIA_CLIMATE_DATA.daily.filter(d => d.tMean != null);
const year = years.at(-1), previous = years.at(-2), month = months.at(-1), day = days.at(-1);
const series: Series[] = [];

if (year) series.push({
  id: "lamezia-demographic-trend", name: "Residenti", unit: "", source: "ISTAT",
  period: "1° gen " + year.year, field: "residenti_al_1_gennaio",
  comparison: previous ? signed(year.residents - previous.residents) + " residenti rispetto al " + previous.year : "",
  points: years.map(y => ({ date: String(y.year), value: y.residents })),
});
if (month) series.push({
  id: "lamezia-air-traffic-monthly", name: "Passeggeri", unit: "", source: "Assaeroporti",
  period: short(month.month + "-01", true), field: "passeggeri_aeroporto", bars: true,
  comparison: month.passengers.total_yoy_pct == null ? "Aeroporto di Lamezia" :
    signed(month.passengers.total_yoy_pct * 100) + "% rispetto a " + short((month.year - 1) + month.month.slice(4) + "-01", true),
  points: months.map(m => ({ date: m.month, value: m.passengers.total! })),
});
if (day) series.push({
  id: "lamezia-climate-daily", name: "Temperatura media", unit: " °C", source: "Open-Meteo",
  period: short(day.date), field: "temperatura_media_c",
  comparison: day.anomalyTMean == null ? "Media giornaliera" :
    signed(day.anomalyTMean) + " °C rispetto alla media 1991–2020",
  points: days.map(d => ({ date: d.date, value: d.tMean! })),
});

function downloadCsv(item: Series) {
  const rows = item.points.map(p => [p.date, p.value, item.source].join(","));
  const file = new Blob([["periodo," + item.field + ",fonte", ...rows].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = "lamezia-" + item.field + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

function sample(item: Series) {
  return item.points.slice(item.bars ? -6 : item.unit ? -7 : -8);
}

function period(date: string) {
  return date.length === 4 ? date : date.length === 7 ? short(date + "-01", true) : short(date);
}

function label(date: string) {
  if (date.length === 4) return date;
  if (date.length === 7) return short(date + "-01", true).slice(0, 3);
  return date.slice(8);
}

function Trend({values,labels,bars=false,mini=false}:{values:number[];labels:string[];bars?:boolean;mini?:boolean}){
  if(values.length<2) return null;
  const min=bars?0:Math.min(...values), max=Math.max(...values);
  const x=(i:number)=>22+i*256/(values.length-1);
  const y=(n:number)=>max===min?50:84-60*(n-min)/(max-min);
  return <svg className={mini ? "od-spark" : "oggi-chart"} aria-hidden={mini || undefined} viewBox="0 0 300 114" role="img"
    aria-label={mini ? undefined : labels.map((v,i)=>v+": "+fmt(values[i])).join("; ")}>
    {!mini && <path d="M22 24H278 M22 54H278 M22 84H278" stroke="var(--oggi-grid)"/>}
    {!bars && <polyline fill="none" stroke="var(--oggi-highlight)" strokeWidth={mini ? 7 : 2}
      points={values.map((n,i)=>x(i)+","+y(n)).join(" ")}/>}
    {values.map((n,i)=><g key={i} transform={"translate("+x(i)+" 0)"}>
      {bars?<rect x="-13" width="26" y={y(n)} height={84-y(n)} fill={i===values.length-1?"var(--oggi-highlight)":"var(--oggi-series)"}/>
        :<circle cy={y(n)} r={mini ? 5 : 3} fill="var(--oggi-highlight)"/>}
      {!mini && (i===0||i===values.length-1)&&<text y={y(n)-9}>{fmt(n)}</text>}
      {!mini && <text y="105">{labels[i]}</text>}
    </g>)}
  </svg>;
}


export default function Numbers(_props: { now: Date }) {
  const [index, select] = useState(0);
  const item = series[index];
  if (!item) return null;
  const points = sample(item);
  return <section className="oggi-numbers" aria-labelledby="oggi-data">
    <div className="home-today-head"><h2 id="oggi-data">Lamezia in numeri</h2><Link href="/opendata">Open data →</Link></div>
    <div className="od-layout">
      <div role="group" aria-label="Scegli un indicatore">
        {series.map((entry, i) => <button key={entry.id} className="od-choice" type="button"
          aria-pressed={i === index} onClick={() => select(i)}>
          <span>{entry.name}<time>{entry.period}</time></span>
          <Trend mini bars={entry.bars} values={sample(entry).map(p => p.value)} labels={[]}/>
          <strong>{fmt(entry.points.at(-1)!.value)}{entry.unit}</strong>
        </button>)}
      </div>
      <div className="od-detail" aria-live="polite">
        <b>{item.name} · {item.source}</b>
        <div>{item.comparison}</div>
        <Trend bars={item.bars} values={points.map(p => p.value)} labels={points.map(p => label(p.date))}/>
        <div className="od-range">{item.unit || item.bars ? period(points[0].date) + " – " + period(points.at(-1)!.date) : "Residenti al 1° gennaio"}</div>
        <div className="od-actions">
          <Link href={"/opendata?dataset=" + item.id}>Scheda dati →</Link>
          <button type="button" onClick={() => downloadCsv(item)}>↓ Scarica CSV</button>
        </div>
        <div className="od-range">CSV · {fmt(item.points.length)} osservazioni · {period(item.points[0].date)} – {period(item.points.at(-1)!.date)}</div>
      </div>
    </div>
  </section>;
}
