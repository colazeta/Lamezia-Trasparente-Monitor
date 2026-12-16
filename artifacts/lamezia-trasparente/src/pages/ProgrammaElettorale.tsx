import { CivicRecordLink } from "@/components/CivicRecordLink";
import { useRef, useState } from "react";
import { Link, useSearchParams } from "wouter";
import { updateAlboReaderSearch } from "@/lib/alboReaderState";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleCheck,
  FileSignature,
  MessageSquareText,
  Minus,
  CircleDashed,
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
  type EvidenceStage,
  type ProgrammePromise,
  type PromiseActLink,
} from "@/data/promessometro";
import { schemaDup, ultimaRicognizione } from "@/data/programmaRiscontri";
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

const stages = [
  {
    key: "citazione",
    name: "Citazione",
    filter: "Se ne parla",
    Icon: MessageSquareText,
  },
  { key: "atto", name: "Atto", filter: "Con atti", Icon: FileSignature },
  {
    key: "risultato",
    name: "Risultato",
    filter: "Con risultati",
    Icon: CircleCheck,
  },
] as const;
const filters = [
  ...stages,
  { key: "nessuno", filter: "Senza riscontri", Icon: CircleDashed },
] as const;
const dateFormat = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function matches(acts: PromiseActLink[], stage: EvidenceStage | "nessuno") {
  return stage === "nessuno"
    ? acts.length === 0
    : acts.some((a) => a.evidenceStage === stage);
}

