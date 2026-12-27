import { SectionCover } from "@/components/layout/SectionCover";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useSearch } from "wouter";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronRight,
  CircleDashed,
  Clock3,
  FileText,
  FolderSearch,
  LayoutGrid,
  LockKeyhole,
  Search,
  X,
  type LucideIcon,
  ClipboardList,
  Landmark,
  Scale,
  Map,
  ShieldCheck,
  Building2,
  HandCoins,
  KeyRound,
  Network,
  UsersRound,
  ScanSearch,
  Database,
  MessagesSquare,
  Workflow,
  BriefcaseBusiness,
  FileCheck2,
  Route,
  RotateCcw,
  Activity,
  FolderOpen,
} from "lucide-react";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { funzioni, nature, type Edizione } from "@/lib/presidi/tipi";
import { osservazioni, type Quadro } from "@/lib/presidi/quadro";
import {
  colori,
  copertura,
  daSeguire,
  esporta,
  gruppi,
  lettura,
  livelli,
  nelle,
  percorsi,
  seleziona,
  statoScheda,
  type Gruppo,
  type Livello,
  type Filtri,
} from "@/lib/presidi/osservatorio";
import { Lettura, Segui, type Salva } from "./presidi/Lettura";
import { data } from "./presidi/Fonte";
import { Casi, type ApriCaso } from "./presidi/Casi";
import { conta, stati } from "@/lib/presidi/fatto";
import { Fonti, Metodo } from "./presidi/Fonti";
import { Mandato } from "./presidi/Mandato";
import {
  leggiMandato,
  inizioMandato,
  type VistaMandato,
} from "@/lib/presidi/periodi";
import { perMandato } from "@/lib/presidi/selezioneMandato";
import "./presidi.css";

const indirizzo = withPublicBasePath("/data/presidi.json");
const chiave = "lt-presidi-salvate-v1";
const viste = [
  ["quadro", "Quadro", LayoutGrid],
  ["casi", "Casi", ScanSearch],
  ["schede", "Schede", ClipboardList],
  ["fonti", "Fonti e novità", Activity],
  ["salvate", "Salvate", Bookmark],
] as const;
const simboli: Record<string, LucideIcon> = {
  AMF: ShieldCheck,
  APP: BriefcaseBusiness,
  AUT: FileCheck2,
  URB: Map,
  POL: ShieldCheck,
  PAT: Building2,
  BEN: HandCoins,
  CONF: KeyRound,
  SPL: Network,
  SOC: Landmark,
  GOV: ClipboardList,
  ORG: UsersRound,
  CTL: ScanSearch,
  AML: Scale,
  DAT: Database,
  FOI: FolderSearch,
  WHB: LockKeyhole,
  COO: MessagesSquare,
};
const notazione: Record<Livello, LucideIcon> = {
  fatti: ScanSearch,
  fonti: FileText,
  lacune: CircleDashed,
  interne: LockKeyhole,
};
const preferiti = (): string[] => {
  try {
    const a: unknown = JSON.parse(localStorage.getItem(chiave) ?? "[]");
    return Array.isArray(a)
      ? Array.from(
          new Set(
            a.filter(
              (x) => typeof x === "string" && /^[A-Z]{3,4}-\d{2}$/.test(x),
            ),
          ),
        )
      : [];
  } catch {
    return [];
  }
};
const tutti = { area: "", gruppo: "", natura: "", percorso: "", cerca: "" };
function leggi(params: URLSearchParams): Filtri {
  const area = params.get("funzione") ?? "",
    gruppo = params.get("gruppo") ?? "",
    natura = params.get("natura") ?? "",
    percorso = params.get("percorso") ?? "";
  return {
    area: Object.hasOwn(funzioni, area) ? area : "",
    gruppo: Object.hasOwn(gruppi, gruppo) ? gruppo : "",
    natura: Object.hasOwn(nature, natura) ? natura : "",
    percorso: percorsi.some((p) => p.id === percorso) ? percorso : "",
    cerca: "",
  };
}
function Scarica({
  righe,
  mandato,
}: {
  righe: Quadro[];
  mandato: VistaMandato;
}) {
  return (
    <button
      className="po-action"
      disabled={!righe.length}
      type="button"
      onClick={() => {
        const url = URL.createObjectURL(
          new Blob([esporta(righe, mandato)], {
            type: "text/csv;charset=utf-8",
          }),
        );
        const a = document.createElement("a");
        a.href = url;
        a.download =
          "presidi-lamezia-" + mandato + "-" + righe.length + "-schede.csv";
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      }}
    >
      <ArrowDownToLine /> Scarica CSV
    </button>
  );
}

