// Novità (docs/novita.md): confronta la pagina con la cronologia di main.
// È un promemoria per chi unisce una pull request. Segnala e non blocca.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const file = "../artifacts/lamezia-trasparente/src/data/novita.ts";
const source = readFileSync(
  fileURLToPath(new URL(file, import.meta.url)),
  "utf8",
);
const [before, after] = source.split("export const RELEASES");
const refs = (text) =>
  [...text.matchAll(/^ {4}ref: (\d+),$/gm)].map(([, ref]) => Number(ref));
const upcoming = refs(before);
const released = new Set(refs(after));

const base = process.argv[2] ?? "origin/main";
const merged = execFileSync("git", ["log", "--first-parent", "--format=%cs %s", base], {
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024,
})
  .split("\n")
  .flatMap((line) => {
    const merge = line.match(/^(\S+) Merge pull request #(\d+) from (.+)$/);
    if (merge) return [{ on: merge[1], title: merge[3], ref: Number(merge[2]) }];
    const match = line.match(/^(\S+) (.+) \(#(\d+)\)$/);
    return match
      ? [{ on: match[1], title: match[2], ref: Number(match[3]) }]
      : [];
  });

const late = merged.filter(({ ref }) => upcoming.includes(ref));
const latest = after.match(/on: "([^"]+)"/)[1];
const missing = merged.filter(
  ({ on, ref }) =>
    on >= latest && !released.has(ref) && !upcoming.includes(ref),
);

const print = (heading, items) => {
  if (!items.length) return;
  console.log(`\n${heading}`);
  for (const { on, ref, title } of items)
    console.log(`  #${ref} ${on} ${title}`);
};
print("Già unite, ma ancora in arrivo: da spostare in RELEASES", late);
print(`Unite dal ${latest}, senza una riga: sono novità?`, missing);
console.log(`\n${late.length} da spostare, ${missing.length} da valutare.`);
