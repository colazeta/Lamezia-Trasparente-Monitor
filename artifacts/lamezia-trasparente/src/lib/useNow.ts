import { useEffect, useState } from "react";

/** The time, realigned every minute, on visibility, and at an optional exact cutoff. */
export function useNow(cutoffAt?: number) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let cutoffTimer: ReturnType<typeof setTimeout> | undefined;
    function scheduleCutoff() {
      if (cutoffTimer !== undefined) clearTimeout(cutoffTimer);
      if (cutoffAt === undefined || !Number.isFinite(cutoffAt)) return;
      const remaining = cutoffAt - Date.now();
      // Browsers cannot represent longer timers; the minute refresh will arm it later.
      if (remaining > 0 && remaining <= 2_147_483_647) cutoffTimer = setTimeout(update, remaining);
    }
    function update() {
      setNow(new Date());
      scheduleCutoff();
    }
    const timer = window.setInterval(update, 60_000);
    scheduleCutoff();
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    return () => {
      window.clearInterval(timer);
      if (cutoffTimer !== undefined) clearTimeout(cutoffTimer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
    };
  }, [cutoffAt]);
  return now;
}
