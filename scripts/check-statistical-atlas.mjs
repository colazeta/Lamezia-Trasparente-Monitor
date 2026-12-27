import assert from "node:assert/strict";

export async function checkAtlas({ run, until, go, cdp }) {
  for (const width of [390, 1280]) {
    await cdp("Emulation.setDeviceMetricsOverride", {
      width, height: 850, mobile: width < 600, deviceScaleFactor: 1,
    });
    await go("/opendata");
    await until("Atlante", () => run('return !!document.querySelector(".sa-table")'));
    const ids = await run('return Array.from(document.querySelector(".sa select").options, o => o.value)');
    assert.equal(new Set(ids).size, 12);
    for (const id of ids) {
      await run(`
        const s = document.querySelector(".sa select");
        s.value = arguments[0];
        s.dispatchEvent(new Event("change", { bubbles: true }));
      `, [id]);
      await until(id, () => run('return document.querySelector(".sa select")?.value === arguments[0] && !!document.querySelector(".sa-table tbody tr")', [id]));
      const result = await run(`
        const el = document.querySelector(".sa");
        const bounds = el.getBoundingClientRect();
        const headers = Array.from(el.querySelectorAll("thead th"), x => x.textContent);
        el.querySelector(".sa-table summary").click();
        const visible = el.querySelector("tbody tr").getBoundingClientRect().height > 0;
        el.querySelector(".sa-table summary").click();
        return { headers, visible, fits: bounds.left >= -1 && bounds.right <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 1 };
      `);
      assert.ok(result.visible && result.fits, width + " " + id + JSON.stringify(result));
      if (id === "lamezia-air-traffic-monthly") {
        assert.ok(result.headers.length >= 13);
        assert.ok(result.headers.includes("Nazionali") && result.headers.includes("Internazionali"));
      }
      if (id === "lamezia-climate-daily") {
        for (const key of ["Minima °C", "Media °C", "Massima °C", "Normale °C", "Pioggia mm"])
          assert.ok(result.headers.includes(key), key);
      }
    }
    console.log("Atlante", width, ids.length);
  }
}
