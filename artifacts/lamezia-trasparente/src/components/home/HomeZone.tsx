import { useEffect, useId, useMemo, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import { Link } from "wouter";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { confronti, pariMerito, pescaNuovi, type Estratto, type Voce } from "@/lib/atlante/confronti";
import { numero } from "@/lib/atlante/statistiche";
import { apertura } from "@/pages/zone/aperture";
import { usaZone } from "@/pages/zone/usaZone";

function Estremo({ ruolo, pari, voce: { zona, testo } }: { ruolo: "Massimo" | "Minimo"; pari: string; voce: Voce }) {
  return (
    <Link className="oz-zona" data-ruolo={ruolo} href={`/zone/${zona.id}`}>
      <img src={apertura(zona.id)} alt="" width={1200} height={504} loading="lazy" decoding="async" />
      <b>{ruolo}</b>{" "}
      <span>{testo}</span>{" "}
      <strong>{zona.nome}</strong>{" "}
      <small>{pari || `${numero(zona.dati.residenti, 0)} residenti`}</small>
    </Link>
  );
}

/** Chi preme una freccia passa alla zona accanto. L’elenco va dal valore più alto. */
const PASSI: Record<string, number | undefined> = { ArrowRight: -1, ArrowUp: -1, ArrowLeft: 1, ArrowDown: 1 };
/** Ogni punto è una zona, il segno è la città intera. Il cerchio si trascina da una zona all’altra. */
function Scala({ voci, citta, partenza }: Estratto) {
  const [qui, vai] = useState(partenza);
  const ultima = voci.length - 1, voce = voci[qui];
  const basso = Math.min(citta.valore, voci[ultima].valore), alto = Math.max(citta.valore, voci[0].valore);
  const x = (valore: number) => (100 * (valore - basso)) / (alto - basso);
  const vicina = (punto: number) => voci.reduce((scelta, v, i) =>
    Math.abs(x(v.valore) - punto) < Math.abs(x(voci[scelta].valore) - punto) ? i : scelta, 0);
  const sposta = (passo: number) => vai(Math.max(0, Math.min(ultima, qui + passo)));
  return (
    <div className="oz-scala" style={{ "--citta": x(citta.valore) + "%" } as CSSProperties}>
      <p>Tutta Lamezia {citta.testo}</p>
      <div className="oz-punti">
        <i aria-hidden data-citta />
        {voci.map(({ zona, valore }, i) => (
          <i key={zona.id} aria-hidden data-ruolo={i === 0 ? "Massimo" : i === ultima ? "Minimo" : undefined} style={{ left: x(valore) + "%" }} />
        ))}
        <input
          type="range" min={0} max={100} step="any" value={x(voce.valore)}
          aria-label="Scorri le zone" aria-valuetext={`${voce.zona.nome}, ${voce.testo}`}
          onChange={(e) => vai(vicina(Number(e.target.value)))}
          onKeyDown={(e) => {
            const passo = PASSI[e.key];
            if (!passo) return;
            e.preventDefault();
            sposta(passo);
          }}
        />
      </div>
      {/* I passi raggiungono anche chi è a pari merito, che sulla scala sta nello stesso punto. */}
      <div className="oz-qui">
        <button type="button" aria-label="Zona più in basso" disabled={qui === ultima} onClick={() => sposta(1)}><ChevronLeft aria-hidden size={18} /></button>
        <Link href={`/zone/${voce.zona.id}`}>{voce.zona.nome} <span>{voce.testo}</span></Link>
        <button type="button" aria-label="Zona più in alto" disabled={qui === 0} onClick={() => sposta(-1)}><ChevronRight aria-hidden size={18} /></button>
      </div>
    </div>
  );
}

function Scheda(estratto: Estratto) {
  const { statistica: s, voci, limite } = estratto, minimo = voci[voci.length - 1];
  return (
    <>
      <h3>{s.titolo}</h3>
      <p className="oz-misura">Fra {voci.length} zone, {s.unita}</p>
      <div className="oz-estremi">
        <Estremo ruolo="Massimo" voce={voci[0]} pari={pariMerito(estratto, voci[0])} />
        <Estremo ruolo="Minimo" voce={minimo} pari={pariMerito(estratto, minimo)} />
      </div>
      <Scala {...estratto} />
      {limite && <p className="oz-limite">{limite}</p>}
      <div className="oz-fonte">
        <span>{s.fonte.split(",")[0]}, {s.periodo}</span>
        <Link href={`/esplora/mappe?dato=${s.id}`}>Sulla mappa →</Link>
      </div>
    </>
  );
}

/** Tre confronti fra zone, diversi a ogni apertura e a ogni nuovo giorno. */
export default function HomeZone({ now }: { now: Date }) {
  const id = useId();
  const { zone, errore, riprova } = usaZone();
  const tutti = useMemo(() => zone && confronti(zone), [zone]);
  const [scelti, setScelti] = useState<Estratto[]>([]);
  const [attivo, setAttivo] = useState(0);
  const giorno = now.toLocaleDateString("sv", { timeZone: "Europe/Rome" });
  function altri() {
    if (!tutti) return;
    setScelti(pescaNuovi(tutti));
    setAttivo(0);
  }
  useEffect(altri, [tutti, giorno]);
  const scelto = scelti[attivo];
  return (
    <section className="oggi-zone" aria-labelledby="oggi-zone">
      <div className="home-today-head"><h2 id="oggi-zone">Zona per zona</h2><Link href="/zone">Tutte le zone</Link></div>
      {scelto ? (
        <>
          <div className="oz-scelta" role="group" aria-label="Confronto">
            {scelti.map((c, i) => (
              <button type="button" key={c.statistica.id} aria-pressed={i === attivo} aria-controls={id} onClick={() => setAttivo(i)}>{c.nome}</button>
            ))}
            <button type="button" aria-label="Altri tre confronti" title="Altri tre confronti" aria-controls={id} onClick={altri}><Shuffle aria-hidden size={18} /></button>
          </div>
          <div className="oz-corpo" id={id}><Scheda key={scelto.statistica.id + scelto.partenza} {...scelto} /></div>
        </>
      ) : errore ? (
        <p className="oz-guasto" role="alert">I dati delle zone non si sono caricati. <button type="button" onClick={riprova}>Riprova</button></p>
      ) : (
        <div className="oz-attesa"><ListSkeleton label="Carico le zone…" rows={4} /></div>
      )}
    </section>
  );
}
