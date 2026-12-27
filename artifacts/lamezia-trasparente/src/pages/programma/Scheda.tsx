import { ArrowUpRight, ChevronDown, Link2 } from "lucide-react";
import { Link } from "wouter";
import { CivicRecordLink } from "@/components/CivicRecordLink";
import { Fiamma } from "./Fiamma";
import {
  fuoriAlbo,
  luce,
  nomePasso,
  percorso,
  type Tappa,
  type Voce,
} from "./passi";

const giorno = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export const data = (d: string) => giorno.format(new Date(d));

function Documento({ tappa: t }: { tappa: Tappa }) {
  // La freccia resta sulla riga dell'ultima parola.
  const taglio = t.titolo.lastIndexOf(" ") + 1;
  const testo = (
    <>
      {t.titolo.slice(0, taglio)}
      <span>
        {t.titolo.slice(taglio)}
        <ArrowUpRight size={15} aria-hidden />
      </span>
    </>
  );
  return (
    <li data-passo={t.passo}>
      <Fiamma passo={t.passo} />
      <p className="pl-when">
        <b>{nomePasso(t.passo)}</b>
        <time dateTime={t.data}>{data(t.data)}</time>
      </p>
      {t.nota && <p>{t.nota}</p>}
      {t.interna ? (
        <Link href={t.href}>{testo}</Link>
      ) : (
        <a href={t.href} target="_blank" rel="noopener noreferrer">
          {testo}
        </a>
      )}
      {fuoriAlbo(t) && (
        <small>Affissione conclusa. Cerca il numero nel registro.</small>
      )}
    </li>
  );
}

export function Scheda({
  voce,
  tema,
  aperta,
}: {
  voce: Voce;
  /** Il tema serve solo quando l'elenco ne contiene più di uno. */
  tema: boolean;
  aperta: boolean;
}) {
  const { proposal: p } = voce;
  const passo = luce(voce);
  const tappe = percorso(voce);
  const ultima = tappe.filter((t) => t.passo === passo).at(-1)!;
  return (
    <details className="pl-item" open={aperta}>
      <summary>
        <Fiamma passo={passo} />
        <span className="pl-name">
          {(tema || p.ipotesi) && (
            <small>
              {tema && p.tema}
              {p.ipotesi && <b>Ipotesi</b>}
            </small>
          )}
          <strong>{p.titolo}</strong>
        </span>
        <span className="pl-last">
          <b>{nomePasso(passo)}</b>
          <span>
            {passo === "nessuno" ? "p. " + p.pagina : data(ultima.data)}
          </span>
        </span>
        <ChevronDown size={20} aria-hidden />
      </summary>
      <div className="pl-body">
        <div>
          <p className="pl-action">{p.azione}</p>
          {p.luogo && (
            <p>
              <strong>Luogo</strong> · {p.luogo}
            </p>
          )}
          {p.scadenza && (
            <p>
              <strong>Tempo indicato</strong> · {p.scadenza}
            </p>
          )}
          <h3>Che cosa serve per verificarla</h3>
          <p>{p.riscontro}</p>
          {passo === "risultato" && (
            <p>
              Il risultato è documentato. L’attuazione completa è da verificare.
            </p>
          )}
          <div className="pl-links">
            <CivicRecordLink recordId={`programma:${p.id}`} title={p.titolo} />
            {!aperta && (
              <Link
                aria-label={"Link alla proposta " + p.titolo}
                href={"/promessometro?proposta=" + encodeURIComponent(p.id)}
              >
                <Link2 size={16} aria-hidden />
                Link alla proposta
              </Link>
            )}
          </div>
        </div>
        <ol className="pl-path" aria-label="Documenti in ordine di data">
          {tappe.map((t) => (
            <Documento key={t.data + t.titolo} tappa={t} />
          ))}
        </ol>
      </div>
    </details>
  );
}
