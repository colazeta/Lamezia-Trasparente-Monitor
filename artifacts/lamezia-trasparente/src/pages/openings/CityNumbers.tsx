import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { fmt, series, short, type Series } from "@/components/home/numberSeries";

const dated = (date: string) =>
  date.length === 4 ? "1° gennaio " + date : date.length === 7 ? short(date + "-01", true) : short(date);
const tick = (date: string) =>
  date.length === 4 ? date : date.length === 7 ? short(date + "-01", true).slice(0, 3) : String(Number(date.slice(8)));

function Trend({ item }: { item: Series }) {
  const values = item.points.map((p) => p.value);
  // Le barre partono da zero. La linea mostra la variazione, con i valori agli estremi.
  const min = item.bars ? 0 : Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const at = (v: number) => (item.bars ? 0 : 8) + (item.bars ? 100 : 84) * ((v - min) / span);
  const last = item.points.length - 1;
  const x = (i: number) => (100 * (i + 0.5)) / item.points.length;
  return (
    <figure className="ap-trend">
      <figcaption className="sr-only">
        {item.name}: {item.points.map((p) => `${dated(p.date)}, ${fmt(p.value)}${item.unit}`).join("; ")}.
      </figcaption>
      <div aria-hidden>
        {!item.bars && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline points={values.map((v, i) => `${x(i)},${100 - at(v)}`).join(" ")} />
          </svg>
        )}
        {item.points.map((p, i) => (
          <span key={p.date} data-last={i === last || undefined}>
            <i style={item.bars ? { height: at(p.value) + "%" } : { bottom: at(p.value) + "%" }} className={item.bars ? "bar" : undefined} />
            {(i === 0 || i === last) && <b style={{ bottom: at(p.value) + "%" }}>{fmt(p.value)}</b>}
            <small>{tick(p.date)}</small>
          </span>
        ))}
      </div>
    </figure>
  );
}

/** Tre dati della città, gli stessi di Oggi, prima del catalogo. */
export default function CityNumbers({ picked, onPick }: { picked: string; onPick: (id: string) => void }) {
  const item = series.find(({ id }) => id === picked) ?? series[0];
  if (!item) return null;
  return (
    <section aria-labelledby="opening-numbers">
      <div className="ap-top">
        <h2 id="opening-numbers">Lamezia in numeri</h2>
      </div>
      <div className="ap-dates ap-figures" role="group" aria-label="Scegli un indicatore">
        {series.map((entry) => (
          <button
            type="button"
            key={entry.id}
            onClick={() => onPick(entry.id)}
            aria-pressed={entry === item}
            aria-controls="opening-number"
          >
            <b>{fmt(entry.points.at(-1)!.value)}{entry.unit && "°"}</b>
            <span>{entry.topic}</span>
          </button>
        ))}
      </div>
      <div id="opening-number" aria-live="polite">
        <div className="ap-organ">
          <h2>{item.name}</h2>
          <span>{item.period}</span>
        </div>
        <p>{item.comparison} · {item.source}</p>
        <Trend key={item.id} item={item} />
      </div>
      <Link className="ap-more" href={"/opendata?dataset=" + item.id}>
        Apri la scheda dei dati <ArrowRight size={18} aria-hidden />
      </Link>
    </section>
  );
}
