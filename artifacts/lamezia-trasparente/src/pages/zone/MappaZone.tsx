import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { leggiCarta, type Carta as DatiCarta } from "@/lib/atlante/carta";
import { estensione } from "@/lib/atlante/spalma";
import { numero, type Quadro, type Riga, type Statistica } from "@/lib/atlante/statistiche";
import type { Vista } from "@/lib/atlante/fondo";
import { comeMaglia, nomiDi, type Comune, type Zona, type Zone } from "@/lib/atlante/zone";
import { Carta } from "../atlante/Carta";
import "../atlante/atlante.css";

export const TINTA: Record<Comune, string> = { A: "z1", B: "z2", C: "z3" };
const ORDINE: Comune[] = ["A", "B", "C"];

/** Tutte le zone, ognuna col colore del suo comune storico. Con `attuale` una sola è piena. */
export function MappaZone({ dati, attuale }: { dati: Zone; attuale?: Zona }) {
  const [carta, setCarta] = useState<DatiCarta>();
  const [errore, setErrore] = useState(false);
  const [prova, setProva] = useState(0);
  const [vista, setVista] = useState<Vista | null>(null);
  const [scelta, setScelta] = useState<Riga | null>(null);
  useEffect(() => {
    let attivo = true;
    setErrore(false);
    leggiCarta().then((c) => { if (attivo) setCarta(c); }, () => { if (attivo) setErrore(true); });
    return () => { attivo = false; };
  }, [prova]);
  useEffect(() => {
    setVista(null);
    setScelta(null);
  }, [attuale]);

  const statistica = useMemo((): Statistica => ({
    id: "zone", nome: "Zone", tipo: "maglia", maglia: "sezioni", campo: "zone", tessere: "zone", unita: "", fonte: "", periodo: "",
    titolo: attuale ? `i confini di ${attuale.nome}` : "le zone e i loro nomi",
  }), [attuale]);
  const quadro = useMemo((): Quadro => ({
    soglie: [0.5, 1.5],
    disegno: {
      tipo: "maglia", maglia: comeMaglia(dati, {}),
      valori: dati.zone.map((z) => (attuale ? (z.id === attuale.id ? 1 : 0) : ORDINE.indexOf(z.comune))),
    },
    tinte: attuale ? ["", TINTA[attuale.comune], ""] : ORDINE.map((c) => TINTA[c]),
    righe: dati.zone.map((z) => ({
      chiave: z.id, nome: z.nome, valore: z.dati.residenti, forma: z.forma,
      testo: `${numero(z.dati.residenti, 0)} residenti`, href: `/zone/${z.id}`,
    })),
    frase: "", nomi: nomiDi(dati),
  }), [dati, attuale]);

  if (errore)
    return (
      <div className="au-tela au-guasto" role="alert">
        <p>La mappa non si è caricata.</p>
        <button type="button" onClick={() => setProva((n) => n + 1)}>Riprova</button>
      </div>
    );
  return (
    <div className="au">
      {carta ? (
        <Carta
          dati={carta} quadro={quadro} statistica={statistica} vista={vista} onVista={setVista}
          cornice={attuale && estensione(attuale.forma)} margine={0.12}
          scelta={scelta} onScelta={(riga) => setScelta(riga?.chiave === attuale?.id ? null : riga)}
        />
      ) : <MapSkeleton className="au-tela" />}
      <div className="au-sotto">
        {scelta ? (
          <>
            <p className="au-lettura" aria-live="polite">{scelta.nome}, {scelta.testo}</p>
            <Link href={scelta.href!}>Apri la zona <ArrowRight aria-hidden size={16} /></Link>
          </>
        ) : attuale ? <p className="au-lettura">{numero(attuale.km2, attuale.km2 < 10 ? 1 : 0)} km², {numero(attuale.dati.residenti, 0)} residenti</p> : (
          <ul className="zo-comuni" aria-label="Comune storico">
            {ORDINE.map((c) => <li key={c}><i aria-hidden style={{ background: `var(--au-${TINTA[c]})` }} />{dati.comuni[c]}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
