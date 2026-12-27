import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type RefObject,
} from "react";
import { Pause, Play } from "lucide-react";
import panorama from "@/assets/lamezia.svg";
import { useOptionalTheme } from "@/components/theme/ThemeProvider";
import { withPublicBasePath } from "@/lib/publicBasePath";
import {
  canAnimate,
  easeOut,
  isPaused,
  mix,
  setPaused,
  usePaused,
} from "./motion/clock";
import {
  createSky,
  ENGRAVING_PLATE,
  startSunset,
  type Sky,
} from "./motion/sky";

export type LandscapeLayer = {
  sky: Sky;
  dark: boolean;
  events: {
    /** Position of the sun, in pixels inside the landscape. */
    onDisc: (x: number, y: number) => void;
    onRisen: () => void;
    onReady: () => void;
    onFail: () => void;
  };
};

// A layer that cannot be downloaded leaves the static picture in place.
const layer = (
  load: () => Promise<{ default: ComponentType<LandscapeLayer> }>,
) =>
  lazy<ComponentType<LandscapeLayer>>(() =>
    load().catch(() => ({ default: Missing })),
  );
function Missing({ events }: LandscapeLayer) {
  useEffect(events.onFail, [events]);
  return null;
}
const HomeGulf = layer(() => import("./HomeGulf"));
const HomeEngraving = layer(() => import("./HomeEngraving"));

const WIDE = "(min-width: 52.01rem)";
function useWide() {
  return useSyncExternalStore(
    (listener) => {
      if (!canAnimate) return () => {};
      const query = window.matchMedia(WIDE);
      query.addEventListener("change", listener);
      return () => query.removeEventListener("change", listener);
    },
    () => canAnimate && window.matchMedia(WIDE).matches,
    () => false,
  );
}

// The sunrise plays once per visit, not at every return to the home.
let introSeen = false;

export function HomeLandscape({
  titleDot,
}: {
  titleDot: RefObject<HTMLElement | null>;
}) {
  const theme = useOptionalTheme();
  const dark = theme?.theme === "dark";
  const paused = usePaused();
  const wide = useWide();
  const [wanted, setWanted] = useState(() => !isPaused());
  const [broken, setBroken] = useState(false);
  const [ready, setReady] = useState(false);
  const [landed, setLanded] = useState(introSeen);
  const live = wanted && !broken;
  const controls = useRef<HTMLDivElement>(null);
  const sun = useRef<HTMLButtonElement>(null);
  const spark = useRef<HTMLElement>(null);
  const disc = useRef<[number, number] | null>(null);
  const [sky] = useState(() => {
    const value = createSky(dark);
    if (introSeen) {
      value.dotSent = true;
      value.rising = -1e6;
    }
    return value;
  });

  useEffect(() => {
    if (!paused) setWanted(true);
  }, [paused]);

  const events = useMemo<LandscapeLayer["events"]>(() => {
    const showDot = () => {
      introSeen = true;
      setLanded(true);
    };
    return {
      onDisc(x, y) {
        disc.current = [x, y];
        if (sun.current)
          sun.current.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      },
      onReady: () => setReady(true),
      onFail() {
        showDot();
        setBroken(true);
      },
      // The full stop of the title breaks away from the sun.
      onRisen() {
        const dot = titleDot.current;
        const from = disc.current;
        const frame = controls.current?.getBoundingClientRect();
        if (isPaused() || !dot || !from || !frame || !spark.current?.animate)
          return showDot();
        const box = dot.getBoundingClientRect();
        const size = parseFloat(getComputedStyle(dot).fontSize);
        const x = box.left - frame.left + box.width / 2;
        const y = box.bottom - frame.top - size * 0.325;
        const rest = size * 0.0125;
        const steps: Keyframe[] = Array.from({ length: 21 }, (_, i) => {
          const t = i / 20;
          const u = easeOut(t);
          const rise = Math.sin(t * Math.PI) * 46;
          return {
            opacity: i ? 1 : 0,
            offset: t * 0.6,
            transform: `translate(${mix(from[0], x, u)}px,${mix(from[1], y, u) - rise}px) scale(${mix(1.5, rest, Math.min(1, t * 1.4))})`,
          };
        });
        for (const [offset, wideness, tallness] of [
          [0.64, 1.7, 0.55],
          [0.8, 0.82, 1.22],
          [1, 1, 1],
        ])
          steps.push({
            offset,
            opacity: 1,
            transform: `translate(${x}px,${y}px) scale(${rest * wideness},${rest * tallness})`,
          });
        spark.current
          .animate(steps, { duration: 1350 })
          .finished.then(showDot, showDot);
      },
    };
  }, [titleDot]);

  // Whatever happens to the drawing, the title is complete.
  useEffect(() => {
    if (landed) return;
    const timer = window.setTimeout(events.onRisen, 7000);
    return () => window.clearTimeout(timer);
  }, [landed, events]);
  useEffect(() => setReady(false), [wide]);
  useLayoutEffect(() => {
    if (ready && disc.current) events.onDisc(...disc.current);
  }, [ready, events]);

  const Layer = wide ? HomeEngraving : HomeGulf;
  return (
    <>
      <picture
        className="home-sky"
        aria-hidden="true"
        data-covered={live && (ready || !wide) ? true : undefined}
      >
        <source
          media={WIDE}
          srcSet={withPublicBasePath(
            live ? ENGRAVING_PLATE : "/lamezia-incisione.webp",
          )}
          width={1961}
          height={802}
        />
        <img
          width={1600}
          height={300}
          alt=""
          src={panorama}
          fetchPriority="high"
        />
      </picture>
      {live && (
        <div
          className="home-motion"
          aria-hidden="true"
          data-ready={ready || undefined}
          data-landed={landed || undefined}
        >
          <Suspense fallback={null}>
            <Layer sky={sky} dark={dark} events={events} />
          </Suspense>
        </div>
      )}
      {canAnimate && (
        <div className="home-controls" ref={controls}>
          <i className="home-spark" ref={spark} aria-hidden="true" />
          {live && ready && theme && (
            <button
              type="button"
              className="home-sun"
              ref={sun}
              aria-label={dark ? "Passa al giorno" : "Passa alla notte"}
              onClick={() => {
                const next = dark ? "light" : "dark";
                if (isPaused()) theme.setTheme(next);
                else startSunset(sky, () => theme.setTheme(next));
              }}
            />
          )}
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
        </div>
      )}
    </>
  );
}
