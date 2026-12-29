import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import axe from "axe-core";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { recordingLength, sessionRecordings, youtubeId } from "@/data/sessionRecordings";
import { SessionReplay } from "./SessionReplay";

const october = "albo-2026-3221-consiglio-comunale-2026-10-09";

describe("Che cosa si è detto", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, headers: new Headers() }));
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it("elenca solo video già revisionati, con la durata scritta nella nota", () => {
    for (const r of sessionRecordings) {
      const record = councilSessionV0ReviewedRecords.find((s) => s.id === r.session)!;
      const media = record.contextResearch.media.find((m) => m.url === r.url)!;
      expect(media.publisher, r.url).toBe(r.publisher);
      expect(["full_recording", "live_stream"]).toContain(media.mediaType);
      expect(media.availability).not.toBe("unavailable");
      const [y, m, d] = r.day.split("-").map(Number);
      const month = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("it-IT", { month: "long", timeZone: "UTC" });
      expect(media.title.toLowerCase()).toContain(`${d} ${month}`);
      if (r.seconds && !r.about) {
        const h = Math.floor(r.seconds / 3600);
        const rest = [Math.floor(r.seconds / 60) % 60, r.seconds % 60].map((n) => String(n).padStart(2, "0"));
        expect(media.relevanceNote).toContain([h, ...rest].join(":"));
      }
    }
    const days = sessionRecordings.map((r) => r.day);
    expect(days).toEqual([...days].sort().reverse());
    expect(recordingLength(sessionRecordings[0])).toBe("6 ore e 30 minuti circa");
  });

  it("apre il giorno scelto e carica YouTube solo dopo il clic", () => {
    window.history.replaceState(null, "", "/convocazioni/x?video=38oLusBfODw#rivedi");
    const { container } = render(<SessionReplay session={october} />);
    expect(screen.getByRole("button", { name: "12 ottobre" })).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector("iframe")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Guarda la registrazione/ }));
    expect(container.querySelector("iframe")!.src).toContain("youtube-nocookie.com/embed/38oLusBfODw");
    expect(screen.getByRole("link", { name: /Apri su YouTube/ })).toHaveAttribute(
      "href", "https://www.youtube.com/watch?v=38oLusBfODw&t=0s",
    );
    fireEvent.click(screen.getByRole("button", { name: "9 ottobre" }));
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("legge il testo incollato, trova una parola e porta il video a quel minuto", async () => {
    const { container } = render(<SessionReplay session={october} />);
    // Una sola richiesta, allo stesso sito, per sapere se c’è un testo approvato.
    expect(vi.mocked(fetch).mock.calls.map(([url]) => url)).toEqual(["/api/archivio-sedute"]);
    fireEvent.click(screen.getByRole("button", { name: /Leggi le parole/ }));
    await screen.findByText(/non pubblica ancora il testo/);
    const box = screen.getByLabelText("Trascrizione copiata");
    fireEvent.change(box, { target: { value: "senza minuti" } });
    fireEvent.click(screen.getByRole("button", { name: "Leggi il testo" }));
    await screen.findByRole("alert");
    fireEvent.change(box, { target: { value: "0:00\nparole di prova\n20:05\nsi parla di viabilità" } });
    fireEvent.click(screen.getByRole("button", { name: "Leggi il testo" }));
    fireEvent.change(await screen.findByRole("searchbox"), { target: { value: "VIABILITA" } });
    expect(screen.getByText("Un passaggio")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /00:20:05/ }));
    await waitFor(() => expect(document.activeElement?.tagName).toBe("ARTICLE"));
    const passage = document.activeElement as HTMLElement;
    expect(passage.querySelector("mark")!.textContent).toBe("viabilità");
    expect((await axe.run(container, { rules: { "color-contrast": { enabled: false } } })).violations.map((v) => v.id)).toEqual([]);
    fireEvent.click(within(passage).getByRole("button", { name: /ascolta da qui/ }));
    expect(container.querySelector("iframe")!.src).toContain("36nih-4G2GA?autoplay=1&start=1205");
    expect(localStorage.length + sessionStorage.length).toBe(0);
  });

  it("mette nella scheda il testo approvato, senza altri clic, e porta il video al minuto", async () => {
    const session = "albo-2026-297027-consiglio-comunale-2026-12-28";
    const passage = (id: string, start: number, text: string) => ({
      id: id.repeat(32), session, organ: "council", date: "2026-12-28", kind: "speech",
      origin: "technical", source: "SYN/TEST", topic: "Tema sintetico", person: "Persona sintetica",
      context: "Contesto sintetico", text, page: null, start, end: start + 5, related: [],
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({
        "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex",
      }),
      json: async () => ({
        version: 1,
        expires: new Date(Date.now() + 120000).toISOString(),
        items: [passage("b", 95, "Seconda frase sintetica sulla viabilità"), passage("a", 0, "Prima frase sintetica")],
      }),
    }));
    const { container } = render(<SessionReplay session={session} />);
    await screen.findByText("Prima frase sintetica");
    expect(screen.queryByRole("button", { name: /Leggi le parole/ })).toBeNull();
    const list = container.querySelector(".session-text ol")!;
    expect(Array.from(list.querySelectorAll("div > p"), (p) => p.textContent)).toEqual([
      "Prima frase sintetica", "Seconda frase sintetica sulla viabilità",
    ]);
    fireEvent.change(screen.getByRole("searchbox", { name: "Cerca nel testo della seduta" }), { target: { value: "VIABILITA" } });
    expect(screen.getByRole("status")).toHaveTextContent("1 passaggio");
    expect(list.querySelector("mark")!.textContent).toBe("viabilità");
    expect(container.querySelector("iframe")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ascolta da 00:01:35" }));
    expect(container.querySelector("iframe")!.src).toContain("R51NsBJswlo?autoplay=1&start=95");
  });

  it("non compare senza una registrazione", () => {
    const { container } = render(<SessionReplay session="albo-senza-video" />);
    expect(container.innerHTML).toBe("");
    expect(youtubeId("https://www.youtube.com/watch?v=abcdefghijk&x=1")).toBeNull();
  });
});
