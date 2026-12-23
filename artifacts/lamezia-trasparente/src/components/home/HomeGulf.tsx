import { useEffect, useRef } from "react";
import type { LandscapeLayer } from "./HomeLandscape";
import { play, settle, wake, type Scene } from "./motion/clock";
import { createGulf } from "./motion/gulf";

/** Narrow screens: the gulf in layers, to be dragged with a finger. */
export default function HomeGulf({ sky, dark, events }: LandscapeLayer) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene>(null);
  useEffect(() => {
    if (!canvas.current || !scroller.current || !track.current) return;
    const gulf = createGulf({
      canvas: canvas.current,
      scroller: scroller.current,
      track: track.current,
      sky,
      ...events,
    });
    if (!gulf) return events.onFail();
    scene.current = gulf.scene;
    const stop = play(canvas.current, gulf.scene);
    return () => {
      stop();
      gulf.destroy();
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
      <div className="home-gulf-scroller" ref={scroller} tabIndex={-1}>
        <div ref={track} />
      </div>
    </>
  );
}
