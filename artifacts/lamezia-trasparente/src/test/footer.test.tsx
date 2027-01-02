import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";

import { Footer } from "@/components/layout/Footer";
import { MONITORING_FOOTER_NOTICE } from "@/lib/monitoring";

describe("Footer", () => {
  it("keeps the legal notice and contacts in reach while secondary links and coverage details are collapsed", () => {
    render(
      <Router>
        <Footer />
      </Router>,
    );
    const footer = within(screen.getByRole("contentinfo"));
    expect(footer.getByText(/indipendente dal Comune/)).toBeVisible();
    const identity = footer.getByRole("link", { name: /Chi siamo:.*indipendente dal Comune/ });
    expect(identity).toBeVisible();
    expect(identity).toHaveAttribute("href", "/chi-siamo");
    for (const [name, path] of [
      ["Mappa del sito", "/guida"],
      ["Note legali", "/note-legali"],
      ["Contatti", "/contatti"],
    ]) {
      const link = footer.getByRole("link", { name });
      expect(link).toBeVisible();
      expect(link).toHaveAttribute("href", path);
    }
    const notice = footer.getByText(MONITORING_FOOTER_NOTICE);
    expect(notice).not.toBeVisible();
    fireEvent.click(footer.getByText("Altro"));
    expect(notice).toBeVisible();
    expect(footer.getByRole("link", { name: "Metodologia" })).toHaveAttribute(
      "href",
      "/metodologia",
    );
    expect(
      footer.getByRole("link", { name: "Contratti pubblici" }),
    ).toHaveAttribute("href", "/contratti");
  });
});
