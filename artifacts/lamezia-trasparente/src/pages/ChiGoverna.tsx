import { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BusFront,
  ChartPie,
  ChevronDown,
  ChevronRight,
  Drama,
  ExternalLink,
  GraduationCap,
  HardHat,
  HeartPulse,
  House,
  Info,
  Landmark,
  Leaf,
  Map,
  ReceiptText,
  Search,
  Shield,
  UsersRound,
  Volleyball,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import portrait from "@/assets/raccolte/mario-murone.jpg";
import {
  blocks,
  dates,
  elected,
  executive,
  lists,
  members,
  searchTopics,
  sources,
  topics,
  type Group,
  type Person,
  type Topic,
} from "./chiGovernaData";

const formatDate = (iso: string) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Rome",
  });
const executiveDate = formatDate(dates.executive);
const councilDate = formatDate(dates.council);
const checkedDate = formatDate(dates.checked);

const symbols: Record<string, typeof Landmark> = {
  "Pubblica istruzione": GraduationCap,
  "Mobilità urbana": BusFront,
  "Lavori pubblici": HardHat,
  "Politiche abitative e social housing": House,
  Sport: Volleyball,
  "Ambiente e sicurezza ambientale": Leaf,
  Bilancio: ChartPie,
  Cultura: Drama,
  Tributi: ReceiptText,
  "Polizia locale": Shield,
  Personale: UsersRound,
  Urbanistica: Map,
  "Salute e benessere": HeartPulse,
  "Musei e biblioteche": BookOpen,
};
function TopicIcon({ name }: { name: string }) {
  const Icon = symbols[name] ?? Landmark;
  return <Icon aria-hidden />;
}
function SourceLink({ href, text }: { href: string; text: string }) {
  return (
    <a className="cg-out" href={href} target="_blank" rel="noopener noreferrer">
      {text} <ExternalLink size={16} aria-hidden />
    </a>
  );
}
function References({ ids }: { ids: string[] }) {
  return Array.from(new Set(ids)).map((id) => (
    <SourceLink key={id} href={sources[id].url} text={sources[id].name} />
  ));
}
function Avatar({ person }: { person: Person }) {
  const parts = person.name.split(" ");
  return person.name === executive[0].name ? (
    <img className="cg-avatar" src={portrait} width="56" height="56" alt="" />
  ) : (
    <span aria-hidden className="cg-avatar">
      {parts[0][0]}
      {parts[parts.length - 1][0]}
    </span>
  );
}

type Sheet =
  | { kind: "topics" | "members" | "councilSources" | "executiveSources" }
  | { kind: "profile"; person: Person }
  | { kind: "group"; group: Group; political: boolean };
