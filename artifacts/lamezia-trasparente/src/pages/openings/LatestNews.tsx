import { Link } from "wouter";
import { RELEASES } from "@/data/novita";

const day = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", timeZone: "UTC" });

/** Le ultime tre voci di Novità. */
export default function LatestNews() {
  return (
    <section aria-labelledby="opening-news" className="ap-entry">
      <div className="ap-top">
        <h2 id="opening-news">Che cosa è cambiato</h2>
      </div>
      <ol>
        {RELEASES.slice(0, 3).map((item) => (
          <li key={item.title}>
            {item.href ? <Link href={item.href}>{item.title}</Link> : item.title}
            <time dateTime={item.on}>{day.format(new Date(item.on))}</time>
          </li>
        ))}
      </ol>
    </section>
  );
}
