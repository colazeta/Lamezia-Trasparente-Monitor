import { createElement } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Home } from "@/pages/Home";

describe("simple citizen home", () => {
  it("starts with search and three choices instead of operational counters", () => {
    render(createElement(Home));
    expect(
      screen.getByRole("button", { name: "Cerca un argomento o una persona" }),
    ).toBeVisible();
    const choices = screen.getByRole("region", {
      name: "Oppure scegli da dove partire",
    });
    expect(within(choices).getAllByRole("link")).toHaveLength(3);
    expect(
      screen.queryByText("Numeri disponibili adesso"),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Fonte in attivazione")).not.toBeInTheDocument();
  });
  it("links directly to current notices and Open Data without opening a disclosure", () => {
    render(createElement(Home));
    const links = within(screen.getByRole("navigation", { name: "Atti e dati del Comune" }));
    const albo = links.getByRole("link", { name: "Albo pretorio" });
    const data = links.getByRole("link", { name: "Open Data" });
    expect(links.getByRole("link", { name: "Progetti PNRR" })).toHaveAttribute("href", "/pnrr");
    expect(links.getByRole("link", { name: "Fornitori" })).toHaveAttribute("href", "/incarichimetro");
    expect(links.getByRole("link", { name: "Delibere" })).toHaveAttribute("href", "/delibere");
    expect(albo).toBeVisible();
    expect(data).toBeVisible();
    expect(albo).toHaveAttribute("href", "/albo");
    expect(data).toHaveAttribute("href", "/opendata");
    expect(albo.closest("details")).toBeNull();
    expect(data.closest("details")).toBeNull();
  });
  it("keeps secondary destinations available on request", () => {
    render(createElement(Home));
    const link = screen.getByRole("link", {
      name: "Mappe del territorio",
      hidden: true,
    });
    expect(link.closest("details")).not.toHaveAttribute("open");
    fireEvent.click(screen.getByText("Altri argomenti e strumenti"));
    expect(link.closest("details")).toHaveAttribute("open");
    expect(link).toHaveAttribute("href", "/atlante-territoriale");
  });
  it("retains source coverage and update limitations in an explicit disclosure", () => {
    render(createElement(Home));
    expect(screen.getByText(/La copertura è parziale/)).toBeInTheDocument();
    expect(screen.getByText(/L’Albo corrente è distinto dall’archivio storico/)).toBeInTheDocument();
    expect(screen.getByText(/ultima rilevazione verificata, quando disponibile/)).toBeInTheDocument();
    expect(screen.queryByText(/Ultimo controllo:/)).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Controlla gli aggiornamenti",
        hidden: true,
      }),
    ).toHaveAttribute("href", "/stato-monitoraggio");
    expect(
      screen.getByText(/Una notizia non conferma da sola/),
    ).toBeInTheDocument();
  });
});
