import { BRANCHES } from "@/components/layout/branches";

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

const plain = (text: string) =>
  text.normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

/**
 * La sezione che somiglia di più a un indirizzo sbagliato: `/contrati` porta a
 * Contratti. Oltre un errore ogni quattro lettere non propone nulla.
 */
export function nearestPage(path: string) {
  const wrong = plain(decodeSafely(path).split("/").filter(Boolean)[0] ?? "");
  if (wrong.length < 3) return null;
  let best: { href: string; label: string; score: number } | null = null;
  for (const { href, label } of BRANCHES.flatMap(({ items }) => items)) {
    for (const name of [plain(href.split(/[?#]/)[0].split("/")[1] ?? ""), plain(label)]) {
      const score = distance(wrong, name) / Math.max(wrong.length, name.length);
      if (score <= 0.25 && (!best || score < best.score)) best = { href, label, score };
    }
  }
  return best && { href: best.href, label: best.label };
}

function decodeSafely(path: string) {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}
