import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Pause, Play } from "lucide-react";
import autoRossa from "@/assets/natale/auto-rossa.webp";
import autoVerde from "@/assets/natale/auto-verde.webp";
import vespa from "@/assets/natale/vespa.webp";
import ciaramella from "@/assets/natale-banner/ciaramella.webp";
import fuocoA from "@/assets/natale-banner/fuoco-a.webp";
import fuocoB from "@/assets/natale-banner/fuoco-b.webp";
import luciA from "@/assets/natale-banner/luci-a.webp";
import luciB from "@/assets/natale-banner/luci-b.webp";
import panorama from "@/assets/natale-banner/panorama.webp";
import panoramaMedio from "@/assets/natale-banner/panorama-medio.webp";
import primoPiano from "@/assets/natale-banner/primo-piano.webp";
import primoPianoMedio from "@/assets/natale-banner/primo-piano-medio.webp";
import treno from "@/assets/natale-banner/treno.webp";
import zampogna from "@/assets/natale-banner/zampogna.webp";
import { isChristmasSeason } from "@/lib/christmasSeason";
import "./homeNatale.css";

// Sul telefono il panorama è largo 72rem ma basta la versione media.
const sizes = "(max-width: 64rem) 42rem, 100vw";

function Layer({ src, className }: { src: string; className: string }) {
  return (
    <img className={className} src={src} alt="" loading="lazy" decoding="async" />
  );
}

/** Rimando stagionale alla sezione Natale, dall’Immacolata all’Epifania. */
export function HomeNatale({ now = new Date() }: { now?: Date }) {
  return isChristmasSeason(now) ? <Panorama /> : null;
}

/** Livelli fermi mossi via CSS. Il sito non pubblica file audio o video. */
function Panorama() {
  const section = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined",
  );
  useEffect(() => {
    if (!section.current || typeof IntersectionObserver === "undefined") return;
    // Fuori dallo schermo l’animazione si ferma e non consuma batteria.
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  return (
    <section
      ref={section}
      className="home-natale"
      aria-labelledby="home-natale"
      data-paused={!playing || !visible}
    >
      <div className="hn-stage" aria-hidden="true">
        <div className="hn-camera">
          <img
            src={panorama}
            srcSet={`${panoramaMedio} 2000w, ${panorama} 3000w`}
            sizes={sizes}
            width={3000}
            height={1400}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <div className="hn-rails">
            <Layer src={treno} className="hn-train" />
          </div>
          <Layer src={luciA} className="hn-lights" />
          <Layer src={luciB} className="hn-lights hn-late" />
          <Layer src={fuocoA} className="hn-fire" />
          <Layer src={fuocoB} className="hn-fire hn-late" />
          <Layer src={vespa} className="hn-vespa" />
          <Layer src={autoRossa} className="hn-car" />
          <Layer src={autoVerde} className="hn-car hn-late" />
          <Layer src={ciaramella} className="hn-reed" />
          <Layer src={zampogna} className="hn-pipes" />
          <img
            className="hn-front"
            src={primoPiano}
            srcSet={`${primoPianoMedio} 2000w, ${primoPiano} 3000w`}
            sizes={sizes}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </div>
        <span className="hn-stars" />
        <span className="hn-stars hn-late" />
        <span className="hn-comet" />
        <span className="hn-snow" />
        <span className="hn-snow hn-near" />
      </div>
      <Link className="hn-link" href="/natale">
        <strong id="home-natale">
          Natale <em>lametino</em>
        </strong>{" "}
        <span>
          Le&nbsp;feste, i&nbsp;cibi, i&nbsp;canti e&nbsp;una&nbsp;poesia
          <ArrowRight size={20} aria-hidden="true" />
        </span>
      </Link>
      <button type="button" onClick={() => setPlaying(!playing)}>
        {playing ? (
          <Pause size={18} aria-hidden="true" />
        ) : (
          <Play size={18} aria-hidden="true" />
        )}
        <span className="sr-only">
          {playing ? "Ferma l’animazione" : "Avvia l’animazione"}
        </span>
      </button>
    </section>
  );
}
