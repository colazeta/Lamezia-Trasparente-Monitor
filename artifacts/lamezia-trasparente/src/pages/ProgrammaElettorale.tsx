import { useMemo, useRef, useState, type MouseEvent } from "react";
import { Link, useSearchParams } from "wouter";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Search,
} from "lucide-react";
import { programmaMandato, proposteMandato } from "@/data/programmaMandato";
import { lineeMandato } from "@/data/programmaLinee";
import { schemaDup, ultimaRicognizione } from "@/data/programmaRiscontri";
import { Fiamma } from "./programma/Fiamma";
import { data, Scheda } from "./programma/Scheda";
import {
  esportaCsv,
  haPasso,
  luce,
  passi,
  perConcretezza,
  percorso,
  type Voce,
} from "./programma/passi";
import "./programmaElettorale.css";

export const propostaById = new Map(proposteMandato.map((p) => [p.id, p]));
const pageSize = 12;
const normalize = (s: string) =>
  s.toLocaleLowerCase("it").normalize("NFD").replace(/\p{M}/gu, "");
const fuori = { target: "_blank", rel: "noopener noreferrer" };

function scarica(voci: Voce[]) {
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + esportaCsv(voci)], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "programma-sindaco-lamezia.csv";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Gli atti e i risultati più recenti, una volta per proposta. */
function ultimiPassi(voci: Voce[]) {
  const viste = new Set<string>();
  return voci
    .flatMap((voce) =>
      percorso(voce)
        .filter((t) => t.passo === "atto" || t.passo === "risultato")
        .map((tappa) => ({ voce, tappa })),
    )
    .sort((a, b) => b.tappa.data.localeCompare(a.tappa.data))
    .filter(({ voce: { proposal: p } }) => {
      const nuova = !viste.has(p.id);
      viste.add(p.id);
      return nuova;
    })
    .slice(0, 3);
}

