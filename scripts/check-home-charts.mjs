/** Verify the actual rendered homepage chart fills the available card width. */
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
    await until("Grafico in home", () => run('return !!document.querySelector(".oggi-numbers .od-plot svg") && !!document.querySelector(".oggi-memory")'));
    for (const topic of ["Popolazione", "Aeroporto", "Clima"]) {
      await run(`
        const choice = [...document.querySelectorAll(".oggi-numbers .od-choice")].find(b => b.textContent.trim() === arguments[0]);
        if (!choice) throw Error("Missing series chooser");
        choice.click();
      `, [topic]);
      await until(topic, () => run(`
        return document.querySelector(".oggi-numbers")?.dataset.topic === arguments[0] && !!document.querySelector(".oggi-numbers .od-ticks button");
      `, [topic]));
      const layout = await run(`
        const card = document.querySelector(".oggi-numbers");
        const memory = document.querySelector(".oggi-memory");
        const plot = card.querySelector(".od-plot");
        const c = card.getBoundingClientRect(), m = memory.getBoundingClientRect(), p = plot.getBoundingClientRect();
        const style = getComputedStyle(card);
        const available = card.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        const expected = Math.min(available, parseFloat(getComputedStyle(plot).maxWidth));
        const svg = plot.querySelector("svg").getBoundingClientRect();
        const ticks = [...plot.querySelectorAll(".od-ticks button")].map(b => b.getBoundingClientRect().width);
        return { viewport: innerWidth, desktop: matchMedia("(min-width:60rem)").matches, width: p.width, expected, svgWidth: svg.width, ticks,
          fits: p.left >= c.left && p.right <= c.right && document.documentElement.scrollWidth <= innerWidth+1,
          arranged: arguments[0] >= 960 ? Math.abs(c.top-m.top) < 2 && m.left >= c.right : m.top >= c.bottom-1 };
      `, [width]);
      assert.ok(Math.abs(layout.viewport-width)<=1 && layout.desktop === (width>=960),
        `Unexpected viewport ${width}: ${JSON.stringify(layout)}`);
      assert.ok(layout.expected > 0 && Math.abs(layout.width - layout.expected) <= 2 &&
        Math.abs(layout.svgWidth - layout.width) <= 2 && layout.fits && layout.arranged,
        `Home chart ${width} ${topic}: ${JSON.stringify(layout)}`);
      assert.ok(layout.ticks.length > 1 && layout.ticks.every(n => n >= layout.width/layout.ticks.length - 2),
        `Home chart targets ${width} ${topic}`);
      await run('document.querySelector(".oggi-numbers .od-ticks button").click()');
      await until("Primo valore in home", () => run('return document.querySelector(".oggi-numbers .od-ticks button").dataset.active === "true"'));
      console.log("Home chart", layout.viewport, topic, Math.round(layout.width));
    }
  }
}
