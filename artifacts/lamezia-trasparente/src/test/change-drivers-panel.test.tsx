import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChangeDriversPanel } from "@/components/demographics/ChangeDriversPanel";
import { monthlyD7bSnapshot } from "@/data/monthlyD7bSnapshot";

afterEach(() => {
  cleanup();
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
});
