import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { daEpisodi, formaDi, leggiCarta, type Carta as DatiCarta } from "@/lib/atlante/carta";
import { estensione } from "@/lib/atlante/spalma";
import { STATISTICHE, comeSiDivide, dettaglioDi, perZona, prepara, type Quadro, type Riga } from "@/lib/atlante/statistiche";
import { leggiZone, nomiDi, type Zone } from "@/lib/atlante/zone";
import type { Episodio } from "@/lib/cronaca";
import { luoghi, type Luogo } from "@/lib/cronacaLuoghi";
import { zonaCitta } from "@/lib/zoneCitta";
import type { Vista } from "@/lib/atlante/fondo";
import { Carta, vicino } from "./atlante/Carta";
import { Intera, Legenda, Posizioni, Righe } from "./atlante/Pezzi";
import "./atlante/atlante.css";
import "./cronacaMappa.css";

/** La carta e le zone dell’Atlante, con gli episodi della selezione. */
function useCarta() {
  const [dati, setDati] = useState<{ carta: DatiCarta; zone: Zone }>();
  const [errore, setErrore] = useState(false);
  const [prova, setProva] = useState(0);
  useEffect(() => {
    let attivo = true;
    setErrore(false);
    Promise.all([leggiCarta(), leggiZone()])
      .then(([carta, zone]) => { if (attivo) setDati({ carta, zone }); }, () => { if (attivo) setErrore(true); });
    return () => { attivo = false; };
  }, [prova]);
  return { ...dati, errore, riprova: () => setProva((n) => n + 1) };
}
const repertorio = Object.values(luoghi);
const zonaScelta = (scelta: string) => (scelta.startsWith("zona:") ? zonaCitta(scelta.slice(5)) : undefined);
/** La riga della mappa che corrisponde alla scelta: una zona, o un luogo scritto nelle fonti. */
const chiaveDi = (scelta: string) => {
  const zona = zonaScelta(scelta), luogo = repertorio.find((l) => l.id === scelta);
  return zona ? "aree:" + zona.id : luogo && formaDi(luogo);
};
const daChiave = (chiave = "") =>
  chiave.startsWith("aree:") ? "zona:" + chiave.slice(5) : repertorio.find((l) => formaDi(l) === chiave)?.id ?? "";
const statisticaDi = (tutta: boolean) => STATISTICHE.find((s) => s.id === (tutta ? "cronaca" : "reati"))!;