export function ProgrammaElettorale({ records }: { records: Voce[] }) {
  const [params, setParams] = useSearchParams();
  const [limit, setLimit] = useState(pageSize);
  const input = useRef<HTMLInputElement>(null);
  const elenco = useRef<HTMLDivElement>(null);
  const temi = useMemo(() => {
    const mappa = new Map<string, Voce[]>();
    for (const voce of records) {
      const gruppo = mappa.get(voce.proposal.tema) ?? [];
      gruppo.push(voce);
      mappa.set(voce.proposal.tema, gruppo);
    }
    return [...mappa].map(
      ([nome, voci]) => [nome, perConcretezza(voci)] as const,
    );
  }, [records]);
  const ordinate = useMemo(() => perConcretezza(records), [records]);
  const recenti = useMemo(() => ultimiPassi(records), [records]);

  const scelta = params.get("proposta");
  const tema = scelta ? "" : params.get("tema") || "";
  const query = scelta ? "" : params.get("q") || "";
  const filtro = scelta
    ? undefined
    : passi.find((f) => f.key === params.get("riscontro"));
  const terms = normalize(query.trim()).split(/\s+/);
  const trovate = ordinate.filter(({ proposal: p, acts }) => {
    if (scelta) return p.id === scelta;
    if (tema && tema !== p.tema) return false;
    const testo = normalize(
      [
        p.titolo,
        p.azione,
        p.tema,
        p.luogo,
        p.scadenza,
        p.riferimento,
        ...acts.flatMap((a) => [a.title, a.technicalComment]),
      ].join(" "),
    );
    return terms.every((t) => testo.includes(t));
  });
  const mostrate = filtro
    ? trovate.filter((voce) => haPasso(voce, filtro.key))
    : trovate;

  function filtra(key?: string, value?: string) {
    const next = new URLSearchParams(params);
    next.delete("proposta");
    if (!key || scelta)
      for (const k of ["q", "tema", "riscontro"]) next.delete(k);
    if (key) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
    setLimit(pageSize);
    if (!key) input.current?.focus();
  }
  function vai() {
    elenco.current?.scrollIntoView?.({ block: "start" });
  }
  // Con il mouse ogni luce apre la sua proposta. Al tocco vale tutta la riga.
  function apriTema(event: MouseEvent, nome: string) {
    const id = (event.target as Element)
      .closest?.("[data-id]")
      ?.getAttribute("data-id");
    if (id && window.matchMedia?.("(hover: hover)").matches)
      setParams(new URLSearchParams({ proposta: id }));
    else {
      filtra("tema", tema === nome ? "" : nome);
      vai();
    }
  }

  return (
    <div className="pl-page">
      {scelta ? (
        <header className="pl-single">
          <Link href="/promessometro">
            <ArrowLeft size={17} aria-hidden />
            Tutte le proposte
          </Link>
          <h1>Programma del sindaco</h1>
        </header>
      ) : (
        <header className="pl-hero">
          <div className="pl-intro">
            <h1>
              Programma <em>del sindaco</em>
            </h1>
            <p className="pl-who">
              Mario Murone e liste collegate · Elezioni comunali 2025
            </p>
            <p>
              Ogni luce è una proposta. Più è viva, più è concreto il documento
              trovato.
            </p>
          </div>
          <div className="pl-legend">
            <div role="group" aria-label="Filtra per riscontro">
              {passi.map(({ key, filtro: nome }) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filtro?.key === key}
                  onClick={() => {
                    filtra("riscontro", filtro?.key === key ? "" : key);
                    vai();
                  }}
                >
                  <Fiamma passo={key} />
                  <b>{trovate.filter((voce) => haPasso(voce, key)).length}</b>
                  <span>{nome}</span>
                </button>
              ))}
            </div>
            <p>
              Una luce spenta non è una promessa mancata: il documento può
              esserci e non essere ancora qui.
            </p>
          </div>
          <div
            className="pl-field"
            role="group"
            aria-label="Temi del programma"
          >
            {temi.map(([nome, voci], riga) => (
              <button
                key={nome}
                type="button"
                aria-pressed={tema === nome}
                aria-label={`${nome}, ${voci.length} proposte`}
                onClick={(event) => apriTema(event, nome)}
              >
                <span>{nome}</span>
                <span className="pl-lamps">
                  {voci.map((voce, i) => (
                    <span key={voce.proposal.id} title={voce.proposal.titolo}>
                      <Fiamma
                        passo={luce(voce)}
                        data-id={voce.proposal.id}
                        data-off={!!filtro && !haPasso(voce, filtro.key)}
                        style={{ animationDelay: `${riga * 55 + i * 35}ms` }}
                      />
                    </span>
                  ))}
                </span>
              </button>
            ))}
          </div>
        </header>
      )}

      {!scelta && !tema && !query && !filtro && (
        <section className="pl-recent" aria-labelledby="ultimi-passi">
          <h2 id="ultimi-passi">Ultimi passi</h2>
          <ol>
            {recenti.map(({ voce: { proposal: p }, tappa }) => (
              <li key={p.id}>
                <Link
                  href={"/promessometro?proposta=" + encodeURIComponent(p.id)}
                >
                  <Fiamma passo={tappa.passo} />
                  <time dateTime={tappa.data}>{data(tappa.data)}</time>
                  <strong>{p.titolo}</strong>
                  <span>{tappa.nota}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section
        className="pl-list"
        aria-labelledby="programma-proposte"
        ref={elenco}
      >
        <h2 id="programma-proposte" className={scelta ? "sr-only" : undefined}>
          Le proposte
        </h2>
        {!scelta && (
          <div role="search" aria-label="Filtra le proposte">
            <label>
              <Search size={18} aria-hidden />
              <input
                ref={input}
                type="search"
                aria-label="Cerca nel programma"
                placeholder="Cerca una proposta o un luogo"
                value={query}
                onChange={(e) => filtra("q", e.target.value)}
              />
            </label>
            <select
              aria-label="Tema del programma"
              value={tema}
              onChange={(e) => filtra("tema", e.target.value)}
            >
              <option value="">Tutti i temi</option>
              {temi.map(([nome, voci]) => (
                <option key={nome} value={nome}>
                  {nome} ({voci.length})
                </option>
              ))}
            </select>
          </div>
        )}
        <div className={scelta ? "sr-only" : "pl-count"}>
          <p>
            <span role="status">
              {mostrate.length === 1
                ? "1 proposta"
                : mostrate.length + " proposte"}
              {tema && " · " + tema}
              {filtro && " · " + filtro.filtro}
            </span>
            {!scelta && mostrate.length > 1 && (
              <span> · prima i documenti più concreti</span>
            )}
          </p>
          {(query || tema || filtro) && (
            <button type="button" onClick={() => filtra()}>
              Azzera filtri
            </button>
          )}
        </div>
        {!mostrate.length && (
          <p className="pl-empty">
            {scelta
              ? "Questa proposta non è presente nel programma."
              : "Nessuna corrispondenza. Prova con un altro luogo o cambia tema."}
          </p>
        )}
        {mostrate.slice(0, limit).map((voce) => (
          <Scheda
            key={(scelta ? "sola" : "elenco") + voce.proposal.id}
            voce={voce}
            tema={!tema}
            aperta={!!scelta}
          />
        ))}
        {mostrate.length > limit && (
          <button
            type="button"
            className="pl-more"
            onClick={() => setLimit((n) => n + pageSize * 2)}
          >
            Mostra altre proposte ({mostrate.length - limit})
            <ChevronDown size={18} aria-hidden />
          </button>
        )}
      </section>

      <footer className="pl-foot">
        <nav aria-label="Documenti del programma">
          <a href={programmaMandato.pdf} {...fuori}>
            Programma elettorale · PDF
            <ArrowUpRight size={16} aria-hidden />
          </a>
          <a href={lineeMandato.pdf} {...fuori}>
            Linee di mandato · PDF
            <ArrowUpRight size={16} aria-hidden />
          </a>
          <button type="button" onClick={() => scarica(mostrate)}>
            Scarica i dati · CSV
            <ArrowDownToLine size={16} aria-hidden />
          </button>
          <Link href="/proposte-civiche">
            Proposte dei cittadini
            <ArrowRight size={16} aria-hidden />
          </Link>
        </nav>
        <details>
          <summary>
            Fonti e metodo
            <ChevronDown size={18} aria-hidden />
          </summary>
          <p>{programmaMandato.metodo}</p>
          <p>
            <strong>Nelle linee di mandato</strong>: la proposta torna nel
            documento che il Consiglio comunale ha approvato il{" "}
            <a href={lineeMandato.cronaca} {...fuori}>
              9 settembre 2025
            </a>
            . Leggiamo la copia pubblicata dal Lametino.{" "}
            <strong>Se ne parla</strong>: ci sono discussioni pubbliche,
            dichiarazioni o documenti di programmazione.{" "}
            <strong>Con atti</strong>: c’è un provvedimento, un avviso o un
            contratto specifico. <strong>Con risultati</strong>: una fonte
            attesta un fatto osservabile, anche parziale.
          </p>
          <p>
            La luce mostra il documento più concreto. Una proposta può averne
            più di uno e comparire in più filtri. Nessun passo dimostra gli
            altri. Le luci non misurano la quota di promesse mantenute e non
            assegnano meriti o responsabilità. Alcuni interventi risalgono a
            mandati precedenti.
          </p>
          <p>
            Ultima ricognizione del{" "}
            <time dateTime={ultimaRicognizione}>
              {data(ultimaRicognizione)}
            </time>
            . Il lavoro è redazionale e parziale. L’Albo letto finora copre
            soprattutto l’estate 2026. Lo{" "}
            <a href={schemaDup.pubblicazione} {...fuori}>
              schema di Documento unico di programmazione 2026–2028
            </a>{" "}
            porta la data della delibera di Giunta 65 del 27 febbraio 2026. Il
            Consiglio lo ha approvato il 15 aprile con la delibera 35.
          </p>
          <p>
            Il programma è nella{" "}
            <a href={programmaMandato.paginaComune} {...fuori}>
              pubblicazione del Comune del 29 aprile 2025
            </a>
            . Per cercare altri atti puoi partire da{" "}
            <Link href="/delibere">Delibere</Link>,{" "}
            <Link href="/albo/">Albo</Link>,{" "}
            <Link href="/contratti">Contratti</Link> e{" "}
            <Link href="/pnrr">PNRR</Link>.{" "}
            <Link href="/metodologia">Metodologia</Link>
          </p>
        </details>
      </footer>
    </div>
  );
}
