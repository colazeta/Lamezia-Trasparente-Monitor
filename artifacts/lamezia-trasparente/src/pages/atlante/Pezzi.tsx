import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { numero, type Quadro, type Riga, type Statistica } from "@/lib/atlante/statistiche";
import { tinta } from "./Carta";

/** I pezzi che la mappa dell’Atlante e quella di Cronache hanno in comune. */

export function Legenda({ quadro, statistica, zone = false }: { quadro: Quadro; statistica: Statistica; zone?: boolean }) {
  const { soglie, conteggi } = quadro;
  const quante = soglie.length + 1;
  const divergente = statistica.tipo === "maglia" && !!statistica.divergente;
  const massimo = Math.max(1, ...(conteggi ?? []));
  const discreta = statistica.id === "bici" && !zone;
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

const PRIME = 6;
export function Righe({ righe, scelta, vai }: { righe: Riga[]; scelta: Riga | null; vai: (riga: Riga) => void }) {
  const [tutte, setTutte] = useState(false);
  const massimo = Math.max(1, ...righe.map((r) => Math.abs(r.valore)));
  return (
    <>
      <ol className="au-righe" data-tutte={tutte || undefined} tabIndex={tutte ? 0 : undefined}>
        {(tutte ? righe : righe.slice(0, PRIME)).map((r) => (
          <li key={r.chiave}>
            <button type="button" aria-pressed={scelta?.chiave === r.chiave} onClick={() => vai(r)}>
              <span>{r.nome}{r.nota && <small>{r.perimetro && r.perimetro + ", "}{r.nota}</small>}</span>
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
    </>
  );
}

export function Posizioni({ posizioni }: { posizioni: NonNullable<Quadro["posizioni"]> }) {
  return (
    <>
      <h3>Quanto è precisa la posizione</h3>
      <div className="au-barra" aria-hidden>
        {posizioni.map(({ nome, n, grado = nome }) => <i key={nome} data-grado={grado} style={{ flexGrow: n }} />)}
      </div>
      <ul className="au-posizioni">
        {posizioni.map(({ nome, n, grado = nome }) => <li key={nome}><i aria-hidden data-grado={grado} /> {nome} <b>{numero(n, 0)}</b></li>)}
      </ul>
    </>
  );
}

/** La stessa mappa a pagina intera. */
export function Intera({ ref, nome, titolo, cima, mappa, piede, chiudi }: {
  ref: RefObject<HTMLDialogElement | null>;
  nome: string;
  titolo: string;
  cima: ReactNode;
  mappa: ReactNode;
  piede: ReactNode;
  chiudi: () => void;
}) {
  useEffect(() => {
    const el = ref.current;
    el?.showModal?.();
    el?.querySelector<HTMLElement>(".au-comandi button:last-child")?.focus({ preventScroll: true });
    return () => el?.close?.();
  }, [ref]);
  return (
    <dialog ref={ref} className="au au-intera" aria-label={nome} onCancel={(e) => { e.preventDefault(); chiudi(); }}>
      <div className="au-cima">
        <strong>{titolo}</strong>
        {cima}
      </div>
      {mappa}
      <div className="au-piede">{piede}</div>
    </dialog>
  );
}
