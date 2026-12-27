import { useEffect, useRef } from "react";
import { useTheme } from "@/components/theme/ThemeProvider";
import "./snow.css";

interface Flake {
  x: number;
  y: number;
  /** From 0, far and slow, to 1, near and fast. */
  near: number;
  phase: number;
  crystal: boolean;
}

/** Fiocchi davanti alla pagina, dietro testata e barra. Solo decorativi. */
export default function Snow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let scroll = window.scrollY;
    let flakes: Flake[] = [];
    // Il bianco su bianco non si vede: di giorno i fiocchi sono celesti.
    const color = theme === "dark" ? "hsl(210 60% 96%)" : "hsl(212 58% 70%)";

    let pixelRatio = 0;
    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const nextWidth = element.clientWidth;
      const nextHeight = element.clientHeight;
      if (width === nextWidth && height === nextHeight && pixelRatio === ratio) return;
      width = nextWidth;
      height = nextHeight;
      pixelRatio = ratio;
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.round(Math.min(120, 28 + width * 0.06));
      flakes = Array.from(
        { length: count },
        (_, index) =>
          flakes[index] ?? {
            x: Math.random() * width,
            y: Math.random() * height,
            near: Math.random() ** 1.6,
            phase: Math.random() * 6.3,
            crystal: index % 7 === 0,
          },
      );
    };

    const draw = (at: number) => {
      frame = requestAnimationFrame(draw);
      // Keep time-based motion while leaving frames for scrolling and input.
      if (at - last < 32) return;
      const seconds = Math.min(0.05, (at - last) / 1000);
      last = at;
      // Scorrendo, i fiocchi vicini si spostano più di quelli lontani.
      const drift = window.scrollY - scroll;
      scroll += drift;
      context.clearRect(0, 0, width, height);
      context.fillStyle = color;
      context.strokeStyle = color;
      context.lineCap = "round";
      for (const flake of flakes) {
        const { near } = flake;
        flake.y += (20 + near * 46) * seconds - drift * (0.08 + near * 0.3);
        flake.x += (4 + near * 9) * seconds;
        flake.phase += (0.5 + near * 0.5) * seconds;
        if (flake.y > height + 12 || flake.y < -12) {
          flake.y = flake.y > 0 ? -10 : height + 10;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + 24) flake.x = -24;
        const x = flake.x + Math.sin(flake.phase) * (8 + near * 14);
        context.globalAlpha = 0.4 + near * 0.5;
        context.beginPath();
        if (flake.crystal) {
          const size = 3.5 + near * 3.5;
          context.lineWidth = 1 + near * 0.5;
          for (let arm = 0; arm < 3; arm += 1) {
            const angle = flake.phase * 0.5 + (arm * Math.PI) / 3;
            const dx = Math.cos(angle) * size;
            const dy = Math.sin(angle) * size;
            context.moveTo(x - dx, flake.y - dy);
            context.lineTo(x + dx, flake.y + dy);
          }
          context.stroke();
        } else {
          context.arc(x, flake.y, 1.1 + near * 2.1, 0, 7);
          context.fill();
        }
      }
    };

    resize();
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      last = performance.now() - 34;
      scroll = window.scrollY;
      frame = requestAnimationFrame(draw);
    };
    visibility();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("resize", resize);
    };
  }, [theme]);

  return <canvas ref={canvas} className="snow" aria-hidden="true" />;
}
