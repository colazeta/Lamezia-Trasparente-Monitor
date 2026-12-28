import { lazy, Suspense } from "react";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import "./home.css";
import "./homeMotion.css";
import "./esplora.css";
import type { CSSProperties } from "react";
import { returnToList, useListReturn } from "@/components/layout/useListReturn";
import { Link, Redirect, useParams, useSearch } from "wouter";
import { ArrowLeft, ChevronLeft, ChevronRight, GitBranch, Heart, Search } from "lucide-react";
import {
  findBranch,
  type BranchItem,
} from "@/components/layout/branches";
import { PageMeta } from "@/components/seo/PageMeta";
import NotFound from "./not-found";
import { collections, groups, matches } from "./exploreIndex";
import "./illustratedIndex.css";
import "./spesa.css";

const AccaddeOggi = lazy(() => import("@/components/calendar/AccaddeOggi"));
const HomeSessions = lazy(() => import("./HomeSessions"));
const HomeContracts = lazy(async () => ({
  default: (await import("@/components/home/HomeContracts")).HomeContracts,
}));
const HomeVocabolario = lazy(async () => ({
  default: (await import("@/components/home/HomeVocabolario")).HomeVocabolario,
}));

function Extra({ slug }: { slug: string }) {
  if (slug === "decisioni")
    return (
      <Suspense fallback={<ListSkeleton label="Carico le sedute…" />}>
        <div className="branch-extra civic-bulletin">
          <HomeSessions />
        </div>
      </Suspense>
    );
  if (slug === "tradizioni")
    return (
      <Suspense fallback={null}>
        <AccaddeOggi index={false} />
        <HomeVocabolario />
      </Suspense>
    );
  return null;
}
function art(i: number): CSSProperties {
  const stops = [0.5, 50, 99.5];
  return {
    backgroundPosition: stops[i % 3] + "% " + stops[Math.floor(i / 3)] + "%",
  };
}
function Rows({ items }: { items: readonly BranchItem[] }) {
  return (
    <ul className="lx-list">
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href}>
            <span>
              <strong>
                {item.href === "/opendata" ? "Dati aperti" : item.label}
              </strong>
              <small>{item.description}</small>
            </span>
            <ChevronRight aria-hidden size={18} />
          </Link>
          {item.href === "/calendario-civico" && (
            <Link className="lx-child" href="/natale">
              Natale lametino <ChevronRight aria-hidden size={16} />
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
export function Esplora() {
  const { value: query, setValue: setQuery, root, remember, id } = useListReturn();
  const params = new URLSearchParams(useSearch());
  const slug = params.get("raccolta");
  if (slug && findBranch(slug)) {
    params.delete("raccolta");
    const target = slug === "dati" ? "/opendata" : "/esplora/" + slug;
    return (
      <Redirect
        replace
        to={
          target +
          (params.size ? "?" + params.toString() : "") +
          window.location.hash
        }
      />
    );
  }
  const results = query.trim() ? matches(query) : null;
  return (
    <div className="lx" ref={root} onClickCapture={remember}>
      <div className="lx-top">
        <h1>
          Esplora<em aria-hidden="true">.</em>
        </h1>
        <Link href="/novita">
          <GitBranch size={18} aria-hidden /> Novità
        </Link>
        <Link href="/preferiti">
          <Heart size={20} aria-hidden /> Preferiti
        </Link>
      </div>
      <label className="lx-search">
        <Search size={20} aria-hidden />
        <input
          type="search"
          aria-label="Cerca una sezione"
          placeholder="Cerca una sezione"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {results ? (
        <>
          <h2 role="status">
            {results.length === 1
              ? "1 risultato"
              : results.length + " risultati"}
          </h2>
          <Rows items={results} />
          <button className="lx-clear" onClick={() => setQuery("")}>
            Tutte le raccolte
          </button>
        </>
      ) : (
        <div className="lx-groups">
          {groups.map((title, i) => (
            <section key={title}>
              <h2>{title}</h2>
              <div className="lx-grid">
                {collections.slice(i * 3, i * 3 + 3).map((c) => (
                  <Link key={c.slug} href={c.href} state={{ lumeraFrom: id }}>
                    <span className="lx-art" aria-hidden style={art(c.index)} />
                    {c.label}
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
const sections = [
  ["La lingua", ["/vocabolario", "/grammatica", "/poesie"]],
  ["I racconti", ["/leggende", "/sapori"]],
  ["La storia", ["/tracce", "/calendario-civico"]],
] as const;
function Memories({ items }: { items: readonly BranchItem[] }) {
  return (
    <div className="lx-memory">
      {sections.map(([title, paths]) => (
        <section key={title}>
          <h2>{title}</h2>
          <div>
            {paths.map((path) => {
              const item = items.find((i) => i.href === path);
              return (
                item && (
                  <Link key={path} href={path}>
                    <span aria-hidden className={"stamp " + path.slice(1)}>
                      {path === "/grammatica" && (
                        <>
                          <b>atu</b>
                          <b>
                            a<u>u</u>tu
                          </b>
                        </>
                      )}
                    </span>
                    {item.label}
                  </Link>
                )
              );
            })}
          </div>
        </section>
      ))}
      <Link href="/natale">
        <span aria-hidden className="stamp natale" />
        Natale lametino
        <ChevronRight aria-hidden size={18} />
      </Link>
    </div>
  );
}
export function Raccolta() {
  const { root, remember } = useListReturn();
  const { ramo = "" } = useParams<{ ramo: string }>();
  const c = collections.find((b) => b.slug === ramo);
  const branch = c ?? findBranch(ramo);
  if (!branch) return <NotFound />;
  const { label, items } = branch;
  if (ramo === "spesa")
    return (
      <div ref={root} onClickCapture={remember} className="lx lx-detail spesa-page">
        <PageMeta
          title="Spesa pubblica — a Lumera"
          description={"Spesa pubblica a Lamezia Terme. " + items.map((i) => i.label).join(", ")}
          path="/esplora/spesa"
        />
        <header className="spesa-hero">
          <span className="spesa-art" aria-hidden />
          <Link href="/esplora" onClickCapture={returnToList} aria-label="Torna a Esplora">
            <ArrowLeft size={17} aria-hidden /> Esplora
          </Link>
          <h1>
            Spesa <i>pubblica<em aria-hidden>.</em></i>
          </h1>
        </header>
        <div className="spesa-body">
          <nav aria-label="Spesa pubblica">
            {items.map((item, index) => (
              <Link key={item.href} href={item.href}>
                <span aria-hidden className="spesa-stamp">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>
                  <strong>{item.label}</strong>
                  <small>{item.description}</small>
                </span>
                <ChevronRight size={18} aria-hidden />
              </Link>
            ))}
          </nav>
          <Suspense fallback={<ListSkeleton label="Carico i contratti…" rows={3} />}>
            <HomeContracts />
          </Suspense>
        </div>
      </div>
    );
  return (
    <>
      <div
        ref={root}
        onClickCapture={remember}
        className={
          ramo === "tradizioni" ? "lx lx-detail lx-mem" : "lx lx-detail"
        }
      >
        <PageMeta
          title={label + " — a Lumera"}
          description={
            label + " a Lamezia Terme. " + items.map((i) => i.label).join(", ")
          }
          path={"/esplora/" + ramo}
        />
        <header className="lx-banner">
          {c && <div aria-hidden className="lx-art" style={art(c.index)} />}
          <Link href="/esplora" onClickCapture={returnToList} aria-label="Torna a Esplora">
            <ChevronLeft size={22} aria-hidden />
          </Link>
          <h1>
            {ramo === "tradizioni" ? (
              <>
                Memorie <i>di Lamezia</i>
              </>
            ) : ramo === "oggi" ? (
              <>
                Vivere <i>Lamezia</i>
              </>
            ) : ramo === "chi-governa" ? (
              <>
                Chi <i>governa</i>
              </>
            ) : (
              label
            )}
            <em aria-hidden="true">.</em>
          </h1>
        </header>
        <div>
          {ramo === "tradizioni" ? (
            <Memories items={items} />
          ) : (
            <Rows items={items} />
          )}
          {ramo === "osservatorio" && (
            <Link className="lx-clear" href="/opendata#ricerca">
              Turismo a Lamezia
            </Link>
          )}
          {ramo === "legalita" && (
            <Link className="lx-clear" href="/legalita">
              Guida alle verifiche
            </Link>
          )}
        </div>
      </div>
      <div className="civic-wrap branch-body">
        <Extra slug={ramo} />
      </div>
    </>
  );
}