export default function CronacaMappa({
  items, selezione, scegli, tutta, cambia, quando, filtro, periodi, cambiaPeriodo, categorie, famiglia, cambiaFamiglia, onLeggi,
}: {
  items: Episodio[];
  /** Il luogo o la zona scelta, vuoto per tutti. */
  selezione: string;
  scegli: (id: string) => void;
  tutta: boolean;
  cambia: (valore: boolean) => void;
  /** Il periodo scelto, in parole. */
  quando?: string;
  filtro: string;
  periodi: readonly (readonly [string, string])[];
  cambiaPeriodo: (periodo: string) => void;
  categorie: string[];
  famiglia: string;
  cambiaFamiglia: (famiglia: string) => void;
  onLeggi: () => void;
}) {
  const { carta, zone, errore, riprova } = useCarta();
  const [vista, setVista] = useState<Vista | null>(null);
  const [tocco, setTocco] = useState("");
  const [intera, setIntera] = useState(false);
  const dialogo = useRef<HTMLDialogElement>(null);
  const radice = useRef<HTMLElement>(null);
  const luogo = repertorio.find((l) => l.id === selezione);
  // Chi arriva da una scheda cerca quel luogo, gli altri leggono la città per zone.
  const [perZone, setPerZone] = useState(!luogo);
  // La scelta scritta nell’indirizzo può arrivare dopo la mappa: decide lei come leggerla.
  useEffect(() => { if (selezione) setPerZone(!repertorio.some((l) => l.id === selezione)); }, [selezione]);
  const nome = luogo?.nome ?? zonaScelta(selezione)?.nome;
  // Chi arriva da una scheda trova il suo luogo già inquadrato.
  const [arrivo] = useState(luogo);

  const statistica = useMemo(() => {
    const s = perZone ? perZona(statisticaDi(tutta)) : statisticaDi(tutta);
    return quando ? { ...s, periodo: quando.toLowerCase() } : s;
  }, [tutta, quando, perZone]);
  // L’elenco arriva nuovo a ogni scelta: la carta si rifà solo se cambiano gli episodi.
  const firma = items.map((e) => e.event_id).join();
  const quadro = useMemo(
    () => (carta ? prepara(statistica, { carta, zone, cronaca: daEpisodi(items) }, perZone) : null),
    [carta, zone, statistica, perZone, firma],
  );
  const chiave = chiaveDi(selezione);
  const scelta = quadro?.righe.find((r) => r.chiave === chiave) ?? null;
  const cornice = useMemo(() => {
    const dove = arrivo && arrivo.livello !== "Comune" && carta?.luogo(formaDi(arrivo));
    return dove ? estensione(dove.forma) : undefined;
  }, [arrivo, carta]);
  useEffect(() => setTocco(""), [firma]);

  const segna = useCallback((riga: Riga | null) => {
    scegli(daChiave(riga?.chiave));
  }, [scegli]);
  const tocca = useCallback((riga: Riga | null, testo: string) => {
    setTocco(testo);
    segna(riga);
  }, [segna]);
  const vai = (riga: Riga) => {
    setTocco("");
    if (scelta?.chiave === riga.chiave) return segna(null);
    segna(riga);
    const el = (intera ? dialogo.current : radice.current)?.querySelector(".au-tela");
    if (!el?.clientWidth) return;
    setVista(vicino(estensione(riga.forma), el.clientWidth, el.clientHeight));
    const { top, height } = el.getBoundingClientRect();
    if (top + height / 2 < 90)
      radice.current?.scrollIntoView?.({
        block: "start",
        behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
  };
  const leggiPer = (zone: boolean) => {
    if (zone === perZone) return;
    setPerZone(zone);
    setTocco("");
    if (selezione) scegli("");
  };
  const chiudi = () => {
    setIntera(false);
    requestAnimationFrame(() =>
      radice.current?.querySelector<HTMLElement>("[aria-label='Mappa a pagina intera']")?.focus({ preventScroll: true }));
  };

  const comandi = (
    <div className="cr-map-comandi">
      <div className="au-scelte" role="group" aria-label="Episodi in mappa">
        {[false, true].map((v) => (
          <button key={String(v)} type="button" aria-pressed={tutta === v} onClick={() => tutta !== v && cambia(v)}>
            {statisticaDi(v).nome}
          </button>
        ))}
      </div>
      <select aria-label="Categoria della mappa" value={famiglia} onChange={(e) => cambiaFamiglia(e.target.value)}>
        <option value="">Tutte le categorie</option>
        {categorie.map((c) => <option key={c}>{c}</option>)}
      </select>
      <select aria-label="Periodo della mappa" value={filtro} onChange={(e) => cambiaPeriodo(e.target.value)}>
        <option value="">Tutti i periodi</option>
        {periodi.map(([valore, nome]) => <option key={valore} value={valore}>{nome}</option>)}
      </select>
    </div>
  );
  const mappa = errore ? (
    <div className="au-tela au-guasto" role="alert">
      <p>La mappa non si è caricata.</p>
      <button type="button" onClick={riprova}>Riprova</button>
    </div>
  ) : carta && quadro ? (
    <Carta
      dati={carta} quadro={quadro} statistica={statistica} vista={vista} onVista={setVista} cornice={cornice}
      scelta={scelta} onScelta={tocca} intera={intera} onIntera={() => (intera ? chiudi() : setIntera(true))}
    />
  ) : <MapSkeleton className="au-tela" />;
  const nessuno = !items.length || (nome && quadro && !scelta);
  const porta = !nessuno && (
    <button type="button" className="cr-map-leggi" onClick={() => { setIntera(false); onLeggi(); }}>
      {(scelta?.valore ?? items.length) === 1 ? "Leggi l’episodio" : "Leggi gli episodi"} <ArrowRight aria-hidden size={17} />
    </button>
  );
  const sotto = (
    <>
      <div className="cr-map-lettura">
        <p className="au-lettura" aria-live="polite">
          {nessuno ? `${nome && items.length ? nome + ": n" : "N"}essun episodio per questa selezione.`
            : tocco || (scelta ? scelta.detto ?? `${scelta.nome}: ${scelta.testo} ${scelta.nota}` : `Episodi per km², ${statistica.periodo}`)}
        </p>
        {scelta ? porta : (
          <div className="civic-switch" role="group" aria-label="Leggi la mappa per">
            <button type="button" aria-pressed={perZone} onClick={() => leggiPer(true)}>Zone</button>
            <button type="button" aria-pressed={!perZone} onClick={() => leggiPer(false)}>{dettaglioDi(statistica)}</button>
          </div>
        )}
      </div>
      {quadro && <Legenda quadro={quadro} statistica={statistica} zone={perZone} />}
      <div className="cr-map-fondo">
        <p className="au-limite">{statistica.limite}</p>
        {!scelta && porta}
      </div>
    </>
  );
  return (
    <section className="au cr-mappa" aria-labelledby="cr-mappa-titolo" ref={radice}>
      <h2 id="cr-mappa-titolo">{statistica.titolo}</h2>
      {comandi}
      <div className="au-anteprima">
        {intera ? <div className="au-tela" aria-hidden /> : mappa}
        {sotto}
      </div>
      {quadro && quadro.righe.length > 0 && (
        <section className="au-distribuzione" aria-labelledby="cr-mappa-dove">
          <h2 id="cr-mappa-dove">Dove di più</h2>
          {(perZone || items.length >= 10) && quadro.frase && <p className="au-frase">{quadro.frase}</p>}
          <Righe key={String(perZone)} righe={quadro.righe} scelta={scelta} vai={vai} />
          {quadro.posizioni && <Posizioni posizioni={quadro.posizioni} />}
          <details>
            <summary>Fonte e metodo</summary>
            <p>Stessa carta e stesse zone dell’Atlante. I confini delle zone sono nostri, non del Comune. <Link href="/zone">Il catalogo delle zone</Link></p>
            {perZone ? <p>{comeSiDivide("episodio")}</p> : (
              <>
                <p>Ogni episodio vale uno e si divide per la superficie del suo luogo. Le vie seguono OpenStreetMap, le aree una fonte ufficiale.</p>
                <p>Una via occupa il suo tracciato, un edificio il suo intorno.</p>
                <p>Chi è noto solo nel comune si divide su tutto il territorio, senza una posizione.</p>
              </>
            )}
            <p>«Ipotesi di reato» raccoglie i fatti per cui le fonti suggeriscono un possibile reato.</p>
            <p><a href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/cronaca.md">Metodo completo</a></p>
          </details>
        </section>
      )}
      {intera && (
        <Intera ref={dialogo} nome="Mappa degli episodi" titolo={statistica.titolo}
          cima={comandi} mappa={mappa} piede={sotto} chiudi={chiudi} />
      )}
    </section>
  );
}

const VUOTO: Quadro = { soglie: [], disegno: { tipo: "forme", base: 0, voci: [] }, righe: [], frase: "" };
/** Dentro una scheda: il perimetro del luogo, mai un punto attribuito all’episodio. */
export function ContestoEpisodio({ luogo }: { luogo: Luogo }) {
  const { carta, zone } = useCarta();
  const chiave = formaDi(luogo);
  const riga = useMemo<Riga | null>(() => {
    const forma = carta?.luogo(chiave)?.forma;
    return forma ? { chiave, nome: luogo.nome, valore: 0, testo: "", forma } : null;
  }, [carta, chiave, luogo.nome]);
  const cornice = useMemo(() => riga && estensione(riga.forma), [riga]);
  const quadro = useMemo(() => (zone ? { ...VUOTO, nomi: nomiDi(zone) } : VUOTO), [zone]);
  return (
    <div className="au cr-mini">
      {carta && riga && cornice
        ? <Carta dati={carta} quadro={quadro} statistica={statisticaDi(true)} scelta={riga} cornice={cornice} />
        : <div className="au-tela" />}
    </div>
  );
}
