import { useEffect } from "react";
import { clamp } from "./clock";

/** On the home, the flame of the logo breathes and leans as the page scrolls. */
export function useLivingFlame(awake: boolean) {
  useEffect(() => {
    if (!awake) return;
    const root = document.documentElement;
    let position = window.scrollY;
    let rest = 0;
    const lean = (degrees: number) =>
      root.style.setProperty("--flame-lean", `${degrees.toFixed(1)}deg`);
    const scroll = () => {
      const step = window.scrollY - position;
      position = window.scrollY;
      if (Math.abs(step) < 2) return;
      lean(clamp(step / 9, -1, 1) * 9);
      window.clearTimeout(rest);
      rest = window.setTimeout(() => lean(0), 260);
    };
    root.setAttribute("data-flame", "");
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      root.removeAttribute("data-flame");
      root.style.removeProperty("--flame-lean");
      window.clearTimeout(rest);
      window.removeEventListener("scroll", scroll);
    };
  }, [awake]);
}
