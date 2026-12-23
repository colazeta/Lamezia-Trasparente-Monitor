import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import {
  canti,
  checked,
  giorni,
  pastorali,
  piatti,
  type Fonte,
  type Rimando,
} from "@/data/natale";
import scena from "@/assets/natale/scena.mp4";
import poster from "@/assets/natale/scena.webp";
import "./natale.css";

const images = import.meta.glob<string>("../assets/natale/*.webp", {
  eager: true,
  import: "default",
});
const imageOf = (name: string) => images["../assets/natale/" + name + ".webp"];
const checkedLabel = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(checked));

function Picture({ name, alt }: { name: string; alt: string }) {
  return (
    <img
      src={imageOf(name)}
      alt={alt}
      width={720}
      height={540}
      loading="lazy"
      decoding="async"
    />
  );
}

function References({
  links = [],
  sources,
}: {
  links?: Rimando[];
  sources: Fonte[];
}) {
  return (
    <div className="na-refs">
      {links.map((link) => (
        <a className="na-link" key={link.href} href={link.href}>
          {link.label} <ArrowRight size={15} aria-hidden />
        </a>
      ))}
      <p>
        <span>{sources.length > 1 ? "Fonti" : "Fonte"}</span>
        {sources.map((source) => (
          <a key={source.url} href={source.url}>
            {source.label}
            <ArrowUpRight size={13} aria-hidden />
          </a>
        ))}
      </p>
    </div>
  );
}

function Scene() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!reduced) void video.current?.play?.()?.catch(() => undefined);
  }, []);
  function toggle() {
    const element = video.current;
    if (!element) return;
    if (element.paused) void element.play()?.catch(() => undefined);
    else element.pause();
  }
  return (
    <figure className="na-scene">
      <video
        ref={video}
        src={scena}
        poster={poster}
        width={720}
        height={1280}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Illustrazione animata di Nicastro a Natale, con il castello, il rione San Teodoro, la cattedrale, gli zampognari e le pacchiane sotto la neve"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button type="button" onClick={toggle}>
        {playing ? (
          <Pause size={18} aria-hidden />
        ) : (
          <Play size={18} aria-hidden />
        )}
        <span className="sr-only">
          {playing ? "Ferma l’animazione" : "Avvia l’animazione"}
        </span>
      </button>
    </figure>
  );
}

export function Natale() {
  return (
    <div className="na-page">
      <header className="na-hero">
        <Scene />
        <div className="na-intro">
          <h1>
            Natale <em>lametino</em>
          </h1>
          <p>
            Le feste, i cibi e i canti di Nicastro, Sambiase e Sant’Eufemia,
            dall’Immacolata all’Epifania.
          </p>
          <nav aria-label="In questa pagina">
            <a href="#giorni">I giorni</a>
            <a href="#tavola">La tavola</a>
            <a href="#canti">I canti</a>
          </nav>
        </div>
      </header>

      <section id="giorni" aria-labelledby="na-giorni">
        <h2 id="na-giorni">Da una festa all’altra</h2>
        <ol className="na-days">
          {giorni.map((day) => (
            <li key={day.id} id={day.id}>
              <Picture name={day.image} alt={day.alt} />
              <div>
                <p className="na-when">{day.when}</p>
                <h3>{day.title}</h3>
                <p>{day.text}</p>
                <References links={day.links} sources={day.sources} />
              </div>
            </li>
          ))}
        </ol>
        <a className="na-agenda" href="/vivere-lamezia/">
          Cosa fare in città in questi giorni <ArrowRight size={18} aria-hidden />
        </a>
      </section>

      <section id="tavola" aria-labelledby="na-tavola">
        <h2 id="na-tavola">A tavola</h2>
        <ul className="na-dishes">
          {piatti.map((dish) => (
            <li key={dish.id}>
              <Picture name={dish.image} alt={dish.alt} />
              <h3>
                {dish.title} <span>{dish.italian}</span>
              </h3>
              <p>{dish.text}</p>
              <References links={dish.links} sources={dish.sources} />
            </li>
          ))}
        </ul>
      </section>

      <section id="canti" aria-labelledby="na-canti">
        <h2 id="na-canti">I canti</h2>
        <div className="na-songs">
          {canti.map((song) => (
            <article key={song.id}>
              <Picture name={song.image} alt={song.alt} />
              <h3>{song.title}</h3>
              <p>{song.text}</p>
              <References links={song.links} sources={song.sources} />
            </article>
          ))}
        </div>
        <article className="na-pastorals">
          <h3>{pastorali.title}</h3>
          <div>
            <p>{pastorali.text}</p>
            <References links={[pastorali.poem]} sources={[pastorali.source]} />
          </div>
        </article>
      </section>

      <footer className="na-foot">
        <details>
          <summary>Fonti e illustrazioni</summary>
          <p>
            Raccolta parziale, basata sulla stampa locale e sui testi già
            presenti nel sito. Le usanze cambiano da un rione all’altro e da una
            famiglia all’altra. Dove due fonti divergono, il testo indica a chi
            appartiene la versione. Ultimo controllo delle fonti: {checkedLabel}.
          </p>
          <p>
            Le illustrazioni sono di fantasia, realizzate con IA. La veduta
            iniziale accosta luoghi che dal vero non si vedono insieme.
          </p>
        </details>
        <a className="na-link" href="/contatti/">
          Racconta un’usanza di famiglia <ArrowRight size={15} aria-hidden />
        </a>
      </footer>
    </div>
  );
}
