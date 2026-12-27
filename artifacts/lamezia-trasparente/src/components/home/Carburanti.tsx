import { useState } from "react";
import data from "../../data/carburanti/oggi.json";

import archive from "../../data/carburanti/trimestre.json";
import history from "../../data/carburanti/storico.json";
import "./carburanti.css";

const series: Record<string, Record<string,number[]>> = {...archive,...history};
const money = (n:number) => n.toFixed(2).replace(".",",")+" €";
const fmt = (n: number) => n.toFixed(3).replace(".", ",");
const day = (s: string) => s.slice(0,10).split("-").reverse().join("/");
const groups = data.groups;
type Choice = keyof typeof groups;

export default function Carburanti() {
  const [key, choose] = useState<Choice>("Benzina self");
  const [litres, setLitres] = useState("50");
  const { rows, local, cz, cal } = groups[key];
  const low = rows[0]!.price;
  const best = rows[0]!;
  const old = Date.now() > Date.parse(data.date+"T08:00:00+01:00") + 48*3600000;
  const points = Object.keys(series).sort().flatMap(d=>{
    const v = series[d]?.[key];
    return v ? [{d,t:Date.parse(d)/86400000,min:v[0]!,mid:v[1]!}] : [];
  }).slice(-120);
  const first = points[0]!;
  const last = points[points.length-1]!;
  const max = Math.max(...points.map(p=>p.mid));
  const min = Math.min(...points.map(p=>p.min));
  const x = (t:number)=>5+310*(t-first.t)/Math.max(1,last.t-first.t);
  const y = (v:number)=>84-74*(v-min)/(max-min||1);
  const gap = points.find((p,i)=>i>0 && p.t-points[i-1]!.t>1);
  const valid = +litres>=1 && +litres<=200;
  const map = (r:typeof best)=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(
    +r.lat>38 && +r.lat<40 && +r.lon>15 && +r.lon<17 ? r.lat+","+r.lon : r.address+", Lamezia Terme");
  return <section id="carburanti" aria-labelledby="titolo-carburanti">
    <div className="cf-line"><h2 id="titolo-carburanti">Carburanti</h2>
      <a href="https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-prezzi-praticati-e-anagrafica-degli-impianti">MIMIT ↗︎</a></div>
    <div className="cf-line">
      <div className="cf-choice"><select aria-label="Carburante e modalità" value={key} onChange={e=>choose(e.target.value as Choice)}>
        {Object.keys(groups).map(k=><option key={k}>{k}</option>)}
      </select><span aria-hidden="true">⌄</span></div>
      <span>{old?"Archivio · ":""}{day(data.date)}<br/>ore 8</span>
    </div>
    <a className="cf-line cf-best" href={map(best)}>
      <div><small>Prezzo minimo</small><strong>{fmt(low)} <i>€/l</i></strong></div>
      <div><b>{best.name} ↗︎</b><br/>{best.address}<br/>{day(best.time)} · {best.time.slice(11,16)}</div>
    </a>
    <div className="cf-line cf-save">
      <label>Pieno da <input aria-label="Litri" type="number" min="1" max="200" value={litres} onChange={e=>setLitres(e.target.value)}/> l</label>
      <b aria-live="polite">{valid?money((local-low)*Number(litres))+" in meno":"Da 1 a 200 l"}</b>
    </div>
    <p>Rispetto alla mediana di Lamezia · {fmt(local)} €/l</p>
    <div className="cf-chart">
      <div className="cf-line"><b>Prezzi nel tempo</b><span>{points.length} giorni rilevati</span></div>
      <div className="cf-line"><span>━ Minimo</span><span>┄ Mediana</span><span>€/l</span></div>
      <svg viewBox="0 0 370 100" role="img" aria-label="Minimo e mediana a Lamezia. Valori giornalieri nella tabella.">
        {[max,(max+min)/2,min].map((v,i)=><g key={i}><line x1="5" x2="315" y1={y(v)} y2={y(v)} stroke="currentColor" opacity=".16"/><text x="370" textAnchor="end" y={y(v)+5} fontSize="14" fill="currentColor">{fmt(v)}</text></g>)}
        {(["mid","min"] as const).map(k=><g key={k} stroke={k==="min"?"var(--oggi-paper-link)":"var(--oggi-navy)"} fill="none">
          <path strokeWidth="2.4" strokeDasharray={k==="mid"?"5 3":undefined} d={points.map((p,i)=>(i && p.t-points[i-1]!.t===1?"L":"M")+x(p.t)+" "+y(p[k])).join(" ")}/>
          {points.map((p,i)=>i===points.length-1||!i||p.t-points[i-1]!.t>1||points[i+1]!.t-p.t>1?<circle key={p.d} cx={x(p.t)} cy={y(p[k])} r="3" strokeWidth="2"/>:null)}
        </g>)}
      </svg>
      <div className="cf-line"><span>{day(first.d)}</span>{gap && <span>Intervalli senza dati</span>}<span>{day(last.d)}</span></div>
      <details key={"dates"+key}><summary>Storico giornaliero</summary><div className="cf-scroll"><table><thead><tr><th>Data</th><th>Minimo</th><th>Mediana</th></tr></thead><tbody>{points.slice().reverse().map(p=><tr key={p.d}><td>{day(p.d)}</td><td>{fmt(p.min)}</td><td>{fmt(p.mid)}</td></tr>)}</tbody></table></div></details>
    </div>
    <details key={key}><summary>Confronta {rows.length} impianti</summary>
      <p>Mediane · Provincia {fmt(cz)} · Calabria {fmt(cal)}</p>
      {rows.map(r=><a key={r.id} href={map(r)} className="cf-line cf-row"><div><b>{r.name}</b><br/>{r.address}<br/>{day(r.time)} · {r.time.slice(11,16)}</div><b>{fmt(r.price)} ↗︎</b></a>)}
    </details>
    <p>Prezzi comunicati fino a 8 giorni prima. Verifica alla pompa.</p>
  </section>;
}
