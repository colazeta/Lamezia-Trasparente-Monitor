import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SectionCover } from "@/components/layout/SectionCover";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";

describe("Copertine di a Lumera", () => {
  it.each([
    ["contratti", "spesa"],
    ["albo", "decisioni"],
    ["legalita", "legalita"],
  ] as const)("mantiene titolo, link e avvertenza in %s", (section, branch) => {
    const { container } = render(
      <SectionCover section={section} title="Archivio" titleId="attivo" data-tour="intro">
        <p>Copertura parziale.</p>
        <a href="/fonti-dati">Fonti</a>
      </SectionCover>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Archivio" })).toHaveAttribute("id", "attivo");
    expect(container.querySelector('[data-tour="intro"]')).toHaveAttribute("data-ramo", branch);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Copertura parziale.")).toBeVisible();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/fonti-dati");
  });

  it.each([
    ["/convocazioni", "decisioni"],
    ["/regolamenti", "decisioni"],
    ["/amministratori", "chi-governa"],
    ["/proposte-civiche", "partecipa"],
    ["/temi", "mappe"],
  ])("segue la raccolta per %s", (path, branch) => {
    const { hook } = memoryLocation({ path });
    const { container } = render(
      <Router hook={hook}>
        <CivicDirectory title="Pagina" section="Sezione" description="Testo" related={{ href: "/", label: "Oggi" }}>
          <p>Risultati</p>
        </CivicDirectory>
      </Router>,
    );
    expect(container.querySelector("header")).toHaveAttribute("data-ramo", branch);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Pagina");
    expect(screen.getByText("Risultati")).toBeVisible();
  });
});
