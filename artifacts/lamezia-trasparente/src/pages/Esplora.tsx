import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Info,
  Map as MapIcon,
} from "lucide-react";
import { Link, Redirect, useParams, useSearch } from "wouter";
import chiGoverna from "@/assets/raccolte/chi-governa.webp";
import dati from "@/assets/raccolte/dati.webp";
import decisioni from "@/assets/raccolte/decisioni.webp";
import legalita from "@/assets/raccolte/legalita.webp";
import mappe from "@/assets/raccolte/mappe.webp";
import partecipa from "@/assets/raccolte/partecipa.webp";
import spesa from "@/assets/raccolte/spesa.webp";
import tradizioni from "@/assets/raccolte/tradizioni.webp";
import { HomeAtlases } from "@/components/home/HomeAtlases";
import { usePaused } from "@/components/home/motion/clock";
import {
  ARCHIVE,
  ATLAS,
  DATA,
  DATA_CATALOG,
  findBranch,
  OBSERVATORY,
  PROJECT,
  type Branch,
} from "@/components/layout/branches";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { PageMeta } from "@/components/seo/PageMeta";
import { useFavorites } from "@/lib/favorites";
import NotFound from "./not-found";
import "./home.css";
import "./homeMotion.css";
import "./esplora.css";

const AccaddeOggi = lazy(() => import("@/components/calendar/AccaddeOggi"));
const BranchScene = lazy(() => import("@/components/home/BranchScene"));
const HomeSessions = lazy(() => import("./HomeSessions"));
const HomeContracts = lazy(async () => ({
  default: (await import("@/components/home/HomeContracts")).HomeContracts,
}));
const HomeVocabolario = lazy(async () => ({
  default: (await import("@/components/home/HomeVocabolario")).HomeVocabolario,
}));

/** Le raccolte che si aprono su una scena in movimento. */
const ANIMATED = new Set(["decisioni", "spesa"]);

const pictures: Record<string, string> = {
  decisioni,
  spesa,
  "chi-governa": chiGoverna,
  mappe,
  tradizioni,
  legalita,
  dati,
  partecipa,
};

const wideQuery = "(min-width: 64rem)";
function useWide() {
  return useSyncExternalStore(
    (update) => {
      const query = window.matchMedia(wideQuery);
      query.addEventListener("change", update);
      return () => query.removeEventListener("change", update);
    },
    () => window.matchMedia(wideQuery).matches,
    () => false,
  );
}

