import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@workspace/api-client-react", () => ({
  useGetOrgano: () => ({ data: undefined, isLoading: false, isError: true }),
  getGetOrganoQueryKey: (slug: string) => ["organi", slug],
  useGetOfficial: () => ({ data: undefined, isLoading: false, isError: true }),
  getGetOfficialQueryKey: (id: number) => ["official", id],
  useListOrgani: () => ({
    data: "<!doctype html><html><body>SPA fallback</body></html>",
    isLoading: false,
  }),
  useListOfficials: () => ({
    data: "<!doctype html><html><body>SPA fallback</body></html>",
    isLoading: false,
  }),
}));

import { AmministratoreDetail } from "@/pages/AmministratoreDetail";
import { OrganoDetail } from "@/pages/OrganoDetail";
import { Amministratori } from "@/pages/Amministratori";
import { Organi } from "@/pages/Organi";
import {
  getStaticOfficial,
  getStaticOrgano,
  listStaticOfficials,
  listStaticOrgani,
} from "@/lib/institutionalStaticData";

describe("institutional static data fallback", () => {
  it("derives populated organi, historical memberships and profiles from the institutional seeds", () => {
    const organi = listStaticOrgani();
    const consiglio = getStaticOrgano("consiglio-comunale");
    const giunta = getStaticOrgano("giunta-comunale");
    const officials = listStaticOfficials();
    const firstProfile = getStaticOfficial(officials[0].id);

    expect(organi.length).toBeGreaterThanOrEqual(10);
    expect(consiglio?.memberCount).toBeGreaterThan(20);
    expect(consiglio?.historyCount).toBeGreaterThan(0);
    expect(giunta?.members.length).toBeGreaterThan(0);
    expect(officials.length).toBeGreaterThan(30);
    expect(firstProfile?.biography).toContain("Anagrafica minima");
    expect(firstProfile?.organi.length).toBeGreaterThan(0);
  });

  it("renders organi from static data when the public API route returns HTML", () => {
    render(<Organi />);

    expect(
      screen.getByRole("heading", { name: "Consiglio Comunale" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Giunta Comunale" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Commissioni Consiliari" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Nessun organo disponibile"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Cerca un amministratore per nome" }),
    ).toHaveAttribute("href", "/amministratori");
    expect(
      screen.getByText(
        /Il registro locale non riporta i collegamenti alle sedute/,
      ),
    ).toBeVisible();
    expect(screen.queryByText("0 sedute")).not.toBeInTheDocument();
  });

  it("renders officials from static data when the public API route returns HTML", () => {
    render(<Amministratori />);

    expect(screen.getByText("Mario Murone")).toBeInTheDocument();
    expect(screen.getByText("Paolo Mascaro")).toBeInTheDocument();
    expect(
      screen.queryByText("Nessun soggetto trovato"),
    ).not.toBeInTheDocument();
  });

  it("keeps the filtered register on return from a profile without adding the search to its URL", async () => {
    const initial = window.location.href;
    const state = window.history.state;
    try {
      window.history.replaceState(null, "", "/amministratori?q=mascaro");
      const directory = render(<Amministratori />);
      fireEvent.click(screen.getByRole("button", { name: "Sindaco" }));
      fireEvent.change(
        screen.getByRole("combobox", { name: "Stato dell’incarico" }),
        { target: { value: "cessato" } },
      );
      expect(screen.getByRole("status")).toHaveTextContent("1 profilo");
      const filtered = window.location.pathname + window.location.search;
      expect(filtered).toBe(
        "/amministratori?q=mascaro&ruolo=sindaco&stato=cessato",
      );
      fireEvent.click(screen.getByRole("link", { name: /Paolo Mascaro/ }));
      expect(window.location.search).toBe("");
      directory.unmount();
      const profile = render(<AmministratoreDetail />);
      expect(
        screen.getByRole("heading", { name: "Paolo Mascaro" }),
      ).toBeVisible();
      fireEvent.click(
        screen.getByRole("link", { name: "Torna agli amministratori" }),
      );
      expect(window.location.pathname + window.location.search).toBe(filtered);
      profile.unmount();
      render(<Amministratori />);
      fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
      expect(screen.getByRole("searchbox")).toHaveFocus();
      expect(window.location.search).toBe("");
      expect(await screen.findByText("Mario Murone")).toBeVisible();
    } finally {
      window.history.replaceState(state, "", initial);
    }
  });

  it("preserves the organo route and distinguishes unavailable meeting links from a zero count", () => {
    const initial = window.location.href;
    const state = window.history.state;
    try {
      window.history.replaceState(null, "", "/organi/consiglio-comunale");
      const organo = render(<OrganoDetail />);
      expect(
        screen.getByText(
          /Il registro locale non riporta i collegamenti alle sedute/,
        ),
      ).toBeVisible();
      expect(screen.queryByText("0 sedute")).not.toBeInTheDocument();
      expect(
        screen.getByRole("link", {
          name: "Archivio del Consiglio e delle commissioni",
        }),
      ).toHaveAttribute("href", "/convocazioni?tipo=consiglio");
      const firstLink = screen
        .getByRole("heading", { name: "Mario Murone" })
        .closest("a")!;
      fireEvent.click(firstLink);
      organo.unmount();
      render(<AmministratoreDetail />);
      expect(
        screen.getByRole("link", { name: "Torna all’organo" }),
      ).toHaveAttribute("href", "/organi/consiglio-comunale");
    } finally {
      window.history.replaceState(state, "", initial);
    }
  });
});
