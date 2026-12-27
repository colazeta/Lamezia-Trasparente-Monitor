/** Browser smoke test on the CI runner's preinstalled Chrome/ChromeDriver. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";

const app = "http://127.0.0.1:4175";
const driver = "http://127.0.0.1:9517";
async function request(path, method = "GET", data = undefined) {
  const res = await fetch(driver + path, {
    method,
    headers: data === undefined ? undefined : { "Content-Type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(20_000),
  });
  const { value } = await res.json();
  if (!res.ok) throw new Error(`ChromeDriver ${method} ${path.split("/").at(-1)}: ${value?.error ?? res.status}`);
  return value;
}

async function until(label, check) {
  let last;
  for (let i = 0; i < 100; i++) {
    try {
      if (await check()) return;
    } catch (error) {
      last = error;
    }
    await sleep(100);
  }
  throw new Error(`${label}: not reached`, { cause: last });
}

const service = spawn("chromedriver", ["--port=9517", "--allowed-ips=127.0.0.1"], { stdio: "inherit" });
let launchError;
service.on("error", (error) => { launchError = error; });
let session;
try {
  await until("Static app", async () => (await fetch(app, { signal: AbortSignal.timeout(1000) })).ok);
  await until("ChromeDriver", async () => {
    if (launchError) throw launchError;
    return (await request("/status")).ready;
  });
  const started = await request("/session", "POST", { capabilities: { alwaysMatch: {
    browserName: "chrome",
    "goog:loggingPrefs": { browser: "ALL" },
    "goog:chromeOptions": {
      args: ["--headless=new", "--disable-background-networking"],
    },
  } } });
  assert.ok(started.sessionId, "Requires a live Chrome session");
  session = `/session/${started.sessionId}`;

  const run = (script, args = []) => request(`${session}/execute/sync`, "POST", { script, args });
  const cdp = (cmd, params) =>
    request(`${session}/goog/cdp/execute`, "POST", { cmd, params });
  // Lab diagnostics only. Never send browser telemetry or visit external tiles.
  await cdp("Network.enable", {});
  await cdp("Network.setBlockedURLs", { urls: ["https://*"] });
  const source = await readFile("artifacts/lamezia-trasparente/src/Router.tsx", "utf8");
  const routes = [...new Set([...source.matchAll(/\bpath="(\/[^"]*)"/g)]
    .map(m => m[1]).filter(p => !/^\/(admin|redazione)(\/|$)/.test(p)))];
  const pages = routes.filter(p => !p.includes(":"));
  const details = routes.filter(p => p.includes(":"));
  assert(pages.includes("/") && pages.includes("/esplora") && pages.length >= 69);
  const targets = new Map([
    ["/bandi", "/contratti"], ["/bandi/archivio", "/contratti"],
    ["/archivio-proposte", "/proposte-civiche"], ["/legalita/timeline", "/legalita"],
    ["/performance/confronta", "/performance"], ["/roadmap", "/novita"],
  ]);
  const links = new Set(), rows = [], failures = [];
  const sizes = [[1366,768],[1280,720],[1536,864],[1920,1080],[2560,1440],[3840,2160],[390,844],[768,1024],[1024,768]];
  await mkdir("layout-report", { recursive: true });
  async function visit(path) {
    await request(session + "/url", "POST", { url: app + path });
    // A branch strip may already contain text while the route chunk loads.
    // Empty record states can legitimately have no h1.
    await until(path, () => run(`
      const main = document.querySelector('main');
      return !!main && !main.querySelector('.loading-page') && !!main.innerText.trim();
    `));
    for (let i=0; i<20; i++) {
      if (await run("return !!document.querySelector('main h1, main article, main [role=heading]')")) break;
      await sleep(75);
    }
    await request(session + "/execute/async", "POST", {
      script: "const done=arguments[0];document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))", args: []
    });
    for (const href of await run("return Array.from(document.querySelectorAll('main a[href]')).filter(a=>a.origin===location.origin).map(a=>a.pathname)")) links.add(href);
  }
  async function measure(path, [width,height]) {
    await cdp("Emulation.setDeviceMetricsOverride", { width,height,deviceScaleFactor:1,mobile:width<600 });
    await sleep(90);
    const metrics = await run(`
      const main=document.querySelector('main');
      const heading=main?.querySelector('h1');
      return {
        loading:!!main?.querySelector('.loading-page'),
        width:innerWidth, overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
        desktop:!!main && !!getComputedStyle(main).getPropertyValue('--desktop-heading'),
        title:heading?.innerText.slice(0,90) || null,
        newsTitle:heading?.closest(".cr-edizione") ? getComputedStyle(heading).color : null,
        font:heading ? parseFloat(getComputedStyle(heading).fontSize) : null,
        home:!!main?.querySelector('#home-title'),
        content:main?.innerText.trim().length || 0
      };
    `);
    const errors = [];
    if (metrics.loading) errors.push("route still loading");
    if (/Questa sezione non è disponibile al momento/i.test(metrics.title ?? "")) errors.push("error boundary");
    if (targets.has(path) && await run("return location.pathname") !== targets.get(path)) errors.push("wrong destination");
    if (metrics.width !== width || metrics.desktop !== (width>1024)) errors.push("breakpoint");
    if (metrics.overflow > 2) errors.push("horizontal overflow");
    if (path === "/" && !metrics.home) errors.push("home unavailable");
    if (width>1024 && metrics.font>52.1) errors.push("oversized title");
    if (width>1024 && metrics.newsTitle && metrics.newsTitle !== "rgb(255, 255, 255)") errors.push("news title on dark cover");
    if (!metrics.content) errors.push("empty main");
    rows.push({ path, height, ...metrics, errors });
    if (errors.length) failures.push({path,width,errors});
    if (errors.length || (["/","/esplora","/contratti","/cronaca","/vocabolario"].includes(path) && [1366,390,768,1024,1920].includes(width))) {
      const shot = await request(session + "/screenshot");
      await writeFile("layout-report/" + rows.length + "-" + width + ".png", Buffer.from(shot,"base64"));
    }
  }
  async function audit(path) {
    try {
      await cdp("Emulation.setDeviceMetricsOverride", { width:1366,height:768,deviceScaleFactor:1,mobile:false });
      await visit(path);
      for (const size of sizes) await measure(path,size);
    } catch (error) {
      failures.push({path,error:String(error)});
    }
  }
  for (const path of pages) await audit(path);
  const missing = [], probes = [];
  for (const pattern of details) {
    const prefix = pattern.split(":")[0];
    const sample = pattern === "/bandi/:slug" ? "/bandi/archivio" : [...links].find(p => p.startsWith(prefix) && !pages.includes(p) &&
      /^[^/]+$/.test(p.slice(prefix.length)) && !p.includes(":"));
    if (sample) await audit(sample);
    else {
      missing.push(pattern);
      // Exercise empty states separately. Never count them as real records.
      const probe = prefix + "1";
      if (!pages.includes(probe)) {
        probes.push(probe);
        await audit(probe);
      }
    }
  }
  await writeFile("layout-report/results.json",JSON.stringify({rows,missing,probes,failures},null,2));
  console.log(rows.length,"measurements",failures);
  if (missing.length) console.warn("::warning::No sample links for " + missing.join(", "));
  assert.equal(failures.length,0,"See layout-report/results.json");
} finally {
  if (session) await request(session, "DELETE").catch(() => {});
  service.kill();
}
