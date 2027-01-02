import { Router, type IRouter } from "express";
import { createHash } from "node:crypto";
import { pool } from "@workspace/db";
import webpush from "web-push";
import { z } from "zod";

import {
  allowedEndpoint,
  labels,
  topics,
  select,
  type Notice,
  type Preferences,
} from "../lib/pushPolicy";
import { logger } from "../lib/logger";
import {
  updateDevicePreferencesSql,
  upsertDeviceSql,
} from "../lib/devicePushSql";

export const devicePush: IRouter = Router();
const origin = "https://lamezia-trasparente.pages.dev";
const origins = new Set(
  [origin, process.env.PUBLIC_BASE_URL?.replace(/\/$/, "")].filter(Boolean),
);
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
let cached: Notice[] | undefined,
  until = 0;
const snapshot = z
  .array(
    z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      end: z.string().optional(),
      kind: z.enum(["albo", "delibere", "contratti"]),
      title: z.string(),
      url: z.string().regex(/^\/(albo\/albo-\d+-\d+|contratti\/-?\d+)$/),
    }),
  )
  .max(1000);
async function feed() {
  if (cached && until > Date.now()) return cached;
  const response = await fetch(
    "https://lamezia-trasparente.pages.dev/data/aggiornamenti.json",
    { signal: AbortSignal.timeout(15000) },
  );
  if (!response.ok) throw Error("Feed unavailable");
  const rows = snapshot.parse(await response.json());
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" });
  const today = day.format(new Date()),
    start = day.format(Date.now() - 6 * 86400000);
  const entries = new Map<string, Notice>();
  for (const row of rows) {
    if (
      row.date < start ||
      row.date > today ||
      (row.kind !== "contratti" && (!row.end || row.end < today))
    )
      continue;
    const id = row.url.slice(1).replace("/", "-") + "-" + row.date;
    entries.set(id, {
      id,
      title: row.title,
      date: row.date,
      url: row.url,
      tags: labels(
        row.title,
        row.kind === "delibere" ? ["albo", "delibere"] : [row.kind],
      ),
    });
  }
  cached = [...entries.values()].sort((a, b) => b.date.localeCompare(a.date));
  until = Date.now() + 60000;
  return cached;
}
async function keys() {
  const sql =
    'select public_key as "publicKey",private_key as "privateKey" from lumera_private.vapid where singleton';
  let result = await pool.query(sql);
  if (!result.rowCount) {
    const key = webpush.generateVAPIDKeys();
    await pool.query(
      "insert into lumera_private.vapid(singleton,public_key,private_key) values(true,$1,$2) on conflict do nothing",
      [key.publicKey, key.privateKey],
    );
    result = await pool.query(sql);
  }
  return result.rows[0] as { publicKey: string; privateKey: string };
}
const auth = z.string().regex(/^[\w-]{43}$/);
const preferences = z
  .record(z.enum(["now", "daily"]))
  .refine(
    (v) =>
      Object.keys(v).length > 0 &&
      Object.keys(v).every((t) => Object.hasOwn(topics, t)),
  );
