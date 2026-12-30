import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { leggiCarta, leggiCronaca, leggiFatti, type Carta as DatiCarta, type Fatto } from "@/lib/atlante/carta";
import { estensione, type Forma } from "@/lib/atlante/spalma";
import { MINIMO, leggiZone } from "@/lib/atlante/zone";
import {
  STATISTICHE, TEMI, numero, perZona, prepara, temaDi, type Dati, type Quadro, type Riga, type Statistica,
} from "@/lib/atlante/statistiche";
import { Carta, inquadra, tinta, type Traccia, type Vista } from "./Carta";
import "./atlante.css";

const SOPRA = [
  { id: "cronaca", nome: "Cronaca" },
  { id: "atti", nome: "Atti" },
  { id: "incidenti", nome: "Incidenti" },
  { id: "piste", nome: "Piste ciclabili" },
  { id: "fermate", nome: "Fermate" },
] as const;
type Sopra = (typeof SOPRA)[number]["id"];
/** Sopra una statistica non si ripetono i suoi stessi fatti. */
const STESSI: Record<string, Sopra> = {
  reati: "cronaca", cronaca: "cronaca", atti: "atti", proposte: "atti", spesa: "atti", sedute: "atti",
  notizie: "incidenti", autobus: "fermate",
};
const PRIME = 6;
const maiuscola = (s: string) => (s.startsWith("nW") ? s : s.charAt(0).toUpperCase() + s.slice(1));

function indirizzo() {
  const p = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const dato = p.get("dato") ?? "";
  return {
    dato: STATISTICHE.some((s) => s.id === dato) ? dato : STATISTICHE[0].id,
    sopra: SOPRA.map(({ id }) => id).filter((id) => p.get("sopra")?.split(",").includes(id)),
    zone: p.get("per") === "zone",
  };
}
function centro(f: Forma): { x: number; y: number } {
  const t = f.punti ?? f.linee?.flat();
  if (t?.length) {
    let x = 0, y = 0;
    for (let i = 0; i < t.length; i += 2) { x += t[i]; y += t[i + 1]; }
    return { x: (2 * x) / t.length, y: (2 * y) / t.length };
  }
  const [x0, y0, x1, y1] = estensione(f);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
}
function raccogli(chiave: string, fatti: Fatto[], carta: DatiCarta): Traccia {
  const n = new Map<string, number>();
  for (const { luoghi } of fatti) for (const id of luoghi) n.set(id, (n.get(id) ?? 0) + 1);
  return {
    chiave,
    punti: [...n].flatMap(([id, quanti]) => {
      const l = carta.luogo(id);
      return l && l.metodo !== "comune" ? [{ ...centro(l.forma), n: quanti }] : [];
    }).sort((a, b) => b.n - a.n),
  };
}

function Legenda({ quadro, statistica, zone }: { quadro: Quadro; statistica: Statistica; zone: boolean }) {
  const { soglie, conteggi } = quadro;
  const quante = soglie.length + 1;
  const divergente = statistica.tipo === "maglia" && !!statistica.divergente;
  const massimo = Math.max(1, ...(conteggi ?? []));
  const discreta = statistica.id === "bici";
  const vuoti = quadro.disegno.tipo === "maglia" && quadro.disegno.valori.some((v) => v === null);
  return (
    <div className="au-legenda">
      <ol aria-label={`Scala, ${statistica.unita}`} data-conteggi={!!conteggi || undefined}>
        {Array.from({ length: quante }, (_, i) => (
          <li key={i} title={conteggi ? `${conteggi[i]} ${zone ? "zone" : statistica.tipo === "maglia" ? statistica.tessere : ""}` : undefined}>
            {conteggi && <span className="au-colonna" aria-hidden><i style={{ height: `${(100 * conteggi[i]) / massimo}%`, background: `var(--au-${tinta(i, quante, divergente)})` }} /></span>}
            <i style={{ background: `var(--au-${tinta(i, quante, divergente)})` }} aria-hidden />
            <small>
              {discreta ? i
                : i < soglie.length ? <><span className="sr-only">fino a </span>{numero(soglie[i], 2)}</>
                : <>oltre</>}
            </small>
          </li>
        ))}
      </ol>
      {vuoti && <p><i className="au-trama" aria-hidden /> Senza dato</p>}
    </div>
  );
}

