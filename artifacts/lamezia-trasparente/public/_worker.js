const API_PREFIX = "/api/";
const FEED_PREFIX = "/feeds/";
const API_FEED_PREFIX = "/api/feeds/";
const STATIC_CONTRACTS_DATA_PATH =
  "/data/processed/contracts/lamezia-contracts-current.json";
const CONTRACTS_API_PATH = "/api/contracts";
const ANAC_STATUS_API_PATH = "/api/contracts/anac-status";
const PUBLIC_CONTRACTS_API_PATH = "/api/public/v1/contracts";
const CONTRACTS_FEED_PATHS = new Set([
  "/feeds/contratti.xml",
  "/api/feeds/contratti.xml",
]);

let contractsDatasetCache = null;
let civicSnapshotCache = null;

function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
}

async function handleCivicSnapshot(request, env) {
  if (request.method !== "GET" && request.method !== "HEAD") return methodNotAllowed(request);
  try {
    if (!civicSnapshotCache) {
      const asset = new URL(request.url);
      asset.pathname = "/data/public/canonical/civic-snapshot.json";
      asset.search = "";
      const response = await env.ASSETS.fetch(new Request(asset, {method:"GET"}));
      if (!response.ok) throw new Error("Missing canonical public snapshot");
      const snapshot = await response.json();
      if (snapshot.schema_version !== "canonical-civic-public.v1" || snapshot.reconciliation?.status !== "verified" || snapshot.reconciliation.unexplained_differences !== 0 || !Array.isArray(snapshot.albo?.items) || !Array.isArray(snapshot.alboArchive?.items) || !Array.isArray(snapshot.pnrr?.projects)) throw new Error("Invalid canonical public snapshot");
      const body = {albo:snapshot.albo,alboArchive:snapshot.alboArchive,pnrr:snapshot.pnrr};
      const digest = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(canonicalJson(body))))).map(v=>v.toString(16).padStart(2,"0")).join("");
      if (digest !== snapshot.body_hash) throw new Error("Canonical snapshot digest mismatch");
      civicSnapshotCache = snapshot;
    }
    const response = jsonResponse(request,civicSnapshotCache);
    response.headers.set("ETag",`"${civicSnapshotCache.body_hash}"`);
    response.headers.set("X-Civic-Projection-Origin","published-snapshot");
    return response;
  } catch {
    return jsonResponse(request,{status:"canonical-projection-unavailable",scope:"registered_municipal_albo_and_pnrr_snapshots"},503);
  }
}

