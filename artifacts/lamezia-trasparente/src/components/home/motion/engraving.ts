import {
  clamp,
  mix,
  settle,
  time,
  wake,
  type Scene,
} from "./clock";
import { height, isMoon, type Sky } from "./sky";

// The plate has the sun, the clouds and the swallows removed. In the mask, red
// is where the wind moves the leaves and green is the sky above the hills.
const PLATE = { width: 1961, height: 802, sunX: 1008, sunY: 133 };

const VERTEX = `#version 300 es
out vec2 q;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  q = vec2(p.x, 1. - p.y);
  gl_Position = vec4(p * 2. - 1., 0, 1);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 q;
out vec4 colour;
uniform sampler2D plate, mask;
uniform vec4 crop;
uniform float t, sun, night;
void main() {
  vec2 size = vec2(1961., 802.), p = crop.xy + q * crop.zw, u = p / size;
  vec4 m = texture(mask, u);
  float gust = .55 + .45 * sin(t * .31 + u.x * 3.);
  vec2 wind = m.r * gust * vec2(
    sin(t * 1.15 + u.x * 11. + u.y * 7.) * 2.6 + sin(t * 2.7 + u.x * 47. + u.y * 31.) * 1.1,
    cos(t * 1.6 + u.x * 29.) * 1.5);
  vec3 ink = min(texture(plate, (p + wind) / size).rgb / vec3(.984, .976, .96), 1.);
  float r = distance(p, vec2(1008., sun)), disc = (1. - smoothstep(83.2, 84.8, r)) * m.g;
  float grain = fract(sin(dot(floor(p * .9), vec2(12.99, 78.23))) * 43758.5);
  vec3 day = mix(vec3(.982, .978, .957) * ink, vec3(.992, .318, .043) * (.975 + .05 * grain), disc);
  float line = clamp(1. - dot(ink, vec3(.4, .4, .2)), 0., 1.);
  vec3 dark = vec3(.061, .123, .219) + vec3(.62, .76, 1.) * line * 1.05;
  dark += vec3(.55, .62, .8) * exp(-max(r - 84., 0.) / 70.) * .32 * m.g;
  float seas = smoothstep(26., 20., distance(p, vec2(985., sun - 20.)))
    + smoothstep(32., 25., distance(p, vec2(1030., sun + 22.)))
    + smoothstep(14., 9., distance(p, vec2(1026., sun - 40.)));
  dark = mix(dark, vec3(.965, .937, .85) * (1. - .09 * seas), disc);
  colour = vec4(mix(day, dark, night), 1.);
}`;

type Options = {
  canvas: HTMLCanvasElement;
  /** Holds clouds and swallows, in the coordinates of the plate. */
  sprites: HTMLElement;
  plateUrl: string;
  maskUrl: string;
  sky: Sky;
  onDisc: (x: number, y: number) => void;
  onRisen: () => void;
  onReady: () => void;
  onFail: () => void;
};

export function createEngraving(options: Options) {
  const { canvas, sprites, sky } = options;
  let gl: WebGL2RenderingContext | null = null;
  let where: Record<string, WebGLUniformLocation | null> = {};
  let place = { scale: 1, x: 0, y: 0 };
  let shade = sky.night ? 1 : 0;
  let started = -1;
  let previous = -1e9;
  let asked = false;
  let gone = false;

  const shown = () => canvas.offsetParent !== null;

  function resize() {
    if (!shown()) return;
    const box = canvas.getBoundingClientRect();
    const scale = Math.max(box.width / PLATE.width, box.height / PLATE.height);
    // The same crop as the static picture: object-position 70% 45%.
    const x = (box.width - PLATE.width * scale) * 0.7;
    const y = (box.height - PLATE.height * scale) * 0.45;
    place = { scale, x, y };
    sprites.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    if (!gl) return void load();
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform4f(
      where.crop,
      -x / scale,
      -y / scale,
      box.width / scale,
      box.height / scale,
    );
    previous = -1e9;
    settle(scene);
    wake();
  }

  async function load() {
    if (asked) return;
    asked = true;
    const context = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!context) return options.onFail();
    const program = context.createProgram();
    for (const [kind, source] of [
      [context.VERTEX_SHADER, VERTEX],
      [context.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = context.createShader(kind);
      if (!shader || !program) return options.onFail();
      context.shaderSource(shader, source);
      context.compileShader(shader);
      context.attachShader(program, shader);
    }
    if (!program) return options.onFail();
    context.linkProgram(program);
    if (!context.getProgramParameter(program, context.LINK_STATUS))
      return options.onFail();
    context.useProgram(program);
    try {
      const images = await Promise.all(
        [options.plateUrl, options.maskUrl].map(async (url) => {
          const image = new Image();
          image.src = url;
          await image.decode();
          return image;
        }),
      );
      if (gone) return;
      images.forEach((image, unit) => {
        context.activeTexture(context.TEXTURE0 + unit);
        context.bindTexture(context.TEXTURE_2D, context.createTexture());
        context.texImage2D(
          context.TEXTURE_2D,
          0,
          context.RGBA,
          context.RGBA,
          context.UNSIGNED_BYTE,
          image,
        );
        context.generateMipmap(context.TEXTURE_2D);
        context.texParameteri(
          context.TEXTURE_2D,
          context.TEXTURE_MIN_FILTER,
          context.LINEAR_MIPMAP_LINEAR,
        );
        for (const side of [context.TEXTURE_WRAP_S, context.TEXTURE_WRAP_T])
          context.texParameteri(
            context.TEXTURE_2D,
            side,
            context.CLAMP_TO_EDGE,
          );
      });
    } catch {
      return options.onFail();
    }
    where = Object.fromEntries(
      ["plate", "mask", "crop", "t", "sun", "night"].map((name) => [
        name,
        context.getUniformLocation(program, name),
      ]),
    );
    context.uniform1i(where.plate, 0);
    context.uniform1i(where.mask, 1);
    gl = context;
    started = time();
    resize();
    options.onReady();
  }

  function draw(now: number, _elapsed: number, still: boolean) {
    // Thirty frames a second are enough for leaves.
    if (!gl || !shown() || (!still && now - previous < 30)) return;
    previous = now;
    // The colours change with those of the page, once the disc has set.
    const goal = isMoon(sky) ? 1 : 0;
    shade = still ? goal : mix(shade, goal, 0.3);
    const up = still ? 1 : height(sky, now, (now - started - 300) / 2600);
    if (!sky.dotSent && (still || now - started > 2700)) {
      sky.dotSent = true;
      options.onRisen();
    }
    const y =
      PLATE.sunY + mix(265, 0, up) + clamp(window.scrollY / 600) * 120;
    gl.uniform1f(where.t, still ? 0 : now / 1000);
    gl.uniform1f(where.sun, y);
    gl.uniform1f(where.night, shade);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    options.onDisc(
      place.x + PLATE.sunX * place.scale,
      place.y + y * place.scale,
    );
  }

  const scene: Scene = { visible: false, draw };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  return {
    scene,
    destroy() {
      gone = true;
      observer.disconnect();
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      gl = null;
    },
  };
}
