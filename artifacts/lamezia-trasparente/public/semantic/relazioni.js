// The map uses the compact build report, never the full JSON-LD export.
(() => {
  const byId = (id) => document.getElementById(id);
  const number = (n) => n.toLocaleString("it-IT");
  const summary = byId("graph-summary");
  const select = byId("entity");
  const include = byId("include-model");
  const rows = byId("entity-links");
  const item = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  fetch("/data/atlante-civico.relazioni.json")
    .then((response) => {
      if (!response.ok) throw Error("HTTP " + response.status);
      return response.json();
    })
    .then(({ model, references, actLinks }) => {
      const types = new Map(
        model.classes
          .sort((a, b) => a.label.localeCompare(b.label, "it"))
          .map((c) => [c.id, c]),
      );
      for (const c of types.values()) select.add(new Option(c.label, c.id));
      select.value = "session";
      summary.textContent =
        number(references.resolved) +
        " rimandi risolti su " +
        number(references.total) +
        " fra le schede. " +
        number(references.pending) +
        " da verificare.";
      function draw() {
        const c = types.get(select.value);
        const adjacent = model.relations
          .filter((r) => r.source === c.id || r.target === c.id)
          .sort(
            (a, b) =>
              b.assertions - a.assertions ||
              a.label.localeCompare(b.label, "it"),
          );
        const populated = adjacent.filter((r) => r.assertions);
        byId("entity-summary").textContent =
          c.label +
          " · " +
          number(c.instances) +
          (c.instances === 1
            ? " voce nell’Atlante · "
            : " voci nell’Atlante · ") +
          populated.length +
          (populated.length === 1
            ? " relazione documentata su "
            : " relazioni documentate su ") +
          adjacent.length +
          (adjacent.length === 1 ? " prevista" : " previste");
        if (c.id === "act" && actLinks) {
          byId("entity-summary").append(
            item("br", ""),
            document.createTextNode(
              number(actLinks.decisions) +
                " delibere compaiono sia nell’Atlante sia nell’Albo. Le voci contano le schede, comprese le ripubblicazioni.",
            ),
          );
        }
        rows.replaceChildren();
        rows.scrollTop = 0;
        for (const r of include.checked ? adjacent : populated) {
          const incoming = r.target === c.id;
          const other = incoming ? r.source : r.target;
          const button = document.createElement("button");
          button.type = "button";
          button.append(
            item(incoming ? "strong" : "span", types.get(r.source).label),
            item("small", r.label + " →"),
            item(incoming ? "span" : "strong", types.get(r.target).label),
            item("b", r.assertions ? number(r.assertions) : "Solo modello"),
          );
          button.setAttribute(
            "aria-label",
            [
              types.get(r.source).label,
              r.label,
              types.get(r.target).label,
              r.assertions
                ? number(r.assertions) +
                  (r.assertions === 1 ? " collegamento" : " collegamenti")
                : "Solo modello",
              "Esplora " + types.get(other).label,
            ].join(". "),
          );
          button.addEventListener("click", () => {
            select.value = other;
            draw();
            select.focus();
          });
          rows.append(button);
        }
        if (!rows.childElementCount && adjacent.length) {
          const show = item(
            "button",
            "Mostra le relazioni previste dal modello",
          );
          show.type = "button";
          show.className = "show-all";
          show.addEventListener("click", () => {
            include.checked = true;
            draw();
            include.focus();
          });
          rows.append(show);
        }
      }
      select.addEventListener("change", draw);
      include.addEventListener("change", draw);
      draw();
      byId("graph-data").hidden = false;
    })
    .catch(() => {
      summary.textContent =
        "Mappa temporaneamente non disponibile. Puoi consultare il catalogo dei concetti.";
    })
    .finally(() => {
      byId("graph-placeholder").hidden = true;
      document
        .querySelector("#relazioni .explorer")
        .setAttribute("aria-busy", "false");
    });
})();
