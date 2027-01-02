import { useEffect, useState } from "react";
import { nextRomeDayBoundary } from "@/lib/scadenze";

/** Live Rome-day validity for all open search suggestions and recent links. */
export function useSearchDate(active: boolean) {
  const [searchDate, setSearchDate] = useState(() => new Date());
  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function refresh() {
      if (timer !== undefined) clearTimeout(timer);
      const now = new Date();
      setSearchDate(now);
      timer = setTimeout(refresh, nextRomeDayBoundary(now) - now.getTime());
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      if (timer !== undefined) clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [active]);
  return searchDate;
}
