import { useEffect, useRef } from "react";
import { ChevronLeft } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { DATA, DATA_CATALOG } from "./branches";
import { destinations, findPlace } from "./navState";

/** On the page of a section: its collection and the sections beside it. */
export function BranchStrip() {
  const [location] = useLocation();
  const place = findPlace(location, useSearch());
  const list = useRef<HTMLDivElement>(null);
  const current = place?.exact ? place.item?.href : undefined;

  // Bring the current name into view without moving the page.
  useEffect(() => {
    const row = list.current;
    const active = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!row || !active) return;
    const updateEdges = () => {
      row.toggleAttribute("data-before", row.scrollLeft > 1);
      row.toggleAttribute("data-after", row.scrollWidth - row.clientWidth - row.scrollLeft > 1);
    };
    const center = () => {
      row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
      updateEdges();
    };
    center();
    row.addEventListener("scroll", updateEdges, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(center);
    observer?.observe(row);
    observer?.observe(active);
    return () => {
      observer?.disconnect();
      row.removeEventListener("scroll", updateEdges);
    };
  }, [current]);

  if (!place || !current) return null;
  const { branch } = place;
  return (
    <nav className="civic-strip" aria-label={`Sezioni di ${branch.label}`}>
      <div className="civic-wrap">
        {!destinations.some(({ href }) => href === branch.href) && (
          <Link href={branch.href} className="civic-strip-back">
            <ChevronLeft size={18} aria-hidden="true" />
            {branch === DATA ? "Guida ai dati" : branch.label}
          </Link>
        )}
        <div ref={list} className="civic-strip-list">
          {branch.items.map(({ href, label }) => href === DATA_CATALOG && href === current ? (
            <span key={href} aria-current="page">{label}</span>
          ) : (
            <Link
              key={href}
              href={href}
              aria-current={href === current ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
