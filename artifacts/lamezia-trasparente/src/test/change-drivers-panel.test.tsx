import { onlineManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChangeDriversPanel } from "@/components/demographics/ChangeDriversPanel";
import { monthlyD7bSnapshot } from "@/data/monthlyD7bSnapshot";

afterEach(() => {
  cleanup();
  onlineManager.setOnline(true);
  vi.unstubAllGlobals();
});

describe("ChangeDriversPanel", () => {
  it.each([30, 8])("reports the plotted date range for %i live observations", async (length) => {
    const current = Array.from({ length }, (_, i) => ({
      ...monthlyD7bSnapshot.current[0],
      period: `${2023 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`,
    }));
    const first = current[0].period;
    const last = current[length - 1].period;
    const firstVisible = current[Math.max(0, length - 24)].period;
    const payload = {
      ...monthlyD7bSnapshot,
      current,
      summaries: {
        ...monthlyD7bSnapshot.summaries,
        full: { ...monthlyD7bSnapshot.summaries.full, from: first, to: last, periods: length },
      },
    };
    vi.stubGlobal("fetch", vi.fn(async (url: string) =>
      url.includes("granularity=monthly")
        ? Response.json(payload)
        : new Response(null, { status: 503 }),
    ));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><ChangeDriversPanel /></QueryClientProvider>);

    fireEvent.click(screen.getByRole("button", { name: "Mensile" }));

    expect(await screen.findByText(`${firstVisible}–${last} · persone`)).toBeInTheDocument();
    if (length > 24) expect(screen.queryByText(`${first}–${last} · persone`)).not.toBeInTheDocument();
    expect(screen.queryByText(/Ultima edizione ISTAT disponibile/i)).not.toBeInTheDocument();
  });

  it.each([200, 403])("uses the snapshot before an offline fetch and respects the resumed HTTP %i", async (status) => {
    onlineManager.setOnline(false);
    const current = [{ ...monthlyD7bSnapshot.current[0], period: "2025-11" }];
    const payload = { ...monthlyD7bSnapshot, current };
    const fetch = vi.fn(async (url: string) =>
      url.includes("granularity=monthly") && status === 200
        ? Response.json(payload)
        : new Response(null, { status: 403 }),
    );
    vi.stubGlobal("fetch", fetch);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><ChangeDriversPanel /></QueryClientProvider>);

    expect(screen.queryByText(/Ultima edizione ISTAT disponibile/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mensile" }));
    expect(await screen.findByText(/Ultima edizione ISTAT disponibile/i)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();

    act(() => onlineManager.setOnline(true));
    if (status === 200) {
      expect(await screen.findByText("2025-11–2025-11 · persone")).toBeInTheDocument();
    } else {
      expect(await screen.findByText("Il bilancio mensile non è disponibile al momento.")).toBeInTheDocument();
    }
    expect(screen.queryByText(/Ultima edizione ISTAT disponibile/i)).not.toBeInTheDocument();
  });

  it.each(["network", "body", "forbidden", "malformed", "invalid-json"] as const)(
    "handles an offline pause after a %s failure without confusing it with authorization",
    async (failure) => {
      const current = [{ ...monthlyD7bSnapshot.current[0], period: "2025-11" }];
      let calls = 0;
      vi.stubGlobal("fetch", vi.fn(async (url: string) => {
        if (url.includes("granularity=annual")) return new Response(null, { status: 503 });
        if (++calls > 1) return Response.json({ ...monthlyD7bSnapshot, current });
        onlineManager.setOnline(false);
        if (failure === "network") throw new TypeError("Failed to fetch");
        if (failure === "body") {
          return new Response(new ReadableStream({
            start(controller) { controller.error(new TypeError("Connection lost during body")); },
          }), { status: 200 });
        }
        if (failure === "forbidden") return new Response(null, { status: 403 });
        if (failure === "invalid-json") return new Response("{", { status: 200 });
        return Response.json({ unexpected: true });
      }));
      const client = new QueryClient({
        defaultOptions: { queries: { retry: 1, retryDelay: 0 } },
      });
      render(<QueryClientProvider client={client}><ChangeDriversPanel /></QueryClientProvider>);

      fireEvent.click(screen.getByRole("button", { name: "Mensile" }));
      await waitFor(() => {
        const state = client.getQueryState(["demographics", "change-drivers", "monthly"]);
        expect(state?.fetchStatus).toBe("paused");
        expect(state?.fetchFailureCount).toBe(1);
      });
      if (failure === "network" || failure === "body") {
        expect(screen.getByText(/Ultima edizione ISTAT disponibile/i)).toBeInTheDocument();
      } else {
        expect(screen.queryByText(/Ultima edizione ISTAT disponibile/i)).not.toBeInTheDocument();
      }

      act(() => onlineManager.setOnline(true));
      expect(await screen.findByText("2025-11–2025-11 · persone")).toBeInTheDocument();
      expect(screen.queryByText(/Ultima edizione ISTAT disponibile/i)).not.toBeInTheDocument();
    },
  );
});

describe("Copia annuale ISTAT P02", () => {
  it("espone solo le sette annualità definitive se il servizio risponde 503", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 503 })));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><ChangeDriversPanel /></QueryClientProvider>);
    expect(await screen.findByText(/Copia ISTAT verificata il 29 dicembre 2026/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Fino a 10 anni" }));
    expect(await screen.findByText("2019–2025 · 7 annualità")).toBeInTheDocument();
    expect(screen.queryByText(/Ultima edizione ISTAT disponibile/i)).not.toBeInTheDocument();
  });

  it.each([401, 403])("non maschera HTTP %i con la copia annuale", async (status) => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status })));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><ChangeDriversPanel /></QueryClientProvider>);
    expect(await screen.findByText("Il bilancio annuale non è disponibile al momento.")).toBeInTheDocument();
    expect(screen.queryByText(/Copia ISTAT verificata/i)).not.toBeInTheDocument();
  });

  it("non maschera una risposta invalida con la copia annuale", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ unexpected: true })));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><ChangeDriversPanel /></QueryClientProvider>);
    expect(await screen.findByText("Il bilancio annuale non è disponibile al momento.")).toBeInTheDocument();
    expect(screen.queryByText(/Copia ISTAT verificata/i)).not.toBeInTheDocument();
  });
});

