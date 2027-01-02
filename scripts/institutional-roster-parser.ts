export type RemoteOfficial = {
  name: string;
  roleTitle: string;
  profileUrl: string;
};

export type RemoteOrganoMember = {
  name: string;
  profileUrl: string;
};

const CARD_TITLE_TAGS = "p|h3|h4";

export function decodeHtml(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number(code)),
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    )
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'");
}

export function normalizeText(value: string): string {
  return decodeHtml(value).replace(/\s+/g, " ").trim();
}

export function normalizeUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

function cardTitlePattern(): string {
  return `[\\s\\S]*?<(?:${CARD_TITLE_TAGS}) class="card-title[^"]*"[^>]*>\\s*([^<]+?)\\s*</(?:${CARD_TITLE_TAGS})>`;
}

export function parsePolitici(html: string): RemoteOfficial[] {
  const cardPattern = new RegExp(
    [
      '<a\\s+href="([^"]+)"[^>]*class="[^"]*custom-link-reference[^"]*"',
      cardTitlePattern(),
      "\\s*</a>[\\s\\S]*?<div class=\"card-text[^\"]*\"[^>]*>",
      "\\s*<p>([^<]+)</p>",
    ].join(""),
    "gi",
  );
  return Array.from(html.matchAll(cardPattern), (match) => ({
    profileUrl: normalizeUrl(decodeHtml(match[1] ?? "")),
    name: normalizeText(match[2] ?? ""),
    roleTitle: normalizeText(match[3] ?? ""),
  }));
}

export function parseOrganoMembers(html: string): RemoteOrganoMember[] {
  const heading = /<h2[^>]*>\s*Persone che compongono la struttura\s*<\/h2>/i;
  const headingMatch = heading.exec(html);
  if (!headingMatch) {
    throw new Error("Missing 'Persone che compongono la struttura' section");
  }

  const sectionStart = headingMatch.index + headingMatch[0].length;
  const rest = html.slice(sectionStart);
  const nextHeading = rest.search(/<h2[^>]*>/i);
  const section = nextHeading >= 0 ? rest.slice(0, nextHeading) : rest;
  const cardPattern = new RegExp(
    [
      '<a\\s+href="([^"]+)"[^>]*class="[^"]*custom-link-reference[^"]*"',
      cardTitlePattern(),
    ].join(""),
    "gi",
  );

  return Array.from(section.matchAll(cardPattern), (match) => ({
    profileUrl: normalizeUrl(decodeHtml(match[1] ?? "")),
    name: normalizeText(match[2] ?? ""),
  }));
}
