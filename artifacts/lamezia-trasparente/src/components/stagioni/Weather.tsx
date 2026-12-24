import { useEffect, useRef } from "react";
import type { Mode } from "@/data/stagioni";

interface Particle {
  x: number;
  y: number;
  r: number;
  phase: number;
  flake: boolean;
}

const COUNT: Record<Mode, number> = { neve: 1, pioggia: 1, freddo: 0.16, caldo: 0.14 };
// Quota della neve nel disegno: sopra è un fiocco, sotto è pioggia.
const SNOW_LINE = 336;
const VIEW_BOTTOM = 640;

/** Fiocchi, pioggia, vento o aria calda sopra il paesaggio. Solo decorativo. */
export function Weather({
  mode,
  dark,
  playing,
}: {
  mode: Mode;
  dark: boolean;
  playing: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    const stage = element?.parentElement;
    const drawing = stage?.querySelector("svg");
    if (!element || !context || !stage || !drawing) return;

    let width = 0;
    let height = 0;
    let snowLine = 1;
    let textEnd = 0;
    let particles: Particle[] = [];
    let frame = 0;
    let last = 0;
    let visible = true;
    const stars = Array.from({ length: 70 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);

    const seed = () => {
      const base = Math.min(230, Math.max(90, width * 0.17 + 60));
      const count = Math.round(base * COUNT[mode]);
      particles = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * 1.1,
        y: Math.random(),
        r: Math.random(),
        phase: Math.random() * 6.3,
        flake: mode === "neve" && index < count * 0.6,
      }));
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.lineCap = "round";
      if (dark && (mode === "freddo" || mode === "caldo")) {
        context.fillStyle = "hsl(0 0% 100%)";
        for (const [x, y, size] of stars) {
          context.globalAlpha = (1 - y) * (0.35 + size * 0.5);
          context.beginPath();
          context.arc(x * width, y * height * 0.52, 0.7 + size, 0, 7);
          context.fill();
        }
      }
      for (const p of particles) {
        const x = p.x * width;
        context.beginPath();
        if (p.flake) {
          const y = p.y * snowLine;
          // Dietro il testo i fiocchi si vedono appena.
          const strength = y < textEnd ? 0.2 + p.r * 0.2 : 0.6 + p.r * 0.4;
          context.globalAlpha = strength * Math.min(1, (1 - p.y) * 9);
          context.fillStyle = "hsl(0 0% 100%)";
          context.arc(x + Math.sin(p.phase + y * 0.02) * 8, y, 1.4 + p.r * 2.4, 0, 7);
          context.fill();
        } else if (mode === "neve" || mode === "pioggia") {
          const y =
            mode === "neve" ? snowLine + p.y * (height - snowLine) : p.y * height;
          context.globalAlpha = y < textEnd ? 0.25 : 0.35 + p.r * 0.35;
          context.strokeStyle = "hsl(189 58% 91%)";
          context.lineWidth = 1 + p.r * 0.8;
          context.moveTo(x, y);
          context.lineTo(x - 3, y + 11 + p.r * 9);
          context.stroke();
        } else if (mode === "freddo") {
          const length = 40 + p.r * 70;
          const y = textEnd + p.y * (height - textEnd) * 0.8;
          context.globalAlpha = 0.4;
          context.strokeStyle = "hsl(0 0% 100%)";
          context.lineWidth = 2;
          context.moveTo(x - length, y);
          context.bezierCurveTo(
            x - length * 0.6, y - 7, x - length * 0.3, y + 7, x, y,
          );
          context.stroke();
        } else {
          const length = 26 + p.r * 22;
          const y = textEnd + (0.3 + p.y * 0.65) * (height - textEnd);
          context.globalAlpha = 0.5;
          context.strokeStyle = "hsl(45 100% 91%)";
          context.lineWidth = 2.5;
          context.moveTo(x, y);
          context.bezierCurveTo(
            x + 9, y - length * 0.33, x - 9, y - length * 0.66, x, y - length,
          );
          context.stroke();
        }
      }
      context.globalAlpha = 1;
    };

    const move = (seconds: number) => {
      const fall = height - (mode === "neve" ? snowLine : 0);
      for (const p of particles) {
        if (p.flake) p.y += ((34 + p.r * 42) * seconds) / snowLine;
        else if (mode === "neve" || mode === "pioggia") {
          p.y += ((430 + p.r * 240) * seconds) / fall;
          p.x -= (57 * seconds) / width;
        } else if (mode === "freddo") p.x += ((90 + p.r * 120) * seconds) / width;
        else p.y -= ((14 + p.r * 14) * seconds) / height;
        if (p.y > 1) {
          p.y = p.flake ? -0.02 : 0;
          p.x = Math.random() * 1.1;
        }
        if (p.y < -0.06) {
          p.y = 1;
          p.x = Math.random();
        }
        if (p.x > 1.25) p.x = -0.05;
        if (p.x < -0.05) p.x = 1.08;
      }
    };

    const resize = () => {
      const box = stage.getBoundingClientRect();
      const view = drawing.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = box.width || 1;
      height = box.height || 1;
      element.width = width * ratio;
      element.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const scale = Math.max(view.width / 1200, view.height / 520);
      snowLine = Math.max(
        1,
        view.bottom - box.top - (VIEW_BOTTOM - SNOW_LINE) * scale,
      );
      textEnd = view.top - box.top;
      draw();
    };

    const tick = (time: number) => {
      const seconds = Math.min(0.05, (time - last) / 1000);
      last = time;
      if (visible) {
        move(seconds);
        draw();
      }
      frame = requestAnimationFrame(tick);
    };

    seed();
    resize();
    const sizes =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    sizes?.observe(stage);
    // Fuori dallo schermo l’animazione si ferma e non consuma batteria.
    const views =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    views?.observe(stage);
    if (playing) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      sizes?.disconnect();
      views?.disconnect();
    };
  }, [mode, dark, playing]);

  return <canvas ref={canvas} aria-hidden="true" />;
}
