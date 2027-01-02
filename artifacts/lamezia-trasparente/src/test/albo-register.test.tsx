import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import vocabulary from "../../../../data/public/albo/registro-voci.json";
import { ALBO_PUBLIC_RUN_ITEMS } from "@/data/alboPublicRun";
import {
  ALBO_FAMILIES,
  ALBO_RECORDS,
  alboRegister,
  familyOf,
  findPublication,
  isPersonal,
  officialRecordHref,
  publicationId,
  publicationLinks,
  publicationTitle,
  registerCoverage,
  relatedPublications,
  searchPublications,
  sessionsOf,
  themeName,
  themeOf,
  topicOf,
  type AlboRecord,
} from "@/lib/alboRegister";
import {
  attesaPerTipo,
  letturaRegistro,
  perGiornoSettimana,
  perSettimana,
} from "@/lib/alboStatistiche";
import { isPublicationAtReading } from "@/lib/scadenze";
import { Albo } from "@/pages/Albo";
import { AlboPublication } from "@/pages/AlboPublication";
import { renderPage } from "./pages-harness";

const visit = (path: string) => window.history.replaceState({}, "", path);
const record = (number: string) =>
  ALBO_RECORDS.find((item) => item.number === number)!;

beforeEach(() => visit("/albo/"));
afterEach(() => vi.useRealTimers());

describe("the Albo register", () => {
  it("gives every publication its own address, name and family", () => {
    expect(ALBO_RECORDS.length).toBeGreaterThan(1100);
    const families = new Set<string>(ALBO_FAMILIES.map(({ id }) => id));
    const ids = ALBO_RECORDS.map(({ number }) => publicationId(number));
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of ALBO_RECORDS) {
      expect(findPublication(publicationId(item.number))).toBe(item);
      expect(publicationTitle(item)).toBeTruthy();
      expect(families).toContain(familyOf(item));
    }
  });

  it("keeps every act of the older archive, so its links still open", () => {
    const missing = ALBO_PUBLIC_RUN_ITEMS.filter(
      ({ id }) => !findPublication(id),
    );
    expect(missing.map(({ id }) => id)).toEqual([]);
  });

  it("names a theme for every topic it uses", () => {
    for (const item of ALBO_RECORDS.filter(({ topic }) => topic)) {
      expect(topicOf(item)).toBeDefined();
      expect(themeName(themeOf(item))).toBeTruthy();
    }
  });

  it("says nothing but the kind when an item may be about a person", () => {
    const personal = ALBO_RECORDS.filter(isPersonal);
    expect(personal.length).toBeGreaterThan(0);
    for (const item of personal)
      expect(Object.keys(item).sort()).toEqual(
        ["end", "kind", "number", "source", "start"].sort(),
      );
  });

  it("finds a plural from its singular, a number and a CIG", () => {
    const nursery = searchPublications({ q: "asilo" });
    expect(nursery.length).toBeGreaterThan(5);
    expect(nursery.some(({ topic }) => topic === "asilo")).toBe(true);
    expect(searchPublications({ q: "2026/4294" })).toEqual([record("2026/4294")]);
    const contract = ALBO_RECORDS.find(({ cig }) => cig)!;
    expect(searchPublications({ q: contract.cig })).toContain(contract);
    expect(
      searchPublications({ family: "ordinanze", theme: "mobilita_sicurezza" })
        .every((item) => familyOf(item) === "ordinanze"),
    ).toBe(true);
  });

  it("counts what is missing instead of hiding it", () => {
    const { collected, last, gaps } = registerCoverage("2026");
    expect(collected).toBeLessThan(last);
    expect(gaps[0][0]).toBe(1);
    expect(gaps.every(([from, to]) => to - from >= 99)).toBe(true);
  });

  it("links an act to its contract, decision and meeting", () => {
    const contract = ALBO_RECORDS.find(({ cig }) => cig)!;
    expect(publicationLinks(contract)[0].href).toBe(
      `/contratti?q=${contract.cig}`,
    );
    const decision = ALBO_RECORDS.find(
      ({ kind, act }) => kind === "delibera-giunta" && act,
    )!;
    expect(publicationLinks(decision)[0].href).toBe(
      `/delibere/${publicationId(decision.number)}`,
    );
    expect(
      sessionsOf(record("2026/2840"), [
        "albo-2026-2840-commissione-iv-2026-09-04",
        "albo-2026-28401-commissione-iv-2026-09-04",
        "albo-2025-2840-commissione-iv-2026-09-04",
      ]),
    ).toEqual(["albo-2026-2840-commissione-iv-2026-09-04"]);
  });

  it("links the municipal page only while the Comune keeps it", () => {
    const item: AlboRecord = { ...record("2026/4294"), detail: 1, end: "2026-12-31" };
    expect(officialRecordHref(item, new Date("2026-12-31T12:00:00Z"))).toMatch(
      /^https:\/\/lameziaterme\.trasparenza-valutazione-merito\.it\/.*\/1$/,
    );
    expect(officialRecordHref(item, new Date("2027-01-01T12:00:00Z"))).toBeNull();
  });

  it("never builds a JCityGov detail URL from another provider or an invalid ID", () => {
    const item = { ...record("2026/4294"), source: "jcitygov", detail: 1, end: "2026-12-31" };
    const now = new Date("2026-12-31T12:00:00Z");
    expect(officialRecordHref(item, now)).toMatch(/\/1$/);
    for (const source of ["tinnvision", "unknown"])
      expect(officialRecordHref({ ...item, source }, now)).toBeNull();
    for (const detail of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1])
      expect(officialRecordHref({ ...item, detail }, now)).toBeNull();
  });

  it("shares the themes of the rest of the site", () => {
    expect(vocabulary.temi).toHaveLength(11);
  });
});

