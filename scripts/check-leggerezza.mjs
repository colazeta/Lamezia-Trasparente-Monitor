// Regola di leggerezza (docs/leggerezza.md): elenca le didascalie pesanti.
// È un aiuto alla revisione. Non decide se una cautela si può togliere.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const LIMITE = 20;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "artifacts/lamezia-trasparente/src");
const args = process.argv.slice(2);
const severo = args.includes("--severo");
const filtro = args.includes("--file") ? args[args.indexOf("--file") + 1] : "";

// Aree riservate, metadati delle rotte e testi che non sono pagine pubbliche.
const FUORI = /(^|\/)(test|admin|redazione)\/|Admin|Redazione|ClerkApp|^App\.tsx|^Router\.tsx|\.test\.tsx$/;
// Pagine di lettura e avvisi di servizio: il limite di parole non vale.
const LETTURA =
  /(Metodologia|NoteLegali|ChiSiamo|Manuale|Sviluppatori|Contatti|AccessoCivico|Roadmap|CivicServiceNotices|MobilityTravelInformation|TemporaryRoadNotices)\.tsx$/;
// Qui il lessico tecnico è il contenuto.
const TECNICHE = /(Sviluppatori|DatabaseArchitecture)\.tsx$/;
const CUCINA =
  /\b(payload|endpoint|pipeline|json canonico|batch|locator|corpus|snippet|renderer|cache|fallback|default-deny|null|record|materializzat\p{L}*|versionat\p{L}*|servibil\p{L}*)(?!\p{L})/iu;
const TESTI = /^(p|small|figcaption|CardDescription|DialogDescription|dd)$/;
const CHIUSI = /^(details|DialogContent|AccordionContent|TooltipContent|PopoverContent)$/;

function* tsx(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* tsx(path);
    else if (entry.name.endsWith(".tsx")) yield path;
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

const trovati = [];
for (const path of tsx(src)) {
  const file = relative(src, path).replaceAll("\\", "/");
  if (FUORI.test(file) || (filtro && !file.includes(filtro))) continue;
  const source = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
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
for (const { file, line, n, lungo, cucina, value } of trovati) {
  if (file !== ultimo) console.log(`\n${(ultimo = file)}`);
  const motivo = [lungo && `${n} parole`, cucina && `«${cucina}»`].filter(Boolean).join(", ");
  console.log(`  ${line}  ${motivo}  ${value.slice(0, 90)}${value.length > 90 ? "…" : ""}`);
}
console.log(
  `\n${trovati.filter((t) => t.lungo).length} testi oltre ${LIMITE} parole, ` +
    `${trovati.filter((t) => t.cucina).length} con parole di cucina.`,
);
if (severo && trovati.length) process.exitCode = 1;
