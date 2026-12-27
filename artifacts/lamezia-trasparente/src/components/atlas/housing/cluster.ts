// Agglomerative Ward clustering. No random initialisation, no preassigned labels.
export type Curve = { id: string; values: number[] };
export function partition(curves: Curve[], k: number) {
  const pool = curves.map((c) => ({ ids: [c.id], center: c.values }));
  if (pool.length < k + 1 || !curves[0]?.values.length) return [];
  while (pool.length > k) {
    let cost = Infinity,
      a = 0,
      b = 1;
    for (let i = 0; i < pool.length; i++)
      for (let j = i + 1; j < pool.length; j++) {
        const u = pool[i],
          v = pool[j],
          m = u.ids.length,
          n = v.ids.length;
        const d =
          ((m * n) / (m + n)) *
          u.center.reduce((s, x, t) => s + (x - v.center[t]) ** 2, 0);
        if (d < cost) {
          a = i;
          b = j;
          cost = d;
        }
      }
    const u = pool[a],
      v = pool[b],
      m = u.ids.length,
      n = v.ids.length;
    pool[a] = {
      ids: [...u.ids, ...v.ids],
      center: u.center.map((x, t) => (x * m + v.center[t] * n) / (m + n)),
    };
    pool.splice(b, 1);
  }
  return pool.sort((a, b) => a.center.at(-1)! - b.center.at(-1)!);
}
export function cluster(lines: Curve[], k: number) {
  const index = (y: number[]) => y.map((v) => (100 * v) / y[0]);
  const valid = lines.filter(
    (x) =>
      x.values.length >= 5 &&
      x.values.every((v) => Number.isFinite(v) && v > 0),
  );
  const ward = (skip: number) =>
    partition(
      valid.map((x) => ({ id: x.id, values: index(x.values.slice(skip)) })),
      k,
    );
  const base = ward(0),
    shifted = ward(1);
  const id = (p: typeof base, z: string) =>
    p.findIndex((x) => x.ids.includes(z));
  const together = (p: typeof base, a: string, b: string) =>
    id(p, a) === id(p, b);
  let total = 0,
    both = 0,
    left = 0,
    right = 0;
  for (let i = 0; i < valid.length; i++)
    for (let j = i + 1; j < valid.length; j++) {
      const a = valid[i].id,
        b = valid[j].id,
        x = together(base, a, b),
        y = together(shifted, a, b);
      total++;
      if (x) left++;
      if (y) right++;
      if (x && y) both++;
    }
  const expected = (left * right) / total;
  const ari =
    base.length && total && 0.5 * (left + right) > expected
      ? (both - expected) / (0.5 * (left + right) - expected)
      : null;
  return { base, ari };
}
