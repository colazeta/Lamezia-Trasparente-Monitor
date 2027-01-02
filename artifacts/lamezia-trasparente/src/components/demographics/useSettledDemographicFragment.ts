import { useEffect } from "react";

/** Reveal an exact shared fragment while asynchronous demographic charts settle. */
export function useSettledDemographicFragment(id: string) {
  useEffect(() => {
    let frame = 0;
    let timer: number | undefined;
    let observer: ResizeObserver | undefined;
    let active = false;
    function stop() {
      active = false;
      window.cancelAnimationFrame(frame);
      if (timer !== undefined) window.clearTimeout(timer);
      timer = undefined;
      observer?.disconnect();
      observer = undefined;
    }
    function schedule() {
      if (!active) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        if (!active || window.location.hash !== `#${id}`) return;
        const target = document.getElementById(id);
        if (!target) return;
        const top = target.getBoundingClientRect().top;
        const header = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
        if (top > header && top < window.innerHeight / 2) return;
        target.scrollIntoView?.({ block: "start", behavior: "instant" });
      });
    }
    function reveal() {
      stop();
      if (window.location.hash !== `#${id}`) return;
      active = true;
      schedule();
      // Earlier demographic charts are asynchronous and can shift this target
      // after the first paint. Re-align only while that sheet settles, never
      // after a user starts scrolling or interacting with it.
      const sheet = document.getElementById(id)?.closest(".ds-body");
      if (sheet && typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(schedule);
        observer.observe(sheet);
      }
      timer = window.setTimeout(stop, 3000);
    }
    reveal();
    window.addEventListener("pushState", reveal);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("pointerdown", stop, { passive: true });
    window.addEventListener("keydown", stop);
    return () => {
      stop();
      window.removeEventListener("pushState", reveal);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [id]);

}
