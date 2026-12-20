import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router as WouterRouter } from "wouter";
import { memoryLocation } from "wouter/memory-location";

import {
  PUBLIC_PROPOSALS,
  filterPublicProposals,
  getProposalPromoters,
  getCanonicalProposalPresentation,
  getProposalThemes,
} from "@/data/propostePubbliche";
import { PropostePubbliche } from "@/pages/PropostePubbliche";

function renderProposteCiviche() {
  const location = memoryLocation({path:"/proposte-civiche"});
  return render(
    <WouterRouter hook={location.hook} searchHook={location.searchHook}>
      <PropostePubbliche />
    </WouterRouter>,
  );
}

// Read each result page through the same controls a reader uses. A title
// outside the first page must still be found, and exclusions apply to all pages.
function proposalTitles() {
  const titles: string[] = [];
  const archive = within(screen.getByRole("region", { name: "Dossier" }));
  for (let i=0; i<PUBLIC_PROPOSALS.length; i++) {
    const links=archive.queryAllByRole("link", { name: /^Apri scheda:/ });
    expect(links.length).toBeLessThanOrEqual(8);
    titles.push(...links.map(link => link.textContent?.trim() ?? ""));
    const next=archive.queryAllByRole("button", { name: "Pagina successiva" })[0];
    if (!next || next.hasAttribute("disabled")) return titles;
    fireEvent.click(next);
  }
  throw new Error("Paginazione senza fine");
}

