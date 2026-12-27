import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
// «no-inline»: le immagini piccole restano file, così non appesantiscono il codice.
import avambraccio from "@/assets/piazza/avambraccio.webp?url&no-inline";
import avviso from "@/assets/piazza/avviso.webp?url&no-inline";
import bandiere from "@/assets/piazza/bandiere.webp?url&no-inline";
import benna from "@/assets/piazza/benna.webp?url&no-inline";
import betoniera from "@/assets/piazza/betoniera.webp?url&no-inline";
import braccio from "@/assets/piazza/braccio.webp?url&no-inline";
import campana from "@/assets/piazza/campana.webp?url&no-inline";
import cantiere from "@/assets/piazza/cantiere.webp?url&no-inline";
import cantiereMedio from "@/assets/piazza/cantiere-medio.webp?url&no-inline";
import cantiereLuciA from "@/assets/piazza/cantiere-luci-a.webp?url&no-inline";
import cantiereLuciB from "@/assets/piazza/cantiere-luci-b.webp?url&no-inline";
import carico from "@/assets/piazza/carico.webp?url&no-inline";
import carrello from "@/assets/piazza/carrello.webp?url&no-inline";
import carriola from "@/assets/piazza/carriola.webp?url&no-inline";
import colombo from "@/assets/piazza/colombo.webp?url&no-inline";
import comune from "@/assets/piazza/comune.webp?url&no-inline";
import comuneMedio from "@/assets/piazza/comune-medio.webp?url&no-inline";
import comuneLuciA from "@/assets/piazza/comune-luci-a.webp?url&no-inline";
import comuneLuciB from "@/assets/piazza/comune-luci-b.webp?url&no-inline";
import muratore from "@/assets/piazza/muratore.webp?url&no-inline";
import passoA from "@/assets/piazza/passo-a.webp?url&no-inline";
import passoB from "@/assets/piazza/passo-b.webp?url&no-inline";
import passoC from "@/assets/piazza/passo-c.webp?url&no-inline";
import scuolabus from "@/assets/piazza/scuolabus.webp?url&no-inline";
import { canAnimate, setPaused, usePaused } from "./motion/clock";
import { useReveal } from "./motion/reveal";
import "./placeScenes.css";

// Il palazzo del Comune e il cantiere accanto alla scuola. Ogni livello si muove
// via CSS, in percentuale della scena (1500 per 1064).
// Sul telefono basta la versione media.
const sizes = "(max-width: 48rem) 100vw, 34rem";

function Layer({ src, className }: { src: string; className: string }) {
  return (
    <img
      className={className}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
    />
  );
}

/** Una striscia di fotogrammi disegnati, mostrati uno alla volta. */
function Frames({ src, className }: { src: string; className: string }) {
  return (
    <span className={`hs-frames ${className}`}>
      <Layer src={src} className="hs-strip" />
    </span>
  );
}

function Scene({
  name,
  wide,
  medium,
  children,
}: {
  name: "comune" | "cantiere";
  wide: string;
  medium: string;
  children: ReactNode;
}) {
  const [stage, seen] = useReveal<HTMLDivElement>();
  const [still, setStill] = useState(false);
  const paused = usePaused();
  useEffect(() => {
    if (!canAnimate || !stage.current) return;
    // Fuori dallo schermo il movimento si ferma e non consuma batteria.
    const observer = new IntersectionObserver(([entry]) =>
      setStill(!entry.isIntersecting),
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [stage]);
  return (
    <div
      ref={stage}
      className={`home-scene hs-${name}`}
      data-seen={seen || undefined}
      data-still={still || undefined}
    >
      <div className="hs-camera" aria-hidden="true">
        <img
          className="hs-base"
          src={wide}
          srcSet={`${medium} 1000w, ${wide} 1500w`}
          sizes={sizes}
          width={1500}
          height={1064}
          alt=""
          decoding="async"
        />
        {children}
      </div>
      {canAnimate && (
        <button
          type="button"
          className="home-pause"
          aria-label={paused ? "Riprendi il movimento" : "Ferma il movimento"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? (
            <Play size={18} aria-hidden="true" />
          ) : (
            <Pause size={18} aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}

const romeTime = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Gradi delle lancette per l’ora di Roma; null se la data non ha un’ora. */
export function clockHands(value: string | null | undefined) {
  if (!value?.includes("T")) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const [hours, minutes] = romeTime.format(date).split(":").map(Number);
  return { hour: (hours % 12) * 30 + minutes / 2, minute: minutes * 6 };
}

/** Il palazzo del Comune. L’orologio segna l’ora della prima seduta in elenco. */
export function TownHallScene({ time }: { time?: string | null }) {
  const hands = clockHands(time);
  return (
    <Scene name="comune" wide={comune} medium={comuneMedio}>
      <Layer src={comuneLuciA} className="hs-light" />
      <Layer src={comuneLuciB} className="hs-light hs-late" />
      <Layer src={campana} className="hs-bell" />
      {hands && (
        <span
          className="hs-clock"
          style={
            {
              "--hour": `${hands.hour}deg`,
              "--minute": `${hands.minute}deg`,
            } as CSSProperties
          }
        >
          <i />
          <i />
        </span>
      )}
      <Frames src={bandiere} className="hs-flags" />
      <Layer src={avviso} className="hs-notice" />
      <Frames src={passoA} className="hs-walker hs-first" />
      <Frames src={passoB} className="hs-walker hs-second" />
      <Frames src={passoC} className="hs-walker hs-third" />
      <span className="hs-flock">
        {[0, 1, 2, 3].map((bird) => (
          <Frames key={bird} src={colombo} className="hs-dove" />
        ))}
      </span>
    </Scene>
  );
}

/** Il cantiere accanto alla scuola. */
export function WorksScene() {
  return (
    <Scene name="cantiere" wide={cantiere} medium={cantiereMedio}>
      <Layer src={cantiereLuciA} className="hs-light" />
      <Layer src={cantiereLuciB} className="hs-light hs-late" />
      <span className="hs-weld" />
      <Frames src={muratore} className="hs-mason" />
      <span className="hs-hoist">
        <span className="hs-rope">
          <Layer src={carico} className="hs-load" />
        </span>
        <Layer src={carrello} className="hs-trolley" />
      </span>
      <Frames src={betoniera} className="hs-drum" />
      <span className="hs-boom">
        <span className="hs-stick">
          <Layer src={benna} className="hs-bucket" />
          <Layer src={avambraccio} className="hs-part" />
        </span>
        <Layer src={braccio} className="hs-part" />
      </span>
      <span className="hs-beacon" />
      <span className="hs-beacon hs-late" />
      <Frames src={carriola} className="hs-barrow" />
      <Layer src={scuolabus} className="hs-bus" />
    </Scene>
  );
}
