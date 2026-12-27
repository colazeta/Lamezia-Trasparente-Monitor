import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { civilDayKey } from "@/components/civic/CivicDateStamp";
import { canAnimate, isPaused } from "./clock";

/** True once the element has come into view, unless movement is stopped. */
export function useReveal<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!canAnimate || !ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        if (!isPaused()) setSeen(true);
      },
      { threshold: 0.35, rootMargin: "0px 0px -6% 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, seen] as const;
}

/** A block whose icons and drawings are traced the first time it is seen. */
export function Reveal({
  as: Tag = "div",
  ...props
}: ComponentProps<"div"> & { as?: "div" | "nav" | "section" }) {
  const [ref, seen] = useReveal<HTMLDivElement>();
  const Element = Tag as "div";
  return <Element {...props} ref={ref} data-seen={seen || undefined} />;
}

function useFor(seen: boolean, duration: number) {
  const [over, setOver] = useState(false);
  useEffect(() => {
    if (!seen) return;
    const timer = window.setTimeout(() => setOver(true), duration);
    return () => window.clearTimeout(timer);
  }, [seen, duration]);
  return seen && !over;
}

/** An amount whose digits roll once and stop on the exact value. */
export function RollingAmount({ children: amount }: { children: string }) {
  const [ref, seen] = useReveal<HTMLElement>();
  const rolling = useFor(seen, 2600);
  let place = 0;
  return (
    <b ref={ref}>
      {rolling ? (
        <>
          <span className="sr-only">{amount}</span>
          <span className="home-digits" aria-hidden="true">
            {Array.from(amount, (character, i) => (
              <span key={i}>
                {/\d/.test(character) ? (
                  <i
                    style={
                      { "--digit": character, "--n": place++ } as CSSProperties
                    }
                  >
                    {"0123456789"}
                  </i>
                ) : (
                  character
                )}
              </span>
            ))}
          </span>
        </>
      ) : (
        amount
      )}
    </b>
  );
}

const month = new Intl.DateTimeFormat("it-IT", {
  month: "short",
  timeZone: "UTC",
});

/** The three days before a date, torn off its calendar page. */
export function CalendarLeaves({ value }: { value: string }) {
  const [ref, seen] = useReveal<HTMLSpanElement>();
  const falling = useFor(seen, 1500);
  const day = civilDayKey(value);
  if (!canAnimate || !day) return null;
  return (
    <span ref={ref} className="home-leaves" aria-hidden="true">
      {falling &&
        [3, 2, 1].map((before, i) => {
          const date = new Date(day + "T00:00:00Z");
          date.setUTCDate(date.getUTCDate() - before);
          return (
            <span
              key={before}
              className="home-leaf"
              style={{ "--n": i, zIndex: before } as CSSProperties}
            >
              <span>{month.format(date).replace(".", "")}</span>
              <strong>{date.getUTCDate()}</strong>
              <span>{date.getUTCFullYear()}</span>
            </span>
          );
        })}
    </span>
  );
}
