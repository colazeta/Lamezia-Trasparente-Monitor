// Keep Vite's normal route chunks. No requests at startup or on hover.
const explore = () => import("../../pages/Esplora");
const loaders = new Map<string, () => Promise<unknown>>([
  ["/", () => import("../../pages/Home")],
  ["/esplora", explore],
  ["/albo", () => import("../../pages/Albo")],
  ["/contratti", () => import("../../pages/Contracts")],
  ["/convocazioni", () => import("../../pages/Convocazioni")],
  ["/cronaca", () => import("../../pages/Cronaca")],
  ["/vocabolario", () => import("../../pages/Vocabolario")],
  ["/atlante-territoriale", () => import("../../pages/AtlanteTerritoriale")],
]);

type Connection = { saveData?: boolean; effectiveType?: string };

export function intentKey(link: HTMLAnchorElement, current: URL, connection?: Connection) {
  if (
    link.hasAttribute("download") ||
    (link.target && link.target !== "_self") ||
    link.origin !== current.origin ||
    connection?.saveData ||
    /^(slow-)?2g$/.test(connection?.effectiveType ?? "")
  ) return;

  const path = link.pathname.replace(/\/+$/, "") || "/";
  if (path === (current.pathname.replace(/\/+$/, "") || "/")) return;
  if (/^\/esplora\/[^/]+$/.test(path)) return "/esplora";
  return loaders.has(path) ? path : undefined;
}

export function listenForNavigation() {
  // At most one entry per loader, even across all collection URLs.
  const started = new Set<string>();
  function prepare(event: PointerEvent | KeyboardEvent | FocusEvent) {
    if (event.defaultPrevented) return;
    if ("ctrlKey" in event && (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)) return;
    if ("key" in event) {
      if (event.key !== "Enter" || event.repeat) return;
    } else if ("pointerType" in event) {
      // Wait until release on touch: scrolling sends pointercancel instead.
      if (!event.isPrimary || event.button !== 0 ||
          event.type !== (event.pointerType === "mouse" ? "pointerdown" : "pointerup")) return;
    }
    const link = event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>("a[href]")
      : null;
    if (!link || !navigator.onLine || document.hidden) return;
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const key = intentKey(link, new URL(location.href), connection);
    if (!key || started.has(key)) return;
    // A keyboard user can focus the two primary destinations before Enter.
    // Avoid speculation on unknown or constrained connections and on touch.
    if (event.type === "focusin" && (
      (key !== "/" && key !== "/esplora") ||
      connection?.effectiveType !== "4g" ||
      !link.matches(":focus-visible") ||
      !link.closest("nav")
    )) return;
    const load = loaders.get(key);
    if (!load) return;
    started.add(key);
    void load().catch(() => started.delete(key));
  }
  document.addEventListener("pointerdown", prepare, { passive: true });
  document.addEventListener("pointerup", prepare, { passive: true });
  document.addEventListener("keydown", prepare);
  document.addEventListener("focusin", prepare);
  return () => {
    document.removeEventListener("pointerdown", prepare);
    document.removeEventListener("pointerup", prepare);
    document.removeEventListener("keydown", prepare);
    document.removeEventListener("focusin", prepare);
  };
}