function Evidence({ source }: { source: PromiseActLink }) {
  const stage = stages.find((s) => s.key === source.evidenceStage);
  // Static readers use two separate public collections. Never send these
  // identifiers to the database-only /albo/:id page.
  const reader = !source.internalId
    ? undefined
    : source.actType === "delibera"
      ? "/delibere?q=" + encodeURIComponent(source.internalId)
      : source.actType === "albo"
        ? "/albo/?" +
          updateAlboReaderSearch("", { selectedActId: source.internalId })
        : undefined;
  return (
    <li data-stage={stage?.key}>
      <div>
        <b>{stage?.name ?? "Fonte"}</b>
        <time dateTime={source.date}>
          {dateFormat.format(new Date(source.date))}
        </time>
      </div>
      <p>{source.technicalComment}</p>
      {source.externalUrl ? (
        <a {...links} href={source.externalUrl}>
          {source.title}
          <ArrowUpRight size={16} aria-hidden />
        </a>
      ) : reader ? (
        <Link href={reader}>
          {source.title}
          <ArrowUpRight size={16} aria-hidden />
        </Link>
      ) : (
        <strong>{source.title}</strong>
      )}
    </li>
  );
}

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
  const evidence = selected
    ? undefined
    : filters.find((f) => f.key === params.get("riscontro"));
  const matching = records.filter(({ proposal: p, acts }) => {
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
        ...acts.flatMap((a) => [a.title, a.technicalComment]),
      ].join(" "),
    );
    return terms.every((t) => words.includes(t));
  });
  const filtered = evidence
    ? matching.filter(({ acts }) => matches(acts, evidence.key))
    : matching;
  const withEvidence = matching.filter(({ acts }) => acts.length > 0).length;
  function filter(key?: string, value?: string) {
    const next = new URLSearchParams(params);
    next.delete("proposta");
    if (!key || selected)
      for (const k of ["q", "tema", "riscontro"]) next.delete(k);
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
            Ogni spunta rimanda a una fonte. Un risultato può riguardare solo
            parte della proposta.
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
          {!selected && (
            <div
              className="electoral-stages"
              role="group"
              aria-label="Filtra per riscontro"
            >
              {filters.map(({ key, filter: label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  data-stage={key}
                  aria-pressed={evidence?.key === key}
                  onClick={() =>
                    filter("riscontro", evidence?.key === key ? "" : key)
                  }
                >
                  <Icon aria-hidden size={19} />
                  <b>
                    {matching.filter(({ acts }) => matches(acts, key)).length}
                  </b>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
          <div className="electoral-result">
            <span role="status">
              {filtered.length === 1
                ? "1 proposta"
                : filtered.length + " proposte"}
              {topic && " · " + topic}
              {evidence
                ? " · " + evidence.filter
                : !selected && " · " + withEvidence + " con riscontri"}
            </span>
            {(selected || query || topic || evidence) && (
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
          {filtered.length > 0 && (
            <div className="electoral-head" aria-hidden>
              <span>Proposta</span>
              {stages.map((stage) => (
                <span key={stage.key}>{stage.name}</span>
              ))}
            </div>
          )}
          {filtered.slice(0, limit).map(({ proposal: p, promise, acts }) => (
            <details
              key={(selected ? "single" : "list") + p.id}
              className="electoral-item"
              open={selected === p.id}
            >
              <summary>
                <span className="electoral-title">
                  <small>
                    {!topic && p.tema + " · "}p. {p.pagina}
                    {p.ipotesi && <b>Ipotesi</b>}
                  </small>
                  <strong>{p.titolo}</strong>
                </span>
                {stages.map(({ key, name }) => {
                  const present = matches(acts, key);
                  return (
                    <span
                      className="electoral-stage"
                      key={key}
                      data-stage={key}
                      data-checked={present}
                    >
                      {present ? (
                        <Check size={17} strokeWidth={3} aria-hidden />
                      ) : (
                        <Minus size={16} aria-hidden />
                      )}
                      <span>{name}</span>
                      <span className="sr-only">
                        {present ? " con fonte" : " senza riscontro collegato"}
                      </span>
                    </span>
                  );
                })}
                <ChevronDown size={20} aria-hidden />
              </summary>
              <div className="electoral-evidence">
                <p className="electoral-action">{p.azione}</p>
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
                {acts.length ? (
                  <ul aria-label="Riscontri documentati">
                    {[...acts]
                      .sort((a, b) => b.date.localeCompare(a.date))
                      .map((a) => (
                        <Evidence
                          key={a.internalId ?? a.externalUrl ?? a.title}
                          source={a}
                        />
                      ))}
                  </ul>
                ) : (
                  <p>
                    Nessun riscontro successivo alle elezioni collegato finora.
                  </p>
                )}
                <h3>
                  {acts.length
                    ? "Criterio di verifica"
                    : "Cosa cercare per verificarla"}
                </h3>
                <p>{p.riscontro}</p>
                <p>
                  {promise.implementationStatus === "non_verificabile"
                    ? matches(acts, "risultato")
                      ? "Risultato documentato. Resta da verificare l’attuazione complessiva."
                      : "Attuazione da verificare"
                    : STATUS_LABELS[promise.implementationStatus]}
                </p>
                <div className="electoral-links">
                  <a {...links} href={fonteProposta(p)}>
                    Pagina {p.pagina} · {p.riferimento}
                    <ArrowUpRight size={16} aria-hidden />
                  </a>
                  <CivicRecordLink recordId={`programma:${p.id}`} title={p.titolo} />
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
      <details className="electoral-note">
        <summary>
          Come leggere le spunte
          <ChevronDown size={18} aria-hidden />
        </summary>
        <p>
          “Se ne parla” comprende discussioni pubbliche, dichiarazioni e
          documenti di programmazione. “Con atti” richiede un provvedimento
          specifico. “Con risultati” indica un fatto osservabile, anche
          parziale. Ogni proposta conta una volta per filtro e può comparire in
          più filtri. Il trattino indica che per quel passaggio manca un
          riscontro nel registro.
        </p>
        <p>
          Ultima ricognizione del{" "}
          <time dateTime={ultimaRicognizione}>
            {dateFormat.format(new Date(ultimaRicognizione))}
          </time>
          . Il monitoraggio è redazionale e parziale. Le citazioni dello schema
          di Documento unico di programmazione (DUP) usano la data della
          delibera di Giunta n. 65 del 27 febbraio 2026. Alcuni interventi
          risalgono a mandati precedenti.
        </p>
        <a href={schemaDup.pubblicazione} {...links}>
          Schema DUP 2026–2028 sul sito del Comune{" "}
          <ArrowUpRight size={16} aria-hidden />
        </a>
        <p>
          {programmaMandato.metodo} L’assenza di riscontri collegati lascia
          aperta la verifica dell’attuazione.
        </p>
        <a href={programmaMandato.paginaComune} {...links}>
          Pubblicazione del Comune del 29 aprile 2025
          <ArrowUpRight size={16} aria-hidden />
        </a>
      </details>
    </section>
  );
}
