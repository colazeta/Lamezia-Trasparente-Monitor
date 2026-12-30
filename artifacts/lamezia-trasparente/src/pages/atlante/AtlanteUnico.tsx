import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { leggiCarta, leggiCronaca, leggiFatti, type Carta as DatiCarta, type Fatto, type FattiCronaca } from "@/lib/atlante/carta";
import { estensione, type Forma } from "@/lib/atlante/spalma";
import { RAPPORTI, MINIMO, leggiZone } from "@/lib/atlante/zone";
import {
  STATISTICHE, TEMI, dettaglioDi, haZone, perZona, prepara, temaDi, type Dati, type Riga,
} from "@/lib/atlante/statistiche";
import type { Vista } from "@/lib/atlante/fondo";
import { Carta, vicino, type Traccia } from "./Carta";
import { Intera, Legenda, Posizioni, Righe } from "./Pezzi";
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
const maiuscola = (s: string) => (s.startsWith("nW") ? s : s.charAt(0).toUpperCase() + s.slice(1));

function indirizzo() {
  const p = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const dato = p.get("dato") ?? "";
  return {
    dato: STATISTICHE.some((s) => s.id === dato) ? dato : STATISTICHE[0].id,
    sopra: SOPRA.map(({ id }) => id).filter((id) => p.get("sopra")?.split(",").includes(id)),
    zone: p.get("per") !== "dettaglio",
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
function raccogli(chiave: string, fatti: Fatto[], carta: DatiCarta, centri: FattiCronaca["centri"] = {}): Traccia {
  const n = new Map<string, number>();
  for (const { luoghi } of fatti) for (const id of luoghi) n.set(id, (n.get(id) ?? 0) + 1);
  return {
    chiave,
    punti: [...n].flatMap(([id, quanti]) => {
      const l = carta.luogo(id);
      return l && l.metodo !== "comune" ? [{ ...(centri[id] ?? centro(l.forma)), n: quanti }] : [];
    }).sort((a, b) => b.n - a.n),
  };
}

export default function AtlanteUnico() {
  const [avvio] = useState(indirizzo);
  const [dato, setDato] = useState(avvio.dato);
  const [sopra, setSopra] = useState<Sopra[]>(avvio.sopra);
  /** Si legge per zona. Il dettaglio è l’unità più fine che la fonte consente. */
  const [voluta, setZone] = useState(avvio.zone);
  const [carta, setCarta] = useState<DatiCarta>();
  const [altri, setAltri] = useState<Omit<Dati, "carta">>({});
  const [errore, setErrore] = useState(false);
  const [prova, setProva] = useState(0);
  const [vista, setVista] = useState<Vista | null>(null);
  const [scelta, setScelta] = useState<Riga | null>(null);
  const [testo, setTesto] = useState("");
  const [intera, setIntera] = useState(false);
  const [bassi, setBassi] = useState(false);
  const dialogo = useRef<HTMLDialogElement>(null);
  const anteprima = useRef<HTMLDivElement>(null);
  const radice = useRef<HTMLElement>(null);
  const statistica = STATISTICHE.find((s) => s.id === dato)!;
  const tema = temaDi(dato);
  const zone = voluta && haZone(statistica);
  const stessa = STESSI[dato];
  const letta = useMemo(() => (zone ? perZona(statistica) : statistica), [statistica, zone]);

  const vuoleFatti = tema.id === "atti" || dato === "notizie" || sopra.includes("atti") || sopra.includes("incidenti");
  const vuoleCronaca = tema.id === "cronaca" || sopra.includes("cronaca");
  const vuoleZone = zone || statistica.tipo === "termici";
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
    if (voluta) p.delete("per"); else p.set("per", "dettaglio");
    const cerca = p.toString().replaceAll("%2C", ",");
    const nuovo = window.location.pathname + (cerca ? "?" + cerca : "") + window.location.hash;
    if (nuovo !== window.location.pathname + window.location.search + window.location.hash)
      window.history.replaceState(window.history.state, "", nuovo);
  }, [dato, sopra, voluta]);

  const quadro = useMemo(
    () => (carta ? prepara(statistica, { carta, ...altri }, zone) : null),
    [carta, statistica, altri, zone],
  );
  const tracce = useMemo(() => {
    if (!carta) return [];
    return sopra.filter((id) => id !== stessa).flatMap((id): Traccia[] => {
      if (id === "piste") return [{ chiave: id, linee: carta.piste }];
      if (id === "fermate") return [{ chiave: id, punti: carta.fermate.map(([, x, y]) => ({ x, y, n: 0.4 })) }];
      if (id === "cronaca") return altri.cronaca ? [raccogli(id, altri.cronaca.tutti, carta, altri.cronaca.centri)] : [];
      return altri.fatti ? [raccogli(id, altri.fatti[id], carta)] : [];
    });
  }, [carta, sopra, stessa, altri]);

  const cambia = (id: string, perZone = voluta) => {
    setDato(id);
    setZone(perZone);
    setScelta(null);
    setTesto("");
    setBassi(false);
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
    tocca(riga, riga.detto ?? `${riga.nome}: ${riga.testo}${riga.nota ? " " + riga.nota : ""}${letta.tipo === "maglia" || (zone && letta.tipo !== "fatti") ? (letta.unita.startsWith("%") ? "" : " ") + letta.unita : ""}`);
    const el = (intera ? dialogo.current : anteprima.current)?.querySelector(".au-tela");
    if (!el?.clientWidth) return;
    setVista(vicino(estensione(riga.forma), el.clientWidth, el.clientHeight));
    mostraMappa();
  };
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
      dati={carta} quadro={quadro} statistica={letta} vista={vista} onVista={setVista}
      scelta={scelta} onScelta={tocca} tracce={tracce}
      intera={intera} onIntera={() => (intera ? chiudi() : setIntera(true))}
    />
  ) : <MapSkeleton className="au-tela" />;
  const lettura = (
    <div className="au-sotto">
      <p className="au-lettura" aria-live="polite">{testo || `${maiuscola(letta.unita)}, ${letta.periodo}`}</p>
      {scelta?.href && <Link href={scelta.href}>Apri la zona <ArrowRight aria-hidden size={16} /></Link>}
      {!scelta && haZone(statistica) && (
        <div className="civic-switch" role="group" aria-label="Leggi la mappa per">
          <button type="button" aria-pressed={zone} onClick={() => cambia(dato, true)}>Zone</button>
          <button type="button" aria-pressed={!zone} onClick={() => cambia(dato, false)}>{dettaglioDi(statistica)}</button>
        </div>
      )}
    </div>
  );
  const ordinabile = statistica.tipo === "maglia" || (zone && statistica.tipo !== "fatti");
  const righe = quadro ? (bassi ? [...quadro.righe].reverse() : quadro.righe) : [];
  // Una zona somma decine di sezioni: la soglia delle sezioni piccole non serve.
  const cautela = zone && statistica.tipo === "maglia" && Object.hasOwn(RAPPORTI, statistica.campo)
    ? statistica.id === "residenti" ? undefined : `${altri.zone?.zone.filter((z) => z.dati.residenti < MINIMO).length ?? "Alcune"} zone con pochi residenti non hanno un valore.`
    : letta.limite;
  const limite = cautela && <p className="au-limite">{cautela}</p>;

  return (
    <section className="au" aria-labelledby="au-titolo" ref={radice}>
      <h2 id="au-titolo">{letta.titolo}</h2>
      {scelte}
      <div ref={anteprima} className="au-anteprima">
        {intera ? <div className="au-tela" aria-hidden /> : mappa}
        {lettura}
        {quadro && <Legenda quadro={quadro} statistica={letta} zone={zone} />}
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
          <Righe key={dato + zone} righe={righe} scelta={scelta} vai={vai} />
          {quadro.posizioni && <Posizioni posizioni={quadro.posizioni} />}
          <p className="au-schede">
            {tema.schede.map(({ href, nome }) => <Link key={href} href={href}>{nome} <ArrowRight aria-hidden size={17} /></Link>)}
          </p>
          <details>
            <summary>Fonte e metodo</summary>
            <p>{statistica.fonte}, {statistica.periodo}.</p>
            {statistica.tipo === "fatti" && zone && (
              <p>Ogni {statistica.fatti[0]} vale uno. Se il luogo sta in più zone, si divide fra loro. Se è noto solo «a Nicastro» o «a Sambiase», resta fuori.</p>
            )}
            {statistica.tipo === "fatti" && !zone && (
              <>
                <p>Ogni {statistica.fatti[0]} vale uno e si divide per la superficie del suo luogo.</p>
                <p>Un quartiere occupa tutto il suo perimetro, una via il suo tracciato, un punto il suo intorno.</p>
                <p>Se più luoghi si sovrappongono, i valori si sommano. Fuori dai perimetri il contributo è zero.</p>
              </>
            )}
            {statistica.tipo === "termici" && !zone && <p>Ogni segnale occupa il pixel visto dal satellite. Dal 2018 i satelliti sono due.</p>}
            {statistica.tipo === "maglia" && statistica.maglia === "sezioni" && !zone && <p>Prima la zona del catalogo, poi il numero della sezione ISTAT.</p>}
            {statistica.tipo === "maglia" && statistica.maglia === "zone" && !zone && <p>Le zone OMI sono quelle dell’Agenzia delle Entrate, diverse dalle zone del catalogo.</p>}
            {!haZone(statistica) && <p>I voti si contano nella sezione elettorale. Non dicono come ha votato una zona.</p>}
            {zone && statistica.tipo === "tratti" && <p>Incidenti e chilometri si dividono fra le zone che la strada attraversa.</p>}
            {(zone || statistica.tipo === "termici") && <p>Le zone uniscono sezioni di censimento intere. <Link href="/zone">Il catalogo delle zone</Link></p>}
            <p><a href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/geo/atlante-unico.md">Metodo completo</a></p>
          </details>
        </section>
      )}
      {intera && (
        <Intera ref={dialogo} nome={`Atlante, ${letta.titolo}`} titolo={letta.titolo} cima={scelte} mappa={mappa} chiudi={chiudi}
          piede={<>
            {lettura}
            {quadro && <Legenda quadro={quadro} statistica={letta} zone={zone} />}
            {limite}
            {temi}
          </>} />
      )}
    </section>
  );
}