function Copertura({
  elenco,
  filtra,
}: {
  elenco: Quadro[];
  filtra: (g: Gruppo) => void;
}) {
  const [hover, scegli] = useState<Livello | null>(null);
  const n = elenco.length;
  const blocchi = colori.map((key) => ({
    key,
    tot: elenco.filter((q) => copertura(q) === key).length,
  }));
  const spicchi = blocchi.flatMap(({ key, tot }) =>
    Array<Livello>(tot).fill(key),
  );
  return (
    <section className="po-cover">
      <h2>Cosa possiamo verificare</h2>
      <div className="po-cover-body">
        <div className="po-wheel" aria-hidden="true">
          <svg viewBox="0 0 200 200" focusable="false">
            {spicchi.map((k, i) => (
              <line
                key={i}
                x1={100}
                x2={100}
                y1={5}
                y2={hover === k ? 31 : 26}
                strokeWidth={6}
                strokeLinecap="round"
                transform={"rotate(" + (i * 360) / n + " 100 100)"}
                className={k}
                opacity={hover && hover !== k ? 0.26 : 1}
              />
            ))}
          </svg>
          <div>
            <strong>
              {hover ? blocchi.find((b) => b.key === hover)?.tot : n}
            </strong>
            <span>{hover ? livelli[hover] : "schede"}</span>
          </div>
        </div>
        <div className="po-key">
          {blocchi.map(({ key, tot }) => {
            const Icon = notazione[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => filtra(key)}
                onFocus={() => scegli(key)}
                onBlur={() => scegli(null)}
                onMouseEnter={() => scegli(key)}
                onMouseLeave={() => scegli(null)}
              >
                <Icon className={key} />
                <span>{livelli[key]}</span>
                <b>{tot}</b>
                <ChevronRight size={16} />
              </button>
            );
          })}
        </div>
      </div>
      <p>
        Un tratto per scheda. Una verifica può riguardare un solo passaggio.
      </p>
    </section>
  );
}

