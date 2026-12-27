import { Link } from "wouter";
import { LAMEZIA_CLIMATE_DATA } from "@/data/lameziaClimate";
import { LAMEZIA_AIR_TRAFFIC_DATA } from "@/data/lameziaAirTraffic";
import residents from "@/data/generated/lameziaIstatResidentsReference.json";
import { archivio } from "@/lib/cronaca";
import { addDays, inRome } from "@/lib/vivere";
import { Pages } from "./Pages";

const fmt=(n:number)=>n.toLocaleString("it-IT",{maximumFractionDigits:1});
const signed=(n:number)=>(n>0?"+":"")+fmt(n);
const short=(iso:string,monthOnly=false)=>new Date(iso+"T12:00Z").toLocaleDateString("it-IT",{
  day:monthOnly?undefined:"numeric",month:"short",year:"numeric",timeZone:"Europe/Rome"
});
const days=LAMEZIA_CLIMATE_DATA.daily.filter(r=>r.tMean!=null).slice(-7);
const months=LAMEZIA_AIR_TRAFFIC_DATA.monthly.filter(r=>r.passengers.total!=null).slice(-6);
const years=residents.observations.slice(-8);

function Trend({values,labels,bars=false}:{values:number[];labels:string[];bars?:boolean}){
  if(values.length<2) return null;
  const min=bars?0:Math.min(...values), max=Math.max(...values);
  const x=(i:number)=>22+i*256/(values.length-1);
  const y=(n:number)=>max===min?50:84-60*(n-min)/(max-min);
  return <svg className="oggi-chart" viewBox="0 0 300 114" role="img"
    aria-label={labels.map((v,i)=>v+": "+fmt(values[i])).join("; ")}>
    <path d="M22 24H278 M22 54H278 M22 84H278" stroke="var(--oggi-grid)"/>
    {!bars && <polyline fill="none" stroke="var(--oggi-highlight)" strokeWidth="2"
      points={values.map((n,i)=>x(i)+","+y(n)).join(" ")}/>}
    {values.map((n,i)=><g key={i} transform={"translate("+x(i)+" 0)"}>
      {bars?<rect x="-13" width="26" y={y(n)} height={84-y(n)} fill={i===values.length-1?"var(--oggi-highlight)":"var(--oggi-series)"}/>
        :<circle cy={y(n)} r="3" fill="var(--oggi-highlight)"/>}
      {(i===0||i===values.length-1)&&<text y={y(n)-9}>{fmt(n)}</text>}
      <text y="105">{labels[i]}</text>
    </g>)}
  </svg>;
}

export default function Numbers({now}:{now:Date}){
  const day=days.at(-1), month=months.at(-1), year=years.at(-1), previous=years.at(-2);
  const end=inRome(now).slice(0,10), start=addDays(end,-29);
  const recent=archivio?.filter(e=>e.temporal.start>=start && (e.temporal.end||e.temporal.start)<=end);
  const charts=[];
  if(day) charts.push(<Link key="clima" href="/opendata?dataset=lamezia-climate-daily">
    <b>Temperatura · {short(day.date)}</b><strong>{fmt(day.tMean!)} °C</strong>
    <span>Media giornaliera{day.anomalyTMean!=null && " · "+signed(day.anomalyTMean)+" °C sulla norma 1991–2020"}</span>
    <Trend values={days.map(r=>r.tMean!)} labels={days.map(d=>d.date.slice(8))}/>
    <small>Open-Meteo →</small>
  </Link>);
  if(month) charts.push(<Link key="voli" href="/opendata?dataset=lamezia-air-traffic-monthly">
    <b>Aeroporto · {short(month.month+"-01",true)}</b><strong>{fmt(month.passengers.total!)}</strong>
    <span>Passeggeri{month.passengers.total_yoy_pct!=null && " · "+signed(month.passengers.total_yoy_pct*100)+"% sullo stesso mese dell’anno prima"}</span>
    <Trend bars values={months.map(m=>m.passengers.total!)} labels={months.map(m=>short(m.month+"-01",true).slice(0,3))}/>
    <small>Assaeroporti →</small>
  </Link>);
  if(year) charts.push(<Link key="residenti" href="/opendata?dataset=lamezia-demographic-trend">
    <b>Popolazione · 1 gen {year.year}</b><strong>{fmt(year.residents)}</strong>
    <span>Residenti{previous && " · "+signed(year.residents-previous.residents)+" sul 1 gen "+previous.year}</span>
    <Trend values={years.map(y=>y.residents)} labels={years.map(y=>String(y.year))}/>
    <small>ISTAT →</small>
  </Link>);
  if(recent?.length) charts.push(<Link key="cronaca" href="/cronaca">
    <b>Cronache · {short(start)} – {short(end)}</b>
    <strong>{recent.length} {recent.length===1?"episodio":"episodi"}</strong>
    <span>Nell’archivio stampa degli ultimi 30 giorni. Copertura parziale.</span>
    <div>{recent.slice(0,3).map(e=><p key={e.event_id}>{short(e.temporal.start)} · {e.title}</p>)}</div>
    <small>Archivio Cronache →</small>
  </Link>);
  return <section className="oggi-numbers" aria-labelledby="oggi-data">
    <div className="home-today-head"><h2 id="oggi-data">Lamezia in numeri</h2><Link href="/opendata">Open Data</Link></div>
    <Pages name="Lamezia in numeri" items={charts}/>
  </section>;
}
