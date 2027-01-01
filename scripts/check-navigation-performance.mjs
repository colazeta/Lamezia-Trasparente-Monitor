/** Browser smoke test on the CI runner's preinstalled Chrome/ChromeDriver. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { appendFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";

const app = "http://127.0.0.1:4174";
const driver = "http://127.0.0.1:9516";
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

const service = spawn("chromedriver", ["--port=9516", "--allowed-ips=127.0.0.1"], { stdio: "inherit" });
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
      mobileEmulation: { deviceMetrics: { width: 390, height: 844, pixelRatio: 2, mobile: true, touch: true } },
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
  await cdp("Page.addScriptToEvaluateOnNewDocument", { source: `
    window.lab = { lcp: 0, shiftSum: 0, longestTask: 0, maxEvent: 0, interactions: 0 };
    for (const type of ["largest-contentful-paint", "layout-shift", "longtask", "event"]) {
      if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
      new PerformanceObserver(list => {
        for (const e of list.getEntries()) {
          if (type === "largest-contentful-paint") lab.lcp = Math.round(e.startTime);
          if (type === "layout-shift" && !e.hadRecentInput) lab.shiftSum += e.value;
          if (type === "longtask") lab.longestTask = Math.max(lab.longestTask, e.duration);
          if (type === "event" && e.interactionId) {
            lab.interactions++;
            lab.maxEvent = Math.max(lab.maxEvent, e.duration);
          }
        }
      }).observe({ type, buffered: true, durationThreshold: 16 });
    }
  ` });
  const report = async (label, values) => {
    const line = label + " " + JSON.stringify(values);
    console.log(line);
    if (process.env.GITHUB_STEP_SUMMARY)
      await appendFile(process.env.GITHUB_STEP_SUMMARY, "- " + line + "\n");
  };
  const visible = selector => run(`
    return [...document.querySelectorAll(arguments[0])].some(el => el.getClientRects().length);
  `, [selector]);
  const wait = selector => until(selector, () => visible(selector));
  const touch = async (x, y, endX = x, endY = y) => {
    const send = (type, touchPoints) => cdp("Input.dispatchTouchEvent", { type, touchPoints });
    await send("touchStart", [{ x, y }]);
    if (endX !== x || endY !== y) {
      for (let i = 1; i <= 8; i++) {
        await send("touchMove", [{ x: x + (endX - x) * i / 8, y: y + (endY - y) * i / 8 }]);
        await sleep(20);
      }
    }
    await send("touchEnd", []);
  };
  const point = async selector => {
    await wait(selector);
    return run(`
      const el = [...document.querySelectorAll(arguments[0])].find(el => el.getClientRects().length);
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    `, [selector]);
  };
  const tap = async selector => touch(...await point(selector));
  const sample = async (label, action) => {
    await run(`
      window.framesLab = { last: performance.now(), gaps: [], active: true };
      const sample = framesLab;
      requestAnimationFrame(function tick(t) {
        if (!sample.active) return;
        if (sample.gaps.length < 900) sample.gaps.push(t - sample.last);
        sample.last = t;
        requestAnimationFrame(tick);
      });
    `);
    await action();
    await sleep(400);
    const metrics = await run(`
      framesLab.active = false;
      const gaps = framesLab.gaps;
      return { frames: gaps.length, over33ms: gaps.filter(n => n > 33.4).length,
        maxGapMs: Math.round(Math.max(0, ...gaps)), scrollY, ...lab };
    `);
    await report(label, metrics);
    assert.ok(metrics.frames > 0 && metrics.maxGapMs < 3000, label + ": stalled rendering");
    assert.ok(metrics.longestTask < 3000, label + ": main thread blocked for 3s");
  };
  const go = path => request(session + "/url", "POST", { url: app + path });
  const bar = 'nav[aria-label="Navigazione principale"]';
  const explore = bar + ' a[href="/esplora"]';
  const decisions = 'main a[href="/esplora/decisioni"]';
  const albo = 'main a[href="/albo/"], main a[href="/albo"]';
  const rows = 'main a[href^="/albo/albo-"]';
  await go("/");
  await wait(bar + ' a[href="/"]');
  await wait("main h1");
  await sleep(500);
  await report("Oggi", await run("return { ...lab, scripts: performance.getEntriesByType('resource').filter(e => e.initiatorType === 'script').length }"));
  const heaps = [];
  for (let pass = 1; pass <= 2; pass++) {
    await sample("Oggi → Esplora " + pass, async () => {
      if (await visible(explore)) await tap(explore);
      else {
        await tap(bar + " .civic-explore-trigger");
        await wait('.civic-explore a[href="/esplora"]');
        await sleep(350);
        await tap('.civic-explore a[href="/esplora"]');
      }
      await until("Esplora", async () => await run('return location.pathname.startsWith("/esplora")') &&
        (await visible(decisions) || await visible(albo)));
    });
    if (!await visible(albo)) await tap(decisions);
    await wait(albo);
    const before = await run("return location.pathname");
    await sample("Albo " + pass, async () => {
      await tap(albo);
      await wait(rows);
    });
    await sample("Scorrimento Albo " + pass, async () => {
      const start = await run("return scrollY");
      await touch(180, 600, 180, 220);
      await until("Archive scroll", () => run("return scrollY > arguments[0]", [start]));
    });
    await request(session + "/back", "POST", {});
    await wait(albo);
    assert.equal(await run("return location.pathname"), before);
    // After history restoration a tap during momentum scrolling can just stop the scroll.
    const today = bar + ' a[href="/"]';
    let previous;
    let stable = 0;
    await until("Oggi tappable after back", async () => {
      const position = await run(`
        const a = [...document.querySelectorAll(arguments[0])].find(el => el.getClientRects().length);
        if (!a) return null;
        const r = a.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        return a.contains(document.elementFromPoint(x, y)) ? [scrollY, x, y].join(":") : null;
      `, [today]);
      stable = position && position === previous ? stable + 1 : 0;
      previous = position;
      return stable >= 3;
    });
    await tap(today);
    await until("Oggi", () => run('return location.pathname === "/" && !!document.querySelector("main h1")'));
    await sleep(500);
    assert.equal(await run('return document.querySelectorAll("canvas.snow, .hn-snow, .na-snow").length'), 0, "Snow on home");
    await cdp("HeapProfiler.collectGarbage", {});
    const { usedSize } = await cdp("Runtime.getHeapUsage", {});
    heaps.push(usedSize);
    await report("Ritorno " + pass, { heapBytes: usedSize, ...await cdp("Memory.getDOMCounters", {}) });
  }
  assert.ok(heaps[1] - heaps[0] < 64 * 1024 * 1024, "Repeated journey retained over 64 MiB");
  // Exercise an expanded register beyond the first 40 entries.
  const filters = 'main button[aria-label="Filtri"]';
  const registerLink = 'main a.acts-back[href^="/albo/"]';
  await go("/albo/?q=2026&mostra=2");
  await wait(rows);
  await tap(filters);
  await wait('main button[aria-label="Filtri"][aria-expanded="true"]');
  const target = await run(`
    const link = document.querySelectorAll(arguments[0])[44];
    if (!link) throw Error("Need an expanded register");
    return 'main a[href="' + link.getAttribute("href") + '"]';
  `, [rows]);
  for (const mode of ["history", "link"]) {
    if (!await visible(filters + '[aria-expanded="true"]')) await tap(filters);
    const coords = await point(target);
    const origin = await run(`
      return { top: document.querySelector(arguments[0]).getBoundingClientRect().top,
        path: location.pathname + location.search, y: scrollY };
    `, [target]);
    assert.ok(origin.y > 0);
    await touch(...coords);
    await wait(registerLink);
    const start = Date.now();
    if (mode === "history") await request(session + "/back", "POST", {});
    else await tap(registerLink);
    await wait(target);
    const readyMs = Date.now() - start;
    await sleep(350);
    const result = await run(`
      const link = document.querySelector(arguments[0]);
      const origin = arguments[1];
      return {
        deltaPx: Math.round(Math.abs(link.getBoundingClientRect().top - origin.top)),
        sameURL: location.pathname + location.search === origin.path,
        samePanel: document.querySelector(arguments[2]).getAttribute("aria-expanded") === "true",
        focused: document.activeElement === link,
      };
    `, [target, origin, filters]);
    await report("Registro " + mode, { readyMs, ...result });
    assert.ok(result.sameURL && result.samePanel && result.focused, "Lost list context: " + mode);
    assert.ok(result.deltaPx <= 2, "Row moved after " + mode + ": " + result.deltaPx);
  }
  await go("/esplora");
  const search = 'main input[aria-label="Cerca una sezione"]';
  await tap(search);
  await cdp("Input.insertText", { text: "albo" });
  await tap(albo);
  await wait(rows);
  await request(session + "/back", "POST", {});
  await wait(search);
  await sleep(350);
  const retained = await run("return document.querySelector(arguments[0]).value === 'albo'", [search]);
  await report("Ricerca Esplora", { retained });
  assert.ok(retained, "Lost search after history traversal");

  // HomeContracts arrives asynchronously inside the Spesa collection. The
  // remembered row must receive focus when it becomes available, not only
  // when the collection's initial fallback commits.
  // Local lab-only diagnostics identify who moves focus and whether history
  // captured the source. Never retain query text, full history state or data.
  await cdp("Page.addScriptToEvaluateOnNewDocument", { source: `
    window.spesaTrace = [];
    function trace(kind, target, recorded) {
      if (!location.pathname.startsWith("/esplora/spesa") && !location.pathname.startsWith("/contratti/")) return;
      if (spesaTrace.length >= 60) spesaTrace.shift();
      spesaTrace.push({ kind, at: Math.round(performance.now()), path: location.pathname,
        tag: target?.tagName, id: target?.id, href: target?.getAttribute?.("href"), recorded });
    }
    for (const kind of ["focusin", "pointerdown", "keydown", "wheel", "touchstart", "popstate"])
      window.addEventListener(kind, e => trace(kind, e.target, !!history.state?.lumeraList), true);
    const focus = HTMLElement.prototype.focus;
    HTMLElement.prototype.focus = function (...args) {
      trace("focus-call", this, !!history.state?.lumeraList);
      return focus.apply(this, args);
    };
    const replace = history.replaceState.bind(history);
    history.replaceState = function (state, ...args) {
      trace("replace-state", document.activeElement, !!state?.lumeraList);
      return replace(state, ...args);
    };
  ` });
  await go("/esplora/spesa");
  const recent = 'main .spesa-recent li a[href^="/contratti/"]';
  await wait(recent);
  const recentHref = await run(`
    const links = [...document.querySelectorAll(arguments[0])];
    return links.at(-1).getAttribute("href");
  `, [recent]);
  const recentTarget = 'main .spesa-recent a[href="' + recentHref + '"]';
  const recentCoords = await point(recentTarget);
  const recentOrigin = await run(`
    return { top: document.querySelector(arguments[0]).getBoundingClientRect().top,
      path: location.pathname + location.search };
  `, [recentTarget]);
  await touch(...recentCoords);
  await until("Contract navigation started", () => run(`
    return (location.pathname === arguments[0] || location.pathname === arguments[0] + "/") && !!document.querySelector("main h1");
  `, [recentHref]));
  await request(session + "/back", "POST", {});
  try {
    await until("Recent contract focus restored", () => run(`
      const link = document.querySelector(arguments[0]);
      return link && document.activeElement === link && location.pathname + location.search === arguments[1];
    `, [recentTarget, recentOrigin.path]));
  } catch (error) {
    await report("Spesa · diagnostica ritorno", await run(`
      const link = document.querySelector(arguments[0]);
      return { path: location.pathname, found: !!link, activeTag: document.activeElement?.tagName,
        activeId: document.activeElement?.id, activeHref: document.activeElement?.getAttribute("href"),
        rememberedEntry: !!history.state?.lumeraList, scrollY,
        top: link?.getBoundingClientRect().top, originTop: arguments[1],
        expectedPath: arguments[2], trace: window.spesaTrace };
    `, [recentTarget, recentOrigin.top, recentOrigin.path]));
    throw error;
  }
  await sleep(350);
  const recentReturn = await run(`
    const link = document.querySelector(arguments[0]);
    return { focused: document.activeElement === link,
      deltaPx: Math.round(Math.abs(link.getBoundingClientRect().top - arguments[1])) };
  `, [recentTarget, recentOrigin.top]);
  await report("Spesa · ritorno dal fascicolo", recentReturn);
  assert.ok(recentReturn.focused && recentReturn.deltaPx <= 8, "Lost recent-contract context");

  // Also traverse after the detail route really commits (not a retained
  // Spesa heading). The offline Vite preview does not run the Pages API
  // worker; the mounted detail wrapper is the testable navigation boundary,
  // regardless of whether its separate data request settles.
  const settledCoords = await point(recentTarget);
  await until("Recent contract tappable", () => run(`
    const link = document.querySelector(arguments[0]);
    return link?.contains(document.elementFromPoint(arguments[1], arguments[2]));
  `, [recentTarget, ...settledCoords]));
  const settledTop = await run(`return document.querySelector(arguments[0]).getBoundingClientRect().top`, [recentTarget]);
  await touch(...settledCoords);
  try {
    await until("Contract route committed", () => run(`
      const detail = document.querySelector("main .contract-detail");
      return (location.pathname === arguments[0] || location.pathname === arguments[0] + "/")
        && detail?.getClientRects().length > 0;
    `, [recentHref]));
  } catch (error) {
    await report("Spesa · diagnostica apertura", await run(`
      const main = document.querySelector("main");
      return { path: location.pathname, detail: !!main?.querySelector(".contract-detail"),
        detailHeading: !!main?.querySelector(".contract-detail h1"),
        loading: !!main?.querySelector(".loading-page"), heading: main?.querySelector("h1")?.textContent?.slice(0,120),
        mainText: main?.innerText?.slice(0,180), trace: window.spesaTrace };
    `));
    const errors = await request(session + "/log", "POST", { type: "browser" }).catch(() => []);
    await report("Spesa · errori console locale", errors.filter(e => e.level === "SEVERE").slice(-8).map(e => ({ level: e.level, message: String(e.message).slice(0,300) })));
    throw error;
  }
  await request(session + "/back", "POST", {});
  await until("Recent contract focus restored after detail route", () => run(`
    const link = document.querySelector(arguments[0]);
    return link && document.activeElement === link && location.pathname + location.search === arguments[1];
  `, [recentTarget, recentOrigin.path]));
  await sleep(350);
  const settledReturn = await run(`
    const link = document.querySelector(arguments[0]);
    return { focused: document.activeElement === link,
      deltaPx: Math.round(Math.abs(link.getBoundingClientRect().top - arguments[1])) };
  `, [recentTarget, settledTop]);
  await report("Spesa · ritorno dal percorso montato", settledReturn);
  assert.ok(settledReturn.focused && settledReturn.deltaPx <= 8, "Lost settled recent-contract context");

  // The financial reading is a separate, partial reviewed registry. Follow
  // the exact Albo identity to its fragment and back, not a search by title.
  await go("/albo/albo-2026-4298");
  const readingLink = 'main a[href="/atti-con-importo/#det-2183-2026"]';
  await wait(readingLink);
  await tap(readingLink);
  await until("Verified amount reading", () => run(`
    const card = document.querySelector("main #det-2183-2026");
    return (location.pathname === "/atti-con-importo" || location.pathname === "/atti-con-importo/")
      && location.hash === "#det-2183-2026" && card && document.activeElement === card
      && card.getBoundingClientRect().top >= 0 && card.getBoundingClientRect().top < innerHeight * 0.75;
  `));
  await report("Albo · frammento importi", { exactFragment: true, focused: true });
  const civicBack = 'main #det-2183-2026 a[href="/albo/albo-2026-4298"]';
  await wait(civicBack);
  await point(civicBack);
  // The fragment jump and the subsequent scroll to the return link can be
  // followed by browser scroll restoration. Touch an actually stable hit box.
  let returnPoint;
  let returnHeight;
  let lastPosition;
  let stablePosition = 0;
  try {
    await until("Civic register return tappable", async () => {
      const p = await run(`
        const a = document.querySelector(arguments[0]);
        if (!a) return null;
        const r = a.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        return a.contains(document.elementFromPoint(x,y)) ? { x,y,scrollY,height:r.height } : null;
      `, [civicBack]);
      const pos = p && JSON.stringify(p);
      stablePosition = pos && pos === lastPosition ? stablePosition + 1 : 0;
      lastPosition = pos;
      if (stablePosition < 3) return false;
      returnPoint = [p.x,p.y];
      returnHeight = p.height;
      return true;
    });
    await report("Albo · bersaglio ritorno", { height:returnHeight, stable:true });
    assert.ok(returnHeight >= 44, "Civic return target too small");
    await touch(...returnPoint);
    await until("Exact civic Albo return", () => run(`
      return (location.pathname === "/albo/albo-2026-4298" || location.pathname === "/albo/albo-2026-4298/")
        && !!document.querySelector(arguments[0]);
    `, [readingLink]));
  } catch (error) {
    await report("Albo · diagnostica ritorno", await run(`
      const a = document.querySelector(arguments[0]);
      const r = a?.getBoundingClientRect();
      const hit = r ? document.elementFromPoint(r.left+r.width/2,r.top+r.height/2) : null;
      return { path:location.pathname, hash:location.hash, heading:document.querySelector("main h1")?.textContent?.slice(0,100),
        found:!!a, hit:hit?.tagName, hitHref:hit?.closest("a")?.getAttribute("href"),
        active:document.activeElement?.tagName, activeHref:document.activeElement?.getAttribute("href"),
        box:r ? {top:r.top,height:r.height,left:r.left,width:r.width} : null, scrollY };
    `, [civicBack]));
    throw error;
  }
  await report("Albo · lettura importi", { exactFragment: true, focused: true, civicReturn: true });

  await go("/atlante-territoriale/");
  const map = "main .leaflet-container";
  await wait(map);
  const [x, y] = await point(map);
  await sample("Atlante · spostamento", () => touch(x, y, x + 65, y - 45));
  await sample("Atlante · zoom", () => tap(map + " .leaflet-control-zoom-in"));
  const { checkAtlas } = await import("./check-statistical-atlas.mjs");
  await checkAtlas({ run, until, go, cdp });
  const { checkHomeCharts } = await import("./check-home-charts.mjs");
  await checkHomeCharts({ run, until, go, cdp });
} finally {
  if (session) await request(session, "DELETE").catch(() => {});
  service.kill();
}
