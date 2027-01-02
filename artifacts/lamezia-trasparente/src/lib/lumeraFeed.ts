import { z } from "zod";

// Keep this public policy aligned with api-server/src/lib/pushPolicy.ts. The
// static feed is generated from the same approved titles used by the API.
export const lumeraTopics: Record<string, string> = {
  albo: "Albo pretorio",
  delibere: "Delibere",
  contratti: "Contratti",
  sambiase: "Sambiase",
  nicastro: "Nicastro",
  eufemia: "Sant’Eufemia",
  caronte: "Terme di Caronte",
  scuole: "Scuole",
  strade: "Viabilità",
  ambiente: "Ambiente",
  pnrr: "PNRR",
};

const keywords: Record<string, RegExp> = {
  sambiase: /\bsambiase\b/i,
  nicastro: /\bnicastro\b/i,
  eufemia: /\bsant.?.?eufemia\b/i,
  caronte: /\bcaronte\b/i,
  scuole: /\b(scuol[ae]|scolastic\w*)\b/i,
  strade: /\b(circolazione|viabilit[aà]?|stradal\w*|traffico)\b/i,
  ambiente: /\b(ambient\w*|rifiuti|bonifica)\b/i,
  pnrr: /\bpnrr\b/i,
};

export function lumeraLabels(title: string, base: string[]) {
  return base.concat(
    Object.keys(keywords).filter((key) => keywords[key]!.test(title)),
  );
}

const feedRow = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end: z.string().optional(),
  kind: z.enum(["albo", "delibere", "contratti"]),
  title: z.string(),
  url: z
    .string()
    .regex(/^\/(albo\/albo-\d+-\d+|contratti\/-?\d+)$/),
});

export type LumeraFeedEntry = {
  id: string;
  title: string;
  tags: string[];
  date: string;
  url: string;
};

export function lumeraNoticeId(url: string, date: string) {
  return `${url.slice(1).replace("/", "-")}-${date}`;
}

/** Apply the API's freshness, expiry and lexical-filter rules to the static feed. */
export function parseLumeraFeed(value: unknown, now = new Date()) {
  const rows = z.array(feedRow).max(1000).parse(value);
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" });
  const today = day.format(now);
  const start = day.format(now.getTime() - 6 * 86400000);
  const entries = new Map<string, LumeraFeedEntry>();

  for (const row of rows) {
    if (
      row.date < start ||
      row.date > today ||
      (row.kind !== "contratti" && (!row.end || row.end < today))
    )
      continue;
    const id = lumeraNoticeId(row.url, row.date);
    entries.set(id, {
      id,
      title: row.title,
      date: row.date,
      url: row.url,
      tags: lumeraLabels(
        row.title,
        row.kind === "delibere" ? ["albo", "delibere"] : [row.kind],
      ),
    });
  }
  return [...entries.values()].sort((a, b) => b.date.localeCompare(a.date));
}
