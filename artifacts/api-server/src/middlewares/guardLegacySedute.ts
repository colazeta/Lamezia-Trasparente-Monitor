import type { RequestHandler } from "express";

export function legacySedutePath(path: string) {
  return /^\/api\/(?:convocazioni|sedute|organi|officials|delibere\/[^/]+\/votes)(?:\/|$)/i.test(
    path,
  );
}

/** No online intake. Never forward a report body to auth, logging or parsing. */
export const guardLegacySedute: RequestHandler = (req, res, next) => {
  if (/^\/api\/convocazioni\/[^/]+\/report\/?$/i.test(req.path)) {
    res
      .set({
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
      })
      .status(410)
      .json({ error: "Acquisizione dei resoconti online disattivata" });
    return;
  }
  if (legacySedutePath(req.path)) {
    res.set("Cache-Control", "private, no-store");
  }
  next();
};
