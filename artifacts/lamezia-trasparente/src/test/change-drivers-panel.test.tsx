import { onlineManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChangeDriversPanel } from "@/components/demographics/ChangeDriversPanel";
import { monthlyD7bSnapshot, d7bSnapshotPeriod } from "@/data/monthlyD7bSnapshot";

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
    const fallback = await screen.findByText(/Ultima edizione ISTAT disponibile/i);
    expect(fallback).toHaveTextContent(d7bSnapshotPeriod);
    expect(fallback).toHaveTextContent(/popolazione iniziale di gennaio è definitiva/i);
    const points = monthlyD7bSnapshot.current.slice(-24);
    expect(screen.getByText(`${points[0].period}–${points.at(-1)!.period} · persone`)).toBeInTheDocument();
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
