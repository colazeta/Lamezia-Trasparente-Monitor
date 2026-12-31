import { useEffect, useRef, type ReactNode } from "react";
import { useSearchParams } from "wouter";
import { Search } from "lucide-react";
import "./sourceRegister.css";

function normalise(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

/** Keep searches shareable and restore them when going back from a source. */
export function useRegister(filterKey: string, values: readonly string[]) {
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    // Direct links can arrive before a lazy route has mounted its section.
    function showSection() {
      const id = window.location.hash.slice(1);
      const section = id && document.getElementById(id);
      if (section && section.closest(".src-register")) {
        section.scrollIntoView?.({ block: "start" });
        section.focus({ preventScroll: true });
      }
    }
    showSection();
    window.addEventListener("hashchange", showSection);
    return () => window.removeEventListener("hashchange", showSection);
  }, []);
  const query = params.get("q") || "";
  const requested = params.get(filterKey) || "";
  const filter = values.includes(requested) ? requested : "";
  const words = normalise(query).split(/\s+/).filter(Boolean);
  function update(q: string, selected: string) {
    const next = new URLSearchParams(params);
    if (q) next.set("q", q);
    else next.delete("q");
    if (selected) next.set(filterKey, selected);
    else next.delete(filterKey);
    setParams(next, { replace: true });
  }
  function matches(...fields: string[]) {
    const value = normalise(fields.join(" "));
    return words.every((word) => value.includes(word));
  }
  return { query, filter, matches, update };
}

export function RegisterTools({
  register,
  placeholder,
  filterLabel,
  count,
  total,
  children,
  comparison,
}: {
  register: ReturnType<typeof useRegister>;
  placeholder: string;
  filterLabel: string;
  count: number;
  total: number;
  children: ReactNode;
  comparison?: ReactNode;
}) {
  const field = useRef<HTMLInputElement>(null);
  const { query, filter, update } = register;
  return (
    <>
      <div
        role="search"
        aria-label="Cerca tra le fonti"
        className={comparison ? "src-tools src-lookup" : "src-tools"}
      >
        <label className="civic-search">
          <Search size={19} aria-hidden="true" />
          <input
            ref={field}
            type="search"
            aria-label="Cerca tra le fonti"
            autoComplete="off"
            value={query}
            placeholder={placeholder}
            onChange={(event) => update(event.target.value, filter)}
          />
        </label>
        <select
          aria-label={filterLabel}
          value={filter}
          onChange={(event) => update(query, event.target.value)}
        >
          {children}
        </select>
        {comparison}
      </div>
      <div className="src-count">
        <p role="status">
          {count
            ? `${count} ${count === 1 ? "fonte" : "fonti"} su ${total}`
            : "Nessuna fonte trovata"}
        </p>
        {(query || filter) && (
          <button
            type="button"
            onClick={() => {
              update("", "");
              field.current?.focus();
            }}
          >
            Azzera filtri
          </button>
        )}
      </div>
    </>
  );
}
