import { useEffect, useRef, useState } from "react";
import { useLocation, useSearch } from "wouter";
import {
  ArrowUpRight,
  BookA,
  ChevronLeft,
  ChevronRight,
  List,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { localities } from "@/data/vocabolario";
import hill from "@/assets/vocabolario.webp";
import {
  poems,
  scopes,
  searchPoems,
  signatures,
  type Poem,
} from "@/data/poesie";
import { nameOf, wordById } from "@/lib/vocabolario";
import { SaveButton } from "@/components/favorites/SaveButton";
import "./poesie.css";

const unsigned = "Firma non indicata";
const areaLabel = (area: Poem["area"]) =>
  area === "lametino" ? "Lametino · area generica" : nameOf(area);

function Reading({ poem }: { poem: Poem }) {
  return (
    <div className="po-page">
      {poem.area === "lametino" ? (
        <p className="po-label">{areaLabel(poem.area)}</p>
      ) : (
        <a
          className="po-label inline-flex min-h-11 items-center gap-1"
          href={"/atlante-territoriale/?luogo=" + encodeURIComponent(localities[poem.area].atlas)}
          aria-label={nameOf(poem.area) + " nell’Atlante"}
        >
          <MapPin size={15} aria-hidden /> {nameOf(poem.area)}
        </a>
      )}
      <h2>{poem.title}</h2>
      <p className="po-sign">{poem.author ?? unsigned}</p>
      <SaveButton item={`p.${poem.id}`} />
      {poem.excerpt && (
        <blockquote cite={poem.url} aria-label="Estratto" lang="it-x-lametino">
          {poem.excerpt}
        </blockquote>
      )}
      <p className="po-note">{poem.note}</p>
      {poem.caution && <p className="po-credit">{poem.caution}</p>}
      <a
        className="po-source"
        href={poem.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        Leggi nella fonte <ArrowUpRight size={17} aria-hidden />
      </a>
      <p className="po-credit">{poem.credit}</p>
      {poem.author && poems.some((other) => other.id !== poem.id && other.author === poem.author) && (
        <a
          className="po-all inline-flex min-h-11 items-center text-sm font-semibold"
          href={"/poesie/?firma=" + encodeURIComponent(poem.author) + "&testo=" + encodeURIComponent(poem.id)}
        >
          Sfoglia le poesie di {poem.author} →
        </a>
      )}
      <section>
        <h3 className="po-label">
          {poem.dictionary ? "Parole del testo" : "Rimandi al Vocabolario"}
        </h3>
        <div className="po-words">
          {poem.words.slice(0, 4).map((id) => {
            const word = wordById.get(id)!;
            return (
              <a key={id} href={"/vocabolario/?voce=" + encodeURIComponent(id)}>
                <b>{word.lemma}</b> {word.italian}
              </a>
            );
          })}
          {poem.dictionary && (
            <a
              className="po-all"
              href={"/vocabolario/?testo=" + encodeURIComponent(poem.id)}
            >
              Tutte le voci ({poem.words.length}) →
            </a>
          )}
        </div>
        {!!poem.comparisons?.length && (
          <details>
            <summary className="po-label cursor-pointer">Per confronto</summary>
            <div className="po-words">
              {poem.comparisons.map((id) => {
                const word = wordById.get(id)!;
                return (
                  <a key={id} href={"/vocabolario/?voce=" + encodeURIComponent(id)}>
                    <b>{word.lemma}</b> {word.italian}
                  </a>
                );
              })}
            </div>
          </details>
        )}
        <a className="po-credit inline-flex min-h-11 items-center underline" href="/vocabolario/?vista=proverbi">
          Proverbi del Lametino
        </a>
      </section>
    </div>
  );
}

export function Poesie() {
  const [path, navigate] = useLocation();
  const params = new URLSearchParams(useSearch());
  const query = params.get("q") ?? "";
  const author = params.get("firma") ?? "";
  const area = params.get("area") ?? "";
  const requestedId = params.get("testo");
  const requested = requestedId === "passata" ? "vita-passata" : requestedId;
  const results = searchPoems(query, author, area);
  const position = requested ? results.findIndex((p) => p.id === requested) : 0;
  const active = results[position];
  const [expanded, setExpanded] = useState(false);
  const index = useRef<HTMLDivElement>(null);
  const reader = useRef<HTMLElement>(null);

  useEffect(() => {
    const list = index.current;
    const row = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (
      list &&
      row &&
      (row.offsetTop < list.scrollTop ||
        row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)
    ) {
      list.scrollTop = row.offsetTop - list.clientHeight / 3;
    }
  }, [active, expanded]);

  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("testo");
    if (value) next.set(key, value);
    else next.delete(key);
    navigate(path + (next.size ? "?" + next : ""), { replace: key === "q" });
    setExpanded(true);
  }
  function select(poem: Poem, fromIndex = false) {
    const next = new URLSearchParams(params);
    next.set("testo", poem.id);
    navigate(path + "?" + next);
    setExpanded(false);
    if (fromIndex)
      requestAnimationFrame(() => {
        reader.current?.focus({ preventScroll: true });
        reader.current?.scrollIntoView?.({ block: "start" });
      });
  }
  function reset() {
    navigate(path);
    setExpanded(false);
  }
  return (
    <div className="poetry">
      <div className="civic-wrap">
        <header className="po-head">
          <div>
            <p className="po-label">
              Antologia dialettale · {poems.length} poesie
            </p>
            <h1>
              Le poesie <em>del Lametino</em>
            </h1>
            <a href="/grammatica/">Manuale di grammatica →</a>{" "}
            <a href="/vocabolario/">
              <BookA size={16} aria-hidden /> Vocabolario lametino
            </a>
          </div>
          <img src={hill} width="1380" height="460" alt="" />
        </header>
        <div className="po-spread">
          <div className="po-catalog">
            <div className="po-search">
              <Search size={18} aria-hidden />
              <input
                type="search"
                aria-label="Cerca nelle poesie"
                placeholder="Titolo, autore o parola"
                value={query}
                onChange={(e) => change("q", e.target.value)}
              />
            </div>
            <div className="po-filters">
              <select
                aria-label="Firma"
                value={author}
                onChange={(e) => change("firma", e.target.value)}
              >
                <option value="">Tutte le firme</option>
                {signatures.map((s) => (
                  <option key={s}>{s}</option>
                ))}
                <option value="-">{unsigned}</option>
              </select>
              <select
                aria-label="Area documentata"
                value={area}
                onChange={(e) => change("area", e.target.value)}
              >
                <option value="">Tutte le aree</option>
                {scopes.map((a) => (
                  <option key={a} value={a}>
                    {areaLabel(a)}
                  </option>
                ))}
              </select>
            </div>
            <div className="po-controls">
              <button
                type="button"
                className="po-toggle"
                aria-expanded={expanded}
                aria-controls="po-index"
                onClick={() => setExpanded(!expanded)}
              >
                <List size={17} aria-hidden />{" "}
                {expanded ? "Chiudi indice" : "Indice"}
              </button>
              <span role="status">
                {results.length} {results.length === 1 ? "poesia" : "poesie"}
              </span>
              {(query || author || area) && (
                <button onClick={reset}>
                  <X size={14} aria-hidden /> Azzera
                </button>
              )}
            </div>
            <div
              ref={index}
              id="po-index"
              className="po-index"
              data-expanded={expanded}
            >
              {results.map((poem, i) => (
                <button
                  key={poem.id}
                  aria-current={active === poem ? "true" : undefined}
                  onClick={() => select(poem, true)}
                >
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <strong>{poem.title}</strong>
                    <small>{poem.author ?? unsigned}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>
          {active ? (
            <article ref={reader} tabIndex={-1} aria-label="Lettura">
              <div className="po-turn">
                <button
                  aria-label="Poesia precedente"
                  disabled={position === 0}
                  onClick={() => select(results[position - 1])}
                >
                  <ChevronLeft aria-hidden size={21} />
                </button>
                <span aria-live="polite">
                  <span className="sr-only">{active.title} · </span>
                  {position + 1} / {results.length}
                </span>
                <button
                  aria-label="Poesia successiva"
                  disabled={position === results.length - 1}
                  onClick={() => select(results[position + 1])}
                >
                  <ChevronRight aria-hidden size={21} />
                </button>
              </div>
              <Reading poem={active} />
            </article>
          ) : (
            <div className="po-empty">
              <p>
                {requested
                  ? "Poesia non trovata nella selezione."
                  : "Nessuna poesia trovata."}
              </p>
              <button onClick={reset}>Mostra tutte le poesie</button>
            </div>
          )}
        </div>
        <details>
          <summary>Fonti e criteri di lettura</summary>
          <p>
            La raccolta è parziale. Le citazioni conservano la grafia delle
            fonti. Per leggere il testo nel suo contesto, apri la fonte e cerca
            il titolo o la pagina indicata.
          </p>
          <p>
            L’area indica l’ambito documentato per i versi. «Lametino» raccoglie
            i casi senza una localizzazione più precisa. Le firme seguono le
            pubblicazioni, anche quando i nomi si somigliano.
          </p>
          <p>
            Le parole del testo hanno un riscontro nel Vocabolario. Gli altri
            rimandi suggeriscono confronti con voci documentate altrove.
          </p>
        </details>
      </div>
    </div>
  );
}
