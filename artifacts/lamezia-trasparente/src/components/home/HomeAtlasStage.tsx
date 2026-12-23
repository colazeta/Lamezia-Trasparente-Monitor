import { useEffect, useRef, useState, type RefObject } from "react";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { captions, createAtlasMaps, type HomeMaps } from "./motion/atlasMaps";
import { isPaused, play, time } from "./motion/clock";

export type AtlasStage = {
  list: RefObject<HTMLElement | null>;
  active: string;
  onActive: (href: string) => void;
};
type Maps = NonNullable<ReturnType<typeof createAtlasMaps>>;

const WIDE = "(min-width: 64rem)";
const HAND = 14_000;
const NEXT = 7_500;

export default function HomeAtlasStage({ list, active, onActive }: AtlasStage) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [maps, setMaps] = useState<Maps | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    let clean = () => {};
    fetch(withPublicBasePath("/data/home/mappe.json"), {
      signal: request.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<HomeMaps>;
      })
      .then((data) => {
        if (request.signal.aborted || !canvas.current) return;
        const drawing = createAtlasMaps(canvas.current, data);
        if (!drawing) return setFailed(true);
        let first = true;
        const stop = play(canvas.current, drawing.scene, () => {
          if (first) drawing.restart();
          first = false;
        });
        clean = () => {
          stop();
          drawing.destroy();
        };
        setMaps(drawing);
      })
      .catch(() => {
        if (!request.signal.aborted) setFailed(true);
      });
    return () => {
      request.abort();
      clean();
    };
  }, []);

  useEffect(() => {
    if (maps && active) maps.show(active);
  }, [maps, active]);

  useEffect(() => {
    const nav = list.current;
    if (!maps || !nav) return;
    const rows = Array.from(
      nav.querySelectorAll<HTMLElement>("[data-atlas]"),
    ).filter((row) => row.dataset.atlas! in captions);
    const wide = window.matchMedia(WIDE);
    let current = "";
    let chosen = -HAND;
    let changed = time();
    const choose = (href: string | undefined) => {
      if (!href || href === current) return;
      current = href;
      changed = time();
      onActive(href);
    };
    // On a phone reading leads: the row just below the map lights up its own.
    const read = () => {
      const edge = canvas.current?.parentElement?.getBoundingClientRect().bottom;
      if (wide.matches || edge === undefined) return;
      const line = edge + Math.min(76, (window.innerHeight - edge) * 0.32);
      let nearest = Infinity;
      let href: string | undefined;
      for (const row of rows) {
        const box = row.getBoundingClientRect();
        const distance = Math.abs(box.top + box.height / 2 - line);
        if (distance < nearest) {
          nearest = distance;
          href = row.dataset.atlas;
        }
      }
      choose(href);
    };
    const pick = (event: Event) => {
      if (
        event instanceof PointerEvent &&
        (event.pointerType !== "mouse" || !wide.matches)
      )
        return;
      const row =
        event.target instanceof Element &&
        event.target.closest<HTMLElement>("[data-atlas]");
      if (!row || !rows.includes(row)) return;
      chosen = time();
      choose(row.dataset.atlas);
    };
    // On a wide screen the maps take turns until someone picks one.
    const turns = window.setInterval(() => {
      if (!wide.matches || isPaused() || !maps.scene.visible) return;
      if (time() - chosen < HAND || time() - changed < NEXT) return;
      const at = rows.findIndex((row) => row.dataset.atlas === current);
      choose(rows[(at + 1) % rows.length]?.dataset.atlas);
    }, 800);
    choose(rows[0]?.dataset.atlas);
    read();
    window.addEventListener("scroll", read, { passive: true });
    nav.addEventListener("pointerover", pick);
    nav.addEventListener("focusin", pick);
    return () => {
      window.clearInterval(turns);
      window.removeEventListener("scroll", read);
      nav.removeEventListener("pointerover", pick);
      nav.removeEventListener("focusin", pick);
    };
  }, [maps, list, onActive]);

  const caption = failed
    ? "Le mappe non si sono caricate. Trovi gli atlanti nell’elenco."
    : captions[active];
  return (
    <>
      <canvas
        ref={canvas}
        role="img"
        aria-label={`Mappa animata di Lamezia Terme. ${caption ?? ""}`.trim()}
      />
      <p>{caption ?? "Carico le mappe…"}</p>
    </>
  );
}
