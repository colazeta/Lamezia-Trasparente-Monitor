import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import axe from "axe-core";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { recordingLength, sessionRecordings, youtubeId } from "@/data/sessionRecordings";
import { readSessionText } from "@/lib/sessionText";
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

  it("non chiede nulla a chi legge: senza testo pubblicato resta solo il video", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ status: 503 }));
    const { container } = render(<SessionReplay session={october} />);
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    expect(container.querySelector("textarea, input")).toBeNull();
    expect(container.querySelector(".replay-words")).toBeNull();
    expect(container.textContent).not.toMatch(/incolla|file|sottotitoli/i);
    expect(screen.getByRole("button", { name: /Guarda la registrazione/ })).toBeTruthy();
  });

  /** L’indirizzo di chi prepara il testo. Nessuna pagina lo collega. */
  const prepare = () => window.history.replaceState(null, "", "/convocazioni/x?anteprima");

  it("legge il testo incollato, trova una parola e porta il video a quel minuto", async () => {
    prepare();
    const { container } = render(<SessionReplay session={october} />);
    const box = await screen.findByLabelText("Trascrizione copiata");
    // Una sola richiesta, allo stesso sito, per sapere se c’è un testo approvato.
    expect(vi.mocked(fetch).mock.calls.map(([url]) => url)).toEqual(["/api/archivio-sedute/" + october]);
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

  const turn = (ms: number, text: string | null, who: string | null = null, read = false) => ({
    ms, who, by: who && (read ? "rilettura" : "presidenza"), text, read,
  });
  const document_ = (session: string, day: string, chapters: unknown[], video: string | null = null) => ({
    format: "lt-seduta-1", session, maker: "Programma di prova", updated: "2026-12-29",
    until: "2031-12-29T00:00:00+00:00", people: [["annita-vitale", "Annita Vitale"]],
    days: [{ day, video, chapters }],
  });
  const answer = (body: unknown) =>
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ status: 200, json: async () => body }));

  it("segue il video in entrambe le direzioni e lascia vuoti gli intervalli senza parole", async () => {
    answer(document_(october, "2026-10-09", [
      { key: "1", title: "Inizio", act: null, turns: [turn(0, "Prova iniziale"), turn(3000, null)] },
      { key: "2", title: "Seguito", act: null, turns: [turn(5000, "Prova successiva")] },
    ], "36nih-4G2GA"));
    const { container } = render(<SessionReplay session={october} />);
    await screen.findByText("Prova iniziale");
    fireEvent.click(screen.getByRole("button", { name: /Guarda la registrazione/ }));
    const frame = container.querySelector("iframe")!;
    expect(frame.src).toContain("enablejsapi=1");
    const host = "https://www.youtube-nocookie.com";
    const update = (currentTime: number, origin = host, source = frame.contentWindow) =>
      fireEvent(window, new MessageEvent("message", {
        source, origin, data: JSON.stringify({ event: "infoDelivery", info: { currentTime } }),
      }));
    const active = () => container.querySelector('[aria-current="time"]');
    update(6, "https://example.org");
    update(6, host, null);
    expect(active()).toHaveTextContent("Prova iniziale");
    update(6);
    expect(active()).toHaveTextContent("Prova successiva");
    update(3);
    expect(active()).toBeNull();
    update(1);
    expect(active()).toHaveTextContent("Prova iniziale");
    const post = vi.spyOn(frame.contentWindow!, "postMessage");
    fireEvent.click(screen.getByRole("button", { name: /Ascolta il passaggio 1 del punto 1/ }));
    expect(post).toHaveBeenCalledWith(expect.stringContaining('"seekTo"'), host);
    expect(container.querySelector("iframe")).toBe(frame);
    fireEvent.click(screen.getByRole("button", { name: "12 ottobre" }));
    expect(active()).toBeNull();
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("rispetta le lacune di un file locale e rifiuta il video sbagliato", async () => {
    prepare();
    const { container } = render(<SessionReplay session={october} />);
    await screen.findByLabelText("Trascrizione copiata");
    const open = (video: string) => {
      const file = {
        video, version: "lt-reading-1", type: "lt:InstitutionalSession", date: "2026-10-09",
        mode: "editorial", publish: false, authority: "079160", organ: "CC", inputHash: "0".repeat(64),
        gaps: [[2000, 9000]], chapters: [{ key: "2", title: "Tema", type: null, decision: null,
          blocks: [{ ms: 1000, label: "", evidence: "", text: "Testo di prova" }] }],
      };
      fireEvent.change(screen.getByLabelText("Trascrizione copiata"), { target: { value: JSON.stringify(file) } });
      fireEvent.click(screen.getByRole("button", { name: "Leggi il testo" }));
    };
    open("38oLusBfODw");
    await screen.findByRole("alert");
    open("36nih-4G2GA");
    fireEvent.click(await screen.findByRole("button", { name: /ascolta da qui/ }));
    expect(container.querySelector('article[aria-current="time"]')).toBeTruthy();
    fireEvent(window, new MessageEvent("message", {
      source: container.querySelector("iframe")!.contentWindow, origin: "https://www.youtube-nocookie.com",
      data: JSON.stringify({ event: "infoDelivery", info: { currentTime: 2 } }),
    }));
    expect(container.querySelector('[aria-current="time"]')).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("mette nella scheda il testo pubblicato: punti, voci, ascolto e correzioni", async () => {
    const session = "albo-2026-297027-consiglio-comunale-2026-12-28";
    answer(document_(session, "2026-12-28", [
      { key: "apertura", title: "Apertura dei lavori", act: null, turns: [turn(0, "Prima frase sintetica", "presidenza"), turn(20000, null)] },
      { key: "3", title: "Tema sintetico", act: null, turns: [
        turn(95000, "Seconda frase sintetica sulla viabilità", "annita-vitale"),
        turn(99000, "Terza frase sintetica", "annita-vitale", true),
        turn(120000, "Quarta frase sintetica"),
      ] },
    ], "R51NsBJswlo"));
    const { container } = render(<SessionReplay session={session} />);
    await screen.findByText("Prima frase sintetica");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("Passaggi riletti: 1 su 5");
    expect(screen.getByText("Passaggio in attesa di rilettura.")).toBeTruthy();
    expect(screen.queryByText("Terza frase sintetica")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /3 Tema sintetico/ }));
    // Due passaggi di fila della stessa persona: il nome una volta sola.
    expect(screen.getAllByRole("link", { name: "Annita Vitale" }).map((a) => a.getAttribute("href"))).toEqual([
      "/amministratori/annita-vitale",
    ]);
    expect(screen.getByRole("heading", { name: "Voce da riconoscere" })).toBeTruthy();
    const fix = decodeURIComponent(
      screen.getByRole("link", { name: "Correggi il passaggio al minuto 00:01:35" }).getAttribute("href")!,
    );
    expect(fix).toContain("mailto:colazeta.research@gmail.com?subject=");
    expect(fix).toContain("«Seconda frase sintetica sulla viabilità»");
    expect((await axe.run(container, { rules: { "color-contrast": { enabled: false } } })).violations.map((v) => v.id)).toEqual([]);

    fireEvent.change(screen.getByRole("searchbox", { name: "Cerca nel testo della seduta" }), { target: { value: "VIABILITA" } });
    expect(screen.getByRole("status")).toHaveTextContent("1 passaggio");
    expect(container.querySelector("mark")!.textContent).toBe("viabilità");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "" } });
    fireEvent.change(screen.getByRole("combobox", { name: "Chi parla" }), { target: { value: "annita-vitale" } });
    expect(screen.getByRole("status")).toHaveTextContent("2 passaggi");
    expect(container.querySelector("iframe")).toBeNull();
    expect(container.querySelector(".session-points")!.textContent).not.toMatch(/\d{2}:\d{2}/);
    fireEvent.click(screen.getByRole("button", { name: "Ascolta il passaggio 1 del punto 3" }));
    expect(container.querySelector("iframe")!.src).toContain("R51NsBJswlo?autoplay=1&start=95");
    expect(localStorage.length + sessionStorage.length).toBe(0);
  });

  it("mette accanto al punto il voto scritto nella delibera", async () => {
    const session = "albo-2026-2491-consiglio-comunale-2026-07-21";
    answer(document_(session, "2026-07-21", [
      { key: "4", title: "Regolamento sintetico", act: 62, turns: [turn(0, "Frase sintetica")] },
    ]));
    render(<SessionReplay session={session} />);
    await screen.findByText("Frase sintetica");
    expect(screen.getByRole("button", { name: /Approvata · 19:21/ })).toHaveTextContent("14 favorevoli");
    expect(screen.getByRole("button", { name: /Emendamento · 19:09/ })).toBeTruthy();
  });

  it("rifiuta un testo di un’altra seduta, scaduto o con una voce fuori elenco", async () => {
    const session = "albo-2026-297027-consiglio-comunale-2026-12-28";
    const good = document_(session, "2026-12-28", [{ key: "1", title: "Tema", act: null, turns: [turn(0, "Frase", "annita-vitale")] }]);
    expect(readSessionText(good, session)).not.toBeNull();
    for (const bad of [
      { ...good, session: "albo-2026-1" },
      { ...good, until: "2020-01-01T00:00:00+00:00" },
      { ...good, people: [] },
      { ...good, waiting: [] },
    ])
      expect(readSessionText(bad, session)).toBeNull();
    answer({ ...good, people: [] });
    render(<SessionReplay session={session} />);
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("Frase")).toBeNull();
  });

  it("mostra in anteprima il testo preparato, senza inviarlo", async () => {
    prepare();
    render(<SessionReplay session={october} />);
    await screen.findByLabelText("Trascrizione copiata");
    const ready = document_(october, "2026-10-09", [{ key: "1", title: "Tema", act: null, turns: [turn(0, "Frase in anteprima")] }]);
    fireEvent.change(screen.getByLabelText("Trascrizione copiata"), { target: { value: JSON.stringify(ready) } });
    fireEvent.click(screen.getByRole("button", { name: "Leggi il testo" }));
    expect(await screen.findByText("Frase in anteprima")).toBeTruthy();
    expect(screen.getByText(/Non è pubblicata/)).toBeTruthy();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("non compare senza una registrazione", () => {
    const { container } = render(<SessionReplay session="albo-senza-video" />);
    expect(container.innerHTML).toBe("");
    expect(youtubeId("https://www.youtube.com/watch?v=abcdefghijk&x=1")).toBeNull();
  });
});
