import { useEffect } from "react";
import { clamp } from "./clock";

/** On the home, the eye of the logo blinks and follows the reader. */
export function useWatchfulEye(awake: boolean) {
  useEffect(() => {
    if (!awake) return;
    const root = document.documentElement;
    const eyes = document.querySelectorAll<SVGElement>(".civic-identity svg");
    let position = window.scrollY;
    let rest = 0;
    const look = (x: number, y: number) => {
      for (const eye of eyes) {
        eye.style.setProperty("--gaze-x", `${x.toFixed(2)}px`);
        eye.style.setProperty("--gaze-y", `${y.toFixed(2)}px`);
      }
    };
    const point = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      look(
        clamp((event.clientX / window.innerWidth) * 2 - 0.25, -1, 1) * 4.4,
        clamp((event.clientY / window.innerHeight) * 2 - 0.2, -1, 1) * 3.2,
      );
    };
    const scroll = () => {
      const step = window.scrollY - position;
      position = window.scrollY;
      if (Math.abs(step) < 2) return;
      look(0, clamp(step / 9, -1, 1) * 3.4);
      window.clearTimeout(rest);
      rest = window.setTimeout(() => look(0, 0), 420);
    };
    root.setAttribute("data-eye", "");
    window.addEventListener("pointermove", point, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      root.removeAttribute("data-eye");
      window.clearTimeout(rest);
      window.removeEventListener("pointermove", point);
      window.removeEventListener("scroll", scroll);
      for (const eye of eyes) {
        eye.style.removeProperty("--gaze-x");
        eye.style.removeProperty("--gaze-y");
      }
    };
  }, [awake]);
}