describe("proposte civiche", () => {
  it("separa le proposte documentate dai quattro seed progettuali interni", () => {
    const internalSeeds = PUBLIC_PROPOSALS.filter(
      (proposal) => proposal.sourceUrl === undefined,
    );
    expect(internalSeeds).toHaveLength(4);
    expect(
      internalSeeds.every((proposal) => proposal.promoter === "Lamezia Trasparente"),
    ).toBe(true);
    expect(
      internalSeeds.every((proposal) => proposal.channel === "iniziativa_popolare"),
    ).toBe(true);
    expect(
      internalSeeds.every(
        (proposal) => proposal.theme === "Trasparenza e partecipazione democratica",
      ),
    ).toBe(true);
    expect(PUBLIC_PROPOSALS.filter((proposal) => proposal.sourceUrl)).toHaveLength(
      PUBLIC_PROPOSALS.length - internalSeeds.length,
    );
  });

  it("mantiene il tema di acquisizione disponibile nelle utility pure", () => {
    expect(getProposalThemes()).toContain("Trasparenza e partecipazione democratica");
    expect(getProposalPromoters()).toContain("Lamezia Trasparente");

    const filtered = filterPublicProposals(PUBLIC_PROPOSALS, {
      theme: "trasparenza e partecipazione democratica",
      promoter: "lamezia trasparente",
      status: "proposta_emersa",
    });

    expect(filtered).toHaveLength(4);
    expect(filterPublicProposals(PUBLIC_PROPOSALS, { status: "discussa" }).map(p => p.id).sort()).toEqual([
      "scordovillo-consiglio-aperto-trasparenza-futuro-nazionale-2026",
      "scordovillo-consiglio-aperto-pd-azione-per-vivere-bene-2026",
      "centro-fibrosi-cistica-lamezia-tutela-spazi-lifc-2026",
      "corso-numistrano-isola-pedonale-natalizia-branca-raso-2026",
      "viabilita-manutenzione-vie-vescio-2026",
    ].sort());
  });

  it("renderizza un archivio compatto con materia e stato cittadino", () => {
    renderProposteCiviche();

    expect(screen.getByRole("heading", { name: "Proposte civiche" })).toBeInTheDocument();
    expect(screen.getByText("Stato documentale, non politico.")).toBeInTheDocument();
    const timeline = within(screen.getByRole("region", { name: "Distribuzione temporale" }));
    expect(timeline.getByRole("heading", { name: "Distribuzione temporale" })).toBeInTheDocument();
    expect(timeline.getByRole("button", { name: "Nascita" })).toBeInTheDocument();
    expect(timeline.getByRole("button", { name: "Sviluppi" })).toBeInTheDocument();
    const filters = within(screen.getByRole("region", { name: "Filtri" }));
    expect(filters.getByLabelText("Localizzazione")).toBeInTheDocument();
    expect(filters.getByLabelText("Area locale")).toBeInTheDocument();
    expect(filters.getByLabelText("Materia")).toBeInTheDocument();
    expect(filters.queryByLabelText("Materia PA")).not.toBeInTheDocument();
    expect(filters.queryByLabelText("Tema")).not.toBeInTheDocument();
    expect(filters.getByLabelText("Promotore")).toBeInTheDocument();
    expect(filters.getByLabelText("Anno")).toBeInTheDocument();
    expect(filters.getByLabelText("Stato")).toBeInTheDocument();
    expect(filters.getByLabelText("Canale")).toBeInTheDocument();
    const archive = within(screen.getByRole("region", { name: "Dossier" }));
    expect(archive.getAllByText("A chi è rivolta").length).toBeGreaterThan(0);
    expect(screen.queryByText(/^Destinatario$/)).not.toBeInTheDocument();
    const titles=proposalTitles();
    expect(titles).toHaveLength(PUBLIC_PROPOSALS.length);
    expect(titles).toContain("Pubblicazione digitale di convocazioni e ordini del giorno");
    expect(titles).toContain("Sottoscrizione digitale di iniziative, istanze e petizioni");

    const update = archive.getByRole("complementary", {
      name: "Scordovillo: tre demolizioni e 15 persone ricollocate",
    });
    expect(within(update).getByText("3 dicembre 2026")).toHaveAttribute("datetime", "2026-12-03");
    expect(
      within(update).getByText(/62 dei 97 nuclei censiti, pari a 270 persone su 403/),
    ).toBeInTheDocument();
    expect(within(update).getByText(/non un esito della seduta/)).toBeInTheDocument();
    expect(
      within(update).getByRole("link", { name: "ANSA: nota della Prefettura" }),
    ).toHaveAttribute(
      "href",
      expect.stringContaining("701b9dd3-38f3-47da-82dd-11b84d76ef69"),
    );
    expect(
      within(update).getByRole("link", { name: /La stessa nota ripubblicata/ }),
    ).toHaveAttribute(
      "href",
      expect.stringContaining("/435700/"),
    );
    expect(
      within(update).getByRole("link", { name: "Contesto del Consiglio aperto del 19 novembre" }),
    ).toHaveAttribute(
      "href",
      "/convocazioni/editorial-consiglio-aperto-scordovillo-2026-11",
    );
    const employment = within(update).getByRole("region", {
      name: "INTRECCI: orientamento al lavoro e tirocini",
    });
    expect(within(employment).getByText("10 dicembre 2026"))
      .toHaveAttribute("datetime", "2026-12-10");
    expect(employment).toHaveTextContent(
      /22 giovani adulti hanno ricevuto orientamento al lavoro e che sette tirocini sono stati avviati tra giugno e settembre 2026/,
    );
    expect(employment).toHaveTextContent(/non indica quanti tirocini siano stati conclusi né eventuali assunzioni/);
    expect(within(employment).getByRole("link", { name: /Resoconto del progetto/ }))
      .toHaveAttribute("href", expect.stringContaining("ildispaccio.it/calabria/catanzaro/2026/12/10/"));
    expect(within(employment).getByRole("link", { name: /Regione Calabria: piano/ }))
      .toHaveAttribute("href", expect.stringContaining("DDG-n.-9206-"));
    const housingNotice = within(update).getByRole("region", {
      name: "ATERP: ricerca di immobili in vendita a Lamezia",
    });
    expect(within(housingNotice).getByText("18 dicembre 2026 alle 23:59"))
      .toHaveAttribute("datetime", "2026-12-18T23:59:00+01:00");
    expect(within(housingNotice).getByText(/non a chi cerca un alloggio da ottenere in assegnazione/))
      .toBeInTheDocument();
    expect(within(housingNotice).getByRole("link", { name: "Leggi l’avviso ufficiale ATERP (PDF)" }))
      .toHaveAttribute("href", "https://www.aterpcalabria.it/wp-content/uploads/2026/12/20261124_avviso_pubblico_UIA3.pdf#page=3");
    const housingForms = within(housingNotice).getByRole("list", { name: "Moduli ufficiali ATERP" });
    expect(within(housingForms).getAllByRole("link").map((link) => [
      link.textContent,
      link.getAttribute("href"),
    ])).toEqual([
      ["A.1 Domanda di partecipazione (DOCX)", "https://www.aterpcalabria.it/wp-content/uploads/2026/10/Allegato-A.1-Manifestazione-di-Interesse-1-1-1.docx"],
      ["A.2 Dichiarazione (DOCX)", "https://www.aterpcalabria.it/wp-content/uploads/2026/10/Allegato-A.2-Dichiarazione-di-insussistenza-3-1.docx"],
      ["A.3 Offerta economica (DOCX)", "https://www.aterpcalabria.it/wp-content/uploads/2026/10/Allegato-A.3-Offerta-economica-4-1.docx"],
    ]);
    expect(housingNotice).toHaveTextContent(/solo il Comune di Lamezia Terme, anche se i moduli citano l’hinterland/);
    expect(housingNotice).toHaveTextContent(/Ai moduli vanno aggiunti la relazione e i documenti tecnici/);
    expect(within(update).getByRole("link", { name: "Ministero dell’Interno: stessi dati (4 dicembre)" }))
      .toHaveAttribute("href", "https://www.interno.gov.it/it/notizie/insediamento-scordovillo-proseguono-attivita-demolizione-dei-manufatti-abusivi-e-bonifica-dellarea");
    expect(update.closest("details")).toBeNull();
  }, 60_000); // Rendering dell’archivio completo in CI concorrente.

  it("mostra solo materie primarie effettivamente utilizzate, conservando le altre nel backend", () => {
    renderProposteCiviche();

    // Vita lavorativa è ora una materia primaria utilizzata dalla proposta SAP
    // sull'indennità della Polizia di Frontiera: deve essere selezionabile.
    expect(screen.getByRole("option", { name: "Vita lavorativa" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Agricoltura e pesca" })).not.toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Appalti pubblici" })).not.toBeInTheDocument();
  });

  it("filtra per la sola materia primaria, senza promuovere classificazioni secondarie", () => {
    renderProposteCiviche();

    fireEvent.change(screen.getByLabelText("Materia"), {
      target: { value: "2" },
    });

    expect(screen.getAllByText("Salute, benessere e assistenza").length).toBeGreaterThan(0);
    const titles = proposalTitles().join("\n");
    expect(titles).toMatch(/Emodinamica H24 strutturale al Giovanni Paolo II/i);
    expect(titles).not.toMatch(/Continuità e avvio dei tre asili nido comunali/i);
  });

  it("rende selezionabile GOVE come materia primaria per governo e settore pubblico", () => {
    renderProposteCiviche();

    expect(
      screen.getByRole("option", { name: "Governo e settore pubblico" }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Materia"), {
      target: { value: "GOVE" },
    });

    const titles=proposalTitles();
    expect(titles).toContain("Pubblicazione digitale di convocazioni e ordini del giorno");
    expect(titles.join("\n")).not.toMatch(/Emodinamica H24 strutturale al Giovanni Paolo II/i);
  });

  it("mostra nel filtro solo stati cittadini e non gli stati tecnici", () => {
    renderProposteCiviche();

    expect(screen.getByRole("option", { name: "Segnalata" })).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Presentata formalmente" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Ha avuto seguito" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Recepita parzialmente" })).not.toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Discussa" })).not.toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "In attuazione" })).not.toBeInTheDocument();
  });

  it("filtra usando lo stato cittadino derivato", () => {
    renderProposteCiviche();

    fireEvent.change(screen.getByLabelText("Stato"), {
      target: { value: "presentata" },
    });

    const titles=proposalTitles().join("\n");
    expect(titles).toMatch(/Manutenzione e valorizzazione dell.area di Ponte S. Antonio/i);
    expect(titles).not.toMatch(/Continuità e avvio dei tre asili nido comunali/i);
    expect(
      screen.queryByRole("heading", { name: /Scordovillo: tre demolizioni/ }),
    ).not.toBeInTheDocument();
    expect(titles).not.toMatch(/Sicurezza e vivibilità di Piazza Italia/i);
  });

  it("aggiorna il conteggio quando una combinazione di filtri non contiene risultati", () => {
    renderProposteCiviche();

    fireEvent.change(screen.getByLabelText("Promotore"), {
      target: { value: "Lamezia Trasparente" },
    });
    fireEvent.change(screen.getByLabelText("Stato"), {
      target: { value: "con_seguito" },
    });

    expect(
      screen.getByText(new RegExp(`0 proposte visualizzate su ${PUBLIC_PROPOSALS.length}\\.`)),
    ).toBeInTheDocument();
  });

  it("distingue esplicitamente le proposte georeferenziate dalle citywide", () => {
    renderProposteCiviche();

    fireEvent.change(screen.getByLabelText("Localizzazione"), {
      target: { value: "citywide" },
    });

    expect(screen.getAllByText(/Intera città · non georeferenziata/i).length).toBeGreaterThan(0);
  });

  it.each(["Filoni", "Promotori"])("conserva tutte le proposte una volta sola per %s", (view) => {
    renderProposteCiviche();
    fireEvent.click(screen.getByRole("button", { name: view }));
    const actual=proposalTitles();
    expect(actual.sort()).toEqual(PUBLIC_PROPOSALS.map(item=>getCanonicalProposalPresentation(item).title).sort());
  }, 30000);

  it("non include dati personali non necessari nei contenuti descrittivi", () => {
    const serialized = JSON.stringify(PUBLIC_PROPOSALS, (key, value) =>
      key === "sourceUrl" ? undefined : value,
    );

    expect(serialized).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    expect(serialized).not.toMatch(/\b\+?\d{2,4}[\s.-]?\d{5,}\b/);
    expect(serialized).not.toMatch(
      /\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b/i,
    );
  });
});
