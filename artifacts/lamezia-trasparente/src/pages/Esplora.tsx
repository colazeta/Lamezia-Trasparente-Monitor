import { lazy, Suspense } from "react";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import "./home.css";
import "./homeMotion.css";
import "./obs/layout.css";
import type { CSSProperties } from "react";
import { useListReturn } from "@/components/layout/useListReturn";
import { Link, Redirect, useParams, useSearch } from "wouter";
import {
  ArrowRight, ChevronRight, GitBranch, Heart, Search,
} from "lucide-react";
import {
  findBranch,
  type BranchItem,
} from "@/components/layout/branches";
import NotFound from "./not-found";
import { collections, groups, matches } from "./exploreIndex";
import "./illustratedIndex.css";
import "./spesa.css";
import "./chiGoverna.css";
import { Memorie } from "./Memorie";
import { Opening, Paths, type Path } from "./Opening";
import chiGoverna from "@/assets/raccolte/chi-governa-emiciclo.webp";
import osservatorio from "./obs/telescope.webp";
import spesa from "@/assets/raccolte/spesa-laterale.webp";
import atlante from "@/assets/raccolte/atlante-golfo.webp";
import dati from "@/assets/raccolte/dati-grafico.webp";
import decisioni from "@/assets/raccolte/decisioni-calendario.webp";
import legalita from "@/assets/raccolte/legalita-edicola.webp";
import memorie from "@/assets/raccolte/memorie-vicolo.webp";
import partecipa from "@/assets/raccolte/partecipa-assemblea.webp";
import progetto from "@/assets/raccolte/progetto-lumera.webp";
import vivere from "@/assets/raccolte/vivere-piazza.webp";

const Osservatorio = lazy(() => import("./obs/Osservatorio"));
const ChiGoverna = lazy(() => import("./ChiGoverna"));
const DecisionAgenda = lazy(() => import("./DecisionAgenda"));
const AtlanteUnico = lazy(() => import("./atlante/AtlanteUnico"));
const CityAgenda = lazy(() => import("./openings/CityAgenda"));
const CityNote = lazy(() => import("./openings/CityNote"));
const CityNumbers = lazy(() => import("./openings/CityNumbers"));
const LatestNews = lazy(() => import("./openings/LatestNews"));
const LegalityPreview = lazy(() => import("./openings/LegalityPreview"));
const LatestProposals = lazy(() => import("./openings/LatestProposals"));
const HomeContracts = lazy(async () => ({
  default: (await import("@/components/home/HomeContracts")).HomeContracts,
}));

const participate: BranchItem = {
  href: "/esplora/partecipa",
  label: "Partecipa",
  description: "Segnalazioni, richieste di documenti e proposte",
};
function art(i: number): CSSProperties {
  const stops = [0, 50, 100];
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
      <label className="lx-search civic-search">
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
        <>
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
          <Rows items={[participate]} />
        </>
      )}
    </div>
  );
}
const Waiting = ({ label }: { label: string }) => (
  <div className="ap-loading">
    <ListSkeleton label={label} rows={3} />
  </div>
);
/** Dove il nome basta, le strade restano senza descrizione. */
const bare = (items: readonly BranchItem[]): Path[] => items.map(({ href, label }) => ({ href, label }));
const described = (items: readonly BranchItem[]): Path[] =>
  items.map(({ href, label, description }) => ({ href, label, note: description }));

