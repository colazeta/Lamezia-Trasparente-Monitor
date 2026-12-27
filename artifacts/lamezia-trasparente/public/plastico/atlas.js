const $ = (id) => document.getElementById(id),
  map = $("map"),
  bar = $("bar"),
  tau = Math.PI * 2;
let angle = 0.52,
  el = 0.94,
  zoom = 1,
  mode = 1,
  split = 61,
  W,
  H,
  ctx,
  X,
  Y,
  Z,
  S,
  A,
  B,
  C,
  D,
  objects,
  seed;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function poly(p, c, line = 0) {
  ctx.beginPath();
  for (let [x, y, z = 0] of p)
    ctx.lineTo(X + (x * A - y * B) * S, Y + ((x * B + y * A) * C - z * D) * S);
  ctx.closePath();
  if (line) {
    ctx.strokeStyle = c;
    ctx.lineWidth = line * S;
    ctx.stroke();
  } else {
    ctx.fillStyle = c;
    ctx.fill();
  }
}
function rect(x, y, w, d, c, z = 0) {
  let a = w / 2,
    b = d / 2;
  poly(
    [
      [x - a, y - b, z],
      [x + a, y - b, z],
      [x + a, y + b, z],
      [x - a, y + b, z],
    ],
    c,
  );
}
function ring(x, y, r, c, z = 0, n = 32) {
  poly(
    Array.from({ length: n }, (_, i) => [
      x + Math.cos((i * tau) / n) * r,
      y + Math.sin((i * tau) / n) * r,
      z,
    ]),
    c,
  );
}
function shade(c, k) {
  let v = parseInt(c.slice(1), 16);
  return (
    "rgb(" +
    [16, 8, 0].map((i) => Math.round(((v >> i) & 255) * k)).join(",") +
    ")"
  );
}
function box(x, y, w, d, h, c, z = 0, win = false) {
  let a = (Math.sign(B || 1) * w) / 2,
    b = (Math.sign(A || 1) * d) / 2;
  function face(x, y, u, v, col) {
    function panel(f, g, l, t, color) {
      poly(
        [
          [x + u * f, y + v * f, l],
          [x + u * g, y + v * g, l],
          [x + u * g, y + v * g, t],
          [x + u * f, y + v * f, t],
        ],
        color,
      );
    }
    panel(-1, 1, z, z + h, col);
    if (win && D > 0.1) {
      let n = Math.floor(Math.abs(u + v) / 1.65);
      for (let i = 0; i < n; i++)
        for (let j = 1; j < h - 1.6; j += 3.3) {
          let f = ((i + 0.5) * 2) / n - 1;
          panel(f - 0.39 / n, f + 0.39 / n, j, j + 1.65, "#66707588");
          panel(f - 0.51 / n, f + 0.51 / n, j - 0.19, j, "#fff8ea");
        }
    }
  }
  face(x + a, y, 0, b, shade(c, a > 0 ? 0.76 : 0.91));
  face(x, y + b, a, 0, shade(c, b > 0 ? 0.84 : 0.74));
  rect(x, y, w, d, c, z + h);
}
function add(x, y, fn, offset = 0) {
  objects.push([x * B + y * A + offset, fn]);
}
function shadow(x, y, w, d, h) {
  let a = w / 2,
    b = d / 2,
    u = h * 0.66,
    v = h * 0.38;
  poly(
    [
      [x - a, y - b],
      [x + a, y - b],
      [x + a + u, y - b + v],
      [x + a + u, y + b + v],
      [x - a + u, y + b + v],
      [x - a, y + b],
    ],
    "#35374432",
  );
}
function tree(x, y, t) {
  let h = t ? 5 : 7,
    r = t ? 2.9 : 4.7;
  ring(x + h * 0.54, y + h * 0.32, r * 1.14, "#233c3439");
  add(x, y, () => {
    box(x, y, 0.5, 0.5, h, "#856344");
    let base = t ? "#78a95d" : "#54885c";
    for (let i = 0; i < 17; i++) {
      let f = i * 2.4,
        q = r * Math.sqrt(1 - i / 17) * 0.72;
      let u = X + (x * A - y * B + q * Math.cos(f)) * S,
        v = Y + ((x * B + y * A) * C - h * D + q * Math.sin(f) - i * 0.055) * S;
      ctx.beginPath();
      ctx.arc(
        u,
        v,
        S * r * (0.39 + (Math.sin(i * 42 + x) + 1) * 0.095),
        0,
        tau,
      );
      ctx.fillStyle = shade(base, 0.72 + i * 0.029 + Math.sin(f + 3) * 0.11);
      ctx.fill();
    }
  });
}
async function unpack(url) {
  let response = await fetch(url);
  if (!response.ok) throw Error("download");
  let bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes[0] !== 31) return JSON.parse(new TextDecoder().decode(bytes));
  return new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
  ).json();
}
function footprint(o, h, c) {
  ctx.beginPath();
  for (let ring of [o.p, ...o.holes]) {
    let start = true;
    for (let [x, y] of ring) {
      let a = X + (x * A - y * B) * S,
        b = Y + ((x * B + y * A) * C - h * D) * S;
      if (start) ctx.moveTo(a, b);
      else ctx.lineTo(a, b);
      start = false;
    }
    ctx.closePath();
  }
  ctx.fillStyle = c;
  ctx.fill("evenodd");
}
let tiles;
function relief() {
  S = Math.min(W / 17600, H / 20900) * zoom;
  X = W / 2 - (cx * A - cy * B) * S;
  Y = H * 0.49 - (cx * B + cy * A) * C * S;
  if (!tiles) {
    tiles = [];
    let { z, x, y, step, nodata } = dem;
    for (let j = 1; j < z.length; j++)
      for (let i = 1; i < z[j].length; i++) {
        let h = [z[j - 1][i - 1], z[j - 1][i], z[j][i], z[j][i - 1]];
        if (h.includes(nodata)) continue;
        let a = x + i * step,
          b = y + j * step;
        let p = [
          [a - step, b - step],
          [a, b - step],
          [a, b],
          [a - step, b],
        ].map(([u, v], k) => [u, v, h[k] * 2]);
        let c = shade(
          h[0] < 30
            ? "#eee1bc"
            : h[0] < 180
              ? "#b7cb96"
              : h[0] < 550
                ? "#83aa82"
                : "#708b70",
          Math.max(0.57, Math.min(1.16, 0.93 + (h[2] - h[0]) * 0.009)),
        );
        tiles.push({ p, c, a, b });
      }
  }
  tiles.sort((u, v) => (u.a - v.a) * B + (u.b - v.b) * A);
  for (let t of tiles) {
    poly(t.p, t.c);
    ctx.strokeStyle = t.c;
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }
  poly(model.boundary, "#405f61", 1.2 / S);
  $("north").firstElementChild.style.transform = "rotate(" + angle + "rad)";
  $("scale").style.width = 2000 * S + "px";
  $("scale").textContent = "2 km";
}

