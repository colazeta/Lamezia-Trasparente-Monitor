import { SectionCover } from "@/components/layout/SectionCover";
import { useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import {
  SEZIONI,
  beneficiari,
  altri,
  cerca,
  csv,
  importo,
  registro,
  rilevato,
  stato,
  territori,
  totali,
  type Ente,
  type Stato,
} from "@/data/terzoSettore";
import "./terzoSettore.css";

const numero = (cifre: number) =>
  new Intl.NumberFormat("it-IT", {
    minimumFractionDigits: cifre,
    maximumFractionDigits: cifre,
    useGrouping: "always",
  } as Intl.NumberFormatOptions);
const intero = numero(0);
const euro = (valore: number) => `${intero.format(Math.round(valore))}\u00a0€`;
const giorno = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(rilevato));

const PRIMI = 12;
const NELLA_LEGENDA: Record<Stato, string> = {
  riceve: "ricevono il 5 per mille",
  ammesso: "ammessi, nessun importo",
  fuori: "fuori dall’elenco 2025",
};
const STATI = Object.keys(NELLA_LEGENDA) as Stato[];
const conta = (enti: Ente[], cercato: Stato) =>
  enti.filter((e) => stato(e) === cercato).length;

function esito(ente: Ente) {
  const s = stato(ente);
  if (s === "riceve") return `${euro(importo(ente))} nel 2025`;
  return s === "ammesso" ? "Ammesso, nessun importo" : "Fuori dall’elenco 2025";
}

const gruppi = SEZIONI.map((sezione) => ({
  sezione,
  enti: registro
    .filter((e) => e.sezione === sezione)
    .sort(
      (a, b) =>
        STATI.indexOf(stato(a)) - STATI.indexOf(stato(b)) ||
        importo(b) - importo(a),
    ),
}));

type Aperto = { ente: Ente; x: number; y: number; sotto: boolean };

function Quadrati() {
  const area = useRef<HTMLDivElement>(null);
  const [aperto, setAperto] = useState<Aperto | null>(null);

  function mostra(quadrato: HTMLElement, ente: Ente) {
    const larghezza = area.current?.clientWidth ?? 0;
    const sotto = quadrato.offsetTop < 90;
    setAperto({
      ente,
      x: Math.max(0, Math.min(quadrato.offsetLeft - 16, larghezza - 264)),
      y: quadrato.offsetTop + (sotto ? quadrato.offsetHeight + 8 : -8),
      sotto,
    });
  }

  return (
    <div className="ets-mappa" ref={area}>
      {gruppi.map(({ sezione, enti }) => (
        <div className="ets-gruppo" key={sezione}>
          <h3>
            {sezione} <span>{enti.length}</span>
          </h3>
          <div
            className="ets-quadrati"
            role="img"
            aria-label={`${sezione}: ${STATI.map(
              (s) => `${conta(enti, s)} ${NELLA_LEGENDA[s]}`,
            ).join(", ")}.`}
          >
            {enti.map((ente) => (
              <i
                key={ente.registro}
                className={`ets-q ets-${stato(ente)}`}
                data-aperto={aperto?.ente === ente || undefined}
                onPointerEnter={(e) =>
                  e.pointerType === "mouse" && mostra(e.currentTarget, ente)
                }
                onPointerLeave={(e) =>
                  e.pointerType === "mouse" && setAperto(null)
                }
                onClick={(e) => mostra(e.currentTarget, ente)}
              />
            ))}
          </div>
        </div>
      ))}
      {aperto && (
        <div
          className="ets-nota"
          aria-hidden="true"
          style={{
            left: aperto.x,
            top: aperto.y,
            transform: aperto.sotto ? undefined : "translateY(-100%)",
          }}
        >
          <strong>{aperto.ente.nome}</strong>
          {esito(aperto.ente)}
        </div>
      )}
    </div>
  );
}