type Open = (sheet: Sheet) => void;
function SourcesButton({
  open,
  giunta = false,
}: {
  open: Open;
  giunta?: boolean;
}) {
  return (
    <button
      className="cg-source"
      aria-haspopup="dialog"
      onClick={() =>
        open({ kind: giunta ? "executiveSources" : "councilSources" })
      }
    >
      <Info size={16} aria-hidden /> Fonti
    </button>
  );
}
function CouncilSources() {
  return (
    <>
      <p>
        La presidente è compresa nei 24 consiglieri. Il sindaco si aggiunge ai
        24. I punti non indicano i posti reali.
      </p>
      <h3>Consiglio al {councilDate}</h3>
      <p>
        La pagina comunale del 1° giugno precede il subentro di Salvatore
        Gennaro Vescio.
      </p>
      <References ids={["comune", "appello", "anagrafe", "sub"]} />
      <h3>Comunali 2025</h3>
      <p>
        I seggi sono raggruppati per candidato sindaco collegato alle liste. I
        nomi tengono conto dei subentri.
      </p>
      <References ids={["elezioni", "proclamazione"]} />
      <h3>Appartenenze al {checkedDate}</h3>
      <p>
        Ricostruzione da comunicati e cronache. Le appartenenze politiche
        possono differire dai gruppi consiliari formali.
      </p>
      <p>
        Per Giancarlo Nicotera la cronaca riporta UDC. La denominazione del
        gruppo resta da verificare.
      </p>
      <References ids={blocks.flatMap((group) => group.sources)} />
    </>
  );
}
function ExecutiveSources() {
  return (
    <>
      <p>
        Le deleghe indicano le responsabilità politiche. Le pratiche
        amministrative spettano agli uffici.
      </p>
      <h3>Giunta del {executiveDate}</h3>
      <p>
        Le voci sono abbreviate. Ogni profilo rimanda alla rispettiva scheda del
        Comune.
      </p>
      <References ids={["giunta", "politici"]} />
      <h3>Immagini</h3>
      <p>
        Illustrazione di fantasia. Ritratto del sindaco ritagliato dalla scheda
        della Città di Lamezia Terme.
      </p>
      <SourceLink
        href={executive[0].profile!}
        text="Mario Murone · Città di Lamezia Terme"
      />
      <SourceLink
        href="https://www.comune.lamezia-terme.cz.it/it/legal_notices"
        text="Note legali del Comune"
      />
      <SourceLink
        href="https://creativecommons.org/licenses/by/4.0/deed.it"
        text="CC BY 4.0"
      />
    </>
  );
}
function Profile({ person, open }: { person: Person; open: Open }) {
  const group = blocks.find((g) =>
    g.members.some((m) => m.name === person.name),
  );
  return (
    <>
      <div className="cg-bio">
        <Avatar person={person} />
        <div>
          <small>{person.role}</small>
          <h3>{person.name}</h3>
        </div>
      </div>
      {person.deleghe && (
        <>
          <h3>Deleghe</h3>
          <ul>
            {person.deleghe.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p>Scheda comunale del {executiveDate}.</p>
        </>
      )}
      {group && person.origin2025 && (
        <>
          <h3>Candidatura 2025</h3>
          <p>{lists[person.origin2025] ?? person.origin2025}</p>
          <h3>Appartenenza ricostruita</h3>
          <p>
            {group.label} · {checkedDate}
          </p>
          <p>
            {group.label === "UDC"
              ? "La cronaca riporta la sigla UDC. Nome formale del gruppo da verificare."
              : "L’appartenenza politica può differire dal gruppo consiliare formale."}
          </p>
        </>
      )}
      {person.profile ? (
        <SourceLink href={person.profile} text="Scheda del Comune" />
      ) : (
        <References ids={["sub"]} />
      )}
      {person.originSource && (
        <SourceLink
          href={person.originSource}
          text="Dati elettorali del 2025"
        />
      )}
      {group && <References ids={group.sources} />}
      <SourcesButton open={open} giunta={!!person.deleghe} />
    </>
  );
}
function People({
  sheet,
  open,
}: {
  sheet: Extract<Sheet, { kind: "group" }> | null;
  open: Open;
}) {
  const people = sheet ? sheet.group.members : members;
  const byList = sheet && !sheet.political;
  const sorted = [...people].sort((a, b) => a.name.localeCompare(b.name, "it"));
  return (
    <>
      {sheet?.political ? (
        <>
          <p>
            Appartenenza politica ricostruita da fonti pubbliche al{" "}
            {checkedDate}.
          </p>
          <p>
            {sheet.group.label === "UDC"
              ? "Nome formale del gruppo da verificare."
              : "Può differire dal gruppo consiliare formale."}
          </p>
        </>
      ) : (
        <>
          {byList && <p>Seggi delle liste collegate alle comunali 2025.</p>}
          <p>
            Composizione al {councilDate}, inclusi i subentri. Il sindaco è
            indicato a parte.
          </p>
        </>
      )}
      {sorted.map((person) => (
        <button
          key={person.name}
          className="cg-row"
          onClick={() => open({ kind: "profile", person })}
        >
          <Avatar person={person} />
          <span>
            {person.name}
            <small>
              {byList && person.origin2025
                ? lists[person.origin2025]
                : person.role}
            </small>
          </span>
          <ChevronRight size={18} aria-hidden />
        </button>
      ))}
      {sheet && (
        <References ids={byList ? ["elezioni"] : sheet.group.sources} />
      )}
      <SourcesButton open={open} />
    </>
  );
}

type Pick = (d: string) => void;
function TopicList({
  entries,
  pick,
  names = false,
}: {
  entries: Topic[];
  pick: Pick;
  names?: boolean;
}) {
  return entries.map(({ d, i }) => (
    <button className="cg-row cg-topic" key={d} onClick={() => pick(d)}>
      <TopicIcon name={d} />
      <span>
        {d}
        {names && <small>{executive[i].name}</small>}
      </span>
      <ChevronRight size={18} aria-hidden />
    </button>
  ));
}
function Detail({
  sheet,
  open,
  pick,
}: {
  sheet: Sheet;
  open: Open;
  pick: Pick;
}) {
  switch (sheet.kind) {
    case "topics":
      return (
        <>
          <div className="cg-head">
            <small>Giunta comunale · {topics.length} voci</small>
            <SourcesButton open={open} giunta />
          </div>
          <TopicList entries={topics} pick={pick} />
        </>
      );
    case "members":
      return <People sheet={null} open={open} />;
    case "group":
      return <People sheet={sheet} open={open} />;
    case "profile":
      return <Profile person={sheet.person} open={open} />;
    case "executiveSources":
      return <ExecutiveSources />;
    case "councilSources":
      return <CouncilSources />;
  }
}
function sheetTitle(sheet: Sheet) {
  switch (sheet.kind) {
    case "topics":
      return "Tutte le deleghe";
    case "members":
      return "I " + members.length + " consiglieri";
    case "group":
      return sheet.group.label;
    case "profile":
      return sheet.person.deleghe ? "Giunta comunale" : "Consiglio comunale";
    default:
      return "Dati e fonti";
  }
}

// Each dot and the corresponding full-width row open the same list.
// Arc positions are illustrative. Group sizes are derived from the roster.
const seats = [14, 10]
  .flatMap((n, row) =>
    Array.from({ length: n }, (_, i) => {
      const angle = (Math.PI * (i + 0.48)) / (n - 0.04);
      const radius = row ? 111 : 156;
      return {
        angle,
        x: 175 - Math.cos(angle) * radius,
        y: 181 - Math.sin(angle) * radius,
      };
    }),
  )
  .sort((a, b) => a.angle - b.angle);
function Council({ open }: { open: Open }) {
  const [political, setPolitical] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const groups = political ? blocks : elected;
  const order = political ? [2, 8, 7, 4, 5, 9, 6, 1, 0, 3] : [1, 2, 0];
  const dots = order.flatMap((id) => groups[id].members.map(() => id));
  const color = (id: number) =>
    "var(--cg-p" + (political ? [0, 5, 1, 6, 7, 8, 2, 4, 3, 9][id] : id) + ")";
  const select = (group: Group) => {
    setActive(null);
    open({ kind: "group", group, political });
  };
  return (
    <>
      <div className="cg-head">
        <h2>Il Consiglio comunale</h2>
        <SourcesButton open={open} />
      </div>
      <div
        className="cg-tabs"
        role="group"
        aria-label="Composizione del Consiglio"
      >
        <button aria-pressed={!political} onClick={() => setPolitical(false)}>
          Elezioni 2025
        </button>
        <button aria-pressed={political} onClick={() => setPolitical(true)}>
          Appartenenze 2026
        </button>
      </div>
      <div className="cg-diagram">
        <svg
          className="cg-seats"
          viewBox="0 0 350 178"
          aria-hidden
          onPointerLeave={() => setActive(null)}
        >
          {seats.map(({ x, y }, i) => {
            const id = dots[i];
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={14.1}
                fill={color(id)}
                opacity={active === null || active === id ? 1 : 0.24}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setActive(id);
                }}
                onClick={() => select(groups[id])}
              >
                <title>{groups[id].label}</title>
              </circle>
            );
          })}
        </svg>
        <div className="cg-total">
          <b>{members.length}</b>consiglieri
        </div>
      </div>
      <p className="cg-caption" aria-live="polite">
        {political
          ? "Ricostruzione da comunicati e cronache"
          : "Seggi per coalizione · Comunali 2025"}
      </p>
      <div className={political ? "cg-parties cg-minor" : "cg-parties"}>
        {groups.map((group, i) => (
          <button
            key={group.label}
            aria-haspopup="dialog"
            onClick={() => select(group)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setActive(i);
            }}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
          >
            <i style={{ backgroundColor: color(i) }} aria-hidden />
            <span>{group.label}</span>
            <b>{group.members.length}</b>
            <ChevronRight size={18} aria-hidden />
          </button>
        ))}
      </div>
      <button
        className="cg-forward"
        aria-haspopup="dialog"
        onClick={() => open({ kind: "members" })}
      >
        Tutti i consiglieri <ArrowRight size={18} aria-hidden />
      </button>
    </>
  );
}