describe("Restyle quiet: conserva i dati effettivamente consultabili", () => {
  it("espone le copie annuale e mensile verificate anche nel layout quiet", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 503 })));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><ChangeDriversPanel quiet /></QueryClientProvider>);
    expect(await screen.findByText(/Copia ISTAT verificata il 29 dicembre 2026/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mensile" }));
    expect(await screen.findByText(/Ultima edizione ISTAT disponibile/i)).toBeInTheDocument();
  });
  it("nasconde la sezione quiet se il servizio nega l’accesso", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 403 })));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { container } = render(<QueryClientProvider client={client}><ChangeDriversPanel quiet /></QueryClientProvider>);
    await waitFor(() => expect(client.getQueryState(["demographics", "change-drivers", "annual"])?.status).toBe("error"));
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText(/Copia ISTAT verificata/i)).not.toBeInTheDocument();
  });
  it("lascia visibile la risposta annuale valida nel layout quiet", async () => {
    const {annualP02Snapshot} = await import("@/data/annualP02Snapshot");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(annualP02Snapshot)));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><ChangeDriversPanel quiet /></QueryClientProvider>);
    expect(await screen.findByRole("heading", { name: "Perché cambia Lamezia" })).toBeInTheDocument();
    expect(screen.queryByText(/Copia ISTAT verificata/i)).not.toBeInTheDocument();
  });
});

it("quiet non perde la copia mensile esistente dopo aver aperto il bilancio annuale live", async () => {
  const {annualP02Snapshot} = await import("@/data/annualP02Snapshot");
  vi.stubGlobal("fetch", vi.fn(async (url: string) => url.includes("granularity=annual")
    ? Response.json(annualP02Snapshot) : new Response(null, {status: 503})));
  const client = new QueryClient({defaultOptions:{queries:{retry:false}}});
  render(<QueryClientProvider client={client}><ChangeDriversPanel quiet /></QueryClientProvider>);
  await screen.findByRole("heading",{name:"Perché cambia Lamezia"});
  fireEvent.click(screen.getByRole("button",{name:"Mensile"}));
  expect(await screen.findByText(/Ultima edizione ISTAT disponibile/i)).toBeInTheDocument();
});


it("pubblica la copia mensile di settembre, con la nuova base definitiva P02 e date distinte", async () => {
  const { annualP02Snapshot } = await import("@/data/annualP02Snapshot");
  expect(monthlyD7bSnapshot.current[0]?.populationStart).toBe(annualP02Snapshot.current.at(-1)?.populationEnd);
  expect(monthlyD7bSnapshot.current[0]?.populationStart).toBe(67020);
  expect(monthlyD7bSnapshot.current.at(-1)?.populationEnd).toBe(67085);
  vi.stubGlobal("fetch", vi.fn(async () => new Response(null, {status: 503})));
  const client = new QueryClient({defaultOptions:{queries:{retry:false}}});
  render(<QueryClientProvider client={client}><ChangeDriversPanel /></QueryClientProvider>);
  fireEvent.click(await screen.findByRole("button", {name:"Mensile"}));
  const label = await screen.findByText(/Ultima edizione ISTAT disponibile sul portale:/i);
  expect(label).toHaveTextContent(/gennaio–settembre 2026.*provvisoria.*17 dicembre 2026.*Copia, non servizio corrente/);
  expect(label.textContent!.trim().split(/\s+/).length).toBeLessThanOrEqual(20);
  const disclosure = screen.getByText("Fonti e metodo", {exact:true});
  expect(disclosure.closest("details")).not.toHaveAttribute("open");
  fireEvent.click(disclosure);
  expect(disclosure.closest("details")).toHaveAttribute("open");
  expect(disclosure.closest("details")).toHaveTextContent(/Copia verificata il 1 gennaio 2027.*popolazione iniziale di gennaio è definitiva.*mesi successivi sono provvisori/);
  expect(screen.getByText("2026-01–2026-09 · persone")).toBeInTheDocument();
  expect(screen.getByText("2026-09 · provvisorio")).toBeInTheDocument();
  expect(screen.getByRole("link",{name:"Diffusione ISTAT"})).toHaveAttribute("href","https://www.istat.it/sistema-informativo-6/bilancio-demografico-mensile-settembre-2026/");
});
