async function start() {
  const response = await fetch("audit.json", { cache: "no-cache" });
  if (!response.ok) throw Error();
  const report = await response.json(),
    { batch, stats } = report.progress;
  const cells = report.grid.map(([x, y, area, b, r, v]) => {
    const id =
      String.fromCharCode(74 + x / 1000) +
      String(7 + y / 1000).padStart(2, "0");
    const [u, w, c, lat, lon] = report.progress.cells[id];
    return { id, x, y, area, b, r, v, u, w, c, lat, lon };
  });
  const outline = report.progress.outline;
  const first = Object.keys(batch)
    .map((id) => cells.find((c) => c.id === id))
    .sort((a, b) => batch[b.id].total - batch[a.id].total);
  const $ = (id) => document.getElementById(id),
    key = "lt-3d-" + report.sha256,
    fmt = (n) => n.toLocaleString("it-IT", { maximumFractionDigits: 2 });
  let data = {},
    sel = cells.find((c) => c.id === location.hash.slice(1)) || first[0];
  try {
    data = JSON.parse(localStorage.getItem(key) || "{}");
  } catch {}
  for (const c of cells.slice().sort((a, b) => a.id.localeCompare(b.id)))
    $("unit").add(new Option(c.id, c.id));
  for (const c of first) {
    const b = document.createElement("button");
    b.textContent = c.id + " · " + batch[c.id].total;
    b.onclick = () => choose(c);
    $("chips").append(b);
  }
  function choose(c) {
    sel = c;
    history.replaceState(null, "", "#" + c.id);
    $("err").textContent = "";
    render();
  }
  $("unit").onchange = (e) =>
    choose(cells.find((c) => c.id === e.target.value));
  $("layer").onchange = render;
  function render() {
    const group = batch[sel.id];
    $("batch").textContent = group
      ? sel.id +
        " · " +
        (group.high || 0) +
        " alte, " +
        (group.partial || 0) +
        " parziali, " +
        (group.low || 0) +
        " basse. " +
        group.flags +
        " anomalie geometriche da esaminare."
      : "Cella fuori dal primo lotto.";
    const c = sel,
      k = $("layer").value,
      pal = ["#cbd2cb", "#eb9453", "#26766d"],
      names =
        k === "b"
          ? ["Nessuna sagoma", "Solo candidate", "OSM presente"]
          : k === "ok"
            ? ["Da verificare", "", "Registrata"]
            : ["Nessun dato", "", "Presente"];
    $("unit").value = c.id;
    $("ref").value = data[c.id]?.note || "";
    $("remove").hidden = !data[c.id];
    $("legend").innerHTML = names
      .map((n, i) =>
        n
          ? '<span><i style="background:' + pal[i] + '"></i>' + n + "</span>"
          : "",
      )
      .join("");
    const path = "M" + outline.join("L") + "Z";
    $("geo").innerHTML =
      '<defs><clipPath id="clip"><path d="' +
      path +
      '"/></clipPath></defs><g clip-path="url(#clip)">' +
      cells
        .map(
          (z) =>
            '<rect data-z="' +
            z.id +
            '" x="' +
            z.x +
            '" y="' +
            z.y +
            '" width="1000" height="1000" stroke="#faf9f4" stroke-width="31" fill="' +
            pal[
              (k === "ok" ? data[z.id] : z[k]) ? 2 : k === "b" && z.c ? 1 : 0
            ] +
            '"><title>' +
            z.id +
            "</title></rect>",
        )
        .join("") +
      '</g><path fill="none" stroke="#526962" stroke-width="42" d="' +
      path +
      '"/><text x="290" y="-200">Nicastro</text><text x="-5100" y="720">Sambiase</text><text x="-4900" y="6040">Sant’Eufemia</text><circle cx="' +
      c.u +
      '" cy="' +
      c.w +
      '" r="400" fill="#162d3d" stroke="white" stroke-width="90" pointer-events="none"/><circle cx="' +
      c.u +
      '" cy="' +
      c.w +
      '" r="122" fill="white" pointer-events="none"/>';
    $("geo")
      .querySelectorAll("rect")
      .forEach(
        (r) =>
          (r.onclick = () => choose(cells.find((z) => z.id === r.dataset.z))),
      );
    $("detail").innerHTML =
      '<div class="row"><strong class="big">' +
      fmt(c.c) +
      "</strong><span>Candidate attuali</span></div><small>" +
      fmt(c.area) +
      ' m² · <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=' +
      c.lat +
      "&mlon=" +
      c.lon +
      "#map=16/" +
      c.lat +
      "/" +
      c.lon +
      '">' +
      c.lat +
      " N, " +
      c.lon +
      " E ↗</a></small>" +
      [
        ["Sagome OSM", c.b],
        ["Strade e sentieri", c.r],
        ["Aree verdi", c.v],
      ]
        .map(
          ([l, n]) => '<div class="entry">' + l + "<b>" + fmt(n) + "</b></div>",
        )
        .join("");
    $("view").href = "vista.html#" + c.id;
    $("view").textContent = "Esplora " + c.id + " in 3D ↗";
    Array.from($("chips").children).forEach((b, i) =>
      b.setAttribute("aria-pressed", first[i] === c),
    );
    let ok = cells.filter((z) => data[z.id]),
      area = ok.reduce((a, z) => a + z.area, 0);
    $("done").textContent = ok.length + " celle su 202";
    $("bar").style.width = (100 * ok.length) / 202 + "%";
    $("area").textContent =
      fmt(area) +
      " m² verificati · " +
      fmt((area * 100) / report.area) +
      "% del territorio";
  }
  function save(remove) {
    let note = $("ref").value.trim();
    if (!remove && note.length < 12) {
      $("err").textContent = "Indica la fonte, la data e l’esito.";
      return;
    }
    let next = { ...data };
    if (remove) delete next[sel.id];
    else next[sel.id] = { note, date: new Date().toISOString() };
    try {
      localStorage.setItem(key, JSON.stringify(next));
      data = next;
      render();
      $("err").textContent = remove ? "Cella riaperta" : "Verifica registrata";
    } catch {
      $("err").textContent = "Salvataggio locale non disponibile";
    }
  }
  $("save").onclick = () => save(false);
  $("remove").onclick = () => save(true);
  $("out").onclick = () => {
    let rows = [
      [
        "cella",
        "m2",
        "lat",
        "lon",
        "parti_osm",
        "candidate",
        "strade",
        "verde",
        "verifica_utc",
        "note",
      ],
      ...cells.map((c) => [
        c.id,
        c.area,
        c.lat,
        c.lon,
        c.b,
        c.c,
        c.r,
        c.v,
        data[c.id]?.date || "",
        data[c.id]?.note || "",
      ]),
    ];
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          "\ufeff" +
            rows
              .map((r) =>
                r
                  .map(
                    (x) =>
                      '"' +
                      String(x)
                        .replace(/^[=+@-]/, "'$&")
                        .replaceAll('"', '""') +
                      '"',
                  )
                  .join(";"),
              )
              .join("\r\n"),
        ],
        { type: "text/csv;charset=utf-8" },
      ),
    );
    a.download = "Lamezia-celle.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  render();

  function rows(pairs) {
    return pairs
      .map(
        ([l, n]) => '<div class="entry">' + l + "<b>" + fmt(n) + "</b></div>",
      )
      .join("");
  }
  const sum = (k) => Object.values(batch).reduce((a, b) => a + (b[k] || 0), 0);
  $("result").innerHTML = rows([
    ["Confronti automatici", sum("total")],
    ["Alta · almeno 70%", sum("high")],
    ["Parziale · dal 20% a meno del 70%", sum("partial")],
    ["Bassa · sotto il 20%", sum("low")],
    ["Conflitti geometrici da esaminare", sum("flags")],
  ]);
  const occupied = (k) =>
    cells.filter((c) => c[k] > 0).length + " / " + cells.length;
  $("inventory").innerHTML = rows([
    ["Sagome OSM", stats.buildings],
    ["Altezze indicate", stats.height],
    ["Solo numero di piani", stats.levels],
    ["Stime aggiuntive di altezza", stats.estimates],
    ["Sagome candidate da immagini", stats.candidates],
    ["Celle con sagome OSM", occupied("b")],
    ["Con strade o sentieri", occupied("r")],
    ["Con aree verdi", occupied("v")],
    ["Celle con sole candidate", stats.emptyWithCandidates],
    ["Candidate in queste celle", stats.emptyCandidates],
    ["Alberi mappati", report.ids.t || 0],
  ]);
  const date = (s) => s.slice(0, 10).split("-").reverse().join("/");
  $("edition").textContent =
    fmt(report.area / 1e6) +
    " km² · " +
    cells.length +
    " celle · Dati OSM del " +
    date(stats.osm);
  for (const [i, s] of report.history.entries()) {
    const el = document.createElement("p"),
      prior = report.history[i - 1];
    const delta = (k) =>
      !prior
        ? ""
        : " (" + (s[k] > prior[k] ? "+" : "") + fmt(s[k] - prior[k]) + ")";
    el.textContent =
      date(s.osm) +
      " · " +
      fmt(s.buildings) +
      delta("buildings") +
      " sagome OSM, " +
      fmt(s.candidates) +
      delta("candidates") +
      " candidate, " +
      fmt(s.active) +
      " righe del lotto ancora candidate.";
    $("history").prepend(el);
  }
  $("board").hidden = false;
}
start()
  .finally(() => {
    document.getElementById("loading").hidden = true;
  })
  .catch(() => {
    document.getElementById("edition").textContent =
      "Inventario non disponibile. Puoi comunque aprire le viste 3D.";
  });
