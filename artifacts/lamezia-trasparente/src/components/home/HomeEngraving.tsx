import { useEffect, useRef, type CSSProperties } from "react";
import mask from "@/assets/home/incisione-maschera.webp";
import cloudA from "@/assets/home/nube-1.webp";
import cloudB from "@/assets/home/nube-2.webp";
import cloudC from "@/assets/home/nube-3.webp";
import swallowA from "@/assets/home/rondine-a.png";
import swallowB from "@/assets/home/rondine-b.png";
import swallowC from "@/assets/home/rondine-c.png";
import swallowD from "@/assets/home/rondine-d.png";
import { withPublicBasePath } from "@/lib/publicBasePath";
import type { LandscapeLayer } from "./HomeLandscape";
import { play, settle, wake, type Scene } from "./motion/clock";
import { createEngraving } from "./motion/engraving";
import { ENGRAVING_PLATE } from "./motion/sky";

// Places and paces, in the coordinates of the engraving (1961 × 802).
const CLOUDS = [
  [cloudA, 440, 120, 46, 0],
  [cloudB, 1240, 28, 58, -20],
  [cloudC, 1575, 66, 41, -9],
] as const;
const SWALLOWS = [
  [swallowA, 790, 98, 17, -1],
  [swallowB, 872, 182, 23, -2.1],
  [swallowC, 1160, 156, 19, -0.7],
  [swallowD, 1222, 124, 21, -1.6],
] as const;
const pace = (left: number, top: number, seconds: number, delay: number) =>
  ({
    left,
    top,
    "--pace": `${seconds}s`,
    "--delay": `${delay}s`,
  }) as CSSProperties;

/** Wide screens: the engraving, with wind in the olive trees. */
export default function HomeEngraving({ sky, dark, events }: LandscapeLayer) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sprites = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene>(null);
  useEffect(() => {
    if (!canvas.current || !sprites.current) return;
    const engraving = createEngraving({
      canvas: canvas.current,
      sprites: sprites.current,
      plateUrl: withPublicBasePath(ENGRAVING_PLATE),
      maskUrl: mask,
      sky,
      ...events,
    });
    scene.current = engraving.scene;
    const stop = play(canvas.current, engraving.scene);
    return () => {
      stop();
      engraving.destroy();
    };
  }, [sky, events]);
  useEffect(() => {
    sky.night = dark;
    if (scene.current) settle(scene.current);
    wake();
  }, [sky, dark]);
  return (
    <>
      <canvas ref={canvas} />
      <div className="home-sprites" ref={sprites}>
        {CLOUDS.map(([src, left, top, seconds, delay]) => (
          <img
            key={src}
            className="home-cloud"
            src={src}
            alt=""
            style={pace(left, top, seconds, delay)}
          />
        ))}
        {SWALLOWS.map(([src, left, top, seconds, delay]) => (
          <span
            key={src}
            className="home-swallow"
            style={pace(left, top, seconds, delay * 4)}
          >
            <img src={src} alt="" />
          </span>
        ))}
      </div>
    </>
  );
}