function scene(next) {
  ctx = $(next ? "after" : "before").getContext("2d");
  let ratio = Math.min(2, devicePixelRatio);
  if (
    ctx.canvas.width !== Math.floor(W * ratio) ||
    ctx.canvas.height !== Math.floor(H * ratio)
  ) {
    ctx.canvas.width = W * ratio;
    ctx.canvas.height = H * ratio;
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  seed = 12;
  objects = [];
  A = Math.cos(angle);
  B = Math.sin(angle);
  C = Math.sin(el);
  D = Math.cos(el);
  S = Math.min(W / 124, H / 124) * zoom;
  X = W / 2 - (cx * A - cy * B) * S;
  Y = H * 0.49 - (cx * B + cy * A) * C * S;
  ctx.fillStyle = "#efece3";
  ctx.fillRect(0, 0, W, H);
  ctx.lineCap = ctx.lineJoin = "round";
  if (place === 5) {
    relief();
    return;
  }
  let R = (Math.hypot(W, H / C) / S) * 0.54 + 30,
    vis = features.filter(
      (o) =>
        (!o.ms || $("ml").checked) &&
        o.x0 < cx + R &&
        o.x1 > cx - R &&
        o.y0 < cy + R &&
        o.y1 > cy - R,
    );
  let roads = [],
    builds = [],
    labels = [],
    focus = false;
  function path(p, c, w) {
    ctx.beginPath();
    for (let [x, y] of p)
      ctx.lineTo(X + (x * A - y * B) * S, Y + (x * B + y * A) * C * S);
    ctx.strokeStyle = c;
    ctx.lineWidth = Math.max(0.55, w * S);
    ctx.stroke();
  }
  for (let o of vis) {
    let { p, k, id, t, n } = o;
    if (k == "lake") footprint(o, 0, "#9cc8d8");
    if (k === "monument" && S > 0.42) {
      let { x, y } = o;
      add(x, y, () => {
        box(x, y, 2, 2, 1.3, "#ccc0ab");
        box(x, y, 1, 1, 2.4, "#817868", 1.3);
      });
      labels.push([x, y, n || "Memoria"]);
    }
    if (
      $("street").checked &&
      S > 0.35 &&
      ["stop", "bench", "water", "rack", "shelter"].includes(k)
    ) {
      let { x, y } = o;
      add(x, y, () => {
        ring(
          x,
          y,
          Math.max(1.3, 4 / S),
          o.k === "stop" ? "#215591" : "#b7541d",
          1.5,
        );
        if (S > 2) box(x, y, o.k == "bench" ? 2 : 0.6, 0.65, 1, "#fafaf5");
      });
    }
    if (k == "r") {
      roads.push(o);
      continue;
    }
    if (k == "b") {
      builds.push(o);
      continue;
    }
    if (k == "s") {
      footprint(o, 0, "#e7d8bd");
      if (id == 262540462) {
        focus = true;
        ctx.save();
        ctx.clip();
        if (S > 1)
          for (let y = -62; y < 48; y += 2)
            path(
              [
                [-60, y + 40],
                [70, y - 55],
              ],
              "#fff6df77",
              0.13,
            );
        ctx.restore();
      } else if (n) labels.push([o.x, o.y, n]);
    }
    if (k == "g") footprint(o, 0, id == 1324351247 ? "#a7c68c" : "#bed3a5");
    if (k == "w" || k == "l")
      path(p, k == "l" ? "#9b948b" : "#95bccc", k == "l" ? 1.5 : 3);
    if (k == "p") footprint(o, 0, "#d7d4cb");
  }
  if (focus && $("crowns").checked) {
    poly(
      [
        [-39, 12],
        [16, -20],
        [27, 4],
        [-17, 38],
      ],
      "#8fb37a",
    );
    for (let end of [
      [-42, 9],
      [-18, 40],
      [17, -22],
      [27, 4],
      [-15, -21],
      [13, 22],
    ])
      path([[0, 0], end], "#f4e3c9", 3.3);
    ring(0, 0, 8, "#ead6b6");
    ring(0, 0, 7, "#fff2dc");
  }
  for (let o of roads) {
    o.w =
      {
        steps: 1.6,
        footway: 2,
        path: 1.6,
        pedestrian: 4,
        service: 4,
        track: 2.5,
        primary: 10,
        secondary: 9,
        tertiary: 8,
        motorway: 12,
      }[o.t] || 6.5;
    path(o.p, "#faf6eb", o.w + 2.25);
  }
  for (let o of roads) {
    let ped =
      ["steps", "footway", "pedestrian", "path"].includes(o.t) ||
      (o.id == 1324351243 && next);
    path(o.p, ped ? "#ddc9aa" : "#b9b9b5", o.w);
    if (!ped && S > 1.3 && o.w > 5) {
      ctx.setLineDash([2 * S, 3 * S]);
      path(o.p, "#f8f6ec", 0.17);
      ctx.setLineDash([]);
    }
  }
  for (let o of roads)
    if (
      $("street").checked &&
      Object.entries(o.extra).some(
        ([k, v]) =>
          k.startsWith("sidewalk") &&
          ["both", "yes", "left", "right"].includes(v),
      )
    )
      path(o.p, "#8769a3", 1);
  if ($("mob").checked)
    for (let o of vis)
      if (o.k == "bike" || o.k == "proposal") {
        ctx.setLineDash(o.k == "bike" ? [] : [8, 5]);
        path(o.p, o.k == "bike" ? "#00795e" : "#d85116", Math.max(1.8, 3 / S));
        ctx.setLineDash([]);
      }
  for (let o of builds) {
    let { p, x, y, id, t } = o,
      h = o.h
        ? Math.abs(o.h)
        : t == "roof"
          ? 3.8
          : id == 1324351246
            ? 3.5
            : t == "church"
              ? 15
              : 9.6;
    let prediction =
      $("ml").checked && (o.pred || estimates?.heights[o.oid]?.[1]);
    if (prediction) h = prediction;
    else if (o.h <= 0 && !$("vol").checked) h = 0;
    if (S < 0.38 || !h || D < 0.01) {
      footprint(o, 0, o.ms ? "#a1c9d6" : "#c9bfb1");
      continue;
    }
    let roof = t == "roof",
      c = o.ms
        ? "#b8dce6"
        : prediction
          ? "#dcebf0"
          : roof
            ? "#819898"
            : ["#ede2ce", "#f4e8d9", "#f6eedf", "#e8d6c5"][id % 4];
    let u = h * 0.49,
      v = h * 0.32;
    poly(
      p.map(([x, y]) => [x + u, y + v]),
      "#34343427",
    );
    add(
      x,
      y,
      () => {
        let edges = [];
        for (let i = 1; i < p.length; i++) {
          let [a, b] = p[i - 1],
            [x, y] = p[i];
          edges.push([(a + x) * B + (b + y) * A, a, b, x - a, y - b]);
        }
        edges.sort((a, b) => a[0] - b[0]);
        for (let [, x, y, u, v] of edges) {
          let len = Math.hypot(u, v);
          if (!len) continue;
          function wall(l, r, z, q, color) {
            poly(
              [
                [x + l * u, y + l * v, z],
                [x + r * u, y + r * v, z],
                [x + r * u, y + r * v, q],
                [x + l * u, y + l * v, q],
              ],
              color,
            );
          }
          wall(
            0,
            1,
            roof ? h - 0.55 : 0,
            h,
            shade(c, 0.74 + (Math.abs(v * 0.8 - u * 0.6) / len) * 0.19),
          );
          if (roof) {
            box(x, y, 0.34, 0.34, h, "#788684");
            continue;
          }
          if (S > 1.45 && len > 2 && D > 0.24) {
            let count = Math.floor(len / 3.3);
            for (let j = 0; j < count; j++)
              for (let f = 1; f < h - 1.6; f += 3.2) {
                let l = (j + 0.31) / count,
                  r = (j + 0.69) / count;
                wall(l, r, f, f + 1.6, "#626968a3");
                wall(l - 0.16 / len, r + 0.16 / len, f - 0.16, f, "#fff8ea");
              }
          }
        }
        footprint(o, h, c);
        if (S > 0.8) {
          ctx.strokeStyle = "#fffbef";
          ctx.lineWidth = 0.4 * S;
          ctx.stroke();
        }
      },
      0,
    );
  }
  if (S > 0.52)
    for (let o of vis) {
      if (o.k == "t") tree(o.x, o.y, false);
      if (o.k == "f") {
        let { x, y } = o;
        if (o.id !== 9710023012) {
          ring(x, y, 1.7, "#56acbf");
          continue;
        }
        add(x, y, () => {
          for (let j = 0; j < 5; j++) ring(x, y, 4.2, "#aa9680", j * 0.18);
          ring(x, y, 4.2, "#fffae5", 1);
          ring(x, y, 3.55, "#56acbf", 1.01);
          ring(x, y, 2.9, "#94d4d7", 1.02);
          box(x, y, 1.4, 1.4, 3.6, "#fff0cc");
          ring(x, y, 1.8, "#b79571", 3.6);
          ring(x, y, 1.9, "#fff5db", 4);
          ring(x, y, 1.5, "#77c1c6", 4.1);
          box(x, y, 0.5, 0.5, 0.8, "#f8e9c2", 4.2);
        });
      }
    }
  if (focus && S > 0.35) {
    if ($("crowns").checked)
      for (let [x, y] of [
        [-33, 13],
        [-29, 19],
        [-20, 31],
        [-21, 20],
        [-13, 21],
        [-7, 16],
        [1, 15],
        [10, 10],
        [19, 4],
        [15, -4],
        [10, -12],
        [4, -9],
        [-5, -8],
        [-14, -3],
        [-21, 4],
        [-15, 9],
        [-9, 7],
      ])
        tree(x, y, false);
    if (next) {
      for (let p of [
        [
          [10, -35],
          [26, -49],
          [31, -43],
          [15, -29],
        ],
        [
          [34, -33],
          [39, -36],
          [54, -19],
          [47, -14],
        ],
      ]) {
        poly(p, "#f8f2d9");
        ctx.strokeStyle = "#fff9ed";
        ctx.lineWidth = S;
        ctx.stroke();
        poly(p, "#91bd70");
      }
      for (let [x, y] of [
        [15, -34],
        [19, -37.5],
        [23, -41],
        [27, -44],
        [38, -31],
        [42, -26.5],
        [46, -22],
        [50, -17.5],
      ])
        tree(x, y, true);
      for (let [x, y] of [
        [20, -29],
        [25, -33],
        [39, -21],
        [43, -16],
      ])
        add(x, y, () => box(x, y, 3.4, 1, 0.65, "#bf7344"));
    }
  }
  objects.sort((a, b) => a[0] - b[0]).forEach((o) => o[1]());
  if ($("names").checked) {
    let used = [],
      seen = new Set();
    function label(x, y, n, angle = 0, main = false) {
      let a = X + (x * A - y * B) * S,
        b = Y + (x * B + y * A) * C * S;
      if (seen.has(n) || a < 28 || a > W - 28 || b < 48 || b > H - 49) return;
      ctx.font = (main ? "bold 13" : "bold 11") + "px Arial";
      let w = ctx.measureText(n).width / 2;
      if (
        a < w + 3 ||
        a > W - w - 3 ||
        used.some(
          ([i, j, k]) => Math.abs(i - a) < k + w + 12 && Math.abs(j - b) < 31,
        )
      )
        return;
      seen.add(n);
      used.push([a, b, w]);
      ctx.save();
      ctx.translate(a, b);
      ctx.rotate(angle);
      ctx.textAlign = "center";
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "#ffffffed";
      ctx.strokeText(n, 0, 0);
      ctx.fillStyle = main ? "#19374a" : "#505760";
      ctx.fillText(n, 0, 0);
      ctx.restore();
    }
    if (focus) label(-1, -18, "Piazza Mazzini", 0, true);
    for (let [x, y, n] of labels) label(x, y, n, 0, true);
    if (S > 0.5)
      for (let o of roads)
        if (o.n)
          for (let j = 1; j < o.p.length; j++) {
            let [x, y] = o.p[j - 1],
              [a, b] = o.p[j],
              u = a - x,
              v = b - y;
            if (Math.hypot(u, v) * S < 65) continue;
            let ang = Math.atan(((u * B + v * A) * C) / (u * A - v * B));
            if (Math.abs(ang) < 1.17) label((x + a) / 2, (y + b) / 2, o.n, ang);
          }
  }
  $("north").firstElementChild.style.transform = "rotate(" + angle + "rad)";
  let d =
    [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((v) => v * S >= 28) || 1000;
  $("scale").style.width = d * S + "px";
  $("scale").textContent = d + " m";
}
let model,
  dem,
  estimates,
  features = [],
  pan = false,
  cx = 5,
  cy = -5,
  away = false,
  place = 0;
let zones = [
  ["Piazza Mazzini", "Nicastro", 5, -5, 1],
  ["Piazza Rotonda", "Nicastro", 58, 62, 0.83],
  ["Corso Nicotera", "Nicastro", 182, -10, 0.49],
  ["Piazza Fiorentino", "Sambiase", -2866, 752, 0.57],
  ["Stazione Centrale", "Sant’Eufemia", -5195, 5829, 0.39],
  ["Rilievo comunale", "Lamezia Terme", -2100, 4160, 0.006],
  ["Nicastro · bici", "Progetto indicativo", 219, 385, 0.115],
  ["Sambiase · bici", "Progetto indicativo", -2930, 1103, 0.13],
  ["Centrale · bici", "Progetto indicativo", -5427, 6300, 0.12],
];
function stats() {
  let rows =
    place === 5
      ? [
          ["Territorio", "161 km²"],
          ["Passo", "100 m"],
          ["Rilievo", "×2"],
        ]
      : away
        ? [
            ["Raggio", "250 m"],
            ["Sagome OSM", nearby("b")],
            ["Aree verdi", nearby("g")],
          ]
        : [
            ["Piazza", "5.598 m²"],
            ["Parco", "2.536 m²"],
            ["Nuovi alberi", mode === 0 ? "0" : "+8"],
          ];
  document.querySelector(".stats").innerHTML = rows
    .map(([n, v]) => "<div><small>" + n + "</small><b>" + v + "</b></div>")
    .join("");
}
function nearby(k) {
  return new Set(
    features
      .filter(
        (o) =>
          o.k == k &&
          !o.ms &&
          Math.hypot(o.x - zones[place][2], o.y - zones[place][3]) <= 250,
      )
      .map((o) => o.oid),
  ).size;
}
function setPan(v) {
  pan = v;
  $("drag").classList.toggle("active", v);
  $("drag").setAttribute("aria-pressed", v);
  $("guide").hidden = false;
  $("guide").textContent = v
    ? "Trascina per spostarti"
    : "Trascina per ruotare";
}
function go(i) {
  place = i;
  if (i >= 6 && i <= 8) $("mob").checked = true;
  else if (place === 0) $("mob").checked = false;
  let [n, t, x, y, z] = zones[i];
  cx = x;
  cy = y;
  zoom = z;
  el = 0.94;
  angle = i ? 0 : 0.52;
  split = 61;
  mode = 1;
  away = i !== 0;
  document.body.classList.toggle("away", away);
  $("title").textContent = n;
  $("sub").textContent = t + " · Lamezia Terme";
  $("note").textContent = away
    ? "Intorno al punto iniziale"
    : "Scenario illustrativo";
  if (i === 5) {
    zoom = 1;
    el = 1.1;
    $("note").textContent = "Terreno · INGV";
  }
  const cup = zones[i][5];
  $("cup").hidden = !cup;
  $("note").hidden = Boolean(cup);
  if (cup) $("cup").href = "../pnrr/" + cup;
  setPan(away && i !== 5);
  $("places").close();
  update();
  draw();
}
async function init() {
  $("guide").textContent = "Carico il plastico…";
  [model, dem] = await Promise.all([
    unpack("city.json.gz"),
    unpack("terrain.json.gz"),
  ]);
  let routes = await (await fetch("routes.json")).json();
  let raw = model.features.concat(routes);
  features = raw
    .map(([k, oid, p, n, t, h, holes, extra]) => {
      let xs = p.map((a) => a[0]),
        ys = p.map((a) => a[1]),
        x0 = Math.min(...xs),
        x1 = Math.max(...xs),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys);
      return {
        k,
        oid,
        id: Number(oid.slice(1)),
        p,
        n,
        t,
        h,
        holes,
        extra,
        x0,
        x1,
        y0,
        y1,
        x: (x0 + x1) / 2,
        y: (y0 + y1) / 2,
      };
    })
    .sort((a, b) => "sg".indexOf(a.k) - "sg".indexOf(b.k));
  for (let o of features)
    if (o.k == "monument" && o.n)
      zones.push([o.n, "Punto storico · simbolo", o.x, o.y, 0.62]);
  let bs = Array.from(
    new Map(features.filter((o) => o.k == "b").map((o) => [o.oid, o])).values(),
  );
  $("coverage").textContent =
    bs.length.toLocaleString("it") +
    " sagome nella finestra di studio, di cui " +
    bs.filter((o) => o.h).length +
    " con quota o numero di piani. Conteggi per sagoma, non per unità immobiliare. I conteggi locali usano il centro del rettangolo che contiene ogni sagoma.";
  // Local tangent approximation for camera centres only, never for geometry.
  try {
    const frames = await (
      await fetch("../data/atlante-civico.plastico.json")
    ).json();
    for (const { title, cup, bounds } of frames) {
      if (!/^[A-Z0-9]{15}$/.test(cup)) continue;
      const [[s, w], [n, e]] = bounds;
      const east = ((w + e) / 2 - 16.3164471) * 86635;
      const south = (38.973108 - (s + n) / 2) * 111020;
      const span = Math.max(300, (e - w) * 86635, (n - s) * 111020);
      if (!Number.isFinite(span)) continue;
      zones.push([
        title,
        "Zona PNRR · indicativa",
        east + south * 0.0145,
        south - east * 0.0145,
        Math.min(0.4, 112 / span),
        cup,
      ]);
    }
  } catch {
    $("msg").textContent = "Inquadrature PNRR temporaneamente non disponibili.";
  }
  zones.forEach(([n, t], i) => {
    let b = document.createElement("button");
    b.textContent = n;
    let sub = document.createElement("small");
    sub.textContent = t + " ›";
    b.append(sub);
    b.onclick = () => go(i);
    $("list").append(b);
  });
  new ResizeObserver(draw).observe(map);
  const key = location.hash.slice(1);
  let selected = { mazzini: 0, nicastro: 2, sambiase: 3, centrale: 4 }[key];
  let estimatesOn = false;
  if (/^[A-N][0-9]{2}$/.test(key)) {
    const audit = await (await fetch("audit.json")).json();
    const cell = audit.progress.cells[key];
    if (cell) {
      const [x, y, n] = cell;
      selected =
        zones.push(["Cella " + key, "Griglia comunale", x, y, 0.109]) - 1;
      $("home3d").href = "./#" + key;
      estimatesOn = n > 0;
    }
  }
  go(Number.isInteger(selected) ? selected : 5);
  $("ml").onchange = async () => {
    try {
      if ($("ml").checked && !estimates) {
        $("ml").disabled = true;
        $("msg").textContent = "Carico le stime…";
        estimates = await unpack("candidates.json.gz");
        for (let [id, p, pred] of estimates.candidates) {
          const xs = p.map((a) => a[0]),
            ys = p.map((a) => a[1]),
            x0 = Math.min(...xs),
            x1 = Math.max(...xs),
            y0 = Math.min(...ys),
            y1 = Math.max(...ys);
          features.push({
            id,
            p,
            pred,
            k: "b",
            ms: true,
            h: 0,
            holes: [],
            x0,
            x1,
            y0,
            y1,
            x: (x0 + x1) / 2,
            y: (y0 + y1) / 2,
          });
        }
        $("msg").textContent = "";
      }
      draw();
    } catch {
      $("ml").checked = false;
      $("msg").textContent = "Stime non disponibili.";
    } finally {
      $("ml").disabled = false;
    }
  };
  if (estimatesOn) {
    $("ml").checked = true;
    await $("ml").onchange();
  }
}
let frame;
function draw() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    W = map.clientWidth;
    H = map.clientHeight;
    $("key").textContent =
      place === 5
        ? "TINITALY · quote in metri"
        : [
            $("ml").checked ? "Azzurro · stime" : null,
            $("street").checked
              ? "Blu · fermate, arancio · arredi, viola · marciapiedi"
              : null,
            $("mob").checked
              ? "Verde · piste, arancio · progetti indicativi"
              : null,
          ]
            .filter(Boolean)
            .join(" / ");
    scene(false);
    if (!away) scene(true);
    $("tilt").textContent = el > 1.55 ? "3D" : "2D";
  });
}
function update() {
  let p = [100, split, 0][mode];
  map.style.setProperty("--at", p + "%");
  bar.hidden = mode !== 1;
  bar.setAttribute("aria-valuenow", Math.round(p));
  $("l").hidden = p < 27;
  $("r").hidden = p > 70;
  document.querySelectorAll("nav button").forEach((b, i) => {
    b.classList.toggle("on", i === mode);
    b.setAttribute("aria-pressed", i === mode);
    b.onclick = () => {
      mode = i;
      update();
    };
  });
  stats();
}
const clamp = (v, a, b) => Math.max(a, Math.min(v, b)),
  slide = (v) => {
    split = clamp(v, 7, 93);
    update();
  },
  scale = (v) => {
    zoom = clamp(zoom * v, place === 5 ? 0.75 : 0.04, place === 5 ? 6 : 3.8);
    draw();
  };
