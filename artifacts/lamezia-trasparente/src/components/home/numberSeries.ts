import { LAMEZIA_CLIMATE_DATA } from "@/data/lameziaClimate";
import { LAMEZIA_AIR_TRAFFIC_DATA } from "@/data/lameziaAirTraffic";
import residents from "@/data/generated/lameziaIstatResidentsReference.json";

// Le tre serie di Lamezia in numeri: Oggi e la raccolta Dati leggono da qui.
export const fmt=(n:number)=>n.toLocaleString("it-IT",{maximumFractionDigits:1,useGrouping:"always"});
const signed=(n:number)=>(n>0?"+":"")+fmt(n);
export const short=(iso:string,monthOnly=false)=>new Date(iso+"T12:00Z").toLocaleDateString("it-IT",{
  day:monthOnly?undefined:"numeric",month:"short",year:"numeric",timeZone:"Europe/Rome"
});

export type Point = { date: string; value: number };
export type Series = {
  id: string; name: string; unit: string; source: string;
  period: string; comparison: string; topic: string; points: Point[];
  bars?: boolean;
};

const years = residents.observations;
const months = LAMEZIA_AIR_TRAFFIC_DATA.monthly.filter(m => m.passengers.total != null);
const days = LAMEZIA_CLIMATE_DATA.daily.filter(d => d.tMean != null);
const year = years.at(-1), previous = years.at(-2), month = months.at(-1), day = days.at(-1);
export const series: Series[] = [];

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
