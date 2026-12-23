import { lazy, Suspense, useState } from "react";
import { ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import {
  canti,
  checked,
  giorni,
  pastorali,
  piatti,
  versi,
  type Fonte,
  type Rimando,
} from "@/data/natale";
import "./natale.css";

const images = import.meta.glob<string>("../assets/natale/*.webp", {
  eager: true,
  import: "default",
});
const imageOf = (name: string) => images["../assets/natale/" + name + ".webp"];
const NatalePoeti = lazy(() => import("./NatalePoeti"));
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

function Layer({ name, className }: { name: string; className: string }) {
  return <img className={className} src={imageOf(name)} alt="" />;
}

/** Livelli fermi mossi via CSS. Il sito non pubblica file audio o video. */
function Scene() {
  const [playing, setPlaying] = useState(
    () => !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  return (
    <div className="na-scene" data-paused={!playing}>
      <img
        src={imageOf("scena")}
        width={1080}
        height={1350}
        alt="Nicastro a Natale in un’illustrazione, con il castello, il rione San Teodoro e la cattedrale. In piazza ci sono l’albero, gli zampognari e le pacchiane sotto la neve."
      />
      <Layer name="luci-a" className="na-lights" />
      <Layer name="luci-b" className="na-lights na-lights-late" />
      <Layer name="vespa" className="na-vespa" />
      <Layer name="auto-rossa" className="na-car" />
      <Layer name="auto-verde" className="na-car na-car-late" />
      <Layer name="primo-piano" className="na-front" />
      <span className="na-snow" aria-hidden />
      <span className="na-snow na-snow-near" aria-hidden />
      <button type="button" onClick={() => setPlaying(!playing)}>
        {playing ? (
          <Pause size={18} aria-hidden />
        ) : (
          <Play size={18} aria-hidden />
        )}
        <span className="sr-only">
          {playing ? "Ferma l’animazione" : "Avvia l’animazione"}
        </span>
      </button>
    </div>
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
            Le feste, i cibi, i canti e i versi di Nicastro, Sambiase e Sant’Eufemia,
            dall’Immacolata all’Epifania.
          </p>
          <nav aria-label="In questa pagina">
            <a href="#giorni">I giorni</a>
            <a href="#tavola">La tavola</a>
            <a href="#canti">I canti</a>
            <a href="#versi">I versi</a>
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
            <References sources={[pastorali.source]} />
          </div>
        </article>
      </section>

      <section id="versi" aria-labelledby="na-versi">
        <h2 id="na-versi">I versi</h2>
        <article className="na-poem" aria-labelledby="na-poem">
          <img
            src={imageOf(versi.image)}
            alt={versi.alt}
            width={1440}
            height={720}
            loading="lazy"
            decoding="async"
          />
          <div className="na-poem-body">
            <header>
              <h3 id="na-poem">{versi.title}</h3>
              <p>{versi.intro}</p>
              <p className="na-poem-note">{versi.notice}</p>
            </header>
            <div className="na-stanzas">
              {versi.stanzas.map((lines) => (
                <p key={lines[0]}>
                  {lines.map((line) => (
                    <span key={line}>{line} </span>
                  ))}
                </p>
              ))}
            </div>
            <nav aria-labelledby="na-parole">
              <p id="na-parole">Parole nel Vocabolario</p>
              {versi.words.map((word) => (
                <a key={word.href} href={word.href}>
                  {word.label}
                </a>
              ))}
            </nav>
          </div>
        </article>
        <h3 className="na-poets-title">Dai poeti lametini</h3>
        <Suspense fallback={null}>
          <NatalePoeti />
        </Suspense>
      </section>

      <footer className="na-foot">
        <details>
          <summary>Fonti, versi e illustrazioni</summary>
          <p>
            Raccolta parziale, basata sulla stampa locale e sui testi già
            presenti nel sito. Le usanze cambiano da un rione all’altro e da una
            famiglia all’altra. Dove due fonti divergono, il testo indica a chi
            appartiene la versione. Ultimo controllo delle fonti: {checkedLabel}.
          </p>
          <p>
            «{versi.title}» e le illustrazioni sono realizzate con IA. Le immagini
            sono di fantasia. La veduta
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