export function Raccolta() {
  const list = useListReturn();
  const { value, setValue } = list;
  const { ramo = "" } = useParams<{ ramo: string }>();
  const c = collections.find((b) => b.slug === ramo);
  const branch = c ?? findBranch(ramo);
  if (!branch) return <NotFound />;
  const { label, items } = branch;
  if (ramo === "osservatorio")
    return (
      <Opening
        list={list}
        slug={ramo}
        title={label}
        description="Cerca tra gli impegni del sindaco, i fascicoli civici, i risultati del Comune e gli indicatori del territorio di Lamezia Terme."
        heading={label}
        poster={osservatorio}
        night="193 100% 10%"
        focus="50%"
        scale={0.77}
        className="obs-page"
      >
        <Suspense fallback={<ListSkeleton label="Carico l’Osservatorio…" rows={7} />}>
          <Osservatorio />
        </Suspense>
        <Paths
          label="Accesso diretto agli strumenti"
          items={[...bare(items), { href: "/opendata#ricerca", label: "Turismo a Lamezia" }]}
        />
      </Opening>
    );
  if (ramo === "chi-governa")
    return (
      <Opening
        list={list}
        slug={ramo}
        title={label}
        description="Consiglio comunale e Giunta di Lamezia Terme. Esplora i seggi, cerca una delega e consulta le schede degli amministratori."
        heading={label}
        poster={chiGoverna}
        night="227 76% 10%"
        focus="52%"
        scale={0.86}
        className="cg-page"
      >
        <Suspense fallback={<div className="cg-loading"><ListSkeleton label="Carico il Consiglio e le deleghe…" rows={4} /></div>}>
          <ChiGoverna query={value} setQuery={setValue} />
        </Suspense>
        <Paths label={label} items={bare(items)} />
      </Opening>
    );
  if (ramo === "decisioni")
    return (
      <Opening
        list={list}
        slug={ramo}
        title={label}
        description="Convocazioni e ordini del giorno del Consiglio comunale e delle commissioni di Lamezia Terme, delibere, Albo Pretorio e regolamenti."
        heading={label}
        poster={decisioni}
        night="218 88% 11%"
        focus="46%"
      >
        <Suspense fallback={<Waiting label="Carico le convocazioni…" />}>
          <DecisionAgenda picked={value} onPick={setValue} />
        </Suspense>
        <Paths label={label} items={bare(items)} />
        <section className="ap-archive" aria-label="Dall’archivio delle sedute">
          <Link href="/convocazioni">Tutte le convocazioni <ArrowRight size={18} aria-hidden /></Link>
          <p>Possono mancare date o variazioni. Una convocazione non prova che la seduta si sia svolta.</p>
        </section>
      </Opening>
    );
  if (ramo === "oggi")
    return (
      <Opening
        list={list}
        slug={ramo}
        title="Vivere Lamezia"
        description="Gli eventi dei prossimi giorni a Lamezia Terme, gli avvisi del Comune, il tempo che fa di solito e gli enti del Terzo settore."
        heading={<>Vivere <i>Lamezia</i></>}
        poster={vivere}
        focus="58%"
      >
        <Suspense fallback={<Waiting label="Carico gli eventi…" />}>
          <CityAgenda picked={value} onPick={setValue} />
        </Suspense>
        <Paths
          label="Vivere Lamezia"
          items={items.map(({ href, label, description }) =>
            href === "/vivere-lamezia"
              ? { href, label: "Agenda", note: description }
              : { href, label, note: <Suspense fallback={description}><CityNote of={href} /></Suspense> },
          )}
        />
        <p className="ap-note">Orari e costi possono cambiare: verifica con chi organizza.</p>
      </Opening>
    );
  if (ramo === "tradizioni")
    return (
      <Opening
        list={list}
        slug={ramo}
        title="Memorie di Lamezia"
        description="Parole del dialetto, poesie, leggende, sapori e storia di Lamezia Terme. Tre letture al giorno e le raccolte della città."
        heading={<>Memorie <i>di Lamezia</i></>}
        poster={memorie}
        night="24 45% 11%"
        focus="44%"
      >
        <Memorie />
      </Opening>
    );
  if (ramo === "mappe")
    return (
      <Opening
        list={list}
        slug={ramo}
        title={label}
        description="Una sola mappa di Lamezia Terme per residenti, case, ambiente, mobilità, incidenti, luce, atti, cronaca ed elezioni, con la distribuzione di ogni dato."
        heading={label}
        poster={atlante}
        focus="80%"
        anchor="100%"
      >
        <Suspense fallback={<Waiting label="Carico l’Atlante…" />}>
          <AtlanteUnico />
        </Suspense>
        <section aria-labelledby="approfondimenti" style={{ marginTop: "2rem" }}>
          <div className="ap-top">
            <h2 id="approfondimenti">Approfondimenti</h2>
          </div>
          <Paths label={label} items={bare(items)} />
        </section>
      </Opening>
    );
  if (ramo === "dati")
    return (
      <Opening
        list={list}
        slug={ramo}
        title={label}
        description="Residenti, passeggeri dell’aeroporto e clima di Lamezia Terme, con il catalogo dei dati aperti, le fonti, i feed e le API."
        heading={label}
        poster={dati}
        focus="78%"
        anchor="100%"
      >
        <Suspense fallback={<Waiting label="Carico i numeri…" />}>
          <CityNumbers picked={value} onPick={setValue} />
        </Suspense>
        <Paths
          label={label}
          items={bare(items).map((item) => (item.href === "/opendata" ? { ...item, label: "Dati aperti" } : item))}
        />
      </Opening>
    );
  if (ramo === "partecipa")
    return (
      <Opening
        list={list}
        slug={ramo}
        title={label}
        description="Prepara una segnalazione o una richiesta di accesso civico, leggi le proposte civiche di Lamezia Terme e a che punto sono."
        heading={label}
        poster={partecipa}
        night="223 70% 12%"
        focus="52%"
      >
        <Suspense fallback={<Waiting label="Carico le proposte…" />}>
          <LatestProposals />
        </Suspense>
        <Link className="ap-more" href="/proposte-civiche">
          Leggi tutte le proposte <ArrowRight size={18} aria-hidden />
        </Link>
        <Paths label={label} items={described(items.filter((item) => item.href !== "/proposte-civiche"))} />
      </Opening>
    );
  if (ramo === "progetto")
    return (
      <Opening
        list={list}
        slug={ramo}
        title={label}
        description="’a Lumera, progetto civico indipendente su Lamezia Terme: chi siamo, contatti, note legali, mappa del sito e novità."
        heading={label}
        poster={progetto}
        night="222 80% 9%"
        focus="62%"
      >
        <Suspense fallback={<Waiting label="Carico le novità…" />}>
          <LatestNews />
        </Suspense>
        <Link className="ap-more" href="/novita">
          Tutte le novità <ArrowRight size={18} aria-hidden />
        </Link>
        <Paths label={label} items={bare(items.filter((item) => item.href !== "/novita"))} />
      </Opening>
    );
  if (ramo === "legalita")
    return (
      <Opening
        list={list}
        slug={ramo}
        title={label}
        description="Confronta gli episodi della rassegna di cronaca e consulta le informazioni disponibili sui controlli del Comune di Lamezia Terme."
        heading={label}
        poster={legalita}
        focus="62%"
      >
        <Suspense fallback={<Waiting label="Carico Cronaca e Presìdi…" />}>
          <LegalityPreview />
        </Suspense>
        <Paths label={label} items={bare(items)} />
      </Opening>
    );
  if (ramo === "spesa")
    return (
      <Opening
        list={list}
        slug={ramo}
        title="Spesa pubblica"
        description={"Spesa pubblica a Lamezia Terme. " + items.map((i) => i.label).join(", ")}
        heading={<>Spesa <i>pubblica</i></>}
        poster={spesa}
        focus="42%"
        className="spesa-page"
      >
        <nav className="spesa-doors" aria-label="Spesa pubblica">
          {items.map((item, index) => (
            <Link key={item.href} href={item.href}>
              <span aria-hidden className="spesa-stamp">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>
              <ChevronRight size={16} aria-hidden />
            </Link>
          ))}
        </nav>
        <Suspense fallback={<ListSkeleton label="Carico i contratti…" rows={3} />}>
          <HomeContracts />
        </Suspense>
      </Opening>
    );
  return <NotFound />;
}
