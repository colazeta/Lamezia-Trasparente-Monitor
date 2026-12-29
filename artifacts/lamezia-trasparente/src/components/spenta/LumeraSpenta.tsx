import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Pause, Play } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import scena from "@/assets/spenta/scena.webp";
import scenaMedia from "@/assets/spenta/scena-media.webp";
import buio from "@/assets/spenta/buio.webp";
import fiamma from "@/assets/spenta/fiamma.webp";
import finestre from "@/assets/spenta/finestre.webp";
import "./lumeraSpenta.css";

/** Le finestre accese del manifesto: x, y, larghezza e altezza su 1024 × 1140. */
const WINDOWS = [
  [442, 448, 21, 46], [513, 447, 19, 47], [358, 572, 31, 58], [650, 337, 11, 19],
  [930, 317, 17, 33], [983, 314, 18, 33], [821, 281, 35, 30], [778, 279, 11, 17],
  [660, 263, 13, 16], [563, 282, 15, 11], [546, 286, 7, 14], [442, 344, 8, 15],
  [419, 345, 12, 13], [401, 346, 7, 11], [413, 294, 8, 13], [907, 246, 8, 15],
  [886, 245, 6, 12], [779, 219, 9, 12], [205, 356, 27, 20], [160, 360, 8, 13],
] as const;

const WIDTH = 1024;
const HEIGHT = 1140;
const percent = (value: number) => `${(value * 100).toFixed(3)}%`;

function windowStyle(
  [x, y, w, h]: (typeof WINDOWS)[number],
  order: number,
): CSSProperties {
  // Un pixel di margine: il bordo della finestra è sfumato.
  const [left, top, width, height] = [x - 2, y - 2, w + 4, h + 4];
  return {
    left: percent(left / WIDTH),
    top: percent(top / HEIGHT),
    width: percent(width / WIDTH),
    height: percent(height / HEIGHT),
    backgroundImage: `url(${finestre})`,
    backgroundSize: `${percent(WIDTH / width)} ${percent(HEIGHT / height)}`,
    backgroundPosition: `${percent(left / (WIDTH - width))} ${percent(top / (HEIGHT - height))}`,
    "--n": order,
  } as CSSProperties;
}

/**
 * Tiene pronta la scena al buio, 20 KB, per quando la rete manca. Parte a pagina
 * ferma e mai con il risparmio dati.
 */
export function keepDarkScene() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData) return undefined;
  const timer = window.setTimeout(() => {
    new Image().src = buio;
  }, 6000);
  return () => window.clearTimeout(timer);
}

const still = () =>
  typeof window === "undefined" ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * La scena delle pagine che non si aprono. La lumera sul davanzale è spenta e
 * il libro ha una pagina bianca. Poi la fiamma torna, la luce arriva alla città
 * e le finestre si accendono. Chi tocca la lucerna la spegne e la riaccende.
 *
 * `awake` resta falso finché manca la rete: la lumera aspetta.
 */
