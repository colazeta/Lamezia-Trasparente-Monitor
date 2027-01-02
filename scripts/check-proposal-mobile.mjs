/** Browser smoke test on the CI runner's preinstalled Chrome/ChromeDriver. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readdir, writeFile, readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { setTimeout as sleep } from "node:timers/promises";

const app = "http://127.0.0.1:4173";
const driver = "http://127.0.0.1:9515";
const proposal = "microforesta-urbana-lamezia-respira-vescio-scaramuzzino-2026";
const meeting = "albo-2026-287714-commissione-iii-2026-11-30";
const proposalPath = `/proposte-civiche?proposta=${proposal}`;
const meetingPath = `/convocazioni/${meeting}`;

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
  for (let i = 0; i < 80; i++) {
    try {
      if (await check()) return;
    } catch (error) {
      last = error;
    }
    await sleep(250);
  }
  throw new Error(`${label}: not reached`, { cause: last });
}

const service = spawn("chromedriver", ["--port=9515", "--allowed-ips=127.0.0.1"], { stdio: "inherit" });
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
  const first = `section[aria-label="Sedute collegate"] a[href="${meetingPath}"]`;
  const second = `section[aria-label="Proposte civiche collegate"] a[href="${proposalPath}"]`;
  const has = (selector) => run("return Boolean(document.querySelector(arguments[0]))", [selector]);
  // Municipal acts are linked only while the Albo publishes them. Look at those
  // pages on a day when every cited act was open; the caller restores the clock.
  const onOpenActsDay = async (address) => {
    const { identifier } = await cdp("Page.addScriptToEvaluateOnNewDocument", {
      source: `if (location.href.includes(${JSON.stringify(address)})) {
        const RealDate = Date;
        const fixed = RealDate.parse("2026-12-12T12:00:00+01:00");
        window.Date = class extends RealDate {
          constructor(...args) { super(...(args.length ? args : [fixed])); }
          static now() { return fixed; }
        };
      }`,
    });
    return () => cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier });
  };
  async function checkLayout(selector) {
    const actual = await run(`
      const el = document.querySelector(arguments[0]);
      const rect = el.getBoundingClientRect();
      return { viewport: innerWidth, touches: navigator.maxTouchPoints,
        horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
        targetHeight: rect.height, withinHorizontalViewport: rect.left >= 0 && rect.right <= innerWidth + 1 };
    `, [selector]);
    assert.equal(actual.viewport, 390, "Must use a 390px mobile layout viewport");
    assert.ok(actual.touches > 0, "Must emulate a touch device");
    assert.ok(actual.horizontalOverflow <= 1, "The page must not spill horizontally at 390px");
    assert.ok(actual.targetHeight >= 44 && actual.withinHorizontalViewport, "Control must be a reachable 44px touch target");
  }
  async function checkSectionCover(section) {
    await until("Illustrated section at 390px: " + section, () => run(`
      const cover = document.querySelector('.lumera-cover[data-section="' + arguments[0] + '"]');
      const art = cover?.querySelector('img[alt=""]');
      const title = cover?.querySelector("h1");
      return Boolean(art?.complete && art.naturalWidth && title?.textContent.trim() &&
        title.getBoundingClientRect().right <= innerWidth &&
        document.documentElement.scrollWidth <= innerWidth + 1);
    `, [section]));
  }
  async function tap(selector) {
    const point = await run(`
      const el = document.querySelector(arguments[0]);
      el.scrollIntoView({block:"center", behavior:"instant"});
      const r = el.getBoundingClientRect();
      return {x:Math.floor(r.x + r.width/2),y:Math.floor(r.y + r.height/2)};
    `, [selector]);
    await request(`${session}/actions`, "POST", { actions: [{ type: "pointer", id: "finger",
      parameters: { pointerType: "touch" }, actions: [
        { type: "pointerMove", duration: 0, origin: "viewport", ...point },
        { type: "pointerDown", button: 0 }, { type: "pointerUp", button: 0 },
      ] }] });
  }
  async function checkEvidence(section) {
    assert.equal(await run(`
      const region = document.querySelector(arguments[0]);
      return region.textContent.includes("non prova discussione") &&
        [...region.querySelectorAll("a")].some(a => a.textContent.includes("Convocazione ufficiale"));
    `, [section]), true, "Source link and limitation must stay visible");
  }

  // Verify the canonical Open Data deep link on a real 390px touch viewport.
  const censusPath = "/opendata?tema=population-society&dataset=lamezia-demographic-trend";
  const censusDetails = "#istat-resident-years";
  const censusSummary = censusDetails + " > summary";
  await request(session + "/url", "POST", { url: app + censusPath });
  await until("Census archive fallback and disclosure on mobile", () => has(censusSummary));
  await checkLayout(censusSummary);
  await tap(censusSummary);
  await until("Definitive census row after one mobile tap", () => run(`
    const details = document.querySelector(arguments[0]);
    const records = [...details.querySelectorAll("tbody tr")];
    const row = records.find(r => r.querySelector("th")?.textContent.trim() === "2026");
    const cells = [...(row?.querySelectorAll("td") ?? [])];
    const link = details.parentElement.querySelector('a[href="https://demo.istat.it/app/?i=D7B&a=2026&l=it"]');
    return details.open && cells[0]?.textContent.trim() === "67.020" &&
      cells[1]?.textContent.trim() === "Definitivo (Istat Demo)" && link?.getClientRects().length > 0 &&
      details.scrollWidth <= details.clientWidth + 1;
  `, [censusDetails]));
  console.log("Mobile Chrome 390px: definitive Istat series, touch disclosure and visible proof link.");
  const d7bBalance = 'section[aria-labelledby="perche-cambia-titolo"]';
  const d7bSource = d7bBalance + ' a[href="https://demo.istat.it/app/?a=2026&i=D7B&l=it"]';
  const d7bRelease = d7bBalance + ' a[href="https://www.istat.it/sistema-informativo-6/bilancio-demografico-mensile-settembre-2026/"]';
  await until("Verified September D7B balance and edition in the demographic sheet", () => run(`
    const section = document.querySelector(arguments[0]);
    if (!section) return false;
    const values = [...section.querySelectorAll(".ds-figures > div")].map(row => row.querySelector("dd")?.textContent.trim());
    return section.innerText.includes("gennaio–settembre 2026") &&
      section.innerText.includes("17 dicembre 2026") && section.innerText.includes("1 gennaio 2027") &&
      section.innerText.includes("Base di gennaio definitiva") &&
      values.join("|") === "+65|−157|−144|+366";
  `, [d7bBalance]));
  await checkLayout(d7bSource);
  await checkLayout(d7bRelease);
  assert.ok(await run(`
    const cover = document.querySelector(".ds-cover");
    const scope = document.querySelector("#ds-download-scope");
    return cover?.innerText.includes("Bilancio mensile: settembre 2026 (provvisorio)") &&
      scope?.innerText.includes("Residenti al 1° gennaio") && scope.innerText.includes("2019–2026") &&
      [...cover.querySelectorAll(".ds-files a")].every(a => a.getAttribute("aria-describedby") === scope.id) &&
      cover.scrollWidth <= cover.clientWidth + 1;
  `));
  console.log("Mobile Chrome 390px: verified D7B September release, reconciled values and both 44px source links; visible annual-file scope.");
  const rcsSection = 'section[aria-labelledby="paese-nascita-riferimento-title"]';
  await request(`${session}/url`, "POST", { url: "about:blank" });
  await request(`${session}/url`, "POST", { url: app + censusPath + "#paese-nascita" });
  await until("ISTAT RCS reference independently shown", () => run(`
    const s = document.querySelector(arguments[0]);
    const headingTop=s?.querySelector("h2")?.getBoundingClientRect().top;
    const headerHeight=document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    return s && headingTop>=headerHeight && headingTop<innerHeight/2 && s.innerText.includes("9,9% dei residenti") && s.innerText.includes("Stato definitivo non attestato") &&
      s.innerText.includes("Il paese di nascita non indica la cittadinanza") &&
      [...s.querySelectorAll(".ds-figures > div")].map(row => row.querySelector("dd")?.textContent.trim()).join("|") === "6.662|60.358|67.020";
  `, [rcsSection]));
  await checkLayout(rcsSection + ' a[href="https://demo.istat.it/app/?i=RCS&l=it"]');
  await checkLayout(rcsSection + ' a[href="https://creativecommons.org/licenses/by/4.0/"]');
  await checkLayout('#rcs-istat-top-countries > summary');
  await tap('#rcs-istat-top-countries > summary');
  await until("Five RCS country totals after one tap", () => run(`
    const d = document.querySelector('#rcs-istat-top-countries');
    return d.open && [...d.querySelectorAll('tbody tr')].map(r=>r.querySelector('td')?.textContent.trim()).join('|')==='1.676|632|573|489|272' && d.scrollWidth<=d.clientWidth+1;
  `));
  console.log("Mobile Chrome 390px: verified RCS 2026 total, distinct country-of-birth scope and five country totals; source and licence touch targets.");
  const citizenshipSection = 'section[aria-labelledby="cittadinanza-riferimento-title"]';
  await request(`${session}/url`, "POST", { url: "about:blank" });
  await request(`${session}/url`, "POST", { url: app + censusPath + "#cittadinanza" });
  await until("ISTAT RCS citizenship reference direct link", () => run(`
    const s = document.querySelector(arguments[0]);
    const headingTop=s?.querySelector("h2")?.getBoundingClientRect().top;
    const headerHeight=document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    return s && headingTop>=headerHeight && headingTop<innerHeight/2 && s.innerText.includes("8,6% dei residenti") &&
      s.innerText.includes("Stato definitivo non attestato") && s.innerText.includes("La cittadinanza non indica il paese di nascita") &&
      [...s.querySelectorAll(".ds-figures > div")].map(row => row.querySelector("dd")?.textContent.trim()).join("|") === "5.752|61.268|67.020";
  `, [citizenshipSection]));
  await checkLayout(citizenshipSection + ' a[href="https://demo.istat.it/app/?i=RCS&l=it"]');
  await checkLayout(citizenshipSection + ' a[href="https://creativecommons.org/licenses/by/4.0/"]');
  await checkLayout('#rcs-istat-top-citizenships > summary');
  await tap('#rcs-istat-top-citizenships > summary');
  await until("Five citizenship totals after one tap", () => run(`
    const d = document.querySelector('#rcs-istat-top-citizenships');
    return d.open && [...d.querySelectorAll('tbody tr')].map(r=>r.querySelector('td')?.textContent.trim()).join('|')==='1.855|715|572|456|355' && d.scrollWidth<=d.clientWidth+1;
  `));
  console.log("Mobile Chrome 390px: verified direct RCS citizenship 2026 link, reconciled totals, five country totals and touch targets.");
  await request(`${session}/url`, "POST", { url: app + "/opendata?tema=population-society&dataset=lamezia-foreign-residents-age-sex" });
  const strSection = 'section[aria-labelledby="str-istat-title"]';
  await until("ISTAT STR and municipal file scope", () => run(`
    const s = document.querySelector(arguments[0]);
    if (!s) return false;
    return [...s.querySelectorAll(".ds-figures > div")].map(row => row.querySelector("dd")?.textContent.trim()).join("|") === "5.752|3.378|2.374" &&
      s.innerText.includes("Stato definitivo non attestato") && s.innerText.includes("non possiamo calcolare una variazione") &&
      document.querySelector("#ds-download-scope")?.innerText.includes("Comune · 2025");
  `, [strSection]));
  await checkLayout(strSection + ' a[href="https://demo.istat.it/app/?a=2026&i=STR&l=it"]');
  await checkLayout(strSection + ' a[download="lamezia-istat-str-2026-fasce.json"]');
  await tap('#str-istat-age-bands > summary');
  await until("ISTAT STR broad age bands", () => run(`return document.querySelector('#str-istat-age-bands').open && document.querySelectorAll('#str-istat-age-bands tbody tr').length === 5`));
  console.log("Mobile Chrome 390px: verified separate ISTAT STR 2026 reference, five age bands and municipal download scope.");
  await request(`${session}/url`, "POST", { url: app + "/opendata?dataset=istat-census-sections-lamezia-2023#idise-2023" });
  const idise = '#idise-2023';
  await until("ISTAT IDISE actual section membership and area figures", () => run(`
    const s = document.querySelector(arguments[0]);
    return s && s.innerText.includes("6.281 residenti") && s.innerText.includes("107,29") && s.innerText.includes("107,88") &&
      s.innerText.includes("non significa assenza di disagio") &&
      s.querySelectorAll('path[data-idise-area="079160A23001"]').length === 9 &&
      s.querySelectorAll('path[data-idise-area="079160A23002"]').length === 6 &&
      s.querySelectorAll('path[data-idise-value]').length === 0;
  `, [idise]));
  await checkLayout(idise + ' a[href="https://www.istat.it/comunicato-stampa/dati-disagio-socio-economico-livello-sub-comunale-idise/"]');
  await checkLayout(idise + ' a[download="lamezia-idise-2023.json"]');
  await tap('#idise-indicators > summary');
  await until("Nine official indicator rows", () => run(`return document.querySelector('#idise-indicators').open && document.querySelectorAll('#idise-indicators tbody tr').length === 9`));
  console.log("Mobile Chrome 390px: verified ISTAT IDISE two area aggregates, 15 actual section memberships, nine indicators and source/download links.");
  const context = '#idise-confronto';
  await until("ISTAT elementary indicators comparison", () => run(`
    const s = document.querySelector(arguments[0]);
    return s && s.innerText.includes("57.098 dei 66.564") && s.innerText.includes("35,73%") && s.innerText.includes("21,26%") && s.innerText.includes("non l’indice composito");
  `, [context]));
  await checkLayout(context + ' a[download="lamezia-idise-confronti-2023.json"]');
  await checkLayout('#idise-comparison');
  await tap('#idise-context-indicators > summary');
  await until("Nine comparison rows", () => run(`return document.querySelector('#idise-context-indicators').open && document.querySelectorAll('#idise-context-indicators tbody tr').length === 9`));
  console.log("Mobile Chrome 390px: verified IDISE elementary comparison, nine rate rows, distinct coverage and touch links.");

  await request(`${session}/url`, "POST", { url: app + proposalPath });
  await until("Shared dossier URL", () => has(first));
  await checkLayout(first);
  await checkEvidence('section[aria-label="Sedute collegate"]');
  await tap(first);
  await until("Commissione URL and reverse link", async () => (
    (await request(`${session}/url`)) === app + meetingPath && await has(second)
  ));
  await checkLayout(second);
  await checkEvidence('section[aria-label="Proposte civiche collegate"]');
  await tap(second);
  await until("Return to the same dossier", async () => (
    (await request(`${session}/url`)) === app + proposalPath && await has(first)
  ));
  console.log("Mobile Chrome 390px: shared dossier URL, touch navigation in both directions, citation and limitation, no horizontal overflow.");

  const touristTaxPath = "/proposte-civiche?proposta=imposta-soggiorno-esenzione-disabilita-nicotera-2026";
  const taxTimeline = "details.proposal-history";
  await request(`${session}/url`, "POST", { url: app + touristTaxPath });
  await until("Visitor-tax dossier history", () => has(taxTimeline + " > summary"));
  if (!(await has(taxTimeline + "[open]"))) await tap(taxTimeline + " > summary");
  const taxSource = taxTimeline + ' a[href*="cc=M208"][href*="annosel=2027"]';
  await until("Visitor-tax official MEF result", () => has(taxSource));
  await checkLayout(taxSource);
  assert.equal(await run(`
    const row = document.querySelector(arguments[0]).closest("li");
    return row.textContent.includes("decorrenza non confermata") &&
      row.textContent.includes("dopo la rispettiva pubblicazione sul sito del MEF") &&
      row.textContent.includes("avrebbero dovuto essere pubblicati entro novembre");
  `, [taxSource]), true, "The dossier must distinguish a proposed date from effective taxation");
  console.log("Mobile Chrome 390px: visitor-tax proposed date, publication condition and reachable M208 source.");

  const bar = 'nav[aria-label="Navigazione principale"] a[href="/esplora"]';
  const trigger = 'nav[aria-label="Navigazione principale"] > button';
  const input = '[role="dialog"] input[role="combobox"]';
  const archive = '[role="option"][data-value="consulta archivio proposte civiche"]';
  await until("Search in the mobile bottom bar", async () =>
    await has(trigger) && await has(bar));
  await checkLayout(trigger);
  assert.equal(await run(`
    const button = document.querySelector(arguments[0]);
    const nav = button.parentElement.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    const logo = document.querySelector("header .civic-identity > svg").getBoundingClientRect();
    return button.textContent.trim() === "Cerca" && box.width >= 44 && box.height >= 44 &&
      box.bottom <= innerHeight && nav.left === 0 && Math.round(nav.right) >= document.documentElement.clientWidth &&
      Math.abs(nav.bottom - innerHeight) < 1 && logo.width > 0;
  `, [trigger]), true, "Search is labeled and reachable in a full-width bar, with the lamp in the header, at 390px");
  await tap(trigger);
  await until("Search input", () => has(input));
  const target = await request(`${session}/element`, "POST", { using: "css selector", value: input });
  const elementId = target["element-6066-11e4-a52e-4f735466cecf"];
  assert.ok(elementId, "Input must be a real WebDriver element");
  const type = (text) => request(`${session}/element/${elementId}/value`, "POST", { text });

  await type("Scordovillo");
  await until("Editorial session result label and caveat", () => run(`
    return [...document.querySelectorAll('[role="option"]')].some(option => {
      const t = option.innerText;
      return t.includes("Consiglio comunale aperto su Scordovillo") &&
        t.includes("Seduta") && t.includes("Stato della seduta non verificato");
    });
  `));
  // Control-A followed by WebDriver NULL, which releases the Control key.
  await type("\uE009a\uE000zzzzinesistente");
  await until("No-match route to the proposal archive", () => has(archive));
  await checkLayout(archive);
  await tap(archive);
  await until("Proposal archive, without a fabricated dossier", async () => (
    (await request(`${session}/url`)) === app + "/proposte-civiche" &&
      await run('return [...document.querySelectorAll("h1")].some(h => h.textContent.trim() === "Proposte civiche")')
  ));
  console.log("Mobile Chrome 390px: mobile search, session type and caveat, touch fallback to the proposal archive without a dossier.");
  await until("Scordovillo social programme has its own dated source and outcome boundary", () => run(`
    const work = document.querySelector('[aria-labelledby="scordovillo-lavoro"]');
    if (!work || document.querySelector("#scordovillo-avviso-aterp")) return false;
    const rect = work.getBoundingClientRect();
    return work.querySelector('time')?.dateTime === '2026-12-10' &&
      work.innerText.includes('22 giovani adulti') && work.innerText.includes('sette tirocini') &&
      work.innerText.includes('né se ci siano assunzioni') &&
      work.querySelector('a[href^="https://ildispaccio.it/"]') &&
      work.querySelector('a[href^="https://calabriaeuropa.regione.calabria.it/"]') &&
      rect.left >= 0 && rect.right <= innerWidth + 1;
  `));
  console.log("Mobile Chrome 390px: dated Scordovillo employment update with separate sources.");
  await request(`${session}/url`, "POST", { url: app + "/" });
  await request(`${session}/url`, "POST", { url: app + "/proposte-civiche/#scordovillo-lavoro" });
  await until("A cold employment link puts the heading below the sticky navigation and gives it focus", () => run(`
    const heading = document.getElementById("scordovillo-lavoro");
    const header = document.querySelector("header");
    if (!heading || !header) return false;
    const rect = heading.getBoundingClientRect();
    return scrollY > 0 && rect.top >= header.getBoundingClientRect().bottom &&
      rect.bottom <= innerHeight && document.activeElement === heading;
  `));
  console.log("Mobile Chrome 390px: cold Scordovillo link opened and focused its heading without manual scrolling.");
  const collection = '.lx-detail .lx-list';
  const collectionAlbo = `${collection} a[href="/albo/"]`;
  const collectionOpenData = '.lx-list a[href="/opendata"]';
  await request(`${session}/url`, "POST", { url: app + "/" });
  await until("Bottom bar on the home", () => has(bar));
  await checkLayout(bar);
  assert.equal(await run(`
    const nav = document.querySelector(arguments[0]).closest("nav");
    const search = nav.querySelector("button").getBoundingClientRect();
    return nav.children.length === 3 && nav.firstElementChild.textContent.trim() === "Oggi" &&
      nav.lastElementChild.textContent.trim() === "Esplora" &&
      nav.children[1].textContent.trim() === "Cerca" &&
      search.width >= 44 && search.height >= 44 && Math.abs(search.left + search.width / 2 - innerWidth / 2) <= 1;
  `, [bar]), true, "Oggi, centred search and Esplora at 390px");
  await tap(bar);
  const decisionsTile = '.lx-grid a[href="/esplora/decisioni"]';
  await until("Nine distinct illustrated collections", () => run(`
    const links = [...document.querySelectorAll(".lx-grid a")];
    return links.length === 9 && new Set(links.map(a => a.href)).size === 9 &&
      links.every(a => a.querySelector(".lx-art")?.offsetWidth > 0);
  `));
  await checkLayout('.lx-list a[href="/esplora/partecipa"]');
  await checkLayout(decisionsTile);
  await tap(decisionsTile);
  await until("Explore opens on the decisions of the Comune", () => has(collectionAlbo));
  await checkLayout(collectionAlbo);
  await tap(collectionAlbo);
  const alboRow = '.register-entry a[href^="/albo/albo-"]';
  await until("The Albo lists the acts by day", async () =>
    new URL(await request(`${session}/url`)).pathname.replace(/\/$/, "") === "/albo" &&
      await has(alboRow));
  await checkLayout('header a[href="https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/igrid/4531/3713"]');
  await checkSectionCover("albo");
  const filtersToggle = '.register-tools button[aria-label="Filtri"]';
  await checkLayout(filtersToggle);
  await tap(filtersToggle);
  await checkLayout('select[aria-label="Giorno di pubblicazione"]');
  await tap(filtersToggle);
  await checkLayout(alboRow);
  console.log("Mobile Chrome 390px: the Albo opens on its latest acts, with the official Albo in the header.");
  await request(`${session}/back`, "POST", {});
  await until("Return to the collection", () => has(collectionAlbo));
  await request(`${session}/url`, "POST", { url: app + "/esplora/dati/" });
  await until("Page of the data collection", () => has(collectionOpenData));
  await checkLayout(collectionOpenData);
  await tap(collectionOpenData);
  await until("Open Data page", async () =>
    new URL(await request(`${session}/url`)).pathname.replace(/\/$/, "") === "/opendata" &&
      await has("main h1"));
  console.log("Mobile Chrome 390px: the current Albo is three taps from the home and Open Data one tap from its collection.");

  const dataStatus = "#opendata-series-status";
  const dataStatusSummary = `${dataStatus} summary`;
  const airportStatusButton = `${dataStatus} #opendata-status-open-lamezia-air-traffic-monthly`;
  await until("Open Data status disclosure", () => has(dataStatusSummary));
  await checkLayout(dataStatusSummary);
  await tap(dataStatusSummary);
  await until("Open datasets from the disclosed status cards", () =>
    run("return Boolean(document.querySelector(arguments[0])?.open)", [dataStatus]));
  await checkLayout(airportStatusButton);
  await tap(airportStatusButton);
  const airportDetail = "#opendata-dataset-navigation";
  await until("Open the airport detail with focus and a shareable URL", async () =>
    new URL(await request(`${session}/url`)).searchParams.get("dataset") === "lamezia-air-traffic-monthly" &&
      await run("return document.activeElement?.matches(arguments[0])", [airportDetail]));
  await tap(`${airportDetail} button`);
  await until("Return to the same open status card with focus", async () =>
    new URL(await request(`${session}/url`)).search === "" &&
      await run("return document.querySelector(arguments[0])?.open && document.activeElement?.matches(arguments[1])",
        [dataStatus, airportStatusButton]));
  console.log("Mobile Chrome 390px: Open Data freshness card opens the airport detail and restores the same visible control on return.");

  const afterSchoolActs = await onOpenActsDay("tema=population-society");
  await request(`${session}/url`, "POST", {
    url: app + "/opendata/?tema=population-society#opendata-maggiore-perri",
  });
  const schoolActs = "#opendata-maggiore-perri";
  await until("Maggiore Perri has a compact school reference before source links", () => run(`
    const s = document.querySelector("${schoolActs}");
    const top = s?.getBoundingClientRect().top;
    return s?.innerText.includes("non attestano una data di riapertura") &&
      s.querySelector("details")?.open === false &&
      top >= 0 && top < innerHeight;
  `));
  await checkLayout(`${schoolActs} summary`);
  await tap(`${schoolActs} summary`);
  const schoolMain = `${schoolActs} a[href*="/display/292582"]`;
  const schoolSupplement = `${schoolActs} a[href*="/display/292580"]`;
  await until("Both Maggiore Perri sources are reachable after one tap", () => run(`
    const s = document.querySelector("${schoolActs}");
    return Boolean(s?.querySelector("details")?.open &&
      s.innerText.includes("2.277,13 €") && s.innerText.includes("4.402,07 €"));
  `));
  await checkLayout(schoolMain);
  await checkLayout(schoolSupplement);
  console.log("Mobile Chrome 390px: Maggiore Perri separates technical advances and opens the two municipal decisions.");
  await afterSchoolActs();

  await request(`${session}/url`, "POST", {
    url: app + "/opendata/?tema=population-society&dataset=lamezia-household-composition-2023",
  });
  const municipalHouseholds = 'section[aria-labelledby="municipal-households-reference"]';
  await until("Municipal 2025 household number with separate historical scope", () => run(`
    const reference = document.querySelector(arguments[0]);
    const census = document.querySelector("#opendata-dataset-detail-title");
    return reference?.innerText.includes("28.885 famiglie") &&
      reference.innerText.includes("Non è una misura della variazione dal 2023") &&
      census?.innerText.includes("Famiglie per numero di componenti 2023") &&
      reference.querySelector("a")?.href === "https://www.opendata.maggioli.cloud/dataset/comune-di-lamezia-terme---famiglie-totali";
  `, [municipalHouseholds]));
  await checkLayout(`${municipalHouseholds} a`);
  console.log("Mobile Chrome 390px: municipal households in 2025 are sourced and separate from the ISTAT 2023 composition.");

  const touristId = "lamezia-tourist-stays-2025";
  const tourist = `[data-dataset="${touristId}"]`;
  const months = `${tourist} summary`;
  await request(`${session}/url`, "POST", { url: app + "/opendata/" });
  const tourismFilter = 'button[aria-label="Turismo: 1 dataset"]';
  const touristButton = `#opendata-open-${touristId}`;
  await until("The Tourism filter on the default catalog", () => has(tourismFilter));
  const municipalSource = "#opendata-official-catalog";
  await checkLayout(municipalSource);
  assert.equal(await run(`
    const link = document.querySelector(arguments[0]);
    const rect = link.getBoundingClientRect();
    return rect.top >= 0 && rect.bottom < innerHeight && rect.height >= 44 &&
      link.href === "https://opendata.comune.lamezia-terme.cz.it/" &&
      link.innerText.includes("Open Data del Comune");
  `, [municipalSource]), true, "The official municipal Open Data source must be reachable in the first phone viewport");
  console.log("Mobile Chrome 390px: the official municipal Open Data portal is available directly above the theme filters.");
  const curatedShortcut = 'nav[aria-label="Accesso ai dataset"] a[href="#opendata-datasets-title"]';
  await checkLayout(curatedShortcut);
  assert.equal(await run(`
    const rect = document.querySelector(arguments[0]).getBoundingClientRect();
    return rect.top >= 0 && rect.bottom < innerHeight && rect.height >= 44;
  `, [curatedShortcut]), true, "The shortcut to the curated datasets must be tappable on entry");
  await tap(curatedShortcut);
  await until("Curated dataset jump reaches the heading", () => run(`
    const heading = document.getElementById("opendata-datasets-title");
    const box = heading?.getBoundingClientRect();
    return location.hash === "#opendata-datasets-title" && document.activeElement === heading &&
      box?.top >= 0 && box?.bottom < innerHeight;
  `));
  console.log("Mobile Chrome 390px: one tap from Open Data reaches the curated datasets without leaving the portal.");
  await request(`${session}/url`, "POST", { url: app + "/opendata/" });
  await until("Back on the unfiltered catalog", () => has(tourismFilter));
  await checkLayout(tourismFilter);
  assert.equal(await run(`
    const filter = document.querySelector(arguments[0]);
    const stats = document.querySelector("#opendata-catalog-statistics-title");
    const rect = filter.getBoundingClientRect();
    return rect.top >= 0 && rect.bottom < innerHeight &&
      Boolean(filter.compareDocumentPosition(stats) & Node.DOCUMENT_POSITION_FOLLOWING);
  `, [tourismFilter]), true, "Tourism must be in the first phone viewport before catalog statistics, without scrolling");
  await tap(tourismFilter);
  await until("Tourism dataset in its own theme", async () =>
    new URL(await request(`${session}/url`)).searchParams.get("tema") === "tourism-stays" &&
      await has(touristButton));
  assert.equal(await run(`
    const dataset = document.querySelector(arguments[0]);
    const reset = [...document.querySelectorAll("button")].find(button => button.innerText === "Torna a tutti i temi");
    const filters = document.querySelector("#opendata-theme-library-title");
    const rect = dataset.getBoundingClientRect();
    return rect.top >= 0 && rect.bottom < innerHeight && reset?.getBoundingClientRect().height >= 44 &&
      Boolean(dataset.compareDocumentPosition(filters) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      document.activeElement?.id === "opendata-datasets-title";
  `, [touristButton]), true, "After picking Tourism, its dataset and return control must precede the filters and keyboard focus must reach results");
  console.log("Mobile Chrome 390px: selecting Tourism puts its first dataset in the viewport before the filter panel.");
  await checkLayout(touristButton);
  await tap(touristButton);
  await until("Tourist-stays detail, official totals and coverage break", async () =>
    new URL(await request(`${session}/url`)).searchParams.get("dataset") === touristId &&
    await run(`
      const card = document.querySelector(arguments[0]);
      const text = card?.innerText || "";
      return text.includes("48.069") && text.includes("78.320") &&
        text.includes("non sono direttamente confrontabili") && !card.querySelector("details").open;
    `, [tourist]));
  await checkLayout(months);
  await tap(months);
  await until("Visible monthly table with twelve reconciled rows", () => run(`
    const card = document.querySelector(arguments[0]);
    const rows = [...card.querySelectorAll("tbody tr")];
    return card.querySelector("details").open && rows.length === 12 &&
      rows[7].innerText.includes("13.683") &&
      document.documentElement.scrollWidth <= innerWidth + 1;
  `, [tourist]));
  const csv = await run(`
    const link = document.querySelector('a[download="lamezia-arrivi-pernottamenti-2025.csv"]');
    return link?.href;
  `);
  assert.ok(csv, "Tourism CSV must be downloadable from the detail");
  const csvResponse = await fetch(csv, { signal: AbortSignal.timeout(5000) });
  assert.equal(csvResponse.ok, true);
  assert.match(await csvResponse.text(), /079160;2025-08;7089;13683;Istat/);
  console.log("Mobile Chrome 390px: Tourism theme, source-verified totals, month table, no overflow and working CSV.");

  const share = "#opendata-copy-dataset-link";
  await checkLayout(share);
  await cdp("Browser.grantPermissions", { origin: app, permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"] });
  await tap(share);
  await until("Successful clipboard feedback", () => run(
    'return [...document.querySelectorAll("[role=status]")].some(el => el.textContent.trim() === "Link copiato.")',
  ));
  const copied = await request(`${session}/execute/async`, "POST", { script: `
    const done = arguments[arguments.length - 1];
    navigator.clipboard.readText().then(done).catch(() => done(null));
  `, args: [] });
  assert.equal(copied, `${app}/opendata/?tema=tourism-stays&dataset=${touristId}`);
  await cdp("Browser.resetPermissions", {});
  await request(`${session}/url`, "POST", { url: copied });
  await until("The shared URL opens the same Tourism card", () => has(tourist));
  console.log("Mobile Chrome 390px: copy the exact dataset link with one tap and reopen the same Tourism card.");

  const touristDossierLink = "#tourism-stays-to-dossier";
  const touristDatasetLink = "#tourism-dossier-to-stays";
  await checkLayout(touristDossierLink);
  await tap(touristDossierLink);
  await until("The request for tourism data opens with the independent Istat link", async () =>
    new URL(await request(`${session}/url`)).searchParams.get("proposta") === "turismo-imposta-soggiorno-trasparenza-acu-calabria-2026" &&
    await run(`
      const link = document.querySelector(arguments[0]);
      return link?.parentElement?.innerText.includes("non una risposta del Comune");
    `, [touristDatasetLink]));
  await checkLayout(touristDatasetLink);
  await tap(touristDatasetLink);
  await until("Return from the proposal to the exact Istat dataset", async () =>
    new URL(await request(`${session}/url`)).searchParams.get("dataset") === touristId &&
    await has(tourist));
  console.log("Mobile Chrome 390px: the tourism dossier and the independent Istat dataset open each other directly.");


  const afterStaffingActs = await onOpenActsDay("/macchina-comunale");
  await request(`${session}/url`, "POST", { url: app + "/macchina-comunale" });
  const planLink = '#piano-assunzioni a[href$="/display/289887"]';
  await until("Official hiring plan is shown without sample staffing figures", () => run(`
    const plan = document.querySelector("#piano-assunzioni");
    const page = document.querySelector("main")?.innerText ?? "";
    return Boolean(plan &&
      plan.innerText.includes("28 posti a tempo indeterminato nel 2027") &&
      plan.innerText.includes("nei totali sono inclusi 4 posti da agente nel 2027 e 4 nel 2028") &&
      plan.innerText.includes("un ispettore e un funzionario di vigilanza esperto informatico") &&
      plan.innerText.includes("9 nel 2028") &&
      plan.innerText.includes("non bandi aperti o assunzioni concluse") &&
      !/dimostrativo|dati di esempio|simulazione/i.test(page) &&
      document.querySelector(arguments[0]));
  `, [planLink]));
  await checkLayout(planLink);
  console.log("Mobile Chrome 390px: staffing plan years, planned municipal vigilance roles, explicit limitations and a reachable official source link.");
  const staffingLink = '#dotazione-comunale a[href$="/display/289887"]';
  await until("Dated staff counts are distinct from the recruitment plan", () => run(`
    const staffing = document.querySelector("#dotazione-comunale");
    const plan = document.querySelector("#piano-assunzioni");
    const values = staffing && [...staffing.querySelectorAll("dd")].map(el => el.innerText);
    return Boolean(staffing && plan && values.join("/") === "218/365/147" &&
      staffing.querySelector('time[datetime="2026-11-01"]') &&
      staffing.innerText.includes("40,27%") &&
      staffing.innerText.includes("Non indica il personale oggi") &&
      !plan.innerText.includes("218"));
  `));
  await checkLayout(staffingLink);
  console.log("Mobile Chrome 390px: 218 filled, 365 establishment and 147 vacant are scoped to the municipal annex, separate from planned hires and illustrative data.");
  await afterStaffingActs();

  const sessionsLink = `${collection} a[href="/convocazioni"]`;
  await request(`${session}/url`, "POST", { url: app + "/esplora/" });
  await until("Decisions tile", () => has(decisionsTile));
  await tap(decisionsTile);
  await until("Link to council and commission sessions", () => has(sessionsLink));
  await checkLayout(sessionsLink);
  await tap(sessionsLink);
  const sessionsInput = "#archivio-sedute-ricerca";
  await until("Archive search is visible without scrolling or opening a menu", () => run(`
    const input = document.querySelector(arguments[0]);
    const box = input?.getBoundingClientRect();
    // The section exists only while there are upcoming meetings to show.
    const upcoming = document.querySelector('#prossime-convocazioni');
    return Boolean(box && box.top >= 0 && box.bottom <= innerHeight &&
      (!upcoming || input.compareDocumentPosition(upcoming) &
        Node.DOCUMENT_POSITION_FOLLOWING));
  `, [sessionsInput]));
  await checkLayout(sessionsInput);
  await until("The independent archive stays searchable without presenting dead supplemental filters", () => run(`
    return document.querySelector("#archivio-sedute .session-list-item") &&
      !document.querySelector("#convocazioni-elenco") &&
      !document.querySelector('[aria-label="Filtri convocazioni"]') &&
      !document.querySelector('#archivio-sedute a[href="#convocazioni-elenco"]') &&
      !document.body.innerText.includes("0 sedute visibili");
  `));
  console.log("Mobile Chrome 390px: standalone session archive remains searchable without misleading zero totals or inactive supplemental filters.");
  const afterTranscriptAct = await onOpenActsDay("/convocazioni");
  await request(`${session}/url`, "POST", { url: app + "/convocazioni/" });
  const transcriptNote = "#registrazioni-trascrizioni-consiglio";
  const transcriptSummary = `${transcriptNote} summary`;
  await until("Transcript service evidence is a separate disclosure", () => has(transcriptSummary));
  await checkLayout(transcriptSummary);
  await tap(transcriptSummary);
  const transcriptSource = `${transcriptNote} a[href$="/display/292362?p_p_state=pop_up"]`;
  await until("Official transcript service act with the right limitation", () => run(`
    const details = document.querySelector(arguments[0]);
    return Boolean(details?.open && details.querySelector(arguments[1]) &&
      /9 e 13 ottobre, 3 e 19 novembre 2026/.test(details.innerText) &&
      /Non contiene le registrazioni né le trascrizioni/.test(details.innerText));
  `, [transcriptNote, transcriptSource]));
  await checkLayout(transcriptSource);
  console.log("Mobile Chrome 390px: the transcript service determination opens by touch and is not presented as the recording or transcript.");
  await afterTranscriptAct();
  await request(`${session}/url`, "POST", { url: app + "/convocazioni/" });
  await until("Archive search after leaving the dated note", () => has(sessionsInput));

  const sessionsField = await request(`${session}/element`, "POST", {
    using: "css selector", value: sessionsInput,
  });
  const sessionsFieldId = sessionsField["element-6066-11e4-a52e-4f735466cecf"];
  assert.ok(sessionsFieldId);
  await request(`${session}/element/${sessionsFieldId}/value`, "POST", {
    text: "10 dicembre 2026 arti di strada",
  });
  const sessionsResultPath = "/convocazioni/albo-2026-289929-commissione-iv-2026-12-10";
  const sessionsResult = `#archivio-sedute a[href="${sessionsResultPath}"]`;
  await until("One archive result for date and topic", () => run(`
    return Boolean(document.querySelector(arguments[0])) &&
      document.querySelector('#archivio-sedute [role="status"]')?.textContent.includes("1 scheda trovata");
  `, [sessionsResult]));
  await tap(sessionsResult);
  await until("The result opens the correct scheduled session", async () =>
    new URL(await request(`${session}/url`)).pathname === sessionsResultPath &&
    await run(`return Boolean(document.querySelector("main h1")?.textContent.includes("IV Commissione")) &&
      document.documentElement.scrollWidth <= innerWidth + 1`));
  const returnToSessions = 'a[href^="/convocazioni?q="]';
  const restoredSearch = () => run(`
    return document.querySelector(arguments[0])?.value === "10 dicembre 2026 arti di strada" &&
      Boolean(document.querySelector(arguments[1]));
  `, [sessionsInput, sessionsResult]);
  await until("Detail offers a return link to the same results", () => has(returnToSessions));
  await checkLayout(returnToSessions);
  await tap(returnToSessions);
  await until("Explicit return restores the original result", restoredSearch);
  await tap(sessionsResult);
  await until("Second visit opens the same detail", async () =>
    new URL(await request(`${session}/url`)).pathname === sessionsResultPath);
  await request(`${session}/back`, "POST", {});
  await until("Browser Back restores the original search", restoredSearch);
  console.log("Mobile Chrome 390px: search visible at entry, correct detail, and both back paths restore the results.");

  // Search a retrospective sitting and distinguish the notice from the decisions and minutes.
  const julyQuery = "21 luglio 2026";
  const julyPath = "/convocazioni/albo-2026-2491-consiglio-comunale-2026-07-21";
  const julyResult = '#archivio-sedute a[href="' + julyPath + '"]';
  await request(session + "/url", "POST", { url: app + "/convocazioni/" });
  await until("July Council search input", () => has(sessionsInput));
  await checkLayout(sessionsInput);
  const julyField = await request(session + "/element", "POST", { using: "css selector", value: sessionsInput });
  const julyFieldId = julyField["element-6066-11e4-a52e-4f735466cecf"];
  assert.ok(julyFieldId, "Requires a searchable archive");
  await request(session + "/element/" + julyFieldId + "/value", "POST", { text: julyQuery });
  await until("The July Council entry is listed", () => has(julyResult));
  await tap(julyResult);
  await until("The July Council entry is held and has the separately sourced agenda", async () =>
    new URL(await request(session + "/url")).pathname === julyPath &&
      await run("const main = document.querySelector('main'); return Boolean(main?.querySelector('h1')?.innerText === 'Consiglio comunale' && main.innerText.includes('21 luglio 2026') && main.innerText.includes('Svolta') && main.innerText.includes('Delibere ufficiali controllate') && main.querySelector('#ordine-del-giorno ol')?.children.length === 4);"));
  const jumpToJulyDocuments = 'nav[aria-label="Sezioni della scheda"] a[href="#documenti-ufficiali"]';
  const julyAttachments = [
    "2026_2491_38_ALLEG", "2026_2492_7_ALLEG", "2026_2503_34_ALLEG", "2026_2504_12_ALLEG",
  ];
  await until("July shortcut shows only available content", () => run(
    "const nav = document.querySelector('nav[aria-label=\"Sezioni della scheda\"]'); return Boolean(nav?.querySelector('a[href=\"#documenti-ufficiali\"]')?.innerText.includes('Delibere (4)') && nav.querySelector('a[href=\"#ordine-del-giorno\"]') && nav.scrollWidth <= nav.clientWidth + 1 && nav.getBoundingClientRect().bottom <= innerHeight);"));
  const jumpToJulyAgenda = 'nav[aria-label="Sezioni della scheda"] a[href="#ordine-del-giorno"]';
  const noticeCopy = '#ordine-del-giorno a[href="https://www.delibo.it/api/documento/5Eu0Aj-byUOURwi2"]';
  await checkLayout(jumpToJulyAgenda);
  await tap(jumpToJulyAgenda);
  await until("July agenda has its source and separates the three times", () => run(`
    const agenda = document.querySelector("#ordine-del-giorno");
    const numbers = [...(agenda?.querySelectorAll("ol li") ?? [])].map(li => li.innerText.match(/[0-9]+(?=\\))/)?.[0]);
    return location.hash === "#ordine-del-giorno" && numbers.join(",") === "1839,2073,1719,485" &&
      Boolean(agenda?.innerText.includes("21 luglio, ore 11:00") &&
        agenda.innerText.includes("22 luglio, ore 12:00") &&
        agenda.innerText.includes("12:08 del 21 luglio") && agenda.innerText.includes("copia PDF su Delibo"));
  `));
  await checkLayout(noticeCopy);
  await checkLayout(jumpToJulyDocuments);
  await tap(jumpToJulyDocuments);
  await until("Four official acts are visible without expanding technical sources", () =>
    run("const docs = document.querySelector('#documenti-ufficiali'); const disclosure = document.querySelector('#fonti-limiti-v0'); return location.hash === '#documenti-ufficiali' && disclosure && !disclosure.open && arguments[0].every(id => [...(docs?.querySelectorAll('a') ?? [])].some(a => a.hostname === 'albo.tinnvision.cloud' && a.pathname === '/allegati/' + id && a.getClientRects().length));",
      [julyAttachments]));
  for (const id of julyAttachments) {
    await checkLayout('#documenti-ufficiali a[href*="' + id + '"]');
  }
  const julySources = "#fonti-limiti-v0";
  const julySummary = julySources + " > summary";
  await checkLayout(julySummary);
  await tap(julySummary);
  await until("Four official acts and the meeting-time caveat are readable", () =>
    run("const sources = document.querySelector(arguments[0]); const main = document.querySelector('main'); const links = [...main.querySelectorAll('a')].filter(a => a.getClientRects().length); return Boolean(sources?.open && sources.innerText.includes('12:08') && sources.innerText.includes('non è l’orario della convocazione') && arguments[1].every(id => links.some(a => a.hostname === 'albo.tinnvision.cloud' && a.pathname === '/allegati/' + id)) && !links.some(a => a.innerText.trim() === 'Copia archiviata'));",
      [julySources, julyAttachments]));
  await checkLayout(julySummary);
  await checkLayout(returnToSessions);
  await tap(returnToSessions);
  await until("Returning restores the July query and result", () => run(
    "return document.querySelector(arguments[0])?.value === arguments[1] && Boolean(document.querySelector(arguments[2]));",
    [sessionsInput, julyQuery, julyResult]));
  console.log("Mobile Chrome 390px: July Council search, ordered notice and its three separate times, four decision links, and return to the same result.");

  const parking = "#opendata-airport-parking";
  const chargingNotice = "#ricarica-domestica";
  assert.equal(await has(parking), false, "Parking guidance is scoped to the mobility theme");
  const chargingTime = await cdp("Page.addScriptToEvaluateOnNewDocument", {
    source: `if (location.pathname.startsWith("/opendata")) {
      const RealDate = Date;
      // Fixed before charging opens, and inside the Acquafredda Albo window.
      const fixed = RealDate.parse("2026-12-11T09:00:00+01:00");
      window.Date = class extends RealDate {
        constructor(...args) { super(...(args.length ? args : [fixed])); }
        static now() { return fixed; }
      };
    }`,
  });
  await request(`${session}/url`, "POST", { url: app + "/opendata/?tema=mobility-connections" });
  await until("National home-charging notice, with the verified window and its early closure caveat", () => run(`
    const notice = document.querySelector(arguments[0]);
    return Boolean(notice?.querySelector('time[datetime="2026-12-11T10:00:00+01:00"]') &&
      notice.querySelector('time[datetime="2027-01-31T12:00:00+01:00"]') &&
      notice.innerText.includes("può chiudere prima") &&
      notice.innerText.includes("Non riguarda le colonnine pubbliche"));
  `, [chargingNotice]));
  await checkLayout(`${chargingNotice} a[href="https://www.mimit.gov.it/it/incentivi/bonus-colonnine-domestiche"]`);
  await checkLayout(`${chargingNotice} a[href="https://www.invitalia.it/incentivi-e-strumenti/bonus-colonnine-domestiche"]`);
  console.log("Mobile Chrome 390px: dated national home-charging grant notice with caveats and reachable Ministry and Invitalia links.");
  await until("Airport parking guidance in Mobility", () =>
    run(`return Boolean(document.querySelector(arguments[0])?.innerText.includes("20 minuti gratuiti"))`, [parking]));
  const airportDataButton = "#opendata-open-lamezia-air-traffic-monthly";
  const tripHeading = "#opendata-travel-information";
  await checkLayout(airportDataButton);
  assert.equal(await run(`
    const data = document.querySelector(arguments[0]);
    const trip = document.querySelector(arguments[1]);
    const rect = data.getBoundingClientRect();
    const themes = document.querySelector('[aria-label="Filtri per tema Open Data"]');
    return rect.top >= 0 && rect.top + 44 <= innerHeight &&
      Boolean(data.compareDocumentPosition(themes) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      Boolean(data.compareDocumentPosition(trip) & Node.DOCUMENT_POSITION_FOLLOWING);
  `, [airportDataButton, tripHeading]), true, "Airport data must be reachable within the first mobile viewport, before trip notices");
  await tap(airportDataButton);
  await until("Airport data detail from Mobility", async () =>
    new URL(await request(`${session}/url`)).searchParams.get("dataset") === "lamezia-air-traffic-monthly" &&
      await has("#opendata-dataset-navigation"));
  await tap("#opendata-dataset-navigation button");
  await until("Return to the Mobility airport control and retained trip information", async () =>
    new URL(await request(`${session}/url`)).search === "?tema=mobility-connections" &&
      await run("return document.activeElement?.matches(arguments[0]) && Boolean(document.querySelector(arguments[1]))",
        [airportDataButton, tripHeading]));
  console.log("Mobile Chrome 390px: open the airport data from the first Mobility viewport, then return to the same control and keep travel notices.");
  const regionalRailSample = 'section[aria-labelledby="opendata-regional-rail-sample"]';
  await until("The historical station sample is visible", () => has(regionalRailSample));
  await checkLayout(`${regionalRailSample} a`);
  assert.equal(await run(`
    const sample = document.querySelector(arguments[0]);
    const rfi = document.querySelector('section[aria-labelledby="opendata-rail-reference"]');
    const values = [...sample.querySelectorAll("dd")].map((dd) => dd.textContent.trim());
    return values.join(" / ") === "2.053 / 445 / 80,4" &&
      sample.innerText.includes("novembre 2023") && sample.innerText.includes("non misura il traffico attuale") &&
      rfi.innerText.includes("2025") && !rfi.contains(sample);
  `, [regionalRailSample]), true, "Historical volumes and RFI estimates must be distinct");
  console.log("Mobile Chrome 390px: the three historical regional station volumes have a separate, reachable source link.");
  const travelJump = 'a[href="#opendata-travel-information"]';
  await checkLayout(travelJump);
  assert.equal(await run(`
    const link = document.querySelector(arguments[0]);
    const themes = document.querySelector('[aria-label="Filtri per tema Open Data"]');
    return Boolean(link && themes && link.compareDocumentPosition(themes) & Node.DOCUMENT_POSITION_FOLLOWING);
  `, [travelJump]), true, "The travel jump must precede the theme selectors");
  await tap(travelJump);
  const atTravelHeading = () => run(`
    const heading = document.querySelector(arguments[0])?.getBoundingClientRect();
    const nav = document.querySelector("header")?.getBoundingClientRect();
    return Boolean(location.hash === arguments[0] && heading && nav &&
      heading.top >= nav.bottom && heading.bottom < innerHeight / 2 && scrollY > 0);
  `, [tripHeading]);
  await until("A tap lands on the travel heading below the sticky navigation", atTravelHeading);
  console.log("Mobile Chrome 390px: one tap skips from the Mobility datasets to travel notices and avoids the sticky navigation.");
  const shuttleTickets = 'ul[aria-label="Biglietti della navetta 90"]';
  await until("Both Linea 90 ticket options are reachable", () => has(shuttleTickets));
  for (const url of [
    "https://www.lameziamultiservizi.it/trasporti/biglietti-ed-abbonamenti/",
    "https://www.trenitalia.com/it/regionale/collegamenti-regionale/lamezia-airlink.html",
  ]) {
    await checkLayout(`${shuttleTickets} a[href="${url}"]`);
  }
  assert.equal(await run(`
    const tickets = document.querySelector(arguments[0]);
    const [single, combined] = Array.from(tickets.children);
    const timetable = tickets.previousElementSibling;
    const rail = tickets.nextElementSibling;
    return timetable.textContent.includes("Orari navetta 90") &&
      single.innerText.includes("edicola/tabacchi") && single.innerText.includes("MooneyGo") &&
      single.innerText.includes("attivalo prima di salire") &&
      combined.innerText.includes("Lamezia Terme Aeroporto") &&
      combined.innerText.includes("della sola navetta") &&
      rail.textContent.includes("Treni e bus sostitutivi");
  `, [shuttleTickets]), true, "Keep timetable first, then distinguish shuttle-only and combined tickets");
  console.log("Mobile Chrome 390px: two official touch links clarify how to buy Linea 90 tickets.");
  for (const url of [
    "https://sacal.it/it/services/parcheggio-lamezia-terme/",
    "https://www.apcoa.it/sosta-breve/sedi/lamezia-terme-airport",
    "https://pagatransiti.lamezia.apcoa.it/it/",
  ]) {
    await checkLayout(`${parking} a[href="${url}"]`);
  }
  console.log("Mobile Chrome 390px: Mobility parking guidance has three reachable official touch links and no horizontal overflow.");
  const roadWorks = "#opendata-acquafredda-road-works";
  await until("Acquafredda documented works are reachable", () => has(roadWorks + " summary"));
  await checkLayout(roadWorks + " summary");
  await tap(roadWorks + " summary");
  await until("Acquafredda document drawer opens", () => has(roadWorks + "[open] a"));
  await checkLayout(roadWorks + " a");
  assert.equal(await run(`
    const panel = document.querySelector(arguments[0]);
    const link = panel.querySelector("a");
    const temporary = Array.from(document.querySelectorAll("h3")).find(heading => heading.innerText === "Viabilità temporanea");
    return panel.innerText.includes("Non è un avviso sulla circolazione attuale") &&
      link.href.endsWith("/292392?p_p_state=pop_up") && !temporary?.parentElement.contains(panel);
  `, [roadWorks]), true, "The works record must distinguish construction completion from road conditions");
  console.log("Mobile Chrome 390px: Acquafredda works resolution is reachable and distinct from live road restrictions.");

  const germaneto = 'section[aria-labelledby="opendata-germaneto"]';
  await until("The Germaneto interchange is described without a guaranteed connection", () => run(`
    const item = document.querySelector(arguments[0]);
    return Boolean(item?.querySelector('time[datetime="2026-12-09"]') &&
      item.innerText.includes("Catanzaro RFI (non Catanzaro Lido)") &&
      item.innerText.includes("nei giorni feriali") &&
      item.innerText.includes("non garantisce la coincidenza"));
  `, [germaneto]));
  for (const host of ["rfi.it/ArriviPartenze/", "ferroviedellacalabria.it/file/orari/", "regione.calabria.it/metropolitana-di-catanzaro"]) {
    await checkLayout(`${germaneto} a[href*="${host}"]`);
  }
  console.log("Mobile Chrome 390px: Germaneto rail information, connection caveat and three reachable official sources.");

  const intercityHoliday = 'section[aria-labelledby="opendata-intercity-holidays"]';
  await until("The holiday Intercity operator calendar has separate directions", () => run(`
    const notice = document.querySelector(arguments[0]);
    return Boolean(notice?.innerText.includes("IC 539 verso Reggio Calabria") &&
      notice.innerText.includes("IC 538 verso Roma Termini") &&
      notice.innerText.includes("giorni alterni") &&
      !notice.innerText.includes("525 e 526"));
  `, [intercityHoliday]));
  await checkLayout(`${intercityHoliday} a[href="https://www.trenitalia.com/it/intercity/collegamenti/intercity-roma-calabria.html"]`);
  await checkLayout(`${intercityHoliday} a[href="https://www.trenitalia.com/it.html"]`);
  console.log("Mobile Chrome 390px: holiday Intercity directions and two reachable operator links.");

  const railShortcuts = 'ul[aria-label="Orari ferroviari e avvisi ufficiali"]';
  await until("Date-based train search precedes the Paola works and is distinct from live departures", () => run(`
    const shortcuts = document.querySelector(arguments[0]);
    const work = document.querySelector('[aria-labelledby="opendata-paola-rail-works"]');
    const links = Array.from(shortcuts?.querySelectorAll('a') ?? []);
    return Boolean(innerWidth === 390 && links.length === 3 && work &&
      (shortcuts.compareDocumentPosition(work) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      links[0].textContent.includes("Cerca un treno per data") &&
      links[1].textContent.includes("Partenze in tempo reale da Lamezia Centrale") &&
      links[1].href.includes("PlaceId=75"));
  `, [railShortcuts]));
  await checkLayout(railShortcuts + ' a[href="https://www.trenitalia.com/it.html"]');
  await checkLayout(railShortcuts + ' a[href*="PlaceId=75"]');
  console.log("Mobile Chrome 390px: direct official plan-by-date and live rail-board links appear before the local works.");

  const paolaWorks = 'section[aria-labelledby="opendata-paola-rail-works"]';
  await until("The Paola replacement-bus notice shows the exact transfer stop and works dates", () => run(`
    const notice = document.querySelector(arguments[0]);
    return Boolean(notice?.querySelector('time[datetime="2026-12-13"]') &&
      notice.querySelector('time[datetime="2027-01-27"]') &&
      notice.innerText.includes("via Nuova del Porto") &&
      notice.innerText.includes("Capitaneria di Porto") &&
      notice.innerText.includes("circa 200 m dalla stazione"));
  `, [paolaWorks]));
  await checkLayout(`${paolaWorks} a[href="https://www.rfi.it/it/news-e-media/infomobilita/avvisi/2026/12/13/linea-paola---cosenza-.html"]`);
  await checkLayout(`${paolaWorks} a[href="https://www.trenitalia.com/it.html"]`);
  await checkLayout(`${paolaWorks} a[href="https://web.ferroviedellacalabria.it/file/orari/sacal-cosenza.pdf"]`);
  assert.equal(await run(`
    const text = document.querySelector(arguments[0]).innerText;
    return text.includes("Parti dall’aeroporto di Lamezia?") &&
      text.includes("senza cambio a Paola") && text.includes("Controlla il giorno e la fermata");
  `, [paolaWorks]), true, "The airport alternative and transfer at Paola remain distinct");
  console.log("Mobile Chrome 390px: Paola–Cosenza replacement bus dates, transfer stop and reachable source links.");
  console.log("Mobile Chrome 390px: distinct airport departure option and official timetable.");

  const terminalWorks = 'section[aria-labelledby="opendata-airport-terminal-works"]';
  await until("One dated and sourced terminal contract, not a start or payment", () => run(`
    const item = document.querySelector(arguments[0]);
    const services = document.querySelector('[aria-labelledby="opendata-travel-information"]');
    return Boolean(item?.querySelector('time[datetime="2026-12-03"]') &&
      item.innerText.includes("60.878.340,87 €") &&
      item.innerText.includes("BA106C088B") &&
      item.innerText.includes("Non è un importo già pagato") &&
      item.querySelector('time[datetime="2026-12-10"]') &&
      item.innerText.includes("ha indicato fine dicembre") &&
      item.innerText.includes("è una previsione, non un avvio verificato") &&
      item.innerText.includes("La consegna dei lavori non è verificata") &&
      item.innerText.includes("Accessi e parcheggi sono un appalto separato") &&
      services && !services.contains(item));
  `, [terminalWorks]));
  await checkLayout(`${terminalWorks} a[href*="codice=G02116"]`);
  await checkLayout(`${terminalWorks} a[href$="#page=7"]`);
  await checkLayout(`${terminalWorks} a[href*="ansa.it/amp/calabria/"]`);
  console.log("Mobile Chrome 390px: one sourced terminal contract, amount before VAT, and no claim of payment, start or opening.");

  const tourismProject = 'section[aria-labelledby="opendata-airport-tourism-project"]';
  await until("A separate regional airport project, not a confirmed passenger service", () => run(`
    const item = document.querySelector(arguments[0]);
    const services = document.querySelector('[aria-labelledby="opendata-travel-information"]');
    return Boolean(item?.querySelector('time[datetime="2026-12-04"]') &&
      item.innerText.toLocaleLowerCase("it-IT").includes("schema approvato") &&
      item.innerText.includes("non conferma l’apertura o gli orari") &&
      item.innerText.includes("Non è l’ufficio informazioni passeggeri di SACAL") &&
      services && !services.contains(item));
  `, [tourismProject]));
  await checkLayout(`${tourismProject} a[href="https://www.regione.calabria.it/wp-content/uploads/2026/12/20261204-21199-Sacal-Decreto-rettifica.pdf#page=4"]`);
  console.log("Mobile Chrome 390px: the airport tourism-desk contract draft is source-linked and separate from verified travel services.");

  // Enter from another document so Chrome must resolve the fragment on a lazy mount.
  await request(`${session}/url`, "POST", { url: app + "/" });
  await request(`${session}/url`, "POST", { url: app + "/opendata/?tema=mobility-connections#ricarica-domestica" });
  await cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: chargingTime.identifier });
  await until("A direct home-charging link lands below the sticky navigation", () => run(`
    const notice = document.querySelector(arguments[0]);
    const heading = notice?.querySelector("h2")?.getBoundingClientRect();
    const nav = document.querySelector("header")?.getBoundingClientRect();
    return Boolean(location.hash === arguments[0] && heading && nav &&
      heading.top >= nav.bottom && heading.bottom < innerHeight / 2 && scrollY > 0);
  `, [chargingNotice]));
  console.log("Mobile Chrome 390px: a direct home-charging link lands on the heading without scrolling.");
  await request(`${session}/url`, "POST", { url: app + "/" });
  await request(`${session}/url`, "POST", { url: app + "/opendata/?tema=mobility-connections#opendata-travel-information" });
  await until("A shared Mobility travel link lands after the lazy view renders", atTravelHeading);
  await tap('#opendata-back-to-topics');
  await until("Leaving Mobility removes the travel fragment", () => run(
    "return !location.hash && !new URLSearchParams(location.search).has('tema')"));
  console.log("Mobile Chrome 390px: a shared travel link lands on the heading, and leaving Mobility removes its fragment.");

  const terminalJump = 'nav[aria-label="Scorciatoie Mobilità"] a[href="#opendata-airport-terminal-works"]';
  const atTerminalHeading = () => run(`
    const heading = document.getElementById("opendata-airport-terminal-works")?.getBoundingClientRect();
    const nav = document.querySelector("header")?.getBoundingClientRect();
    return Boolean(location.hash === "#opendata-airport-terminal-works" && heading && nav &&
      heading.top >= nav.bottom && heading.bottom < innerHeight / 2 && scrollY > 0);
  `);
  await request(`${session}/url`, "POST", { url: app + "/opendata/?tema=mobility-connections" });
  await until("Mobility terminal shortcut has rendered", () => has(terminalJump));
  await checkLayout(terminalJump);
  await tap(terminalJump);
  await until("The Mobility terminal shortcut reaches its heading", atTerminalHeading);
  await request(`${session}/url`, "POST", { url: app + "/" });
  await request(`${session}/url`, "POST", { url: app + "/opendata/?tema=mobility-connections#opendata-airport-terminal-works" });
  await until("A cold Mobility terminal link reaches its heading", atTerminalHeading);
  await tap('#opendata-back-to-topics');
  await until("Leaving Mobility removes the terminal fragment", () => run(
    "return !location.hash && !new URLSearchParams(location.search).has('tema')"));
  console.log("Mobile Chrome 390px: terminal shortcut and shared URL land below the header; leaving Mobility clears the fragment.");
  const prtJump='nav[aria-label="Scorciatoie Mobilità"] a[href="#opendata-regional-transport-plan"]';
  const atPrtHeading = () => run(`
    const heading=document.getElementById("opendata-regional-transport-plan")?.getBoundingClientRect();
    const nav=document.querySelector("header")?.getBoundingClientRect();
    return Boolean(location.hash==="#opendata-regional-transport-plan" && heading && nav && heading.top>=nav.bottom && heading.bottom<innerHeight/2 && scrollY>0);
  `);
  await request(`${session}/url`, "POST", { url: app + "/opendata/?tema=mobility-connections" });
  await until("Mobility regional plan shortcut has rendered", () => has(prtJump));
  await checkLayout(prtJump); await tap(prtJump);
  await until("Regional plan shortcut reaches its heading", atPrtHeading);
  await request(`${session}/url`, "POST", { url: app + "/" });
  await request(`${session}/url`, "POST", { url: app + "/opendata/?tema=mobility-connections#opendata-regional-transport-plan" });
  await until("Cold shared regional plan link reaches heading", atPrtHeading);
  const prt='section[aria-labelledby="opendata-regional-transport-plan"]';
  await until("Approved plan distinctions and exact source rows", () => run(`
    const item=document.querySelector(arguments[0]);
    return item && item.querySelectorAll('[data-prt-id]').length===7 && item.innerText.includes("30 novembre 2026") && item.innerText.includes("Non attestano finanziamento") && item.innerText.includes("non nuovi orari o cantieri avviati");
  `,[prt]));
  await checkLayout(prt + ' a[href*="deliberazione%20C.R."]');
  await checkLayout(prt + ' a[href$="#page=20"]');
  const pgtu='section[aria-labelledby="municipal-traffic-plan"]';
  await until("Municipal PGTU public consultation is distinct from regional approval",()=>run(`
    const card=document.querySelector(arguments[0]);
    const day = new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Rome",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
    const current = day >= "2027-01-02" && day <= "2027-02-01";
    return Boolean(card && card.innerText.includes("oltre 450 questionari compilati") && card.innerText.includes("19 marzo 2026") && card.innerText.includes(current ? "nessun atto di adozione o approvazione successiva verificato" : "il controllo datato va rinnovato") && card.querySelectorAll('a').length===2);
  `,[pgtu]));
  await checkLayout(pgtu+' a[href$="/1968862"]');
  await checkLayout(pgtu+' a[href$="/161099"]');
  console.log("Mobile Chrome 390px: verified separate local PGTU stage, closed consultation and two 44px official links.");
  await tap('#opendata-back-to-topics');
  await until("Leaving Mobility removes the plan fragment", () => run("return !location.hash && !new URLSearchParams(location.search).has('tema')"));
  console.log("Mobile Chrome 390px: regional plan source stages, seven rows, 44px links and direct/shortcut navigation verified.");

  await request(`${session}/url`, "POST", { url: app + "/" });
  const atMobilityFragment = fragment => run(`
    const heading=document.getElementById(arguments[0])?.getBoundingClientRect();
    const header=document.querySelector("header")?.getBoundingClientRect();
    return Boolean(location.hash==="#"+arguments[0] && new URLSearchParams(location.search).get("tema")==="mobility-connections" && heading && header && heading.top>=header.bottom && heading.bottom<innerHeight/2 && scrollY>0);
  `,[fragment]);
  // Use the actually mounted global search (mobile bar). The first search
  // starts on Home; the next two are hash-only changes on the same SPA route.
  for(const [query,fragment] of [["PGTU","municipal-traffic-plan"],["CIS Volare","opendata-airport-terminal-works"],["PRT","opendata-regional-transport-plan"]]) {
    await until("Search button ready for "+query,()=>run(`
      const button=document.querySelector(arguments[0]);
      const rect=button?.getBoundingClientRect();
      const hit=rect && document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
      return Boolean(button && document.querySelector("main h1") && !document.querySelector('[role="dialog"]') && !button.closest('[inert]') && hit && button.contains(hit));
    `,[trigger]));
    await checkLayout(trigger); await tap(trigger);
    await until("Mobility global search field for "+query,()=>has(input));
    const field=await request(`${session}/element`,"POST",{using:"css selector",value:input});
    await request(`${session}/element/${field["element-6066-11e4-a52e-4f735466cecf"]}/value`,"POST",{text:query});
    const target=`[role="option"][data-value="section:/opendata?tema=mobility-connections#${fragment}"]`;
    await until("Specific transport result "+query,()=>has(target)); await checkLayout(target); await tap(target);
    await until("Search lands on "+fragment,async()=>await atMobilityFragment(fragment) && !(await has(input)));
    console.log("Mobile transport search reached "+query+" / "+fragment);
  }
  console.log("Mobile Chrome 390px: global PGTU search from Home, same-page CIS Volare and PRT search links reveal exact distinct headings.");

  await request(`${session}/url`, "POST", { url: app + "/" });
  const demographicPath="/opendata?tema=population-society&dataset=lamezia-demographic-trend";
  for(const [query,fragment] of [["paese di nascita","paese-nascita"],["cittadinanza straniera","cittadinanza"],["nati all’estero","paese-nascita"]]) {
    await until("Demographic global search ready for "+query,()=>run(`
      const button=document.querySelector(arguments[0]);const rect=button?.getBoundingClientRect();
      const hit=rect && document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
      return Boolean(button && document.querySelector("main h1") && !document.querySelector('[role="dialog"]') && !button.closest('[inert]') && hit && button.contains(hit));
    `,[trigger]));
    await checkLayout(trigger);await tap(trigger);
    await until("Demographic search input",()=>has(input));
    const field=await request(`${session}/element`,"POST",{using:"css selector",value:input});
    await request(`${session}/element/${field["element-6066-11e4-a52e-4f735466cecf"]}/value`,"POST",{text:query});
    const target=`[role="option"][data-value="section:${demographicPath}#${fragment}"]`;
    await until("Exact demographic search result "+query,()=>has(target));await checkLayout(target);await tap(target);
    await until("Demographic search lands on "+fragment,()=>run(`
      const target=document.getElementById(arguments[0]);const heading=target?.querySelector("h2,h3")?.getBoundingClientRect();
      const header=document.querySelector("header")?.getBoundingClientRect();
      return Boolean(location.hash==="#"+arguments[0] && new URLSearchParams(location.search).get("dataset")==="lamezia-demographic-trend" && heading && header && heading.top>=header.bottom && heading.bottom<innerHeight/2 && !document.querySelector('[role="dialog"]'));
    `,[fragment]));
  }
  console.log("Mobile Chrome 390px: global demographic searches reach birthplace and citizenship exactly from Home and switch between the two without confusing them.");

  await request(`${session}/url`, "POST", { url: app + "/" });
  const wastePath="/opendata?tema=climate-territory";
  for(const [query,fragment] of [["confronto raccolta differenziata","waste-territorial-comparison"],["catasto ISPRA","waste-collection-data"],["isola ecologica","waste-recycling-centre"]]) {
    await until("Waste global search ready for "+query,()=>run(`
      const button=document.querySelector(arguments[0]);const rect=button?.getBoundingClientRect();
      const hit=rect && document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
      return Boolean(button && document.querySelector("main h1") && !document.querySelector('[role="dialog"]') && !button.closest('[inert]') && hit && button.contains(hit));
    `,[trigger]));
    await checkLayout(trigger);await tap(trigger);
    await until("Waste search input",()=>has(input));
    const field=await request(`${session}/element`,"POST",{using:"css selector",value:input});
    await request(`${session}/element/${field["element-6066-11e4-a52e-4f735466cecf"]}/value`,"POST",{text:query});
    const target=`[role="option"][data-value="section:${wastePath}#${fragment}"]`;
    await until("Exact waste search result "+query,()=>has(target));await checkLayout(target);await tap(target);
    await until("Waste search lands on "+fragment,()=>run(`
      const heading=document.getElementById(arguments[0])?.getBoundingClientRect();
      const header=document.querySelector("header")?.getBoundingClientRect();
      return Boolean(location.hash==="#"+arguments[0] && new URLSearchParams(location.search).get("tema")==="climate-territory" && heading && header && heading.top>=header.bottom && heading.bottom<innerHeight/2 && !document.querySelector('[role="dialog"]'));
    `,[fragment]));
  }
  console.log("Mobile Chrome 390px: waste comparison, municipal statistics and recycling centre found from Home and same-page global search.");

  // The research shortcut must also restore a filtered archive where the
  // section is unmounted, without initiating a file download.
  await request(`${session}/url`, "POST", {url:app+"/"});
  const homeIdentity = '.home-origin a[href="/chi-siamo"]';
  await until("Independent project identity before the municipal cards",()=>has(homeIdentity));
  await checkLayout(homeIdentity);
  assert.equal(await run(`
    const link=document.querySelector(arguments[0]);
    const week=document.querySelector("#home-week");
    const official=document.querySelector("#home-comune");
    const r=link.getBoundingClientRect();
    return link.textContent.includes("indipendente dal Comune") &&
      Boolean(link.compareDocumentPosition(week)&Node.DOCUMENT_POSITION_FOLLOWING) &&
      Boolean(link.compareDocumentPosition(official)&Node.DOCUMENT_POSITION_FOLLOWING) &&
      r.top>=0 && r.bottom<=innerHeight;
  `,[homeIdentity]),true,"Identity must be visible on entry before municipal information");
  await tap(homeIdentity);
  await until("Project identity opens directly",async()=>new URL(await request(session+"/url")).pathname.replace(/\/$/,"")==="/chi-siamo");
  await request(`${session}/url`, "POST", {url:app+"/"});
  console.log("Mobile Chrome 390px: independent identity visible on entry, before municipal information, direct one-tap link.");
  for(const [index,query] of ["pacchetti di ricerca","dati per la ricerca"].entries()) {
    await until("Research global search ready",()=>run(`
      const button=document.querySelector(arguments[0]);const rect=button?.getBoundingClientRect();
      const hit=rect && document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
      return Boolean(button && document.querySelector("main h1") && !document.querySelector('[role="dialog"]') && !button.closest('[inert]') && hit && button.contains(hit));
    `,[trigger]));
    await checkLayout(trigger);await tap(trigger);
    await until("Research search input",()=>has(input));
    const field=await request(`${session}/element`,"POST",{using:"css selector",value:input});
    await request(`${session}/element/${field["element-6066-11e4-a52e-4f735466cecf"]}/value`,"POST",{text:query});
    const result='[role="option"][data-value="section:/opendata#ricerca"]';
    await until("Exact research packages entry",()=>has(result));
    await checkLayout(result);await tap(result);
    await until("Research packages visible after global search",()=>run(`
      const heading=document.getElementById("ricerca-title")?.getBoundingClientRect();
      const header=document.querySelector("header")?.getBoundingClientRect();
      const region=document.getElementById("ricerca");
      return Boolean(location.hash==="#ricerca" && !location.search && heading && header && heading.top>=header.bottom && heading.bottom<innerHeight/2 && region?.querySelectorAll('a[download]').length===12 && !document.querySelector('[role="dialog"]'));
    `));
    if(index===0){
      const formatGroup='[aria-label="Formato di download"]';
      const position=await run(`return [...document.querySelectorAll(arguments[0]+" button")].findIndex(x=>x.textContent.trim()==="CSV")+1`,[formatGroup]);
      assert.ok(position>1);
      const csvButton=formatGroup+` button:nth-of-type(${position})`;
      await tap(csvButton);
      await until("Research section hidden by local CSV filter",()=>run(`return !document.getElementById("ricerca") && document.querySelector(arguments[0])?.getAttribute("aria-pressed")==="true"`,[csvButton]));
    }
  }
  console.log("Mobile Chrome 390px: research packages found from Home and restored from a filtered Open Data archive without automatic download.");
  const archiveButton = "#edizioni-ricerca > button";
  await until("Research editions disclosure",()=>has(archiveButton));
  await checkLayout(archiveButton);
  assert.equal(await run(`return document.querySelector(arguments[0]).getAttribute("aria-expanded")`,[archiveButton]),"false");
  // The archive is far below the global-search anchor. Verify the actual hit
  // target after scrolling; report the expanded state separately from link QA.
  await run(`document.querySelector(arguments[0]).scrollIntoView({block:"center",behavior:"instant"})`,[archiveButton]);
  await until("Research editions disclosure is unobstructed",()=>run(`
    const control=document.querySelector(arguments[0]);
    const r=control.getBoundingClientRect();
    return control.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  `,[archiveButton]));
  await tap(archiveButton);
  await until("Research editions disclosure opens after one tap",()=>run(`
    return document.querySelector(arguments[0]).getAttribute("aria-expanded")==="true";
  `,[archiveButton]));
  await until("Retained research catalogue has loaded",()=>run(`
    return (document.querySelector("#edizioni-ricerca-lista ul")?.children.length??0)>=4;
  `));
  const archiveLayout=await run(`
    const rows=[...document.querySelector("#edizioni-ricerca-lista ul").children];
    return {viewport:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,
      rows:rows.map(row=>({downloads:row.querySelectorAll("a[download]").length,links:[...row.querySelectorAll("a")].map(a=>({
        pathname:new URL(a.href).pathname,height:a.getBoundingClientRect().height,left:a.getBoundingClientRect().left,right:a.getBoundingClientRect().right
      }))}))};
  `);
  assert.equal(archiveLayout.viewport,390);
  assert.ok(archiveLayout.overflow<=1,JSON.stringify(archiveLayout));
  for(const row of archiveLayout.rows){
    assert.equal(row.downloads,3,JSON.stringify(row));
    assert.equal(row.links.length,4,JSON.stringify(row));
    for(const a of row.links) {
      assert.match(a.pathname,new RegExp("^/ricerca/edizioni/[a-z0-9-]+/[a-f0-9]{64}/"),JSON.stringify(a));
      assert.ok(a.height>=44 && a.left>=0 && a.right<=archiveLayout.viewport+1,JSON.stringify(a));
    }
  }
  await tap(archiveButton);
  await until("Research archive collapses after one tap",()=>run(`return document.querySelector(arguments[0]).getAttribute("aria-expanded")==="false" && document.querySelector("#edizioni-ricerca-lista").hidden`,[archiveButton]));
  console.log("Mobile Chrome 390px: retained research editions, four links per edition, touch controls and no horizontal spill.");


  // Keep the published Dec 9–11 example reproducible after those dates.
  const clock = await cdp("Page.addScriptToEvaluateOnNewDocument", {
    source: 'if (location.pathname.startsWith("/esplora/decisioni")) Date.now = () => Date.parse("2026-12-07T12:00:00+01:00");',
  });
  const sharedMeetingPath = "/convocazioni/albo-2026-289929-commissione-iv-2026-12-09";
  const sharedMeeting = `section[aria-labelledby="home-upcoming-sessions"] a[href="${sharedMeetingPath}"]`;
  await request(`${session}/url`, "POST", { url: app + "/esplora/decisioni/" });
  await until("Shared official notice is not presented as a per-date agenda", () => run(`
    const link = document.querySelector(arguments[0]);
    return Boolean(link?.innerText.includes("L’avviso riguarda più date") &&
      !link.innerText.includes("Ordine del giorno (primo punto)"));
  `, [sharedMeeting]));
  await cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: clock.identifier });
  await checkLayout(sharedMeeting);
  await tap(sharedMeeting);
  await until("Open the matching session with the official agenda", async () =>
    new URL(await request(`${session}/url`)).pathname === sharedMeetingPath &&
      await run('return Boolean(document.querySelector("main h1")?.textContent.includes("IV Commissione"))'));
  console.log("Mobile Chrome 390px: a notice covering multiple dates links to the correct session without attributing agenda items to that date.");

  for (const day of ["10", "11"]) {
    const viMeetingPath = `/convocazioni/albo-2026-290179-commissione-vi-2026-12-${day}`;
    const viMeeting = `#archivio-sedute a[href="${viMeetingPath}"]`;
    await request(`${session}/url`, "POST", { url: app + "/convocazioni/#archivio-sedute" });
    // The archive shows the latest cards until filtered. Search rather than assuming a card's position.
    await until("Reviewed archive search is available", () => has(sessionsInput));
    const viSearch = await request(`${session}/element`, "POST", {
      using: "css selector", value: sessionsInput,
    });
    const viSearchId = viSearch["element-6066-11e4-a52e-4f735466cecf"];
    assert.ok(viSearchId, "Requires a searchable reviewed archive");
    await request(`${session}/element/${viSearchId}/value`, "POST", {
      text: `${day} dicembre 2026 infrastrutture di ricarica`,
    });
    await until(`One tappable VI Commission card for December ${day}`, () => run(`
      const card = document.querySelector(arguments[0])?.closest('[data-testid="council-session-summary"]');
      return Boolean(card?.querySelectorAll("a, button").length === 1 && innerWidth === 390 &&
        document.documentElement.scrollWidth <= innerWidth + 1);
    `, [viMeeting]));
    await tap(viMeeting);
    await until(`Correct VI Commission agenda for December ${day}`, async () =>
      new URL(await request(`${session}/url`)).pathname === viMeetingPath &&
      await run(`
        const main = document.querySelector("main");
        return Boolean(main?.querySelector("h1")?.textContent.includes("VI Commissione") &&
          main.innerText.includes(arguments[0] + " dicembre 2026 alle ore 10:00") &&
          main.innerText.includes("infrastrutture di ricarica per veicoli elettrici") &&
          main.querySelector('a[href*="id=748650"]') &&
          !Array.from(main.querySelectorAll("a")).some(link => link.textContent.trim() === "Copia archiviata") &&
          innerWidth === 390 && document.documentElement.scrollWidth <= innerWidth + 1);
      `, [day]));
  }
  console.log("Mobile Chrome 390px: both VI Commission notices open the correct agenda and distinguish the official source from an archived copy.");

  const shareMeeting = "#seduta-copy-link";
  await checkLayout(shareMeeting);
  await cdp("Browser.grantPermissions", { origin: app, permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"] });
  await tap(shareMeeting);
  await until("Successful commission link feedback", () => run(
    'return [...document.querySelectorAll("[role=status]")].some(el => el.textContent.trim() === "Link copiato.")',
  ));
  const sharedViUrl = await request(`${session}/execute/async`, "POST", { script: `
    const done = arguments[arguments.length - 1];
    navigator.clipboard.readText().then(done).catch(() => done(null));
  `, args: [] });
  assert.equal(sharedViUrl, app + "/convocazioni/albo-2026-290179-commissione-vi-2026-12-11");
  await cdp("Browser.resetPermissions", {});
  assert.equal(await run(`
    return [...document.querySelectorAll("a")].some(a => a.textContent.trim() === "Torna ai risultati" &&
      new URLSearchParams(a.search).get("q")?.includes("infrastrutture di ricarica"));
  `), true, "Copying the detail must not discard the archive search");
  await request(`${session}/url`, "POST", { url: app + "/" });
  await request(`${session}/url`, "POST", { url: sharedViUrl });
  await until("The shared link reopens the same independent agenda", () => run(`
    const main = document.querySelector("main");
    return Boolean(main?.querySelector("h1")?.textContent.includes("VI Commissione") &&
      main.innerText.includes("11 dicembre 2026 alle ore 10:00") &&
      [...main.querySelectorAll("a")].some(a => a.textContent.trim() === "Torna alle convocazioni"));
  `));
  console.log("Mobile Chrome 390px: copy and reopen the correct official-source-linked commission agenda without sharing the archive search.");

  await request(`${session}/url`, "POST", { url: app + "/albo/" });
  const decisionsFilter = '[aria-label="Tipo di atto"] button:nth-of-type(2)';
  await until("Albo filter control", () => has(filtersToggle));
  await tap(filtersToggle);
  await until("Kinds of act are one tap away", () => has(decisionsFilter));
  await checkLayout(decisionsFilter);
  await tap(decisionsFilter);
  await until("Only the decisions stay in the list", () => run(`
    return new URLSearchParams(location.search).get("tipo") === "deliberazioni" &&
      document.querySelectorAll(".register-entry").length > 0 &&
      [...document.querySelectorAll(".register-entry")].slice(0, 5).every(row => row.textContent.includes("Delibera"));
  `));
  await tap(alboRow);
  const decisionLink = '.acts-links a[href^="/delibere/albo-"]';
  await until("The act has its own screen, linked to the decision", async () =>
    /^\/albo\/albo-20\d\d-\d+$/.test(new URL(await request(`${session}/url`)).pathname) &&
      await has(decisionLink));
  assert.equal(await run(`return /scadenz/i.test(document.querySelector("main").innerText)`), false, "The Albo shows no deadline");
  await checkLayout(decisionLink);
  await tap(decisionLink);
  await until("The decision has its own screen, linked back to the Albo", () => run(`
    return location.pathname.startsWith("/delibere/albo-") &&
      Boolean(document.querySelector('.acts-links a[href^="/albo/albo-"]'));
  `));
  await request(`${session}/back`, "POST", {});
  await until("Back to the act", () => has(decisionLink));
  await request(`${session}/back`, "POST", {});
  await until("Back to the filtered Albo", () => run(`
    return new URLSearchParams(location.search).get("tipo") === "deliberazioni" &&
      Boolean(document.querySelector(arguments[0]));
  `, [alboRow]));
  console.log("Mobile Chrome 390px: from the Albo to one act, to its decision and back to the same filter.");

  await request(`${session}/url`, "POST", { url: app + "/delibere" });
  const latestDecision = '.acts-latest a[href^="/delibere/"]';
  const decisionSearch = '.decisions-bar button[aria-label="Cerca"]';
  await until("Latest decision and search control in the first screen", () => run(`
    const row = document.querySelector(arguments[0])?.getBoundingClientRect();
    const search = document.querySelector(arguments[1])?.getBoundingClientRect();
    return Boolean(row && search) && row.bottom <= innerHeight && search.bottom <= row.top;
  `, [latestDecision, decisionSearch]));
  await checkLayout(latestDecision);
  await checkLayout(decisionSearch);
  await tap(decisionSearch);
  await until("Delibere search opens", () => run('return document.querySelector("#decision-search input")?.getBoundingClientRect().height >= 44'));
  await checkLayout("#decision-search input");
  await tap(decisionSearch);
  const councilOnly = '.decisions-bar [aria-label="Organo"] button:nth-child(3)';
  await checkLayout(councilOnly);
  await tap(councilOnly);
  await until("The council filter also applies to the most recent rows", () => run(`
    const decisions = [...document.querySelectorAll(".decision-entry")];
    return decisions.length > 0 && decisions.every(row => row.dataset.organ === "consiglio");
  `));
  console.log("Mobile Chrome 390px: latest decisions, search and council filter.");

  const alboSearch = 'input[aria-label="Cerca atti Albo"]';
  await request(`${session}/url`, "POST", { url: app + "/albo/" });
  const searchToggle = '.register-tools button[aria-label="Cerca"]';
  await until("Albo search control", () => has(searchToggle));
  await checkLayout(searchToggle);
  await tap(searchToggle);
  await until("Albo search", () => has(alboSearch));
  await checkLayout(alboSearch);
  const query = (await run(`return document.querySelector(arguments[0]).getAttribute("href")`, [alboRow]))
    .slice("/albo/albo-".length).replace("-", "/");
  const alboField = await request(`${session}/element`, "POST", { using: "css selector", value: alboSearch });
  await request(`${session}/element/${alboField["element-6066-11e4-a52e-4f735466cecf"]}/value`, "POST", { text: query });
  await until("One act for one publication number", () => run(`
    return new URLSearchParams(location.search).get("q") === arguments[0] &&
      document.querySelectorAll(".register-entry").length === 1;
  `, [query]));
  await tap(alboRow);
  await until("The act found opens", () => run(`
    return document.querySelector("main dl")?.innerText.includes(arguments[0]);
  `, [query]));
  await request(`${session}/back`, "POST", {});
  await until("Back to the same search", () => run(`
    return document.querySelector(arguments[0])?.value === arguments[1];
  `, [alboSearch, query]));
  console.log("Mobile Chrome 390px: search, open and return from an Albo act with the same result.");

  const voucherDay = await cdp("Page.addScriptToEvaluateOnNewDocument", {
    source: `if (/^\\/(albo|avvisi)\\/?$/.test(location.pathname)) {
      const actualDate = Date;
      const verifiedDay = "2026-12-09T12:00:00+01:00";
      globalThis.Date = class extends actualDate {
        constructor(...args) { super(...(args.length ? args : [verifiedDay])); }
        static now() { return actualDate.parse(verifiedDay); }
      };
    }`,
  });
  const voucher = "#voucher-trasporto-scolastico";
  await request(`${session}/url`, "POST", { url: app + "/albo/" + voucher });
  await until("An old Albo service link reaches the voucher on its new page", () => run(`
    const heading = document.querySelector(arguments[0] + " h2")?.getBoundingClientRect();
    const nav = document.querySelector("header")?.getBoundingClientRect();
    return Boolean(location.hash === arguments[0] && heading && nav && innerWidth === 390 &&
      heading.top >= nav.bottom && heading.bottom < innerHeight / 2 && scrollY > 0);
  `, [voucher]));
  console.log("Mobile Chrome 390px: an old Albo voucher link lands on the dated notice of the Avvisi page.");
  await request(`${session}/url`, "POST", { url: app + "/" });
  await request(`${session}/url`, "POST", { url: app + "/avvisi/" });
  await until("School transport voucher deadline", () => run(`
    return document.querySelector("${voucher} time")?.dateTime === "2027-01-29" &&
      document.querySelector("${voucher}")?.textContent.includes("Gli importi possono diminuire") &&
      [...document.querySelectorAll("${voucher} ul[aria-label='Fasce ISEE e importi massimi'] li")]
        .map(row => row.innerText.trim().replace(/\\s+/g, " ")).join("|") ===
        "Fino a 800 € · ISEE fino a 15.000 €|Fino a 550 € · ISEE da 15.000,01 € a 30.000 €|Fino a 300 € · ISEE oltre 30.000 € o assente";
  `));
  for (const url of [
    "https://comune.lamezia-terme.cz.it/it/news/2094924",
    "https://comune.lamezia-terme.cz.it/s3/3458/allegati/servizi-sociali/allegato-a-modello-di-domanda.pdf",
  ]) {
    await checkLayout(`${voucher} a[href="${url}"]`);
  }
  await until("Natale Insieme proposal deadline and scope", () => run(`
    const card = document.querySelector("#natale-insieme-proposte");
    return card?.querySelector("time")?.dateTime === "2027-01-31" &&
      card.textContent.includes("non il calendario degli eventi");
  `));
  const holidayEvents = '#natale-insieme-proposte a[href="https://comune.lamezia-terme.cz.it/it/eventi"]';
  await checkLayout(holidayEvents);
  assert.equal(await run(`return document.querySelector('#natale-insieme-proposte a') === document.querySelector('${holidayEvents}')`), true);
  await checkLayout('#natale-insieme-proposte a[href="https://comune.lamezia-terme.cz.it/it/news/2089337"]');
  console.log("Mobile Chrome 390px: Natale Insieme visitor calendar link first, with separate official application link and deadline.");
  await cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: voucherDay.identifier });

  const officesClock = await cdp("Page.addScriptToEvaluateOnNewDocument", {
    source: `const originalDate = Date;
      const day = "2026-12-24T11:00:00Z";
      globalThis.Date = class extends originalDate {
        constructor(...args) { super(...(args.length ? args : [day])); }
        static now() { return originalDate.parse(day); }
      };`,
  });
  const offices = "#orari-uffici-natale-2026";
  try {
    // Only the fragment would change: leave the page so that it reloads.
    await request(session + "/url", "POST", { url: app + "/" });
    await request(session + "/url", "POST", { url: app + "/avvisi/" + offices });
    await until("Shared office-hours notice below the mobile header", () => run(`
      const card = document.querySelector(arguments[0]);
      const heading = card?.querySelector("h2")?.getBoundingClientRect();
      const nav = document.querySelector("header")?.getBoundingClientRect();
      return Boolean(location.hash === arguments[0] && heading && nav &&
        innerWidth === 390 && heading.top >= nav.bottom && heading.bottom < innerHeight / 2 &&
        scrollY > 0 && card.textContent.includes("14:00–17:00") &&
        card.textContent.includes("Comando di Polizia Locale"));
    `, [offices]));
    await checkLayout(offices + ' a[href*="orari-uffici-comunali"]');
    console.log("Mobile Chrome 390px: direct holiday-hours notice, official link and exception.");

    const aep = "#contributi-attivita-ottobre-2024";
    await request(session + "/url", "POST", { url: app + "/avvisi/" + aep });
    await until("Shared business contribution notice below the mobile header", () => run(`
      const card = document.querySelector(arguments[0]);
      const heading = card?.querySelector("h2")?.getBoundingClientRect();
      const nav = document.querySelector("header")?.getBoundingClientRect();
      return Boolean(location.hash === arguments[0] && heading && nav &&
        innerWidth === 390 && heading.top >= nav.bottom && heading.bottom < innerHeight / 2 &&
        scrollY > 0 && card.querySelector("strong")?.textContent.includes("Modulo C1") &&
        card.querySelector("time")?.dateTime === "2026-12-25" && card.querySelectorAll("a").length === 3);
    `, [aep]));
    await checkLayout(aep + ' a[href*="contributi-per-gli-eventi-occorsi"]');
    await checkLayout(aep + ' a[href="https://www.regione.calabria.it/wp-content/uploads/2026/11/modulistica-AEP.zip"]');
    await checkLayout(aep + ' a[href^="https://www.regione.calabria.it/o-c-d-p-c-"]');
    await until("Business damage form kit and conditional documentation", () => run(`
      const card = document.querySelector(arguments[0]);
      const firstLink = card?.querySelector("a");
      return firstLink?.textContent.includes("Scarica i moduli della Regione") &&
        card.innerText.includes("perizia asseverata") &&
        card.innerText.includes("la spesa sostenuta");
    `, [aep]));
    console.log("Mobile Chrome 390px: business damage deadline, prior C1, documents and direct regional form kit.");
  } finally {
    await cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: officesClock.identifier });
  }
  console.log("Mobile Chrome 390px: voucher on the Avvisi page with deadline, exact ISEE bands, official notice and form, reachable 44px links and no overflow.");

  const cieClock = await cdp("Page.addScriptToEvaluateOnNewDocument", {
    source: `if (/^\\/avvisi\\/?$/.test(location.pathname)) {
      const RealDate = Date;
      const fixed = "2027-01-01T12:00:00+01:00";
      globalThis.Date = class extends RealDate {
        constructor(...args) { super(...(args.length ? args : [fixed])); }
        static now() { return RealDate.parse(fixed); }
      };
    }`,
  });
  const cie = "#carta-identita-cartacea-2027";
  try {
    await request(`${session}/url`, "POST", { url: app + "/" });
    await request(`${session}/url`, "POST", { url: app + "/avvisi/" + cie });
    await until("CIE update reached by shared URL below mobile header", () => run(`
      const card = document.querySelector(arguments[0]);
      const heading = card?.querySelector("h2")?.getBoundingClientRect();
      const header = document.querySelector("header")?.getBoundingClientRect();
      return Boolean(location.hash === arguments[0] && heading && header &&
        heading.top >= header.bottom && heading.bottom < innerHeight / 2 && scrollY > 0 &&
        card.querySelector("time")?.dateTime === "2027-12-31" &&
        card.innerText.includes("Non valida per l’espatrio dal 3 agosto 2026") &&
        card.innerText.includes("precedente termine del 31 gennaio 2027") &&
        card.innerText.includes("deve ancora essere convertito in legge"));
    `, [cie]));
    const agendaCie = `.service-agenda a[href="${cie}"]`;
    for (const selector of [agendaCie, cie + ' a[href*="26G00265"]',
      cie + ' a[href*="26A04071"]', cie + ' a[href*="avviso-carte-di-identita-cartacee"]',
      cie + ' a[href*="prenotazionicie.interno.gov.it"]', cie + ' a[href$="/it/book"]']) {
      await checkLayout(selector);
    }
    assert.equal(await run(`return document.querySelector(arguments[0]).querySelector("time") === null`, [agendaCie]), true,
      "The transitional cutoff must not be a dated appointment or application in the agenda");
    await request(`${session}/url`, "POST", { url: app + "/" });
    await request(`${session}/url`, "POST", { url: app + "/avvisi/" });
    await until("CIE update in the agenda", () => has(agendaCie));
    await tap(agendaCie);
    await until("Tap opens the CIE update", () => run(`
      const heading = document.querySelector(arguments[0] + " h2")?.getBoundingClientRect();
      const header = document.querySelector("header")?.getBoundingClientRect();
      return Boolean(location.hash === arguments[0] && heading && header &&
        heading.top >= header.bottom && heading.bottom < innerHeight / 2 && scrollY > 0);
    `, [cie]));
    console.log("Mobile Chrome 390px: CIE update, shared fragment and touch agenda, five reachable source links, no overflow and no fabricated deadline.");
  } finally {
    await cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: cieClock.identifier });
  }

  const enrollment="#iscrizioni-scuola-2027-2028";
  for(const [instant,phase,visible] of [["2027-01-02T12:00:00+01:00","Iscrizioni online non ancora aperte",true],["2027-01-12T08:00:00+01:00","Finestra online in corso",true],["2027-02-16T20:00:00+01:00","Finestra online conclusa",true],["2027-02-17T00:00:00+01:00","",false]]) {
    const clock=await cdp("Page.addScriptToEvaluateOnNewDocument",{source:`if (location.pathname==="/" || /^\\/avvisi\\/?$/.test(location.pathname)) {
      const RealDate=Date; const fixed=${JSON.stringify(instant)};
      globalThis.Date=class extends RealDate {constructor(...a){super(...(a.length?a:[fixed]));} static now(){return RealDate.parse(fixed);}};
    }`});
    try {
      await request(`${session}/url`,"POST",{url:app+"/"});
      if(instant==="2027-01-02T12:00:00+01:00" || !visible) {
        await until("School global search is touchable",()=>run(`
          const button=document.querySelector(arguments[0]);const r=button?.getBoundingClientRect();
          const hit=r && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          return Boolean(button && document.querySelector("main h1") && !document.querySelector('[role="dialog"]') && !button.closest('[inert]') && hit && button.contains(hit));
        `,[trigger]));
        await tap(trigger);await until("School search input",()=>has(input));
        const field=await request(`${session}/element`,"POST",{using:"css selector",value:input});
        await request(`${session}/element/${field["element-6066-11e4-a52e-4f735466cecf"]}/value`,"POST",{text:"iscrizioni scolastiche"});
        const result='[role="option"][data-value="section:/avvisi'+enrollment+'"]';
        if(visible) {
          await until("School notice exact global search",()=>has(result));await checkLayout(result);await tap(result);
        } else {
          await until("Expired school query resolves",()=>run(`return Array.from(document.querySelectorAll('[aria-live="polite"]')).some(o=>/risultati nei dati pubblici|Ricerca nei dati pubblici non disponibile/.test(o.textContent))`));
          assert.equal(await has(result),false);
          await request(`${session}/url`,"POST",{url:app+"/avvisi/"+enrollment});
        }
      } else await request(`${session}/url`,"POST",{url:app+"/avvisi/"+enrollment});
      await until("School notices page loaded",()=>run(`return Boolean(document.querySelector('main h1')?.textContent.includes('Avvisi'))`));
      if(!visible){assert.equal(await has(enrollment),false);assert.equal(await has('.service-agenda a[href="'+enrollment+'"]'),false);continue;}
      await until("School enrollment state "+instant,()=>run(`
        const card=document.querySelector(arguments[0]);
        const h=card?.querySelector("h2")?.getBoundingClientRect();const masthead=document.querySelector("header")?.getBoundingClientRect();
        return Boolean(card && card.innerText.includes(arguments[1]) && card.innerText.includes("domanda cartacea") && card.innerText.includes("L’orario delle 20:00 riguarda soltanto la procedura online") && card.querySelectorAll('a').length===3 && h && masthead && h.top>=masthead.bottom && h.bottom<innerHeight/2);
      `,[enrollment,phase]));
      for(const selector of [enrollment+' a[href*="unica.istruzione.gov.it"]',enrollment+' a[href$="0222952/"]',enrollment+' a[href$="0222952.pdf"]','.service-agenda a[href="'+enrollment+'"]']) await checkLayout(selector);
      if(instant==="2027-01-02T12:00:00+01:00") {
        await run(`history.replaceState(history.state,"",location.pathname);window.scrollTo(0,0);return true;`);
        await until("Same-page school search button ready",()=>run(`
          const button=document.querySelector(arguments[0]);const r=button?.getBoundingClientRect();
          const hit=r && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          return Boolean(!location.hash && scrollY<2 && button && !document.querySelector('[role="dialog"]') && hit && button.contains(hit));
        `,[trigger]));
        await tap(trigger);await until("Same-page school search field",()=>has(input));
        const field=await request(`${session}/element`,"POST",{using:"css selector",value:input});
        await request(`${session}/element/${field["element-6066-11e4-a52e-4f735466cecf"]}/value`,"POST",{text:"iscrizione scuola"});
        const result='[role="option"][data-value="section:/avvisi'+enrollment+'"]';
        await until("Same-page school result",()=>has(result));await tap(result);
        await until("Same-page school notice revealed",()=>run(`
          const heading=document.querySelector(arguments[0]+" h2")?.getBoundingClientRect();
          const header=document.querySelector("header")?.getBoundingClientRect();
          return Boolean(location.hash===arguments[0] && heading && header && heading.top>=header.bottom && heading.bottom<innerHeight/2 && scrollY>0);
        `,[enrollment]));
      }
    } finally {await cdp("Page.removeScriptToEvaluateOnNewDocument",{identifier:clock.identifier});}
  }
  console.log("Mobile Chrome 390px: school enrollment reached from Home and same-page search; exact online opening and cutoff, paper deadline distinctly retained, then card, agenda and search result expire.");

  const serviceSearchTarget = fragment => `[role="option"][data-value="section:/avvisi#${fragment}"]`;
  async function serviceSearchOpen(query) {
    await until("Service global search is touchable",()=>run(`
      const button=document.querySelector(arguments[0]);const r=button?.getBoundingClientRect();
      const hit=r && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return Boolean(button && document.querySelector("main h1") && !document.querySelector('[role="dialog"]') && hit && button.contains(hit));
    `,[trigger]));
    await tap(trigger);await until("Service search input",()=>has(input));
    const field=await request(`${session}/element`,"POST",{using:"css selector",value:input});
    await request(`${session}/element/${field["element-6066-11e4-a52e-4f735466cecf"]}/value`,"POST",{text:query});
  }
  async function serviceSearchFollow(fragment) {
    const target=serviceSearchTarget(fragment);
    await until("Specific service result "+fragment,()=>has(target));await checkLayout(target);await tap(target);
    await until("Service search lands on "+fragment,()=>run(`
      const card=document.getElementById(arguments[0]);const heading=(card?.matches('h2')?card:card?.querySelector('h2'))?.getBoundingClientRect();
      const header=document.querySelector('header')?.getBoundingClientRect();
      return Boolean(location.hash==="#"+arguments[0] && heading && header && heading.top>=header.bottom && heading.bottom<innerHeight/2 && scrollY>0 && !document.querySelector('[role="dialog"]'));
    `,[fragment]));
  }
  for(const time of ["2027-01-02T12:00:00+01:00","2027-01-05T12:00:00+01:00"]) {
    const clock=await cdp("Page.addScriptToEvaluateOnNewDocument",{source:`if (location.pathname==="/" || /^\\/avvisi\\/?$/.test(location.pathname)) {
      const RealDate=Date;const fixed=${JSON.stringify(time)};
      globalThis.Date=class extends RealDate {constructor(...a){super(...(a.length?a:[fixed]));}static now(){return RealDate.parse(fixed);}};
    }`});
    try {
      await request(`${session}/url`,"POST",{url:app+"/"});
      if(time.startsWith("2027-01-02")) {
        for(const [query,fragment] of [["consultazione PIAO","consultazione-piao-2027-2029"],["voucher trasporto scolastico","voucher-trasporto-scolastico"],["contributo affitto","contributo-affitto-2026"],["carta identità cartacea","carta-identita-cartacea-2027"],["lista di leva 2010","lista-leva-2010"],["mensa scolastica","mensa-scolastica-2026-2027"]]) {
          await serviceSearchOpen(query);
          if(query==="consultazione PIAO") await until("Distinct inclusion consultation also listed",()=>has('[role="option"][data-value="related-section:/avvisi#consultazione-piao-inclusione-2027"]'));
          await serviceSearchFollow(fragment);
        }
      } else {
        await serviceSearchOpen("consultazione PIAO");
        await until("General consultation query resolved",()=>run(`return Array.from(document.querySelectorAll('[aria-live="polite"]')).some(o=>/risultati nei dati pubblici|Ricerca nei dati pubblici non disponibile/.test(o.textContent))`));
        assert.equal(await has(serviceSearchTarget("consultazione-piao-2027-2029")),false);
        assert.equal(await has('[role="option"][data-value*="/avvisi#consultazione-piao-inclusione-2027"]'),false);
        const field=await request(`${session}/element`,"POST",{using:"css selector",value:input});
        await request(`${session}/element/${field["element-6066-11e4-a52e-4f735466cecf"]}/value`,"POST",{text:"\uE009a\uE000PIAO inclusione"});
        await serviceSearchFollow("consultazione-piao-inclusione-2027");
        assert.equal(await has("#consultazione-piao-2027-2029"),false);
      }
    } finally {await cdp("Page.removeScriptToEvaluateOnNewDocument",{identifier:clock.identifier});}
  }
  console.log("Mobile Chrome 390px: six service searches open their exact cards, PIAO noon cutoff never substitutes the distinct inclusion notice.");


  const rottamazione = "#rottamazione-quinquies";
  async function checkRottamazioneAt(day, visible) {
    const clock = await cdp("Page.addScriptToEvaluateOnNewDocument", {
      source: `const originalDate = Date;
        const day = ${JSON.stringify(day)};
        globalThis.Date = class extends originalDate {
          constructor(...args) { super(...(args.length ? args : [day])); }
          static now() { return originalDate.parse(day); }
        };`,
    });
    try {
      await request(`${session}/url`, "POST", { url: app + "/avvisi/" });
      await until("Relevant Rottamazione notice state", () => run(`
        const card = document.querySelector("${rottamazione}");
        return Boolean(document.querySelector("#voucher-trasporto-scolastico")) && (${visible}
          ? card?.querySelector("time")?.dateTime === "2026-12-15" &&
            card.innerText.includes("72 ore") &&
            card.innerText.includes("presa in carico non è la ricevuta") &&
            card.innerText.includes("R-DA-2026-ET")
          : !card);
      `));
      const imu = "#saldo-imu-2026";
      await until("IMU still visible around the separate Rottamazione deadline", () => run(`
        const card = document.querySelector("${imu}");
        return card?.querySelector("time")?.dateTime === "2026-12-16" &&
          card.innerText.includes("Per chi deve versare il saldo") &&
          card.innerText.includes("13766");
      `));
      await checkLayout(`${imu} a[href="https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/tributi/id-prospetto-imu.pdf"]`);
      const street = "#viabilita-via-ss-salvatore";
      await until("Via SS. Salvatore ordinance, dates and different hours on mobile", () => run(`
        const card = document.querySelector("${street}");
        return Boolean(document.querySelector('nav a[href="${street}"]')) &&
          card?.innerText.includes("13:00–16:00") &&
          card.innerText.includes("07:30–13:00") &&
          card.innerText.includes("segnaletica temporanea") &&
          card.innerText.includes("Via Trento · solo divieto di sosta") &&
          card.innerText.includes("07:00–13:00");
      `));
      await checkLayout(`${street} a[href*="/display/292588"]`);
      await checkLayout(`${street} a[href*="/display/292573"]`);
      if (visible) {
        for (const url of [
          "https://comune.lamezia-terme.cz.it/it/news/2053720",
          "https://www.agenziaentrateriscossione.gov.it/link-esterni/Rottamazione-quinquies-enti-territoriali",
        ]) {
          await checkLayout(`${rottamazione} a[href="${url}"]`);
        }
      }
    } finally {
      await cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: clock.identifier });
    }
  }
  await checkRottamazioneAt("2026-12-15T22:59:59Z", true);
  await checkRottamazioneAt("2026-12-15T23:00:00Z", false);
  console.log("Mobile Chrome 390px: Rottamazione deadline, confirmation and receipt, two reachable 44px official links and automatic expiry in Rome.");

  const pnrrFinder = 'section[aria-labelledby="v0-section-title"] a[href="#pnrr-filters"]';
  await request(`${session}/url`, "POST", { url: app + "/pnrr/" });
  await until("PNRR search shortcut", () => has(pnrrFinder));
  await checkLayout(pnrrFinder);
  assert.equal(await run(`
    const r = document.querySelector(arguments[0]).getBoundingClientRect();
    const boundedFilters = [...document.querySelectorAll(
      'section[aria-labelledby="pnrr-filters"] select, section[aria-labelledby="cantieriometro-bridge"] select'
    )].map(select => select.getBoundingClientRect()).every(rect => rect.left >= 0 && rect.right <= innerWidth);
    return r.top >= 0 && r.bottom <= innerHeight && boundedFilters;
  `, [pnrrFinder]), true, "Search shortcut must be visible without scrolling and the filters must fit the screen");
  await tap(pnrrFinder);
  await until("PNRR search visible after one tap", () => run(`
    const heading = document.getElementById("pnrr-filters");
    const input = heading.closest("section").querySelector("input[type=search]");
    const r = input.getBoundingClientRect();
    return location.hash === "#pnrr-filters" && document.activeElement === heading &&
      r.top >= 0 && r.bottom < innerHeight;
  `));
  console.log("Mobile Chrome 390px: the PNRR search opens from the first screen in one tap, with focus at the filter heading.");

  const afterProjectActs = await onOpenActsDay("/pnrr/");
  for (const [building, doc, notice, publicationDate] of [
    ["C86F24000150006", "290771", "2094442", "2026-12-04"],
    ["C86F24000180006", "290774", "2073407", "2026-11-04"],
  ]) {
    const path = `/pnrr/${building}`;
    const selector =
      `section[aria-labelledby="nursery-exterior-heading"] a[href$="/display/${doc}"]`;
    await request(`${session}/url`, "POST", { url: app + path });
    await until(`Municipal exterior project on ${building}`, () => has(selector));
    await checkLayout(selector);
    assert.equal(await run(`
      const link = document.querySelector(arguments[0]);
      const section = link.closest("section");
      return !section.closest("details") &&
        /Progetto esecutivo approvato/.test(section.textContent) &&
        /non indica quando il nido aprirà/.test(section.textContent);
    `, [selector]), true, "Status, source and limitation must be visible without opening the dossier");
    await until(`Official creditor notice for ${building}`, () => run(`
      const link = document.querySelector('[data-testid^="pnrr-evidence-timeline-"] a[href$="/news/' + arguments[0] + '"]');
      const entry = link?.closest("li[data-event-date]");
      return Boolean(innerWidth === 390 && entry?.dataset.eventDate === arguments[1] &&
        !link.closest("details:not([open])") &&
        entry.textContent.includes("pubblicazione sul sito comunale") &&
        entry.textContent.includes("non attesta la data esatta di fine lavori"));
    `, [notice, publicationDate]));
  }
  console.log("Mobile Chrome 390px: both nursery dossiers show separate approved exterior projects with reachable official links.");
  console.log("Mobile Chrome 390px: the two nursery dossiers keep their creditor notices separate from the approved exterior projects.");
  await request(`${session}/url`, "POST", { url: app + "/pnrr/C86F24000150006" });
  await until("Nike building chronology loads", () => has('[data-testid^="pnrr-evidence-timeline-"]'));
  await until("Nike source-backed engineering liquidation is visible and distinct from works", () => run(`
    const ledger = document.querySelector('section[aria-labelledby^="pnrr-ledger-"]');
    const source = ledger?.querySelector('a[href*="/display/292547?"]');
    const event = document.querySelector('[data-testid^="pnrr-evidence-timeline-"] li[data-event-date="2026-12-11"]');
    return Boolean(innerWidth === 390 && source && event && !source.closest('details:not([open])') &&
      /5[.]?490,00/.test(ledger.textContent) && event.textContent.includes('non un SAL') &&
      event.textContent.includes('non attesta l’avvenuto pagamento'));
  `));
  console.log("Mobile Chrome 390px: Nike engineering liquidation, not works or confirmed payment, linked to the exact municipal act.");
  await run(`
    const history = document.querySelector('[data-testid^="pnrr-evidence-timeline-"] details');
    if (history && !history.open) history.querySelector('summary')?.click();
  `);
  await until("Nike building handover and contract signature appear as distinct official events", () => run(`
    const timeline = document.querySelector('[data-testid^="pnrr-evidence-timeline-"]');
    const signature = timeline?.querySelector('li[data-event-date="2026-02-06"] a[href*="/display/290771?"]');
    const handover = timeline?.querySelector('li[data-event-date="2025-06-17"] a[href*="/display/290771?"]');
    return Boolean(innerWidth === 390 && signature && handover &&
      !signature.closest('details:not([open])') && !handover.closest('details:not([open])') &&
      signature.closest('li').textContent.includes('21934') &&
      handover.closest('li').textContent.includes('l’apertura del nido') &&
      document.documentElement.scrollWidth <= innerWidth + 1);
  `));
  console.log("Mobile Chrome 390px: Nike distinguishes urgent building handover, contract signature and external-works approval.");

  await request(`${session}/url`, "POST", { url: app + "/convocazioni/albo-2026-292267-commissione-iv-2026-12-15" });
  await until("The 15 December street-art hearing is a dated official notice", () => run(`
    const main = document.querySelector("main");
    const txt = main?.innerText.replace(/\\s+/g," ") ?? "";
    return Boolean(innerWidth === 390 && main?.querySelector("h1")?.innerText.includes("IV Commissione") &&
      txt.includes("15 dicembre 2026") && txt.includes("15:30") && txt.includes("Vetromilo") && txt.includes("Mammut Teatro") &&
      main.querySelector('a[href*="id=753152"]') &&
      document.documentElement.scrollWidth <= innerWidth + 1);
  `));
  console.log("Mobile Chrome 390px: 15 December IV Commission hearing shows the exact calendar, time and agenda.");

  await request(`${session}/url`, "POST", { url: app + "/pnrr/C81B21003510001" });
  await until("Anzaro signature and advance separately sourced", () => run(`
    const timeline = document.querySelector('[data-testid^="pnrr-evidence-timeline-"]');
    const signature = timeline?.querySelector('a[href$="1336_prop_2025_2213_1.pdf#page=4"]');
    const advance = timeline?.querySelector('a[href$="1336_prop_2025_2213_1.pdf#page=6"]');
    const signedRow = signature?.closest('li[data-event-date="2025-04-22"]');
    const advanceRow = advance?.closest('li[data-event-date="2025-07-30"]');
    const delivery = timeline?.querySelector('li[data-event-date="2025-04-24"]');
    return Boolean(innerWidth === 390 && signedRow && advanceRow && delivery &&
      !signature.closest("details:not([open])") && !advance.closest("details:not([open])") &&
      advanceRow.textContent.includes("941.483,69 € IVA inclusa") &&
      advanceRow.textContent.includes("non attesta l’avvenuto pagamento") &&
      document.documentElement.scrollWidth <= innerWidth + 1);
  `));
  console.log("Mobile Chrome 390px: Anzaro shows separate dated signature, handover and advance, with official sources and no payment claim.");

  await request(`${session}/url`, "POST", { url: app + "/pnrr/C84E21000290001" });
  await until("San Teodoro tourism sources", () => run(`
    const timeline = document.querySelector('[data-testid^="pnrr-evidence-timeline-"]');
    return Boolean(timeline?.querySelector('a[href$="copia_attoesecutivo_n_1770_prop_2025_3106_1.pdf#page=6"]'));
  `));
  await run(`
    const history = document.querySelector('[data-testid^="pnrr-evidence-timeline-"] details');
    if (history && !history.open) history.querySelector('summary')?.click();
  `);
  await until("San Teodoro tourism lot and specific building scope are separate", () => run(`
    const timeline = document.querySelector('[data-testid^="pnrr-evidence-timeline-"]');
    const conference = timeline?.querySelector('a[href$="copia_attoesecutivo_n_1770_prop_2025_3106_1.pdf#page=6"]');
    const signature = timeline?.querySelector('a[href$="avviso-ai-creditori_san-teodoro-signed-1.pdf#page=1"]');
    return Boolean(innerWidth === 390 &&
      conference?.closest('li[data-event-date="2025-10-17"]')?.textContent.includes("non prova l’avvio dei lavori") &&
      signature?.closest('li[data-event-date="2025-12-24"]')?.textContent.includes("A01D5289C5") &&
      [conference, signature].every(link => !link.closest("details:not([open])") && link.getBoundingClientRect().height > 0) &&
      document.documentElement.scrollWidth <= innerWidth + 1);
  `));
  console.log("Mobile Chrome 390px: San Teodoro tourism shows the consultation and exact single-building contract on separate dates.");

  await request(`${session}/url`, "POST", { url: app + "/pnrr/C81B21003560001" });
  await until("Mitoio dated award and landscape review costs", () => run(`
    const timeline = document.querySelector('[data-testid^="pnrr-evidence-timeline-"]');
    return Boolean(timeline?.querySelector('a[href*="/2386-mitoio/"][href$="#page=7"]'));
  `));
  await run(`
    const history = document.querySelector('[data-testid^="pnrr-evidence-timeline-"] details');
    if (history && !history.open) history.querySelector('summary')?.click();
  `);
  await until("Mitoio distinguishes award from planning review", () => run(`
    const timeline = document.querySelector('[data-testid^="pnrr-evidence-timeline-"]');
    const award = timeline?.querySelector('a[href*="/2386-mitoio/"][href$="#page=7"]');
    const review = timeline?.querySelector('a[href*="/2386-mitoio/"][href$="#page=5"]');
    return Boolean(innerWidth === 390 &&
      award?.closest('li[data-event-date="2023-12-06"]')?.textContent.includes("4.130.439,22 €") &&
      review?.closest('li[data-event-date="2025-04-08"]')?.textContent.includes("non attesta il rilascio del parere") &&
      [award, review].every(link => !link.closest("details:not([open])") && link.getBoundingClientRect().height > 0) &&
      document.documentElement.scrollWidth <= innerWidth + 1);
  `));
  console.log("Mobile Chrome 390px: Mitoio shows separately dated award and landscape review costs without inferring approval.");

  const rendaSource = '[data-testid^="pnrr-evidence-timeline-"] a[href*="/display/290202"]';
  await request(`${session}/url`, "POST", { url: app + "/pnrr/C88C22000350006" });
  await until("Renda reporting decision with attachment scope on mobile", () => run(`
    const link = document.querySelector(arguments[0]);
    const entry = link?.closest('li[data-event-date="2026-12-07"]');
    const r = link?.getBoundingClientRect();
    return Boolean(innerWidth === 390 && r?.height > 0 && r.left >= 0 &&
      r.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1 &&
      entry?.innerText.includes("Il Comune approva la rendicontazione finale") &&
      entry.innerText.includes("CUP diverso") &&
      entry.innerText.includes("né l’apertura al pubblico"));
  `, [rendaSource]));
  console.log("Mobile Chrome 390px: Renda has the original decision and a clear caveat on the conflicting attachment.");

  await request(`${session}/url`, "POST", { url: app + "/pnrr/C81B21003520001" });
  await until("Più servizi exact contract sources on the docket", () => run(`
    const timeline = document.querySelector('[data-testid^="pnrr-evidence-timeline-"]');
    return Boolean(timeline?.querySelector('a[href$="attopubblicato_2023_3_1314.pdf#page=8"]'));
  `));
  await run(`
    const history = document.querySelector('[data-testid^="pnrr-evidence-timeline-"] details');
    if (history && !history.open) history.querySelector('summary')?.click();
  `);
  await until("Più servizi keeps award, draft, signature and handover distinct on mobile", () => run(`
    const timeline = document.querySelector('[data-testid^="pnrr-evidence-timeline-"]');
    const award = timeline?.querySelector('a[href$="attopubblicato_2023_3_1314.pdf#page=8"]');
    const draft = timeline?.querySelector('a[href$="577_prop_2025_1131_1.pdf#page=6"]');
    const signature = timeline?.querySelector('a[href$="avviso-ai-creditori-piu-servizi-al-territorio_signed.pdf#page=1"]');
    const delivery = timeline?.querySelector('li[data-event-date="2025-10-24"]');
    return Boolean(innerWidth === 390 && delivery &&
      award?.closest('li[data-event-date="2023-12-07"]')?.textContent.includes("7.849.415,16 €") &&
      draft?.closest('li[data-event-date="2025-04-23"]')?.textContent.includes("non è la stipula") &&
      signature?.closest('li[data-event-date="2025-04-24"]') &&
      [award, draft, signature].every(link => !link.closest("details:not([open])") && link.getBoundingClientRect().height > 0) &&
      document.documentElement.scrollWidth <= innerWidth + 1);
  `));
  console.log("Mobile Chrome 390px: Più servizi shows sourced award, draft approval, signature and distinct handover.");

  await request(`${session}/url`, "POST", { url: app + "/pnrr/C81B21003550001" });
  await until("San Pietro Lametino partial payment evidence", () => run(`
    const link = document.querySelector('[data-testid^="pnrr-evidence-timeline-"] a[href$="/display/291879?p_p_state=pop_up"]');
    const entry = link?.closest('li[data-event-date="2026-12-10"]');
    return Boolean(innerWidth === 390 && entry && !link.closest("details:not([open])") &&
      entry.textContent.includes("64.816,16 € IVA inclusa") &&
      entry.textContent.includes("non prova l’avvenuto pagamento") &&
      document.documentElement.scrollWidth <= innerWidth + 1);
  `));
  console.log("Mobile Chrome 390px: San Pietro Lametino SAL determination and partial-work caveat visible.");

  await run(`
    const history = document.querySelector('[data-testid^="pnrr-evidence-timeline-"] details');
    if (history && !history.open) history.querySelector('summary')?.click();
  `);
  await until("San Pietro Lametino source dates stay separate on mobile", () => run(`
    const timeline = document.querySelector('[data-testid^="pnrr-evidence-timeline-"]');
    const pdf = 'a[href$="avviso-ai-creditori-san-pietro-lametino_signed.pdf#page=1"]';
    const signature = timeline?.querySelector('li[data-event-date="2025-04-24"] ' + pdf);
    const delivery = timeline?.querySelector('li[data-event-date="2025-08-27"] ' + pdf);
    const notice = timeline?.querySelector('li[data-event-date="2026-11-04"] a[href$="/news/2073453"]');
    return Boolean(innerWidth === 390 && signature && delivery && notice &&
      notice.closest("li").textContent.includes("non quella di fine lavori") &&
      [signature, delivery, notice].every(link => !link.closest("details:not([open])") && link.getBoundingClientRect().height > 0) &&
      document.documentElement.scrollWidth <= innerWidth + 1);
  `));
  console.log("Mobile Chrome 390px: San Pietro Lametino distinguishes the contract signature, handover, creditor notice and SAL.");

  await request(`${session}/url`, "POST", { url: app + "/pnrr/C81B21003460001" });
  await until("San Teodoro lot 5 chronology has loaded", () => run(`
    return Boolean(document.querySelector('[data-testid^="pnrr-evidence-timeline-"] a[href$="avviso-ad-opponendum_signed.pdf#page=1"]'));
  `));
  await run(`
    const history = document.querySelector('[data-testid^="pnrr-evidence-timeline-"] details');
    if (history && !history.open) history.querySelector('summary')?.click();
  `);
  await until("San Teodoro lot 5 dates are properly staged", () => run(`
    const timeline = document.querySelector('[data-testid^="pnrr-evidence-timeline-"]');
    const pdf = 'a[href$="avviso-ad-opponendum_signed.pdf#page=1"]';
    const signature = timeline?.querySelector('li[data-event-date="2026-02-24"] ' + pdf);
    const completion = timeline?.querySelector('li[data-event-date="2026-08-10"] ' + pdf);
    const delivery = timeline?.querySelector('li[data-event-date="2025-11-17"] a[href$=".p7m"]');
    const notice = timeline?.querySelector('li[data-event-date="2026-10-22"] a[href$="/news/2059188"]');
    return Boolean(innerWidth === 390 && signature && completion && delivery && notice &&
      completion.closest("li").textContent.includes("non attesta collaudo") &&
      delivery.textContent.includes("via d’urgenza") &&
      [signature, completion, delivery, notice].every(link => !link.closest("details:not([open])") && link.getBoundingClientRect().height > 0) &&
      document.documentElement.scrollWidth <= innerWidth + 1);
  `));
  console.log("Mobile Chrome 390px: San Teodoro lot 5 distinguishes urgent handover, signature, completion and publication of the creditor notice.");

  await afterProjectActs();
  await request(`${session}/url`, "POST", { url: app + "/proposte-civiche?proposta=teatro-costabile-cronoprogramma-vescio-2026" });
  await until("Costabile dated source and lack of an official reopening date", () => run(`
    const link = document.querySelector('a[href="https://trasparenza.cultura.gov.it/archivio96_atti-a-rilevanza-esterna-o-provvedimenti-di-tutela-e-valorizzazione_0_339851_950_1.html"]');
    const page = link?.closest('section[aria-label="Contesto documentale sul Teatro Costabile"]');
    return Boolean(innerWidth === 390 && page && link.getBoundingClientRect().height >= 44 && !link.closest("details:not([open])") &&
      page.textContent.includes("non una risposta all’interrogazione") &&
      page?.textContent.includes("né la data di riapertura") &&
      document.documentElement.scrollWidth <= innerWidth + 1);
  `));
  console.log("Mobile Chrome 390px: Costabile links to the pre-existing institutional document without confirming reopening.");

  await request(`${session}/url`, "POST", { url: app + "/opendata/?tema=population-society" });
  const demographicSources = "#opendata-series-status";
  const demographicSourceToggle = demographicSources + " > summary";
  const demographicCatalogue = demographicSources + ' a[href="https://demo.istat.it/"]';
  const demographicExtract = demographicSources +
    ' a[href="https://esploradati.istat.it/SDMXWS/rest/data/IT1,22_289,1.0/A.079160.JAN.9.TOTAL.99"]';
  await until("Demographic source links are present in the collapsed disclosure", () => run(`
    const details = document.querySelector(arguments[0]);
    return Boolean(details && !details.open && document.querySelector(arguments[1]) &&
      document.querySelector(arguments[2])?.textContent.includes("Estratto dei residenti"));
  `, [demographicSources, demographicCatalogue, demographicExtract]));
  await tap(demographicSourceToggle);
  await until("Both demographic sources are reachable after one tap", () => run(`
    return Boolean(document.querySelector(arguments[0])?.open &&
      [arguments[1], arguments[2]].every(selector => document.querySelector(selector)?.getBoundingClientRect().height > 0));
  `, [demographicSources, demographicCatalogue, demographicExtract]));
  await checkLayout(demographicCatalogue);
  await checkLayout(demographicExtract);
  console.log("Mobile Chrome 390px: one tap exposes both official ISTAT links as 44px touch targets.");

  await request(`${session}/url`, "POST", {
    url: app + "/opendata/?tema=population-society&dataset=lamezia-demographic-trend",
  });
  const singleAge = '#chi-vive a[href="https://cruscotto-italia.dati.gov.it/data/demografia/079160.json"]';
  await until("Dated age structure", () => has(singleAge));
  await checkLayout(singleAge);
  assert.equal(await run(`
    const sheet = document.querySelector('[data-dataset="lamezia-demographic-trend"]');
    return sheet.innerText.includes("67.020") && !/non sono ancora disponibili|non è raggiungibile/.test(sheet.innerText);
  `), true, "The population sheet opens on dated ISTAT values and does not announce missing archives");
  console.log("Mobile Chrome 390px: dated population and age structure, with the verified single-age JSON.");

  await request(`${session}/url`, "POST", { url: app + "/" });
  const searchBox = input;
  const proposalResult = `[role="option"][data-value$="proposta:${proposal}"]`;
  await until("Mobile search is available on Home", async () =>
    await has(trigger) && await has(bar));
  await checkLayout(trigger);
  await tap(trigger);
  await until("Global search input", () => has(searchBox));
  const box = await request(`${session}/element`, "POST", { using: "css selector", value: searchBox });
  const boxId = box["element-6066-11e4-a52e-4f735466cecf"];
  assert.ok(boxId, "Requires the live search input");
  await request(`${session}/element/${boxId}/value`, "POST", { text: "microforesta urbana" });
  await until("Civic proposal search result", () => has(proposalResult));
  await checkLayout(proposalResult);
  await tap(proposalResult);
  await until("Dossier opened from the search result", async () =>
    (await request(`${session}/url`)) === app + proposalPath && await has(first));
  console.log("Mobile Chrome 390px: one tap on the search in the bar without opening the menu, then open the labeled 44px proposal result.");

  // Reproduce an unavailable compiled route module in this Chrome session only.
  // Block it for the entire failed navigation, including nested preloads; do
  // not proxy or alter the static preview, its origin, or the document itself.
  const proposalModules = (await readdir(new URL("../artifacts/lamezia-trasparente/dist/public/assets/", import.meta.url)))
    .filter((name) => /^PropostePubbliche-[\w-]+\.js$/.test(name));
  assert.equal(proposalModules.length, 1, "The preview build must expose exactly one proposal route module");
  const unavailableModule = `${app}/assets/${proposalModules[0]}`;
  const recoveryUrl = app + proposalPath;
  const retry = "main section button:first-of-type";
  await request(`${session}/url`, "POST", { url: "about:blank" });
  await cdp("Network.enable", {});
  await cdp("Network.setCacheDisabled", { cacheDisabled: true });
  try {
    await cdp("Network.setBlockedURLs", { urls: [unavailableModule] });
    await request(`${session}/url`, "POST", { url: recoveryUrl });
    try {
      await until("Retry action after a missing route module", async () =>
        await run(`
          const button = document.querySelector(arguments[0]);
          return document.querySelector("main h1")?.textContent.includes("non si apre") &&
            button?.textContent.trim() === "Ricarica la pagina";
        `, [retry]));
    } catch (error) {
      const view = await run(`
        return { heading: document.querySelector("main h1")?.textContent.trim(),
          buttons: [...document.querySelectorAll("main section button")].slice(0, 3).map((b) => b.textContent.trim()) };
      `);
      const messages = await request(`${session}/log`, "POST", { type: "browser" });
      const moduleErrors = messages
        .filter((entry) => entry.message.includes("PropostePubbliche-") || entry.message.includes("Public preview render error"))
        .slice(-5).map((entry) => entry.message.slice(0, 350));
      throw new Error(`Module retry UI did not appear (${unavailableModule}): ${JSON.stringify({ view, moduleErrors })}`, { cause: error });
    }
    assert.equal(await request(`${session}/url`), recoveryUrl, "The failed route must still be at the exact shared URL");
    await checkLayout(retry);
    await cdp("Network.setBlockedURLs", { urls: [] });
    await tap(retry);
    await until("The same shareable dossier opens after retry", async () =>
      (await request(`${session}/url`)) === recoveryUrl && await has(first));
    await checkEvidence('section[aria-label="Sedute collegate"]');
    console.log("Mobile Chrome 390px: recover a temporarily missing route module without losing the exact dossier URL.");

    const sessionModules = (await readdir(new URL("../artifacts/lamezia-trasparente/dist/public/assets/", import.meta.url)))
      .filter((name) => /^SedutaDetail-[\w-]+\.js$/.test(name));
    assert.equal(sessionModules.length, 1, "The preview build must expose exactly one session detail route module");
    const unavailableSessionModule = `${app}/assets/${sessionModules[0]}`;
    const archiveLink = 'main a[href="/convocazioni/#archivio-sedute"]';
    const sharedUnavailableSession = app + sessionsResultPath + "#ordine-del-giorno";
    await request(`${session}/url`, "POST", { url: "about:blank" });
    await cdp("Network.setBlockedURLs", { urls: [unavailableSessionModule] });
    await request(`${session}/url`, "POST", { url: sharedUnavailableSession });
    await until("Archive link next to Retry when a shared session does not load", async () =>
      await has(retry) && await has(archiveLink));
    assert.equal(await request(`${session}/url`), sharedUnavailableSession);
    await checkLayout(archiveLink);
    await tap(archiveLink);
    await until("The archive remains searchable even when the detail module is unavailable", async () =>
      (await request(`${session}/url`)) === app + "/convocazioni/#archivio-sedute" && await has(sessionsInput));
    console.log("Mobile Chrome 390px: recover from an unavailable shared session by opening the searchable archive in one tap.");
  } finally {
    await cdp("Network.setBlockedURLs", { urls: [] });
    await cdp("Network.setCacheDisabled", { cacheDisabled: false });
  }

  const wasteRegion = 'section[aria-labelledby="opendata-waste-sources"]';
  const afterTariffAct = await onOpenActsDay("tema=climate-territory");
  await request(session + "/url", "POST", { url: app + "/opendata/?tema=climate-territory" });
  await until("Waste collection calendar is reachable", () => has(wasteRegion + " details summary"));
  const wasteJump = 'a[href="#opendata-waste-calendars"]';
  await checkLayout(wasteJump);
  assert.equal(await run(`
    const link = document.querySelector(arguments[0]);
    const box = link.getBoundingClientRect();
    return box.top >= 0 && box.bottom < innerHeight && box.height >= 44;
  `, [wasteJump]), true, "The waste calendar shortcut must be tappable in the first phone viewport");
  await tap(wasteJump);
  await until("The shortcut focuses the waste calendar panel", () => run(`
    const target = document.getElementById("opendata-waste-calendars");
    const box = target.getBoundingClientRect();
    const calendar = target.querySelector("summary").getBoundingClientRect();
    return location.hash === "#opendata-waste-calendars" && document.activeElement === target &&
      box.top >= 0 && calendar.bottom <= innerHeight;
  `));
  console.log("Mobile Chrome 390px: waste calendars can be reached from Clima e territorio in one tap.");
  const wasteNicastro = wasteRegion + ' a[href$="Ordinanza_Sindacale_n_35_2026.pdf#page=2"]';
  await checkLayout(wasteNicastro);
  assert.equal(await run(`
    const link = document.querySelector(arguments[0]);
    const calendar = link.closest('section').querySelector('details');
    return !calendar.open &&
      Boolean(link.compareDocumentPosition(calendar) & Node.DOCUMENT_POSITION_FOLLOWING);
  `, [wasteNicastro]), true, "Nicastro evening businesses find the official exception before the ordinary calendars");
  console.log("Mobile Chrome 390px: Nicastro evening business ordinance before ordinary waste calendars.");
  await checkLayout(wasteRegion + " summary");
  await checkLayout(wasteRegion + ' a[href$="#zone-lamezia"]');
  await tap(wasteRegion + " summary");
  const wasteCentre = wasteRegion + ' details[open] a[href$="#viola"]';
  await until("Lamezia Centro calendar appears after tapping", () => has(wasteCentre));
  await checkLayout(wasteCentre);
  assert.equal(await run(`
    const zone = document.querySelector(arguments[0]);
    const links = Array.from(zone.closest('details').querySelectorAll('a'));
    const root = zone.closest('section');
    return innerWidth === 390 && links.length === 8 &&
      zone.textContent.trim() === 'Lamezia Centro' &&
      zone.href === 'https://www.lameziamultiservizi.it/ambiente/raccolta-differenziata/#viola' &&
      Boolean(root.querySelector('a[href*="catasto-rifiuti.isprambiente.it"]'));
  `, [wasteCentre]), true, "Waste collection zones go to the operator; statistics remain separate");
  console.log("Mobile Chrome 390px: eight waste collection calendars and a separate map and statistics.");

  const tari = "details#rifiuti-tari-compostiera";
  await checkLayout(tari + " > summary");
  await tap(tari + " > summary");
  const protocol = tari + '[open] a[href$="/ufficio-archivio-protocollo"]';
  await until("Waste service guidance opens on touch", () => has(protocol));
  await checkLayout(protocol);
  await checkLayout(tari + ' a[href*="www.arera.it/"]');
  assert.equal(await run(`
    const text = document.querySelector(arguments[0]).innerText;
    return text.includes("Non si presenta domanda al Comune") &&
      text.includes("non coincide con quella dell’avviso") && !text.includes("@pec");
  `, [tari]), true, "Keep national automatic bonus and municipal compost paperwork distinct");
  console.log("Mobile Chrome 390px: waste bonus and compost guidance show separate official routes.");

  const tariTariffs = "#rifiuti-tari-2027";
  await checkLayout(tariTariffs + ' a[href$="/display/288053"]');
  await checkLayout(tariTariffs + ' a[href*="annosel=2027"]');
  assert.equal(await run(`
    const text = document.querySelector(arguments[0]).innerText;
    return text.includes("tariffe definitive non confermate") &&
      text.includes("Giunta ha proposto al Consiglio") &&
      text.includes("avviso di pagamento del Comune");
  `, [tariTariffs]), true, "TARI 2027 proposal is readable without opening separate benefits");
  console.log("Mobile Chrome 390px: TARI 2027 proposal and official sources are visible.");
  await afterTariffAct();

  // A separate non-emulated session keeps the existing mobile assertions intact.
  // The key climate values must render without opening the methods or panning the chart.
  const climatePath = "/opendata/?tema=climate-territory&dataset=lamezia-climate-daily";
  const climateQuick = 'section[aria-labelledby="clima-ultimo-dato"]';
  await request(session + "/url", "POST", { url: app + climatePath });
  await until("Current climate values", () => has(climateQuick + " time[datetime]"));
  assert.equal(await run(`
    const summary = document.querySelector(arguments[0]);
    const chart = document.querySelector('svg[aria-labelledby="climate-chart-title"]');
    const card = summary.closest('#clima-territorio');
    const values = Array.from(summary.querySelectorAll('dd'));
    return innerWidth === 390 && navigator.maxTouchPoints > 0 &&
      document.documentElement.scrollWidth <= innerWidth + 1 &&
      Boolean(summary.compareDocumentPosition(chart) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      [...card.closest('[data-dataset]').querySelectorAll('details')].every(item => !item.open) &&
      chart.getBoundingClientRect().right <= innerWidth + 1 && values.length === 3 && values.every(value => {
        const rect = value.getBoundingClientRect();
        return rect.height > 0 && rect.left >= 0 && rect.right <= innerWidth + 1 &&
          /°C|mm/.test(value.textContent);
      });
  `, [climateQuick]), true, "Climate values are readable before the chart and collapsed details at 390px");
  console.log("Mobile Chrome 390px: climate date, three values above chart, no horizontal overflow.");
  // The actual latest year may have only a few days at January rollover.
  const latestRainRegion='section[aria-labelledby="precipitation-series-title"]';
  const latestRainPartial=await run(`
    const d=document.querySelector(arguments[0]+" .ds-value span");
    return d && (d.textContent.includes(" giorno su ") || d.textContent.includes(" giorni su "));
  `, [latestRainRegion]);
  if(latestRainPartial){
    await tap(latestRainRegion+' .ds-choice button:nth-of-type(2)');
    await until("Partial month rainfall is limited to observed days on mobile",()=>run(`
      const span=document.querySelector(arguments[0]+" .ds-value span");
      return span && /giorn[oi] con dato su/.test(span.textContent)&&!span.textContent.includes("in tutto il mese");
    `,[latestRainRegion]));
    await tap(latestRainRegion+' .ds-choice button:first-of-type');
    console.log("Mobile Chrome 390px: daily rainfall does not describe an incomplete month as a full total.");
  }
  const octoberClimate = 'section[aria-labelledby="clima-ottobre-2026"]';
  assert.equal(await run(`
    const year = document.querySelector('select[aria-label="Anno del dataset climatico"]');
    year.value = "2026";
    year.dispatchEvent(new Event('change', { bubbles: true }));
    return year.value;
  `), "2026");
  await until("October rain contrasts the grid and the regional stations", () => run(`
    const note = document.querySelector(arguments[0]);
    return note && note.textContent.includes("Lamezia su griglia +20%") &&
      note.textContent.includes("Calabria −8%") && note.textContent.includes("non è una misura di stazione");
  `, [octoberClimate]));
  await checkLayout(octoberClimate + ' a[download]');
  await checkLayout(octoberClimate + ' a[href*="arpacal.it"]');
  console.log("Mobile Chrome 390px: October regional comparison with distinct grid and ARPACAL sources.");

  const rainRegion = 'section[aria-labelledby="precipitation-series-title"]';
  const rainChart = rainRegion + " .ds-steps";
  const rainDaily = rainRegion + ' .ds-choice button:nth-of-type(2)';
  const rainMonthly = rainRegion + ' .ds-choice button:first-of-type';
  const rainMode = (steps) => run(`
    const chart = document.querySelector(arguments[0]);
    return chart?.querySelectorAll(".ds-col").length === arguments[1];
  `, [rainChart, steps]);
  async function checkRainLayout(expectedViewport) {
    await until("Monthly precipitation chart", () => rainMode(12));
    const metrics = await run(`
      const root = document.querySelector(arguments[0]);
      const plot = root.querySelector(".ds-plot").getBoundingClientRect();
      const columns = [...root.querySelectorAll(".ds-col")];
      const labels = [...root.querySelectorAll(".ds-axis > *")];
      const rows = [...root.querySelectorAll("tbody tr")];
      return {
        viewport: innerWidth,
        overflow: document.documentElement.scrollWidth - innerWidth,
        columns: columns.length,
        observed: columns.filter(column => column.querySelector("input")).length,
        reference: root.querySelectorAll(".ds-before").length,
        inside: [...root.querySelectorAll(".ds-stack i, .ds-before")].every(mark => {
          const r = mark.getBoundingClientRect();
          return r.width > 0 && r.top >= plot.top - 2 && r.bottom <= plot.bottom + 2;
        }),
        labelsVisible: labels.length === 12 && labels.every(label => {
          const r = label.getBoundingClientRect();
          return r.width > 0 && r.left >= 0 && r.right <= innerWidth + 1 && label.scrollWidth <= label.clientWidth + 1;
        }),
        partial: root.innerText.includes("Totale parziale"),
        expectedPartial: rows.some(row => {
          const coverage = row.lastElementChild.textContent.match(/(\\d+)\\s*\\/\\s*(\\d+)/);
          return coverage && Number(coverage[1]) < Number(coverage[2]);
        }),
        source: root.innerText.includes("non misure di un pluviometro locale")
      };
    `, [rainRegion]);
    assert.ok(expectedViewport === "mobile" ? metrics.viewport === 390 : metrics.viewport >= 1200);
    assert.ok(metrics.overflow <= 1 && metrics.labelsVisible, "Rainfall labels must fit without horizontal overflow");
    assert.equal(metrics.columns, 12);
    assert.ok(metrics.observed > 0 && metrics.reference > 0 && metrics.inside,
      "Rain and the climate normal must share the same plot and scale");
    assert.equal(metrics.partial, metrics.expectedPartial, "Partial coverage must match the month counts");
    assert.ok(metrics.source, "Source limits must remain visible");
    console.log("Precipitation monthly layout " + expectedViewport + ": " + JSON.stringify(metrics));
  }
  await checkRainLayout("mobile");
  await checkLayout(rainDaily);
  await checkLayout(rainMonthly);
  await tap(rainDaily);
  await until("Daily rainfall on mobile", () => rainMode(31));
  await checkLayout(rainRegion + " select");
  assert.equal(await run(`
    const select = document.querySelector(arguments[0] + " select");
    select.value = "2";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    return select.value;
  `, [rainRegion]), "2");
  await until("February daily rainfall", () => run(`
    const chart = document.querySelector(arguments[0]);
    return chart?.querySelectorAll(".ds-col").length === 28 &&
      chart.querySelector("input")?.value === "2026-02-01" &&
      document.documentElement.scrollWidth <= innerWidth + 1;
  `, [rainChart]));
  await tap(rainMonthly);
  await checkRainLayout("mobile");
  console.log("Mobile Chrome 390px: precipitation monthly/daily touch navigation, month selection and equal chart scale.");


  await request(session + "/url", "POST", {
    url: app + "/interventi-locali/allegheny-county-discounted-fares-pilot-2022",
  });
  const closureLink = 'a[href="https://comune.lamezia-terme.cz.it/it/news/1968862"]';
  await until("Municipal consultation closing notice is shown", () => has(closureLink));
  assert.equal(await run(`
    const link = document.querySelector(arguments[0]);
    const r = link.getBoundingClientRect();
    const page = document.querySelector('main') ?? document.body;
    return innerWidth === 390 && r.left >= 0 && r.right <= innerWidth + 1 &&
      document.documentElement.scrollWidth <= innerWidth + 1 &&
      page.textContent.includes("oltre 450 questionari compilati") &&
      page.textContent.includes("non un risultato sulla domanda di mobilità o un atto di adozione") &&
      !page.querySelector('a[href*="/161099"]');
  `, [closureLink]), true, "Local adaptation distinguishes consultation participation from findings or adoption");
  console.log("Mobile Chrome 390px: Lamezia traffic consultation is closed, with a direct official source.");


  await request(`${session}/url`, "POST", { url: app + "/stato-monitoraggio/" });
  await until("Visible climate provenance in the mobile source card", () => run(`
    const card = [...document.querySelectorAll("article")].find((item) =>
      item.getBoundingClientRect().width > 0 &&
      item.querySelector("h3")?.textContent.includes("anomalie climatiche giornaliere"));
    return innerWidth === 390 && card?.innerText.includes("Open-Meteo Forecast") &&
      card.innerText.includes("reanalisi ERA5") && card.innerText.includes("allerte meteo ufficiali");
  `));
  console.log("Mobile Chrome 390px: climate source status separates Forecast, ERA5 and official alerts.");

  // Distinct official sources have distinct acquisition dates and links to the
  // already-published municipal series and territorial comparison.
  const ispraSourceCards = [
    ["waste-collection-data", "Catasto dei rifiuti comunali", "16 dic 2026"],
    ["waste-territorial-comparison", "Rapporto Rifiuti Urbani", "2 gen 2027"],
  ];
  for (const [fragment,title,date] of ispraSourceCards) {
    const internalLink = 'a[href="/opendata?tema=climate-territory#'+fragment+'"]';
    const sourceCard = "article:has("+internalLink+")";
    const sourceSummary = sourceCard+" summary";
    await until("ISPRA source row "+fragment,()=>run(`
      const card=document.querySelector(arguments[0]);const heading=card?.querySelector("h3");
      return Boolean(innerWidth===390 && heading?.textContent.includes(arguments[1]) &&
        card.querySelector(".src-checked")?.textContent.includes(arguments[2]) &&
        document.documentElement.scrollWidth<=innerWidth+1);
    `,[sourceCard,title,date]));
    await checkLayout(sourceSummary);await tap(sourceSummary);
    await until("ISPRA source detail "+fragment,()=>run(`
      const card=document.querySelector(arguments[0]);const details=card?.querySelector("details");
      return Boolean(details?.open && card.innerText.includes("15 dic 2026") &&
        card.querySelector('a[href^="https://"]'));
    `,[sourceCard]));
    await checkLayout(sourceCard+" "+internalLink);
  }
  console.log("Mobile Chrome 390px: ISPRA municipal and territorial source cards retain distinct evidence dates and exact platform links.");

  const fuelEvidence=JSON.parse(await readFile(new URL("../artifacts/lamezia-trasparente/src/data/carburanti/oggi.json",import.meta.url),"utf8"));
  const fuelSource='article:has(a[href="/opendata/carburanti"])';
  const evidenceDate=new Intl.DateTimeFormat("it-IT",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(fuelEvidence.date));
  const editionDate=new Intl.DateTimeFormat("it-IT",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(fuelEvidence.date));
  await until("MIMIT daily source evidence date",()=>run(`
    const card=document.querySelector(arguments[0]);
    return Boolean(card?.querySelector("h3")?.textContent.includes("MIMIT") &&
      card.querySelector(".src-checked")?.textContent.includes("Ultima evidenza") &&
      card.querySelector(".src-checked")?.textContent.includes(arguments[1]) &&
      document.documentElement.scrollWidth<=innerWidth+1);
  `,[fuelSource,evidenceDate]));
  await checkLayout(fuelSource+" summary");await tap(fuelSource+" summary");
  await until("MIMIT edition and independent archive",()=>run(`
    const card=document.querySelector(arguments[0]);
    return Boolean(card?.querySelector("details")?.open && card.innerText.includes(arguments[1]) &&
      card.innerText.includes("impianti osservati") && card.innerText.includes("ciclo separato") && card.innerText.includes("ultimo tentativo non sono attestate") &&
      card.querySelector('a[href^="https://www.mimit.gov.it/"]'));
  `,[fuelSource,editionDate]));
  await checkLayout(fuelSource+' a[href="/opendata/carburanti"]');
  console.log("Mobile Chrome 390px: MIMIT daily source edition as evidence, no invented check time, and observed versus registered stations.");

  // Cross-check the annual coverage label against the actual archived
  // partitions, preserving the default exclusion of optional API observations.
  const fuelDir=new URL("../artifacts/lamezia-trasparente/public/fuel/",import.meta.url);
  const fuelNames=JSON.parse(await readFile(new URL("index.json",fuelDir),"utf8"));
  const fuelYear=fuelNames.at(-1).slice(0,4);
  const fuelToday=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Rome",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  async function expectedFuelYear(year,withApi=false) {
    const dates=new Map();
    for(const name of fuelNames.filter(name=>name.startsWith(year))) {
      const partition=JSON.parse(gunzipSync(await readFile(new URL(name+".bin",fuelDir))).toString());
      for(const date of Object.keys(partition)) if(date.startsWith(year)) dates.set(date,name);
    }
    const through=year===fuelToday.slice(0,4)?fuelToday:year+"-12-31";
    const count=[...dates].filter(([date,name])=>date<=through&&(withApi||name!=="2026_0api")).length;
    const days=(Date.parse(through)-Date.parse(year+"-01-01"))/86400000+1;
    return year+" · "+count+"/"+days+" giorni in archivio"+(year===fuelToday.slice(0,4)?" al "+through.split("-").reverse().join("/"):"");
  }
  await request(session + "/url", "POST", {url:app+"/opendata/carburanti"});
  const yearSelector='.fuel select[aria-label="Anno"]';
  const coverageLabel=".fuel .year-coverage";
  const latestFuelCoverage=await expectedFuelYear(fuelYear);
  await until("MIMIT annual actual coverage",()=>run(`
    const label=document.querySelector(arguments[0]),pump=document.querySelector(".fuel .pump");
    return Boolean(label?.textContent.includes(arguments[1]) && innerWidth===390 &&
      document.documentElement.scrollWidth<=innerWidth+1 &&
      label.getBoundingClientRect().right<=pump.getBoundingClientRect().left+1);
  `,[coverageLabel,latestFuelCoverage]));
  await checkLayout(yearSelector);
  const previousFuelYear=String(Number(fuelYear)-1);
  if(fuelNames.some(name=>name.startsWith(previousFuelYear))) {
    await run(`
      const select=document.querySelector(arguments[0]);select.value=arguments[1];
      select.dispatchEvent(new Event("change",{bubbles:true}));return select.value;
    `,[yearSelector,previousFuelYear]);
    const previousFuelCoverage=await expectedFuelYear(previousFuelYear);
    await until("MIMIT past year calendar denominator",()=>run(`
      const label=document.querySelector(arguments[0]),pump=document.querySelector(".fuel .pump");
      return Boolean(label?.textContent.includes(arguments[1]) && document.documentElement.scrollWidth<=innerWidth+1 &&
        label.getBoundingClientRect().right<=pump.getBoundingClientRect().left+1);
    `,[coverageLabel,previousFuelCoverage]));
    if(previousFuelYear==="2026"&&fuelNames.includes("2026_0api")) {
      const toggle='.fuel input[type="checkbox"]';
      await until("Optional API coverage toggle",()=>has(toggle));
      await tap(toggle);
      const integratedFuelCoverage=await expectedFuelYear(previousFuelYear,true);
      await until("Optional observations change archive numerator, not denominator",()=>run(`
        return document.querySelector(arguments[0])?.textContent.includes(arguments[1]);
      `,[coverageLabel,integratedFuelCoverage]));
    }
  }
  console.log("Mobile Chrome 390px: fuel archive coverage uses real dated partitions, current elapsed calendar and optional API switch.");

  const chronicle = ".cr-entry .cr-story .row-open";
  await request(session + "/url", "POST", { url: app + "/cronaca/" });
  await until("Chronicle on mobile", () => has(chronicle));
  await checkSectionCover("legalita");
  await until("Cronache title, date and six stories", () => run(`
    return document.querySelector(".lumera-cover h1")?.textContent.includes("Lamezia") &&
      document.querySelectorAll(".cr-entry .cr-stamp time").length === 6 &&
      document.documentElement.scrollWidth <= innerWidth + 1;
  `));
  await tap('.cr-pager [aria-label="Pagina successiva"]');
  await until("Next six episodes", () => has('.cr-pager [aria-label="Pagina 2"][aria-current="page"]'));
  await until("Previous page button enabled", () => has('.cr-pager button:first-child:enabled'));
  await tap('.cr-pager [aria-label="Pagina precedente"]');
  console.log("Cronache after back", await run(`return [document.querySelector('.cr-pager [aria-current]')?.textContent, document.activeElement?.className, document.querySelector('.cr-pager')?.getBoundingClientRect().top]`));
  await until("First six episodes", () => has('.cr-pager [aria-label="Pagina 1"][aria-current="page"]'));
  await tap(".cr-tool:last-child");
  await until("Chronicle tools visible", () => has('.cr-filters[data-tools="true"]'));
  await checkLayout(".cr-toggle");
  await checkLayout(".cr-query input");
  await tap(".cr-toggle");
  await until("Open mobile filters", () => has('.cr-toggle[aria-expanded="true"]'));
  await checkLayout("#cr-options select");
  await tap(".cr-toggle");
  await until("Close mobile filters", () => has('.cr-toggle[aria-expanded="false"]'));
  await checkLayout(chronicle);
  await tap(chronicle);
  await until("Multiple original publications on mobile", () => run(`
    return document.querySelectorAll('.cr-sources[open] a[href^="https://"]').length >= 2 &&
      document.documentElement.scrollWidth <= innerWidth + 1;
  `));
  await tap('.cr-views [data-mode="Mappa"]');
  await until("Atlante card with the episodes", () => run(`
    return document.querySelector(".cr-mappa .au-tela canvas")?.width > 0 &&
      !!document.querySelector(".cr-mappa .au-righe button");
  `));
  assert.equal(await has(".cr-entry, .cr-stat"), false, "The map does not repeat the episodes or the statistics");
  async function captureCronaca(view) {
    if (!process.env.OGGI_PREVIEW) return;
    await sleep(600);
    const {data} = await cdp("Page.captureScreenshot", {format:"png"});
    await writeFile("oggi-cronaca-"+view+".png", Buffer.from(data,"base64"));
  }
  await captureCronaca("mappa");
  await checkLayout(".cr-map-comandi select");
  await checkLayout(".cr-mappa .au-comandi button:last-child");
  await tap(".cr-mappa .au-righe button");
  await until("Selected place", () => has('.cr-mappa .au-righe button[aria-pressed="true"]'));
  await captureCronaca("luogo");
  await tap(".cr-mappa .au-comandi button:last-child");
  await until("Expanded map", () => run(`return document.querySelector(".au-intera[open] canvas")?.width > 0`));
  await captureCronaca("estesa");
  await checkLayout(".au-intera .au-comandi button:last-child");
  assert.ok(await run(`
    const note = document.querySelector(".au-intera[open] .au-limite");
    return note?.getBoundingClientRect().height > 0 && note.textContent.includes("Non misura il rischio");
  `), "The coverage caveat must remain in the fullscreen map");
  await tap(".au-intera .au-comandi button:last-child");
  await until("Back to map", async () => !(await has(".au-intera")));
  await tap('.cr-views [data-mode="Statistiche"]');
  await until("Monthly charts", () => has(".cr-month-grid button[data-month]"));
  assert.equal(await has(".cr-entry"), false, "The statistics view does not repeat the episodes");
  // The latest editorial update can be in January while all episodes are historical.
  // Choose an observed year before checking that the category ranking has rows.
  const statisticsPeriod = '.cr-stat select[aria-label="Periodo delle statistiche"]';
  assert.equal(await run(`
    const select = document.querySelector(arguments[0]);
    select.value = "2026";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    return select.value;
  `, [statisticsPeriod]), "2026");
  await until("Observed year selected", () => run(`
    return document.querySelector(arguments[0])?.value === "2026";
  `, [statisticsPeriod]));
  const categories = ".cr-stat-nav button:nth-child(2)";
  await checkLayout(categories);
  await tap(categories);
  await until("Ranking of the categories", () => has(".cr-rank button"));
  await checkLayout(".cr-rank button");
  console.log("Mobile Chrome 390px: Cronaca filters, article links and touch targets without horizontal overflow.");

  await request(`${session}/url`, "POST", { url: app + "/" });
  await until("Oggi sections", () => run(`
    return ['.oggi-week','.oggi-city','.oggi-comune','.oggi-memory']
      .every(s => document.querySelector(s+' .oggi-page a')) &&
      !!document.querySelector('.oggi-zone .oz-fonte a');
  `));
  await checkLayout('.oggi-city .civic-row');
  assert.equal(await run('return getComputedStyle(document.getElementById("oggi-zone")).color'),
    "rgb(255, 255, 255)", "The data heading stays white against the navy background");
  const drawnTopics = () => run(`
    return [...document.querySelectorAll(".oggi-zone .oz-scelta button[aria-pressed]")].map(b => b.textContent);
  `);
  const firstDraw = await drawnTopics();
  assert.equal(new Set(firstDraw).size, 3, "Oggi draws three different comparisons");
  for (const tab of [2, 3, 1]) {
    const choice = ".oggi-zone .oz-scelta button:nth-child("+tab+")";
    await tap(choice);
    await until("Oggi switches comparison "+tab, () => run(`
      const box = document.querySelector(".oggi-zone");
      const zones = [...box.querySelectorAll(".oz-zona")].map(a => new URL(a.href).pathname);
      return document.querySelector(arguments[0]).getAttribute("aria-pressed") === "true"
        && zones.length === 2 && zones[0] !== zones[1] && zones.every(p => p.startsWith("/zone/"))
        && new URL(box.querySelector(".oz-fonte a").href).searchParams.has("dato")
        && box.scrollWidth <= box.clientWidth + 1;
    `, [choice]));
  }
  await checkLayout(".oggi-zone .oz-scala input");
  await run('document.querySelector(".oggi-zone .oz-scala input").scrollIntoView({ block: "center" })');
  await tap(".oggi-zone .oz-scala input");
  await until("The scale reads a zone", () => run(`
    const scale = document.querySelector(".oggi-zone .oz-scala");
    const [name] = scale.querySelector("input").getAttribute("aria-valuetext").split(/, (?=\\S+( €)?$)/);
    return scale.querySelector("a").textContent.startsWith(name);
  `));
  await checkLayout(".oggi-zone .oz-scala a");
  await checkLayout(".oggi-zone .oz-qui button:last-child");
  await checkLayout(".oggi-zone .oz-scelta button:last-child");
  await tap(".oggi-zone .oz-scelta button:last-child");
  await until("Oggi draws again", async () => JSON.stringify(await drawnTopics()) !== JSON.stringify(firstDraw));
  const nextMemory = '.oggi-memory .oggi-pages button:last-child';
  await checkLayout(nextMemory);
  async function captureHome(view, width, height) {
    await cdp("Emulation.setDeviceMetricsOverride", {width, height, deviceScaleFactor:1, mobile:width<600});
    try {
      await sleep(220);
      const full = await run("return document.documentElement.scrollHeight");
      const {data} = await cdp("Page.captureScreenshot", {format:"png", captureBeyondViewport:true,
        clip:{x:0,y:0,width,height:full,scale:1}});
      await writeFile("oggi-"+view+".png", Buffer.from(data,"base64"));
    } finally {
      await cdp("Emulation.setDeviceMetricsOverride", {width:390,height:844,deviceScaleFactor:2,mobile:true});
    }
  }
  if (process.env.OGGI_PREVIEW) {
    await captureHome("mobile",390,844);
    await captureHome("desktop",1440,900);
  }
  await tap(nextMemory);
  await until("Memorie moves to the second scene", () => has('.oggi-memory .oggi-step:nth-of-type(3)[aria-current="page"]'));
  const exploreHome = 'nav[aria-label="Navigazione principale"] a[href="/esplora"]';
  await tap(exploreHome);
  const groupLegal = '.lx-grid a[href="/esplora/legalita"]';
  await until("Esplora shows Legalità", () => has(groupLegal));
  await checkLayout(groupLegal);
  await tap(groupLegal);
  const presidiLink = '.lx-detail .ap-paths a[href="/presidi"]';
  await until("Legalità opens on the press comparison and the municipal records", async () =>
    await has(".leg-months") && await has(".leg-matrix") && await has(presidiLink));
  await checkLayout(".leg-key");
  await checkLayout(presidiLink);
  await tap(presidiLink);
  await checkSectionCover("presidi");

  // The opening has two ways in. The guide keeps its permanent address.
  await request(`${session}/url`, "POST", { url: app + "/legalita/" });
  await checkSectionCover("legalita");
  const checks = 'nav[aria-label="Percorsi di verifica"] a[href="/legalita?percorso=riuso"]';
  await checkLayout(checks);
  await tap(checks);
  const step = 'section[aria-labelledby="guide-title"] ol a[href*="percorso=riuso&scheda="]';
  await until("Legalità opens the reuse checks", () => has(step));
  await checkLayout(step);
  console.log("Mobile Chrome 390px: Oggi opens Legalità and a topic leads to the relevant municipal controls.");

  await request(`${session}/url`, "POST", { url: app + "/contratti/" });
  const contractSearch = "#contratti-copia-query";
  const contractCopy = 'section[aria-labelledby="contratti-copia-titolo"]';
  await until("Public contract snapshot in the static build", () => has(contractSearch));
  await checkSectionCover("contratti");
  await checkLayout(contractSearch);
  assert.equal(await run(`
    const copy = document.querySelector(arguments[0]);
    return copy.innerText.includes("Questa copia del") &&
      copy.innerText.includes("Non è un elenco completo") &&
      [...copy.querySelectorAll("a")].some(link =>
        link.href.startsWith("https://") && link.innerText.includes("ANAC"));
  `, [contractCopy]), true, "The snapshot must state its date, scope and official source");
  await tap(contractSearch);
  const contractInput = await request(`${session}/element`, "POST",
    { using: "css selector", value: contractSearch });
  const contractInputId = contractInput["element-6066-11e4-a52e-4f735466cecf"];
  assert.ok(contractInputId, "Requires a real search input");
  await request(`${session}/element/${contractInputId}/value`, "POST", { text: "B63A87D3EA" });
  await until("Exact Nike CIG in the public snapshot", () => run(`
    const copy = document.querySelector(arguments[0]);
    const rows = copy.querySelectorAll("li");
    return rows.length === 1 && rows[0].querySelector("code")?.textContent === "B63A87D3EA" &&
      copy.querySelector('[role="status"]')?.textContent === "1 risultato";
  `, [contractCopy]));
  console.log("Mobile Chrome 390px: dated public contract snapshot, official source and exact CIG search with a touch target.");

  // A location profile must open the precise record, not the generic supplier list.
  const civicEdition = JSON.parse(await readFile(new URL("../artifacts/lamezia-trasparente/dist/public/data/atlante-civico.json", import.meta.url), "utf8"));
  const procurement = civicEdition.archiveIndex.references.find(r => r.archive === "gare" && r.href.startsWith("/temi?rif=") && r.source?.startsWith("/contratti/"));
  assert.ok(procurement, "Requires a real public procurement reference with a documented place");
  const procurementPlace = procurement.links[0].id;
  const procurementSection = 'details[data-archive="gare"]';
  const procurementOuter = 'details.tm-relations:has(> ' + procurementSection + ') > summary';
  const procurementSummary = procurementSection + ' > summary';
  const procurementLink = procurementSection + ' a[href="' + procurement.href + '"]';
  await request(session + "/url", "POST", { url: app + "/temi?luogo=" + encodeURIComponent(procurementPlace) });
  await until("Procurement archive in the selected place", () => has(procurementOuter));
  await checkLayout(procurementOuter); await tap(procurementOuter);
  await checkLayout(procurementSummary); await tap(procurementSummary);
  await until("Exact procurement link in the open archive", () => run(`
    const link = document.querySelector(arguments[0]);
    return link?.getClientRects().length > 0 && link.closest("li")?.querySelector("small a")?.getAttribute("href") === arguments[1];
  `, [procurementLink, procurement.source]));
  await checkLayout(procurementLink);
  const procurementSource = procurementSection + ' li:has(a[href="' + procurement.href + '"]) small a';
  await checkLayout(procurementSource);
  await tap(procurementLink);
  await until("Focused procurement reference, original dossier and no overflow", async () =>
    new URL(await request(session + "/url")).searchParams.get("rif") === new URL(procurement.href, app).searchParams.get("rif") &&
    await run(`
      const selected = document.querySelector('.ct-entry[data-focused="true"]');
      return selected?.querySelector("h3 a")?.getAttribute("href") === arguments[0] &&
        selected.querySelector("details")?.open && document.documentElement.scrollWidth <= innerWidth + 1;
    `, [procurement.source]));
  console.log("Mobile Chrome 390px: precise procurement reference from the location, source retained and 44px touch targets.");

  // Aggregate coverage distinguishes true source gaps from general scope and limits.
  const coverageSummary = 'details.tm-relations:has(> ul > li[data-coverage="gare"]) > summary';
  await request(session + "/url", "POST", { url: app + "/temi?luogo=comune%3A079160" });
  await until("Municipal archive coverage disclosure", () => has(coverageSummary));
  await checkLayout(coverageSummary); await tap(coverageSummary);
  for (const key of ["gare", "pagamenti"]) {
    const coverage = civicEdition.archiveIndex.coverage[key];
    const reasonLabels = { da_verificare: "da localizzare", generale: "senza sede specifica",
      comunale: "ambito comunale", limitato: "dati limitati", identita_assente: "identità assente",
      tipo_diverso: "tipo non corrispondente", finanziamento: "finanziamento non riconciliato",
      non_pubblicabile: "rimando non pubblicabile" };
    assert.ok(coverage.unlinked);
    assert.equal(Object.values(coverage.unlinked).reduce((a,b) => a+b, 0)+coverage.linked, coverage.examined);
    const expected = Object.entries(coverage.unlinked).filter(([,n]) => n > 0).map(([reason,n]) => n + " " + reasonLabels[reason]);
    await until("All disjoint coverage reasons visible for " + key, () => run(`
      const row = document.querySelector('[data-coverage="' + arguments[0] + '"]');
      return row?.getClientRects().length > 0 && row.innerText.includes(arguments[1]) &&
        arguments[2].every(label => row.innerText.includes(label)) && document.documentElement.scrollWidth <= innerWidth+1;
    `, [key, coverage.linked + " su " + coverage.examined, expected]));
  }
  console.log("Mobile Chrome 390px: municipal coverage separates unresolved places, general scope and publication limits.");

  // An independently documented digital service has municipal scope, not a physical site.
  const cloudRef = "progetto:C81C22001090006";
  const cloudAct = "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/digitale/attopubblicato_2023_3_1159.pdf#page=1";
  const cloudProject = civicEdition.records.find(r => r.id === cloudRef);
  assert.ok(cloudProject && cloudProject.geoScope === "comunale" && cloudProject.placeIds.length === 0);
  await request(session + "/url", "POST", { url: app + "/temi?rif=" + encodeURIComponent(cloudRef) });
  await until("Digital project with municipal evidence, no physical site assumed", () => run(`
    const card = document.querySelector('.ct-entry[data-focused="true"]');
    const evidence = card?.querySelector('details[open]');
    const source = evidence && [...evidence.querySelectorAll('a')].find(a => a.getAttribute('href') === arguments[0]);
    return source?.getClientRects().length > 0 && source.innerText.includes('1159') &&
      evidence.innerText.includes('ambito cittadino') && document.documentElement.scrollWidth <= innerWidth+1;
  `, [cloudAct]));
  console.log("Mobile Chrome 390px: documented municipal cloud service, exact original act and no invented location.");

  const wasteRef = "progetto:C81E23000070006";
  const wasteAct = "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/miglioramento-raccolta-differenziata-citt-di-lamezia-terme-attraverso-strutture-intelligenti/copia_delibera_n_190_prop_2025_1657_1.pdf#page=2";
  const wasteProject = civicEdition.records.find(r => r.id === wasteRef);
  assert.ok(wasteProject && wasteProject.geoScope === "comunale" && wasteProject.placeIds.length === 0);
  await request(session + "/url", "POST", { url: app + "/temi?rif=" + encodeURIComponent(wasteRef) });
  await until("Waste network with municipal evidence, sites not asserted", () => run(`
    const card = document.querySelector('.ct-entry[data-focused="true"]');
    const evidence = card?.querySelector('details[open]');
    const source = evidence && [...evidence.querySelectorAll('a')].find(a => a.getAttribute('href') === arguments[0]);
    return source?.getClientRects().length > 0 && source.innerText.includes('190') &&
      source.innerText.includes('siti puntuali non attestati') &&
      evidence.innerText.includes('ambito cittadino') && document.documentElement.scrollWidth <= innerWidth+1;
  `, [wasteAct]));
  console.log("Mobile Chrome 390px: documented service network, no invented installation sites.");

  await request(`${session}/url`, "POST", { url: app + "/pnrr/" });
  const pnrrHeader = ".pnrr-heading";
  const regisLink = pnrrHeader + ' a[href="https://cruscotto-italia.dati.gov.it/data/pnrr/079160.json"]';
  await until("PNRR heading and search", async () =>
    await has(pnrrHeader + " h1") && await has(pnrrHeader + ' a[href="#pnrr-filters"]'));
  const incompleteOpenCup = await run(`
    return document.querySelector(arguments[0]).innerText.includes("OpenCUP: verifica incompleta (");
  `, [pnrrHeader]);
  assert.equal(await has(regisLink), incompleteOpenCup, "Show ReGiS only when OpenCUP verification is incomplete");
  if (incompleteOpenCup) {
    await checkLayout(regisLink);
    assert.equal(await run(`
      const link = document.querySelector(arguments[0]);
      const bounds = link.getBoundingClientRect();
      return bounds.top >= 0 && bounds.bottom <= innerHeight &&
        link.target === "_blank" && link.relList.contains("noopener") &&
        link.parentElement.innerText.includes("non aggiorna le schede OpenCUP");
    `, [regisLink]), true, "Source link and limitation must be reachable from the first view");
    console.log("Mobile Chrome 390px: ReGiS source link in first view, separate from OpenCUP, without horizontal overflow.");
  }

  // Verify a real retained copy before opening any detailed source dossier.
  const pnrrSnapshot=JSON.parse(await readFile(new URL("../data/public/canonical/civic-snapshot.json",import.meta.url),"utf8")).pnrr;
  const staleCup=pnrrSnapshot.projects.find(p=>p.opencup&&p.opencup_acquisition?.status==="stale");
  if(staleCup) {
    const row='.pnrr-row[id="pnrr-project-'+staleCup.cup+'"]';
    const badge=row+" .pnrr-opencup-state";
    await until("Visible retained OpenCUP status before dossier",()=>run(`
      const node=document.querySelector(arguments[0]),card=node?.closest("article");
      return Boolean(node?.textContent.includes("OpenCUP: copia da aggiornare") &&
        node.getBoundingClientRect().width>0 && !card?.querySelector(".pnrr-dossier")?.open &&
        document.documentElement.scrollWidth<=innerWidth+1);
    `,[badge]));
    const toggle=row+" .pnrr-dossier > summary";
    await checkLayout(toggle);await tap(toggle);
    const summary=row+' details[data-testid^="pnrr-opencup-"] > summary';
    await until("Retained OpenCUP edition visible in the closed source detail",()=>run(`
      const header=document.querySelector(arguments[0]),details=header?.closest("details");
      return Boolean(header?.innerText.includes("OpenCUP: copia da aggiornare") &&
        header.innerText.includes("copia acquisita il") && !details?.open &&
        document.documentElement.scrollWidth<=innerWidth+1);
    `,[summary]));
    await checkLayout(summary);
    console.log("Mobile Chrome 390px: OpenCUP retained copy status is visible before dossier and source detail expansion.");
  }

  await request(session, "DELETE");
  session = undefined;
  const desktop = await request("/session", "POST", { capabilities: { alwaysMatch: {
    browserName: "chrome",
    "goog:chromeOptions": {
      args: ["--headless=new", "--disable-background-networking", "--window-size=1440,900"],
    },
  } } });
  assert.ok(desktop.sessionId, "Requires a live desktop Chrome session");
  session = `/session/${desktop.sessionId}`;

  async function checkDesktop(path, selector, section) {
    await until("Desktop route and evidence link: " + path, async () =>
      (await request(`${session}/url`)) === app + path && await has(selector));
    const actual = await run(`
      return { viewport: innerWidth, touches: navigator.maxTouchPoints,
        horizontalOverflow: document.documentElement.scrollWidth - innerWidth };
    `);
    assert.ok(actual.viewport >= 1200, "Must use a desktop layout viewport");
    assert.equal(actual.touches, 0, "Must not use mobile touch emulation");
    assert.ok(actual.horizontalOverflow <= 1, "Desktop page must not spill horizontally");
    await checkEvidence(section);
  }
  const checkDossier = () => checkDesktop(proposalPath, first, 'section[aria-label="Sedute collegate"]');
  const checkMeeting = () => checkDesktop(meetingPath, second, 'section[aria-label="Proposte civiche collegate"]');
  async function clickDesktop(selector) {
    const element = await request(`${session}/element`, "POST", { using: "css selector", value: selector });
    const id = element["element-6066-11e4-a52e-4f735466cecf"];
    assert.ok(id, "Requires a real WebDriver link element");
    await request(`${session}/element/${id}/click`, "POST", {});
  }

  await request(`${session}/url`, "POST", { url: app + proposalPath });
  await checkDossier();
  await request(`${session}/refresh`, "POST", {});
  await checkDossier();
  await clickDesktop(first);
  await checkMeeting();
  await request(`${session}/back`, "POST", {});
  await checkDossier();
  await request(`${session}/forward`, "POST", {});
  await checkMeeting();
  await request(`${session}/refresh`, "POST", {});
  await checkMeeting();
  await clickDesktop(second);
  await checkDossier();
  console.log("Desktop Chrome: shared dossier URL, refresh on both routes, browser back/forward, reverse link, source and limitation, no horizontal overflow.");

  // Exercise native sequential focus, not element.focus() or synthetic DOM clicks.
  async function pressKey(key, reverse = false) {
    const actions = [
      ...(reverse ? [{type: "keyDown", value: "\uE008"}] : []),
      {type: "keyDown", value: key}, {type: "keyUp", value: key},
      ...(reverse ? [{type: "keyUp", value: "\uE008"}] : []),
    ];
    await request(session + "/actions", "POST", { actions: [{type: "key", id: "keyboard", actions}] });
  }
  async function tabTo(selector) {
    for (let i = 0; i < 80; i++) {
      await pressKey("\uE004");
      if (await run("return document.activeElement?.matches(arguments[0])", [selector])) {
        assert.equal(await run("return document.activeElement.matches(':focus-visible')"), true,
          "The reached link must match the browser keyboard focus-visible state");
        return;
      }
    }
    assert.fail("Link not reached by sequential keyboard focus: " + selector);
  }

  await request(session + "/url", "POST", { url: app + proposalPath });
  await checkDossier();
  await tabTo(first);
  await pressKey("\uE004", true);
  assert.equal(await run("return document.activeElement?.matches(arguments[0])", [first]), false,
    "Shift+Tab must move focus away from the dossier link");
  await pressKey("\uE004");
  assert.equal(await run("return document.activeElement?.matches(arguments[0])", [first]), true,
    "Tab must return to the same dossier link");
  await pressKey("\uE007");
  await checkMeeting();
  await tabTo(second);
  await pressKey("\uE007");
  await checkDossier();
  console.log("Desktop Chrome keyboard: native Tab, Shift+Tab and Enter on both civic links, with focus-visible state and evidence preserved.");

  await request(session + "/url", "POST", { url: app + climatePath });
  await until("Desktop climate year selector", () => has('select[aria-label="Anno del dataset climatico"]'));
  assert.equal(await run(`
    const year = document.querySelector('select[aria-label="Anno del dataset climatico"]');
    year.value = "2026";
    year.dispatchEvent(new Event('change', { bubbles: true }));
    return year.value;
  `), "2026");
  await until("Desktop rainfall 2026", () => run('return document.getElementById("precipitation-series-title")?.textContent.includes("2026")'));
  await checkRainLayout("desktop");
  await clickDesktop(rainDaily);
  await until("Daily rainfall on desktop", () => rainMode(31));
  assert.equal(await run(`
    const select = document.querySelector(arguments[0] + " select");
    select.value = "2";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    return select.value;
  `, [rainRegion]), "2");
  await until("February daily rainfall on desktop", () => run(`
    const chart = document.querySelector(arguments[0]);
    return chart?.querySelectorAll(".ds-col").length === 28 &&
      chart.querySelector("input")?.value === "2026-02-01" &&
      document.documentElement.scrollWidth <= innerWidth + 1;
  `, [rainChart]));
  await clickDesktop(rainMonthly);
  await checkRainLayout("desktop");
  await request(session + "/refresh", "POST", {});
  await until("Climate year selector after refresh", () => has('select[aria-label="Anno del dataset climatico"]'));
  assert.equal(await run(`
    const year = document.querySelector('select[aria-label="Anno del dataset climatico"]');
    year.value = "2026";
    year.dispatchEvent(new Event('change', { bubbles: true }));
    return year.value;
  `), "2026");
  await until("Desktop rainfall 2026 after refresh", () => run('return document.getElementById("precipitation-series-title")?.textContent.includes("2026")'));
  await checkRainLayout("desktop");
  assert.equal(new URL(await request(session + "/url")).searchParams.get("dataset"), "lamezia-climate-daily");
  // The return control is at the top of a long detail. Centre it explicitly
  // so WebDriver does not align its click point underneath the fixed header.
  // Verify a real, unobstructed hit target before the native WebDriver click.
  const climateBack = "#opendata-dataset-navigation button:first-of-type";
  await run(`document.querySelector(arguments[0]).scrollIntoView({block: "center", behavior: "instant"});`, [climateBack]);
  await until("Desktop climate return control is unobstructed", () => run(`
    const el = document.querySelector(arguments[0]);
    const rect = el?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return false;
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return el.textContent.includes("Torna ai dataset") && el.contains(hit);
  `, [climateBack]));
  await clickDesktop(climateBack);
  await until("Return to the climate dataset catalog", async () =>
    new URL(await request(session + "/url")).searchParams.get("tema") === "climate-territory" &&
    !new URL(await request(session + "/url")).searchParams.has("dataset") &&
    await has("#opendata-open-lamezia-climate-daily"));
  console.log("Desktop Chrome: precipitation layout, daily/monthly controls, shared dataset refresh and return to catalog.");

  await request(session + "/url", "POST", { url: app + "/cronaca/" });
  await until("Chronicle on desktop", () => has(chronicle));
  await clickDesktop(".cr-catalogue > summary");
  await until("Full chronicle catalogue and desktop filters", () => run(`
    const codes = [...document.querySelectorAll(".cr-catalogue[open] button[data-tipo]")].map(b => b.dataset.tipo);
    const mast = document.querySelector(".cr-mast img");
    return mast?.naturalWidth > 0 && innerWidth >= 1200 &&
      codes.length === 75 && new Set(codes).size === 75 &&
      codes.filter(code => !code.startsWith("CG")).length === 69 &&
      ["CG01", "CG02", "CG03", "CG04", "CG05", "CG06"].every(code => codes.includes(code)) &&
      document.querySelector("#cr-options select").getBoundingClientRect().width > 0 &&
      document.documentElement.scrollWidth <= innerWidth + 1;
  `));
  console.log("Desktop Chrome: Cronaca artwork, catalogue and filters without horizontal overflow.");

} finally {
  if (session) await request(session, "DELETE").catch(() => {});
  service.kill();
}
