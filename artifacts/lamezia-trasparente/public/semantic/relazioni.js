// The map uses the compact build report, never the full JSON-LD export.
(() => {
  // Plain names for the reader, grouped as the ring shows them. A concept that
  // the model adds later keeps its own label and closes the ring.
  const groups = [
    ["Atti e sedute", "atti", {
      organisation: "Organi",
      session: "Sedute",
      session_item: "Punti all’ordine del giorno",
      act: "Atti",
      publication: "Pubblicazioni",
      document: "Documenti",
      regulation: "Regolamenti",
      regulation_version: "Testi dei regolamenti",
    }],
    ["Progetti e beni", "progetti", {
      project: "Progetti",
      public_work: "Opere in programma",
      asset: "Beni confiscati",
    }],
    ["Luoghi", "luoghi", { place: "Luoghi" }],
    ["Proposte e controlli", "cittadini", {
      proposal: "Proposte",
      proposal_thread: "Filoni di proposte",
      report: "Segnalazioni",
      control_requirement: "Controlli",
    }],
    ["Memoria e parole", "memoria", {
      civic_memory: "Ricordi",
      historical_period: "Epoche",
      local_tradition: "Tradizioni",
      public_event: "Appuntamenti",
      local_product: "Prodotti",
      cultural_text: "Testi e racconti",
      lexical_entry: "Parole",
      grammar_topic: "Grammatica",
    }],
    ["Dati e temi", "dati", {
      taxonomy: "Temi e categorie",
      dataset: "Dataset",
      dataset_distribution: "File",
      source: "Fonti",
    }],
  ];
  // How the graph is built, not something that a reader looks for.
  const inner = new Set(["taxonomy_scheme", "classification", "location_evidence"]);

  const byId = (id) => document.getElementById(id);
  const number = (n) => n.toLocaleString("it-IT");
  const lower = (text) => text[0].toLowerCase() + text.slice(1);
  const summary = byId("graph-summary");
  const select = byId("entity");
  const rows = byId("entity-links");
  const el = (tag, text, props = {}) => {
    const node = Object.assign(document.createElement(tag), props);
    if (text != null) node.textContent = text;
    return node;
  };
  const svg = (tag, props) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(props)) node.setAttribute(key, value);
    return node;
  };

  function layout(model) {
    const relations = model.relations.filter(
      (r) => r.assertions && !inner.has(r.source) && !inner.has(r.target),
    );
    const linked = new Set(relations.flatMap((r) => [r.source, r.target]));
    const classes = new Map(model.classes.map((c) => [c.id, c]));
    const known = new Set(groups.flatMap(([, , names]) => Object.keys(names)));
    const nodes = groups.flatMap(([group, tone, names], g) =>
      [
        ...Object.entries(names),
        ...(g === groups.length - 1
          ? [...linked].filter((id) => !known.has(id)).map((id) => [id, null])
          : []),
      ]
        .filter(([id]) => linked.has(id) && classes.has(id))
        .map(([id, name]) => ({
          id,
          group,
          tone: "var(--" + tone + ")",
          name: name ?? classes.get(id).label,
          one: classes.get(id).label,
          count: classes.get(id).instances,
        })),
    );
    // Equal steps, with one empty step between two groups.
    const used = [...new Set(nodes.map((n) => n.group))];
    const step = (2 * Math.PI) / (nodes.length + used.length);
    nodes.forEach((n, i) => {
      n.angle = (i + used.indexOf(n.group)) * step - Math.PI / 2;
      n.x = 200 + 180 * Math.cos(n.angle);
      n.y = 200 + 180 * Math.sin(n.angle);
    });
    return { nodes, relations };
  }

  function start({ model, references }) {
    const { nodes, relations } = layout(model);
    const of = new Map(nodes.map((n) => [n.id, n]));
    const ring = byId("ring");
    const chords = relations.map((r) => {
      const a = of.get(r.source), b = of.get(r.target);
      const bend = (v) => 200 + (v - 200) * 0.18;
      const path = svg("path", {
        d: `M${a.x} ${a.y}C${bend(a.x)} ${bend(a.y)} ${bend(b.x)} ${bend(b.y)} ${b.x} ${b.y}`,
        "stroke-width": 1 + Math.log10(r.assertions),
      });
      ring.append(path);
      return { ...r, path };
    });
    for (const n of nodes) {
      const g = svg("g", { class: "node" });
      const size = 5 + 1.6 * Math.log10(n.count + 1);
      const right = Math.cos(n.angle) >= 0;
      const text = svg("text", {
        x: 200 + 200 * Math.cos(n.angle),
        y: 204 + 200 * Math.sin(n.angle),
        "text-anchor": Math.abs(Math.cos(n.angle)) < 0.12 ? "middle" : right ? "start" : "end",
      });
      text.textContent = n.name;
      const dot = svg("circle", { class: "dot", cx: n.x, cy: n.y, r: size });
      dot.style.fill = n.tone;
      g.append(
        dot,
        svg("circle", { class: "halo", cx: n.x, cy: n.y, r: size + 4 }),
        text,
        svg("circle", { class: "hit", cx: n.x, cy: n.y, r: 17 }),
      );
      g.addEventListener("click", () => open(n.id));
      ring.append(g);
      n.g = g;
    }
    const keys = byId("keys");
    for (const [group, tone] of groups) {
      if (!nodes.some((n) => n.group === group)) continue;
      const key = el("li");
      const mark = el("i");
      mark.style.setProperty("--tone", "var(--" + tone + ")");
      key.append(mark, group);
      keys.append(key);
      const list = el("optgroup", null, { label: group });
      for (const n of nodes) if (n.group === group) list.append(new Option(n.name, n.id));
      select.append(list);
    }

    function link({ title, href }) {
      if (!href) return el("span", title);
      const a = el("a", title, { href });
      if (/^https:/.test(href)) Object.assign(a, { target: "_blank", rel: "noopener noreferrer" });
      return a;
    }
    function example({ from, to }) {
      const p = el("p", null, { className: "case" });
      const end = link(to);
      end.prepend("→ ");
      p.append(link(from), end);
      return p;
    }
    function draw(id) {
      const here = of.get(id);
      const near = chords
        .filter((r) => r.source === id || r.target === id)
        .sort((a, b) => b.assertions - a.assertions || a.label.localeCompare(b.label, "it"));
      const lit = new Set(near.flatMap((r) => [r.source, r.target]));
      for (const r of chords) {
        const on = near.includes(r);
        r.path.classList.toggle("on", on);
        r.path.style.stroke = on ? of.get(r.source === id ? r.target : r.source).tone : "";
        if (on) ring.prepend(r.path);
      }
      // Lit chords stay above the dim ones, below the dots.
      for (const r of chords) if (!near.includes(r)) ring.prepend(r.path);
      for (const n of nodes) {
        n.g.classList.toggle("on", lit.has(n.id));
        n.g.classList.toggle("here", n === here);
      }
      byId("here").textContent = here.name;
      byId("here-count").textContent =
        number(here.count) + (here.count === 1 ? " scheda" : " schede");
      select.value = id;
      rows.replaceChildren(
        ...near.map((r) => {
          const out = r.source === id;
          const other = of.get(out ? r.target : r.source);
          const item = el("li");
          const button = el("button", null, { type: "button" });
          const mark = el("i");
          mark.style.setProperty("--tone", other.tone);
          button.append(mark, el("span", other.name), el("b", number(r.assertions)));
          button.setAttribute(
            "aria-label",
            [
              of.get(r.source).one + ": " + lower(r.label),
              number(r.assertions) + (r.assertions === 1 ? " legame" : " legami"),
              "Vai a " + other.name,
            ].join(". "),
          );
          button.addEventListener("click", () => {
            open(other.id);
            select.focus();
          });
          const [first, ...more] = r.examples ?? [];
          item.append(button, el("p", out ? r.label : other.one + ": " + lower(r.label)));
          if (first) item.append(example(first));
          if (more.length) {
            const details = el("details");
            details.append(el("summary", "Altri esempi"), ...more.map(example));
            item.append(details);
          }
          return item;
        }),
      );
    }
    function open(id) {
      draw(id);
      const url = new URL(location.href);
      url.searchParams.set("da", id);
      history.replaceState(null, "", url);
    }
    select.addEventListener("change", () => open(select.value));
    const asked = new URLSearchParams(location.search).get("da");
    draw(of.has(asked) ? asked : of.has("session") ? "session" : nodes[0].id);

    summary.textContent =
      number(relations.reduce((sum, r) => sum + r.assertions, 0)) +
      " legami fra " +
      number(nodes.reduce((sum, n) => sum + n.count, 0)) +
      " schede.";
    if (references?.pending) {
      byId("pending").textContent =
        number(references.pending) +
        (references.pending === 1
          ? " rimando su " + number(references.total) + " non trova ancora la sua scheda."
          : " rimandi su " + number(references.total) + " non trovano ancora la loro scheda.");
      byId("pending").hidden = false;
    }
  }

  fetch("/data/atlante-civico.relazioni.json")
    .then((response) => {
      if (!response.ok) throw Error("HTTP " + response.status);
      return response.json();
    })
    .then(start)
    .catch(() => {
      document.querySelector(".explorer").hidden = true;
      summary.textContent = "La mappa non si apre in questo momento. I file sono qui sotto.";
    })
    .finally(() => document.querySelector(".explorer").setAttribute("aria-busy", "false"));
})();