function Sections({ branch }: { branch: Branch }) {
  return (
    <ul className="branch-list">
      {branch.items.map(({ href, label, description }) => (
        <li key={href}>
          <Link href={href} className="civic-row">
            <span>
              <strong>{label}</strong>
              <small>{description}</small>
            </span>
            <ChevronRight size={19} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Preferiti is already available in the header of the archive.
const collections = ARCHIVE.map((branch) => ({
  ...branch,
  items: branch.items.filter(({ href }) => href !== "/preferiti"),
}));

/** Keep existing bookmarks when a collection gets its own destination. */
export function Esplora() {
  const wide = useWide();
  const favorites = useFavorites().length;
  const params = new URLSearchParams(useSearch());
  const asked = params.get("raccolta");
  const standalone = [ATLAS, DATA, OBSERVATORY].find(({ slug }) => slug === asked);
  if (standalone) {
    params.delete("raccolta");
    const query = params.toString();
    const target = standalone === DATA ? DATA_CATALOG : standalone.href;
    return <Redirect to={target + (query ? "?" + query : "") + window.location.hash} replace />;
  }
  const index = Math.max(
    0,
    ARCHIVE.findIndex(({ slug }) => slug === asked),
  );
  function open(next: number) {
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("raccolta", ARCHIVE[next].slug);
    else url.searchParams.delete("raccolta");
    window.history.replaceState(window.history.state, "", url);
  }
  return (
    <div className="explore">
      <div className="civic-wrap">
        <PageMeta
          title="Archivio — a Lumera"
          description="Atti e decisioni, spesa pubblica, amministratori, tradizioni e legalità a Lamezia Terme."
          path="/esplora"
        />
        <div className="explore-top">
          <h1 className="civic-title">Archivio</h1>
          <Link href="/preferiti">
            <Heart size={18} aria-hidden="true" />
            Preferiti
            {favorites > 0 && <span>{favorites}</span>}
          </Link>
        </div>
        {wide ? (
          <Shelf index={index} open={open} />
        ) : (
          <Carousel index={index} open={open} />
        )}
        <nav className="explore-more" aria-label="Tutto il sito">
          <Link href="/guida">
            <MapIcon size={19} aria-hidden="true" />
            Mappa del sito
          </Link>
          <Link href={PROJECT.href}>
            <Info size={19} aria-hidden="true" />
            {PROJECT.label}
          </Link>
        </nav>
      </div>
    </div>
  );
}

interface Choice {
  index: number;
  open: (index: number) => void;
}

/** On a phone one cover at a time, with its sections underneath. */
function Carousel({ index, open }: Choice) {
  const row = useRef<HTMLUListElement>(null);
  const start = useRef(index);
  const branch = collections[index];

  function bring(next: number, behavior: ScrollBehavior) {
    const list = row.current;
    const card = list?.children[next] as HTMLElement | undefined;
    if (!list || !card) return;
    const left = card.offsetLeft - (list.clientWidth - card.offsetWidth) / 2;
    if (list.scrollTo) list.scrollTo({ left, behavior });
    else list.scrollLeft = left;
  }
  // Coming back from a section, the shelf is where it was left.
  useEffect(() => bring(start.current, "instant"), []);

  function settle() {
    const list = row.current;
    if (!list) return;
    const middle = list.scrollLeft + list.clientWidth / 2;
    const distances = Array.from(list.children, (item) => {
      const card = item as HTMLElement;
      return Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle);
    });
    const next = distances.indexOf(Math.min(...distances));
    if (next !== index) open(next);
  }
  function move(step: number) {
    const next = index + step;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    open(next);
    bring(next, still ? "instant" : "smooth");
  }
  return (
    <>
      <ul ref={row} className="covers" aria-label="Raccolte dell’archivio" onScroll={settle}>
        {collections.map(({ slug, href, label, items }, position) => (
          <li key={slug}>
            <Link
              href={href}
              className="cover"
              aria-current={position === index ? "true" : undefined}
              data-ramo={slug}
              data-current={position === index || undefined}
            >
              <span>
                <strong>{label}</strong>
                <small>{items.length} sezioni</small>
              </span>
              <img
                src={pictures[slug]}
                width={640}
                height={560}
                alt=""
                loading={Math.abs(position - index) < 2 ? "eager" : "lazy"}
              />
            </Link>
          </li>
        ))}
      </ul>
      <div className="covers-move">
        <button
          type="button"
          aria-label="Raccolta precedente"
          disabled={index === 0}
          onClick={() => move(-1)}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <span aria-hidden="true">
          {collections.map(({ slug }, position) => (
            <i key={slug} data-current={position === index || undefined} />
          ))}
        </span>
        <button
          type="button"
          aria-label="Raccolta successiva"
          disabled={index === ARCHIVE.length - 1}
          onClick={() => move(1)}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
      <section aria-labelledby="raccolta">
        <h2 id="raccolta" aria-live="polite">
          {branch.label}
        </h2>
        <ul>
          {branch.items.map(({ href, label, description }) => (
            <li key={href}>
              <Link href={href} className="civic-row">
                <span>
                  <strong>{label}</strong>
                  <small>{description}</small>
                </span>
                <ChevronRight size={19} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** On a wide screen the collections stand side by side and one is open. */
function Shelf({ index, open }: Choice) {
  return (
    <div className="shelf">
      {collections.map(({ slug, href, label, items }, position) => {
        const current = position === index;
        return (
          <section
            key={slug}
            className="book"
            data-ramo={slug}
            data-open={current || undefined}
            aria-labelledby={`libro-${slug}`}
          >
            <h2>
              <button
                type="button"
                id={`libro-${slug}`}
                aria-expanded={current}
                onClick={() => open(position)}
              >
                {label}
              </button>
            </h2>
            {current && (
              <>
                <ul>
                  {items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href}>
                        <strong>{item.label}</strong>
                        <small>{item.description}</small>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={href}
                  className="book-cover"
                  aria-label={`Apri ${label}`}
                >
                  <img src={pictures[slug]} width={640} height={560} alt="" />
                  <ArrowRight size={22} aria-hidden="true" />
                </Link>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}

/** What a collection adds to its list, already seen on the old home. */
function Extra({ slug }: { slug: string }) {
  if (slug === "decisioni")
    return (
      <Suspense fallback={<ListSkeleton label="Carico le sedute…" />}>
        <div className="branch-extra civic-bulletin">
          <HomeSessions />
        </div>
      </Suspense>
    );
  if (slug === "spesa")
    return (
      <Suspense fallback={<ListSkeleton label="Carico i contratti…" />}>
        <div className="branch-extra civic-bulletin">
          <HomeContracts />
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

/** `/esplora/:ramo`: the page of one collection. */
export function Raccolta() {
  const { ramo = "" } = useParams<{ ramo: string }>();
  const branch = findBranch(ramo);
  const moving = !usePaused();
  if (!branch || branch.href === "/") return <NotFound />;
  const { slug, href, items } = branch;
  const label = branch === DATA ? "Guida ai dati" : branch.label;
  const picture = pictures[slug];
  const names = items.map((item) => item.label).join(", ");
  return (
    <div data-motion={moving || undefined}>
      <PageMeta
        title={`${label} — a Lumera`}
        description={`${label} a Lamezia Terme: ${names}.`}
        path={href}
      />
      <header className="branch-head" data-ramo={slug}>
        <div className="civic-wrap">
          <div>
            {(ARCHIVE.includes(branch) || branch === PROJECT) && (
              <Link
                href={branch === PROJECT ? "/esplora" : "/esplora?raccolta=" + slug}
                className="branch-back"
              >
                <ChevronLeft size={19} aria-hidden="true" />
                Archivio
              </Link>
            )}
            <h1>{label}</h1>
            {slug === OBSERVATORY.slug && (
              <p>Ricerche e verifiche su Lamezia Terme, con dati, fonti e metodi.</p>
            )}
          </div>
          {ANIMATED.has(slug) ? (
            <Suspense fallback={<div className="home-scene" />}>
              <BranchScene slug={slug} />
            </Suspense>
          ) : (
            picture && <img src={picture} width={640} height={560} alt="" />
          )}
        </div>
      </header>
      <div className="civic-wrap branch-body">
        {branch === OBSERVATORY && (
          <Link href="/opendata#ricerca" className="civic-row">
            <span>
              <strong>Turismo a Lamezia</strong>
              <small>Arrivi e pernottamenti mese per mese, con i dati da scaricare</small>
            </span>
            <ChevronRight size={19} aria-hidden="true" />
          </Link>
        )}
        {branch === ATLAS ? <HomeAtlases /> : <Sections branch={branch} />}
        <Extra slug={slug} />
      </div>
    </div>
  );
}
