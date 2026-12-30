import { createContext, useContext, useEffect, useRef, useState } from "react";

const host = "https://www.youtube-nocookie.com";

export function playbackClock() {
  let ms = -1;
  const listeners = new Set<(position: number) => void>();
  return {
    tick(position: number) {
      ms = position;
      listeners.forEach((listen) => listen(ms));
    },
    subscribe(listen: (position: number) => void) {
      listeners.add(listen);
      listen(ms);
      return () => { listeners.delete(listen); };
    },
  };
}

export const Playback = createContext<ReturnType<typeof playbackClock> | null>(null);

// Update React only when a passage changes, not for each player message.
export function usePlaying<T extends { ms: number; end?: number }>(rows: readonly T[], gaps?: number[][]) {
  const clock = useContext(Playback);
  const [active, set] = useState<T | null>(null);
  useEffect(() => {
    if (!clock) { set(null); return; }
    const ordered = [...rows].sort((a, b) => a.ms - b.ms);
    return clock.subscribe((ms) => {
      let lo = 0, hi = ordered.length;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (ordered[mid].ms <= ms) lo = mid + 1;
        else hi = mid;
      }
      const row = ordered[lo - 1];
      // Legacy texts have only starts. Do not extend them through long pauses.
      set(row && ms < (row.end ?? row.ms + 90000) &&
        !gaps?.some(([a, b]) => a <= ms && ms < b) ? row : null);
    });
  }, [clock, rows, gaps]);
  return active;
}

// Keep the YouTube player isolated. Only playback commands cross the frame.
export function useEmbeddedVideo() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [clock] = useState(playbackClock);
  const [from, setFrom] = useState<number | null>(null);
  const [target, setTarget] = useState(0);
  const ready = useRef(false);

  function send(event: string, func?: string, args?: unknown[]) {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event, func, args, id: "lumera", channel: "widget" }), host);
  }

  useEffect(() => {
    if (from === null) return;
    const player = frame.current;
    function receive(message: MessageEvent) {
      if (message.origin !== host || !player?.contentWindow || message.source !== player.contentWindow ||
          typeof message.data !== "string") return;
      let packet;
      try { packet = JSON.parse(message.data); } catch { return; }
      if (!["infoDelivery", "initialDelivery", "onReady"].includes(packet?.event)) return;
      ready.current = true;
      const seconds = packet.info?.currentTime;
      if (Number.isFinite(seconds) && seconds >= 0 && seconds <= 86400) clock.tick(Math.round(seconds * 1000));
    }
    window.addEventListener("message", receive);
    let attempts = 0;
    const retry = window.setInterval(() => {
      if (ready.current || ++attempts > 12) window.clearInterval(retry);
      else send("listening");
    }, 500);
    return () => {
      window.clearInterval(retry);
      ready.current = false;
      window.removeEventListener("message", receive);
    };
  }, [clock, from]);

  function seek(ms: number) {
    setTarget(ms);
    clock.tick(ms);
    if (ready.current) {
      send("command", "seekTo", [ms / 1000, true]);
      send("command", "playVideo", []);
    } else {
      setFrom(Math.floor(ms / 1000));
    }
  }

  function reset() {
    ready.current = false;
    clock.tick(-1);
    setFrom(null);
    setTarget(0);
  }

  return { reset, frame, clock, from, target, seek, listen: () => send("listening"), host };
}

/** Il video fuori dalla pagina, dal momento scelto. */
export function sourceLink(video: string, ms: number) {
  const seconds = Math.floor(ms / 1000);
  return video.startsWith("facebook:")
    ? "https://www.facebook.com/watch/?v=" + video.slice(9) + "&t=" + seconds
    : "https://www.youtube.com/watch?v=" + video + "&t=" + seconds + "s";
}
