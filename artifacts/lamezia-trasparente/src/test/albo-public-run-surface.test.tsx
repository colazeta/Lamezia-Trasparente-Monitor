import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  ALBO_PUBLIC_RUN_ITEMS,
  ALBO_PUBLIC_RUN_SUMMARY,
  alboPublicSearchText,
  normalizeAlboPublicSearchText,
  normalizeAlboPublicationPresentation,
} from "@/data/alboPublicRun";
import { ALBO_OPERATIONAL_STATUS } from "@/data/alboStatus";
import { findBranch } from "@/components/layout/branches";
import { Home } from "@/pages/Home";
import { renderPage } from "./pages-harness";

/** I dati dell’archivio di settembre. La pagina è in `albo-register.test.tsx`. */
describe("Albo public run data", () => {
  it("normalises copied punctuation exactly like the presentation search index", () => {
    const item = ALBO_PUBLIC_RUN_ITEMS.find(({ presentation }) =>
      /\p{L}+[’']\p{L}+/u.test(presentation.display_title),
    )!;
    const fragment =
      item.presentation.display_title.match(/\p{L}+[’']\p{L}+/u)![0];
    expect(normalizeAlboPublicSearchText(fragment)).not.toContain("'");
    expect(alboPublicSearchText(item)).toContain(
      normalizeAlboPublicSearchText(fragment),
    );
  });

  it("has a standardised presentation for every title", () => {
    for (const { presentation } of ALBO_PUBLIC_RUN_ITEMS) {
      expect(presentation.legacy_fallback).toBe(false);
      expect(presentation.validation_status).toBe("valid");
    }
  });

  it("keeps the full Albo reachable from its collection without copying its digest on the home", () => {
    window.history.replaceState({}, "", "/");
    renderPage(Home);
    expect(
      screen.queryByRole("heading", { name: /Cosa è cambiato/ }),
    ).not.toBeInTheDocument();
    const decisions = findBranch("decisioni");
    expect(decisions?.items.map(({ href }) => href)).toContain("/albo/");
  });

  it("keeps a deterministic compatibility fallback for legacy snapshots", () => {
    const presentation = normalizeAlboPublicationPresentation(
      undefined,
      "Titolo disponibile solo nel vecchio snapshot",
    );

    expect(presentation.display_title).toBe(
      "Titolo disponibile solo nel vecchio snapshot",
    );
    expect(presentation.search_text).toBe(
      "titolo disponibile solo nel vecchio snapshot",
    );
    expect(presentation.legacy_fallback).toBe(true);
    expect(presentation.validation_status).toBe("legacy_fallback");
    expect(presentation.standardisation.status).toBe("legacy_fallback");
  });

  it("preserves valid presentation fields exactly without synthesising optional copy", () => {
    const presentation = normalizeAlboPublicationPresentation(
      {
        display_title: "Titolo già normalizzato",
        search_text: "indice esatto fornito dalla pipeline",
        standardisation: { status: "unchanged", layout_flags: [] },
      },
      "TITOLO RAW DA NON USARE",
    );

    expect(presentation.display_title).toBe("Titolo già normalizzato");
    expect(presentation.search_text).toBe(
      "indice esatto fornito dalla pipeline",
    );
    expect(presentation.summary).toBeNull();
    expect(presentation.labels).toEqual([]);
    expect(presentation.validation_status).toBe("valid");
    expect(presentation.legacy_fallback).toBe(false);
  });

  it("marks a partial presentation invalid instead of silently using the raw fallback", () => {
    const presentation = normalizeAlboPublicationPresentation(
      { display_title: "Titolo disponibile" },
      "TITOLO RAW DA NON USARE",
    );

    expect(presentation.display_title).toBe("Titolo disponibile");
    expect(presentation.search_text).toBe("");
    expect(presentation.validation_status).toBe("invalid");
    expect(presentation.invalid_fields).toEqual(["search_text"]);
    expect(presentation.legacy_fallback).toBe(false);
  });

  it("keeps public adapter records free from direct document URLs", () => {
    expect(ALBO_PUBLIC_RUN_ITEMS.length).toBeGreaterThan(0);
    for (const item of ALBO_PUBLIC_RUN_ITEMS) {
      expect("document_url" in item).toBe(false);
    }
  });

  it("keeps the pulse tied to the operational source state", () => {
    expect(ALBO_OPERATIONAL_STATUS.diff_baseline).not.toBeNull();
    expect(ALBO_OPERATIONAL_STATUS.last_update).toBeTruthy();
    expect(ALBO_OPERATIONAL_STATUS.source_url).toBe(
      ALBO_PUBLIC_RUN_SUMMARY.source_url,
    );
  });
});
