import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readEdition, type ArchiveItem } from "@/lib/sessionArchive";
import { ArchivioSedute } from "./ArchivioSedute";
import { SedutaDetail } from "./SedutaDetail";

vi.mock("@workspace/api-client-react", () => ({
  useGetSeduta: () => ({
    data: {
      oggetto: "Convocazione sintetica",
      summary: "SYN-RESTRICTED-1",
      interventions: [
        { id: 1, speakerName: "SYN-RESTRICTED-2", content: "SYN-RESTRICTED-3" },
      ],
      votes: [
        { officialId: 1, name: "SYN-RESTRICTED-4", vote: "SYN-RESTRICTED-5" },
      ],
    },
  }),
  useGetPublicationStoria: () => ({}),
  getGetPublicationStoriaQueryKey: () => [],
  getGetSedutaQueryKey: () => [],
}));
vi.mock("@/components/ProposalSessionLinks", () => ({
  SessionProposalLinks: () => null,
}));

// Synthetic calendar and synthetic publication, never associated with a real sitting.
vi.mock("@/data/councilSessionV0Reviewed", () => ({
  findCouncilSessionV0ReviewedRecord: () => undefined,
  councilSessionV0ReviewedRecords: ["council", "commission"].map(
    (kind, index) => ({
      id: "albo-synthetic-" + kind,
      kind,
      isDemoFixture: false,
      provenance: {
        sourceReviewStatus: "reviewed_against_official_attachment",
        publicationNumber: "SYN/0" + index,
      },
      title: { value: "Avviso sintetico " + index },
      scheduledAt: {
        value: index ? "2023-04-04" : "2023-03-03",
        sourceStatus: "verificato",
      },
      sessionStatus: { value: "non_verificata" },
      agenda: { value: ["Argomento sintetico"] },
    }),
  ),
}));

const item: ArchiveItem = {
  id: "a".repeat(32),
  session: "albo-synthetic-council",
  date: "2023-03-03",
  organ: "council",
  kind: "speech",
  origin: "technical",
  source: "SYN/TEST",
  topic: "Tema sintetico",
  person: "Amministratore sintetico",
  context: "Contesto sintetico",
  text: "Città sintetica [omissis]",
  page: 2,
  start: 0,
  end: 5,
  related: [],
};
const decision: ArchiveItem = {
  ...item,
  id: "b".repeat(32),
  session: "albo-synthetic-commission",
  organ: "commission",
  date: "2023-04-04",
  person: null,
  kind: "resolution",
  origin: "official",
  text: "Atto sintetico",
  related: [item.id],
};
const presence: ArchiveItem = {
  ...item,
  id: "c".repeat(32),
  kind: "present",
  page: 3,
  origin: "official",
  text: "Presenza sintetica",
};
function edition(items: ArchiveItem[], delta = 120000) {
  return {
    version: 1,
    items,
    expires: new Date(Date.now() + delta).toISOString(),
  };
}
function respond(items: ArchiveItem[], delta?: number) {
  return {
    ok: true,
    headers: new Headers({
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    }),
    json: async () => edition(items, delta),
  };
}
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/archivio-sedute");
});