describe("/albo", () => {
  it("opens on the latest publications, one screen each", () => {
    renderPage(Albo);
    expect(
      screen.getByRole("heading", { level: 1, name: "Albo Pretorio" }),
    ).toBeInTheDocument();
    const [first] = screen.getAllByRole("heading", { level: 2 });
    const list = first.closest("section")!;
    const [row] = within(list).getAllByRole("link");
    expect(row).toHaveAttribute(
      "href",
      `/albo/${publicationId(ALBO_RECORDS[0].number)}`,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      `${ALBO_RECORDS.length.toLocaleString("it-IT", { useGrouping: "always" })} atti`,
    );
  });

  it("distinguishes the dated official aggregate from the archive filter", async () => {
    const snapshot = {
      schemaVersion: 1, provider: "jcitygov", observedAt: "2026-12-31T11:10:29.845Z",
      officialUrl: alboRegister.officialUrl, total: 217,
      categoryCounts: [{ category: "Atti amministrativi", count: 198 }, { category: "Pubblicazioni generali", count: 19 }],
    };
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-12-31T11:30:00Z"));
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(snapshot), {
      headers: { "content-type": "application/json" },
    })));
    try {
      renderPage(Albo);
      const official = await screen.findByText(/217 pubblicazioni rilevate/);
      expect(official.closest("p")).toHaveTextContent("Albo ufficiale");
      expect(official.closest("p")?.querySelector("time")).toHaveAttribute("datetime", snapshot.observedAt);
      const filter = screen.getByRole("button", { name: /In pubblicazione/ });
      const date = document.getElementById(filter.getAttribute("aria-describedby")!);
      expect(date?.querySelector("time")).toHaveAttribute("datetime", alboRegister.observedAt);
      expect(date).toHaveTextContent("Registro");
      const active = ALBO_RECORDS.filter((record) => isPublicationAtReading(record, alboRegister.observedAt));
      expect(filter).toHaveTextContent(active.length.toLocaleString("it-IT", { useGrouping: "always" }));
      fireEvent.click(filter);
      expect(window.location.search).toContain("attivi=1");
      expect(screen.getByRole("status")).toHaveTextContent("In pubblicazione all’ultima lettura");
    } finally {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    }
  });

  it("shows no deadline and no service notice", () => {
    renderPage(Albo);
    const text = document.body.textContent!;
    expect(text).not.toMatch(/scadenz|entro il|in pubblicazione fino/i);
    expect(screen.queryByText(/voucher|rottamazione/i)).not.toBeInTheDocument();
  });

  it("filters by words, kind and theme, and keeps them in the address", () => {
    renderPage(Albo);
    fireEvent.click(screen.getByRole("button", { name: "Ordinanze" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Tema" }), {
      target: { value: "mobilita_sicurezza" },
    });
    fireEvent.change(screen.getByRole("searchbox", { name: "Cerca atti Albo" }), {
      target: { value: "circolazione" },
    });
    const params = new URLSearchParams(window.location.search);
    expect(Object.fromEntries(params)).toEqual({
      q: "circolazione",
      tipo: "ordinanze",
      tema: "mobilita_sicurezza",
    });
    const expected = searchPublications({
      q: "circolazione",
      family: "ordinanze",
      theme: "mobilita_sicurezza",
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      `${expected.length.toLocaleString("it-IT", { useGrouping: "always" })} atti`,
    );
    fireEvent.click(screen.getByRole("button", { name: "Azzera" }));
    expect(window.location.search).toBe("");
  });

  it("filters by publication day and counts each kind within that day", () => {
    visit("/albo/?mostra=2");
    renderPage(Albo);
    const date = ALBO_RECORDS[0].start;
    const published = ALBO_RECORDS.filter((item) => item.start === date);
    const day = screen.getByRole("combobox", {
      name: "Giorno di pubblicazione",
    });
    fireEvent.change(day, { target: { value: date } });
    expect(window.location.search).toBe(`?giorno=${date}`);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
    expect(document.querySelector(".acts-day time")).toHaveAttribute(
      "datetime",
      date,
    );
    const decisions = screen.getByRole("button", { name: "Delibere" });
    const matching = published.filter(
      (item) => familyOf(item) === "deliberazioni",
    );
    expect(decisions).toHaveTextContent(String(matching.length));
    fireEvent.click(decisions);
    expect(new URLSearchParams(location.search).get("giorno")).toBe(date);
    expect(document.querySelectorAll(".acts-row")).toHaveLength(
      Math.min(40, matching.length),
    );
    fireEvent.click(screen.getByRole("button", { name: "Azzera" }));
    expect(day).toHaveValue("");
    expect(window.location.search).toBe("");
  });

  it("returns to the same selection from the link in the act", () => {
    const item = record("2026/4282");
    const list = "/albo/?giorno=" + item.start + "&tipo=" + familyOf(item);
    visit(list);
    const { unmount } = renderPage(Albo);
    const link = document.querySelector<HTMLAnchorElement>('.acts-row a[href="/albo/albo-2026-4282"]')!;
    fireEvent.click(link);
    unmount();
    const detail = render(<AlboPublication record={item} />);
    const backLink = () => screen.getByRole("link", { name: "Albo Pretorio" });
    expect(backLink()).toHaveAttribute("href", list);
    const related = relatedPublications(item)[0];
    const next = detail.container.querySelector<HTMLAnchorElement>(".acts-row a")!;
    fireEvent.click(next);
    detail.rerender(<AlboPublication record={related} />);
    expect(backLink()).toHaveAttribute("href", list);
  });

  it("suggests what to try when nothing matches", () => {
    visit("/albo/?q=zzzzzz");
    renderPage(Albo);
    expect(screen.getByRole("status")).toHaveTextContent("0 atti");
    expect(screen.getByText(/Nessun atto con queste parole/)).toBeInTheDocument();
  });

  it("shows more acts on request", () => {
    renderPage(Albo);
    const rows = () => document.querySelectorAll(".acts-row").length;
    const before = rows();
    fireEvent.click(screen.getByRole("button", { name: "Mostra altri atti" }));
    expect(rows()).toBe(before * 2);
  });

  it("sends the old window and notice addresses to their screens", () => {
    visit("/albo/?atto=albo-2026-2727");
    const { unmount } = renderPage(Albo);
    expect(window.location.pathname).toBe("/albo/albo-2026-2727");
    unmount();
    visit("/albo/#voucher-trasporto-scolastico");
    renderPage(Albo);
    expect(window.location.pathname + window.location.hash).toBe(
      "/avvisi#voucher-trasporto-scolastico",
    );
  });

  it("states what is missing and where the data come from", () => {
    renderPage(Albo);
    const { collected, last } = registerCoverage("2026");
    const method = screen
      .getByText("Che cosa c’è e che cosa manca")
      .closest("details")!;
    expect(method).toHaveTextContent(last.toLocaleString("it-IT", { useGrouping: "always" }));
    expect(method).toHaveTextContent(collected.toLocaleString("it-IT", { useGrouping: "always" }));
    expect(
      screen.getByRole("link", { name: "Albo ufficiale" }),
    ).toHaveAttribute("href", expect.stringContaining("trasparenza-valutazione-merito.it"));
    expect(screen.getByRole("link", { name: "Scarica i dati" })).toHaveAttribute(
      "href",
      "/data/albo-registro.jsonld",
    );
  });
});

