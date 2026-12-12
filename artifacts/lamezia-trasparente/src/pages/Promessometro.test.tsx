import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PROGRAMME_PROMISES, PROMISE_ACT_LINKS } from "@/data/promessometro";
import { Promessometro } from "./Promessometro";

// Keep the sample even when the real register is populated in the future.
vi.mock("@/data/promessometro", async (importOriginal) => {
  const data = await importOriginal<typeof import("@/data/promessometro")>();
  return {
    ...data,
    PROGRAMME_PROMISES: data.PROGRAMME_PROMISES.filter(
      (record) => record.isPlaceholder,
    ),
    PROMISE_ACT_LINKS: data.PROMISE_ACT_LINKS.filter(
      (link) => link.isPlaceholder,
    ),
  };
});

describe("Promessometro", () => {
  beforeEach(() => {
    PROGRAMME_PROMISES.splice(1);
    PROMISE_ACT_LINKS.splice(1);
  });

  it("explains the empty register, keeps its example separate, and links to primary records", () => {
    render(<Promessometro />);
    expect(screen.getByText("Registro in preparazione")).toBeVisible();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.getByRole("link", { name: "Albo" })).toHaveAttribute(
      "href",
      "/albo/",
    );
    expect(screen.getByRole("link", { name: "Contratti" })).toHaveAttribute(
      "href",
      "/contratti",
    );
    const levels = screen.getByRole("region", {
      name: "Come si verifica un impegno?",
    });
    expect(within(levels).getAllByRole("listitem")).toHaveLength(4);
    const example = PROGRAMME_PROMISES[0];
    const caution = screen.getByText(example.cautionNote);
    expect(caution).not.toBeVisible();
    fireEvent.click(screen.getByText("Modello non conteggiato"));
    expect(caution).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Apri fonte o pagina istituzionale" }),
    ).toHaveAttribute("href", example.sourceLink);
    fireEvent.click(screen.getByText("Come si calcolano gli indicatori"));
    expect(screen.getByText("Promesse censite")).toBeVisible();
    expect(
      document.getElementById("indicatori-promessometro"),
    ).not.toHaveTextContent(/\d/);
  });

  it("filters and pages only real commitments, never counting example acts", () => {
    for (let i = 0; i < 13; i++) {
      PROGRAMME_PROMISES.push({
        ...PROGRAMME_PROMISES[0],
        id: "fixture-" + i,
        neutralTitle: "Impegno " + i,
        sourceLabel: "Sintesi di prova",
        implementationStatus: i === 0 ? "finanziata" : "avviata",
        area: i === 0 ? "legalità" : "ambiente",
        isPlaceholder: false,
      });
    }
    PROMISE_ACT_LINKS.push(
      {
        ...PROMISE_ACT_LINKS[0],
        promiseId: "fixture-0",
        title: "Test città",
        isPlaceholder: false,
      },
      { ...PROMISE_ACT_LINKS[0], promiseId: "fixture-1" },
    );
    render(<Promessometro />);
    const section = within(
      screen.getByRole("region", { name: "Registro degli impegni" }),
    );
    expect(section.getByRole("status")).toHaveTextContent("13 impegni su 13");
    expect(section.queryByText("Modello non conteggiato")).toBeNull();
    expect(section.queryByText("Impegno 12")).toBeNull();
    fireEvent.click(
      section.getByRole("button", { name: /Mostra altri impegni/ }),
    );
    expect(section.getByText("Impegno 12")).toBeVisible();
    const search = section.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "LEGALITA citta" } });
    expect(section.getByRole("status")).toHaveTextContent("1 impegno su 13");
    fireEvent.change(search, { target: { value: "" } });
    expect(section.queryByText("Impegno 12")).toBeNull();
    fireEvent.change(section.getByLabelText("Atti collegati"), {
      target: { value: "with" },
    });
    expect(section.getByRole("status")).toHaveTextContent("1 impegno su 13");
    fireEvent.change(section.getByLabelText("Ambito"), {
      target: { value: "legalità" },
    });
    expect(section.getByText("Impegno 0")).toBeVisible();
    fireEvent.change(section.getByLabelText("Stato"), {
      target: { value: "avviata" },
    });
    expect(section.getByRole("status")).toHaveTextContent("Nessun impegno");
    fireEvent.click(section.getByRole("button", { name: "Azzera filtri" }));
    expect(search).toHaveFocus();
    expect(section.getByRole("status")).toHaveTextContent("13 impegni su 13");
  });
});
