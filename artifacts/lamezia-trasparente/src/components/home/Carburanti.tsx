import { useState } from "react";
import data from "../../data/carburanti/oggi.json";

const fmt = (n: number) => n.toFixed(3).replace(".", ",");
const day = (s: string) => s.slice(0,10).split("-").reverse().join("/");
const groups = data.groups;
type Choice = keyof typeof groups;

export default function Carburanti() {
  const [key, choose] = useState<Choice>("Benzina self");
  const [litres, setLitres] = useState("40");
  const { rows, local, cz, cal } = groups[key];
  const low = rows[0]!.price;
  const high = rows[rows.length-1]!.price;
  const old = Date.now() > Date.parse(data.date+"T08:00:00+01:00") + 48*3600000;
  return <section id="carburanti" aria-labelledby="titolo-carburanti" className="oggi-comune">
    <div className="home-today-head"><h2 id="titolo-carburanti">Carburanti</h2>
      <a href="https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-prezzi-praticati-e-anagrafica-degli-impianti">MIMIT ↗︎</a>
    </div>
    <p>{old ? "Archivio · " : ""}{day(data.date)} · ore 8 · €/l</p>
    <div style={{position:"relative"}}><span aria-hidden="true" style={{position:"absolute",right:16,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}>⌄</span><select aria-label="Carburante e modalità" style={{appearance:"none",height:48, padding:"0 12px"}} className="my-3 w-full rounded-lg border bg-transparent" value={key} onChange={e=>choose(e.target.value as Choice)}>
      {Object.keys(groups).map(k=><option key={k} className="bg-background text-foreground">{k}</option>)}
    </select></div>
    <div aria-live="polite">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[["Minimo",low],["Mediana",local],["Massimo",high]].map(([label,n])=>
          <div key={label}><small>{label}</small><strong className="block text-2xl tabular-nums">{fmt(Number(n))}</strong></div>)}
      </div>
      <p className="my-3 text-sm">Mediane · Provincia {fmt(cz)} · Calabria {fmt(cal)}</p>
    </div>
    <details key={key}>
      <summary className="cursor-pointer py-3 font-semibold">Confronta {rows.length} impianti　⌄</summary>
      <label>Litri <input type="number" min="1" max="200" className="w-20 rounded border bg-transparent p-2" value={litres} onChange={e=>setLitres(e.target.value)}/></label>
      {+litres>=1 && +litres<=200 && <span> · Fino a {((high-low)*Number(litres)).toFixed(2).replace(".",",")} € di differenza</span>}
      <p className="py-2 text-sm">Comunicazioni degli ultimi 8 giorni alla data indicata. Verifica alla pompa.</p>
      {rows.map(r=>{
        const target = +r.lat>38 && +r.lat<40 && +r.lon>15 && +r.lon<17 ? r.lat+","+r.lon : r.address+", Lamezia Terme";
        return <a key={r.id} className="flex items-center justify-between gap-3 border-t py-3" href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(target)}>
          <span><b>{r.name}</b><span className="block text-sm">{r.address}</span><small>{day(r.time)} · {r.time.slice(11,16)}</small></span>
          <strong className="whitespace-nowrap tabular-nums">{fmt(r.price)} ↗︎</strong>
        </a>;
      })}
    </details>
  </section>;
}
