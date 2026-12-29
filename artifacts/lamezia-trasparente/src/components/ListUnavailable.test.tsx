import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ListUnavailable } from "./ListUnavailable";

const props = {
  title: "Pareri non disponibili",
  subject: "i pareri",
  alternatives: [{ href: "/delibere", label: "Delibere", note: "Giunta e Consiglio" }],
};

describe("ListUnavailable", () => {
  it("offre un secondo tentativo quando la richiesta non riesce", () => {
    const onRetry = vi.fn();
    render(<ListUnavailable {...props} error={new Error("rete")} onRetry={onRetry} />);
    expect(screen.getByRole("status")).toHaveTextContent("Non vuol dire che i pareri non esistano.");
    fireEvent.click(screen.getByRole("button", { name: "Riprova" }));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: /Delibere/ })).toHaveAttribute("href", "/delibere");
  });

  it("non propone di riprovare se il servizio non fa parte di questa edizione", () => {
    const error = { status: 503, data: { status: "source-unavailable", path: "/api/oversight-opinions" } };
    render(<ListUnavailable {...props} error={error} onRetry={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("non è collegato a questa edizione");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
