import { useCallback, useRef, useState } from "react";
import { Link } from "wouter";
import { Search, X, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import {
  cronacaC8,
  usePresidiC8,
  type GruppoC8,
  type CronacaC8,
} from "@/lib/legalitaC8";

import { normalizza } from "@/lib/presidi/quadro";

const months = "gen feb mar apr mag giu lug ago set ott nov dic".split(" ");
const signed = (n: number) => (n > 0 ? "+" : "") + n;
const count = (n: number | null) => (n === null ? "—" : n);
const arrow = <ChevronRight className="c8-arrow" size={18} aria-hidden />;

function Press({ data: d }: { data: CronacaC8 }) {
  const scale = Math.max(
    1,
    ...d.mesi.flatMap((m) => [m.ora ?? 0, m.prima ?? 0]),
  );
  const until =
    Number(d.fino.slice(-2)) + " " + months[Number(d.fino.slice(5, 7)) - 1];
  const delta =
    d.differenza === null
      ? "Confronto incompleto"
      : signed(d.differenza) +
        " " +
        (Math.abs(d.differenza) === 1 ? "episodio" : "episodi");
  return (
    <Dialog>
      <DialogTrigger
        className="c8-press"
        aria-label="Cronaca, confronta gli episodi"
      >
        <span className="c8-heading">Cronaca {arrow}</span>
        <span>Rassegna criminologica · 1 gen – {until}</span>
        <span className="c8-compare">
          <span className="c8-numbers">
            {[d.ora, d.prima].map((n, i) => (
              <span key={i}>
                <i />
                {d.anno - i}
                <strong>{count(n)}</strong>
              </span>
            ))}
            <b>
              {delta}{" "}
              {d.percentuale !== null && <span>{signed(d.percentuale)}%</span>}
            </b>
          </span>
          <span className="c8-months" aria-hidden>
            {d.mesi.map((m) => (
              <span key={m.mese}>
                <span>
                  {[m.ora, m.prima].map((v, i) =>
                    v === null ? (
                      <small key={i}>–</small>
                    ) : (
                      <i key={i} style={{ height: (100 * v) / scale + "%" }} />
                    ),
                  )}
                </span>
                {months[m.mese - 1][0].toUpperCase()}
              </span>
            ))}
          </span>
        </span>
      </DialogTrigger>
      <DialogContent className="c8-sheet">
        <DialogTitle>Cronaca · {delta}</DialogTitle>
        <DialogDescription>
          Dal 1° gennaio al {until} dei due anni. La rassegna misura la
          copertura della stampa, non i reati denunciati.
        </DialogDescription>
        <p>
          Ogni episodio conta una volta, anche con più articoli. Il trattino
          indica un dato non disponibile.
        </p>
        <table>
          <caption>Rassegna criminologica</caption>
          <thead>
            <tr>
              <th>Periodo</th>
              <th>{d.anno}</th>
              <th>{d.anno - 1}</th>
            </tr>
          </thead>
          <tbody>
            {d.mesi.map((m) => (
              <tr key={m.mese}>
                <th scope="row">
                  {months[m.mese - 1]}
                  {d.parziale && m.mese === d.mesi.length ? " (parziale)" : ""}
                </th>
                <td>{count(m.ora)}</td>
                <td>{count(m.prima)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">Su più mesi</th>
              <td>{count(d.plurimensili.ora)}</td>
              <td>{count(d.plurimensili.prima)}</td>
            </tr>
            <tr>
              <th scope="row">Totale</th>
              <td>{count(d.ora)}</td>
              <td>{count(d.prima)}</td>
            </tr>
          </tbody>
        </table>
        <details>
          <summary>Come leggere il confronto</summary>
          <p>
            {d.percentuale === null
              ? "Percentuale non disponibile con copertura incompleta o base insufficiente."
              : signed(d.percentuale) +
                "% rispetto ai " +
                d.prima +
                " episodi del " +
                (d.anno - 1) +
                "."}{" "}
            La selezione delle fonti può cambiare.
          </p>
          {d.parziale && (
            <p>
              Solo mesi completi, inclusi gli episodi plurimensili conclusi nel
              periodo: {count(d.completi.ora)} contro {count(d.completi.prima)}.
            </p>
          )}
        </details>
        <Link className="c8-go" href={d.href}>
          Apri Cronaca {arrow}
        </Link>
      </DialogContent>
    </Dialog>
  );
}

function Category({ group: g, index }: { group: GruppoC8; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const examples = g.schede.filter((s) => s.prova);
  return (
    <Dialog onOpenChange={() => setExpanded(false)}>
      <DialogTrigger className="c8-key">
        <i data-group={index} />
        <b>{g.schede.length}</b>
        {g.titolo}
        {arrow}
      </DialogTrigger>
      <DialogContent className="c8-sheet">
        <small>Presìdi comunali</small>
        <DialogTitle>
          {g.schede.length} {g.schede.length === 1 ? "scheda" : "schede"} ·{" "}
          {g.titolo}
        </DialogTitle>
        <DialogDescription>
          {g.spiegazione} Il colore indica quali informazioni sono disponibili,
          senza giudizi di regolarità.
        </DialogDescription>
        {examples.map((s) => (
          <Link className="c8-item" key={s.id} href={s.href}>
            {s.prova?.domanda}
            {arrow}
          </Link>
        ))}
        {g.schede.length > 0 && (
          <details
            open={expanded}
            onToggle={(e) => setExpanded(e.currentTarget.open)}
          >
            <summary>Schede della categoria</summary>
            {g.schede.map((s) => (
              <Link className="c8-item" key={s.id} href={s.href}>
                {s.id} · {s.titolo}
                {arrow}
              </Link>
            ))}
          </details>
        )}
        <Link className="c8-go" href="/presidi">
          Apri tutti i presìdi {arrow}
        </Link>
      </DialogContent>
    </Dialog>
  );
}

export default function LegalitaC8() {
  const { data, isError, refetch } = usePresidiC8();
  const focusSearch = useCallback(
    (el: HTMLInputElement | null) => el?.focus(),
    [],
  );
  const c = cronacaC8;
  const [query, setQuery] = useState<string | null>(null);
  const search = useRef<HTMLButtonElement>(null);
  const terms = normalizza(query ?? "")
    .split(/\s+/)
    .filter(Boolean);
  const matches = (text: string) => terms.every((t) => text.includes(t));
  const results = data?.flatMap((g) =>
    g.schede.filter((s) => matches(s.ricerca)),
  );
  const showPress = matches(
    "cronaca articoli stampa notizie episodi reati rassegna criminologica",
  );
  const showControls =
    matches("presidi comunali controlli prevenzione") ||
    Boolean(results?.length);
  function closeSearch() {
    setQuery(null);
    search.current?.focus();
  }
  return (
    <div className="c8-content">
      <button
        className="c8-find"
        ref={search}
        aria-label="Cerca in Legalità"
        aria-expanded={query !== null}
        onClick={() => (query === null ? setQuery("") : closeSearch())}
      >
        <Search size={18} aria-hidden />
      </button>
      {query !== null && (
        <div role="search" className="c8-search">
          <input
            ref={focusSearch}
            type="search"
            aria-label="Filtra le schede"
            placeholder="Cerca in Legalità"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") closeSearch();
            }}
          />
          <button onClick={closeSearch} aria-label="Chiudi ricerca">
            <X size={18} aria-hidden />
          </button>
        </div>
      )}
      {terms.length > 0 && (
        <div role="status">
          {!data
            ? isError
              ? "Ricerca nei presìdi non disponibile."
              : "Ricerca in corso…"
            : !showPress && !showControls
              ? "Nessun risultato"
              : results?.length
                ? results.length + " schede trovate"
                : null}
        </div>
      )}
      {showPress &&
        (c ? (
          <Press data={c} />
        ) : (
          <Link href="/cronaca">Cronaca · confronto non disponibile</Link>
        ))}
      {showControls && (
        <section>
          <Link className="c8-heading" href="/presidi">
            Presìdi comunali {arrow}
          </Link>
          <p>Cosa sappiamo dei controlli del Comune?</p>
          {data ? (
            <div className="c8-grid">
              <div>
                <div className="c8-matrix" aria-hidden>
                  {data.map((g, i) =>
                    g.schede.map((s) => <i key={s.id} data-group={i} />),
                  )}
                </div>
                <p>{data.reduce((n, g) => n + g.schede.length, 0)} schede</p>
              </div>
              <div>
                {data.map((g, i) => (
                  <Category key={g.id} group={g} index={i} />
                ))}
              </div>
            </div>
          ) : isError ? (
            <p role="status">
              Schede non disponibili.{" "}
              <button onClick={() => void refetch()}>Riprova</button>
            </p>
          ) : (
            <ListSkeleton rows={4} label="Carico le schede…" />
          )}
          {terms.length > 0 &&
            results?.map((s) => (
              <Link className="c8-item" key={s.id} href={s.href}>
                {s.id} · {s.titolo}
                {arrow}
              </Link>
            ))}
        </section>
      )}
      {c && (
        <time
          dateTime={c.fino}
          aria-label={"Copertura della rassegna al " + c.fino}
        >
          {new Date(c.fino).toLocaleDateString("it-IT", {
            dateStyle: "long",
            timeZone: "UTC",
          })}
        </time>
      )}
    </div>
  );
}
