import art from "@/assets/golfo.json";
import {
  clamp,
  easeInOut,
  isPaused,
  mix,
  settle,
  time,
  wake,
  type Scene,
} from "./clock";
import { height, isMoon, type Sky } from "./sky";

type Rgb = [number, number, number];
type Options = {
  canvas: HTMLCanvasElement;
  scroller: HTMLElement;
  track: HTMLElement;
  sky: Sky;
  /** Position of the disc, in pixels inside the canvas. */
  onDisc: (x: number, y: number) => void;
  onRisen: () => void;
  onReady: () => void;
  onFail: () => void;
};

const WIDTH = 1600;
const HEIGHT = 300;
const SUN = { x: 1282, y: 106, r: 63 };
const GULLS = [
  [270, 104, 1],
  [311, 85, 0.72],
  [331, 112, 0.6],
  [1100, 96, 0.8],
  [1152, 73, 0.7],
  [1183, 53, 1],
];
const STARS = Array.from({ length: 60 }, (_, i) => [
  (i * 211 + 37) % WIDTH,
  6 + ((i * 47) % 120),
  0.7 + (i % 3) * 0.4,
  ((i * 29) % 50) / 10,
]);
const night: Record<string, string> = art.night;
const cypresses: Record<string, number[][]> = art.cypresses;

const blend = (a: Rgb, b: Rgb, t: number) =>
  `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join()})`;

async function rasterise(scale: number, dark: boolean) {
  return Promise.all(
    art.layers.map(async ({ from, to, svg }) => {
      const width = to - from;
      const source =
        `<svg xmlns='http://www.w3.org/2000/svg' width='${Math.ceil(width * scale)}' height='${Math.ceil(HEIGHT * scale)}' ` +
        `viewBox='${from} 0 ${width} ${HEIGHT}' fill='none'><defs>${art.defs}</defs>${svg}</svg>`;
      const image = new Image();
      image.src =
        "data:image/svg+xml," +
        encodeURIComponent(
          dark
            ? source.replace(/#([0-9a-f]{6})\b/g, (all, hex: string) =>
                night[hex] ? "#" + night[hex] : all,
              )
            : source,
        );
      await image.decode();
      const sheet = document.createElement("canvas");
      sheet.width = Math.ceil(width * scale);
      sheet.height = Math.ceil(HEIGHT * scale);
      sheet.getContext("2d")?.drawImage(image, 0, 0);
      return sheet;
    }),
  );
}

