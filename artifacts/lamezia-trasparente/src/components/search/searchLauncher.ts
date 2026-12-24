import { useState, useCallback, useEffect } from "react";

const OPEN_CIVIC_SEARCH = "lamezia:open-civic-search";

// Una finestra non si apre sopra un'altra: prima si chiude quella aperta.
const OPEN_WINDOW =
  '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], dialog[open]';

export function openCivicSearch(query: string) {
  document.dispatchEvent(new CustomEvent(OPEN_CIVIC_SEARCH, { detail: query }));
}

export function useCommandPalette() {
  // Null means closed. A plain open must never restore a previous suggestion.
  const [initialQuery, setInitialQuery] = useState<string | null>(null);
  const setOpen = useCallback((open: boolean) => {
    setInitialQuery((current) => (open ? (current ?? "") : null));
  }, []);

  useEffect(() => {
    const showSuggestion = (event: Event) => {
      if (event instanceof CustomEvent && typeof event.detail === "string") {
        setInitialQuery(event.detail);
      }
    };
    const down = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.isComposing) return;
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (
          e.target instanceof HTMLElement &&
          (e.target.isContentEditable ||
            e.target.closest("input,textarea,select,[role=textbox]"))
        )
          return;
        e.preventDefault();
        const occupied = document.querySelector(OPEN_WINDOW) !== null;
        setInitialQuery((current) =>
          current === null && !occupied ? "" : null,
        );
      }
    };
    document.addEventListener(OPEN_CIVIC_SEARCH, showSuggestion);
    document.addEventListener("keydown", down);
    return () => {
      document.removeEventListener(OPEN_CIVIC_SEARCH, showSuggestion);
      document.removeEventListener("keydown", down);
    };
  }, []);

  return {
    open: initialQuery !== null,
    setOpen,
    initialQuery: initialQuery ?? "",
  };
}
