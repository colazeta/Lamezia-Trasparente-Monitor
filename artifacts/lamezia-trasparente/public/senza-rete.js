/*
 * Quando manca la rete, chi apre o ricarica il sito trova la lumera spenta al
 * posto della pagina del browser. Questo file fa solo questo: ogni pagina
 * continua ad arrivare dalla rete, e nessun contenuto del sito resta salvato
 * sul dispositivo, tranne i tre file della scena (40 KB).
 *
 * Per toglierlo si pubblica al suo posto una versione che, in `activate`,
 * chiama `self.registration.unregister()`. Le regole sono in
 * docs/design/senza-rete.md.
 */
const SCENE = "lumera-spenta-1";
const folder = new URL("spenta/", self.location).href;
const files = ["buio.webp", "finestre.webp", "carattere.woff"].map((name) => folder + name);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SCENE).then((cache) => cache.addAll(files)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith("lumera-spenta-") && name !== SCENE) await caches.delete(name);
      // La richiesta parte subito, senza aspettare che questo file si avvii.
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.mode === "navigate" && request.method === "GET") event.respondWith(open(event));
  else if (files.includes(request.url))
    event.respondWith(caches.match(request).then((saved) => saved || fetch(request)));
});

async function open(event) {
  try {
    return (await event.preloadResponse) || (await fetch(event.request));
  } catch {
    return new Response(page, {
      status: 503,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
}

const page = `<!doctype html>
<html lang="it">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#02152f">
<meta name="robots" content="noindex">
<title>Non c’è rete — a Lumera</title>
<style>
@font-face { font-family: Lumera; src: url(${folder}carattere.woff); }
@property --reach { syntax: "<percentage>"; inherits: true; initial-value: 0%; }
* { box-sizing: border-box; margin: 0; }
html { background: hsl(215 92% 9.6%); color: hsl(41 100% 93%); font-family: Lumera, system-ui, sans-serif; }
main { position: relative; min-height: 100svh; overflow: clip; padding: clamp(1.25rem, 5vw, 5rem); }
main > * { position: relative; z-index: 1; }
.name { font-size: 1.375rem; letter-spacing: -.03em; }
.name span, h1::after { color: hsl(17 100% 64%); }
h1 { margin-top: clamp(2.5rem, 9svh, 6rem); max-width: 8em; font-size: clamp(3rem, 7vw, 6rem); font-weight: 800; line-height: .96; letter-spacing: -.055em; text-wrap: balance; }
h1::after { content: "."; content: "." / ""; }
button { min-height: 3rem; margin-top: 1.5rem; padding: 0 1.4rem; border: 0; border-radius: .5rem; background: hsl(41 100% 93%); color: hsl(215 92% 9.6%); font: inherit; font-size: 1.0625rem; letter-spacing: -.01em; cursor: pointer; }
button:hover { background: hsl(37 100% 72%); }
button:focus-visible { outline: 3px solid hsl(37 100% 72%); outline-offset: 3px; }
.scene { position: absolute; z-index: 0; right: 0; bottom: 0; width: max(100%, 54svh); aspect-ratio: 1024 / 1140; container-type: inline-size; mask-image: linear-gradient(transparent, black 14%); }
.scene > *, .light img { position: absolute; inset: 0; width: 100%; height: 100%; }
.light, .windows { mask-image: radial-gradient(circle at 65.6% 45%, black calc(var(--reach) * .6), transparent var(--reach)); }
.light { --reach: 0%; transition: --reach 1.7s cubic-bezier(.2, .7, .25, 1) .1s; }
.lit .light { --reach: 160%; }
.windows { --reach: 160%; }
.scene > .ember { inset: 52.5% auto auto 65.2%; width: .9%; height: auto; aspect-ratio: 1; border-radius: 50%; background: hsl(18 100% 55%); box-shadow: 0 0 1.6cqw .5cqw hsl(18 100% 50% / .55); transition: scale .2s; }
.try .ember { scale: 2.1; }
.lit .ember { opacity: 0; }
.scene > .smoke { inset: 17% auto auto 58.6%; width: 14.5%; height: auto; overflow: visible; filter: blur(.35cqw); opacity: 0; }
.smoke path { stroke: hsl(212 34% 76%); stroke-width: 7; stroke-linecap: round; stroke-dasharray: 90 300; stroke-dashoffset: 90; }
.smoke path + path { stroke-width: 4; }
.scene > .flame { inset: 28.25% auto auto 58.4%; width: 18.75%; height: 26.84%; background-size: 1200% 100%; transform-origin: 38.5% 95%; scale: .35 0; transition: scale .5s cubic-bezier(.3, 1.4, .5, 1); }
.lit .flame { scale: 1; }
.lit button { visibility: hidden; }
@media (min-width: 55rem), (min-width: 40rem) and (orientation: landscape) {
  main { display: grid; align-content: center; }
  .name { position: absolute; top: clamp(1.25rem, 3vw, 2.5rem); left: clamp(1.25rem, 5vw, 5rem); }
  h1 { margin-top: 0; max-width: 40vw; }
  button { justify-self: start; }
  .scene { top: 0; bottom: auto; width: clamp(90svh, 58vw, 120svh); mask-image: linear-gradient(90deg, transparent, black 26%); }
}
@media (prefers-reduced-motion: no-preference) {
  .windows { animation: town 5s ease-out both; }
  .smoke { animation: rise 4.4s ease-out both; }
  .smoke path { animation: curl 2.2s linear 2; }
  .smoke path + path { animation-delay: .5s; animation-duration: 1.95s; }
  .try .smoke, .lit .smoke, .try .smoke path { animation: none; }
  .flame { animation: frames 1.05s steps(12, jump-none) infinite; }
}
@media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
@keyframes town { from { --reach: 0%; } to { --reach: 160%; } }
@keyframes rise { 0%, 100% { opacity: 0; } 14% { opacity: .62; } 60% { opacity: .4; } }
@keyframes curl { from { stroke-dashoffset: 90; } to { stroke-dashoffset: -260; } }
@keyframes frames { to { background-position-x: 100%; } }
</style>
<main>
  <p class="name"><span>a</span> Lumera</p>
  <h1 aria-live="polite">Non c’è rete</h1>
  <button type="button">Riprova</button>
  <div class="scene" aria-hidden="true">
    <img src="${folder}buio.webp" alt="">
    <div class="light"><img alt=""></div>
    <img class="windows" src="${folder}finestre.webp" alt="">
    <svg class="smoke" viewBox="0 0 100 240" fill="none"><path d="M46 238c-14-30 26-44 14-78-10-28-34-36-20-70 9-22 26-28 18-60"/><path d="M50 236c16-26-12-48 0-74 12-26 24-40 8-66-10-18-8-34 0-52"/></svg>
    <span class="ember"></span>
    <span class="flame"></span>
  </div>
</main>
<script>
const root = document.documentElement, title = document.querySelector("h1");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
let busy = false;
function say(text) { title.textContent = text; document.title = text + " — a Lumera"; }
if (navigator.onLine) say("Il sito non risponde");
const reached = () => fetch(location.href, { method: "HEAD", cache: "no-store" }).then(() => true, () => false);
async function tryAgain() {
  if (busy) return;
  busy = true;
  root.classList.add("try");
  const [found] = await Promise.all([reached(), wait(450)]);
  if (found) return light();
  root.classList.remove("try");
  say(navigator.onLine ? "Il sito non risponde" : "Non c’è rete");
  busy = false;
}
async function light() {
  busy = true;
  const picture = document.querySelector(".light img"), flame = new Image();
  picture.src = "${folder}scena-media.webp";
  flame.src = "${folder}fiamma.webp";
  await Promise.race([Promise.allSettled([picture.decode(), flame.decode()]), wait(2500)]);
  document.querySelector(".flame").style.backgroundImage = "url(" + flame.src + ")";
  say(title.textContent.startsWith("Il sito") ? "Il sito è tornato" : "La rete è tornata");
  root.classList.add("lit");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) await wait(1500);
  location.reload();
}
document.querySelector("button").onclick = tryAgain;
// Al ritorno della rete il collegamento può non essere ancora pronto: qualche tentativo ravvicinato.
addEventListener("online", async () => {
  for (const pause of [200, 900, 1500, 2500]) {
    await wait(pause);
    if (busy) return;
    if (await reached()) return busy || light();
  }
});
// Un Wi-Fi senza internet non avvisa quando la rete torna: si guarda ogni tanto, a pagina visibile.
setInterval(async () => {
  if (!busy && !document.hidden && (await reached()) && !busy) light();
}, 7000);
</script>
</html>`;
