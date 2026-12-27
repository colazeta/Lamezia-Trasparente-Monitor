// From scripts/: node --import tsx contracts/verifyBuyerActs.ts
// Read-only drift check for the published pages. It never writes raw HTML
// or bidder details. Dates and scope inside signed attachments need manual review.
import { pathToFileURL } from "node:url";
import { buyerPages } from "../../artifacts/lamezia-trasparente/src/lib/contractBuyerActs";

type Page = (typeof buyerPages)[number];

function field(html: string, label: string) {
  // Read only literal values of named fields. The first BDNCP link can refer
  // to a different lot, and questions can quote unrelated contract numbers.
  const values = [
    ...html.matchAll(
      /<strong class="value-label">\s*([^<]+?)\s*<\/strong>\s*<span class="value-container[^"]*">\s*([^<]+?)\s*<\/span>/gi,
    ),
  ].filter((match) => match[1] === label);
  return values.length === 1 ? values[0][2] : null;
}

function italian(date: string) {
  return date.split("-").reverse().join("/");
}

export function verifyBuyerPage(page: Page, html: string) {
  const clean = html.replace(
    /<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi,
    "",
  );
  if (field(clean, "Pubblicazione") !== italian(page.published))
    throw new Error("Pubblicazione diversa o assente");
  const cards = clean
    .split(/<div class="card card-body">/i)
    .slice(1)
    .filter((card) => field(card, "CIG") !== null);
  if (cards.length !== page.lots.length)
    throw new Error("Numero di lotti diverso");
  for (const [index, lot] of page.lots.entries()) {
    const card = cards[index];
    if (
      field(card, "CIG") !== lot.cig ||
      field(card, "Numero") !== String(index + 1)
    )
      throw new Error("Lotto o CIG diverso per " + lot.cig);
    if (
      lot.status &&
      card.match(/<h3\b[^>]*>\s*([^<]+?)\s*<\/h3>/i)?.[1] !== lot.status
    )
      throw new Error("Stato diverso per " + lot.cig);
    if (lot.award) {
      const [reference, date] = lot.award;
      const act = field(card, "Estremi atto")?.match(
        /([\w.]+)\s+del\s+(\d{2}\/\d{2}\/\d{4})$/i,
      );
      if (act?.[1] !== reference || act[2] !== italian(date))
        throw new Error("Estremi di aggiudicazione diversi per " + lot.cig);
    }
    if (lot.notice) {
      const notices = [
        ...clean.matchAll(
          /<span class="badge badge-danger">([^<]+)<\/span>\s*<br>\s*<a\b[^>]*href="\/avvisi\/dettaglio[^"]*"[^>]*>([^<]+)<\/a>/gi,
        ),
      ];
      const match = notices.some(([, date, title]) => {
        if (date !== italian(lot.notice![0])) return false;
        if (lot.status === "Deserto")
          return (
            title.includes(lot.cig) && /mancata aggiudicazione/i.test(title)
          );
        if (!/verbal/i.test(title)) return false;
        if (cards.length === 1) return true;
        const number = title.match(
          /lotto\s*(?:n(?:°|&deg;|&#176;))?\s*(\d+)/i,
        )?.[1];
        return number === String(index + 1);
      });
      if (!match) throw new Error("Avviso diverso per " + lot.cig);
    }
  }
}

async function main() {
  let checked = 0;
  for (const page of buyerPages) {
    try {
      const response = await fetch(page.url, {
        redirect: "error",
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      verifyBuyerPage(page, await response.text());
      checked += page.lots.length;
    } catch (error) {
      process.exitCode = 1;
      console.error(
        page.url,
        error instanceof Error ? error.message : "Verifica fallita",
      );
    }
  }
  console.log("CIG verificati sulle schede di gara", checked);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  void main();
