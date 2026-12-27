import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";

// Only an opaque key goes into history. Search text and geometry stay in
// this tab's memory and are discarded on reload or eviction.
interface Point {
  source: string;
  target: string;
  top: number;
  y: number;
  value: string;
}
const points = new Map<string, Point>();
const session = Date.now().toString(36);
let sequence = 0;

function currentPoint() {
  if (typeof window === "undefined" || location.hash) return;
  const point = points.get(history.state?.lumeraList);
  return point?.source === location.href ? point : undefined;
}

function plainClick(event: MouseEvent) {
  return !event.defaultPrevented && event.button === 0 &&
    !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
}

/** Use the actual preceding entry only for a direct, in-tab visit from a list.
 * Deep links, related records and new tabs retain the ordinary fallback URL.
 */
export function returnToList(event: MouseEvent<HTMLAnchorElement>) {
  if (!plainClick(event)) return;
  const point = points.get(history.state?.lumeraFrom);
  if (!point || point.target !== location.href || history.length < 2) return;
  const source = new URL(point.source);
  const target = event.currentTarget;
  if (source.origin !== target.origin || source.search !== target.search ||
      source.pathname.replace(/\/$/, "") !== target.pathname.replace(/\/$/, "")) return;
  event.preventDefault();
  event.stopPropagation();
  history.back();
}

/** Attach remember to a list's click capture, before the router changes the URL.
 * Route-owned filters remain in the URL. The optional value is transient UI state.
 */
export function useListReturn() {
  const root = useRef<HTMLDivElement>(null);
  const [saved] = useState(currentPoint);
  const [value, setValue] = useState(saved?.value ?? "");
  const [id] = useState(() => session + "-" + ++sequence);

  function remember(event: MouseEvent<HTMLElement>) {
    if (!plainClick(event) || location.hash || !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>("a[href]");
    if (!link || link.origin !== location.origin || link.pathname === location.pathname ||
        link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    const state = history.state;
    if (state !== null && (typeof state !== "object" || Array.isArray(state))) return;
    const point = { source: location.href, target: link.href,
      top: link.getBoundingClientRect().top, y: window.scrollY, value };
    try {
      history.replaceState({ ...state, lumeraList: id }, "");
    } catch {
      return; // A history quota must never block navigation.
    }
    points.set(id, point);
    if (points.size > 24) points.delete(points.keys().next().value!);
  }

  useLayoutEffect(() => {
    if (!saved || saved.source !== location.href) return;
    const link = Array.from(root.current?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? [])
      .find(a => a.href === saved.target);
    if (link) {
      const details = link.closest("details");
      if (details) details.open = true;
      link.focus({ preventScroll: true });
    }
    const align = () => {
      if (location.href !== saved.source) return;
      const top = link?.isConnected
        ? window.scrollY + link.getBoundingClientRect().top - saved.top
        : saved.y;
      if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: "instant" });
    };
    align();
    // A traversal can reapply native scroll after React commits the list.
    const frame = requestAnimationFrame(align);
    return () => cancelAnimationFrame(frame);
  }, [saved]);

  return { value, setValue, root, remember, id };
}
