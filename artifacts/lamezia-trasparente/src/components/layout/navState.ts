import { CalendarDays, Database, LibraryBig, MapPinned, Telescope } from "lucide-react";
import {
  ALL_NAV_GROUPS,
  isSectionActive,
  type NavItem,
} from "./navSections";
import {
  BRANCHES,
  findBranch,
  OFF_MENU,
  type Branch,
  type BranchItem,
} from "./branches";

export function normalizePath(path: string): string {
  const pathname = path.split(/[?#]/, 1)[0] || "/";
  if (pathname === "/") return pathname;
  return pathname.replace(/\/+$/, "") || "/";
}

const longestFirst = (left: { href: string }, right: { href: string }) =>
  normalizePath(right.href).length - normalizePath(left.href).length;

function bestInventoryItem(location: string): NavItem | undefined {
  return ALL_NAV_GROUPS.flatMap((group) => group.items)
    .filter((item) => isSectionActive(item.href, location))
    .sort(longestFirst)[0];
}

/** Follow the old addresses of a section to the page that replaced it. */
function resolveCanonicalLocation(location: string): string {
  let resolved = normalizePath(location);
  if (resolved === "/archivio-sedute") return "/convocazioni";
  const visited = new Set<string>();

  for (let depth = 0; depth < 5; depth += 1) {
    if (visited.has(resolved)) break;
    visited.add(resolved);

    const match = bestInventoryItem(resolved);
    if (!match?.canonicalHref) break;

    const suffix = resolved.slice(normalizePath(match.href).length);
    const next = normalizePath(
      `${normalizePath(match.canonicalHref)}${suffix}`,
    );

    if (next === resolved) break;
    resolved = next;
  }

  return resolved;
}

const theme = (query: string) => new URLSearchParams(query).get("tema") ?? "";

export interface Place {
  branch: Branch;
  /** The section of the branch, when the page has one. */
  item: BranchItem | null;
  /** True on the page of the section itself, false on its records. */
  exact: boolean;
}

// A selection from the existing collections. Each section retains its own
// canonical branch, breadcrumbs, limits and URL in the site inventory.
const studies = new Set([
  "/monitoraggio",
  "/performance",
  "/promessometro",
  "/incarichimetro",
  "/piao",
]);
export const OBSERVATORY: Branch = {
  slug: "osservatorio",
  label: "Osservatorio",
  href: "/esplora/osservatorio",
  items: [
    {
      href: "/opendata#ricerca",
      label: "Turismo a Lamezia",
      description: "Arrivi e pernottamenti mese per mese, con i dati da scaricare",
    },
    ...BRANCHES.flatMap((branch) => branch.items).filter(({ href }) =>
      studies.has(href),
    ),
  ],
};

export const destinations = [
  { tab: "oggi", href: "/", label: "Oggi", Icon: CalendarDays },
  { tab: "atlante", href: "/esplora/mappe", label: "Atlante", Icon: MapPinned },
  { tab: "archivio", href: "/esplora", label: "Archivio", Icon: LibraryBig },
  { tab: OBSERVATORY.slug, href: OBSERVATORY.href, label: OBSERVATORY.label, Icon: Telescope },
  { tab: "dati", href: "/opendata", label: "Dati", Icon: Database },
] as const;

/** Resolve any public address to its only place in the tree. */
export function findPlace(location: string, search = ""): Place | null {
  const path = normalizePath(location);
  const slug = path.match(/^\/esplora\/([^/]+)$/)?.[1];
  if (slug) {
    const branch = slug === OBSERVATORY.slug ? OBSERVATORY : findBranch(slug);
    return branch ? { branch, item: null, exact: false } : null;
  }

  const resolved = resolveCanonicalLocation(path);
  const hidden = Object.keys(OFF_MENU)
    .filter((href) => isSectionActive(href, resolved))
    .sort((left, right) => right.length - left.length)[0];

  const [match] = BRANCHES.flatMap((branch) =>
    branch.items
      .filter((item) => isSectionActive(normalizePath(item.href), resolved))
      .map((item) => ({ branch, item, href: item.href })),
  )
    // Three maps share one route: the topic in the address tells them apart.
    .filter(({ href }, _, all) => {
      const wanted = theme(search);
      const known = all.some(
        (entry) => wanted && theme(entry.href.split("?")[1] ?? "") === wanted,
      );
      return theme(href.split("?")[1] ?? "") === (known ? wanted : "");
    })
    .sort(longestFirst);

  if (hidden && (!match || hidden.length > normalizePath(match.href).length)) {
    const branch = findBranch(OFF_MENU[hidden].branch);
    return branch ? { branch, item: null, exact: false } : null;
  }
  if (!match) return null;
  return {
    branch: match.branch,
    item: match.item,
    exact: normalizePath(match.href) === path,
  };
}

/** Which entry of the bar the page belongs to. */
export function currentTab(location: string, search = "") {
  const path = normalizePath(location);
  if (path === "/") return "oggi";
  if (path === "/esplora") return "archivio";
  const place = findPlace(path, search);
  if (!place) return null;
  const { branch, item } = place;
  if (branch === OBSERVATORY || (item && studies.has(item.href)))
    return OBSERVATORY.slug;
  if (branch.slug === "mappe") return "atlante";
  if (["oggi", "partecipa", "dati"].includes(branch.slug)) return branch.slug;
  return "archivio";
}
