import assert from "node:assert/strict";

export async function checkAtlas({ run, until, go, cdp }) {
  for (const width of [320, 390, 430, 1280]) {
    await cdp("Emulation.setDeviceMetricsOverride", {
      width, height: 850, mobile: width < 600, deviceScaleFactor: 1,
    });
    await go("/opendata");
    await until("Atlante", () => run('return !!document.querySelector(".sa-table")'));
    const ids = await run('return Array.from(document.querySelector(".sa select").options, o => o.value)');
    const expected = {
      "lamezia-demographic-trend": ["Residenti"],
      "lamezia-air-traffic-monthly": ["Passeggeri","Nazionali","Internazionali","Transiti diretti","Movimenti","Merci (t)"],
      "lamezia-climate-daily": ["Media °C","Minima °C","Massima °C","Normale °C","Anomalia °C","Pioggia mm"],
      "lamezia-tourist-stays-2025": ["Pernottamenti","Arrivi","Permanenza media (notti)","Quota pernottamenti annui (%)"],
      carburanti: ["Mediana €/l","Minimo €/l","Massimo €/l","Impianti","Mediana CZ €/l","Mediana Calabria €/l"],
      "lamezia-household-composition-2023": ["Famiglie"],
      "lamezia-families-children": ["Famiglie"],
      "lamezia-foreign-residents-age-sex": ["Residenti stranieri","Maschi","Femmine"],
      "istat-census-sections-lamezia-2023": ["Residenti","Famiglie","Abitazioni"],
      "ibmdr-donazione-midollo-2025": ["Reclutamento","Donazione"],
      "lamezia-pnrr-projects": ["Progetti","Importi comunali noti (€)","Pagamenti confrontabili (€)","Finanziamenti confrontabili (€)","Avanzamento (%)","CUP confrontabili"],
      "beni-confiscati-lamezia-documentati": ["Siti"],
    };
    assert.deepEqual([...ids].sort(), Object.keys(expected).sort());
    for (const id of ids) {
      await run(`
        const s = document.querySelector(".sa select");
        s.value = arguments[0];
        s.dispatchEvent(new Event("change", { bubbles: true }));
      `, [id]);
      await until(id, () => run('return document.querySelector(".sa select")?.value === arguments[0] && !!document.querySelector(".sa-table tbody tr")', [id]));
      const result = await run(`
        const el = document.querySelector(".sa");
        const bounds = el.querySelector(".sa-main").getBoundingClientRect();
        const headers = Array.from(el.querySelectorAll("thead th"), x => x.textContent);
        el.querySelector(".sa-table summary").click();
        const visible = el.querySelector("tbody tr").getBoundingClientRect().height > 0;
        el.querySelector(".sa-table summary").click();
        return { headers, visible, fits: bounds.left >= -1 && bounds.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1 };
      `);
      assert.ok(result.visible && result.fits, width + " " + id + JSON.stringify(result));
      assert.deepEqual(result.headers.slice(1,1+expected[id].length), expected[id]);
      const controls = await run(`
        const root = document.querySelector(".sa");
        return {
          selects: Array.from(root.querySelectorAll("select"), s => s.getAttribute("aria-label")),
          plot: !!root.querySelector(".sa-plot[role=slider]"),
          link: !!root.querySelector("#atlas-more, a[href$='/opendata/carburanti']"),
          filters: !!root.querySelector("input[inputmode=numeric]") && !!root.querySelector("input[type=checkbox]"),
          bands: root.querySelectorAll(".sa-side .sa-tabs button").length,
          categories: root.querySelectorAll(".sa-bars button").length,
        };
      `);
      assert.ok(controls.link, id);
      if (id === "lamezia-demographic-trend") {
        assert.equal(controls.bands, 3);
        assert.ok(controls.selects.includes("Anno di confronto"));
      }
      if (["lamezia-air-traffic-monthly","lamezia-climate-daily","carburanti"].includes(id))
        assert.ok(controls.selects.includes("Periodo della serie"));
      if (["lamezia-demographic-trend","lamezia-air-traffic-monthly","lamezia-climate-daily","carburanti","lamezia-tourist-stays-2025"].includes(id)) {
        assert.ok(controls.plot, id);
        await run('document.querySelector(".sa-plot").dispatchEvent(new KeyboardEvent("keydown",{key:"Home",bubbles:true}))');
        await until("Primo periodo", () => run('return document.querySelector(".sa-plot").getAttribute("aria-valuenow") === "0"'));
        await run('document.querySelector(".sa-plot").dispatchEvent(new KeyboardEvent("keydown",{key:"End",bubbles:true}))');
        await until("Ultimo periodo", () => run('const p = document.querySelector(".sa-plot"); return p.getAttribute("aria-valuenow") === p.getAttribute("aria-valuemax")'));
      } else assert.ok(controls.categories > 0, id);
      if (id === "istat-census-sections-lamezia-2023") {
        assert.ok(controls.filters);
        await until("Geometrie ISTAT", () => run('return document.querySelectorAll(".sa figure svg path").length > 300'));
        assert.ok(result.headers.includes("Residenti 2021"));
      }
      if (id === "lamezia-pnrr-projects")
        assert.ok(await run('return !!document.querySelector(".sa-side details:not(.sa-table)")'));
      if (id !== "lamezia-demographic-trend") {
        for (let j = expected[id].length-1; j >= 0; j--) {
          await run('document.querySelectorAll(".sa-measure")[arguments[0]].click()', [j]);
          await until(id + " " + j, () => run(`
            const button = document.querySelectorAll(".sa-measure")[arguments[0]];
            return button.getAttribute("aria-pressed") === "true" &&
              button.querySelector("b").textContent === document.querySelector(".sa output").textContent;
          `, [j]));
        }
      }
      if (id === "lamezia-air-traffic-monthly") {
        assert.ok(result.headers.length >= 13);
        await run('document.querySelectorAll(".sa-measure")[2].click()');
        await until("Passeggeri internazionali", () => run(`
          const el = document.querySelector(".sa");
          return el.querySelector("output").textContent === el.querySelectorAll(".sa-measure b")[2].textContent;
        `));
        await run('document.querySelector("#atlas-more").click()');
        await until("Scheda aeroporto", () => run('return !!document.querySelector("#opendata-dataset-navigation button")'));
        await run('document.querySelector("#opendata-dataset-navigation button").click()');
        await until("Ritorno all’indicatore", () => run(`
          const el = document.querySelector(".sa");
          return !!el?.offsetWidth && el.querySelector("select").value === arguments[0] &&
            el.querySelector("output").textContent === el.querySelectorAll(".sa-measure b")[2].textContent;
        `, [id]));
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