export default function AtlanteUnico() {
  const [avvio] = useState(indirizzo);
  const [dato, setDato] = useState(avvio.dato);
  const [sopra, setSopra] = useState<Sopra[]>(avvio.sopra);
  /** L’unità di lettura: la più fine che la fonte consente, o le zone del catalogo. */
  const [zone, setZone] = useState(avvio.zone);
  const [carta, setCarta] = useState<DatiCarta>();
  const [altri, setAltri] = useState<Omit<Dati, "carta">>({});
  const [errore, setErrore] = useState(false);
  const [prova, setProva] = useState(0);
  const [vista, setVista] = useState<Vista | null>(null);
  const [scelta, setScelta] = useState<Riga | null>(null);
  const [testo, setTesto] = useState("");
  const [intera, setIntera] = useState(false);
  const [bassi, setBassi] = useState(false);
  const [tutte, setTutte] = useState(false);
  const dialogo = useRef<HTMLDialogElement>(null);
  const anteprima = useRef<HTMLDivElement>(null);
  const radice = useRef<HTMLElement>(null);
  const statistica = STATISTICHE.find((s) => s.id === dato)!;
  const tema = temaDi(dato);
  const stessa = STESSI[dato];
  const sommabile = perZona(statistica);
  const aZone = zone && sommabile;

  const vuoleFatti = tema.id === "atti" || dato === "notizie" || sopra.includes("atti") || sopra.includes("incidenti");
  const vuoleCronaca = tema.id === "cronaca" || sopra.includes("cronaca");
  const vuoleZone = aZone || statistica.tipo === "termici";
  useEffect(() => {
    let attivo = true;
    setErrore(false);
    const fallisci = () => { if (attivo) setErrore(true); };
    if (!carta) leggiCarta().then((c) => { if (attivo) setCarta(c); }, fallisci);
    if (vuoleFatti && !altri.fatti)
      leggiFatti().then((fatti) => { if (attivo) setAltri((a) => ({ ...a, fatti })); }, fallisci);
    if (vuoleCronaca && !altri.cronaca)
      leggiCronaca().then((cronaca) => { if (attivo) setAltri((a) => ({ ...a, cronaca })); }, fallisci);
    if (vuoleZone && !altri.zone)
      leggiZone().then((z) => { if (attivo) setAltri((a) => ({ ...a, zone: z })); }, fallisci);
    return () => { attivo = false; };
  }, [vuoleFatti, vuoleCronaca, vuoleZone, prova]);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (dato === STATISTICHE[0].id) p.delete("dato"); else p.set("dato", dato);
    if (sopra.length) p.set("sopra", sopra.join(",")); else p.delete("sopra");
    if (zone) p.set("per", "zone"); else p.delete("per");
    const cerca = p.toString().replaceAll("%2C", ",");
    const nuovo = window.location.pathname + (cerca ? "?" + cerca : "") + window.location.hash;
    if (nuovo !== window.location.pathname + window.location.search + window.location.hash)
      window.history.replaceState(window.history.state, "", nuovo);
  }, [dato, sopra, zone]);

  const quadro = useMemo(
    () => (carta ? prepara(statistica, { carta, ...altri }, aZone) : null),
    [carta, statistica, altri, aZone],
  );
  const tracce = useMemo(() => {
    if (!carta) return [];
    return sopra.filter((id) => id !== stessa).flatMap((id): Traccia[] => {
      if (id === "piste") return [{ chiave: id, linee: carta.piste }];
      if (id === "fermate") return [{ chiave: id, punti: carta.fermate.map(([, x, y]) => ({ x, y, n: 0.4 })) }];
      if (id === "cronaca") return altri.cronaca ? [raccogli(id, altri.cronaca.tutti, carta)] : [];
      return altri.fatti ? [raccogli(id, altri.fatti[id], carta)] : [];
    });
  }, [carta, sopra, stessa, altri]);

  const cambia = (id: string, perZone = zone) => {
    setDato(id);
    setZone(perZone);
    setScelta(null);
    setTesto("");
    setBassi(false);
    setTutte(false);
  };
  const tocca = useCallback((riga: Riga | null, cosa: string) => {
    setScelta(riga);
    setTesto(cosa);
  }, []);
  /** Chi sceglie più in basso rivede la mappa, se era uscita per metà dallo schermo. */
  const mostraMappa = () => {
    const el = anteprima.current?.querySelector(".au-tela");
    if (intera || !el) return;
    const { top, height } = el.getBoundingClientRect();
    if (top + height / 2 > 90) return;
    const quieto = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    radice.current?.scrollIntoView?.({ block: "start", behavior: quieto ? "auto" : "smooth" });
  };
  const vai = (riga: Riga) => {
    if (scelta?.chiave === riga.chiave) return tocca(null, "");
    tocca(riga, `${riga.nome}: ${riga.testo}${riga.nota ? " " + riga.nota : ""}${statistica.tipo === "maglia" ? (statistica.unita.startsWith("%") ? "" : " ") + statistica.unita : ""}`);
    const el = (intera ? dialogo.current : anteprima.current)?.querySelector(".au-tela");
    if (!el?.clientWidth) return;
    const n = inquadra(estensione(riga.forma), el.clientWidth, el.clientHeight, 0.35);
    setVista({ ...n, mpp: Math.max(n.mpp, 5) });
    mostraMappa();
  };
  useEffect(() => {
    if (!intera) return;
    const el = dialogo.current;
    el?.showModal?.();
    el?.querySelector<HTMLElement>(".au-comandi button:last-child")?.focus({ preventScroll: true });
    return () => el?.close?.();
  }, [intera]);
  // La voce attiva resta in vista nelle righe che scorrono.
  useEffect(() => {
    for (const riga of (intera ? dialogo.current : radice.current)?.querySelectorAll<HTMLElement>(".au-scelte, .au-intera .au-temi") ?? []) {
      const attiva = riga.querySelector<HTMLElement>("[aria-pressed=true]");
      if (attiva) riga.scrollLeft += attiva.getBoundingClientRect().left - riga.getBoundingClientRect().left - (riga.clientWidth - attiva.offsetWidth) / 2;
    }
  }, [dato, intera]);
  const chiudi = () => {
    setIntera(false);
    requestAnimationFrame(() =>
      anteprima.current?.querySelector<HTMLElement>("[aria-label='Mappa a pagina intera']")?.focus({ preventScroll: true }));
  };

  const temi = (
    <div className="au-temi" role="group" aria-label="Temi dell’Atlante">
      {TEMI.map(({ id, nome, Icon, statistiche }) => (
        <button key={id} type="button" aria-pressed={tema.id === id} onClick={() => {
          if (tema.id !== id) cambia(statistiche[0].id);
          mostraMappa();
        }}>
          <Icon aria-hidden size={21} />
          <span>{nome}</span>
        </button>
      ))}
    </div>
  );
  const scelte = tema.statistiche.length > 1 && (
    <div className="au-scelte" role="group" aria-label={`${tema.nome}, statistica`}>
      {tema.statistiche.map(({ id, nome }) => (
        <button key={id} type="button" aria-pressed={dato === id} onClick={() => cambia(id)}>{nome}</button>
      ))}
    </div>
  );
  const mappa = errore ? (
    <div className="au-tela au-guasto" role="alert">
      <p>La mappa non si è caricata.</p>
      <button type="button" onClick={() => setProva((n) => n + 1)}>Riprova</button>
    </div>
  ) : carta && quadro ? (
    <Carta
      dati={carta} quadro={quadro} statistica={statistica} vista={vista} onVista={setVista}
      scelta={scelta} onScelta={tocca} tracce={tracce}
      intera={intera} onIntera={() => (intera ? chiudi() : setIntera(true))}
    />
  ) : <MapSkeleton className="au-tela" />;
  const lettura = (
    <div className="au-lettura">
      <p aria-live="polite">{testo || `${maiuscola(statistica.unita)}, ${statistica.periodo}`}</p>
      {scelta?.href && <Link href={scelta.href}>Apri la zona <ArrowRight aria-hidden size={16} /></Link>}
      {!scelta && sommabile && (
        <div className="civic-switch" role="group" aria-label="Leggi la mappa per">
          <button type="button" aria-pressed={!zone} onClick={() => cambia(dato, false)}>{statistica.tipo === "maglia" ? "Sezioni" : "Luoghi"}</button>
          <button type="button" aria-pressed={zone} onClick={() => cambia(dato, true)}>Zone</button>
        </div>
      )}
    </div>
  );
  const ordinabile = statistica.tipo === "maglia";
  const righe = quadro ? (bassi ? [...quadro.righe].reverse() : quadro.righe) : [];
  const massimo = Math.max(1, ...righe.map((r) => Math.abs(r.valore)));
  // Una zona somma decine di sezioni: la soglia delle sezioni piccole non serve.
  const cautela = aZone && statistica.tipo === "maglia"
    ? statistica.id === "residenti" ? undefined : `${altri.zone?.zone.filter((z) => z.dati.residenti < MINIMO).length ?? "Alcune"} zone con pochi residenti non hanno un valore.`
    : statistica.limite;
  const limite = cautela && <p className="au-limite">{cautela}</p>;

  return (
    <section className="au" aria-labelledby="au-titolo" ref={radice}>
      <h2 id="au-titolo">{statistica.titolo}</h2>
      {scelte}
      <div ref={anteprima} className="au-anteprima">
        {intera ? <div className="au-tela" aria-hidden /> : mappa}
        {lettura}
        {quadro && <Legenda quadro={quadro} statistica={statistica} zone={aZone} />}
        {limite}
      </div>
      {temi}
      <div className="au-sopra" role="group" aria-label="Aggiungi sopra la mappa">
        <span aria-hidden>Aggiungi</span>
        {SOPRA.filter(({ id }) => id !== stessa).map(({ id, nome }) => (
          <button key={id} type="button" aria-pressed={sopra.includes(id)}
            onClick={() => setSopra((s) => SOPRA.map((x) => x.id).filter((x) => (x === id ? !s.includes(x) : s.includes(x))))}>
            {nome}
          </button>
        ))}
      </div>
      {quadro && (
        <section className="au-distribuzione" aria-labelledby="au-dove">
          <div className="ap-top">
            <h2 id="au-dove">{ordinabile && bassi ? "Dove di meno" : "Dove di più"}</h2>
            {ordinabile && (
              <button type="button" onClick={() => setBassi(!bassi)}>{bassi ? "Mostra i più alti" : "Mostra i più bassi"}</button>
            )}
          </div>
          {quadro.frase && <p className="au-frase">{quadro.frase}</p>}
          <ol className="au-righe" data-tutte={tutte || undefined} tabIndex={tutte ? 0 : undefined}>
            {(tutte ? righe : righe.slice(0, PRIME)).map((r) => (
              <li key={r.chiave}>
                <button type="button" aria-pressed={scelta?.chiave === r.chiave} onClick={() => vai(r)}>
                  <span>{r.nome}{r.nota && <small>{r.nota}</small>}</span>
                  <b>{r.testo}</b>
                  <i aria-hidden style={{ width: `${(100 * Math.abs(r.valore)) / massimo}%` }} />
                </button>
              </li>
            ))}
          </ol>
          {righe.length > PRIME && (
            <button type="button" className="au-altre" aria-expanded={tutte} onClick={() => setTutte(!tutte)}>
              {tutte ? "Riduci l’elenco" : `Mostra tutte le ${righe.length} voci`}
            </button>
          )}
          {quadro.posizioni && (
            <>
              <h3>Quanto è precisa la posizione</h3>
              <div className="au-barra" aria-hidden>
                {quadro.posizioni.map(({ nome, n }) => <i key={nome} data-grado={nome} style={{ flexGrow: n }} />)}
              </div>
              <ul className="au-posizioni">
                {quadro.posizioni.map(({ nome, n }) => <li key={nome}><i aria-hidden data-grado={nome} /> {nome} <b>{numero(n, 0)}</b></li>)}
              </ul>
            </>
          )}
          <p className="au-schede">
            {tema.schede.map(({ href, nome }) => <Link key={href} href={href}>{nome} <ArrowRight aria-hidden size={17} /></Link>)}
          </p>
          <details>
            <summary>Fonte e metodo</summary>
            <p>{statistica.fonte}, {statistica.periodo}.</p>
            {statistica.tipo === "fatti" && aZone && (
              <p>Ogni {statistica.fatti[0]} vale uno. Se il luogo sta in più zone, si divide fra loro.</p>
            )}
            {statistica.tipo === "fatti" && !aZone && (
              <>
                <p>Ogni {statistica.fatti[0]} vale uno e si divide per la superficie del suo luogo.</p>
                <p>Un quartiere occupa tutto il suo perimetro, una via i suoi civici, un punto il suo intorno.</p>
                <p>Se più luoghi si sovrappongono, i valori si sommano. Fuori dai perimetri il contributo è zero.</p>
              </>
            )}
            {statistica.tipo === "termici" && <p>Ogni segnale occupa il pixel visto dal satellite. Dal 2018 i satelliti sono due.</p>}
            {statistica.tipo === "maglia" && statistica.maglia === "sezioni" && !aZone && <p>Prima la zona del catalogo, poi il numero della sezione ISTAT.</p>}
            {statistica.tipo === "maglia" && statistica.maglia === "zone" && <p>Le zone delle quotazioni sono quelle dell’Agenzia delle Entrate, diverse dalle zone del catalogo.</p>}
            {(aZone || statistica.tipo === "termici") && <p>Le zone uniscono sezioni di censimento intere. <Link href="/zone">Il catalogo delle zone</Link></p>}
            <p><a href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/geo/atlante-unico.md">Metodo completo</a></p>
          </details>
        </section>
      )}
      {intera && (
        <dialog ref={dialogo} className="au au-intera" aria-label={`Atlante, ${statistica.titolo}`} onCancel={(e) => { e.preventDefault(); chiudi(); }}>
          <div className="au-cima">
            <strong>{statistica.titolo}</strong>
            {scelte}
          </div>
          {mappa}
          <div className="au-piede">
            {lettura}
            {quadro && <Legenda quadro={quadro} statistica={statistica} zone={aZone} />}
            {limite}
            {temi}
          </div>
        </dialog>
      )}
    </section>
  );
}
