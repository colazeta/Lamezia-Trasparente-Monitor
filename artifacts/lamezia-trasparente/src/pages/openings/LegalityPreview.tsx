import { ArrowRight, ChevronRight, X } from "lucide-react";
import { Link } from "wouter";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { cronacaC8, usePresidiC8, type CronacaC8, type GruppoC8 } from "@/lib/legalitaC8";
import "./legality.css";

const months = "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split(" ");
const signed = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n);
const count = (n: number | null) => (n === null ? "—" : n);

function Close() {
  return (
    <DialogClose aria-label="Chiudi">
      <X size={20} aria-hidden />
    </DialogClose>
  );
}

function Press({ data: d }: { data: CronacaC8 }) {
  const scale = Math.max(1, ...d.mesi.flatMap((m) => [m.ora ?? 0, m.prima ?? 0]));
  const until = Number(d.fino.slice(-2)) + " " + months[Number(d.fino.slice(5, 7)) - 1];
  const delta =
    d.differenza === null
      ? "Confronto incompleto"
      : `${signed(d.differenza)} ${Math.abs(d.differenza) === 1 ? "episodio" : "episodi"}` +
        (d.percentuale === null ? "" : `, ${signed(d.percentuale)}%`);
  return (
    <section aria-labelledby="opening-press">
      <div className="ap-top">
        <h2 id="opening-press">Cronaca</h2>
        <span>1 gennaio – {until}</span>
      </div>
      <div className="leg-compare">
        <dl>
          {[d.ora, d.prima].map((n, i) => (
            <div key={i}>
              <dt>{d.anno - i}</dt>
              <dd>{count(n)}</dd>
            </div>
          ))}
        </dl>
        <div className="leg-months" aria-hidden>
          {d.mesi.map((m) => (
            <span key={m.mese}>
              <span>
                {[m.ora, m.prima].map((v, i) =>
                  v === null ? <small key={i}>–</small> : <i key={i} style={{ height: (100 * v) / scale + "%" }} />,
                )}
              </span>
              {months[m.mese - 1][0].toUpperCase()}
            </span>
          ))}
        </div>
      </div>
      <p>{delta}. Episodi nella rassegna: misurano la copertura della stampa, non i reati denunciati.</p>
      <Dialog>
        <DialogTrigger className="ap-more">
          Confronta mese per mese <ArrowRight size={18} aria-hidden />
        </DialogTrigger>
        <DialogContent className="ap-dialog" withCloseButton={false}>
          <DialogTitle>Cronaca, {delta}</DialogTitle>
          <Close />
          <DialogDescription>
            Dal 1° gennaio al {until} dei due anni. La rassegna misura la copertura della stampa, non i reati denunciati.
          </DialogDescription>
          <div className="ap-scroll leg-scroll" tabIndex={0} role="region" aria-label="Confronto mese per mese">
            <table>
              <caption>Ogni episodio conta una volta, anche con più articoli. Il trattino indica un dato non disponibile.</caption>
              <thead>
                <tr>
                  <th scope="col">Periodo</th>
                  <th scope="col">{d.anno}</th>
                  <th scope="col">{d.anno - 1}</th>
                </tr>
              </thead>
              <tbody>
                {d.mesi.map((m) => (
                  <tr key={m.mese}>
                    <th scope="row">
                      {months[m.mese - 1]}
                      {d.parziale && m.mese === d.mesi.length ? " (parziale)" : ""}
                    </th>
                    <td>{count(m.ora)}</td>
                    <td>{count(m.prima)}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">Su più mesi</th>
                  <td>{count(d.plurimensili.ora)}</td>
                  <td>{count(d.plurimensili.prima)}</td>
                </tr>
                <tr>
                  <th scope="row">Totale</th>
                  <td>{count(d.ora)}</td>
                  <td>{count(d.prima)}</td>
                </tr>
              </tbody>
            </table>
            <p>
              {d.percentuale === null
                ? "Percentuale non disponibile con copertura incompleta o base insufficiente."
                : `${signed(d.percentuale)}% rispetto ai ${d.prima} episodi del ${d.anno - 1}.`}{" "}
              La selezione delle fonti può cambiare.
              {d.parziale &&
                ` Solo mesi completi, inclusi gli episodi plurimensili conclusi nel periodo: ${count(d.completi.ora)} contro ${count(d.completi.prima)}.`}
            </p>
            <Link href={d.href}>
              Apri la rassegna <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Category({ group: g, index }: { group: GruppoC8; index: number }) {
  const examples = g.schede.filter((s) => s.prova);
  return (
    <Dialog>
      <DialogTrigger className="leg-key">
        <i data-group={index} aria-hidden />
        <b>{g.schede.length}</b>
        <span>{g.titolo}</span>
        <ChevronRight size={16} aria-hidden />
      </DialogTrigger>
      <DialogContent className="ap-dialog" withCloseButton={false}>
        <DialogTitle>
          {g.titolo}, {g.schede.length} {g.schede.length === 1 ? "scheda" : "schede"}
        </DialogTitle>
        <Close />
        <DialogDescription>
          {g.spiegazione} Il colore indica quali informazioni sono disponibili, senza giudizi di regolarità.
        </DialogDescription>
        <div className="ap-scroll leg-scroll" tabIndex={0} role="region" aria-label="Schede della categoria">
          <ul>
            {[...examples, ...g.schede.filter((s) => !s.prova)].map((s) => (
              <li key={s.id}>
                <Link href={s.href}>
                  <span>
                    {s.prova?.domanda ?? s.titolo}
                    <small>{s.prova ? `${s.id} · ${s.titolo}` : s.id}</small>
                  </span>
                  <ChevronRight size={16} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/presidi">
            Apri tutti i presìdi <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Variante C8: il confronto della rassegna e una casella per ogni controllo. */
export default function LegalityPreview() {
  const { data, isError, refetch } = usePresidiC8();
  const total = data?.reduce((n, g) => n + g.schede.length, 0);
  return (
    <>
      {cronacaC8 ? (
        <Press data={cronacaC8} />
      ) : (
        <section aria-labelledby="opening-press">
          <div className="ap-top">
            <h2 id="opening-press">Cronaca</h2>
          </div>
          <p role="status">Confronto della rassegna non disponibile.</p>
        </section>
      )}
      <section aria-labelledby="opening-controls" className="leg-controls">
        <div className="ap-top">
          <h2 id="opening-controls">Presìdi comunali</h2>
          {total !== undefined && <span>{total} schede</span>}
        </div>
        <p>Che cosa sappiamo dei controlli del Comune.</p>
        {data ? (
          <div className="leg-grid">
            <div className="leg-matrix" aria-hidden>
              {data.map((g, i) => g.schede.map((s) => <i key={s.id} data-group={i} />))}
            </div>
            <div>
              {data.map((g, i) => (
                <Category key={g.id} group={g} index={i} />
              ))}
            </div>
          </div>
        ) : isError ? (
          <p role="status">
            Schede non disponibili.{" "}
            <button type="button" className="ap-more" onClick={() => void refetch()}>
              Riprova
            </button>
          </p>
        ) : (
          <ListSkeleton rows={4} label="Carico le schede…" />
        )}
      </section>
    </>
  );
}