function Classifica() {
  const [tutti, setTutti] = useState(false);
  const massimo = Math.max(
    ...beneficiari.map((e) => Math.max(importo(e), importo(e, "2024"))),
  );
  const quota = (valore: number) => `${(100 * valore) / massimo}%`;
  return (
    <>
      <ol className="ets-barre" id="ets-classifica">
        {beneficiari.slice(0, tutti ? undefined : PRIMI).map((e) => {
          const prima = importo(e, "2024");
          return (
            <li key={e.cf}>
              <div className="ets-riga">
                <span>{e.nome}</span>
                <b>{euro(importo(e))}</b>
              </div>
              <div className="ets-barra" aria-hidden="true">
                <i style={{ width: quota(importo(e)) }} />
                {prima > 0 && (
                  <em style={{ left: `min(${quota(prima)}, 100% - 2px)` }} />
                )}
              </div>
              <small>
                {intero.format(e.cinquePerMille?.["2025"]?.scelte ?? 0)} firme,
                nel 2024 {prima > 0 ? euro(prima) : "nessun importo"}
              </small>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        aria-expanded={tutti}
        aria-controls="ets-classifica"
        onClick={() => setTutti(!tutti)}
      >
        {tutti
          ? `Mostra i primi ${PRIMI}`
          : `Mostra tutti i ${beneficiari.length}`}
      </button>
    </>
  );
}

function ValoreFirma() {
  const valori = territori.map((t) => ({
    nome: t.nome,
    valore: t.importo / t.scelte,
  }));
  const massimo = Math.max(...valori.map((v) => v.valore));
  return (
    <ul className="ets-barre ets-confronto">
      {valori.map((v) => (
        <li key={v.nome}>
          <div className="ets-riga">
            <span>{v.nome}</span>
            <b>{numero(2).format(v.valore)}&nbsp;€</b>
          </div>
          <div className="ets-barra" aria-hidden="true">
            <i style={{ width: `${(100 * v.valore) / massimo}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function scarica() {
  const url = URL.createObjectURL(
    new Blob(["\ufeff", csv()], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `terzo-settore-lamezia-${rilevato}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const ALLA_VOLTA = 20;

function Elenco() {
  const [testo, setTesto] = useState("");
  const [sezione, setSezione] = useState("");
  const [interi, setInteri] = useState(false);
  const trovati = useMemo(() => cerca(testo, sezione), [testo, sezione]);
  const visibili = interi ? trovati : trovati.slice(0, ALLA_VOLTA);
  return (
    <>
      <div className="ets-filtri">
        <label className="civic-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={testo}
            onChange={(e) => setTesto(e.target.value)}
            placeholder="Cerca un ente"
            aria-label="Cerca un ente per nome"
          />
        </label>
        <select
          value={sezione}
          onChange={(e) => setSezione(e.target.value)}
          aria-label="Tipo di ente"
        >
          <option value="">Tutti i tipi</option>
          {SEZIONI.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <p role="status">
        {trovati.length === 1 ? "1 ente" : `${trovati.length} enti`}
      </p>
      <ul className="ets-elenco" id="ets-elenco">
        {visibili.map((e) => (
          <li key={e.registro}>
            <div>
              <h3>{e.nome}</h3>
              <span>{e.sezione}</span>
            </div>
            {stato(e) !== "fuori" && (
              <b>{importo(e) > 0 ? euro(importo(e)) : "ammesso"}</b>
            )}
          </li>
        ))}
      </ul>
      <div className="ets-azioni">
        {trovati.length > ALLA_VOLTA && (
          <button
            type="button"
            aria-expanded={interi}
            aria-controls="ets-elenco"
            onClick={() => setInteri(!interi)}
          >
            {interi ? `Mostra i primi ${ALLA_VOLTA}` : `Mostra tutti i ${trovati.length}`}
          </button>
        )}
        <button type="button" onClick={scarica}>
          Scarica i dati (CSV)
        </button>
      </div>
    </>
  );
}

export function TerzoSettore() {
  const oggi = totali("2025");
  const prima = totali("2024");
  const variazione = 100 * (oggi.importo / prima.importo - 1);
  const primiTre =
    (100 * beneficiari.slice(0, 3).reduce((s, e) => s + importo(e), 0)) /
    oggi.importo;
  return (
    <div className="ets-page">
      <SectionCover section="partecipa" title="Terzo settore">
        <p>
          <b>{registro.length}</b> enti nel RUNTS con sede in città. Il 5 per mille
          2025 porta <b>{euro(oggi.importo)}</b>, <b>{variazione < 0 ? "−" : "+"}
          {numero(1).format(Math.abs(variazione))}%</b> sul 2024.
        </p>
      </SectionCover>

      <section aria-labelledby="ets-registro">
        <h2 id="ets-registro">Un quadrato, un ente</h2>
        <ul className="ets-legenda">
          {STATI.map((s) => (
            <li key={s}>
              <i className={`ets-q ets-${s}`} aria-hidden="true" />
              <span>
                <b>{conta(registro, s)}</b> {NELLA_LEGENDA[s]}
              </span>
            </li>
          ))}
        </ul>
        <Quadrati />
      </section>

      <section aria-labelledby="ets-beneficiari">
        <h2 id="ets-beneficiari">A chi va il 5 per mille</h2>
        <p>
          Dei {oggi.ammessi} ammessi nel 2025, {oggi.pagati} ricevono un importo.
          Di questi, {conta(registro, "riceve")} figurano nel RUNTS e {conta(altri, "riceve")} negli altri elenchi.
        </p>
        <p>
          I primi tre raccolgono il {intero.format(primiTre)}%. Conta la sede:
          alcuni enti operano in tutta la regione.
        </p>
        <ul className="ets-legenda" aria-hidden="true">
          <li>
            <i className="ets-q ets-riceve" /> 2025
          </li>
          <li>
            <i className="ets-tacca" /> 2024
          </li>
        </ul>
        <Classifica />
      </section>

      <section aria-labelledby="ets-firma">
        <h2 id="ets-firma">Quanto vale una firma</h2>
        <p>Media 2025. Cresce con l’Irpef di chi firma.</p>
        <ValoreFirma />
      </section>

      <section aria-labelledby="ets-tutti">
        <h2 id="ets-tutti">Tutti gli enti iscritti</h2>
        <Elenco />
      </section>

      <details className="ets-metodo">
        <summary>Fonti e metodo</summary>
        <p>
          Enti:{" "}
          <a href="https://servizi.lavoro.gov.it/runts/it-it/Ricerca-enti">
            Registro unico nazionale del Terzo settore
          </a>
          , sede legale a Lamezia Terme, {giorno}. Le associazioni non iscritte
          al registro non compaiono.
        </p>
        <p>
          5 per mille: elenchi dell’
          <a href="https://www.agenziaentrate.gov.it/portale/elenco-complessivo-dei-beneficiari">
            Agenzia delle Entrate
          </a>
          , ripresi da{" "}
          <a href="https://risultati5x1000.it">risultati5x1000.it</a> (CC BY
          4.0) e{" "}
          <a href="https://www.lameziainforma.it/istituzione/2026/06/21/dal-5x1000-del-2025-destinati-240-46546-euro-a-65-tra-societa-ed-enti-del-terzo-settore-lametini/68010">
            LameziaInforma
          </a>
          . Gli importi 2025 sono quelli di maggio 2026: l’Agenzia ha poi
          aggiornato gli elenchi a luglio e novembre.
        </p>
        <p>
          La classifica comprende anche il Comune e le associazioni sportive fuori
          dal registro. Sotto i 100 euro il contributo non viene pagato.
        </p>
        <p>
          Stare fuori dall’elenco non è una mancanza: serve l’accreditamento, e
          chi si è iscritto dopo la scadenza non poteva comparire.
        </p>
      </details>
    </div>
  );
}
