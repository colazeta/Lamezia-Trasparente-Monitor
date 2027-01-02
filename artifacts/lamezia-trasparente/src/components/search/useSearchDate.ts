import { useEffect, useState } from "react";
import { nextServiceNoticeBoundary } from "@/lib/serviceNoticeRegistry";

/** Live Rome-day and exact consultation validity for all open search suggestions and recent links. */
export function useSearchDate(active: boolean) {
  const [searchDate, setSearchDate] = useState(() => new Date());
  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function refresh() {
      if (timer !== undefined) clearTimeout(timer);
      const now = new Date();
      setSearchDate(now);
      timer = setTimeout(refresh, nextServiceNoticeBoundary(now) - now.getTime());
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
