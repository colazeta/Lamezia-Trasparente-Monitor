import { suffisso, type VistaMandato } from "@/lib/presidi/periodi";
import { Fonte, data } from "./Fonte";
import { DettagliCasi, type ApriCaso } from "./Casi";
import { livelliDocumento, type ProvaFattuale } from "@/lib/presidi/fatto";
import { linkCaso } from "@/lib/presidi/osservatorio";
import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowUpRight,
  Copy,
  Check,
  ArrowLeft,
  ArrowRight,
  Link2,
  Printer,
  Bookmark,
  ClipboardCheck,
} from "lucide-react";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { nature, type Misura } from "@/lib/presidi/tipi";
import { type Quadro } from "@/lib/presidi/quadro";
import { riscontri } from "@/lib/presidi/riscontri";
import {
  statoScheda,
  copertura,
  promemoria,
  type Percorso,
} from "@/lib/presidi/osservatorio";
import { richiestaPresidio } from "@/lib/presidi/richieste";
const numero = (n: number) =>
  n.toLocaleString("it-IT", { maximumFractionDigits: 2 });
const percentuale = (n: number | null) =>
  n === null
    ? "n.d."
    : (100 * n).toLocaleString("it-IT", { maximumFractionDigits: 1 }) + "%";

function SerieMisure({ misure }: { misure: Misura[] }) {
  const gruppi = new Map<string, Misura[]>();
  for (const m of misure) {
    const key = [m.titolo, m.fonte, m.unita].join("|");
    gruppi.set(key, [...(gruppi.get(key) ?? []), m]);
  }
  return (
    <>
      {Array.from(gruppi, ([chiave, righe]) => {
        const m = righe[0];
        const max = Math.max(...righe.map((r) => r.valore), 1);
        return (
          <section className="pr-misure" key={chiave}>
            <h4>{m.titolo}</h4>
            {righe.map((r) => (
              <div key={r.periodo} className="pr-dato">
                <span>{r.periodo}</span>
                <strong>
                  {numero(r.valore)}
                  {r.totale !== null && " / " + numero(r.totale)} {r.unita}
                </strong>
                {r.totale !== null && <b>{percentuale(r.valore / r.totale)}</b>}
                {(r.totale !== null || righe.length > 1) && (
                  <div aria-hidden className="pr-bar">
                    <i
                      style={{
                        width: (100 * r.valore) / (r.totale ?? max) + "%",
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
            <small>
              <Fonte url={m.url}>{m.fonte}</Fonte> · {data(m.osservata)}
            </small>
            {righe.length === 1 ? (
              <p>{m.limite}</p>
            ) : (
              <details>
                <summary>Campioni e limiti per anno</summary>
                {righe.map((r) => (
                  <p key={r.periodo}>
                    <b>{r.periodo}</b> · {r.limite}
                  </p>
                ))}
              </details>
            )}
            {righe.some((r) => r.riferimenti?.length) ? (
              <details>
                <summary>
                  Riferimenti puntuali (
                  {righe.flatMap((r) => r.riferimenti ?? []).length})
                </summary>
                {righe
                  .flatMap((r) => r.riferimenti ?? [])
                  .map((r, i) => (
                    <p key={i}>
                      <Fonte url={r.url}>{r.titolo}</Fonte> · {data(r.data)}
                    </p>
                  ))}
              </details>
            ) : null}
          </section>
        );
      })}
    </>
  );
}

function Esiti({ q }: { q: Quadro }) {
  return (
    <section className="pr-esiti">
      <h3>Verifiche per requisito</h3>
      {!q.esiti.length && (
        <p>
          {q.s.natura === "obbligo"
            ? "Conformità non determinata. Nessun fascicolo valutato con doppia lettura."
            : "Nessun giudizio di conformità su questa misura volontaria."}{" "}
          Maturità organizzativa non valutata.
        </p>
      )}
      {q.esiti.map((v, i) => (
        <div key={i}>
          <h4>
            {v.requisito} · {v.periodo}
          </h4>
          <p>
            {v.unita} · {v.applicabilita} ·{" "}
            {v.conformita ?? "Misura volontaria"} ·{" "}
            {v.maturita === null
              ? "Maturità non valutata"
              : "Maturità " + v.maturita + "/4"}
          </p>
          <p>
            <Fonte url={v.fonte}>
              {v.accertamento
                ? v.accertamento.autorita + " · " + v.accertamento.estremi
                : "Fonte della verifica"}
            </Fonte>{" "}
            · {data(v.osservata)}
          </p>
          <p>
            {v.fatto} {v.criticita} {v.lacuna} {v.motivazioneMaturita}
          </p>
          <details>
            <summary>Applicabilità e seguito</summary>
            <p>
              {v.regola} {v.competenza} {v.eccezioni} {v.spiegazioni}
            </p>
            <p>
              Evento del {data(v.evento)} · termine{" "}
              {v.termine ? data(v.termine) : "da verificare"}
            </p>
            <p>
              {v.responsabile} · {v.rimedio}
            </p>
            {v.seguito && (
              <p>
                <Fonte url={v.seguito.fonte}>{data(v.seguito.data)}</Fonte> ·{" "}
                {v.seguito.riscontro}
              </p>
            )}
            {!!v.agenda.length && (
              <>
                <h4>Calendario indicativo del riesame</h4>
                {v.agenda.map((t) => (
                  <p key={t.data}>
                    {data(t.data)} · {t.azione}
                  </p>
                ))}
              </>
            )}
          </details>
        </div>
      ))}
      {q.indicatori.map((v, i) => (
        <details key={i}>
          <summary>
            {v.periodo} · {v.requisito} · copertura {percentuale(v.copertura)}
          </summary>
          <p>
            Unità maturate {v.N ?? "ignote"} · osservabili {v.osservabili} ·
            positive {v.positive} · negative {v.negative} · indeterminate fra
            quelle censite {v.indeterminate}.
          </p>
          <p>
            Attuazione tra osservabili {percentuale(v.attuazione)} · intervallo
            sull’insieme {v.intervallo?.map(percentuale).join(" – ") ?? "n.d."}.
          </p>
        </details>
      ))}
      {!!q.storico.length && (
        <details>
          <summary>Versioni precedenti</summary>
          {q.storico.map((v, i) => (
            <p key={i}>
              <Fonte url={v.fonte}>
                {v.requisito} · {data(v.osservata)}
              </Fonte>{" "}
              · {v.conformita} · {v.fatto}
            </p>
          ))}
        </details>
      )}
    </section>
  );
}

function Copia({ testo, link = false }: { testo: string; link?: boolean }) {
  const [esito, imposta] = useState<"ok" | "manuale" | null>(null);
  return (
    <>
      <button
        type="button"
        className="po-action"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(testo);
            imposta("ok");
          } catch {
            imposta("manuale");
          }
        }}
      >
        <span aria-live="polite">
          {esito === "ok" ? (
            <>
              <Check /> Copiato
            </>
          ) : link ? (
            <>
              <Link2 /> Copia link
            </>
          ) : (
            <>
              <Copy /> Copia promemoria
            </>
          )}
        </span>
      </button>
      {esito === "manuale" && (
        <textarea
          readOnly
          aria-label="Testo da copiare"
          onFocus={(e) => e.target.select()}
          value={testo}
          rows={link ? 2 : 6}
        />
      )}
    </>
  );
}
export type Salva = (id: string) => void;
export function Segui({
  q,
  salvata,
  salva,
  esteso = false,
}: {
  q: Quadro;
  salvata: boolean;
  salva: Salva;
  esteso?: boolean;
}) {
  const testo = salvata ? "Rimuovi dai salvati" : "Salva scheda";
  return (
    <button
      type="button"
      aria-label={testo + " " + q.s.id}
      title={testo}
      className={esteso ? "po-action po-star" : "po-star"}
      aria-pressed={salvata}
      onClick={() => salva(q.s.id)}
    >
      <Bookmark fill={salvata ? "currentColor" : "none"} />
      {esteso && (salvata ? "Salvata" : "Salva")}
    </button>
  );
}
export function Lettura({
  mandato,
  q,
  prove,
  apriCaso,
  prova,
  caso,
  chiudi,
  ritorno,
  salvata,
  salva,
  adiacenti,
  apri,
  percorso,
}: {
  mandato: VistaMandato;
  q: Quadro;
  prove: ProvaFattuale[];
  apriCaso: ApriCaso;
  prova: string;
  caso: string;
  chiudi: () => void;
  ritorno: string;
  salvata: boolean;
  salva: Salva;
  adiacenti: Quadro[];
  apri: Salva;
  percorso?: Percorso;
}) {
  const { s, misure, documenti, rubriche } = q;
  const selezione = q.prove.find((p) => p.id === prova);
  const singolo = selezione?.casi.find((c) => c.id === caso);
  const parametro = selezione
    ? "&prova=" + encodeURIComponent(selezione.id)
    : "";
  const url = new URL(
    withPublicBasePath(
      singolo && selezione
        ? linkCaso({ prova: selezione, caso: singolo })
        : `/presidi/?scheda=${s.id}${suffisso(mandato)}${parametro}`,
    ),
    window.location.origin,
  ).href;
  const richiesta = !q.interno && richiestaPresidio(s.id);
  const indice = adiacenti.indexOf(q);
  const altri = adiacenti.filter((v) => v.s.id !== s.id);
  return (
    <>
      <div className="po-tools po-top">
        <button className="po-back" type="button" onClick={chiudi}>
          <ArrowLeft /> {percorso ? "Torna al percorso" : ritorno}
        </button>
        <div className="po-tools">
          <Segui q={q} salvata={salvata} salva={salva} esteso />
          <Copia testo={url} link />
          <button
            className="po-action"
            type="button"
            onClick={() => window.print()}
          >
            <Printer /> Stampa
          </button>
        </div>
      </div>
      <div className="po-sheet pr-layout">
        <article aria-label={s.titolo}>
          <div className="po-flags">
            <span className="po-code">{s.id}</span>
            {s.funzione}
            <span className={"po-tag " + copertura(q)}>{statoScheda(q)}</span>
          </div>
          <h1>{q.prove.length ? s.titolo : s.domanda}</h1>
          <p className="pr-atteso">
            <b>{nature[s.natura]}</b> ·{" "}
            {q.prove.length ? s.responsabile : s.presidio}
          </p>
          <details className="pr-base">
            <summary>Controllo atteso e condizioni</summary>
            {q.prove.length > 0 && (
              <p>
                {s.domanda} {s.presidio}
              </p>
            )}
            <dl>
              <dt>Condizioni</dt>
              <dd>{s.quando}</dd>
              <dt>Competenza</dt>
              <dd>{s.responsabile}</dd>
              <dt>Riferimento</dt>
              <dd>{s.fonte}</dd>
              <dt>Verifica</dt>
              <dd>{s.cadenza}</dd>
            </dl>
          </details>
          <nav aria-label="In questa scheda" className="po-jump">
            <a href="#riscontri">Riscontri</a>
            <a href="#controllo">Verifica</a>
            <a href="#prossimo">Prossimo passo</a>
          </nav>
          <div id="riscontri">
            {(caso || (prova && !selezione)) && !singolo && (
              <p role="status">
                Il caso richiesto non è presente in questa edizione.
              </p>
            )}
            {q.prove.length > 0 ? (
              <DettagliCasi
                q={q}
                prove={prove}
                apri={apriCaso}
                prova={prova}
                caso={caso}
              />
            ) : q.tracce ? (
              <p className="pr-caveat">
                Fonti disponibili · Attuazione da verificare.
              </p>
            ) : null}
          </div>
          {!q.tracce && (
            <p className="pr-caveat">
              {q.interno
                ? "Verifica riservata agli uffici."
                : "Per il periodo scelto manca un riscontro specifico."}
            </p>
          )}
          {!!documenti.length && (
            <section className="pf-dossier">
              <h3>Documenti · {documenti.length}</h3>
              {[...documenti].reverse().map((f) => (
                <details
                  key={f.url + f.titolo}
                  open={f.tipo !== "documento" || documenti.length === 1}
                >
                  <summary>
                    <small>
                      {f.data ? data(f.data) : "Senza data"} · {f.gestione} ·{" "}
                      {f.tipo === "organizzazione"
                        ? "Criticità riferita dal Comune"
                        : (livelliDocumento[f.livello] ?? "Documento")}
                    </small>
                    <span>{f.titolo}</span>
                  </summary>
                  {f.dataFatto !== f.data && (
                    <p>
                      <b>Affidamenti precedenti</b> · Proroga del{" "}
                      {data(f.dataFatto)}. Il seguito richiesto al Comune ricade
                      nel mandato successivo.
                    </p>
                  )}
                  <p>{f.fatto}</p>
                  <p className="pr-muted">{f.limite}</p>
                  {f.seguito && !q.prove.length && <p>{f.seguito}</p>}
                  <small>
                    <Fonte url={f.url}>Apri la fonte</Fonte>
                    {f.copia && (
                      <>
                        {" "}
                        · <Fonte url={f.copia}>Copia comunale</Fonte>
                      </>
                    )}{" "}
                    · verificata il {data(f.osservata)}
                  </small>
                </details>
              ))}
            </section>
          )}
          {!!misure.length && (
            <details className="pf-disclose" open={!q.prove.length}>
              <summary>Indicatori descrittivi · {misure.length}</summary>
              <SerieMisure misure={misure} />
            </details>
          )}
          {!!rubriche.length && (
            <details className="pr-at pf-disclose">
              <summary>Rubriche del portale · {rubriche.length}</summary>
              {rubriche.map((f) => (
                <details key={f.id}>
                  <summary>
                    {f.titolo} ·{" "}
                    {f.tentativo?.totale == null
                      ? "lettura non disponibile"
                      : f.tentativo.totale + " in elenco"}
                    {f.delta !== null && f.tentativo?.totale != null
                      ? " (" + (f.delta > 0 ? "+" : "") + f.delta + ")"
                      : ""}
                  </summary>
                  <p>
                    <Fonte url={f.url}>Apri la rubrica comunale</Fonte>
                  </p>
                  {f.letture.map((l) => (
                    <p key={l.data}>
                      {data(l.data)} · {l.totale ?? "Lettura non disponibile"}
                    </p>
                  ))}
                  {f.precedente && (
                    <p>
                      Variazione tra le ultime due letture valide, dal{" "}
                      {data(f.precedente.data)} al {data(f.ultima.data)}.
                    </p>
                  )}
                </details>
              ))}
              <small>
                Le rubriche riguardano il portale nel suo insieme,
                indipendentemente dal mandato. Anche con zero risultati possono
                esistere testi, allegati o pubblicazioni in altri archivi.
              </small>
            </details>
          )}
          <details className="pr-test pf-disclose" id="controllo">
            <summary>Vulnerabilità e criteri di verifica</summary>
            <dl>
              <dt>Vulnerabilità</dt>
              <dd>{s.rischio}</dd>
              <dt>Fonti pubbliche da cercare</dt>
              <dd>
                {s.documenti} · {s.accesso}
              </dd>
              {riscontri[s.id] && (
                <>
                  <dt>Riscontro interno</dt>
                  <dd>
                    {riscontri[s.id]} Questi dati restano presso gli uffici
                    competenti.
                  </dd>
                </>
              )}
              <dt>Unità di analisi</dt>
              <dd>{s.unita}</dd>
              <dt>Segnale da verificare</dt>
              <dd>{s.segnale}</dd>
              <dt>Limite</dt>
              <dd>{s.limite}</dd>
            </dl>
          </details>
          {q.esiti.length || q.indicatori.length || q.storico.length ? (
            <Esiti q={q} />
          ) : (
            <p className="pr-muted pf-none">
              {s.natura === "obbligo"
                ? "Conformità non valutata."
                : "Misura volontaria."}
            </p>
          )}
          <div className="po-address">
            {s.id} · {url}
          </div>
        </article>
        <aside>
          <section id="prossimo" className="po-piano">
            <div className="po-kicker">
              <ClipboardCheck size={17} /> Il prossimo riscontro
            </div>
            <h3>{s.conto}</h3>
            {!q.prove.length && (
              <>
                <h4>Competenza</h4>
                <p>{s.responsabile}</p>
              </>
            )}
            <h4>{q.interno ? "Cosa si può osservare" : "Atti da cercare"}</h4>
            <p>{s.documenti}</p>
            <details className="pf-reply">
              <summary>Possibile risposta</summary>
              <p>{s.risposta}</p>
            </details>
            <div className="po-tools">
              {richiesta && (
                <Link
                  className="po-primary"
                  href={"/accesso-civico?presidio=" + s.id}
                >
                  Prepara una richiesta <ArrowRight />
                </Link>
              )}
              <Copia testo={promemoria(s, mandato)} />
            </div>
            {richiesta ? (
              <small>Bozza modificabile. Nessun invio automatico.</small>
            ) : q.interno ? null : (
              <Link className="po-guida" href="/accesso-civico">
                Guida all’accesso civico <ArrowUpRight size={14} />
              </Link>
            )}
          </section>
          {!!altri.length && (
            <nav aria-label="Passa a un’altra scheda" className="po-altre">
              <details open={!!percorso}>
                <summary>{percorso?.titolo ?? "Nella stessa funzione"}</summary>
                {adiacenti.map(({ s: v }, i) => (
                  <button
                    type="button"
                    key={v.id}
                    aria-current={i === indice ? "step" : undefined}
                    onClick={() => apri(v.id)}
                  >
                    <span className="po-code">{v.id}</span>
                    {v.titolo}
                  </button>
                ))}
              </details>
            </nav>
          )}
        </aside>
      </div>
      <div className="po-tools po-bottom">
        <button className="po-back" type="button" onClick={chiudi}>
          <ArrowLeft /> Indietro
        </button>
        {indice >= 0 && adiacenti[indice + 1] && (
          <button
            className="po-back"
            type="button"
            onClick={() => apri(adiacenti[indice + 1].s.id)}
          >
            Successiva · {adiacenti[indice + 1].s.id} <ArrowRight />
          </button>
        )}
      </div>
    </>
  );
}