function Result({ topic: { d, i }, open }: { topic: Topic; open: Open }) {
  const person = executive[i];
  const other = person.deleghe!.filter((t) => t !== d);
  return (
    <>
      <h2 className="cg-subject">
        <TopicIcon name={d} />
        {d}
      </h2>
      <button
        className="cg-person"
        aria-haspopup="dialog"
        onClick={() => open({ kind: "profile", person })}
      >
        <Avatar person={person} />
        <span>
          <small>{person.role}</small>
          <strong>{person.name}</strong>
        </span>
        <ChevronRight aria-hidden />
      </button>
      {other.length > 0 && (
        <div className="cg-others">
          <h3>{other.length === 1 ? "Altra delega" : "Altre deleghe"}</h3>
          <ul>
            {other.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="cg-credit">
        <SourceLink href={person.profile!} text="Scheda del Comune" />
        <time dateTime={dates.executive}>{executiveDate}</time>
      </div>
    </>
  );
}

export default function ChiGoverna({
  query,
  setQuery,
}: {
  query: string;
  setQuery: Pick;
}) {
  const [stack, setStack] = useState<Sheet[]>([]);
  const sheet = stack.at(-1);
  const input = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const modalTitle = useRef<HTMLHeadingElement>(null);
  const restore = useRef<HTMLElement | null>(null);
  const searching = !!query.trim();
  const found = searching ? searchTopics(query) : [];
  function open(next: Sheet) {
    if (!sheet) restore.current = document.activeElement as HTMLElement;
    setStack((prev) => [...prev, next]);
  }
  useLayoutEffect(() => {
    if (sheet) modalTitle.current?.focus({ preventScroll: true });
  }, [sheet]);
  function pick(value: string) {
    setQuery(value);
    if (sheet) {
      restore.current = title.current;
      setStack([]);
    } else {
      title.current?.focus({ preventScroll: true });
    }
  }
  return (
    <>
      <div className="cg-query" role="search" aria-label="Cerca per delega">
        <label htmlFor="cg-q">
          <Search aria-hidden />
          <span className="sr-only">Chi si occupa di…</span>
        </label>
        <input
          id="cg-q"
          ref={input}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          placeholder="Chi si occupa di…"
          aria-controls="cg-stage"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setQuery("");
            }
            if (e.key === "Enter") {
              e.preventDefault();
              e.currentTarget.blur();
            }
          }}
        />
        {query && (
          <button
            className="cg-clear"
            aria-label="Cancella la ricerca"
            onClick={() => {
              setQuery("");
              input.current?.focus({ preventScroll: true });
            }}
          >
            <X size={18} aria-hidden />
          </button>
        )}
        <button
          className="cg-browse"
          aria-label="Sfoglia tutte le deleghe"
          aria-haspopup="dialog"
          onClick={() => open({ kind: "topics" })}
        >
          Deleghe <ChevronDown size={16} aria-hidden />
        </button>
      </div>
      <div id="cg-stage" className="cg-stage" tabIndex={-1} ref={title}>
        <div className="cg-council" aria-hidden={searching} inert={searching}>
          <Council open={open} />
        </div>
        <span role="status" className="sr-only">
          {!searching
            ? ""
            : found.length === 1
              ? found[0].d + " · " + executive[found[0].i].name
              : found.length + " deleghe trovate"}
        </span>
        {searching && (
          <section className="cg-answer" aria-label="Risultato per delega">
            <div className="cg-head">
              <span>Giunta comunale</span>
              <SourcesButton open={open} giunta />
            </div>
            {found.length === 1 ? (
              <Result topic={found[0]} open={open} />
            ) : (
              <>
                <h2>
                  {found.length
                    ? found.length + " deleghe"
                    : "Nessuna delega trovata"}
                </h2>
                {!found.length && (
                  <p>Prova con un altro termine o scegli un tema.</p>
                )}
                <TopicList
                  entries={
                    found.length
                      ? found
                      : topics.filter((t) =>
                          [
                            "Pubblica istruzione",
                            "Mobilità urbana",
                            "Lavori pubblici",
                            "Sport",
                          ].includes(t.d),
                        )
                  }
                  names={!!found.length}
                  pick={pick}
                />
              </>
            )}
            <button className="cg-forward" onClick={() => pick("")}>
              <ArrowLeft size={18} aria-hidden /> Torna al Consiglio
            </button>
          </section>
        )}
      </div>
      <Dialog
        open={!!sheet}
        onOpenChange={(visible) => {
          if (!visible) setStack([]);
        }}
      >
        {sheet && (
          <DialogContent
            className="cg-dialog"
            withCloseButton={false}
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              modalTitle.current?.focus();
            }}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              const target = restore.current;
              (target?.isConnected && target !== document.body
                ? target
                : title.current
              )?.focus({ preventScroll: true });
            }}
          >
            <div className="cg-head">
              {stack.length > 1 && (
                <button
                  aria-label="Indietro"
                  onClick={() => setStack((prev) => prev.slice(0, -1))}
                >
                  <ArrowLeft size={20} aria-hidden />
                </button>
              )}
              <DialogTitle tabIndex={-1} ref={modalTitle}>
                {sheetTitle(sheet)}
              </DialogTitle>
              <DialogClose aria-label="Chiudi">
                <X size={20} aria-hidden />
              </DialogClose>
            </div>
            <DialogDescription className="sr-only">
              Comune di Lamezia Terme · Chi governa
            </DialogDescription>
            <div
              className="cg-scroll"
              key={stack.length}
              role="region"
              aria-label={sheetTitle(sheet)}
              tabIndex={0}
            >
              <Detail sheet={sheet} open={open} pick={pick} />
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
