import { fireEvent, render, renderHook } from "@testing-library/react";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";
import { matchRoute, Router, Route, useRouter } from "wouter";
import routerSource from "../Router.tsx?raw";
import { BottomBar } from "../components/layout/BottomBar";
import { BranchStrip } from "../components/layout/BranchStrip";
import {
  BRANCHES,
  OFF_MENU,
  PARTICIPATION,
  PROJECT,
} from "../components/layout/branches";
import {
  currentTab,
  destinations,
  findPlace,
  normalizePath,
} from "../components/layout/navState";
import {
  findSections,
  isSearchSectionAvailable,
  isExplicitSearchSection,
  searchSections,
} from "../components/search/sectionSearch";
import {
  COUNCIL_SESSION_V0_DEMO_PATH,
  PERSONAL_PATHS,
  PUBLIC_INDEXABLE_PATHS,
} from "../data/publicRoutes";
import sessions from "../pages/Convocazioni.tsx?raw";
import { Esplora, Raccolta } from "../pages/Esplora";
import { SITE_SECTIONS } from "../pages/Guida";
import { SERVICE_NOTICE_META, isServiceNoticeCurrent } from "@/lib/serviceNoticeRegistry";
import { SERVICE_FRAGMENT_IDS } from "@/lib/serviceFragments";
import birthReference from "@/data/generated/lameziaIstatRcs2026.json";
import citizenshipReference from "@/data/generated/lameziaIstatRcsCitizenship2026.json";
import checks from "../pages/Monitoraggio.tsx?raw";

// Start from the router, independently of the sitemap and menu registries.
// Read JSX nodes so that comments, string examples and PageMeta do not count.
function tags(source: string, names: string[], inside?: string) {
  const tree = ts.createSourceFile("input.tsx", source, ts.ScriptTarget.Latest);
  const items: Record<string, string>[] = [];
  function visit(node: ts.Node, active = !inside) {
    if (
      ts.isJsxElement(node) &&
      node.openingElement.tagName.getText(tree) === inside
    )
      active = true;
    if (
      active &&
      (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) &&
      names.includes(node.tagName.getText(tree))
    ) {
      const fields: Record<string, string> = {};
      for (const prop of node.attributes.properties) {
        if (!ts.isJsxAttribute(prop) || !prop.initializer) continue;
        const value = prop.initializer;
        fields[prop.name.getText(tree)] = ts.isStringLiteral(value)
          ? value.text
          : value.getText(tree);
      }
      items.push(fields);
    }
    node.forEachChild((child) => visit(child, active));
  }
  visit(tree);
  return items;
}

const routes = tags(
  routerSource,
  ["Route", "PublicRouteWithMeta"],
  "MainLayout",
)
  .filter(({ path }) => path !== undefined)
  .map(({ path, component }) => ({
    path,
    redirect: /Redirect\s*\}$/.test(component ?? ""),
  }));
const pages = routes
  .filter(({ path, redirect }) => !redirect && !path.includes(":"))
  .map(({ path }) => path);
const contextual = [
  { path: "/archivio-sedute", parent: "/convocazioni", source: sessions },
  { path: "/monitoraggio/nuovo", parent: "/monitoraggio", source: checks },
];
const guide = SITE_SECTIONS.flatMap(({ items }) => items);
function uniqueLinks(hrefs: string[]) {
  // A slash or a reordered query does not create a second destination.
  const seen = new Set<string>();
  for (const href of hrefs) {
    const url = new URL(href, window.location.origin);
    expect(url.origin).toBe(window.location.origin);
    url.searchParams.sort();
    const key = normalizePath(url.pathname) + url.search + url.hash;
    expect(seen.has(key), "Duplicate " + href).toBe(false);
    seen.add(key);
  }
}

