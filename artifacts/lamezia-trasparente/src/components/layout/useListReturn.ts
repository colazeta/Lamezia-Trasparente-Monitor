import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { useLocation } from "wouter";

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
  const [route] = useLocation();
  const [value, setValue] = useState(() => currentPoint()?.value ?? "");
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
    const container = root.current;
    if (!container) return;
    const ownerPath = location.pathname;
    let stop = () => {};
    function begin(point: Point) {
      stop();
      const findLink = () => Array.from(container?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? [])
        .find(a => a.href === point.target);
      let link = findLink();
      let frame = 0;
      let observer: MutationObserver | undefined;
      let timer: number | undefined;
      const interactionEvents = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
      const align = () => {
        if (location.href !== point.source) return;
        const top = link?.isConnected
          ? window.scrollY + link.getBoundingClientRect().top - point.top
          : point.y;
        if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: "instant" });
      };
      function stopWaiting() {
        observer?.disconnect();
        if (timer !== undefined) window.clearTimeout(timer);
        for (const event of interactionEvents) document.removeEventListener(event, stopWaiting, true);
        document.removeEventListener("focusin", cancelIfReaderFocuses, true);
        cancelAnimationFrame(frame);
      }
      function cancelIfReaderFocuses(event: FocusEvent) {
        const target = event.target;
        // A browser history traversal can focus the page shell before the lazy
        // row returns. That is not a new reader selection. Preserve any focus on
        // the actual row, but stop if focus moves to another control.
        if (!(target instanceof HTMLElement) || target === document.body ||
            target === document.documentElement || target.id === "contenuto-principale" ||
            (target instanceof HTMLAnchorElement && target.href === point.target)) return;
        stopWaiting();
      }
      function alignAfterCommit() {
        cancelAnimationFrame(frame);
        align();
        // A traversal can reapply native scroll after React commits the list.
        frame = requestAnimationFrame(align);
      }
      function restore() {
        if (!link || location.href !== point.source) return;
        stopWaiting();
        const details = link.closest("details");
        if (details) details.open = true;
        link.focus({ preventScroll: true });
        alignAfterCommit();
      }
      if (link) restore();
      else {
        alignAfterCommit();
        if (container) {
          // A lazy collection can initially commit its fallback before the saved
          // row exists. Watch only this collection, stop after one restoration,
          // and never take control back from the reader after they interact.
          observer = new MutationObserver(() => {
            if (location.href !== point.source || !container.isConnected) {
              stopWaiting();
              return;
            }
            link = findLink();
            if (link) restore();
          });
          observer.observe(container, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
          for (const event of interactionEvents) document.addEventListener(event, stopWaiting, { capture: true, passive: true });
          document.addEventListener("focusin", cancelIfReaderFocuses, true);
          timer = window.setTimeout(stopWaiting, 3000);
        }
      }
      stop = stopWaiting;
    }
    function restoreCurrent() {
      // A quick Back can reveal the existing Suspense tree rather than mount
      // a fresh list. Read the history entry on each activation/traversal, not
      // only at the first state initializer. Never use another list's DOM.
      if (location.pathname !== ownerPath || !container?.isConnected) return;
      const point = currentPoint();
      if (!point) { stop(); return; }
      setValue(point.value);
      begin(point);
    }
    restoreCurrent();
    window.addEventListener("popstate", restoreCurrent);
    return () => {
      window.removeEventListener("popstate", restoreCurrent);
      stop();
    };
  }, [route]);

  return { value, setValue, root, remember, id };
}