const config = z.object({
  token: auth,
  subscription: z.object({
    endpoint: z.string().max(2048).refine(allowedEndpoint),
    keys: z.object({
      auth: z.string().regex(/^[\w-]{22}$/),
      p256dh: z.string().regex(/^[\w-]{87}$/),
    }),
  }),
  prefs: preferences,
});
devicePush.get("/", async (_, res) => {
  try {
    res
      .set("Cache-Control", "no-store")
      .json({ topics, items: await feed(), key: (await keys()).publicKey });
  } catch {
    res.sendStatus(503);
  }
});
devicePush.use((req, res, next) => {
  if (!origins.has(req.headers.origin) || !req.is("application/json")) {
    res.sendStatus(403);
    return;
  }
  next();
});
devicePush.post("/remove", async (req, res) => {
  const token = auth.safeParse(req.body?.token);
  if (!token.success) {
    res.sendStatus(400);
    return;
  }
  await pool.query("delete from lumera_private.devices where owner=$1", [
    digest(token.data),
  ]);
  res.sendStatus(204);
});
devicePush.post("/prefs", async (req, res) => {
  const parsed = z
    .object({ token: auth, prefs: preferences })
    .safeParse(req.body);
  if (!parsed.success) {
    res.sendStatus(400);
    return;
  }
  try {
    const result = await pool.query(updateDevicePreferencesSql, [
      digest(parsed.data.token),
      parsed.data.prefs,
    ]);
    res.sendStatus(result.rowCount ? 204 : 404);
  } catch {
    res.sendStatus(503);
  }
});
devicePush.post("/", async (req, res) => {
  const parsed = config.safeParse(req.body);
  if (!parsed.success) {
    res.sendStatus(400);
    return;
  }
  const { subscription, prefs, token } = parsed.data;
  try {
    const owner = digest(token),
      endpoint = digest(subscription.endpoint);
    const ids = (await feed()).map((x) => x.id);
    await pool.query(upsertDeviceSql, [
      owner,
      endpoint,
      subscription,
      prefs,
      ids,
    ]);
    res.sendStatus(204);
  } catch {
    res.sendStatus(503);
  }
});
type Device = {
  owner: string;
  subscription: webpush.PushSubscription;
  prefs: Preferences;
  seen: string[];
  changed: Date;
};
async function send(d: Device, items: Notice[], daily: boolean) {
  const selected = select(items, d.prefs, d.seen, daily);
  if (!selected.length) return;
  const first = selected[0]!,
    many = selected.length > 1;
  const payload = {
    title: many
      ? selected.length + " aggiornamenti a Lamezia"
      : first.tags.includes("contratti")
        ? "Nuovo contratto pubblico"
        : first.tags.includes("delibere")
          ? "Nuova delibera"
          : "Nuovo atto all’Albo",
    body: many
      ? "Apri il riepilogo dei tuoi interessi."
      : "Apri la scheda su ’a Lumera.",
    url: many ? "/aggiornamenti?seguiti=1" : first.url,
    tag: "lumera-" + first.id,
  };
  try {
    await webpush.sendNotification(d.subscription, JSON.stringify(payload), {
      TTL: 3600,
      timeout: 8000,
      vapidDetails: { subject: origin, ...(await keys()) },
    });
    const known = new Set([...d.seen, ...selected.map((x) => x.id)]);
    await pool.query(
      "update lumera_private.devices set seen=$1 where owner=$2 and changed=$3",
      [
        items.map((x) => x.id).filter((id) => known.has(id)),
        d.owner,
        d.changed,
      ],
    );
  } catch (e) {
    if ([404, 410].includes((e as { statusCode: number }).statusCode))
      await pool.query(
        "delete from lumera_private.devices where owner=$1 and changed=$2",
        [d.owner, d.changed],
      );
    else logger.warn("Web Push delivery deferred");
  }
}
export async function dispatchPush() {
  const client = await pool.connect();
  try {
    if (
      !(await client.query("select pg_try_advisory_lock(28174403) as ok"))
        .rows[0].ok
    )
      return;
    await client.query(
      "delete from lumera_private.devices where changed < now() - interval '365 days'",
    );
    const rows = (
      await client.query<Device>(
        "select owner,subscription,prefs,seen,changed from lumera_private.devices",
      )
    ).rows;
    if (!rows.length) return;
    const items = await feed();
    const hour = Number(
      new Intl.DateTimeFormat("it-IT", {
        timeZone: "Europe/Rome",
        hour: "2-digit",
        hourCycle: "h23",
      }).format(new Date()),
    );
    for (let i = 0; i < rows.length; i += 8)
      await Promise.all(
        rows.slice(i, i + 8).map((d) => send(d, items, hour === 19)),
      );
  } finally {
    try {
      await client.query("select pg_advisory_unlock(28174403)");
    } finally {
      client.release();
    }
  }
}

// A provider accepting the request does not prove display on the device.
devicePush.post("/test", async (req, res) => {
  const token = auth.safeParse(req.body?.token);
  if (!token.success) {
    res.sendStatus(400);
    return;
  }
  try {
    const test = await pool.query<{ subscription: webpush.PushSubscription }>(
      `update lumera_private.devices set tested=now() where owner=$1 and (tested is null or tested<now()-interval '1 minute') returning subscription`,
      [digest(token.data)],
    );
    const device = test.rows[0];
    if (!device) {
      const existing = await pool.query(
        "select 1 from lumera_private.devices where owner=$1",
        [digest(token.data)],
      );
      res.sendStatus(existing.rowCount ? 429 : 404);
      return;
    }
    await webpush.sendNotification(
      device.subscription,
      JSON.stringify({
        title: "’a Lumera",
        body: "Notifica di prova. Tocca per aprire gli aggiornamenti.",
        url: "/aggiornamenti",
        tag: "lumera-test",
      }),
      {
        TTL: 120,
        timeout: 8000,
        vapidDetails: { subject: origin, ...(await keys()) },
      },
    );
    res.sendStatus(202);
  } catch {
    res.sendStatus(502);
  }
});
