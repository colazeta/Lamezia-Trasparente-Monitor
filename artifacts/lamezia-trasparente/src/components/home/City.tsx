import { Link } from "wouter";
import { archivio } from "@/lib/cronaca";
import { ancora } from "@/lib/cronacaScambio";
import { Pages, Stamp } from "./Pages";

export default function City(){
  const entries = (archivio ?? []).filter(e=>e.tipi.length &&
    e.tipi.some(t=>t.codice!=="I02") && e.temporal.precision==="exact_date").slice(0,9);
  if (!entries.length) return null;
  return <section className="oggi-city" aria-labelledby="oggi-city-title">
    <div className="home-today-head"><h2 id="oggi-city-title">Dalla città</h2><Link href="/cronaca">Cronache</Link></div>
    <Pages name="Dalla città" size={3} items={entries.map(e=>
      <Link key={e.event_id} className="civic-row" href={"/cronaca"+ancora(e.event_id)}>
        <Stamp date={e.temporal.start}/><span>
          <b>{[...new Set(e.tipi.map(t=>t.famiglia))].join(" · ")}</b>
          <strong>{e.title}</strong>
        </span>
      </Link>)}/>
  </section>;
}