/** The gulf from the Bastione to Nicastro, in layers that move at their own pace. */
export function createGulf(options: Options) {
  const { canvas, scroller, track, sky } = options;
  const c = canvas.getContext("2d");
  if (!c) return null;
  const clouds = art.clouds.map((d) => new Path2D(d));
  const boats = art.boats.map((b) => ({
    ...b,
    sail: new Path2D(b.sail),
    hull: new Path2D(b.hull),
  }));
  const cypress = new Path2D(
    "M-1 0v-7C-10-10-3-49 0-58 4-42 9-12 1-7v7Z",
  );
  let day: HTMLCanvasElement[] | null = null;
  let dark: HTMLCanvasElement[] | null = null;
  let shade = sky.night ? 1 : 0;
  let ratio = 1;
  let zoom = 1;
  let width = 0;
  let tall = 0;
  let started = -1;
  let taken = sky.dotSent;
  let turn = 0;
  let asked = false;

  const limit = () => scroller.scrollWidth - scroller.clientWidth;

  async function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const id = ++turn;
    // The finished picture shows Nicastro, at the far end of the gulf.
    const share =
      started < 0 ? 1 : scroller.scrollLeft / Math.max(1, limit());
    width = box.width;
    tall = box.height;
    ratio = Math.min(2, window.devicePixelRatio || 1);
    zoom = tall / HEIGHT;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(tall * ratio);
    track.style.width = Math.max(width, WIDTH * zoom) + "px";
    if (taken || isPaused())
      scroller.scrollLeft = (taken ? share : 1) * limit();
    try {
      const sheets = await Promise.all([
        rasterise(zoom * ratio, false),
        shade > 0 || sky.night ? rasterise(zoom * ratio, true) : null,
      ]);
      if (id !== turn) return;
      [day, dark] = sheets;
    } catch {
      return options.onFail();
    }
    if (started < 0) started = time();
    settle(scene);
    wake();
    options.onReady();
  }

  async function prepareNight() {
    if (asked) return;
    asked = true;
    const id = turn;
    const sheets = await rasterise(zoom * ratio, true).catch(() => null);
    asked = false;
    if (id !== turn || !sheets) return;
    dark = sheets;
    settle(scene);
    wake();
  }

  function draw(now: number, elapsed: number, still: boolean) {
    if (!c || !day) return;
    const sheets = day;
    const goal = sky.night ? 1 : 0;
    if (goal && !dark) void prepareNight();
    shade = still
      ? goal
      : goal > shade
        ? Math.min(1, shade + elapsed / 1100)
        : Math.max(0, shade - elapsed / 1100);
    const end = limit();
    let intro = 1;
    if (still && !taken) {
      taken = true;
      scroller.scrollLeft = end;
    } else if (!taken) {
      intro = clamp((now - started - 250) / 3300);
      scroller.scrollLeft = end * easeInOut(intro);
      if (intro >= 1) taken = true;
    }
    const up = still ? 1 : height(sky, now, (now - started - 1500) / 2300);
    if (!sky.dotSent && (still || now - started > 3300)) {
      sky.dotSent = true;
      options.onRisen();
    }

    const at = scroller.scrollLeft;
    const scale = zoom * ratio;
    const spare = Math.max(0, width - WIDTH * zoom);
    const offset = (depth: number) =>
      (-at + (at - end) * depth + spare) * ratio;
    const world = (depth: number) =>
      c.setTransform(scale, 0, 0, scale, offset(depth), 0);
    const dot = (x: number, y: number, r: number) => {
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    };
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);

    if (shade > 0) {
      world(0.7);
      c.fillStyle = "hsl(221.2 100% 93.7%)";
      for (const [x, y, r, phase] of STARS) {
        c.globalAlpha = shade * (0.45 + 0.45 * Math.sin(now / 900 + phase * 3));
        dot(x, y, r);
      }
    }
    const moon = isMoon(sky);
    const y = SUN.y + mix(170, 0, up) + clamp(window.scrollY / 500) * 70;
    world(0.62);
    const glow = c.createRadialGradient(SUN.x, y, 50, SUN.x, y, 118);
    glow.addColorStop(0, moon ? "rgba(214,226,255,.3)" : "rgba(255,150,96,.34)");
    glow.addColorStop(1, "rgba(255,170,120,0)");
    c.fillStyle = glow;
    c.globalAlpha = 0.82 + 0.18 * Math.sin(now / 1600);
    dot(SUN.x, y, 118);
    c.globalAlpha = 1;
    c.fillStyle = moon ? "hsl(45.5 61.7% 90.8%)" : "hsl(18 100% 62.2%)";
    dot(SUN.x, y, SUN.r);
    if (moon) {
      c.fillStyle = "hsl(44.6 40.2% 81%)";
      dot(SUN.x - 22, y - 16, 13);
      dot(SUN.x + 17, y + 13, 17);
      dot(SUN.x + 13, y - 28, 8);
      dot(SUN.x - 20, y + 27, 7);
    }
    const discX = (SUN.x * scale + offset(0.62)) / ratio;

    world(0.55);
    c.fillStyle = blend([255, 255, 255], [58, 84, 142], shade);
    c.globalAlpha = mix(0.94, 0.6, shade);
    clouds.forEach((cloud, i) => {
      c.save();
      c.translate(Math.sin(now / (15e3 + i * 5e3) + i * 2) * 38, 0);
      c.fill(cloud);
      c.restore();
    });
    c.globalAlpha = 1;

    world(0.5);
    c.strokeStyle = blend([27, 90, 205], [150, 178, 232], shade);
    c.lineWidth = 2.4;
    c.lineCap = c.lineJoin = "round";
    GULLS.forEach(([gx, gy, size], i) => {
      const angle = (now / (15e3 + i * 1900) + i * 0.37) * 6.283;
      const beat = (now / 1000 + i * 0.7) % 4.2;
      const wing = beat < 1.7 ? Math.sin(beat * 11) * 0.75 : 0.12;
      c.save();
      c.translate(
        gx + Math.sin(angle) * 46 * size + Math.sin(angle * 2) * 9,
        gy + Math.cos(angle * 1.5) * 10 * size,
      );
      c.scale(size, size);
      c.beginPath();
      c.moveTo(-13, -4 - 6 * wing);
      c.quadraticCurveTo(-5, -7 * wing - 2, 0, 2);
      c.quadraticCurveTo(5, -7 * wing - 2, 13, -4 - 6 * wing);
      c.stroke();
      c.restore();
    });

    const layer = (i: number) => {
      const { depth, from } = art.layers[i];
      c.setTransform(1, 0, 0, 1, Math.round(offset(depth) + from * scale), 0);
      if (shade < 1 || !dark) c.drawImage(sheets[i], 0, 0);
      if (shade > 0 && dark) {
        c.globalAlpha = shade;
        c.drawImage(dark[i], 0, 0);
        c.globalAlpha = 1;
      }
    };
    const trees = (id: string, depth: number, tone: Rgb) => {
      world(depth);
      c.fillStyle = blend(tone, [14, 27, 52], shade);
      cypresses[id].forEach(([x, base, size], i) => {
        c.save();
        c.translate(x, base);
        c.scale(size, size);
        c.rotate(
          Math.sin(now / 1500 + x * 0.013) * 0.035 +
            Math.sin(now / 610 + i) * 0.012,
        );
        c.fill(cypress);
        c.restore();
      });
    };
    layer(0);
    layer(1);
    layer(2);

    world(0.06);
    const sailing = [
      Math.sin(now / 26e3) * 70 - (1 - intro) * 60,
      Math.sin(now / 19e3 + 2) * 48,
    ];
    boats.forEach((boat, i) => {
      c.save();
      c.translate(sailing[i] + boat.x, boat.y + Math.sin(now / 780 + i * 2) * 1.6);
      c.rotate(Math.sin(now / 1050 + i) * 0.055);
      c.translate(-boat.x, -boat.y);
      c.fillStyle = blend([251, 252, 255], [176, 196, 238], shade);
      c.fill(boat.sail);
      c.fillStyle = blend([21, 80, 194], [22, 38, 78], shade);
      c.fill(boat.hull);
      c.restore();
    });
    c.strokeStyle = "hsl(0 0% 100%)";
    c.lineWidth = 2;
    art.glints.forEach(([x, line, length], i) => {
      const wave = 0.5 + 0.5 * Math.sin(now / 900 + i * 1.9);
      const inset = length * 0.28 * (1 - wave);
      c.globalAlpha = mix(0.86, 0.34, shade) * (0.3 + 0.7 * wave);
      c.beginPath();
      c.moveTo(x + inset, line);
      c.lineTo(x + length - inset * 0.4, line);
      c.stroke();
    });
    c.globalAlpha = 1;

    layer(3);
    trees("b1", 0, [33, 99, 215]);
    layer(4);
    trees("b2", 0, [19, 59, 153]);
    layer(5);
    trees("c1", 0, [17, 62, 171]);
    layer(6);
    world(0);
    c.save();
    c.translate(1342, 133);
    c.rotate(Math.sin(now / 330) * 0.34 * clamp(Math.sin(now / 5200) * 3));
    c.fillStyle = "hsl(39.7 100% 73.9%)";
    c.fill(new Path2D("M-2.2 0H2.2L3.5 6.5H-3.5Z"));
    dot(0, 7.6, 1.1);
    c.restore();
    layer(7);
    trees("f1", -0.12, [14, 53, 143]);
    layer(8);
    options.onDisc(discX, y * zoom);
  }

  const scene: Scene = { visible: false, draw };
  const take = () => {
    taken = true;
  };
  const moved = () => settle(scene);
  let grab: { x: number; at: number } | null = null;
  const down = (event: PointerEvent) => {
    take();
    if (event.pointerType !== "mouse") return;
    grab = { x: event.clientX, at: scroller.scrollLeft };
    scroller.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent) => {
    if (grab) scroller.scrollLeft = grab.at - (event.clientX - grab.x);
  };
  const up = () => {
    grab = null;
  };
  scroller.addEventListener("scroll", moved, { passive: true });
  scroller.addEventListener("wheel", take, { passive: true });
  scroller.addEventListener("pointerdown", down);
  scroller.addEventListener("pointermove", drag);
  scroller.addEventListener("pointerup", up);
  scroller.addEventListener("pointercancel", up);
  const observer = new ResizeObserver(() => void resize());
  observer.observe(canvas);

  return {
    scene,
    destroy() {
      turn++;
      observer.disconnect();
      scroller.removeEventListener("scroll", moved);
      scroller.removeEventListener("wheel", take);
      scroller.removeEventListener("pointerdown", down);
      scroller.removeEventListener("pointermove", drag);
      scroller.removeEventListener("pointerup", up);
      scroller.removeEventListener("pointercancel", up);
    },
  };
}
