import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Crosshair,
  Info,
  MapPin,
  Pin,
  PinOff,
  Search,
  X,
} from "lucide-react";
import {
  candidates,
  count,
  percent,
  points,
  section,
  zonesOf,
  share,
  type indicator,
  type List,
  type MapData,
  type Result,
  type Round,
} from "@/data/electoralAtlas";

type View = ReturnType<typeof indicator>;
type Common = {
  rows: Result[];
  turn: Round;
  theme: string;
  lists: List[];
  view: View;
  choose: (theme: string) => void;
};

export function RoundButtons({
  turn,
  change,
}: {
  turn: Round;
  change: (n: Round) => void;
}) {
  return (
    <div className="atlas-years" role="group" aria-label="Turno elettorale">
      {([1, 2] as const).map((n) => (
        <button
          type="button"
          aria-pressed={turn === n}
          key={n}
          onClick={() => change(n)}
        >
          <span>{n === 1 ? "Primo turno" : "Ballottaggio"}</span>
          <small>{n === 1 ? "25–26 maggio" : "8–9 giugno"}</small>
        </button>
      ))}
    </div>
  );
}

export function VotePicker({
  theme,
  standard,
  lists,
  choose,
  title,
}: {
  theme: string;
  standard: { id: string; name: string }[];
  lists: List[];
  choose: (id: string) => void;
  title: string;
}) {
  return (
    <label className="atlas-picker">
      <span>{title}</span>
      <ChevronDown size={16} aria-hidden />
      <select
        className="atlas-select"
        aria-label="Indicatore"
        value={theme}
        onChange={(e) => choose(e.target.value)}
      >
        {standard.map((x) => (
          <option key={x.id} value={x.id}>
            {x.name}
          </option>
        ))}
        {!!lists.length && (
          <optgroup label="Liste · Primo turno">
            {lists.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </label>
  );
}

export function VoteLegend({
  view,
  theme,
  title,
  soft,
  turn,
  rows,
}: {
  view: View;
  theme: string;
  title: string;
  soft: boolean;
  turn: Round;
  rows: Result[];
}) {
  const people = theme === "first";
  const categories = people || theme === "support";
  return (
    <details className="atlas-key vote-key" key={theme}>
      <summary aria-label="Legenda della mappa">
        <span className="atlas-legend-title">
          {title || "Legenda"}
          <ChevronDown size={16} aria-hidden />
        </span>
        <span className="atlas-legend-unit">
          {turn === 1
            ? "Primo turno · 25–26 maggio 2025"
            : "Ballottaggio · 8–9 giugno 2025"}
        </span>
        {categories ? (
          <span className="vote-categories">
            {view.legend.map(([label, color]) => (
              <span key={label}>
                <i style={{ backgroundColor: color }} />
                {label}
              </span>
            ))}
          </span>
        ) : (
          <span className="vote-gradient">
            <span>
              {view.legend.map(([key, color]) => (
                <i key={key} style={{ backgroundColor: color }} />
              ))}
            </span>
            <span>
              {view.legend[0][0]}
              <span>{view.legend.at(-1)?.[0]}</span>
            </span>
          </span>
        )}
        {soft && (
          <span className="vote-soft-note">
            Tinte attenuate oltre 150 m dai civici{" "}
            <ChevronDown size={13} aria-hidden />
          </span>
        )}
      </summary>
      <p>{view.note}</p>
      {people && (
        <p>
          Numero di sezioni in cui il candidato è primo, sulle 77 territoriali
        </p>
      )}
      {theme !== "support" && (
        <ul aria-label="Legenda">
          {view.legend.map(([label, color]) => (
            <li key={label} className="flex items-center gap-2 py-0.5">
              <i style={{ backgroundColor: color }} />
              {label}
              {people && (
                <b className="ml-auto">
                  {rows.slice(1, 78).filter((r) => r.first === label).length}
                </b>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="border-t pt-2 text-muted-foreground">
        {soft
          ? "Le tinte attenuate indicano una distanza superiore a 150 m dai civici usati per la stima. "
          : "La distanza dai civici non attenua i colori. "}
        I risultati riguardano l’intera sezione.
      </p>
    </details>
  );
}

export function VoteFigures({
  r,
  turn,
  theme,
  lists,
  view,
  choose,
}: Omit<Common, "rows"> & { r: Result }) {
  const people = candidates
    .slice(0, turn === 1 ? 3 : 2)
    .sort((a, b) => r.votes[b.id] - r.votes[a.id]);
  const activeList = lists.find((l) => l.id === theme);
  return (
    <>
      <div className="atlas-figure tabular-nums" aria-live="polite">
        {r.id === 78 ? (
          <p className="vote-hospital">
            Sezione ospedaliera senza iscritti propri. L’affluenza non è
            calcolabile. La sezione non ha un perimetro sulla mappa.
          </p>
        ) : (
          <div className="atlas-amount">
            <b>{theme === "delta" ? points(r.delta) : percent(r.turnout)}</b>
            {theme === "delta" ? "fra i due turni" : "affluenza"}
          </div>
        )}
        <p className="mt-1">
          {count(r.voters)} votanti
          {r.id !== 78 ? " su " + count(r.registered) + " iscritti" : ""}
        </p>
        {activeList && (
          <div className="vote-chosen">
            <span>{activeList.name}</span>
            <strong>{percent(share(r, theme))}</strong>
            <span>
              {count(r.votes[theme])} voti su {count(r.listValid)} validi di
              lista
            </span>
          </div>
        )}
      </div>
      <div className="vote-candidates">
        <h3 className="atlas-kicker">
          Sindaco <span>{count(r.valid)} voti validi</span>
        </h3>
        {people.map((c) => (
          <button
            type="button"
            key={c.id}
            title={"Mostra la quota di " + c.name + " sulla mappa"}
            aria-pressed={theme === c.id}
            onClick={() => choose(c.id)}
          >
            <span className="vote-candidate">
              <b>{c.name}</b>
              <span>{count(r.votes[c.id])}</span>
              <strong>{percent(share(r, c.id))}</strong>
            </span>
            <span className="vote-bar" aria-hidden>
              <span
                style={{
                  width: share(r, c.id) + "%",
                  backgroundColor: c.color,
                }}
              />
            </span>
          </button>
        ))}
      </div>
      {turn === 1 && (
        <details className="vote-lists">
          <summary>
            Le 14 liste <span>{count(r.listValid)} voti validi</span>
            <ChevronDown size={15} aria-hidden />
          </summary>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Scegli una lista per mostrarne la quota sulla mappa.
          </p>
          <ul className="mt-2 divide-y">
            {[...lists]
              .sort((a, b) => r.votes[b.id] - r.votes[a.id])
              .map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => choose(l.id)}
                    aria-pressed={theme === l.id}
                    className="flex min-h-11 w-full items-center justify-between gap-2 py-2 text-left text-xs hover:bg-muted aria-pressed:text-primary"
                  >
                    <span>
                      {l.name}
                      <span className="block text-muted-foreground">
                        {l.mayor}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      {count(r.votes[l.id])}
                      <strong className="block">
                        {percent(share(r, l.id))}
                      </strong>
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </details>
      )}
      <details className="atlas-read">
        <summary>
          <Info size={15} aria-hidden />
          Come leggere la mappa
          <ChevronDown size={15} aria-hidden />
        </summary>
        <p>{view.note}</p>
        <p>
          Ogni sezione ha un solo risultato, anche se il colore è attenuato in
          alcune aree. Le sezioni elettorali sono distinte da quelle censuarie.
        </p>
        <p>I voti sono aggregati e non descrivono le scelte individuali.</p>
      </details>
    </>
  );
}

type Evidence = MapData["geo"]["features"][number]["properties"];
export function VoteDetail({
  id,
  evidence,
  pins,
  toggle,
  select,
  close,
  search,
  focus,
  compact,
  change,
  quality,
  title,
  ...common
}: Common & {
  id: number;
  evidence?: Evidence;
  pins: number[];
  toggle: (id: number) => void;
  select: (id: number) => void;
  close: () => void;
  search: () => void;
  focus: () => void;
  compact: boolean;
  change: (turn: Round) => void;
  quality: (id: number) => string;
  title: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    if (body.current) body.current.scrollTop = 0;
  }, [id]);
  const { rows, turn, theme, view } = common;
  const r = rows[id];
  const pinned = pins.includes(id);
  const group = pinned ? pins : [...pins, id];
  const PinIcon = pinned ? PinOff : Pin;
  return (
    <aside
      aria-label="Risultati per sezione"
      className="atlas-detail vote-detail"
    >
      <div className="flex shrink-0 items-center gap-2.5 border-b border-border px-4 py-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
          <MapPin aria-hidden size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            className="font-display text-[17px] font-bold leading-tight tracking-tight outline-none"
            ref={heading}
            tabIndex={-1}
          >
            {section(id)}
          </h2>
          <p className="mt-1 text-xs leading-4 text-muted-foreground">
            {zonesOf(id) && (
              <>
                {zonesOf(id)}
                <br />
              </>
            )}
            Comunali 2025 · {turn === 1 ? "Primo turno" : "Ballottaggio"}
          </p>
        </div>
        <button
          type="button"
          aria-label="Chiudi dettaglio sezione"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-muted hover:bg-accent"
          onClick={close}
        >
          <X size={18} aria-hidden />
        </button>
      </div>
      <div ref={body} className="vote-scroll">
        {compact && <RoundButtons turn={turn} change={change} />}
        {evidence && (
          <details className="vote-evidence" data-level={evidence.supporto}>
            <summary>
              <Info size={14} aria-hidden />
              <strong>Supporto geografico {evidence.supporto}.</strong>
              <ChevronDown size={15} aria-hidden />
            </summary>
            <p>
              Riscontri per {evidence.n_voci} voci su {evidence.tot_voci} dello
              stradario. Il {percent(evidence.pct_150m)} dell’area stimata è
              entro 150 m dai civici utilizzati.
            </p>
          </details>
        )}
        <VoteFigures {...common} r={r} />
        <div className="vote-detail-actions">
          <button
            type="button"
            disabled={!pinned && pins.length === 3}
            aria-pressed={pinned}
            onClick={() => toggle(id)}
          >
            <PinIcon aria-hidden size={16} />
            {pinned
              ? "Rimuovi dal confronto"
              : pins.length === 3
                ? "Tre sezioni fissate"
                : "Fissa per il confronto"}
          </button>
          {id < 78 && evidence && (
            <button
              type="button"
              title="Inquadra selezione"
              aria-label="Inquadra selezione"
              onClick={focus}
            >
              <Crosshair size={18} aria-hidden />
            </button>
          )}
        </div>
        {!!pins.length && (
          <div
            className="vote-comparison"
            role="region"
            aria-label="Confronto tra sezioni elettorali"
          >
            <h3 className="atlas-kicker">
              Confronto <span>{pins.length} di 3 fissate</span>
            </h3>
            <p>{title}</p>
            {group.map((n) => {
              const x = rows[n];
              return (
                <div key={n} className="flex min-h-10 items-center gap-1">
                  <button
                    type="button"
                    aria-current={id === n ? "true" : undefined}
                    className="mr-auto text-left font-semibold text-primary aria-current:text-foreground"
                    onClick={() => select(n)}
                  >
                    {section(n)}
                    {zonesOf(n) && <small>{zonesOf(n)}</small>}
                  </button>
                  <b>
                    {view.value(x, quality(n))}
                    {theme === "first"
                      ? " · " + percent(view.score(x, quality(n)))
                      : ""}
                  </b>
                  {pins.includes(n) && (
                    <button
                      type="button"
                      className="grid size-10 place-items-center"
                      aria-label={"Sgancia " + section(n)}
                      onClick={() => toggle(n)}
                    >
                      <X size={15} aria-hidden />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <button
          type="button"
          className="atlas-deep-link text-primary"
          onClick={search}
        >
          <Search size={16} aria-hidden />
          Cerca un’altra sezione
          <ChevronRight size={17} aria-hidden />
        </button>
        <button
          type="button"
          className="atlas-deep-link"
          onClick={() => select(0)}
        >
          <ArrowLeft size={16} aria-hidden />
          Torna ai totali comunali
        </button>
      </div>
    </aside>
  );
}
