import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import avambraccio from "@/assets/home-piazza/avambraccio.webp";
import avviso from "@/assets/home-piazza/avviso.webp";
import bandiere from "@/assets/home-piazza/bandiere.webp";
import benna from "@/assets/home-piazza/benna.webp";
import betoniera from "@/assets/home-piazza/betoniera.webp";
import braccio from "@/assets/home-piazza/braccio.webp";
import campana from "@/assets/home-piazza/campana.webp";
import cantiere from "@/assets/home-piazza/cantiere.webp";
import cantiereMedio from "@/assets/home-piazza/cantiere-medio.webp";
import cantiereLuciA from "@/assets/home-piazza/cantiere-luci-a.webp";
import cantiereLuciB from "@/assets/home-piazza/cantiere-luci-b.webp";
import carico from "@/assets/home-piazza/carico.webp";
import carrello from "@/assets/home-piazza/carrello.webp";
import carriola from "@/assets/home-piazza/carriola.webp";
import colombo from "@/assets/home-piazza/colombo.webp";
import comune from "@/assets/home-piazza/comune.webp";
import comuneMedio from "@/assets/home-piazza/comune-medio.webp";
import comuneLuciA from "@/assets/home-piazza/comune-luci-a.webp";
import comuneLuciB from "@/assets/home-piazza/comune-luci-b.webp";
import muratore from "@/assets/home-piazza/muratore.webp";
import passoA from "@/assets/home-piazza/passo-a.webp";
import passoB from "@/assets/home-piazza/passo-b.webp";
import passoC from "@/assets/home-piazza/passo-c.webp";
import scuolabus from "@/assets/home-piazza/scuolabus.webp";
import { spendingLabels, type SpendingKey } from "@/lib/contractSpending";
import { canAnimate, setPaused, usePaused } from "./motion/clock";
import { useReveal } from "./motion/reveal";
import "./homeScenes.css";

// Due livelli dipinti che si toccano al centro della pagina: a sinistra il
// palazzo, a destra il cantiere. Tutto il resto si muove via CSS, in percentuale
// della scena (1500 per 1064).
// Sul telefono basta la versione media.
const sizes = "(max-width: 52rem) 20rem, 50vw";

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
          loading="lazy"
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

const pictures = import.meta.glob<string>(
  "../../assets/home-piazza/ambiti/*.webp",
  { eager: true, import: "default" },
);
const picture = (name: string) =>
  pictures[`../../assets/home-piazza/ambiti/${name}.webp`];

// Dove sta la parte che si muove: sinistra, alto e larghezza in percentuale.
const moving: Record<SpendingKey, [number, number, number]> = {
  scuola: [16.88, 65, 66.25],
  sociale: [12.5, 15.63, 75],
  mobilita: [20.63, 46.88, 62.5],
  ambiente: [9.38, 10, 65.63],
  energia: [10.31, -4.38, 60],
  territorio: [33.13, 10, 33.75],
  cultura: [25, 8.13, 50],
  sport: [40.63, 73.75, 18.75],
  sicurezza: [28.75, 10.63, 39.38],
  digitale: [25, -10.63, 50],
  comune: [41.88, 58.13, 26.25],
  altro: [28.75, 49.38, 43.75],
};

export function spendingKey(label: string | undefined): SpendingKey {
  const match = Object.entries(spendingLabels).find(
    ([, name]) => name === label,
  );
  return (match?.[0] as SpendingKey | undefined) ?? "altro";
}

/** La vignetta dell’ambito di spesa, già scritto accanto a parole. */
export function SpendingPicture({ label }: { label?: string }) {
  const key = spendingKey(label);
  const [left, top, width] = moving[key];
  const front = picture(`${key}-davanti`);
  return (
    <span className="hs-field" data-field={key} aria-hidden="true">
      <Layer src={picture(key)} className="hs-base" />
      <span
        className="hs-moving"
        style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }}
      >
        <Layer src={picture(`${key}-moto`)} className="hs-part" />
      </span>
      {front && <Layer src={front} className="hs-base" />}
    </span>
  );
}
