import { useState } from "react";
import data from "../../data/carburanti/oggi.json";

import archive from "../../data/carburanti/trimestre.json";
import history from "../../data/carburanti/storico.json";
import "./carburanti.css";

const series: Record<string, Record<string,number[]>> = {...archive,...history};
const money = (n:number) => n.toFixed(2).replace(".",",")+" €";
const fmt = (n: number) => n.toFixed(3).replace(".", ",");
const day = (s: string) => s.slice(0,10).split("-").reverse().join("/");
const groups: Record<string, (typeof data.groups)["Benzina self"]> = data.groups;
const fuels = ["Benzina","Gasolio","GPL"].filter(f=>Object.keys(groups).some(k=>k.startsWith(f+" ")));
type Choice = keyof typeof groups;

export default function Carburanti() {
  const [key, choose] = useState<Choice>("Benzina self");
  const [litres, setLitres] = useState("50");
  const { rows, local, cz, cal } = groups[key]!;
  const low = rows[0]!.price;
  const best = rows[0]!;
  const old = Date.now() > Date.parse(data.date+"T08:00:00+01:00") + 48*3600000;
  const all = Object.keys(series).sort().flatMap(d=>{
    const v = series[d]?.[key];
    return v ? [{d,t:Date.parse(d)/86400000,min:v[0]!,mid:v[1]!}] : [];
  });
  // Keep the latest well-populated series visible while daily collection starts.
  const recent = all.filter(p=>p.t >= all[all.length-1]!.t-89);
  const quarter = all.filter(p=>p.d in archive);
  const points = recent.length>=7 || !quarter.length ? recent : quarter;
  const fuel = key.split(" ")[0]!;
  const mode = key.split(" ")[1]!;
  const available = (f:string)=>["self","servito"].filter(m=>groups[f+" "+m]);
  const first = points[0]!;
  const last = points[points.length-1]!;
  const max = Math.max(...points.map(p=>p.mid));
  const min = Math.min(...points.map(p=>p.min));
  const x = (t:number)=>5+310*(t-first.t)/Math.max(1,last.t-first.t);
  const y = (v:number)=>84-74*(v-min)/(max-min||1);
  const valid = +litres>=1 && +litres<=200;
  const map = (r:typeof best)=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(
    +r.lat>38 && +r.lat<40 && +r.lon>15 && +r.lon<17 ? r.lat+","+r.lon : r.address+", Lamezia Terme");
  return <section id="carburanti" className="oggi-city" aria-labelledby="titolo-carburanti">
    <div className="home-today-head"><h2 id="titolo-carburanti">Carburanti</h2>
      <a href="https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-prezzi-praticati-e-anagrafica-degli-impianti">MIMIT →</a>
    </div>
    <div className="cf-grid">
      <div>
        <div className="cf-tabs">
          {fuels.map(f=><button type="button" key={f} aria-pressed={f===fuel}
            onClick={()=>choose(f+" "+(groups[f+" "+mode]?mode:available(f)[0]))}>{f}</button>)}
          <div className="cf-mode"><select aria-label="Modalità" value={mode} disabled={available(fuel).length===1} onChange={e=>choose(fuel+" "+e.target.value)}>
            {available(fuel).map(m=><option key={m} value={m}>{m==="self"?"Self":"Servito"}</option>)}
          </select></div>
        </div>
        <b>{old?"Archivio · ":""}Prezzo minimo · {day(data.date)}</b>
        <a className="cf-best" href={map(best)}>
          <span>{fmt(low)} <i>€/l</i></span>
          <div><strong>{best.name.toUpperCase()} →</strong><small>{best.address.replace(/ 88046$/, "").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())}</small></div>
        </a>
        <div className="cf-save">
          <div className="cf-line"><label>Pieno da <input aria-label="Litri" type="number" min="1" max="200" value={litres} onChange={e=>setLitres(e.target.value)}/> litri</label>
          <strong aria-live="polite">{valid?money((local-low)*Number(litres))+" in meno":"Da 1 a 200 l"}</strong></div>
          <small>Rispetto alla mediana comunale di {fmt(local)} €/l</small>
        </div>
      </div>
      <div className="cf-chart">
        <div className="cf-line"><strong>Prezzi a Lamezia</strong><small>{day(first.d)} – {day(last.d)}</small></div>
      <svg viewBox="0 0 370 100" role="img" aria-label="Minimo e mediana a Lamezia. Valori giornalieri nella tabella.">
        {[max,(max+min)/2,min].map((v,i)=><g key={i}><line x1="5" x2="315" y1={y(v)} y2={y(v)} stroke="currentColor" opacity=".16"/><text x="370" textAnchor="end" y={y(v)+5} fontSize="14" fill="currentColor">{fmt(v)}</text></g>)}
        {(["mid","min"] as const).map(k=><g key={k} stroke={k==="min"?"var(--ink)":"currentColor"} fill="none">
          <path strokeWidth="2.4" strokeDasharray={k==="mid"?"5 3":undefined} d={points.map((p,i)=>(i && p.t-points[i-1]!.t===1?"L":"M")+x(p.t)+" "+y(p[k])).join(" ")}/>
          {points.map((p,i)=>i===points.length-1||!i||p.t-points[i-1]!.t>1||points[i+1]!.t-p.t>1?<circle key={p.d} cx={x(p.t)} cy={y(p[k])} r="3" strokeWidth="2"/>:null)}
        </g>)}
      </svg>
        <div className="cf-line cf-key"><span>━ Minimo</span><span>┄ Mediana</span><span>€/l</span></div>
      </div>
    </div>
      <details key={"dates"+key}><summary>Storico · {all.length} rilevazioni</summary><div className="cf-scroll"><table><thead><tr><th>Data</th><th>Minimo</th><th>Mediana</th></tr></thead><tbody>{all.slice().reverse().map(p=><tr key={p.d}><td>{day(p.d)}</td><td>{fmt(p.min)}</td><td>{fmt(p.mid)}</td></tr>)}</tbody></table></div></details>
    <details key={key}><summary>Confronta {rows.length} distributori</summary>
      <p>Mediane · Provincia {fmt(cz)} · Calabria {fmt(cal)}</p>
      {rows.map(r=><a key={r.id} href={map(r)} className="cf-line cf-row"><div><b>{r.name}</b><br/>{r.address}<br/>{day(r.time)} · {r.time.slice(11,16)}</div><b>{fmt(r.price)} →</b></a>)}
    </details>
    <small>Estrazione delle 8 · Prezzi comunicati fino a 8 giorni prima. Verifica alla pompa.</small>
  </section>;
}
