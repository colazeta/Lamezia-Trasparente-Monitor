import { useState } from "react";
import { gestione } from "@/lib/presidi/periodi";
import {
  ArrowDownToLine,
  ArrowRight,
  ChevronRight,
  Search,
  X,
  CircleCheck,
  CircleDashed,
  ScanSearch,
} from "lucide-react";
import {
  stati,
  conta,
  esitiCaso,
  type ProvaFattuale,
  type StatoCaso,
  type CasoFattuale,
} from "@/lib/presidi/fatto";
import {
  esportaCasi,
  righeCasi,
  type RigaCaso,
} from "@/lib/presidi/osservatorio";
import { data, Fonte } from "./Fonte";
import type { Quadro } from "@/lib/presidi/quadro";

export type ApriCaso = (r: RigaCaso) => void;
const simboli = {
  riscontrato: CircleCheck,
  da_verificare: ScanSearch,
  non_osservabile: CircleDashed,
};
function Etichetta({ stato }: { stato: StatoCaso }) {
  const Icon = simboli[stato];
  return (
    <span className={"pf-tag " + stato}>
      <Icon size={15} />
      {stati[stato]}
    </span>
  );
}
function titolo(c: CasoFattuale) {
  return (
    <>
      <b>{c.titolo}</b>
      {/^[A-Z0-9]{15}$/.test(c.id) && <small>CUP {c.id}</small>}
      {c.tempo && (
        <small className="pm-stamp">
          {c.tempo.data
            ? c.tempo.gestione + " · " + data(c.tempo.data)
            : "Non attribuibile"}
          {c.tempo.precedente && c.tempo.data && <span>Più gestioni</span>}
        </small>
      )}
    </>
  );
}
function download(righe: RigaCaso[]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([esportaCasi(righe)], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "presidi-lamezia-verifiche-" + righe.length + ".csv";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

type FiltriCasi = {
  cerca: string;
  stato: string;
  scheda: string;
  eredita: boolean;
};
export function Casi({
  elenco,
  prove,
  apri,
  f,
  cambia,
}: {
  elenco: Quadro[];
  prove: ProvaFattuale[];
  apri: ApriCaso;
  f: FiltriCasi;
  cambia: (v: FiltriCasi) => void;
}) {
  const base = righeCasi(prove, f.cerca, "", f.scheda).filter(
    (r) => !f.eredita || r.caso.tempo?.precedente,
  );
  const righe = base.filter((r) => !f.stato || f.stato === r.caso.stato);
  const n = conta(base.map((r) => r.caso));
  const [limite, mostra] = useState(15);
  const filtra = (mod: Partial<FiltriCasi>) => {
    mostra(15);
    cambia({ ...f, ...mod });
  };
  return (
    <section className="pf-registro">
      <div className="pf-controls">
        <label className="po-find">
          <Search />
          <input
            placeholder="CIG, CUP, atto o tema"
            aria-label="Cerca nei casi"
            value={f.cerca}
            onChange={(e) => filtra({ cerca: e.target.value })}
          />
          {f.cerca && (
            <button
              type="button"
              aria-label="Cancella ricerca"
              onClick={() => filtra({ cerca: "" })}
            >
              <X size={15} />
            </button>
          )}
        </label>
        <select
          className="po-select"
          aria-label="Scheda del caso"
          value={f.scheda}
          onChange={(e) => filtra({ scheda: e.target.value })}
        >
          <option value="">Tutte le schede</option>
          {elenco
            .filter((q) => q.prove.length)
            .map(({ s }) => (
              <option key={s.id} value={s.id}>
                {s.id} · {s.titolo}
              </option>
            ))}
        </select>
        <button
          className="po-action"
          type="button"
          onClick={() => download(righe)}
          disabled={!righe.length}
        >
          <ArrowDownToLine /> Scarica CSV
        </button>
      </div>
      <div role="group" aria-label="Filtra per riscontro" className="pf-stati">
        <button
          type="button"
          aria-pressed={!f.stato}
          onClick={() => filtra({ stato: "" })}
        >
          Tutte <b>{base.length}</b>
        </button>
        {esitiCaso.map((k) => (
          <button
            type="button"
            key={k}
            className={k}
            aria-pressed={f.stato === k}
            onClick={() => filtra({ stato: f.stato === k ? "" : k })}
          >
            {stati[k]} <b>{n[k]}</b>
          </button>
        ))}
      </div>
      <div className="pf-caption" role="status">
        {righe.length === 1 ? "1 verifica" : righe.length + " verifiche"} · Ogni
        riga riguarda un solo passaggio.
      </div>
      {righe.slice(0, limite).map(({ prova: p, caso: c }) => (
        <button
          className="pf-row"
          type="button"
          key={p.id + ":" + c.id}
          onClick={() => apri({ prova: p, caso: c })}
        >
          <span className="pf-unit">
            {titolo(c)}
            <small>
              {p.scheda} · {p.domanda}
            </small>
          </span>
          <span className="pf-evidence">{c.fatto}</span>
          <Etichetta stato={c.stato} />
          <ChevronRight size={18} />
        </button>
      ))}
      {limite < righe.length && (
        <button
          className="po-action pf-more"
          type="button"
          onClick={() => mostra(limite + 15)}
        >
          Mostra altre {Math.min(15, righe.length - limite)}
        </button>
      )}
      {!righe.length && (
        <button
          type="button"
          className="po-back pf-more"
          onClick={() =>
            filtra({ cerca: "", stato: "", scheda: "", eredita: false })
          }
        >
          Azzera filtri
        </button>
      )}
    </section>
  );
}

function Atti({
  p,
  c,
  prove,
  apri,
}: {
  p: ProvaFattuale;
  c: CasoFattuale;
  prove: ProvaFattuale[];
  apri: ApriCaso;
}) {
  // Il collegamento è ammesso solo per unità omogenee e chiavi esatte.
  const vicine = righeCasi(
    prove.filter(
      (v) =>
        v.id !== p.id &&
        (v.unita === p.unita ||
          (v.id.startsWith("pnrr-") && p.id.startsWith("pnrr-"))),
    ),
  ).filter((r) => r.caso.id === c.id);
  const t = c.tempo;
  const traccia = t?.precedente ?? t?.primaTraccia;
  return (
    <div className="pf-acts">
      {t && (
        <div className="pm-history">
          <div>
            <b>{t.criterio}</b>
            {t.data ? " · " + data(t.data) : " · periodo non assegnato"}
          </div>
          {traccia && (
            <div>
              {t.precedente ? "Antecedente" : "Prima traccia"} ·{" "}
              {gestione(traccia.data).nome} · {data(traccia.data)}{" "}
              <Fonte url={traccia.url}>{traccia.titolo}</Fonte>
            </div>
          )}
          {t.anagrafica && (
            <div>
              <Fonte url={t.anagrafica.url}>Registrazione CUP</Fonte> ·{" "}
              {data(t.anagrafica.data)}
            </div>
          )}
        </div>
      )}
      <ol>
        {[...c.atti]
          .sort((a, b) => a.data.localeCompare(b.data))
          .map((a, i) => (
            <li key={i}>
              <time dateTime={a.data}>
                {a.dataOsservazione ? "Consultato il " : ""}
                {data(a.data)}
              </time>
              <span>
                <Fonte url={a.url}>{a.titolo}</Fonte>
                {!a.dataOsservazione &&
                  t &&
                  a.data &&
                  gestione(a.data).nome !== t.gestione &&
                  p.id !== "pnrr-pagamenti" &&
                  a.titolo !== "Scheda comunale" && (
                    <small className="pm-then">{gestione(a.data).nome}</small>
                  )}
              </span>
            </li>
          ))}
      </ol>
      <p>
        <b>Da cercare</b> · {p.prossimo}
      </p>
      {vicine.map((r) => (
        <button
          key={r.prova.id}
          type="button"
          className="po-back"
          onClick={() => apri(r)}
        >
          {r.caso.tempo
            ? (r.caso.tempo.data ? r.caso.tempo.gestione : "Non attribuibile") +
              " · "
            : ""}
          {r.prova.scheda} · {r.prova.domanda} <ArrowRight size={15} />
        </button>
      ))}
    </div>
  );
}
function Singola({
  p,
  scelto,
  apri,
  prove,
}: {
  p: ProvaFattuale;
  scelto?: string;
  apri: ApriCaso;
  prove: ProvaFattuale[];
}) {
  const [stato, cambia] = useState("");
  const [limite, mostra] = useState(4);
  const n = conta(p.casi);
  const righe = righeCasi([p], "", stato).sort(
    (a, b) => Number(b.caso.id === scelto) - Number(a.caso.id === scelto),
  );
  return (
    <section className="pf-check">
      <h2>{p.domanda}</h2>
      <small>
        {p.periodo} ·{" "}
        {p.casi.length === 1 ? "1 verifica" : p.casi.length + " " + p.unita}
      </small>
      {p.casi.length > 1 && (
        <>
          <div className="pf-bar" aria-hidden="true">
            {esitiCaso.map((k) => (
              <span
                key={k}
                className={k}
                style={{ width: (100 * n[k]) / p.casi.length + "%" }}
              />
            ))}
          </div>
          <div
            className="pf-stati"
            role="group"
            aria-label="Filtra i casi della verifica"
          >
            {esitiCaso.map((k) => (
              <button
                key={k}
                type="button"
                className={k}
                disabled={!n[k]}
                aria-pressed={stato === k}
                onClick={() => {
                  cambia(stato === k ? "" : k);
                  mostra(4);
                }}
              >
                {stati[k]} <b>{n[k]}</b>
              </button>
            ))}
            {stato && (
              <button type="button" onClick={() => cambia("")}>
                Tutti
              </button>
            )}
          </div>
        </>
      )}
      <p className="pr-muted pf-limit">{p.limite}</p>
      <div className="pf-cases">
        {righe.map(({ caso: c }, i) => (
          <details
            className={i >= limite ? "pf-hidden" : ""}
            key={c.id}
            open={c.id === scelto || p.casi.length === 1}
          >
            <summary>
              <span className="pf-unit">{titolo(c)}</span>
              <Etichetta stato={c.stato} />
              <span className="pf-evidence">{c.fatto}</span>
              <ChevronRight size={17} />
            </summary>
            <Atti p={p} c={c} prove={prove} apri={apri} />
            {c.id !== scelto && p.casi.length > 1 && (
              <button
                type="button"
                className="po-back"
                onClick={() => apri({ prova: p, caso: c })}
              >
                Apri il singolo caso <ArrowRight />
              </button>
            )}
          </details>
        ))}
      </div>
      {righe.length > limite && (
        <button
          className="po-back pf-more"
          type="button"
          onClick={() => mostra(righe.length)}
        >
          Mostra altri {righe.length - limite}
        </button>
      )}
      <details className="pf-rule">
        <summary>Criterio e fonti</summary>
        <p>
          {p.perimetro} {p.regola}
        </p>
        {p.fonti.map((a) => (
          <p key={a.url}>
            <Fonte url={a.url}>{a.titolo}</Fonte>
          </p>
        ))}
      </details>
    </section>
  );
}
export function DettagliCasi({
  q,
  prove,
  apri,
  prova,
  caso,
}: {
  q: Quadro;
  prove: ProvaFattuale[];
  apri: ApriCaso;
  prova: string;
  caso: string;
}) {
  const ordine = [...q.prove].sort(
    (a, b) => Number(b.id === prova) - Number(a.id === prova),
  );
  return (
    <>
      {ordine.map((p) => (
        <Singola
          key={p.id + ":" + caso}
          p={p}
          scelto={p.id === prova ? caso : undefined}
          apri={apri}
          prove={prove}
        />
      ))}
    </>
  );
}
