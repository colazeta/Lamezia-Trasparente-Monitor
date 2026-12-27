import { Link } from "wouter";
import { archivio } from "@/lib/cronaca";
import { ancora } from "@/lib/cronacaScambio";
import { Pages, Stamp } from "./Pages";

// Compact catalogue labels for the narrow home column. Full classifications in Cronache.
const shortLabels: Record<string,string> = {
  G01:"Truffe e frodi", R02:"Rapine", T02:"Furti in casa", V01:"Aggressioni",
  V02:"Minacce", I01:"Danneggiamenti",
};

export default function City(){
  const entries = (archivio ?? []).filter(e=>e.tipi.length &&
    e.tipi.some(t=>t.codice!=="I02") && e.temporal.precision==="exact_date").slice(0,9);
  if (!entries.length) return null;
  return <section className="oggi-city" aria-labelledby="oggi-city-title">
    <div className="home-today-head"><h2 id="oggi-city-title">Dalla città</h2><Link href="/cronaca">Cronache</Link></div>
    <Pages name="Dalla città" size={3} items={entries.map(e=>
      <Link key={e.event_id} className="civic-row" href={"/cronaca"+ancora(e.event_id)}>
        <Stamp date={e.temporal.start}/><span>
          <b>{[...new Set(e.tipi.map(t=>shortLabels[t.codice] ?? t.famiglia))].join(" · ")}</b>
          <strong>{e.title}</strong>
        </span>
      </Link>)}/>
    <small>Copertura parziale degli episodi riportati dalla stampa.</small>
  </section>;
}