bar.onkeydown = (e) => {
  if (e.key.startsWith("Arrow")) {
    e.preventDefault();
    slide(split + (["ArrowRight", "ArrowUp"].includes(e.key) ? 5 : -5));
  }
};
map.tabIndex = 0;
map.setAttribute(
  "aria-label",
  "Frecce per spostarti, R per ruotare, più e meno per lo zoom",
);
map.addEventListener("keydown", (e) => {
  if (e.target !== map || !S) return;
  if (e.key === "+" || e.key === "-") {
    scale(e.key === "+" ? 1.2 : 1 / 1.2);
    return;
  }
  if (e.key === "r") {
    angle += Math.PI / 12;
    draw();
    return;
  }
  let direction = {
    ArrowRight: [1, 0],
    ArrowLeft: [-1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }[e.key];
  if (!direction) return;
  e.preventDefault();
  let [u, v] = direction;
  cx = clamp(cx + (40 * (u * A + (v * B) / C)) / S, -8707, 4486);
  cy = clamp(cy + (40 * ((v * A) / C - u * B)) / S, -5506, 13842);
  draw();
});
let pts = new Map(),
  moving = false;
function distance() {
  let [a, b] = pts.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
}
map.onpointerdown = (e) => {
  if (e.target.closest("button")) return;
  moving = bar.contains(e.target);
  pts.set(e.pointerId, e);
  map.setPointerCapture(e.pointerId);
  $("guide").hidden = true;
};
map.onpointermove = (e) => {
  let old = pts.get(e.pointerId);
  if (!old) return;
  let d = pts.size === 2 ? distance() : 0;
  pts.set(e.pointerId, e);
  if (d) return scale(distance() / d);
  if (moving)
    return slide((100 * (e.x - map.getBoundingClientRect().left)) / W);
  if (pan) {
    if (!S) return;
    let u = (e.x - old.x) / S,
      v = (e.y - old.y) / S / C;
    cx = clamp(cx - u * A - v * B, -8707, 4486);
    cy = clamp(cy + u * B - v * A, -5506, 13842);
    draw();
    return;
  }
  angle += (e.x - old.x) * 0.009;
  el = clamp(el + (e.y - old.y) * 0.005, 0.42, Math.PI / 2);
  draw();
};
map.onpointerup = map.onpointercancel = (e) => pts.delete(e.pointerId);
map.onwheel = (e) => {
  e.preventDefault();
  scale(Math.exp(-e.deltaY * 0.001));
};
$("plus").onclick = () => scale(1.2);
$("minus").onclick = () => scale(1 / 1.2);
$("tilt").onclick = () => {
  el = el > 1.55 ? 0.85 : Math.PI / 2;
  draw();
};
$("reset").onclick = () => go(place);
$("full").onclick = () => document.body.classList.toggle("full");
$("north").onclick = () => {
  angle = 0;
  draw();
};
$("drag").onclick = () => setPan(!pan);
for (let id of ["names", "crowns", "vol", "street", "mob"])
  $(id).onchange = draw;
init().catch(() => {
  $("guide").textContent = "Dati non disponibili. Riprova.";
});