export function LumeraSpenta({
  title,
  awake = true,
  unsteady = false,
  children,
}: {
  title: string;
  awake?: boolean;
  /** Per gli errori: la fiamma c’è, ma vacilla. */
  unsteady?: boolean;
  children: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(() => awake && still());
  const [town, setTown] = useState(lit);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);
  const wind = useRef({ x: 0, at: 0, rest: 0 });

  useEffect(() => {
    if (!awake) {
      setLit(false);
      setTown(false);
      setReady(false);
      return;
    }
    // Con una rete lenta la luce non aspetta la figura oltre tre secondi.
    const timer = window.setTimeout(
      () => {
        setLit(true);
        setTown(true);
      },
      still() ? 0 : ready ? 750 : 3000,
    );
    return () => window.clearTimeout(timer);
  }, [awake, ready]);

  // Se nemmeno il buio è arrivato, si richiede quando la rete torna.
  useEffect(() => {
    if (awake) setMissing(false);
  }, [awake]);

  useEffect(() => () => window.clearTimeout(wind.current.rest), []);

  /** Il passaggio del mouse muove l’aria: la fiamma si piega e torna dritta. */
  function blow(event: PointerEvent) {
    if (event.pointerType !== "mouse" || paused || still()) return;
    const last = wind.current;
    const speed = (event.clientX - last.x) / Math.max(8, event.timeStamp - last.at);
    last.x = event.clientX;
    last.at = event.timeStamp;
    const lean = Math.max(-1, Math.min(1, speed / 2.2)) * 13;
    if (Math.abs(lean) < 1.5) return;
    section.current?.style.setProperty("--sp-lean", `${lean.toFixed(1)}deg`);
    window.clearTimeout(last.rest);
    last.rest = window.setTimeout(
      () => section.current?.style.setProperty("--sp-lean", "0deg"),
      140,
    );
  }

  const image = {
    src: scena,
    srcSet: `${scenaMedia} 720w, ${scena} 1024w`,
    sizes: "(min-width: 55rem) 60vw, 100vw",
    width: WIDTH,
    height: HEIGHT,
    alt: "",
  };

  return (
    <section
      ref={section}
      className="sp"
      aria-labelledby="sp-title"
      data-lit={lit}
      data-town={town}
      data-paused={paused}
      data-unsteady={unsteady}
      data-long={title.length > 24}
      onPointerMove={blow}
    >
      <div className="sp-text civic-wrap">
        <h1 id="sp-title">{title}</h1>
        {children}
      </div>
      <div className="sp-stage">
        {missing ? (
          <LogoMark className="sp-mark" />
        ) : (
          <div className="sp-art" aria-hidden="true" key={String(awake)}>
            <img
              src={buio}
              width={WIDTH}
              height={HEIGHT}
              alt=""
              className="sp-dark"
              onError={() => setMissing(true)}
            />
            {awake && (
              <div className="sp-light">
                <img {...image} onLoad={() => setReady(true)} />
              </div>
            )}
            {WINDOWS.map((pane, order) => (
              <i key={order} className="sp-window" style={windowStyle(pane, order)} />
            ))}
            <span className="sp-glow" />
            <svg className="sp-smoke" viewBox="0 0 100 240" fill="none">
              <path d="M46 238c-14-30 26-44 14-78-10-28-34-36-20-70 9-22 26-28 18-60" />
              <path d="M50 236c16-26-12-48 0-74 12-26 24-40 8-66-10-18-8-34 0-52" />
            </svg>
            <span className="sp-ember" />
            <span className="sp-flame">
              <i style={{ backgroundImage: `url(${fiamma})` }} />
            </span>
            <span className="sp-moth">
              <svg viewBox="-14 -10 28 20">
                <g className="sp-wing">
                  <path d="M-1-1C-5-10-13-9-13-4c0 4 6 5 12 4zM-1 1c-6 0-9 3-7 6 2 2 6-1 7-5z" />
                </g>
                <g className="sp-wing">
                  <path d="M1-1C5-10 13-9 13-4c0 4-6 5-12 4zM1 1c6 0 9 3 7 6-2 2-6-1-7-5z" />
                </g>
                <path className="sp-body" d="M0-5c1.2 0 1.6 2 1.6 5S1 7 0 7s-1.6-4-1.6-7S-1.2-5 0-5z" />
              </svg>
            </span>
          </div>
        )}
        {awake && !missing && (
          <button
            type="button"
            className="sp-lamp"
            aria-label={lit ? "Spegni la lumera" : "Accendi la lumera"}
            onClick={() => setLit(!lit)}
          />
        )}
        {lit && (
          <button type="button" className="sp-pause" onClick={() => setPaused(!paused)}>
            {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
            <span className="sr-only">
              {paused ? "Avvia l’animazione" : "Ferma l’animazione"}
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