describe("Archivio consiliare · solo dati sintetici", () => {
  it("never renders legacy report fields even if an old client cache returns them", () => {
    const previous = window.location.href;
    try {
      window.history.replaceState(null, "", "/convocazioni/999");
      render(<SedutaDetail />);
      expect(screen.getByText("Convocazione sintetica")).toBeVisible();
      expect(document.body).not.toHaveTextContent("SYN-RESTRICTED");
    } finally {
      window.history.replaceState(null, "", previous);
    }
  });
  it("fails closed on unknown fields, wrong provenance, references, vote attribution or expiry", () => {
    expect(readEdition(edition([item, decision]))).toBeTruthy();
    for (const invalid of [
      { original: "canary" },
      { id: "unknown" },
      { organ: "commission" },
      { date: "2024-02-01" },
      { source: " " },
      { text: "https://example.invalid/synthetic" },
      { context: "<div>text</div>" },
      { kind: "vote", origin: "official" },
      { kind: "present", person: null, origin: "official" },
      { kind: "minutes", person: null },
      { kind: "video", person: null, start: null, end: null },
      { origin: "raw" },
      { session: "missing" },
      { start: null },
      { end: 0 },
      { related: [item.id] },
      { related: ["missing"] },
    ])
      expect(
        readEdition(edition([{ ...item, ...invalid } as ArchiveItem])),
      ).toBeNull();
    expect(readEdition(edition([item, item]))).toBeNull();
    expect(readEdition(edition([item], -1))).toBeNull();
    expect(readEdition(edition([item], 90000000))).toBeNull();
  });
  it("sends to the single list of sessions while no text is published", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    render(<ArchivioSedute />);
    await waitFor(() => expect(window.location.pathname).toBe("/convocazioni"));
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(screen.queryByText("Presenze")).not.toBeInTheDocument();
  });
  it("offers privacy requests and no indexation next to the texts", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respond([item])));
    render(<ArchivioSedute />);
    await screen.findByText(item.text);
    expect(
      screen.getByRole("link", { name: "Privacy e richieste di rettifica" }),
    ).toHaveAttribute("href", "/contatti#privacy-archivio");
    expect(document.querySelector("meta[name=robots]")).toHaveAttribute(
      "content",
      expect.stringContaining("noindex"),
    );
    fireEvent.change(screen.getByLabelText("Periodo"), {
      target: { value: "2023-03" },
    });
    expect(screen.getByRole("status")).toHaveTextContent("1 scheda");
    fireEvent.change(screen.getByLabelText("Organo"), {
      target: { value: "commission" },
    });
    expect(screen.getByText(/Nessun risultato/)).toBeVisible();
  });
  it("does not display an otherwise valid edition served without privacy headers", async () => {
    const reply = respond([item]);
    reply.headers.delete("cache-control");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply));
    render(<ArchivioSedute />);
    await waitFor(() => expect(window.location.pathname).toBe("/convocazioni"));
    expect(document.body).not.toHaveTextContent(item.text);
  });
  it("keeps the query local and links only explicit evidence across filtered sessions", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue(respond([item, decision, presence]));
    vi.stubGlobal("fetch", fetch);
    render(<ArchivioSedute />);
    await screen.findByText("Atto sintetico");
    const location = window.location.href;
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "citta" },
    });
    expect(screen.getByText(item.text)).toBeVisible();
    expect(screen.getByText(/pagina 2 · da 0 a 5 secondi/)).toBeVisible();
    expect(window.location.href).toBe(location);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      "/api/archivio-sedute",
      expect.objectContaining({
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: /scheda attività/ }));
    const activity = screen.getByRole("region", {
      name: "Attività documentata",
    });
    expect(within(activity).getByRole("heading")).toHaveTextContent(
      item.person!,
    );
    expect(within(activity).getAllByText("1")).toHaveLength(2);
    expect(within(activity).queryByText("Votazioni")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Avanti" }));
    expect(screen.getByText("Presenza sintetica")).toBeVisible();
    expect(screen.queryByText("Iter documentato")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Indietro" }));
    fireEvent.click(screen.getByRole("button", { name: /Deliberazione/ }));
    expect(screen.getByText("Atto sintetico")).toBeVisible();
  });
  it("removes text and named filters on withdrawal and ignores late replies", async () => {
    let finish!: (value: unknown) => void;
    const pending = new Promise((resolve) => {
      finish = resolve;
    });
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(respond([item]))
      .mockReturnValueOnce(pending)
      .mockResolvedValue(respond([]));
    vi.stubGlobal("fetch", fetch);
    render(<ArchivioSedute />);
    await screen.findByText(item.text);
    fireEvent(window, new Event("focus"));
    fireEvent(window, new Event("focus"));
    await screen.findByText(/Nessun testo validato/);
    await act(async () => finish(respond([item])));
    expect(document.body).not.toHaveTextContent(item.text);
    expect(document.body).not.toHaveTextContent(item.person!);
    expect(screen.queryByLabelText("Amministratore")).not.toBeInTheDocument();
  });
  it("expires in an already open tab without waiting for a refresh", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respond([item], 1000)));
    await act(async () => {
      render(<ArchivioSedute />);
    });
    expect(screen.getByText(item.text)).toBeVisible();
    act(() => vi.advanceTimersByTime(1001));
    expect(screen.queryByText(item.text)).not.toBeInTheDocument();
  });
});
