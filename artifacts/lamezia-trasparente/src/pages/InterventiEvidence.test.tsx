import axe from "axe-core";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Route, Router, Switch } from "wouter";
import { EVIDENCE_INTERVENTIONS } from "@/lib/evidenceDirectory";
import { InterventiEvidence } from "./InterventiEvidence";
import { InterventoEvidenceDetail } from "./InterventoEvidenceDetail";

function visit(suffix = "") {
  window.history.replaceState(null, "", "/interventi-locali" + suffix);
  return render(
    <Router>
      <Switch>
        <Route
          path="/interventi-locali/:id"
          component={InterventoEvidenceDetail}
        />
        <Route path="/interventi-locali" component={InterventiEvidence} />
      </Switch>
    </Router>,
  );
}

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("Archivio degli interventi", () => {
  it("renders a single page and keeps its context through detail navigation", () => {
    visit("?paese=Stati+Uniti");
    expect(screen.getAllByRole("article")).toHaveLength(10);
    fireEvent.click(
      screen.getAllByRole("button", { name: "Pagina successiva" })[0],
    );
    expect(window.location.search).toBe("?paese=Stati+Uniti&pagina=2");
    expect(screen.getByRole("status")).toHaveFocus();
    const row = within(screen.getAllByRole("article")[0]);
    const title = row.getByRole("heading").textContent!;
    fireEvent.click(row.getByRole("link"));
    expect(
      screen.getByRole("heading", { name: title, level: 1 }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Limiti e cautele" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Fonti e studi" })).toHaveAttribute(
      "href",
      "#fonti",
    );
    fireEvent.click(
      screen.getAllByRole("link", { name: "Torna all’archivio" })[0],
    );
    expect(window.location.search).toBe("?paese=Stati+Uniti&pagina=2");
    expect(screen.getAllByRole("article")[0]).toHaveTextContent(title);
  });

  it("combines all five filters and searches methods beyond the visible titles", () => {
    visit("?pagina=3");
    const toggle = screen.getByRole("button", { name: "Filtri" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    const item = EVIDENCE_INTERVENTIONS[0];
    const filters = [
      ["Area tematica", item.primaryArea],
      ["Tipo di intervento", item.interventionTypes[0]],
      ["Paese", item.country],
      ["Forza dell’evidenza", item.evidenceStrength],
      ["Implementabilità", item.implementability],
    ];
    for (const [name, value] of filters) {
      fireEvent.change(screen.getByRole("combobox", { name }), {
        target: { value },
      });
    }
    expect(toggle).toHaveTextContent("Filtri (5)");
    fireEvent.click(toggle);
    expect(screen.queryByRole("combobox", { name: "Paese" })).toBeNull();
    const field = screen.getByRole("searchbox");
    fireEvent.change(field, {
      target: { value: item.evaluationMethod.slice(0, 40).toUpperCase() },
    });
    expect(window.location.search).not.toContain("pagina=");
    expect(screen.getByRole("heading", { name: item.title })).toBeVisible();
    fireEvent.change(field, {
      target: { value: "impossibile_trovare_questa_frase" },
    });
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Nessun intervento");
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(field).toHaveFocus();
    expect(window.location.search).toBe("");
    expect(screen.getAllByRole("article")).toHaveLength(10);
  });

  it("keeps local caveats and source links on a direct study URL", () => {
    const { container } = visit(
      "/allegheny-county-discounted-fares-pilot-2022",
    );
    expect(container).toHaveTextContent("oltre 450 questionari compilati");
    expect(container).toHaveTextContent(
      "non un risultato sulla domanda di mobilità o un atto di adozione",
    );
    expect(
      container.querySelector(
        'a[href="https://comune.lamezia-terme.cz.it/it/news/1968862"]',
      ),
    ).toBeInTheDocument();
    expect(container).toHaveTextContent("Ultima verifica");
  });

  it("shows a clear way back from unavailable records", () => {
    visit("/inesistente?pagina=3");
    expect(screen.getByRole("heading")).toHaveTextContent(
      "Scheda non disponibile",
    );
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/interventi-locali?pagina=3",
    );
  });

  it.each(["", "/allegheny-county-discounted-fares-pilot-2022"])(
    "has no serious or critical structural accessibility errors at /interventi-locali%s",
    async (suffix) => {
      const { container } = visit(suffix);
      if (!suffix)
        fireEvent.click(screen.getByRole("button", { name: "Filtri" }));
      const { violations } = await axe.run(container, {
        rules: { "color-contrast": { enabled: false } },
      });
      expect(
        violations.filter(
          ({ impact }) => impact === "serious" || impact === "critical",
        ),
      ).toEqual([]);
    },
  );
});
