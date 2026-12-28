import { lazy, Suspense } from "react";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import "./home.css";
import "./homeMotion.css";
import "./esplora.css";
import "./obs/layout.css";
import "./legalitaC8.css";
import type { CSSProperties } from "react";
import { returnToList, useListReturn } from "@/components/layout/useListReturn";
import { Link, Redirect, useParams, useSearch } from "wouter";
import {
  ArrowLeft, ArrowRight, BookOpen, ChevronLeft, ChevronRight,
  BriefcaseBusiness, ClipboardList, FileCheck, GitBranch, Heart, Landmark, Search, UsersRound,
} from "lucide-react";
import {
  findBranch,
  type BranchItem,
} from "@/components/layout/branches";
import { PageMeta } from "@/components/seo/PageMeta";
import NotFound from "./not-found";
import { collections, groups, matches } from "./exploreIndex";
import "./illustratedIndex.css";
import "./spesa.css";
import "./decisioni.css";
import "./chiGoverna.css";
import { Memorie } from "./Memorie";

const LegalitaC8 = lazy(() => import("./LegalitaC8"));
const Osservatorio = lazy(() => import("./obs/Osservatorio"));
const ChiGoverna = lazy(() => import("./ChiGoverna"));
const governmentIcons = new Map([
  ["/organi", Landmark],
  ["/amministratori", UsersRound],
  ["/macchina-comunale", BriefcaseBusiness],
]);
const DecisionAgenda = lazy(() => import("./DecisionAgenda"));
const decisionIcons = new Map([
  ["/convocazioni", UsersRound],
  ["/delibere", FileCheck],
  ["/albo/", ClipboardList],
  ["/regolamenti", BookOpen],
]);
const HomeContracts = lazy(async () => ({
  default: (await import("@/components/home/HomeContracts")).HomeContracts,
}));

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
export function Raccolta() {
  const { root, remember, value, setValue } = useListReturn();
  const { ramo = "" } = useParams<{ ramo: string }>();
  const c = collections.find((b) => b.slug === ramo);
  const branch = c ?? findBranch(ramo);
  if (!branch) return <NotFound />;
  const { label, items } = branch;
  if (ramo === "legalita")
    return (
      <div ref={root} onClickCapture={remember} className="legal-c8">
        <PageMeta title="Legalità — a Lumera" path="/esplora/legalita"
          description="Confronta gli episodi della rassegna criminologica e consulta le informazioni disponibili sui controlli del Comune di Lamezia Terme." />
        <header className="c8-cover">
          <Link href="/esplora" onClickCapture={returnToList} aria-label="Torna a Esplora">
            <ArrowLeft size={17} aria-hidden /> Esplora
          </Link>
          <h1>Legalità<em aria-hidden>.</em></h1>
        </header>
        <Suspense fallback={<ListSkeleton label="Carico Cronaca e Presìdi…" rows={4} />}>
          <LegalitaC8 />
        </Suspense>
      </div>
    );
  if (ramo === "osservatorio")
    return (
      <div ref={root} onClickCapture={remember} className="lx lx-detail obs-page">
        <PageMeta
          title="Osservatorio — a Lumera"
          description="Cerca tra gli impegni del sindaco, i fascicoli civici, i risultati del Comune e gli indicatori del territorio di Lamezia Terme."
          path="/esplora/osservatorio"
        />
        <header className="lx-banner">
          {c && <div aria-hidden className="lx-art" style={art(c.index)} />}
          <Link href="/esplora" onClickCapture={returnToList} aria-label="Torna a Esplora">
            <ArrowLeft size={17} aria-hidden /> Esplora
          </Link>
          <h1>Osservatorio<em aria-hidden>.</em></h1>
        </header>
        <div>
          <Suspense fallback={<ListSkeleton label="Carico l’Osservatorio…" rows={7} />}>
            <Osservatorio />
          </Suspense>
          <nav aria-label="Accesso diretto agli strumenti">
            {items.map((item) => (
              <Link key={item.href} href={item.href}>{item.label}</Link>
            ))}
            <Link href="/opendata#ricerca">Turismo a Lamezia</Link>
          </nav>
        </div>
      </div>
    );
  if (ramo === "chi-governa")
    return (
      <div ref={root} onClickCapture={remember} className="lx lx-detail cg-page">
        <PageMeta
          title="Chi governa — a Lumera"
          description="Consiglio comunale e Giunta di Lamezia Terme. Esplora i seggi, cerca una delega e consulta le schede degli amministratori."
          path="/esplora/chi-governa"
        />
        <header className="cg-hero">
          <span className="cg-art" aria-hidden />
          <Link href="/esplora" onClickCapture={returnToList} aria-label="Torna a Esplora">
            <ArrowLeft size={17} aria-hidden /> Esplora
          </Link>
          <h1>Chi governa<em aria-hidden>.</em></h1>
        </header>
        <div className="cg-column">
          <Suspense fallback={<div className="cg-loading"><ListSkeleton label="Carico il Consiglio e le deleghe…" rows={4} /></div>}>
            <ChiGoverna query={value} setQuery={setValue} />
          </Suspense>
          <nav className="cg-paths" aria-label="Chi governa">
            {items.map(({ href, label }) => {
              const Icon = governmentIcons.get(href);
              return (
                <Link key={href} href={href} aria-label={label}>
                  {Icon && <Icon aria-hidden />}
                  <strong>{href === "/macchina-comunale" ? <>Personale<span> e assunzioni</span></> : label}</strong>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    );
  if (ramo === "decisioni")
    return (
      <div ref={root} onClickCapture={remember} className="lx lx-detail decision-calendar">
        <PageMeta
          title="Decisioni — a Lumera"
          description="Convocazioni e ordini del giorno del Consiglio comunale e delle commissioni di Lamezia Terme, delibere, Albo Pretorio e regolamenti."
          path="/esplora/decisioni"
        />
        <header className="dc-hero">
          <span className="dc-art" aria-hidden />
          <Link href="/esplora" onClickCapture={returnToList} aria-label="Torna a Esplora">
            <ArrowLeft size={17} aria-hidden /> Esplora
          </Link>
          <h1>Decisioni<em aria-hidden>.</em></h1>
        </header>
        <div className="dc-column">
          <Suspense
            fallback={
              <div className="dc-loading">
                <ListSkeleton label="Carico le convocazioni…" rows={3} />
              </div>
            }
          >
            <DecisionAgenda picked={value} onPick={setValue} />
          </Suspense>
          <nav className="lx-list dc-paths" aria-label="Decisioni">
            {items.map((item) => {
              const Icon = decisionIcons.get(item.href);
              return (
                <Link key={item.href} href={item.href}>
                  {Icon && <Icon aria-hidden />}
                  <strong>{item.label}</strong>
                  <ChevronRight size={16} aria-hidden />
                </Link>
              );
            })}
          </nav>
          <section className="dc-archive" aria-label="Dall’archivio delle sedute">
            <Link href="/convocazioni">Tutte le convocazioni <ArrowRight size={18} aria-hidden /></Link>
            <p>Possono mancare date o variazioni. Una convocazione non prova che la seduta si sia svolta.</p>
          </section>
        </div>
      </div>
    );
  if (ramo === "tradizioni")
    return (
      <div ref={root} onClickCapture={remember} className="lx lx-detail mem-page">
        <Memorie />
      </div>
    );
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
      <div ref={root} onClickCapture={remember} className="lx lx-detail">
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
            {ramo === "oggi" ? (
              <>
                Vivere <i>Lamezia</i>
              </>
            ) : (
              label
            )}
            <em aria-hidden="true">.</em>
          </h1>
        </header>
        <div>
          <Rows items={items} />

        </div>
      </div>
      <div className="civic-wrap branch-body" />
    </>
  );
}