const links = (scope: HTMLElement) =>
  Array.from(scope.querySelectorAll("a[href]"), (link) =>
    link.getAttribute("href")!,
  );

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("public navigation audit", () => {
  it("exposes all public sections from the mobile explorer", async () => {
    window.history.replaceState(null, "", "/");
    const view = render(
      <Router>
        <BottomBar />
        <Route path="/esplora" component={Esplora} />
        <Route path="/esplora/:ramo" component={Raccolta} />
      </Router>,
    );
    fireEvent.click(view.getByRole("link", { name: "Esplora" }));
    await view.findByRole("searchbox");
    const menu = view.container;
    const direct = new Set(links(menu));
    const tiles = Array.from(
      menu.querySelectorAll<HTMLAnchorElement>(".lx-grid a"),
      (a) => a.getAttribute("href")!,
    );
    expect(tiles).toHaveLength(9);
    for (const href of tiles) {
      fireEvent.click(menu.querySelector('a[href="' + href + '"]')!);
      expect(menu.querySelector(".lx-detail h1")).not.toBeNull();
      for (const path of links(menu)) direct.add(path);
      fireEvent.click(view.getByRole("link", { name: "Torna a Esplora" }));
      await view.findByRole("searchbox");
      expect(window.location.pathname).toBe("/esplora");
    }
    const input = view.getByRole("searchbox");
    for (const branch of BRANCHES)
      for (const { href, label } of branch.items) {
        if (!direct.has(href)) {
          fireEvent.change(input, { target: { value: label } });
          expect(links(menu), href).toContain(href);
          direct.add(href);
        }
      }
    for (const href of Object.keys(OFF_MENU)) {
      const entry = searchSections.find((item) => item.href === href)!;
      fireEvent.change(input, { target: { value: entry.label } });
      expect(links(menu), href).toContain(href);
      direct.add(href);
    }
    const reached = new Set([...direct].map(normalizePath));
    for (const { path, parent } of contextual)
      if (reached.has(parent)) reached.add(path);
    expect(pages.filter((path) => !reached.has(path))).toEqual([]);
  });

  it("accounts for every public page, including contextual pages and the demo fixture", () => {
    const paths = [...PUBLIC_INDEXABLE_PATHS, ...PERSONAL_PATHS]
      .filter((path) => path !== COUNCIL_SESSION_V0_DEMO_PATH)
      .map(normalizePath);
    expect(pages.slice().sort()).toEqual(
      [...paths, ...contextual.map(({ path }) => path)].sort(),
    );
    for (const { path, source } of contextual)
      expect(tags(source, ["Link", "a"]).map((item) => item.href)).toContain(
        path,
      );
    const { result } = renderHook(() => useRouter());
    const resolve = (path: string) =>
      routes.find(
        (entry) => matchRoute(result.current.parser, entry.path, path)[0],
      );
    expect(resolve(COUNCIL_SESSION_V0_DEMO_PATH)?.path).toBe(
      "/convocazioni/:id",
    );
    for (const { href } of BRANCHES) {
      if (href !== "/")
        expect(resolve(href)?.path, href).toBe("/esplora/:ramo");
    }
    const tabs = [...destinations.map(({ tab }) => tab), PARTICIPATION.slug];
    for (const route of routes) {
      // Switch uses first match. A path such as /monitoraggio/nuovo must
      // resolve before /monitoraggio/:id, even when both exist in the file.
      const sample = route.path
        .replace(":ramo", "mappe")
        .replace(/:\w+/g, "example");
      expect(resolve(sample), route.path).toBe(route);
      if (!route.redirect) expect(tabs, sample).toContain(currentTab(sample));
    }
  });

  it("answers direct questions about project identity, source freshness and site updates", () => {
    for (const [query, href] of [
      ["Chi gestisce il sito?", "/chi-siamo"], ["chi gestisce ’a Lumera", "/chi-siamo"],
      ["chi siete", "/chi-siamo"], ["progetto civico indipendente", "/chi-siamo"],
      ["il sito è indipendente?", "/chi-siamo"],
      ["quando sono stati aggiornati i dati", "/stato-monitoraggio"],
      ["ultimo aggiornamento delle fonti", "/stato-monitoraggio"],
      ["quanto sono aggiornati i dati", "/stato-monitoraggio"],
      ["cosa c’è di nuovo?", "/novita"], ["novità del sito", "/novita"],
      ["ultimi aggiornamenti del sito", "/novita"],
    ]) expect(findSections(query)?.shortcut?.href, query).toBe(href);
    for (const query of ["Comune", "chi gestisce il Comune", "sito ufficiale del Comune", "dati", "aggiornamento"]) {
      expect(findSections(query)?.shortcut?.href, query).not.toBe("/chi-siamo");
    }
  });

  it("opens the existing research packages only for explicit research-data searches", () => {
    const href="/opendata#ricerca";
    expect(isExplicitSearchSection(href)).toBe(true);
    for(const query of ["pacchetti di ricerca","dati per la ricerca","zip ricerca","CSV ricerca","Excel ricerca","download ricerca"]) {
      expect(findSections(query)?.shortcut?.href,query).toBe(href);
      expect(findSections(query)?.shortcut?.statusLabel,query).toBeUndefined();
    }
    for(const query of ["dati","ricerca","ISTAT","CSV","aeroporto","turismo"]) {
      const match=findSections(query);
      expect([match?.shortcut,...(match?.related??[])].some(item=>item?.href===href),query).toBe(false);
    }
  });

  it("opens the waste and TARI references from a direct search", () => {
    const href = "/opendata?tema=climate-territory#opendata-waste-calendars";
    for (const query of ["TARI", "TARI 2027", "calendario rifiuti", "compostiera"]) {
      expect(findSections(query)?.shortcut?.href, query).toBe(href);
      expect(findSections(query)?.shortcut?.statusLabel, query).toBeUndefined();
    }
    expect(findSections("TARI")?.related.map(({ href }) => href)).toContain("/regolamenti");
  });

  it("finds precise waste data and comparisons without replacing service searches", () => {
    const base = "/opendata?tema=climate-territory";
    for (const [fragment, queries] of [
      ["#waste-recycling-centre", ["isola ecologica", "orari isola ecologica", "ecocentro", "centro di raccolta rifiuti"]],
      ["#waste-collection-data", ["catasto ISPRA", "percentuale di raccolta differenziata", "dati sulla raccolta", "tonnellate rifiuti"]],
      ["#waste-territorial-comparison", ["confronto raccolta differenziata", "rapporto rifiuti urbani", "raccolta differenziata Calabria", "rapporto ISPRA"]],
    ] as const) {
      expect(isExplicitSearchSection(base + fragment)).toBe(true);
      expect(isSearchSectionAvailable(base + fragment)).toBe(true);
      for (const term of queries) expect(findSections(term)?.shortcut?.href, term).toBe(base + fragment);
    }
    for (const term of ["rifiuti", "raccolta differenziata", "TARI", "calendario rifiuti", "compostiera", "ISPRA", "Calabria"]) {
      const match = findSections(term);
      expect([match?.shortcut, ...(match?.related ?? [])].some(item => item?.href.startsWith(base + "#waste-")), term).toBe(false);
    }
  });

  it("opens specific transport references without hijacking general mobility or airport searches", () => {
    const base = "/opendata?tema=mobility-connections";
    for (const [fragment, queries] of [
      ["#opendata-regional-transport-plan", ["PRT", "Piano regionale dei trasporti", "piano regionale trasporti"]],
      ["#municipal-traffic-plan", ["PGTU", "Piano urbano del traffico", "piano generale del traffico urbano"]],
      ["#opendata-airport-terminal-works", ["nuovo terminal", "aerostazione", "CIS Volare", "BA106C088B"]],
    ] as const) for (const query of queries) {
      expect(findSections(query)?.shortcut?.href, query).toBe(base + fragment);
    }
    for (const query of ["aeroporto", "mobilità", "trasporti", "piano", "lamezia"]) {
      const matches = findSections(query);
      expect([matches?.shortcut, ...(matches?.related ?? [])].some(item => item?.href.startsWith(base))).toBe(false);
    }
  });

  it("finds birthplace and citizenship separately without hijacking general demographic searches", () => {
    const base = "/opendata?tema=population-society&dataset=lamezia-demographic-trend";
    for (const [fragment, queries] of [
      ["#paese-nascita", ["paese di nascita", "paesi di nascita", "luogo di nascita", "nati in Italia", "nati all’estero", "residenti nati all'estero", `nate all’estero ${birthReference.source.referenceDate.slice(0, 4)}`, "istat paese di nascita"]],
      ["#cittadinanza", ["cittadinanza", "cittadinanza straniera", "cittadinanza non italiana", "cittadinanza dei residenti", "residenti per cittadinanza", `cittadinanze ${citizenshipReference.source.referenceDate.slice(0, 4)}`, "istat cittadinanza"]],
    ] as const) {
      const href = base + fragment;
      expect(isExplicitSearchSection(href)).toBe(true);
      expect(isSearchSectionAvailable(href)).toBe(true);
      for (const query of queries) {
        const match = findSections(query);
        expect(match?.shortcut?.href, query).toBe(href);
        expect(match?.related.some(item => item.href === base + (fragment === "#paese-nascita" ? "#cittadinanza" : "#paese-nascita")), query).toBe(false);
      }
    }
    for (const query of ["popolazione", "stranieri", "residenti", "nascita", "istat", "lamezia"]) {
      const match = findSections(query);
      expect([match?.shortcut, ...(match?.related ?? [])].some(item => item?.href.startsWith(base + "#")), query).toBe(false);
    }
  });

  it("finds the school notice only for explicit queries and its actual editorial validity", () => {
    const href = "/avvisi#iscrizioni-scuola-2027-2028";
    const before = new Date("2026-12-22T23:59:59+01:00");
    const start = new Date("2026-12-23T00:00:00+01:00");
    const last = new Date("2027-02-16T23:59:59+01:00");
    const expired = new Date("2027-02-17T00:00:00+01:00");
    for (const date of [start,last]) for (const query of ["iscrizioni scolastiche", "iscrizione scuola", "iscrizioni primaria", "Unica", "iscrizioni scuola 2027"]) {
      expect(findSections(query,date)?.shortcut?.href, query).toBe(href);
    }
    for (const date of [before,expired]) {
      expect(isSearchSectionAvailable(href,date)).toBe(false);
      const match = findSections("iscrizioni scolastiche",date);
      expect([match?.shortcut,...(match?.related ?? [])].some(item => item?.href === href)).toBe(false);
    }
    for (const query of ["scuola", "iscrizioni", "avvisi", "iscrizioni agli aggiornamenti", "trasporto scolastico"]) {
      const match = findSections(query,start);
      expect([match?.shortcut,...(match?.related ?? [])].some(item => item?.href === href)).toBe(false);
    }
    expect(isSearchSectionAvailable("/avvisi",expired)).toBe(true);
  });

  it("shares every service-card validity and exposes only explicitly related notice destinations", () => {
    const queries = {
      tax:"rottamazione quinquies", imu:"saldo imu", salvatore:"divieti salvatore",
      card:"carta dedicata", aep:"danni attività economiche", schoolEnrollment:"iscrizioni scolastiche", schoolMeals:"mensa scolastica",
      voucher:"voucher trasporto scolastico", holiday:"proposte natale", offices:"orari uffici natale",
      housing:"una casa per tutti", market:"mercato Misiani", piao:"consultazione PIAO",
      piaoInclusion:"PIAO inclusione", rent:"contributo affitto", poverty:"esiti povertà",
      welfareTraining:"welfare formazione", welfare:"tavoli tematici",
      fees:"tariffario SUAP", cie:"carta identità cartacea", levyRegister:"lista di leva 2010",
    } as const;
    expect(SERVICE_NOTICE_META.map(n=>n.key).sort()).toEqual(Object.keys(SERVICE_FRAGMENT_IDS).sort());
    const allMatches = (query:string, now:Date) => {
      const match = findSections(query,now);
      return [match?.shortcut,...(match?.related??[])].filter(Boolean).map(item=>item!.href);
    };
    for(const notice of SERVICE_NOTICE_META) {
      const href = "/avvisi#" + SERVICE_FRAGMENT_IDS[notice.key];
      const at = new Date(notice.start+"T12:00:00+01:00");
      const before = new Date(Date.parse(notice.start+"T00:00:00+01:00")-1);
      const after = new Date(Date.parse(notice.end+"T00:00:00+01:00")+86400000);
      expect(isServiceNoticeCurrent(notice,at),notice.key).toBe(true);
      expect(isSearchSectionAvailable(href,at),notice.key).toBe(true);
      expect(allMatches(queries[notice.key],at),notice.key).toContain(href);
      expect(allMatches(queries[notice.key],before),notice.key).not.toContain(href);
      expect(allMatches(queries[notice.key],after),notice.key).not.toContain(href);
    }
    const now=new Date("2027-01-02T12:00:00+01:00");
    for(const [query,key] of [["voucher trasporto scolastico","voucher"],["contributo affitto","rent"],["carta identità cartacea","cie"],["mercato Misiani","market"],["tariffario SUAP","fees"],["lista di leva 2010","levyRegister"],["mensa scolastica","schoolMeals"],["menù mensa","schoolMeals"],["portale genitori","schoolMeals"]] as const) {
      expect(findSections(query,now)?.shortcut?.href,query).toBe("/avvisi#"+SERVICE_FRAGMENT_IDS[key]);
    }
    for(const query of ["affitti","scuola","PIAO","natale insieme","orari uffici","via trento"]) {
      expect(allMatches(query,now).some(href=>href.startsWith("/avvisi#")),query).toBe(false);
    }
    expect(findSections("affitti",now)?.shortcut?.href).toBe("/atlante-territoriale?tema=casa&mercato=rent");
    expect(findSections("PIAO",now)?.shortcut?.href).toBe("/piao");
    const justBefore = new Date("2027-01-05T11:59:59+01:00");
    const cutoff = new Date("2027-01-05T12:00:00+01:00");
    expect(findSections("consultazione PIAO",justBefore)?.shortcut?.href).toBe("/avvisi#"+SERVICE_FRAGMENT_IDS.piao);
    expect(allMatches("consultazione PIAO",justBefore)).toContain("/avvisi#"+SERVICE_FRAGMENT_IDS.piaoInclusion);
    expect(allMatches("consultazione PIAO",cutoff).some(href=>href.startsWith("/avvisi#"))).toBe(false);
    expect(findSections("PIAO inclusione",cutoff)?.shortcut?.href).toBe("/avvisi#"+SERVICE_FRAGMENT_IDS.piaoInclusion);
  });

  it("finds a single owner for each view and keeps hidden pages discoverable by name", () => {
    uniqueLinks(destinations.map(({ href }) => href));
    for (const { tab, href } of destinations)
      expect(currentTab(href), href).toBe(tab);
    uniqueLinks(guide.map(({ href }) => href));
    uniqueLinks(searchSections.map(({ href }) => href));
    for (const branch of BRANCHES) {
      for (const { href } of branch.items) {
        const { pathname, search } = new URL(href, window.location.origin);
        const place = findPlace(pathname, search);
        expect(place?.branch.slug, href).toBe(branch.slug);
        expect(place?.item?.href, href).toBe(href);
      }
    }
    for (const href of Object.keys(OFF_MENU)) {
      const entry = guide.find((item) => item.href === href);
      expect(entry?.listed, href).toBe(false);
      const results = findSections(entry!.title);
      expect(
        [results?.shortcut, ...(results?.related ?? [])].map(
          (item) => item?.href,
        ),
        href,
      ).toContain(href);
    }
  });

  it.each([false, true])(
    "connects the public routes to the main destinations, archive and search (wide=%s)",
    (wide) => {
      const original = window.matchMedia;
      vi.stubGlobal("matchMedia", (query: string) => ({
        ...original(query),
        matches: wide && query.includes("64rem"),
      }));
      window.history.replaceState(null, "", "/esplora");
      const archive = render(
        <Router>
          <Esplora />
        </Router>,
      );
      const frame = links(archive.container);
      uniqueLinks(frame);
      expect(archive.container.querySelectorAll(".lx-grid a")).toHaveLength(9);
      const archiveLinks = new Set(frame);
      expect(archive.queryByText("Il progetto")).toBeNull();
      expect(archiveLinks.has("/novita")).toBe(true);
      const search = archive.getByRole("searchbox", { name: "Cerca una sezione" });
      for (const { href, label } of PROJECT.items) {
        fireEvent.change(search, { target: { value: label } });
        const results = links(archive.container.querySelector<HTMLElement>(".lx-list")!);
        expect(results, label).toContain(href);
        for (const result of results) archiveLinks.add(result);
      }
      archive.unmount();

      window.history.replaceState(null, "", "/opendata");
      const data = render(
        <Router>
          <BranchStrip />
        </Router>,
      );
      const start = [
        ...destinations.map(({ href }) => href),
        PARTICIPATION.href,
      ];
      const collections = BRANCHES.filter(({ href }) => href !== "/").map(
        ({ href }) => href,
      );
      const targets = new Set([...pages, ...collections, "/esplora/oggi"]);
      const reached = new Set<string>();
      function follow(href: string) {
        const path = normalizePath(href);
        expect(targets.has(path), "Unknown or legacy link " + href).toBe(true);
        reached.add(path);
      }
      for (const href of start) follow(href);
      expect(reached.has("/esplora")).toBe(true);
      expect(reached.has("/opendata")).toBe(true);
      for (const href of archiveLinks) follow(href);
      const dataLinks = links(data.container);
      uniqueLinks(dataLinks);
      for (const href of dataLinks) follow(href);
      data.unmount();
      expect(reached.has("/guida")).toBe(true);
      expect(collections.filter((href) => !reached.has(href))).toEqual([
        "/esplora/progetto",
      ]);
      // Guida.test and Esplora.test check that these inventories are rendered.
      // Only expand a collection after a matching entry was actually found.
      for (const branch of BRANCHES) {
        if (branch.slug === "progetto")
          for (const item of branch.items)
            expect(reached.has(item.href)).toBe(true);
        else expect(reached.has(branch.href), branch.href).toBe(true);
        for (const item of branch.items) follow(item.href);
      }
      for (const entry of guide) if (entry.listed) follow(entry.href);
      const exceptions = [
        ...Object.keys(OFF_MENU),
        ...contextual.map(({ path }) => path),
      ];
      expect(pages.filter((path) => !reached.has(path)).sort()).toEqual(
        exceptions.sort(),
      );
      for (const entry of searchSections) follow(entry.href);
      for (const { path, parent } of contextual)
        if (reached.has(parent)) follow(path);
      expect(pages.filter((path) => !reached.has(path))).toEqual([]);
    },
  );
});