function unavailableJson(request) {
  const body = JSON.stringify({
    status: "source-unavailable",
    scope: "static-frontend",
    path: new URL(request.url).pathname,
    message:
      "Il servizio dati non è collegato a questa pubblicazione statica. Consulta lo stato delle fonti nel sito.",
  });

  return new Response(request.method === "HEAD" ? null : body, {
    status: 503,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      "Retry-After": "3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function unavailableFeed(request) {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<serviceUnavailable xmlns="https://lamezia-trasparente.pages.dev/ns/status">
  <status>source-unavailable</status>
  <message>Il feed non è collegato a questa pubblicazione statica.</message>
</serviceUnavailable>`;

  return new Response(request.method === "HEAD" ? null : body, {
    status: 503,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/xml; charset=utf-8",
      "Retry-After": "3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function jsonResponse(request, value, status = 200) {
  return new Response(
    request.method === "HEAD" ? null : JSON.stringify(value),
    {
      status,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control":
          status === 200 ? "public, max-age=300, s-maxage=900" : "no-store",
        "Content-Type": "application/json; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}

function methodNotAllowed(request) {
  const response = jsonResponse(
    request,
    {
      status: "method-not-allowed",
      message: "Questa superficie pubblica è disponibile in sola lettura.",
    },
    405,
  );
  response.headers.set("Allow", "GET, HEAD");
  return response;
}

async function loadContractsDataset(request, env) {
  if (contractsDatasetCache) return contractsDatasetCache;
  if (!env?.ASSETS?.fetch) {
    throw new Error("Static asset binding unavailable");
  }

  const assetUrl = new URL(request.url);
  assetUrl.pathname = STATIC_CONTRACTS_DATA_PATH;
  assetUrl.search = "";
  assetUrl.hash = "";
  const response = await env.ASSETS.fetch(
    new Request(assetUrl.toString(), { method: "GET" }),
  );
  if (!response.ok) {
    throw new Error(`Static contracts dataset returned ${response.status}`);
  }

  const dataset = await response.json();
  if (
    dataset?.schemaVersion !== "lamezia-contracts-multisource.v1" ||
    dataset.source?.scope !== "known-public-sources" ||
    !Array.isArray(dataset.contracts) ||
    !Array.isArray(dataset.procurementEvents) ||
    !Array.isArray(dataset.contractEntities) ||
    !dataset.reconciliation ||
    dataset.authorityDiscovery?.schemaVersion !==
      "anac-authority-discovery.v1" ||
    !dataset.feedStatus ||
    dataset.anacConnection?.schemaVersion !== "anac-bdncp-connection.v1" ||
    !dataset.storylines ||
    typeof dataset.storylines !== "object"
  ) {
    throw new Error("Static contracts dataset has an invalid schema");
  }
  contractsDatasetCache = dataset;
  return dataset;
}

function filterContracts(contracts, url) {
  const query = url.searchParams;
  const search = normalized(query.get("search"));
  const supplier = normalized(query.get("supplier"));
  const procedureType = normalized(query.get("procedureType"));
  const acquisitionTool = normalized(query.get("acquisitionTool"));
  const minAmount = finiteQueryNumber(query.get("minAmount"));
  const maxAmount = finiteQueryNumber(query.get("maxAmount"));
  const themeId = finiteQueryNumber(query.get("themeId"));
  const quartiere = normalized(query.get("quartiere"));
  const from = dateQuery(query.get("from"));
  const to = dateQuery(query.get("to"));
  const hasLocation = query.get("hasLocation");

  return contracts
    .filter((contract) => {
      const searchable = normalized(
        [
          contract.title,
          contract.description,
          contract.supplier,
          contract.cig,
          contract.cup,
        ].join(" "),
      );
      if (search && !searchable.includes(search)) return false;
      if (supplier && normalized(contract.supplier) !== supplier) return false;
      if (
        procedureType &&
        normalized(contract.procedureType) !== procedureType
      ) {
        return false;
      }
      if (
        acquisitionTool &&
        normalized(contract.acquisitionTool) !== acquisitionTool
      ) {
        return false;
      }

      const hasAmount = Number(contract.amount) > 0;
      if (minAmount !== null && (!hasAmount || contract.amount < minAmount)) {
        return false;
      }
      if (maxAmount !== null && (!hasAmount || contract.amount > maxAmount)) {
        return false;
      }
      if (themeId !== null && Number(contract.themeId) !== themeId) {
        return false;
      }
      if (quartiere && normalized(contract.geoQuartiere) !== quartiere) {
        return false;
      }
      if (
        hasLocation === "true" &&
        !(
          typeof contract.latitude === "number" &&
          typeof contract.longitude === "number"
        )
      ) {
        return false;
      }

      const referenceDate = String(contract.awardDate ?? "").slice(0, 10);
      if (from && referenceDate < from) return false;
      if (to && referenceDate > to) return false;
      return true;
    })
    .sort(
      (a, b) =>
        Date.parse(b.awardDate) - Date.parse(a.awardDate) || b.id - a.id,
    );
}

function buildAnalytics(contracts) {
  const totalCount = contracts.length;
  const totalAmount = contracts.reduce(
    (sum, contract) =>
      sum + (Number(contract.amount) > 0 ? Number(contract.amount) : 0),
    0,
  );
  const withoutTenderCount = contracts.filter(
    (contract) => contract.withoutTender === true,
  ).length;
  const withoutMepaCount = contracts.filter(
    (contract) => contract.withoutMepa === true,
  ).length;
  const supplierCounts = countBy(
    contracts.filter((contract) => !isUnknownSupplier(contract.supplier)),
    (contract) => contract.supplier,
  );
  const mostRecurrentBeneficiary =
    Array.from(supplierCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .filter((entry) => entry.count > 1)
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))[0] ??
    null;
  const beneficiaryAmounts = new Map();

  for (const contract of contracts) {
    if (isUnknownSupplier(contract.supplier) || Number(contract.amount) <= 0) {
      continue;
    }
    beneficiaryAmounts.set(
      contract.supplier,
      (beneficiaryAmounts.get(contract.supplier) ?? 0) +
        Number(contract.amount),
    );
  }

  const monthly = new Map();
  for (const contract of contracts) {
    if (Number(contract.amount) <= 0) continue;
    const period = String(contract.awardDate ?? "").slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(period)) continue;
    const current = monthly.get(period) ?? { amount: 0, count: 0 };
    current.amount += Number(contract.amount);
    current.count += 1;
    monthly.set(period, current);
  }

  return {
    totalCount,
    totalAmount,
    withoutTenderCount,
    withoutTenderPct:
      totalCount > 0 ? (withoutTenderCount / totalCount) * 100 : 0,
    withoutMepaCount,
    withoutMepaPct: totalCount > 0 ? (withoutMepaCount / totalCount) * 100 : 0,
    topBeneficiaries: Array.from(beneficiaryAmounts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
      .slice(0, 10),
    mostRecurrentBeneficiary,
    byProcedure: countEntries(contracts, (contract) => contract.procedureType),
    byAcquisitionTool: countEntries(
      contracts.filter((contract) => Boolean(contract.acquisitionTool)),
      (contract) => contract.acquisitionTool,
    ),
    amountOverTime: Array.from(monthly.entries())
      .map(([period, values]) => ({ period, ...values }))
      .sort((a, b) => a.period.localeCompare(b.period)),
  };
}

function countEntries(items, keyOf) {
  return Array.from(countBy(items, keyOf).entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function countBy(items, keyOf) {
  const counts = new Map();
  for (const item of items) {
    const key = String(keyOf(item) ?? "").trim();
    if (!key) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function buildContractsFeed(request, contracts, feedStatus) {
  const origin = new URL(request.url).origin;
  const items = contracts.slice(0, 50).map((contract) => {
    const link = `${origin}/contratti/${contract.id}`;
    const date = new Date(contract.awardDate);
    const pubDate = Number.isNaN(date.getTime())
      ? ""
      : `<pubDate>${escapeXml(date.toUTCString())}</pubDate>`;
    return `<item>
      <title>${escapeXml(contract.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      ${pubDate}
      <description>${escapeXml(
        `CIG ${contract.cig ?? "non disponibile"} · ${contract.status}`,
      )}</description>
    </item>`;
  });
  const updated = feedStatus?.lastUpdatedAt
    ? new Date(feedStatus.lastUpdatedAt)
    : null;
  const lastBuildDate =
    updated && !Number.isNaN(updated.getTime())
      ? `<lastBuildDate>${escapeXml(updated.toUTCString())}</lastBuildDate>`
      : "";
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Contratti pubblici sotto osservazione — Lamezia Terme</title>
    <link>${escapeXml(`${origin}/contratti`)}</link>
    <description>Contratti individuati dalle fonti pubbliche integrate per Lamezia Terme. Copertura parziale, senza garanzia di completezza storica.</description>
    <language>it</language>
    ${lastBuildDate}
    ${items.join("\n    ")}
  </channel>
</rss>`;

  return new Response(request.method === "HEAD" ? null : body, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300, s-maxage=900",
      "Content-Type": "application/xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function handleContractsRequest(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return methodNotAllowed(request);
  }

  let dataset;
  try {
    dataset = await loadContractsDataset(request, env);
  } catch {
    return unavailableJson(request);
  }

  const pathname = url.pathname;
  if (pathname === ANAC_STATUS_API_PATH) {
    return jsonResponse(
      request,
      withRuntimeAnacFreshness(dataset.anacConnection),
    );
  }
  if (pathname === `${CONTRACTS_API_PATH}/feed-status`) {
    return jsonResponse(request, dataset.feedStatus);
  }
  if (pathname === `${CONTRACTS_API_PATH}/analytics`) {
    return jsonResponse(
      request,
      buildAnalytics(filterContracts(dataset.contracts, url)),
    );
  }
  if (
    pathname === CONTRACTS_API_PATH ||
    pathname === PUBLIC_CONTRACTS_API_PATH
  ) {
    return jsonResponse(request, filterContracts(dataset.contracts, url));
  }

  const storylineMatch = pathname.match(/^\/api\/contracts\/(\d+)\/storyline$/);
  if (storylineMatch) {
    const storyline = dataset.storylines[storylineMatch[1]];
    return storyline
      ? jsonResponse(request, storyline)
      : jsonResponse(
          request,
          { status: "not-found", message: "Fascicolo non trovato." },
          404,
        );
  }

  const detailMatch = pathname.match(
    /^\/api\/(?:contracts|public\/v1\/contracts)\/(\d+)$/,
  );
  if (detailMatch) {
    const id = Number(detailMatch[1]);
    const contract = dataset.contracts.find((entry) => entry.id === id);
    return contract
      ? jsonResponse(request, contract)
      : jsonResponse(
          request,
          { status: "not-found", message: "Fascicolo non trovato." },
          404,
        );
  }

  return jsonResponse(
    request,
    { status: "not-found", message: "Endpoint contratti non trovato." },
    404,
  );
}

function withRuntimeAnacFreshness(connection) {
  if (connection?.status !== "current" || !connection.lastSuccessAt) {
    return connection;
  }
  const lastSuccess = Date.parse(connection.lastSuccessAt);
  const staleAfterMilliseconds = 72 * 60 * 60 * 1000;
  if (
    Number.isNaN(lastSuccess) ||
    Date.now() - lastSuccess <= staleAfterMilliseconds
  ) {
    return connection;
  }
  return { ...connection, status: "stale" };
}

function normalized(value) {
  return String(value ?? "")
    .trim()
    .toLocaleLowerCase("it");
}

function finiteQueryNumber(value) {
  if (value === null || String(value).trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function dateQuery(value) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

function isUnknownSupplier(value) {
  return normalized(value).startsWith("non disponibile");
}

function escapeXml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

// One replaceable, signed edition. No originals, historical versions or query logs.
const archiveHeaders = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};

function exactFields(value, fields) {
  return value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).sort().join(" ") === fields;
}

function safeEdition(body) {
  if (!exactFields(body, "expires items mode version") || body.version !== 1 ||
      body.mode !== "production" || !Array.isArray(body.items) ||
      typeof body.expires !== "string" ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+00:00$/.test(body.expires)) return false;
  const remaining = Date.parse(body.expires) - Date.now();
  if (!(remaining > 0 && remaining <= 86400000)) return false;
  const ids = new Set(body.items.map(i => i.id));
  const kinds = new Set(["notice","agenda","minutes","transcript","audio","video",
    "speech","present","absent","vote","motion","question","interpellation",
    "resolution","attachment","pledge"]);
  const string = (s, max) => typeof s === "string" && s.trim() && s.length <= max &&
    !/[<>@\u0000-\u0008\u000b-\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e]|https?:\/\//i.test(s);
  return ids.size === body.items.length && body.items.every(i =>
    exactFields(i, "context date end id kind organ origin page person related session source start text topic") &&
    typeof i.id === "string" && /^[a-f0-9]{32}$/.test(i.id) &&
    typeof i.session === "string" && /^albo-[a-z0-9-]{1,135}$/.test(i.session) &&
    typeof i.date === "string" && /^\d{4}-\d\d-\d\d$/.test(i.date) &&
    new Date(i.date).toISOString().slice(0,10) === i.date && Date.parse(i.date) <= Date.now() &&
    ["council","commission"].includes(i.organ) && kinds.has(i.kind) &&
    ["official","technical","automatic","editorial"].includes(i.origin) &&
    (!["present","absent","vote","minutes"].includes(i.kind) || i.origin === "official") &&
    (i.person === null ? !["present","absent"].includes(i.kind) :
      ["speech","present","absent","pledge","motion","question","interpellation"].includes(i.kind) &&
      string(i.person,80)) &&
    string(i.source,140) && string(i.context,500) && string(i.topic,120) && string(i.text,32000) &&
    (i.page === null || (Number.isSafeInteger(i.page) && i.page > 0)) &&
    ((i.start === null && i.end === null && !["audio","video"].includes(i.kind)) ||
     (Number.isInteger(i.start) && Number.isInteger(i.end) && i.start >= 0 && i.end > i.start && i.end <= 86400)) &&
    Array.isArray(i.related) && i.related.length <= 50 && new Set(i.related).size === i.related.length &&
    i.related.every(id => ids.has(id) && id !== i.id)
  );
}

// One signed text per sitting, replaced or withdrawn on its own. It lasts for
// years: no-store keeps a withdrawal effective at the next visit.
const sessionPath = /^\/api\/archivio-sedute\/((?:albo|editorial)-[a-z0-9-]{1,135})$/;

function safeSessionText(body, session) {
  if (!exactFields(body, "days format maker people session until updated") ||
      body.format !== "lt-seduta-1" || body.session !== session) return false;
  const string = (s, max) => typeof s === "string" && s.trim() && s.length <= max &&
    !/[<>@\u0000-\u0008\u000b-\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e]|https?:\/\//i.test(s);
  const list = (a, min, max, ok) => Array.isArray(a) && a.length >= min && a.length <= max && a.every(ok);
  const day = d => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d && Date.parse(d) <= Date.now();
  if (typeof body.until !== "string" || !/^\d{4}-\d\d-\d\dT00:00:00\+00:00$/.test(body.until)) return false;
  const remaining = Date.parse(body.until) - Date.now();
  if (!(remaining > 0 && remaining <= 3660 * 86400000)) return false;
  if (!day(body.updated) || !string(body.maker, 140)) return false;
  if (!list(body.people, 0, 200, p => list(p, 2, 2, v => string(v, 80)) && /^[a-z]+(?:-[a-z]+)+$/.test(p[0]))) return false;
  const voices = new Set(["presidenza", ...body.people.map(p => p[0])]);
  if (voices.size !== body.people.length + 1 ||
      new Set((body.days ?? []).map?.(d => d?.day)).size !== body.days?.length) return false;
  return list(body.days, 1, 10, d => {
    let last = 0;
    const keys = new Set();
    return exactFields(d, "chapters day video") && day(d.day) &&
      (d.video === null || (typeof d.video === "string" && /^[\w-]{11}$/.test(d.video))) &&
      list(d.chapters, 1, 200, c =>
        exactFields(c, "act key title turns") && string(c.title, 300) &&
        typeof c.key === "string" && /^[a-z0-9-]{1,40}$/.test(c.key) && !keys.has(c.key) && keys.add(c.key) &&
        (c.act === null || (Number.isSafeInteger(c.act) && c.act > 0)) &&
        list(c.turns, 1, 5000, t => {
          if (!exactFields(t, "by ms read text who") || !Number.isInteger(t.ms) ||
              t.ms < last || t.ms > 86400000 || typeof t.read !== "boolean") return false;
          last = t.ms;
          if (t.text === null) return t.who === null && t.by === null && !t.read;
          return string(t.text, 4000) && (t.who === null ? t.by === null :
            voices.has(t.who) && ["presidenza","rilettura"].includes(t.by));
        }));
  });
}

async function archiveResponse(request, env, session = null) {
  const headers = { ...archiveHeaders, "Content-Type": "application/json; charset=utf-8" };
  const closed = () => new Response(null, {status:503, headers});
  if (!["GET","HEAD"].includes(request.method)) {
    return new Response(null, {status:405, headers:{...headers, Allow:"GET, HEAD"}});
  }
  try {
    if (!env.SEDUTE_VERIFY_KEY || !env.SEDUTE || new URL(request.url).search) return closed();
    const raw = await env.SEDUTE.get(session ? "seduta:" + session : "current");
    // No text for this sitting is an ordinary answer, not a failure.
    if (session && !raw) return new Response(null, {status:204, headers});
    if (!raw || raw.length > 4194304) return closed();
    const envelope = JSON.parse(raw);
    if (!exactFields(envelope, "payload signature") || typeof envelope.payload !== "string") return closed();
    const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const key = await crypto.subtle.importKey("raw", bytes(env.SEDUTE_VERIFY_KEY), "Ed25519", false, ["verify"]);
    const signed = new TextEncoder().encode((session ? "LT-seduta-v1\x00" : "LT-edition-v1\x00") + envelope.payload);
    if (!await crypto.subtle.verify("Ed25519", key, bytes(envelope.signature), signed)) return closed();
    const edition = JSON.parse(envelope.payload);
    if (session) {
      if (!safeSessionText(edition, session)) return closed();
      return new Response(request.method === "HEAD" ? null : JSON.stringify(edition), {headers});
    }
    if (!safeEdition(edition)) return closed();
    const {version, expires, items} = edition;
    return new Response(request.method === "HEAD" ? null : JSON.stringify({version, expires, items}), {headers});
  } catch {
    return closed();
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname === "/api/archivio-sedute") return archiveResponse(request, env);
    const sitting = sessionPath.exec(pathname);
    if (sitting) return archiveResponse(request, env, sitting[1]);
    if (pathname === "/archivio-sedute" || pathname === "/archivio-sedute/") {
      const index = new URL("/", url);
      const shell = await env.ASSETS.fetch(new Request(index, {method: "GET"}));
      const response = new Response(request.method === "HEAD" ? null : shell.body, shell);
      for (const [name,value] of Object.entries(archiveHeaders)) response.headers.set(name, value);
      return response;
    }

    if (pathname === "/api/public/v1/civic-snapshot") {
      return handleCivicSnapshot(request, env);
    }

    if (CONTRACTS_FEED_PATHS.has(pathname)) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return methodNotAllowed(request);
      }
      try {
        const dataset = await loadContractsDataset(request, env);
        return buildContractsFeed(
          request,
          filterContracts(dataset.contracts, url),
          dataset.feedStatus,
        );
      } catch {
        return unavailableFeed(request);
      }
    }

    if (
      pathname === CONTRACTS_API_PATH ||
      pathname.startsWith(`${CONTRACTS_API_PATH}/`) ||
      pathname === PUBLIC_CONTRACTS_API_PATH ||
      pathname.startsWith(`${PUBLIC_CONTRACTS_API_PATH}/`)
    ) {
      return handleContractsRequest(request, env, url);
    }

    if (
      (pathname.startsWith(FEED_PREFIX) ||
        pathname.startsWith(API_FEED_PREFIX)) &&
      pathname.endsWith(".xml")
    ) {
      return unavailableFeed(request);
    }

    if (pathname === "/api" || pathname.startsWith(API_PREFIX)) {
      return unavailableJson(request);
    }

    return env.ASSETS.fetch(request);
  },
};
