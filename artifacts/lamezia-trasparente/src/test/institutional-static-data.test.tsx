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
  getListOfficialsQueryKey: () => ["officials"],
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
    expect(screen.queryByText("0 sedute")).not.toBeInTheDocument();
  });

  it("makes individual commission subjects discoverable from the index and the public overview", () => {
    const initial = window.location.href;
    const state = window.history.state;
    try {
      window.history.replaceState(null, "", "/organi");
      const directory = render(<Organi />);
      const commission = {
        name: /IV Commissione.*Educazione, cultura e sport/,
      };
      const path = "/organi/commissione-educazione-cultura-sport";
      expect(screen.getByRole("link", commission)).toHaveAttribute(
        "href",
        path,
      );
      expect(screen.getByText(/solo composizioni passate/)).toBeVisible();
      fireEvent.click(
        screen.getByRole("link", { name: "Commissioni Consiliari" }),
      );
      directory.unmount();
      const overview = render(<OrganoDetail />);
      expect(screen.getByRole("link", commission)).toHaveAttribute(
        "href",
        path,
      );
      expect(
        screen.queryByText("Composizione non disponibile"),
      ).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole("link", commission));
      overview.unmount();
      render(<OrganoDetail />);
      expect(
        screen.getByText(/Data di riferimento · 27 gennaio 2025/),
      ).toBeVisible();
      expect(
        screen.getByText(/Non risultano componenti correnti registrati/),
      ).toBeVisible();
      expect(
        screen.getByRole("link", { name: /Archivio del Consiglio/ }),
      ).toHaveAttribute("href", "/convocazioni?tipo=commissioni");
    } finally {
      window.history.replaceState(state, "", initial);
    }
  });

  it("keeps the source and combines missing records without implying that the values are zero", () => {
    const initial = window.location.href;
    const state = window.history.state;
    try {
      const person = listStaticOfficials().find(
        (item) => item.name === "Adelaide Colosimo",
      )!;
      window.history.replaceState(null, "", "/amministratori/" + person.id);
      render(<AmministratoreDetail />);
      expect(screen.getByRole("button", { name: "Sintesi" })).toHaveAttribute("aria-pressed", "true");
      fireEvent.click(screen.getByRole("button", { name: "Votazioni" }));
      expect(screen.getByText(/Rendiconto della gestione 2025/)).toBeVisible();
      fireEvent.click(screen.getByRole("button", { name: "Mandato" }));
      expect(
        screen.getByRole("link", { name: "Scheda sul sito del Comune" }),
      ).toHaveAttribute(
        "href",
        "https://www.comune.lamezia-terme.cz.it/it/persone/colosimo-adelaide",
      );
      // A membership must expose both its internal organo route and its
      // documented external source, not a single misleading combined link.
      const membership = getStaticOfficial(person.id)?.organi.find(
        (entry) =>
          entry.slug === "consiglio-comunale" &&
          entry.sourceLabel?.includes("Comune di Lamezia Terme - Consiglio"),
      );
      expect(membership?.sourceUrl).toContain("/it/unita_organizzative/");
      const sourceLink = screen.getByRole("link", {
        name: /Comune di Lamezia Terme - Consiglio/,
      });
      const organoLink = screen.getByRole("link", {
        name: "Consiglio Comunale",
        exact: true,
      });
      expect(sourceLink).toHaveAttribute("href", membership!.sourceUrl);
      expect(sourceLink).toHaveAttribute("target", "_blank");
      expect(sourceLink.getAttribute("rel")?.split(/\s+/)).toEqual(
        expect.arrayContaining(["noopener", "noreferrer"]),
      );
      expect(organoLink).toHaveAttribute("href", "/organi/consiglio-comunale");
      expect(organoLink).not.toContainElement(sourceLink);
      expect(sourceLink).not.toContainElement(organoLink);
      expect(sourceLink.closest("li")).not.toBeNull();
      expect(sourceLink.closest("li")).toBe(organoLink.closest("li"));
      expect(
        screen.getByText(
          /non contiene dati su attività presso l’ente, compensi e dichiarazioni/,
        ),
      ).toBeVisible();
      expect(
        screen.queryByText("Nessuna attività registrata."),
      ).not.toBeInTheDocument();
    } finally {
      window.history.replaceState(state, "", initial);
    }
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
