import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { afterEach, describe, expect, it, vi } from "vitest";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

vi.mock("@/lib/apiBaseUrl", () => ({
  configuredApiBaseUrl: "https://api.example.test",
  apiFetch: vi.fn(async () => new Response(null, { status: 503 })),
}));

function renderCivic(ui: ReactNode) {
  return render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      {ui}
    </QueryClientProvider>,
  );
}

vi.mock("@/components/MonitoringReportsSection", () => ({
  MonitoringReportsSection: () => null,
}));

import {
  LAMEZIA_PNRR_STATIC_DATA,
  LAMEZIA_PNRR_STATIC_VIEW,
} from "@/data/lameziaPnrr";
import { buildPnrrEvidenceTimeline } from "@/lib/pnrrEvidenceTimeline";
import { OpenCupProjectDetails, Pnrr } from "@/pages/Pnrr";

describe("PNRR page static feed", () => {
  afterEach(() => {
    vi.useRealTimers();
    window.history.replaceState({}, "", "/pnrr");
  });
  it("shows the separately dated AgID edition without treating states as payments", () => {
    window.history.replaceState({}, "", "/pnrr");
    renderCivic(<Router><Pnrr /></Router>);
    expect(screen.getByText(/OpenCUP: verifica incompleta/)).toBeInTheDocument();
    expect(screen.queryByText(/l’ultimo controllo non ha trovato dati più recenti/i)).not.toBeInTheDocument();
    const edition = screen.getByRole("link", { name: "ReGiS (JSON)" });
    expect(edition).toHaveAttribute("href", "https://cruscotto-italia.dati.gov.it/data/pnrr/079160.json");
    expect(edition.parentElement).toHaveTextContent(/16 nov\.? 2026/i);
    expect(edition.parentElement).toHaveTextContent("20 CUP, 5 conclusi secondo fonte");
    expect(edition.parentElement).toHaveTextContent("non aggiorna le schede OpenCUP né i pagamenti");
    const words = edition.parentElement?.textContent?.match(/[\p{L}\p{N}]+(?:[’'][\p{L}]+)?/gu) ?? [];
    expect(words.length).toBeLessThanOrEqual(20);
    const method = screen.getByText("Fonti e metodo").closest("details")!;
    expect(method).not.toHaveAttribute("open");
    fireEvent.click(within(method).getByText("Fonti e metodo"));
    expect(method).toHaveTextContent(/OpenCUP: .*schede conservate; .*da acquisire/);
    expect(method).toHaveTextContent("CC BY 4.0");
    expect(method).toHaveTextContent("Gli stati sono quelli dichiarati dalla fonte");
    expect(method).toHaveTextContent("non aggiorna le schede OpenCUP né i pagamenti ReGiS");
  });

  it("separates regional and municipal payments, keeps the query shareable and opens the right CUP", () => {
    window.history.replaceState({}, "", "/pnrr?vista=pagamenti&spesa=regione");
    renderCivic(<Router><Pnrr /></Router>);
    const balance = screen.getByRole("region", { name: "Pagamenti PNRR" });
    expect(balance).toHaveTextContent("51.160,35");
    expect(balance).toHaveTextContent("senza riparto locale");
    const list = screen.getByRole("region", { name: /Pagamenti registrati/ });
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);
    expect(list.querySelector("li a")).toHaveAttribute("href", "/pnrr/C83J23000100006");
    fireEvent.click(within(balance).getByRole("button", { name: "Comune" }));
    expect(balance).toHaveTextContent("15.563.187,44");
    fireEvent.click(within(balance).getByRole("button", { name: "Vedi i 16 progetti" }));
    expect(within(list).getAllByRole("listitem")).toHaveLength(16);
    expect(window.location.search).toContain("spesa=comune");
    fireEvent.change(screen.getByLabelText("Tema del progetto"), {target:{value:"sport"}});
    expect(window.location.search).toContain("tema=sport");
  });

  it("locates 48 verified acts for twelve projects and filters by year", () => {
    window.history.replaceState({}, "", "/pnrr?vista=liquidazioni");
    renderCivic(<Router><Pnrr /></Router>);
    expect(screen.getByRole("status")).toHaveTextContent("12 progetti visualizzati");
    const list = screen.getByRole("region", { name: "Atti di liquidazione" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(48);
    fireEvent.click(within(list).getByRole("button", { name: "2026" }));
    expect(window.location.search).toContain("anno=2026");
    const cups = new Set(Array.from(list.querySelectorAll("li a[href^='/pnrr/']")).map(a => a.getAttribute("href")));
    expect(screen.getByRole("status")).toHaveTextContent(cups.size+" progetti visualizzati");
    expect(list.querySelectorAll("li").length).toBe(21);
    expect(Array.from(list.querySelectorAll("time")).every(t=>t.dateTime.startsWith("2026"))).toBe(true);
    expect(within(list).getByText(/64.816,16/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(window.location.search).toBe("?vista=liquidazioni");
    expect(within(list).getAllByRole("listitem")).toHaveLength(48);
  });

  it("keeps municipal project sheets visible when the runtime API fails", () => {
    renderCivic(
      <Router>
        <Pnrr />
      </Router>,
    );

    expect(screen.getByText("Feed comunale disponibile")).toBeInTheDocument();
    expect(
      screen.getByText(
        new RegExp(
          `${LAMEZIA_PNRR_STATIC_DATA.coverage.projects} progetti visualizzati`,
        ),
      ),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(LAMEZIA_PNRR_STATIC_DATA.projects[0].title).length,
    ).toBeGreaterThan(0);
    expect(
      screen.queryByText(/Il servizio dati PNRR non risponde/i),
    ).not.toBeInTheDocument();
    expect(
      screen.getAllByText("Archivio documentale ufficiale").length,
    ).toBeGreaterThan(0);
    expect(screen.getByText("Come leggere i codici")).toBeInTheDocument();
    expect(screen.getAllByText("Anagrafica ufficiale OpenCUP").length).toBe(
      LAMEZIA_PNRR_STATIC_DATA.coverage.projects_with_opencup,
    );
    expect(screen.getAllByText(/CUP · ID progetto/i).length).toBeGreaterThan(0);
    for (const project of LAMEZIA_PNRR_STATIC_VIEW.projects) {
      const expected=project.openCupAcquisition?.status === "stale" && project.openCup
        ? "OpenCUP: copia da aggiornare"
        : project.openCupAcquisition?.status === "fresh" && project.openCup
        ? "OpenCUP: acquisito"
        : !project.openCup && project.openCupAcquisition?.status === "pending" ? "OpenCUP: da acquisire" : null;
      if(expected) {
        const state=screen.getByTestId(`pnrr-opencup-state-${project.id}`);
        expect(state).toBeVisible();
        expect(state).toHaveTextContent(expected);
        expect(state.closest("article")?.querySelector("details.pnrr-dossier")).not.toHaveAttribute("open");
      }
    }
    expect(screen.getAllByTestId(/^pnrr-declared-status-/)).toHaveLength(
      LAMEZIA_PNRR_STATIC_DATA.coverage.projects,
    );
    expect(
      screen.getAllByRole("link", {
        name: /Apri la scheda stabile del CUP/i,
      }),
    ).toHaveLength(LAMEZIA_PNRR_STATIC_DATA.coverage.projects);
    const dossierToggles = screen.getAllByTestId(/^pnrr-dossier-toggle-/);
    expect(dossierToggles).toHaveLength(
      LAMEZIA_PNRR_STATIC_DATA.coverage.projects,
    );
    const firstDossier = dossierToggles[0].closest("details");
    expect(firstDossier).not.toHaveAttribute("open");
    expect(dossierToggles[0]).toHaveAccessibleName(
      `Dossier completo del progetto: ${LAMEZIA_PNRR_STATIC_DATA.projects[0].title} — CUP ${LAMEZIA_PNRR_STATIC_DATA.projects[0].cup}`,
    );
    fireEvent.click(dossierToggles[0]);
    expect(firstDossier).toHaveAttribute("open");
    expect(screen.getAllByTestId(/^pnrr-evidence-timeline-/)).toHaveLength(
      LAMEZIA_PNRR_STATIC_DATA.coverage.projects,
    );
    expect(screen.getAllByText("Dossier completo del progetto")).toHaveLength(
      LAMEZIA_PNRR_STATIC_DATA.coverage.projects,
    );
    expect(
      screen.getAllByText(/non rappresenta lo stato di avanzamento/i).length,
    ).toBeGreaterThan(0);
  });

  it("links directly from the page header to project search and accepts an exact CUP", () => {
    renderCivic(<Router><Pnrr /></Router>);

    const shortcut = within(
      screen.getByRole("region", { name: "PNRR e progetti finanziati" }),
    ).getByRole("link", { name: "Cerca un progetto" });
    expect(shortcut).toHaveAttribute("href", "#pnrr-filters");
    expect(screen.getByRole("heading", { name: "Filtra i progetti" }))
      .toHaveAttribute("tabindex", "-1");

    const filters = screen.getByRole("region", { name: "Filtra i progetti" });
    const targetCup = "C81B21003550001";
    fireEvent.change(within(filters).getByRole("searchbox"), {
      target: { value: targetCup },
    });
    const projects = screen.getByRole("region", { name: "Progetti PNRR — schede civiche" });
    const links = within(projects).getAllByRole("link", { name: /Apri la scheda stabile del CUP/i });
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", `/pnrr/${targetCup}`);
  });

  it("keeps a shared annex from pulling other projects into an exact CUP selection", () => {
    renderCivic(<Router><Pnrr /></Router>);
    const field = screen.getByRole("searchbox");
    const list = screen.getByRole("region", { name: "Progetti PNRR — schede civiche" });
    for (const code of ["C87H21000540001", "C87H21000530001", "C84E21000290001", "C87H21000520001"]) {
      fireEvent.change(field, { target: { value: "CUP: " + code.toLowerCase() } });
      expect(within(list).getAllByRole("article")).toHaveLength(1);
      expect(list.querySelector(".pnrr-title a")).toHaveAttribute("href", "/pnrr/" + code);
    }
    fireEvent.change(field, { target: { value: "qualita dell'abitare" } });
    expect(within(list).getAllByRole("article").length).toBeGreaterThan(1);
  });

  it("filters by mission and CUP together, keeping the general total separate", () => {
    renderCivic(<Router><Pnrr /></Router>);
    const project = LAMEZIA_PNRR_STATIC_VIEW.projects.find((item) => item.cup === "C81B21003550001")!;
    const projects = screen.getByRole("region", { name: "Progetti PNRR — schede civiche" });
    const onList = () => within(projects).getAllByRole("link", { name: /Apri la scheda stabile del CUP/ });
    const total = screen.getByRole("region", { name: /Importi nelle/ });
    const initialTotal = total.textContent;
    const mission = screen.getByRole("button", { name: /M5 .*Inclusione e coesione/ });
    fireEvent.click(mission);
    expect(mission).toHaveAttribute("aria-pressed", "true");
    expect(onList()).toHaveLength(LAMEZIA_PNRR_STATIC_VIEW.projects.filter((item) =>
      item.mission === project.mission,
    ).length);

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: project.cup } });
    expect(onList()).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent(
      new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2 }).format(project.importoFinanziato!),
    );
    expect(total.textContent).toEqual(initialTotal);

    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(mission).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(onList()).toHaveLength(LAMEZIA_PNRR_STATIC_VIEW.projects.length);
  });

  it("loads the requested evidence without building every project timeline at entry", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-12T12:00:00Z"));
    renderCivic(<Router><Pnrr /></Router>);
    const project = LAMEZIA_PNRR_STATIC_VIEW.projects.find((item) => item.cup === "C81B21003550001")!;
    const timeline = screen.getByTestId(`pnrr-evidence-timeline-${project.id}`);
    expect(document.querySelectorAll("li[data-event-date]")).toHaveLength(0);
    fireEvent.click(screen.getByTestId(`pnrr-dossier-toggle-${project.id}`));
    await waitFor(() => expect(timeline.querySelector("li[data-event-date]")).not.toBeNull());
    expect(within(timeline).getByRole("link", { name: /liquidazione di due stati di avanzamento/i })).toBeVisible();
    expect(document.querySelectorAll("li[data-event-date]").length).toEqual(
      timeline.querySelectorAll("li[data-event-date]").length,
    );
  });

  it("opens one stable project view per CUP and copies its identifiers", async () => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects[0];
    const location = memoryLocation({
      path: `/pnrr/${source.cup}`,
    });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    renderCivic(
      <Router hook={location.hook}>
        <Pnrr />
      </Router>,
    );

    expect(screen.getByTestId("pnrr-permalink-page")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: source.title }),
    ).toBeInTheDocument();
    expect(screen.getAllByTestId(/^pnrr-dossier-toggle-/)).toHaveLength(1);
    expect(
      screen.getByTestId(`pnrr-dossier-toggle-${source.id}`).closest("details"),
    ).toHaveAttribute("open");
    expect(
      screen.getByRole("link", { name: "Torna a tutti i progetti PNRR" }),
    ).toHaveAttribute("href", "/pnrr#pnrr-elenco");
    expect(
      screen.getByText("Non disponibile nelle fonti acquisite."),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: `Copia CUP ${source.cup} di ${source.title}`,
      }),
    );
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(source.cup));
    expect(
      screen.getByText(`CUP ${source.cup} copiato negli appunti.`),
    ).toHaveAttribute("role", "status");

    fireEvent.click(
      screen.getByRole("button", {
        name: `Copia il link della scheda CUP ${source.cup}: ${source.title}`,
      }),
    );
    await waitFor(() =>
      expect(writeText).toHaveBeenLastCalledWith(
        expect.stringMatching(new RegExp(`/pnrr/${source.cup}$`)),
      ),
    );
  });

  it.each([
    ["C86F24000150006", "18-05-2026.pdf"],
    ["C86F24000180006", "14-05-2026.pdf"],
  ])("separates shared works from the building chronology for %s", (cup, buildingSal) => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === cup)!;
    const timeline = buildPnrrEvidenceTimeline(source);
    expect(timeline.events.some((event) => event.href?.split("#")[0].endsWith(buildingSal))).toBe(true);
    const isSharedOriginal = (url: string) =>
      /(?:26-01-2026|17-02-2026|31-12-2025)\.pdf$/.test(url);
    expect(timeline.events.some((event) => event.href && isSharedOriginal(event.href))).toBe(false);

    const location = memoryLocation({ path: `/pnrr/${cup}` });
    renderCivic(<Router hook={location.hook}><Pnrr /></Router>);
    const archive = screen.getByText("Archivio documentale ufficiale").closest("details")!;
    archive.open = true;
    const context = within(archive).getByRole("region", {
      name: "Opere nell’area comune Nike–Estia · CUP C86F25000170004",
    });
    const originals = within(context).getAllByRole("link");
    expect(originals).toHaveLength(3);
    expect(originals.every((link) => isSharedOriginal(link.getAttribute("href")!))).toBe(true);
    expect(within(context).queryByRole("link", { name: /14[.]05|18[.]05/ })).not.toBeInTheDocument();

    const unexpected = { ...source.attachments.find((attachment) => isSharedOriginal(attachment.url))! };
    expect(buildPnrrEvidenceTimeline({ ...source, attachments: [
      { ...unexpected, url: `${unexpected.url}?other=1` },
    ] }).events.some((event) => event.href === `${unexpected.url}?other=1`)).toBe(true);
  });

  it("shows the Nike engineering expense without labelling it works or payment", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-12T12:00:00Z"));
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C86F24000150006")!;
    const event = buildPnrrEvidenceTimeline(source).events.find((item) => item.id === "albo-nike-survey-2026-4080");
    expect(event).toMatchObject({
      kind: "albo_publication",
      date: "2026-12-11",
      href: expect.stringContaining("/display/292547?"),
      description: expect.stringMatching(/5[.]?490,00 .*CIG B4A8CE6CE1.*non un SAL.*non attesta l’avvenuto pagamento/),
    });
    const location = memoryLocation({ path: `/pnrr/${source.cup}` });
    renderCivic(<Router hook={location.hook}><Pnrr /></Router>);
    const ledger = screen.getByRole("region", { name: "Contratti e spese del progetto" });
    expect(within(ledger).getByRole("link", { name: /Albo 2026\/4080/ })).toHaveAttribute("href", event?.href);
    expect(ledger).toHaveTextContent(/Indagini e rilievi per la progettazione.*5[.]?490,00/);
  });

  it("distinguishes the Nike building handover and signature from exterior works", () => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C86F24000150006")!;
    const events = buildPnrrEvidenceTimeline(source).events.filter((event) => event.id.startsWith("nike-building-"));
    expect(events.map(({ kind, date }) => [kind, date])).toEqual([
      ["contract_signature", "2026-02-06"],
      ["contract_handover", "2025-06-17"],
    ]);
    expect(events[0].description).toMatch(/21934.*registrato il 9 febbraio.*Non è il contratto delle opere esterne/);
    expect(events[1].description).toMatch(/prima della stipula.*né l’apertura/);
    for (const event of events) {
      expect(event.href).toMatch(/\/display\/290771\?p_p_state=pop_up$/);
      expect(event.sourceLabel).toContain("303/2026, pag. 3");
    }
    expect(LAMEZIA_PNRR_STATIC_VIEW.projects.filter((project) => project.cup !== source.cup)
      .some((project) => buildPnrrEvidenceTimeline(project).events.some((event) => event.id.startsWith("nike-building-"))))
      .toBe(false);
  });

  it.each([
    ["C86F24000150006", "/2094442"],
    ["C81B21003510001", "quartiere-anzaro-pnrr-m5c2i2-3-pinqua"],
    ["C81B21003520001", "piu-servizi-al-territorio-pnrr-m5c2i2-3-pinqua"],
  ])("labels the official creditor notice as publication evidence for %s", (cup, urlSuffix) => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === cup)!;
    const notices = buildPnrrEvidenceTimeline(source).events.filter(
      (event) => event.kind === "municipal_notice",
    );
    expect(notices).toHaveLength(1);
    expect(notices[0]).toMatchObject({
      date: "2026-12-04",
      datePrecision: "day",
      sourceLabel: "Comune di Lamezia Terme",
    });
    expect(notices[0].href?.endsWith(urlSuffix)).toBe(true);
    expect(notices[0].description).toContain("non attesta la data esatta");
  });

  it.each([
    ["C81B21003510001", "2025-04-24", "A01B55677B", "riqualificazione-quartiere-anzaro"],
    ["C81B21003520001", "2025-10-24", "A0187A63A4", "piu-servizi-al-territorio"],
  ])("dates the separately documented contract handover for %s", (cup, date, cig, fileStem) => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === cup)!;
    const { events } = buildPnrrEvidenceTimeline(source);
    const handovers = events.filter((event) => event.kind === "contract_handover");
    expect(handovers).toHaveLength(1);
    expect(handovers[0]).toMatchObject({
      date,
      datePrecision: "day",
      href: `https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso-ai-creditori-${fileStem}_signed.pdf`,
    });
    expect(handovers[0].description).toContain(cig);
    expect(handovers[0].description).toContain("non è la data di fine lavori");
    const notice = events.find((event) => event.kind === "municipal_notice");
    expect(notice?.date).toBe("2026-12-04");
    expect(events.indexOf(notice!)).toBeLessThan(events.indexOf(handovers[0]));
  });

  it("dates Anzaro's signature and advance separately from the handover and the creditor notice", () => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C81B21003510001")!;
    const { events } = buildPnrrEvidenceTimeline(source);
    const signature = events.find((event) => event.kind === "contract_signature")!;
    const advance = events.find((event) => event.kind === "contract_advance_liquidation")!;
    expect(signature).toMatchObject({
      date: "2025-04-22",
      datePrecision: "day",
      href: expect.stringMatching(/1336_prop_2025_2213_1\.pdf#page=4$/),
      description: expect.stringContaining("A01B55677B"),
    });
    expect(advance).toMatchObject({
      date: "2025-07-30",
      datePrecision: "day",
      href: expect.stringMatching(/1336_prop_2025_2213_1\.pdf#page=6$/),
      description: expect.stringMatching(/941.483,69.*IVA.*non attesta l.avvenuto pagamento/i),
    });
    expect(events.find((event) => event.id === "municipal-liquidation-sal4-anzaro-A01B55677B")).toMatchObject({
      kind: "municipal_attachment",
      date: "2026-12-17",
      sourceLabel: expect.stringContaining("2111/2026"),
      description: expect.stringMatching(/618\.903,88.*separatamente.*62\.873,21.*non attesta l.avvenuto pagamento/),
      href: expect.stringContaining("/display/294701"),
    });
    const milestone = (kind: string) => events.findIndex((event) => event.kind === kind);
    expect(milestone("municipal_notice")).toBeLessThan(milestone("contract_advance_liquidation"));
    expect(milestone("contract_advance_liquidation")).toBeLessThan(milestone("contract_handover"));
    expect(milestone("contract_handover")).toBeLessThan(milestone("contract_signature"));
    expect(events.filter((event) => event.kind === "municipal_attachment" && event.href?.includes("1336_prop_2025_2213_1"))).toEqual([]);
    const unrelated = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C86F24000150006")!;
    expect(buildPnrrEvidenceTimeline(unrelated).events.some((event) =>
      (event.kind === "contract_signature" || event.kind === "contract_advance_liquidation") &&
      (event.id.includes("A01B55677B") || event.href?.includes("1336_prop_2025_2213_1")),
    )).toBe(false);
  });

  it("keeps San Teodoro tourism project approvals and single-building signature distinct", () => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C84E21000290001")!;
    const { events } = buildPnrrEvidenceTimeline(source);
    expect(events.find((event) => event.id === "municipal-conference-san-teodoro-tourism-rg1770")).toMatchObject({
      kind: "municipal_attachment",
      date: "2025-10-17",
      href: expect.stringMatching(/1770_prop_2025_3106_1\.pdf#page=6$/),
      description: expect.stringContaining("non prova l’avvio dei lavori"),
    });
    expect(events.find((event) => event.kind === "contract_signature")).toMatchObject({
      date: "2025-12-24",
      href: expect.stringMatching(/avviso-ai-creditori_san-teodoro-signed-1\.pdf#page=1$/),
      description: expect.stringMatching(/A01D5289C5.*167363.*29 dicembre 2025.*non attesta la consegna/),
    });
    expect(events.filter((event) => event.href?.includes("1770_prop_2025_3106_1"))).toHaveLength(1);
    expect(events.find((event) => event.kind === "municipal_notice")?.date).toBe("2026-12-07");
    expect(events.some((event) => event.kind === "contract_handover")).toBe(false);
    const roads = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C81B21003460001")!;
    expect(buildPnrrEvidenceTimeline(roads).events.some((event) => event.id.includes("san-teodoro-tourism"))).toBe(false);
  });

  it("distinguishes the municipal Renda reporting decision from the conflicting attachment and the Riga project", () => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C88C22000350006")!;
    const riga = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C83I22000170006")!;
    const eventId = "municipal-reporting-renda-rg1975";
    expect(buildPnrrEvidenceTimeline(source).events.filter(({ id }) => id === eventId)).toEqual([
      expect.objectContaining({
        kind: "municipal_attachment",
        date: "2026-12-07",
        href: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/290202?p_p_state=pop_up",
        description: expect.stringMatching(/CUP diverso.*non attesta l’accettazione.*né l’apertura al pubblico/),
      }),
    ]);
    expect(buildPnrrEvidenceTimeline(riga).events.some(({ id }) => id === eventId)).toBe(false);
  });

  it("dates Mitoio's award and landscape review costs without certifying later stages", () => {
    const cup = "C81B21003560001";
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === cup)!;
    const timeline = buildPnrrEvidenceTimeline(source);
    expect(timeline.events.filter((event) => event.id.includes("A020F9C675"))).toEqual([
      expect.objectContaining({
        kind: "contract_award",
        date: "2023-12-06",
        href: expect.stringMatching(/2386-mitoio\/impegno-spesa.*\.pdf#page=7$/),
        description: expect.stringMatching(/4.130.439,22.*non attesta stipula, consegna o pagamento/),
      }),
    ]);
    const review = timeline.events.filter((event) => (event.href ?? "").includes("liquidazione-spese-istruttorie-autorizzazione-paesaggistica"));
    expect(review).toEqual([expect.objectContaining({
      kind: "municipal_attachment",
      date: "2025-04-08",
      href: expect.stringMatching(/\.pdf#page=5$/),
      description: expect.stringMatching(/300 €.*non attesta il rilascio del parere o l’avvenuto pagamento/),
    })]);
    expect(timeline.events.some((event) => event.kind === "contract_handover" || event.kind === "contract_completion")).toBe(false);
    const unrelated = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C81B21003510001")!;
    expect(buildPnrrEvidenceTimeline(unrelated).events.some((event) => event.href?.includes("/2386-mitoio/"))).toBe(false);
  });

  it("distinguishes Più servizi award, draft approval, signature and handover", () => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C81B21003520001")!;
    const { events } = buildPnrrEvidenceTimeline(source);
    const award = events.find((event) => event.id === "contract-municipal-award-A0187A63A4");
    const draft = events.find((event) => event.kind === "contract_draft_approval");
    const signature = events.find((event) => event.kind === "contract_signature");
    expect(award).toMatchObject({
      kind: "contract_award",
      date: "2023-12-07",
      datePrecision: "day",
      href: expect.stringMatching(/attopubblicato_2023_3_1314\.pdf#page=8$/),
      description: expect.stringMatching(/7.849.415,16.*non attesta un pagamento/),
    });
    expect(draft).toMatchObject({
      date: "2025-04-23",
      datePrecision: "day",
      href: expect.stringMatching(/577_prop_2025_1131_1\.pdf#page=6$/),
      description: expect.stringContaining("non è la stipula"),
    });
    expect(signature).toMatchObject({
      date: "2025-04-24",
      datePrecision: "day",
      href: expect.stringMatching(/avviso-ai-creditori-piu-servizi-al-territorio_signed\.pdf#page=1$/),
      description: expect.stringMatching(/A0187A63A4.*166568/),
    });
    expect(events.indexOf(events.find((event) => event.kind === "contract_handover")!)).toBeLessThan(events.indexOf(signature!));
    expect(events.indexOf(signature!)).toBeLessThan(events.indexOf(draft!));
    expect(events.indexOf(draft!)).toBeLessThan(events.indexOf(award!));
    expect(events.filter((event) => event.kind === "municipal_attachment" && /2023_3_1314|577_prop_2025/.test(event.href ?? ""))).toEqual([]);
    const unrelated = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C81B21003510001")!;
    expect(buildPnrrEvidenceTimeline(unrelated).events.some((event) => event.id.includes("A0187A63A4"))).toBe(false);
  });

  it("does not assign a PINQuA works handover to other projects", () => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C86F24000150006")!;
    expect(buildPnrrEvidenceTimeline(source).events.filter((event) => event.kind === "contract_handover").map((event) => event.id))
      .toEqual(["nike-building-contract_handover"]);
  });

  it.each([
    ["C86F24000150006", "2026-12-04", "https://comune.lamezia-terme.cz.it/it/news/2094442"],
    ["C86F24000180006", "2026-11-04", "https://www.comune.lamezia-terme.cz.it/it/news/2073407"],
  ])("shows only the creditor notice for the building %s", (cup, publicationDate, source) => {
    const location = memoryLocation({ path: `/pnrr/${cup}` });
    renderCivic(<Router hook={location.hook}><Pnrr /></Router>);
    const timeline = screen.getByRole("region", { name: "Cronologia delle evidenze pubblicate" });
    const link = within(timeline).getByRole("link", { name: "Pubblicazione dell’avviso ai creditori" });
    expect(link).toHaveAttribute("href", source);
    expect(link.closest("li")).toHaveAttribute("data-event-date", publicationDate);
    expect(link.closest("li")).toHaveTextContent(/non attesta la data esatta di fine lavori, il collaudo, il saldo o l’apertura al pubblico/);
  });

  it.each([
    ["C86F24000150006", "C85E26000580004", "262.639,50", 303, "290771"],
    ["C86F24000180006", "C85E26000570004", "267.779,01", 302, "290774"],
  ])("exposes only the matching municipal exterior project for %s", (cup, exteriorCup, budget, number, docId) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-12T12:00:00Z"));
    const location = memoryLocation({ path: `/pnrr/${cup}` });
    renderCivic(<Router hook={location.hook}><Pnrr /></Router>);

    const context = screen.getByRole("region", { name: "Accessi e spazi esterni" });
    expect(context).toHaveTextContent("Progetto esecutivo approvato");
    expect(context).toHaveTextContent(budget);
    expect(context).toHaveTextContent(exteriorCup);
    const building = LAMEZIA_PNRR_STATIC_VIEW.projects.find((p) => p.cup === cup)!;
    expect(within(context).getByRole("link", { name: /Temi e luoghi/ })).toHaveAttribute(
      "href", "/temi?rif=progetto%3A" + exteriorCup,
    );
    expect(screen.getByTestId(`pnrr-dossier-${building.id}`).querySelector('a[href^="/temi?"]')).toHaveAttribute(
      "href", "/temi?rif=progetto%3Apnrr%3A" + building.sourceId,
    );
    expect(context).not.toHaveTextContent("C86F25000170004");
    expect(context).toHaveTextContent("distinto dall’edificio finanziato dal PNRR");
    expect(context).toHaveTextContent(/non indica quando il nido aprirà né quando inizieranno le iscrizioni/);
    const act = within(context).getByRole("link", {
      name: `Delibera n. ${number} del 7 dicembre 2026`,
    });
    expect(act).toHaveAttribute(
      "href",
      `https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/${docId}`,
    );
    expect(context.closest("details")).toBeNull();

    const timeline = screen.getByRole("region", { name: "Cronologia delle evidenze pubblicate" });
    expect(timeline).not.toHaveTextContent(exteriorCup);
    expect(within(timeline).queryByRole("link", { name: /delibera n. 30[23]/i })).toBeNull();
  });

  it("links San Teodoro’s municipal notice and limits completion to one property", () => {
    const location = memoryLocation({ path: "/pnrr/C84E21000290001" });
    renderCivic(<Router hook={location.hook}><Pnrr /></Router>);
    expect(screen.queryByRole("region", { name: "Accessi e spazi esterni" })).toBeNull();
    const timeline = screen.getByRole("region", { name: "Cronologia delle evidenze pubblicate" });
    const link = within(timeline).getByRole("link", { name: "Pubblicazione dell’avviso ai creditori" });
    expect(link).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/it/news/2094885");
    const entry = link.closest("li");
    expect(entry).toHaveAttribute("data-event-date", "2026-12-07");
    expect(entry).toHaveTextContent(/un solo immobile.*A01D5289C5.*non dell’intero lotto/);
    expect(entry).toHaveTextContent(/non attesta collaudo, saldo o apertura al pubblico/);
    const others = LAMEZIA_PNRR_STATIC_VIEW.projects.filter((project) =>
      project.cup !== "C84E21000290001",
    );
    expect(others.some((project) => buildPnrrEvidenceTimeline(project).events.some(
      (event) => event.href === "https://comune.lamezia-terme.cz.it/it/news/2094885",
    ))).toBe(false);
  });

  it("shows the two San Pietro Lametino SALs without treating the work as finished", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-12T12:00:00Z"));
    const cup = "C81B21003550001";
    const location = memoryLocation({ path: `/pnrr/${cup}` });
    renderCivic(<Router hook={location.hook}><Pnrr /></Router>);
    const timeline = screen.getByRole("region", { name: "Cronologia delle evidenze pubblicate" });
    const link = within(timeline).getByRole("link", { name: /liquidazione di due stati di avanzamento/i });
    expect(link).toHaveAttribute("href", "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/291879?p_p_state=pop_up");
    expect(link.closest("li")).toHaveAttribute("data-event-date", "2026-12-10");
    expect(link.closest("li")).toHaveTextContent(/64.816,16 € IVA inclusa.*SAL 2.*stralcio 3.*SAL 1.*stralcio 4/);
    expect(link.closest("li")).toHaveTextContent(/non prova l’avvenuto pagamento, il collaudo o la fine dell’intervento/);
    expect(link.closest("details:not([open])")).toBeNull();
    expect(screen.queryByText("Atti dell’Albo nel censimento PNRR")).toBeNull();
    expect(LAMEZIA_PNRR_STATIC_VIEW.projects.filter((project) => project.cup !== cup)
      .some((project) => buildPnrrEvidenceTimeline(project).events.some((event) => event.id === "albo-san-pietro-lametino-2026-4043"))).toBe(false);
  });

  it("keeps the SAL evidence but removes the Albo link after publication closes", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-27T12:00:00Z"));
    const location = memoryLocation({ path: "/pnrr/C81B21003550001" });
    renderCivic(<Router hook={location.hook}><Pnrr /></Router>);
    const timeline = screen.getByRole("region", { name: "Cronologia delle evidenze pubblicate" });
    const title = /liquidazione di due stati di avanzamento/i;
    expect(within(timeline).getByText(title).closest("li")).toHaveTextContent(/pubblicazione conclusa/);
    expect(within(timeline).queryByRole("link", { name: title })).toBeNull();
  });

  it("dates the San Pietro Lametino contract and notice without conflating them with the SAL", () => {
    const project = LAMEZIA_PNRR_STATIC_VIEW.projects.find((item) => item.cup === "C81B21003550001")!;
    const { events } = buildPnrrEvidenceTimeline(project);
    const signature = events.find((event) => event.kind === "contract_signature");
    const handover = events.find((event) => event.kind === "contract_handover");
    const notice = events.find((event) => event.kind === "municipal_notice");
    const sal = events.find((event) => event.id === "albo-san-pietro-lametino-2026-4043");
    expect(signature).toMatchObject({
      date: "2025-04-24",
      datePrecision: "day",
      description: expect.stringMatching(/A015882CCD.*166569/),
      href: expect.stringMatching(/avviso-ai-creditori-san-pietro-lametino_signed\.pdf#page=1$/),
    });
    expect(handover).toMatchObject({ date: "2025-08-27", datePrecision: "day", href: signature?.href });
    expect(notice).toMatchObject({
      date: "2026-11-04",
      datePrecision: "day",
      description: expect.stringMatching(/A015882CCD.*non quella di fine lavori.*non attesta collaudo, saldo o apertura/),
      href: "https://www.comune.lamezia-terme.cz.it/it/news/2073453",
    });
    expect(sal?.date).toBe("2026-12-10");
    expect(events.indexOf(sal!)).toBeLessThan(events.indexOf(notice!));
    expect(events.indexOf(notice!)).toBeLessThan(events.indexOf(handover!));
    expect(events.indexOf(handover!)).toBeLessThan(events.indexOf(signature!));
    expect(LAMEZIA_PNRR_STATIC_VIEW.projects.filter((item) => item.cup !== project.cup)
      .some((item) => buildPnrrEvidenceTimeline(item).events.some((event) => event.description.includes("A015882CCD")))).toBe(false);
  });

  it("distinguishes urgent handover, signature, completion and notice for San Teodoro lot 5", () => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C81B21003460001")!;
    const events = buildPnrrEvidenceTimeline(source).events.filter((event) => event.id.endsWith("B8F31A5A06"));
    expect(events.map(({ kind, date }) => [kind, date])).toEqual([
      ["municipal_notice", "2026-10-22"],
      ["contract_completion", "2026-08-10"],
      ["contract_signature", "2026-02-24"],
      ["contract_handover", "2025-11-17"],
    ]);
    expect(events[0]).toMatchObject({ href: "https://www.comune.lamezia-terme.cz.it/it/news/2059188" });
    expect(events[1]).toMatchObject({
      description: expect.stringMatching(/B8F31A5A06.*non attesta collaudo, saldo o apertura/),
      href: expect.stringMatching(/avviso-ad-opponendum_signed\.pdf#page=1$/),
    });
    expect(events[2].href).toBe(events[1].href);
    expect(events[3].title).toMatch(/via d’urgenza/);
    expect(events[3].href).toMatch(/verbale-di-consegna-lavori-signed_signed-pdf-2\.p7m$/);
    expect(buildPnrrEvidenceTimeline(source).events.filter((event) =>
      event.kind === "municipal_attachment" && event.href === events[3].href)).toEqual([]);
    const lot1 = LAMEZIA_PNRR_STATIC_VIEW.projects.find((project) => project.cup === "C84E21000290001")!;
    expect(buildPnrrEvidenceTimeline(lot1).events.some((event) => event.id.endsWith("B8F31A5A06"))).toBe(false);
  });

  it("orders only dated evidence and keeps year-only dates explicit", () => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects[0];
    const timeline = buildPnrrEvidenceTimeline({
      ...source,
      lastUpdatedAt: "2025-05-01",
      openCupAcquisition: null,
      attachments: [
        {
          ...source.attachments[0],
          documentDate: "2024-03-15",
          documentYear: 2024,
          datePrecision: "day",
        },
        {
          ...source.attachments[1],
          documentDate: null,
          documentYear: 2023,
          datePrecision: "year",
        },
        {
          ...source.attachments[2],
          documentDate: null,
          documentYear: null,
          datePrecision: null,
        },
      ],
      documents: [
        {
          id: "timeline-test",
          publicId: "timeline-test",
          oggetto: "Determina collegata al CUP",
          tipologia: "Determinazione",
          pubStart: "2024-04-01",
          cups: source.cup ? [source.cup] : [],
        },
      ],
      documentsCount: 1,
    });

    expect(timeline.events.slice(0, 4).map((event) => event.date)).toEqual([
      "2025-05-01",
      "2024-04-01",
      "2024-03-15",
      "2023",
    ]);
    expect(timeline.events[3].datePrecision).toBe("year");
    expect(timeline.undatedEvidenceCount).toBe(1);
    expect(
      timeline.events.find((event) => event.kind === "albo_publication")?.href,
    ).toBe("/albo/timeline-test");
  });

  it("discloses pending and retained OpenCUP acquisition states", () => {
    const source = LAMEZIA_PNRR_STATIC_VIEW.projects[0];
    const observedAt = "2026-09-01T06:00:00.000Z";
    const { rerender } = render(
      <OpenCupProjectDetails
        project={{
          ...source,
          openCup: null,
          openCupAcquisition: {
            status: "pending",
            acquired_at: null,
            status_observed_at: observedAt,
            fallback_used: false,
          },
        }}
      />,
    );

    expect(
      screen.getByText("OpenCUP in acquisizione automatica"),
    ).toBeInTheDocument();
    expect(screen.getByText(/Riproviamo al prossimo controllo/i)).toBeInTheDocument();
    expect(screen.getByText(/OpenCUP non verificato al/i)).toBeInTheDocument();
    expect(screen.queryByText(/OpenCUP non lo mostrava/i)).not.toBeInTheDocument();

    rerender(
      <OpenCupProjectDetails
        project={{
          ...source,
          openCupAcquisition: {
            status: "stale",
            acquired_at: "2026-08-31T12:00:00.000Z",
            status_observed_at: observedAt,
            fallback_used: true,
          },
        }}
      />,
    );

    const closed=screen.getByTestId(`pnrr-opencup-${source.id}`);
    expect(closed).not.toHaveAttribute("open");
    expect(within(closed).getByTestId(`pnrr-opencup-summary-state-${source.id}`)).toHaveTextContent(/OpenCUP: copia da aggiornare · copia acquisita il 31 ago/i);
    expect(screen.getByText(/ultimo corredo valido/i)).toBeInTheDocument();
    expect(screen.getByText(/OpenCUP non verificato al/i)).toBeInTheDocument();
    expect(
      screen.getByText("Acquisizione del corredo OpenCUP"),
    ).toBeInTheDocument();
    rerender(<OpenCupProjectDetails project={{...source,openCupAcquisition:{
      status:"fresh",acquired_at:observedAt,status_observed_at:observedAt,fallback_used:false,
    }}} expanded={false}/>);
    expect(screen.getByTestId(`pnrr-opencup-summary-state-${source.id}`)).toHaveTextContent("OpenCUP: acquisito");
    rerender(<OpenCupProjectDetails project={{...source,openCupAcquisition:undefined}} expanded={false}/>);
    expect(screen.getByTestId(`pnrr-opencup-summary-state-${source.id}`)).toHaveTextContent("OpenCUP: verifica non datata");
  });
});
