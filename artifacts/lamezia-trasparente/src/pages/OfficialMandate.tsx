import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileSearch,
  Search,
} from "lucide-react";
import type { Official } from "@workspace/api-client-react";
import {
  electionFor,
  sectionResults,
  type ElectionResult,
} from "@/lib/officialElection";
import { proposalsFor } from "@/lib/officialProposals";
import {
  getCanonicalProposalPresentation,
  hasCanonicalProposalPresentation,
  PROPOSAL_EVIDENCE_LABELS,
  PROPOSAL_STATUS_LABELS,
} from "@/data/propostePubbliche";
import "./officialMandate.css";

const formatDay = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function Pager({
  page,
  count,
  size,
  onPage,
  label,
}: {
  page: number;
  count: number;
  size: number;
  onPage: (page: number) => void;
  label: string;
}) {
  if (count <= size) return null;
  const start = page * size;
  return (
    <nav className="mandate-pager" aria-label={label}>
      <button
        type="button"
        disabled={!page}
        onClick={() => onPage(page - 1)}
        aria-label={label + " precedenti"}
      >
        <ChevronLeft size={17} aria-hidden="true" />
      </button>
      <span aria-live="polite">
        {start + 1}–{Math.min(start + size, count)} di {count}
      </span>
      <button
        type="button"
        disabled={start + size >= count}
        onClick={() => onPage(page + 1)}
        aria-label={label + " successive"}
      >
        <ChevronRight size={17} aria-hidden="true" />
      </button>
    </nav>
  );
}

function SectionVotes({ result }: { result: ElectionResult }) {
  const [query, setQuery] = useState("");
  const [byNumber, setByNumber] = useState(false);
  const [page, setPage] = useState(0);
  const size = 6;
  const rows = sectionResults(result, query, byNumber);
  const max = Math.max(1, ...result.votes);
  const label = result.list
    ? "Preferenze per sezione"
    : "Voti per la candidatura a sindaco";
  return (
    <section className="mandate-ballot" aria-label={label}>
      <p className="mandate-kicker">Comunali 2025 · Primo turno</p>
      <h2>{label}</h2>
      <div className="mandate-numbers">
        <strong>{result.total.toLocaleString("it-IT", { useGrouping: "always" })}</strong>
        <span>
          {result.list ?? "voti in " + result.votes.length + " sezioni"}
        </span>
      </div>
      <div className="mandate-tools">
        <label className="civic-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            inputMode="numeric"
            placeholder="Sezione 1–78"
            aria-label="Cerca per numero di sezione"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
          />
        </label>
        <select
          aria-label="Ordina le sezioni"
          value={byNumber ? "number" : "votes"}
          onChange={(event) => {
            setByNumber(event.target.value === "number");
            setPage(0);
          }}
        >
          <option value="votes">Più voti</option>
          <option value="number">Per sezione</option>
        </select>
      </div>
      <ol aria-label={label} aria-live="polite">
        {rows.slice(page * size, (page + 1) * size).map(({ number, votes }) => (
          <li key={number}>
            <Link
              href={"/atlante-elettorale?turno=1&sezione=" + number}
              className="mandate-bar"
            >
              <span>Sezione {number}</span>
              <span aria-hidden="true">
                <i style={{ width: (100 * votes) / max + "%" }} />
              </span>
              <b>{votes}</b>
              <span className="sr-only">
                {result.list ? " preferenze" : " voti"} · Apri nell’atlante
                elettorale
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>
      {!rows.length && (
        <p role="status" className="mandate-note">
          Inserisci una sezione da 1 a 78.
        </p>
      )}
      <div className="mandate-bottom">
        <a href={result.sourceUrl} target="_blank" rel="noopener noreferrer">
          Dati ufficiosi · Comune (XML){" "}
          <ExternalLink size={14} aria-hidden="true" />
        </a>
        <Pager
          label="Sezioni"
          count={rows.length}
          size={size}
          page={page}
          onPage={setPage}
        />
      </div>
    </section>
  );
}

function Proposals({ person, year }: { person: Official; year: string }) {
  const [page, setPage] = useState(0);
  const [jointOnly, setJointOnly] = useState(false);
  const size = 3;
  const all = proposalsFor(person).filter(({proposal}) => !year || proposal.firstSeen.startsWith(year));
  const joint = all.filter((x) => x.role === "copromotore");
  const rows = jointOnly ? joint : all;
  return (
    <section className="mandate-proposals" aria-label="Proposte censite">
      <p className="mandate-kicker">Registro civico · {year || "Tutti gli anni"}</p>
      <h2>Proposte censite{all.length > 0 && <span> {all.length}</span>}</h2>
      {all.length ? (
        <>
          {joint.length > 0 && joint.length !== all.length && (
            <div className="mandate-filter">
              <button
                type="button"
                aria-pressed={!jointOnly}
                onClick={() => {
                  setJointOnly(false);
                  setPage(0);
                }}
              >
                Tutte
              </button>
              <button
                type="button"
                aria-pressed={jointOnly}
                onClick={() => {
                  setJointOnly(true);
                  setPage(0);
                }}
              >
                In co-promozione · {joint.length}
              </button>
            </div>
          )}
          <ul aria-live="polite">
            {rows
              .slice(page * size, (page + 1) * size)
              .map(({ proposal: p, role }) => (
                <li key={p.id}>
                  <Link
                    className="mandate-proposal"
                    href={
                      "/proposte-civiche?proposta=" + encodeURIComponent(p.id)
                    }
                  >
                    <span className="mandate-date">
                      <time dateTime={p.firstSeen}>
                        {formatDay.format(new Date(p.firstSeen))}
                      </time>
                      {role === "copromotore" ? " · Co-promozione" : ""}
                      {p.promoter.includes("consigliera provinciale")
                        ? " · Consiglio provinciale"
                        : ""}
                      {p.promoter.includes("già sindaco")
                        ? " · Già sindaco"
                        : ""}
                    </span>
                    <strong>
                      {hasCanonicalProposalPresentation(p.id)
                        ? getCanonicalProposalPresentation(p).title
                        : p.title}
                    </strong>
                    <span className="mandate-note">
                      <b>{PROPOSAL_STATUS_LABELS[p.status]}</b> ·{" "}
                      {PROPOSAL_EVIDENCE_LABELS[p.evidenceLevel]}
                    </span>
                    <ChevronRight aria-hidden="true" size={18} />
                  </Link>
                </li>
              ))}
          </ul>
        </>
      ) : (
        <div className="mandate-empty">
          <FileSearch aria-hidden="true" size={28} strokeWidth={1.5} />
          <p>Il registro non attribuisce ancora proposte a {person.name}.</p>
        </div>
      )}
      <div className="mandate-bottom">
        <Link href="/proposte-civiche">
          Tutte le proposte <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
        <Pager
          label="Proposte"
          count={rows.length}
          size={size}
          page={page}
          onPage={setPage}
        />
      </div>
    </section>
  );
}

export function OfficialMandate({ person, year = "" }: { person: Official; year?: string }) {
  const result = electionFor(person);
  return (
    <div className="official-mandate">
      {year && year !== "2025" ? null : result ? (
        <SectionVotes result={result} />
      ) : (
        person.role === "consigliere" && (
          <section>
            <p className="mandate-kicker">Elezioni comunali</p>
            <h2>Preferenze per sezione</h2>
            <p className="mandate-note">
              Dati per sezione non disponibili per questo profilo.
            </p>
          </section>
        )
      )}
      <Proposals key={year} person={person} year={year} />
    </div>
  );
}
