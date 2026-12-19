import { useEffect, useState } from "react";
import { feedURL, initial, validUpdate } from "./model";

export function useFeed() {
  const [feed, setFeed] = useState(initial);
  const [status, setStatus] = useState<"loading" | "updated" | "offline">(
    "loading",
  );
  useEffect(() => {
    let latest = initial;
    let closed = false;
    let request: AbortController | undefined;
    async function check() {
      if (request || document.visibilityState === "hidden") return;
      request = new AbortController();
      const timeout = setTimeout(() => request?.abort(), 14000);
      try {
        const response = await fetch(feedURL, {
          signal: request.signal,
          referrerPolicy: "no-referrer",
          credentials: "omit",
          cache: "no-cache",
        });
        if (!response.ok) throw Error();
        const raw = await response.text();
        if (raw.length > 4000000) throw Error();
        latest = validUpdate(JSON.parse(raw), latest, Date.now());
        if (!closed) {
          setFeed(latest);
          setStatus("updated");
        }
      } catch {
        if (!closed) setStatus("offline");
      } finally {
        clearTimeout(timeout);
        request = undefined;
      }
    }
    check();
    const interval = setInterval(check, 600000);
    document.addEventListener("visibilitychange", check);
    return () => {
      closed = true;
      clearInterval(interval);
      request?.abort();
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return { feed, status };
}
