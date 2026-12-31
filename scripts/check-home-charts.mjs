/** Verify that the comparisons between zones fill the home card at every width. */
import assert from "node:assert/strict";

export async function checkHomeCharts({ run, until, go, cdp }) {
  // ChromeDriver mobile emulation can reset the metrics on a navigation.
  // Navigate once, then resize and assert the actual effective viewport.
  await go("/");
  for (const width of [390, 960, 1024, 1440, 1920]) {
    await cdp("Emulation.setDeviceMetricsOverride", {
      width, height: 900, deviceScaleFactor: 1, mobile: width === 390,
    });
    await until(`Viewport ${width}`, () => run(`
      return Math.abs(innerWidth-arguments[0]) <= 1 &&
        matchMedia("(min-width:60rem)").matches === (arguments[0] >= 960);
    `, [width]));
    await until("Confronti in home", () => run('return document.querySelectorAll(".oggi-zone .oz-zona").length === 2 && !!document.querySelector(".oggi-memory")'));
    for (const tab of [0, 1, 2]) {
      await run('document.querySelectorAll(".oggi-zone .oz-scelta button")[arguments[0]].click()', [tab]);
      await until("Confronto " + tab, () => run(`
        return document.querySelectorAll(".oggi-zone .oz-scelta button")[arguments[0]].getAttribute("aria-pressed") === "true";
      `, [tab]));
      // The two zones enter 80 ms apart: measure them once they have landed.
      await until("Zone ferme " + tab, () => run(`
        return [...document.querySelectorAll(".oggi-zone .oz-zona")].every((e) => e.getAnimations().every((a) => a.playState === "finished"));
      `));
      const layout = await run(`
        const card = document.querySelector(".oggi-zone");
        const c = card.getBoundingClientRect(), m = document.querySelector(".oggi-memory").getBoundingClientRect();
        const style = getComputedStyle(card);
        const available = card.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        const row = card.querySelector(".oz-estremi").getBoundingClientRect();
        const [a, b] = [...card.querySelectorAll(".oz-zona")].map(e => e.getBoundingClientRect());
        const targets = [...card.querySelectorAll(".oz-scelta button, .oz-fonte a")].map(e => e.getBoundingClientRect());
        return { viewport: innerWidth, name: card.querySelector("h3").textContent, width: row.width, available,
          pair: Math.abs(a.top-b.top) < 2 && Math.abs(a.width-b.width) < 2 && a.right <= b.left,
          touch: targets.every(t => t.width >= 43.5 && t.height >= 43.5),
          fits: [...card.querySelectorAll("*")].every(e => { const r = e.getBoundingClientRect(); return !r.width || r.left >= c.left-1 && r.right <= c.right+1; }) &&
            document.documentElement.scrollWidth <= innerWidth+1,
          arranged: arguments[0] >= 960 ? Math.abs(c.top-m.top) < 2 && m.left >= c.right : m.top >= c.bottom-1 };
      `, [width]);
      assert.ok(Math.abs(layout.viewport-width) <= 1 && layout.available > 0 && Math.abs(layout.width-layout.available) <= 2 &&
        layout.pair && layout.touch && layout.fits && layout.arranged,
        `Home comparison ${width}: ${JSON.stringify(layout)}`);
      console.log("Home comparison", layout.viewport, layout.name, Math.round(layout.width));
    }
  }
}