describe("/albo/:id", () => {
  it("tells what the act is and what it is linked to", () => {
    const item = record("2026/4282");
    render(<AlboPublication record={item} />);
    const page = document.body;
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      publicationTitle(item),
    );
    expect(page).toHaveTextContent(`Determina n. ${item.act!.number}`);
    expect(page).toHaveTextContent("2026/4282");
    expect(screen.getByRole("link", { name: /^Pubblicazioni del / }))
      .toHaveAttribute("href", `/albo/?giorno=${item.start}`);
    expect(screen.getByRole("link", { name: /Cerca CIG nel registro contratti/ })).toHaveAttribute(
      "href",
      `/contratti?q=${item.cig}`,
    );
    expect(page).not.toHaveTextContent(/scadenz|fino al/i);
    expect(
      document.querySelectorAll(".acts-row"),
    ).toHaveLength(relatedPublications(item).length);
  });

  it("shows each public act's actual provider, without inheriting the previous source", () => {
    const { rerender } = render(<AlboPublication record={record("2026/2840")} />);
    expect(screen.getByText("Provenienza")).toBeInTheDocument();
    expect(screen.getByText("Archivio precedente (Tinnvision)")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Leggi l’atto sul sito del Comune/ })).not.toBeInTheDocument();
    rerender(<AlboPublication record={record("2026/4320")} />);
    expect(screen.getByText("Albo comunale (JCityGov)")).toBeInTheDocument();
    expect(screen.queryByText("Archivio precedente (Tinnvision)")).not.toBeInTheDocument();
    rerender(<AlboPublication record={{ ...record("2026/4320"), source: "unknown" }} />);
    expect(screen.queryByText("Provenienza")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Leggi l’atto sul sito del Comune/ })).not.toBeInTheDocument();
    rerender(<AlboPublication record={ALBO_RECORDS.find(isPersonal)!} />);
    expect(screen.queryByText("Provenienza")).not.toBeInTheDocument();
  });

  it("links the exact PDF-reviewed act to the existing amounts sheet, never a lookalike", () => {
    const item = record("2026/4298");
    const { rerender } = render(<AlboPublication record={item} />);
    expect(screen.getByRole("link", { name: /Importi documentati/ })).toHaveAttribute(
      "href", "/atti-con-importo/#det-2183-2026",
    );
    rerender(<AlboPublication record={{ ...item, detail: 296685 }} />);
    expect(screen.queryByRole("link", { name: /Importi documentati/ })).not.toBeInTheDocument();
    rerender(<AlboPublication record={{ ...item, source: "tinnvision" }} />);
    expect(screen.queryByRole("link", { name: /Importi documentati/ })).not.toBeInTheDocument();
    rerender(<AlboPublication record={{ ...item, act: { ...item.act!, number: "2154" } }} />);
    expect(screen.queryByRole("link", { name: /Importi documentati/ })).not.toBeInTheDocument();
    rerender(<AlboPublication record={ALBO_RECORDS.find(isPersonal)!} />);
    expect(screen.queryByRole("link", { name: /Importi documentati/ })).not.toBeInTheDocument();
    rerender(<AlboPublication record={record("2026/4234")} />);
    expect(screen.getByRole("link", { name: /Lettura verificata dell’atto/ })).toHaveAttribute(
      "href", "/atti-con-importo/#dgc-320-2026",
    );
  });

  it("keeps the approved subject and the archived document", () => {
    render(<AlboPublication record={record("2026/2727")} />);
    expect(document.body).toHaveTextContent(/cartellone estivo/);
    expect(
      screen.getByRole("link", { name: "Apri il documento" }),
    ).toHaveAttribute("href", expect.stringMatching(/\.pdf$/));
  });

  it("opens the meetings called by a convocation", async () => {
    render(<AlboPublication record={record("2026/2840")} />);
    const meetings = await screen.findAllByRole("link", { name: /La seduta/ });
    expect(meetings[0]).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/convocazioni\/albo-2026-2840-/),
    );
  });

  it("never carries meeting links from the previous Albo publication", async () => {
    const { container, rerender } = render(
      <AlboPublication record={record("2026/2840")} />,
    );
    const firstMeetings = await screen.findAllByRole("link", { name: /La seduta/ });
    expect(firstMeetings).toHaveLength(2);
    for (const link of firstMeetings)
      expect(link).toHaveAttribute("href", expect.stringContaining("albo-2026-2840-"));

    // This determination is linked by topic only, not to the September meetings.
    rerender(<AlboPublication record={record("2026/4320")} />);
    expect(screen.queryAllByRole("link", { name: /La seduta/ })).toHaveLength(0);
    const graph = container.querySelector('.act-dossier script[type="application/ld+json"]');
    expect(graph).not.toBeNull();
    expect(graph?.textContent).not.toContain("/convocazioni/albo-2026-2840-");

    // On another convocation, show only its own resolved meetings.
    rerender(<AlboPublication record={record("2026/2788")} />);
    const nextMeetings = await screen.findAllByRole("link", { name: /La seduta/ });
    for (const link of nextMeetings)
      expect(link).toHaveAttribute("href", expect.stringContaining("albo-2026-2788-"));
    expect(container.querySelector('.act-dossier script[type="application/ld+json"]')?.textContent)
      .not.toContain("/convocazioni/albo-2026-2840-");
  });

  it("starts from the act and closes a title with one full stop", () => {
    const { container } = render(<AlboPublication record={record("2026/2840")} />);
    const read = screen.getByRole("link", { name: "Apri il documento" });
    const facts = container.querySelector(".acts-facts")!;
    const links = container.querySelector(".act-dossier")!;
    expect(read.compareDocumentPosition(facts) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(facts.compareDocumentPosition(links) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 }).textContent).not.toMatch(/\.$/);
  });

  it("explains why a personal item has no details", () => {
    const item = ALBO_RECORDS.find(isPersonal)!;
    render(<AlboPublication record={item} />);
    expect(document.body).toHaveTextContent(/riguardare una persona/);
    expect(document.querySelectorAll(".acts-row")).toHaveLength(0);
  });
});