function QuadroGenerale({
  elenco,
  d,
  apri,
  imposta,
  vai,
}: {
  elenco: Quadro[];
  d: Edizione;
  apri: (id: string, prova?: string) => void;
  imposta: (f: Partial<Filtri>) => void;
  vai: Salva;
}) {
  const [sezione, cambia] = useState<"aree" | "percorsi">("aree");
  const [anteprima, mostra] = useState<Quadro | null>(null);
  const selezione = daSeguire(elenco);
  const rilevazione = lettura(d);
  const formali = d.attuali.some(
    (r) => r.conformita === "conforme" || r.conformita === "non conforme",
  );
  return (
    <>
      <div className="po-hero">
        <Copertura elenco={elenco} filtra={(gruppo) => imposta({ gruppo })} />
        <section className="po-open">
          <h2>In primo piano</h2>
          {[
            ["anac-avvio", "Avvii prima della stipula"],
            ["pareri-preventivi", "Pareri prima della seduta"],
            ["pnrr-sal", "Liquidazioni su stato di avanzamento"],
            ["anac-chiusura", "Certificazioni dopo l’ultimazione"],
            ["riuso-lavori", "Fine lavori registrata"],
            ["pnrr-pagamenti", "Progetti con importo noto"],
            ["riuso-attivita", "Siti con attività datata"],
          ]
            .filter(([id]) => d.prove.some((p) => p.id === id))
            .slice(0, 3)
            .map(([id, titolo]) => {
              const p = d.prove?.find((v) => v.id === id);
              if (!p) return null;
              const n = conta(p.casi);
              const anticipo = id === "anac-avvio";
              const num = anticipo ? n.da_verificare : n.riscontrato;
              const den = anticipo ? num + n.riscontrato : p.casi.length;
              return (
                <button
                  type="button"
                  key={id}
                  onClick={() => apri(p.scheda, id)}
                >
                  <span className="pf-fraction">
                    {den ? (
                      <>
                        {num}
                        <small> / {den}</small>
                      </>
                    ) : (
                      "n.d."
                    )}
                  </span>
                  <span>
                    <strong>{titolo}</strong>
                    <span className="po-task">
                      {anticipo
                        ? "CIG con date confrontabili"
                        : id === "pnrr-sal"
                          ? "Progetti con liquidazioni esaminate"
                          : id === "pareri-preventivi"
                            ? "Delibere esaminate"
                            : p.unita + " esaminati"}{" "}
                      · {p.scheda}
                    </span>
                  </span>
                  <ArrowUpRight />
                </button>
              );
            })}
          {!d.prove?.length && <p>Verifiche per caso in aggiornamento.</p>}
        </section>
      </div>
      {!!selezione.length && (
        <div className="pf-follow">
          <b>Seguiti aperti</b>
          {selezione.map((v) => (
            <button
              key={v.id}
              type="button"
              className="po-back"
              title={v.riga}
              onClick={() => apri(v.id)}
            >
              {v.titolo} <ArrowUpRight />
            </button>
          ))}
        </div>
      )}
      <div className="po-heading po-switch">
        <h2>Esplora i controlli</h2>
        <div
          role="group"
          aria-label="Organizza le verifiche"
          className="po-pick"
        >
          <button
            type="button"
            aria-pressed={sezione === "aree"}
            onClick={() => cambia("aree")}
          >
            <LayoutGrid />
            Per funzione
          </button>
          <button
            type="button"
            aria-pressed={sezione === "percorsi"}
            onClick={() => cambia("percorsi")}
          >
            <Route />
            Per percorso
          </button>
        </div>
      </div>
      {sezione === "aree" ? (
        <>
          <div className="po-tip" aria-live="polite">
            {anteprima ? (
              <>
                <b>{anteprima.s.id}</b> {anteprima.s.titolo} ·{" "}
                {livelli[copertura(anteprima)]}
              </>
            ) : (
              <>Seleziona una funzione o un numero.</>
            )}
          </div>
          <div className="po-map">
            {Object.entries(funzioni).map(([codice, nome]) => {
              const area = elenco
                .filter((q) => q.s.id.startsWith(codice + "-"))
                .sort((a, b) => a.s.id.localeCompare(b.s.id));
              const Icon = simboli[codice] ?? Landmark;
              return (
                <div
                  key={codice}
                  className={"po-area" + (area.length > 6 ? " po-wide" : "")}
                >
                  <button
                    type="button"
                    className="po-name"
                    onClick={() => imposta({ area: codice })}
                  >
                    <Icon />
                    <span>{nome}</span>
                    <ChevronRight />
                  </button>
                  <div className="po-cells">
                    {area.map((q) => {
                      const label =
                        q.s.id +
                        " · " +
                        q.s.titolo +
                        " · " +
                        livelli[copertura(q)];
                      return (
                        <button
                          type="button"
                          key={q.s.id}
                          className={copertura(q)}
                          title={label}
                          aria-label={label}
                          onFocus={() => mostra(q)}
                          onBlur={() => mostra(null)}
                          onMouseEnter={() => mostra(q)}
                          onMouseLeave={() => mostra(null)}
                          onClick={() => apri(q.s.id)}
                        >
                          {q.s.id.split("-")[1]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="po-legend">
            {colori.map((c) => (
              <span className={c} key={c}>
                {livelli[c]}
              </span>
            ))}
          </div>
        </>
      ) : (
        <div className="po-paths">
          {percorsi.map((p) => (
            <button
              type="button"
              key={p.id}
              onClick={() => imposta({ percorso: p.id })}
            >
              <span className="po-kicker">
                <Workflow size={15} /> {p.passi.length} tappe
              </span>
              <strong>
                {p.titolo} <ArrowRight />
              </strong>
              <span>{p.intro}</span>
            </button>
          ))}
        </div>
      )}
      <div className="po-heading">
        <h2>Che cosa sappiamo</h2>
        <button className="po-back" onClick={() => vai("metodo")}>
          Come leggere i risultati <ArrowRight />
        </button>
      </div>
      <div className="po-responses">
        {(
          [
            ["autorita", "Rilievi delle autorità"],
            ["organizzazione", "Criticità organizzative"],
            ["carenza", "Carenze informative"],
            ["valutati", "Inadempimenti accertati"],
          ] as const
        ).map(([g, t]) => {
          const nd = g === "valutati" && !formali;
          return (
            <button
              key={g}
              type="button"
              onClick={() => (nd ? vai("metodo") : imposta({ gruppo: g }))}
            >
              <small>{t}</small>
              <strong>
                {nd ? "Non valutati" : elenco.filter((q) => nelle(q, g)).length}
              </strong>
              <ArrowUpRight />
            </button>
          );
        })}
      </div>
      <p className="po-note">
        Le categorie possono sovrapporsi. Ogni esito riguarda il singolo
        procedimento.
      </p>
      <button type="button" className="po-band" onClick={() => vai("fonti")}>
        <Clock3 />
        <span>
          <b>Rubriche del portale</b> {rilevazione.valide} rubriche lette su{" "}
          {d.serie.fonti.length} · {rilevazione.vuote} con griglia vuota
        </span>
        <ArrowRight />
      </button>
    </>
  );
}

export function Quaderno({ d: archivio }: { d: Edizione }) {
  const search = useSearch();
  const [, navigate] = useLocation();
  const params = new URLSearchParams(search);
  const cod = params.get("scheda");
  const [cerca, scrivi] = useState("");
  const prova = params.get("prova") ?? "",
    caso = params.get("caso") ?? "";
  // I vecchi link diretti non contengono il parametro mandato. Aprono
  // comunque il caso nel suo periodo, senza contaminarne i conteggi.
  const destinazione = archivio.prove
    .find((p) => p.scheda === cod && p.id === prova)
    ?.casi.find((c) => c.id === caso);
  const richiesto = leggiMandato(params.get("mandato"));
  const mandato =
    richiesto === "tutti"
      ? richiesto
      : (destinazione?.tempo?.ambito ?? richiesto);
  const d = useMemo(() => perMandato(archivio, mandato), [archivio, mandato]);
  const ereditati =
    mandato === "attuale" && params.get("origine") === "precedente";
  const filtroCasi = {
    cerca,
    stato: Object.hasOwn(stati, params.get("stato") ?? "")
      ? params.get("stato")!
      : "",
    eredita: ereditati,
    scheda: d.prove?.some((p) => p.scheda === params.get("controllo"))
      ? params.get("controllo")!
      : "",
  };
  const [salvate, aggiorna] = useState(preferiti);
  const [errore, avvisa] = useState(false);
  const testata = useRef<HTMLDivElement>(null);
  const prima = useRef(true);
  const elenco = useMemo(() => d.schede.map((s) => osservazioni(d, s)), [d]);
  const salvateQui = elenco.filter((q) => salvate.includes(q.s.id));
  const vista = params.get("vista") ?? "quadro";
  const attiva =
    viste.some((v) => v[0] === vista) || vista === "metodo" ? vista : "quadro";
  const filtri = { ...leggi(params), cerca };
  const item = elenco.find((q) => q.s.id === cod);
  const percorso = percorsi.find((p) => p.id === filtri.percorso);
  const base = attiva === "salvate" ? salvateQui : elenco;
  const righe = seleziona(base, filtri);
  const categoria = item?.s.id.split("-")[0];
  const sequenza = percorso
    ? seleziona(elenco, { ...tutti, percorso: percorso.id })
    : elenco.filter((q) => q.s.id.startsWith(categoria + "-"));
  const ultima = lettura(d);
  const mostra = attiva === "schede" || attiva === "salvate";
  useEffect(() => {
    if (!prima.current && testata.current) {
      testata.current.focus({ preventScroll: true });
      testata.current.scrollIntoView?.({ block: "start" });
    }
    prima.current = false;
  }, [attiva, cod, prova, caso, mandato, ereditati]);
  function scegliMandato(v: VistaMandato) {
    if (v === mandato) return;
    const u = new URLSearchParams(search);
    u.delete("prova");
    u.delete("caso");
    u.delete("origine");
    if (v === "attuale") u.delete("mandato");
    else u.set("mandato", v);
    navigate("/presidi" + (u.size ? "?" + u.toString() : ""));
  }
  function continuita() {
    scrivi("");
    navigate(
      "/presidi?vista=casi" +
        (ereditati && attiva === "casi" ? "" : "&origine=precedente"),
    );
  }
  function percorsoUrl(v: string, f: Filtri, id?: string, periodo = mandato) {
    const u = new URLSearchParams();
    if (v !== "quadro") u.set("vista", v);
    if (periodo !== "attuale") u.set("mandato", periodo);
    if (f.area) u.set("funzione", f.area);
    if (f.natura) u.set("natura", f.natura);
    if (f.gruppo) u.set("gruppo", f.gruppo);
    if (f.percorso) u.set("percorso", f.percorso);
    if (id) u.set("scheda", id);
    if (v === "casi" && attiva === "casi" && periodo === mandato) {
      if (ereditati) u.set("origine", "precedente");
      if (filtroCasi.stato) u.set("stato", filtroCasi.stato);
      if (filtroCasi.scheda) u.set("controllo", filtroCasi.scheda);
    }
    return "/presidi" + (u.size ? "?" + u.toString() : "");
  }
  function cambia(v: string, f: Partial<Filtri> = {}, replace = false) {
    scrivi("");
    navigate(percorsoUrl(v, { ...tutti, ...f }), { replace });
  }
  function modifica(f: Partial<Filtri>) {
    navigate(percorsoUrl(attiva, { ...filtri, ...f }), { replace: true });
  }
  function apri(id: string, controllo?: string) {
    const parametro = controllo
      ? "&prova=" + encodeURIComponent(controllo)
      : "";
    navigate(percorsoUrl(attiva, filtri, id) + parametro, { replace: !!cod });
  }
  const apriCaso: ApriCaso = ({ prova: p, caso: c }) => {
    const f =
      percorso && !percorso.passi.some(([k]) => k === p.scheda)
        ? { ...filtri, percorso: "" }
        : filtri;
    const periodo =
      mandato === "tutti" ? mandato : (c.tempo?.ambito ?? mandato);
    if (periodo !== mandato) scrivi("");
    navigate(
      percorsoUrl(attiva, f, p.scheda, periodo) +
        "&" +
        new URLSearchParams({ prova: p.id, caso: c.id }).toString(),
      { replace: !!cod },
    );
  };
  function chiudi() {
    navigate(percorsoUrl(attiva, filtri), { replace: true });
  }
  function salva(id: string) {
    const next = salvate.includes(id)
      ? salvate.filter((v) => v !== id)
      : [...salvate, id];
    aggiorna(next);
    try {
      localStorage.setItem(chiave, JSON.stringify(next));
      avvisa(false);
    } catch {
      avvisa(true);
    }
  }

  return (
    <div className="civic-wrap presidi" ref={testata} tabIndex={-1}>
      {errore && (
        <p role="status">
          Memoria del browser non disponibile. La selezione resta solo in questa
          pagina.
        </p>
      )}
      {item ? (
        <>
          <Mandato
            valore={mandato}
            prove={archivio.prove.filter((p) => p.scheda === item.s.id)}
            scegli={scegliMandato}
          />
          <Lettura
            key={JSON.stringify([item.s.id, prova, caso])}
            mandato={mandato}
            prove={archivio.prove}
            apriCaso={apriCaso}
            prova={prova}
            caso={caso}
            q={item}
            chiudi={chiudi}
            ritorno={
              attiva === "casi"
                ? "Torna ai casi"
                : attiva === "schede"
                  ? "Torna alle schede"
                  : attiva === "fonti"
                    ? "Torna alle fonti"
                    : attiva === "salvate"
                      ? "Torna alle salvate"
                      : "Torna al quadro"
            }
            salvata={salvate.includes(item.s.id)}
            salva={salva}
            adiacenti={sequenza}
            apri={apri}
            percorso={percorso}
          />
        </>
      ) : (
        <>
          <SectionCover section="presidi" title="Presìdi comunali">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <Link href="/piao" className="inline-flex min-h-11 items-center gap-2 text-sm">
                PIAO 2026–2028 · Misure e scadenze <ArrowRight size={16} aria-hidden />
              </Link>
              <div className="po-meta">
                {elenco.length} schede · {Object.keys(funzioni).length} funzioni
              </div>
              <span>
                {ultima.data
                  ? "Rubriche · " + data(ultima.data)
                  : "Rubriche non disponibili"}
              </span>
              <button
                className="po-back"
                type="button"
                onClick={() => cambia("metodo")}
              >
                <BookOpen /> Metodo e dati
              </button>
            </div>
          </SectionCover>
          <nav className="po-nav" aria-label="Presìdi comunali">
            {viste.map(([id, nome, Icon]) => (
              <button
                key={id}
                type="button"
                aria-label={nome}
                aria-current={attiva === id ? "page" : undefined}
                onClick={() => cambia(id)}
              >
                <Icon />
                <span>
                  {id === "fonti" ? (
                    <>
                      Fonti<span className="pf-wide"> e novità</span>
                    </>
                  ) : (
                    nome
                  )}
                </span>
                {id === "salvate" && salvateQui.length > 0 && (
                  <b>{salvateQui.length}</b>
                )}
              </button>
            ))}
          </nav>
          <Mandato
            valore={mandato}
            prove={archivio.prove}
            scegli={scegliMandato}
            continuita={continuita}
            ereditati={ereditati && attiva === "casi"}
          />
          {cod && !item && (
            <p role="alert">
              Il codice richiesto non corrisponde a una scheda del repertorio.
            </p>
          )}
          {attiva === "quadro" && (
            <QuadroGenerale
              elenco={elenco}
              d={d}
              apri={apri}
              imposta={(f) => cambia("schede", f)}
              vai={cambia}
            />
          )}
          {attiva === "casi" && (
            <Casi
              key={mandato + String(ereditati)}
              elenco={elenco}
              prove={d.prove ?? []}
              apri={apriCaso}
              f={filtroCasi}
              cambia={(f) => {
                scrivi(f.cerca);
                const u = new URLSearchParams({ vista: "casi" });
                if (mandato !== "attuale") u.set("mandato", mandato);
                if (f.eredita) u.set("origine", "precedente");
                if (f.stato) u.set("stato", f.stato);
                if (f.scheda) u.set("controllo", f.scheda);
                navigate("/presidi?" + u.toString(), { replace: true });
              }}
            />
          )}
          {attiva === "metodo" && <Metodo d={d} />}
          {attiva === "fonti" && <Fonti d={d} apri={apri} />}
          {mostra && (
            <>
              {attiva === "salvate" && (
                <p className="po-note">
                  <BookmarkCheck size={17} /> Le schede salvate sono disponibili
                  su questo browser.{" "}
                  {d.cronologia.periodi[0]?.precedente
                    ? "Schede aggiornate nell’ultima edizione tra quelle salvate · " +
                      salvateQui.filter((q) => q.novita).length
                    : "Vedrai qui le novità dalle prossime rilevazioni."}
                </p>
              )}
              {percorso && (
                <div className="po-itinerary">
                  <span className="po-kicker">
                    <Route size={16} /> Percorso · {percorso.passi.length} tappe
                  </span>
                  <h2>{percorso.titolo}</h2>
                  <p>
                    {percorso.intro} Verifica quali tappe si applicano allo
                    stesso caso.
                  </p>
                </div>
              )}
              {(attiva !== "salvate" || !!salvateQui.length) && (
                <>
                  <div className="po-filters">
                    <label className="po-find">
                      <Search />
                      <input
                        placeholder="Tema, atto, CIG o codice"
                        aria-label="Cerca fra le schede"
                        value={cerca}
                        onChange={(e) => scrivi(e.target.value)}
                      />
                      {cerca && (
                        <button
                          type="button"
                          aria-label="Cancella ricerca"
                          onClick={() => scrivi("")}
                        >
                          <X size={15} />
                        </button>
                      )}
                    </label>
                    <select
                      aria-label="Funzione comunale"
                      value={filtri.area}
                      onChange={(e) => modifica({ area: e.target.value })}
                    >
                      <option value="">Tutte le funzioni</option>
                      {Object.entries(funzioni).map(([id, f]) => (
                        <option key={id} value={id}>
                          {f}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Tipo di riscontro"
                      value={filtri.gruppo}
                      onChange={(e) => modifica({ gruppo: e.target.value })}
                    >
                      <option value="">Tutti i riscontri</option>
                      {Object.entries(gruppi).map(([id, g]) => (
                        <option key={id} value={id}>
                          {g}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Natura della misura"
                      value={filtri.natura}
                      onChange={(e) => modifica({ natura: e.target.value })}
                    >
                      <option value="">Tutte le misure</option>
                      {Object.entries(nature).map(([id, n]) => (
                        <option key={id} value={id}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="po-heading po-results">
                    <span role="status">
                      {righe.length === 1
                        ? "1 scheda"
                        : righe.length + " schede"}
                    </span>
                    <div className="po-tools">
                      <button
                        type="button"
                        className="po-back"
                        onClick={() => cambia(attiva, {}, true)}
                      >
                        <RotateCcw /> Azzera
                      </button>
                      <Scarica mandato={mandato} righe={righe} />
                    </div>
                  </div>
                </>
              )}
              {!righe.length && (
                <div className="po-empty">
                  <FolderOpen />
                  <h2>
                    {attiva === "salvate" && !salvateQui.length
                      ? "Nessuna scheda salvata"
                      : "Nessuna scheda per questi filtri"}
                  </h2>
                  {attiva === "salvate" && !salvateQui.length && (
                    <p>
                      Usa il segnalibro sulla scheda che vuoi ritrovare qui.
                    </p>
                  )}
                  <button
                    type="button"
                    className="po-back"
                    onClick={() => cambia("schede")}
                  >
                    Mostra tutte <ArrowRight />
                  </button>
                </div>
              )}
              <div className="po-list">
                {righe.map((q) => {
                  const { s } = q;
                  const passo =
                    percorso?.passi.findIndex(([id]) => id === s.id) ?? -1;
                  const numero = q.prove.reduce((n, p) => n + p.casi.length, 0);
                  const livello = copertura(q),
                    Icon = notazione[livello];
                  return (
                    <div key={s.id} className="po-entry">
                      <button
                        className="po-openitem"
                        type="button"
                        onClick={() => apri(s.id)}
                      >
                        <span className="po-refno">
                          {passo >= 0 ? (
                            <span className="po-step">
                              {String(passo + 1).padStart(2, "0")}
                            </span>
                          ) : (
                            <Icon size={20} />
                          )}
                          <span>{s.id}</span>
                        </span>
                        <span className="po-text">
                          <small>
                            {s.funzione} · {nature[s.natura]}
                          </small>
                          <b>{s.titolo}</b>
                          {q.prove.length > 0 && (
                            <span>
                              {q.prove.length === 1
                                ? q.prove[0].domanda
                                : q.prove.length + " controlli per caso"}
                            </span>
                          )}
                        </span>
                        <span className="po-info">
                          <span className={"po-tag " + livello}>
                            {statoScheda(q)}
                          </span>
                          <small>
                            {[
                              q.prove.length
                                ? numero === 1
                                  ? "1 verifica"
                                  : numero + " verifiche"
                                : q.documenti.length
                                  ? q.documenti.length + " rif."
                                  : q.misure.length
                                    ? q.misure.length + " misure"
                                    : "",
                              q.novita ? "Aggiornata" : "",
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </small>
                        </span>
                        <ChevronRight />
                      </button>
                      <Segui
                        q={q}
                        salva={salva}
                        salvata={salvate.includes(s.id)}
                      />
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
export function Presidi() {
  const {
    data: d,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["presidi", indirizzo],
    queryFn: async ({ signal }) => {
      const res = await fetch(indirizzo, { signal, cache: "no-cache" });
      if (!res.ok) throw Error();
      const d: Edizione = await res.json();
      if (
        d.mandati?.inizio !== inizioMandato ||
        d.versione !== "0.4" ||
        !d.schede?.length ||
        !d.cronologia?.periodi
      )
        throw Error();
      return d;
    },
  });
  if (!d)
    return (
      <div className="civic-wrap presidi" role="status">
        {isError ? (
          <>
            Dati dei presìdi non disponibili.{" "}
            <button onClick={() => refetch()}>Riprova</button>
          </>
        ) : (
          "Caricamento delle schede…"
        )}
      </div>
    );
  return <Quaderno d={d} />;
}
