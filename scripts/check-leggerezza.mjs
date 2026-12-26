// Regola di leggerezza (docs/leggerezza.md): elenca le didascalie pesanti e le frasi fatte.
// È un aiuto alla revisione. Non decide se una cautela si può togliere.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { trovaCliche } from "./cliche.mjs";

const LIMITE = 20;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "artifacts/lamezia-trasparente/src");
const args = process.argv.slice(2);
const severo = args.includes("--severo");
const filtro = args.includes("--file") ? args[args.indexOf("--file") + 1] : "";

// Aree riservate, metadati delle rotte e testi che non sono pagine pubbliche.
const FUORI = /(^|\/)(test|admin|redazione)\/|Admin|Redazione|ClerkApp|^App\.tsx|^Router\.tsx|\.test\.tsx?$/;
// Pagine di lettura e avvisi di servizio: il limite di parole non vale.
const LETTURA =
  /(Metodologia|NoteLegali|ChiSiamo|Manuale|Sviluppatori|Contatti|AccessoCivico|Roadmap|CivicServiceNotices|MobilityTravelInformation|TemporaryRoadNotices)\.tsx$/;
// Qui il lessico tecnico è il contenuto.
const TECNICHE = /(Sviluppatori|DatabaseArchitecture)\.tsx$/;
const CUCINA =
  /\b(payload|endpoint|pipeline|json canonico|batch|locator|corpus|snippet|renderer|cache|fallback|default-deny|null|record|materializzat\p{L}*|versionat\p{L}*|servibil\p{L}*)(?!\p{L})/iu;
const TITOLI = /^(h[1-6]|li|blockquote|CardTitle|DialogTitle)$/;
const TESTI = /^(p|small|figcaption|CardDescription|DialogDescription|dd)$/;
const CHIUSI = /^(details|DialogContent|AccordionContent|TooltipContent|PopoverContent)$/;

function* sorgenti(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* sorgenti(path);
    else if (/\.tsx?$/.test(entry.name)) yield path;
  }
}

// I valori calcolati contano come una parola. Di un'alternativa conta la più lunga.
function testo(node) {
  let out = "";
  ts.forEachChild(node, function visita(child) {
    if (ts.isJsxText(child)) out += child.text;
    else if (ts.isJsxExpression(child)) out += valore(child.expression);
    else if (ts.isJsxElement(child) || ts.isJsxFragment(child))
      out += ` ${testo(child)} `;
  });
  return out.replace(/\s+/g, " ").trim();
}
function valore(node) {
  if (!node) return "";
  if (ts.isParenthesizedExpression(node)) return valore(node.expression);
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isJsxElement(node) || ts.isJsxFragment(node)) return testo(node);
  if (ts.isConditionalExpression(node)) {
    const rami = [valore(node.whenTrue), valore(node.whenFalse)];
    return rami.sort((a, b) => b.length - a.length)[0];
  }
  return "…";
}
const parole = (value) => value.match(/[\p{L}\p{N}…]+(?:[’'][\p{L}]+)?/gu) ?? [];

// Le frasi fatte si cercano ovunque ci sia prosa: titoli, elenchi, testi nei file di dati.
// Un elemento si legge intero, così una frase spezzata da un grassetto si trova lo stesso.
function cliche(source) {
  const viste = [];
  const aggiungi = (node, value) => {
    if (!/\p{L}\s+\p{L}/u.test(value)) return;
    // Il testo JSX comincia dagli a capo: la riga giusta è quella della prima parola.
    const vuoto = ts.isJsxText(node) ? node.text.search(/\S/) : 0;
    const [start, end] = [node.getStart(source) + vuoto, node.getEnd()];
    for (const { nome, frase } of trovaCliche(value)) {
      const doppia = viste.some(
        (v) => v.nome === nome && v.start >= start && v.end <= end,
      );
      if (!doppia) viste.push({ nome, frase, value, start, end });
    }
  };
  (function visita(node) {
    ts.forEachChild(node, visita);
    if (ts.isJsxText(node) || ts.isStringLiteralLike(node)) aggiungi(node, node.text);
    else if (ts.isTemplateExpression(node))
      aggiungi(node, node.head.text + node.templateSpans.map((s) => `…${s.literal.text}`).join(""));
    else if (ts.isJsxElement(node)) {
      const tag = node.openingElement.tagName.getText(source);
      if (TESTI.test(tag) || TITOLI.test(tag)) aggiungi(node, testo(node));
    }
  })(source);
  return viste;
}

const trovati = [];
for (const path of sorgenti(src)) {
  const file = relative(src, path).replaceAll("\\", "/");
  if (FUORI.test(file) || (filtro && !file.includes(filtro))) continue;
  const source = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    path.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  for (const { frase, value, start } of cliche(source)) {
    const { line } = source.getLineAndCharacterOfPosition(start);
    trovati.push({ file, line: line + 1, frase, value: value.replace(/\s+/g, " ").trim() });
  }
  (function visita(node, chiuso) {
    let dentro = chiuso;
    if (ts.isJsxElement(node)) {
      const tag = node.openingElement.tagName.getText(source);
      dentro ||= CHIUSI.test(tag);
      if (TESTI.test(tag)) {
        const value = testo(node);
        const lungo = !dentro && !LETTURA.test(file) && parole(value).length > LIMITE;
        const cucina = TECNICHE.test(file) ? undefined : value.match(CUCINA)?.[0];
        if (lungo || cucina) {
          const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
          trovati.push({ file, line: line + 1, n: parole(value).length, lungo, cucina, value });
        }
        return;
      }
    }
    ts.forEachChild(node, (child) => visita(child, dentro));
  })(source, false);
}

let ultimo = "";
for (const { file, line, n, lungo, cucina, frase, value } of trovati) {
  if (file !== ultimo) console.log(`\n${(ultimo = file)}`);
  const motivo = [
    lungo && `${n} parole`,
    cucina && `«${cucina}»`,
    frase && `frase fatta «${frase}»`,
  ]
    .filter(Boolean)
    .join(", ");
  console.log(`  ${line}  ${motivo}  ${value.slice(0, 90)}${value.length > 90 ? "…" : ""}`);
}
console.log(
  `\n${trovati.filter((t) => t.lungo).length} testi oltre ${LIMITE} parole, ` +
    `${trovati.filter((t) => t.cucina).length} con parole di cucina, ` +
    `${trovati.filter((t) => t.frase).length} con frasi fatte.`,
);
if (severo && trovati.length) process.exitCode = 1;