describe("/albo, statistiche", () => {
  const apri = (query = "") => {
    visit(`/albo/?vista=Statistiche${query}`);
    return renderPage(Albo);
  };

  it("conta ogni atto una volta sola in ogni grafico", () => {
    const settimane = perSettimana(ALBO_RECORDS);
    expect(settimane.reduce((n, r) => n + r.atti, 0)).toBe(ALBO_RECORDS.length);
    expect(settimane.filter((r) => !r.conAttiInArchivio).every((r) => r.atti === 0)).toBe(true);
    expect(perGiornoSettimana(ALBO_RECORDS).reduce((a, b) => a + b, 0)).toBe(ALBO_RECORDS.length);
    for (const { classi, totale } of attesaPerTipo(ALBO_RECORDS))
      expect(classi.reduce((a, b) => a + b, 0)).toBe(totale);
    const { collected, last } = registerCoverage("2026");
    const blocchi = letturaRegistro("2026");
    expect(blocchi.reduce((n, b) => n + b.letti, 0)).toBe(collected);
    expect(blocchi.at(-1)!.a).toBe(last);
  });

  it("misura i giorni tra la data dell’atto e la pubblicazione", () => {
    const base = ALBO_RECORDS.find((r) => familyOf(r) === "determinazioni" && r.act)!;
    const dopo = [0, 2, 3, 5, 30].map((n) => ({
      ...base,
      start: `2026-07-${String(1 + n).padStart(2, "0")}`,
      act: { number: "1", date: "2026-07-01" },
    }));
    expect(attesaPerTipo(dopo)).toEqual([
      expect.objectContaining({ totale: 5, meta: 3, classi: [1, 2, 1, 1] }),
    ]);
    expect(attesaPerTipo(dopo.slice(1))).toEqual([]);
  });

  it("distingue le settimane senza atti osservati e porta agli atti", () => {
    apri();
    expect(document.querySelectorAll(".acts-row")).toHaveLength(0);
    const mute = screen.getAllByRole("button", { name: /assenza non verificata$/ });
    expect(mute.length).toBe(perSettimana(ALBO_RECORDS).filter((r) => !r.conAttiInArchivio).length);
    expect(mute[0]).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /^Scuola, educazione/ }));
    const params = new URLSearchParams(window.location.search);
    expect(Object.fromEntries(params)).toMatchObject({ tema: "scuola_educazione" });
    expect(params.get("vista")).toBeNull();
  });

  it("segue i filtri attivi", () => {
    apri("&tipo=ordinanze");
    const ordinanze = ALBO_RECORDS.filter((r) => familyOf(r) === "ordinanze");
    expect(screen.getByRole("status")).toHaveTextContent(`${ordinanze.length} atti`);
    expect(screen.queryByText("Delibere", { selector: "h3" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^il giorno più pieno/ }));
    const giorno = new URLSearchParams(window.location.search).get("giorno");
    expect(document.querySelectorAll(".acts-row")).toHaveLength(
      ordinanze.filter((r) => r.start === giorno).length,
    );
  });
});
