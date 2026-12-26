// Public deployment only. A PR run checks the published site, not a preview build.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const origin = 'https://lamezia-trasparente.pages.dev';
const source = fs.readFileSync('artifacts/lamezia-trasparente/src/Router.tsx','utf8');
const inventory = code => [...new Set([...code.matchAll(/\bpath\s*=\s*["'](\/[^'"]*)["']/g)]
  .map(m => m[1]).filter(p => !/^\/(admin|redazione|sign-in|sign-up)(\/|$)/.test(p)))];
const routes = inventory(source);
const fixed = routes.filter(p => !p.includes(':'));
const templates = routes.filter(p => p.includes(':'));
function matches(pattern, path) {
  const segments = path.split('/');
  const parts = pattern.split('/');
  return !fixed.includes(path) && segments.length === parts.length &&
    parts.every((v,i) => v.startsWith(':') ? /^[\p{Letter}\p{Number}_.%-]+$/u.test(segments[i]) : v === segments[i]);
}
assert.deepEqual(inventory('<Route path="/admin/x"/><Route path="/redazione"/><Route path="/" />'), ['/']);
assert(fixed.includes('/') && fixed.includes('/esplora') && templates.includes('/contratti/:id'));
assert(matches('/contratti/:id','/contratti/123'));
assert(!matches('/monitoraggio/:id','/monitoraggio/nuovo'));
assert(!matches('/contratti/:id','/contratti/123/x'));
console.log({fixed: fixed.length, templates: templates.length});
if (process.argv.includes('--test')) process.exit(0);

const homeOnly = process.argv.includes('--home');
const views = {mobile:[390,844],desktop:[1440,900]};
const links = new Set();
const report = {origin, started:new Date().toISOString(), views, routes, pages:[], missing:[]};
async function capture(browser,path,pattern) {
  const dir = path === '/' ? 'home' : 'page-' + report.pages.length;
  fs.mkdirSync('captures/'+dir,{recursive:true});
  const item = {pattern,path,dir,results:{}};
  report.pages.push(item);
  for (const [view,[width,height]] of Object.entries(views)) {
    const page = await browser.newPage({viewport:{width,height},locale:'it-IT',timezoneId:'Europe/Rome',
      reducedMotion:'reduce',isMobile:view==='mobile',hasTouch:view==='mobile'});
    try {
      const response = await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:25000});
      if (!response?.ok()) throw Error('HTTP '+response?.status());
      await page.waitForFunction(() => document.body.innerText.trim().length > 80 &&
        !document.querySelector('main [aria-busy="true"]'),null,{timeout:15000});
      await page.waitForLoadState('networkidle',{timeout:3500}).catch(()=>{});
      await page.evaluate(()=>document.fonts.ready);
      const final = new URL(page.url());
      if (final.origin !== origin || !inventory('path="'+final.pathname+'"').length) throw Error('Unexpected redirect '+final.pathname);
      for (const url of await page.locator('a[href]').evaluateAll(nodes=>nodes.map(a=>a.href))) {
        if (url?.startsWith(origin+'/')) links.add(new URL(url).pathname.replace(/\/$/,''));
      }
      const result = item.results[view] = {final:final.pathname,title:await page.title()};
      for (const fullPage of [false,true]) {
        await page.screenshot({path:'captures/'+dir+'/'+view+(fullPage?'-full':'')+'.png',
          fullPage,animations:'disabled',timeout:20000});
      }
      if (await page.getByRole('heading',{name:/^(404|pagina non trovata|qualcosa è andato storto)/i}).count())
        result.error = 'Error page';
    } catch (e) {
      item.results[view] = {error:e.message.slice(0,250)};
    } finally { await page.close(); }
  }
  console.log(path,JSON.stringify(item.results));
  if(!homeOnly) fs.writeFileSync('captures/report.json',JSON.stringify(report,null,2));
}
async function run(){
  const browser = await require('playwright').chromium.launch({channel:'chrome'});
  try {
    await capture(browser,'/','/');
    if (!homeOnly) {
      const queue = fixed.filter(path=>path!=='/');
      async function worker(){
        while(queue.length) {
          const path = queue.shift();
          await capture(browser,path,path);
        }
      }
      await Promise.all([worker(),worker()]);
      for (const pattern of templates) {
        // The retired /bandi/:slug alias redirects to /contratti even without a live listing.
        if(pattern==='/bandi/:slug' && ![...links].some(p=>matches(pattern,p))) {
          await capture(browser,'/bandi/archivio',pattern);
          continue;
        }
        const sample = [...links].filter(p=>matches(pattern,p)).sort();
        if (!sample.length) report.missing.push(pattern);
        for (const path of pattern==='/esplora/:ramo'?sample:sample.slice(0,1))
          await capture(browser,path,pattern);
      }
    }
  } finally {
    await browser.close();
    const failed = report.pages.filter(p=>Object.values(p.results).some(v=>v.error));
    fs.writeFileSync(homeOnly?'captures/home/report.json':'captures/report.json',JSON.stringify(report,null,2));
    const summary = ['## Public screenshots', origin, 'Pages attempted: '+report.pages.length,
      'Errors: '+failed.map(p=>p.path).join(', '),'No sample link: '+report.missing.join(', ')].join('\n\n');
    if(process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary+'\n');
    if(failed.length || report.missing.length) process.exitCode=1;
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});
