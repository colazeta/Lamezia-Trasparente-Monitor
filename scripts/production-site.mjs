import { readFileSync } from "node:fs";

const config = readFileSync(new URL("../wrangler.toml", import.meta.url), "utf8");
export const project = config.match(/^name\s*=\s*"([a-z0-9-]+)"\s*$/m)?.[1];
if (project !== "lamezia-trasparente") throw new Error("Unexpected production project");
export const { origin } = JSON.parse(readFileSync(new URL("../artifacts/lamezia-trasparente/src/config/production.json", import.meta.url), "utf8"));
if (origin !== "https://" + project + ".pages.dev") throw new Error("Production origin differs from Wrangler");

// Check each redirect before following it, including intermediate hops.
export async function fetchSite(url, options, request = fetch) {
  let target = new URL(url);
  const expected = target.origin;
  for (let hop = 0; hop <= 10; hop++) {
    if (target.origin !== expected || target.username || target.password) {
      throw new Error("Cross-origin or credentialed redirect blocked");
    }
    const response = await request(target, { ...options, redirect: "manual" });
    if (![301, 302, 303, 307, 308].includes(response.status)) return response;
    const location = response.headers.get("location");
    await response.body?.cancel();
    if (!location) throw new Error("Redirect without Location");
    target = new URL(location, target);
  }
  throw new Error("Too many redirects");
}
