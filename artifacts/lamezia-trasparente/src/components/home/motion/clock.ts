import { useSyncExternalStore } from "react";

// One clock for every moving drawing on the home. It stops with the pause
// button, in background tabs, and never starts with reduced motion.
export type Scene = {
  visible: boolean;
  /** `still` asks for the finished picture, without animation. */
  draw(now: number, elapsed: number, still: boolean): void;
};

const KEY = "lt-home-ferma";
export const canAnimate =
  typeof window !== "undefined" && "IntersectionObserver" in window;
const reduced = canAnimate
  ? window.matchMedia("(prefers-reduced-motion: reduce)")
  : null;

function stored() {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

let paused = !canAnimate || !!reduced?.matches || stored();
let now = 0;
let last = 0;
let frame = 0;
const scenes = new Set<Scene>();
const listeners = new Set<() => void>();

export const isPaused = () => paused;
export const time = () => now;

function stopFrame() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
}

function step(at: number) {
  frame = 0;
  if (paused || document.hidden) return;
  const elapsed = Math.min(50, at - last);
  last = at;
  now += elapsed;
  let moving = false;
  for (const scene of scenes) {
    if (!scene.visible) continue;
    scene.draw(now, elapsed, false);
    moving = true;
  }
  if (moving) wake(at);
}

export function wake(at = performance.now()) {
  if (frame || paused || document.hidden || !scenes.size) return;
  last = at;
  frame = requestAnimationFrame(step);
}

/** Draws the finished picture when the clock is not running. */
export function settle(scene: Scene) {
  if (paused) scene.draw(now, 0, true);
}

export function setPaused(value: boolean) {
  if (!canAnimate || value === paused) return;
  paused = value;
  try {
    window.localStorage.setItem(KEY, value ? "1" : "0");
  } catch {
    // The choice still holds for this visit.
  }
  if (paused) {
    stopFrame();
    for (const scene of scenes) settle(scene);
  } else wake();
  for (const listener of listeners) listener();
}

export function usePaused() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isPaused,
    () => true,
  );
}

/** Runs a scene only while its element is on screen. Returns the clean-up. */
export function play(element: Element, scene: Scene, enter?: () => void) {
  if (!canAnimate) return () => {};
  scenes.add(scene);
  const observer = new IntersectionObserver((entries) => {
    scene.visible = entries[entries.length - 1].isIntersecting;
    if (!scene.visible) return;
    enter?.();
    settle(scene);
    wake();
  });
  observer.observe(element);
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    observer.disconnect();
    scenes.delete(scene);
    if (!scenes.size) {
      stopFrame();
      document.removeEventListener("visibilitychange", onVisibility);
    }
  };
}
function onVisibility() {
  if (document.hidden) stopFrame();
  else wake();
}

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));
export const mix = (from: number, to: number, amount: number) =>
  from + (to - from) * amount;
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
export const overshoot = (t: number) =>
  1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
