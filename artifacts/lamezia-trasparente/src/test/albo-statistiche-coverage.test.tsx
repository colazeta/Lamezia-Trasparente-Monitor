import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AlboStatistiche } from "@/pages/AlboStatistiche";
import { ALBO_RECORDS, registerCoverage } from "@/lib/alboRegister";
import { perSettimana } from "@/lib/alboStatistiche";

describe("Copertura osservata dell'Albo", () => {
  it("non trasforma settimane senza righe in pubblicazioni mancanti accertate", () => {
    render(<AlboStatistiche records={ALBO_RECORDS} anno="2026" vai={vi.fn()} />);
    const unknown = screen.getAllByRole("button", { name: /assenza non verificata$/ });
    expect(unknown.length).toBeGreaterThan(0);
    expect(unknown.every((button) => button.hasAttribute("disabled"))).toBe(true);
    expect(screen.getByText(/Settimane senza atti nell’archivio: non sappiamo se il Comune ne ha pubblicati/)).toBeInTheDocument();
    expect(screen.queryByText(/gli atti c’erano/)).toBeNull();
    expect(perSettimana(ALBO_RECORDS).reduce((n, r) => n + r.atti, 0)).toBe(ALBO_RECORDS.length);
  });
  it("separa uno zero del filtro da una settimana senza righe in archivio", () => {
    const unAtto = [ALBO_RECORDS[0]];
    const righe = perSettimana(unAtto);
    expect(righe.some((r) => r.conAttiInArchivio && r.atti === 0)).toBe(true);
    expect(righe.some((r) => !r.conAttiInArchivio && r.atti === 0)).toBe(true);
    render(<AlboStatistiche records={unAtto} anno="2026" vai={vi.fn()} />);
    const zero = screen.getAllByRole("button", { name: /: 0 atti$/ });
    expect(zero.length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: /assenza non verificata$/ }).length).toBeGreaterThan(0);
  });
  it("distingue i giorni osservati e la presenza di CIG da una stipula", () => {
    const vai = vi.fn();
    render(<AlboStatistiche records={ALBO_RECORDS} anno="2026" vai={vai} />);
    expect(screen.getByText("per giorno con atti, in media")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "con CIG riportato" }));
    expect(vai).toHaveBeenLastCalledWith({ cig: "1", vista: "" });
    expect(screen.queryByText("legati a un contratto")).toBeNull();
  });
  it("qualifica la quota dei numeri osservati e non inventa un denominatore", () => {
    const { rerender } = render(<AlboStatistiche records={[]} anno="2026" vai={vi.fn()} />);
    const section = screen.getByRole("heading", { name: "Numeri presenti nell’archivio" }).closest("section")!;
    expect(within(section).getByText(/non dimostra la completezza dell’Albo/)).toBeInTheDocument();
    const { collected, last } = registerCoverage("2026");
    expect(section).toHaveTextContent(Math.round(100 * collected / last) + "%");
    rerender(<AlboStatistiche records={[]} anno="1900" vai={vi.fn()} />);
    expect(screen.getByText("Nessun numero osservato per il 1900.")).toBeInTheDocument();
    expect(screen.queryByText("0%")).toBeNull();
    expect(screen.queryByText("n. 0")).toBeNull();
  });
});
