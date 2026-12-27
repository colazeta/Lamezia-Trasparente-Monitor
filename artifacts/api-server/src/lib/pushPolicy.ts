export const topics: Record<string, string> = {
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
export function labels(title: string, base: string[]) {
  return base.concat(
    Object.keys(keywords).filter((k) => keywords[k]!.test(title)),
  );
}
export type Notice = {
  id: string;
  title: string;
  date: string;
  tags: string[];
  url: string;
};
export type Preferences = Record<string, "now" | "daily">;
export function select(
  items: Notice[],
  prefs: Preferences,
  seen: string[],
  daily: boolean,
) {
  const known = new Set(seen);
  return items.filter(
    (e) =>
      !known.has(e.id) &&
      e.tags.some((t) => prefs[t] === "now" || (daily && prefs[t] === "daily")),
  );
}
export function allowedEndpoint(value: string) {
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      !u.port &&
      !u.username &&
      !u.password &&
      !u.hash &&
      u.pathname.length > 6 &&
      ((u.hostname === "fcm.googleapis.com" &&
        /^\/(fcm\/send|wp)\//.test(u.pathname)) ||
        u.hostname === "web.push.apple.com" ||
        u.hostname === "updates.push.services.mozilla.com" ||
        u.hostname.endsWith(".notify.windows.com"))
    );
  } catch {
    return false;
  }
}
