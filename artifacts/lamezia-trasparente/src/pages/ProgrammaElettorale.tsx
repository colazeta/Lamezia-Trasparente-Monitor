import { useRef, useState } from "react";
import { Link, useSearchParams } from "wouter";
import {
  ArrowUpRight,
  ChevronDown,
  FileText,
  Link2,
  Search,
} from "lucide-react";
import {
  fonteProposta,
  programmaMandato,
  proposteMandato,
  type PropostaMandato,
} from "@/data/programmaMandato";
import {
  STATUS_LABELS,
  type ProgrammePromise,
  type PromiseActLink,
} from "@/data/promessometro";
import "./programmaElettorale.css";

type IndexedProposal = {
  proposal: PropostaMandato;
  promise: ProgrammePromise;
  acts: PromiseActLink[];
};
export const propostaById = new Map(proposteMandato.map((p) => [p.id, p]));
const pageSize = 10;
const normalize = (s: string) =>
  s.toLocaleLowerCase("it").normalize("NFD").replace(/\p{M}/gu, "");
const links = { target: "_blank", rel: "noopener noreferrer" };

export function ProgrammaElettorale({
  records,
}: {
  records: IndexedProposal[];
}) {
  const [params, setParams] = useSearchParams();
  const [limit, setLimit] = useState(pageSize);
  const input = useRef<HTMLInputElement>(null);
  const topics = new Map<string, number>();
  for (const {
    proposal: { tema },
  } of records)
    topics.set(tema, (topics.get(tema) ?? 0) + 1);
  const max = Math.max(...topics.values());
  const selected = params.get("proposta");
  const topic = selected ? "" : params.get("tema") || "";
  const query = selected ? "" : params.get("q") || "";
  const terms = normalize(query.trim()).split(/\s+/);
  const filtered = records.filter(({ proposal: p, acts }) => {
    if (selected) return p.id === selected;
    if (topic && topic !== p.tema) return false;
    const words = normalize(
      [
        p.titolo,
        p.azione,
        p.tema,
        p.luogo,
        p.scadenza,
        p.riferimento,
        ...acts.map((a) => a.title),
      ].join(" "),
    );
    return terms.every((t) => words.includes(t));
  });
  function filter(key?: string, value?: string) {
    const next = new URLSearchParams(params);
    next.delete("proposta");
    if (!key || selected) for (const k of ["q", "tema"]) next.delete(k);
    if (key) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
    setLimit(pageSize);
    if (!key) input.current?.focus();
  }
  return (
    <section className="electoral" aria-labelledby="programma-proposte">
      <div className="electoral-source">
        <div>
          <h2 id="programma-proposte">
            {records.length} proposte in {topics.size} temi
          </h2>
          <p>
            Apri una proposta per vedere dove compare nel programma e quali atti
            cercare per verificarne l’attuazione.
          </p>
        </div>
        <a href={programmaMandato.pdf} {...links}>
          <FileText size={20} aria-hidden />
          Programma originale · PDF, {programmaMandato.pagine} pagine
          <ArrowUpRight size={17} aria-hidden />
        </a>
      </div>
      <div className="electoral-grid">
        <div
          className="electoral-index"
          role="group"
          aria-label="Temi del programma"
        >
          <button
            type="button"
            aria-pressed={!topic && !selected}
            onClick={() => filter("tema")}
          >
            Tutti i temi <span>{records.length}</span>
          </button>
          {[...topics].map(([label, count]) => (
            <button
              type="button"
              key={label}
              aria-pressed={topic === label}
              onClick={() => filter("tema", topic === label ? "" : label)}
            >
              {label}
              <span>{count}</span>
              <i aria-hidden style={{ width: (100 * count) / max + "%" }} />
            </button>
          ))}
        </div>
        <div>
          <div
            role="search"
            aria-label="Filtra le proposte"
            className="electoral-search"
          >
            <div>
              <Search size={18} aria-hidden />
              <input
                ref={input}
                type="search"
                aria-label="Cerca nel programma"
                placeholder="Cerca una proposta o un luogo"
                value={query}
                onChange={(e) => filter("q", e.target.value)}
              />
            </div>
            <select
              aria-label="Tema del programma"
              value={topic}
              onChange={(e) => filter("tema", e.target.value)}
            >
              <option value="">Tutti i temi ({records.length})</option>
              {[...topics].map(([label, count]) => (
                <option key={label} value={label}>
                  {label} ({count})
                </option>
              ))}
            </select>
          </div>
          <div className="electoral-result">
            <span role="status">
              {filtered.length === 1
                ? "1 proposta"
                : filtered.length + " proposte"}
              {topic && " · " + topic}
            </span>
            {(selected || query || topic) && (
              <button type="button" onClick={() => filter()}>
                {selected ? "Tutte le proposte" : "Azzera filtri"}
              </button>
            )}
          </div>
          {!filtered.length && (
            <p className="electoral-empty">
              {selected
                ? "Questa proposta non è presente nel programma."
                : "Nessuna corrispondenza. Prova con un altro luogo o cambia tema."}
            </p>
          )}
          {filtered.slice(0, limit).map(({ proposal: p, promise, acts }) => (
            <details
              key={(selected ? "single" : "list") + p.id}
              className="electoral-item"
              open={selected === p.id}
            >
              <summary>
                <span>
                  <small>
                    {!topic && p.tema + " · "}p. {p.pagina}
                    {p.ipotesi && <b>Ipotesi</b>}
                  </small>
                  <strong>{p.titolo}</strong>
                  <span>{p.azione}</span>
                </span>
                <ChevronDown size={20} aria-hidden />
              </summary>
              <div className="electoral-evidence">
                {p.luogo && (
                  <p>
                    <strong>Luogo</strong> · {p.luogo}
                  </p>
                )}
                {p.scadenza && (
                  <p>
                    <strong>Tempo indicato</strong> · {p.scadenza}
                  </p>
                )}
                <h3>Cosa cercare per verificarla</h3>
                <p>{p.riscontro}</p>
                <p>
                  {promise.implementationStatus === "non_verificabile"
                    ? "Attuazione da verificare"
                    : STATUS_LABELS[promise.implementationStatus]}
                </p>
                {acts.map((a) => (
                  <div key={a.internalId ?? a.title}>
                    {a.externalUrl ? (
                      <a {...links} href={a.externalUrl}>
                        {a.title}
                        <ArrowUpRight size={16} aria-hidden />
                      </a>
                    ) : (
                      <strong>{a.title}</strong>
                    )}
                    <p>
                      {a.date} · {a.technicalComment}
                    </p>
                  </div>
                ))}
                <div className="electoral-links">
                  <a {...links} href={fonteProposta(p)}>
                    Pagina {p.pagina} · {p.riferimento}
                    <ArrowUpRight size={16} aria-hidden />
                  </a>
                  {!selected && (
                    <Link
                      aria-label={"Link alla proposta " + p.titolo}
                      href={
                        "/promessometro?proposta=" + encodeURIComponent(p.id)
                      }
                    >
                      <Link2 size={17} aria-hidden />
                      Link alla proposta
                    </Link>
                  )}
                </div>
              </div>
            </details>
          ))}
          {filtered.length > limit && (
            <button
              type="button"
              className="electoral-next"
              onClick={() => setLimit((n) => n + pageSize)}
            >
              Mostra altre proposte ({filtered.length - limit} rimaste)
              <ChevronDown size={18} aria-hidden />
            </button>
          )}
        </div>
      </div>
      <div className="electoral-note">
        <p>
          {programmaMandato.metodo} L’assenza di riscontri collegati lascia
          aperta la verifica dell’attuazione.
        </p>
        <a href={programmaMandato.paginaComune} {...links}>
          Pubblicazione del Comune del 29 aprile 2025
          <ArrowUpRight size={16} aria-hidden />
        </a>
      </div>
    </section>
  );
}
