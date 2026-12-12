import { useState, useEffect, useRef } from "react";
import { Link, useSearch } from "wouter";
import { ChartColumnIncreasing, X } from "lucide-react";
import {
  distributionItems,
  histogram,
  type Measure,
} from "@/lib/contractDistribution";
import type { ContractReferences } from "@/lib/contractIndex";
import type { Journeys } from "@/lib/contractJourney";
import { formatEuro } from "./contractValues";
import "./distribution.css";

const modes = {
  eu: "Soglie UE",
  it: "Affidamento diretto",
  award: "Aggiudicazioni",
};
type Props = {
  contracts: { id: number; cig?: string | null }[];
  refs: ContractReferences;
  journeys: Journeys;
};

export function ContractDistribution(props: Props) {
  const params = new URLSearchParams(useSearch());
  const view = params.get("grafico");
  const mode: Measure = view === "it" || view === "award" ? view : "eu";
  const firstView = useRef(view);
  useEffect(() => {
    if (!firstView.current || !Object.hasOwn(modes, firstView.current)) return;
    const frame = requestAnimationFrame(() =>
      document.getElementById("distribuzione-importi")?.scrollIntoView(),
    );
    return () => cancelAnimationFrame(frame);
  }, []);
  function change(m: Measure, range?: number, limit?: number) {
    const url = new URL(window.location.href);
    url.searchParams.set("grafico", m);
    if (range) url.searchParams.set("fascia", String(range));
    else url.searchParams.delete("fascia");
    if (limit) url.searchParams.set("soglia", String(limit));
    else url.searchParams.delete("soglia");
    window.history.replaceState(window.history.state, "", url);
  }
  return (
    <section
      className="cdist"
      tabIndex={-1}
      id="distribuzione-importi"
      aria-labelledby="cdist-heading"
    >
      <div className="cdist-head">
        <h2 id="cdist-heading">
          <ChartColumnIncreasing size={23} aria-hidden />
          Distribuzione degli importi
        </h2>
        <div role="group" aria-label="Valori da confrontare">
          {(Object.keys(modes) as Measure[]).map((m) => (
            <button
              type="button"
              key={m}
              aria-pressed={m === mode}
              onClick={() => m !== mode && change(m)}
            >
              {modes[m]}
            </button>
          ))}
        </div>
      </div>
      <DistributionChart
        {...props}
        key={params.toString() + props.contracts.map((c) => c.id).join(",")}
        params={params}
        change={change}
        mode={mode}
      />
      <details className="cdist-method">
        <summary>Come leggere il grafico</summary>
        <p>
          Ogni colonna include il limite inferiore ed esclude quello superiore.
          Le aggiudicazioni contano una volta ogni CIG con importo positivo ed
          esito utile. Gli importi aggiudicati non indicano quanto il Comune ha
          pagato.
        </p>
        <p>
          Per le soglie usiamo l’importo complessivo di gara ANAC, una volta per
          numero di gara. Se un lotto risponde ai filtri entra tutta la gara.
          Confrontiamo appalti comunali ordinari attivi, pubblicati dal 2024 al
          2027, con lotti completi e coerenti. Escludiamo deleghe, accordi
          quadro, esiti annullati, dati discordanti e tipologie CPV non
          classificate.
        </p>
        <p>
          Servizi e forniture per enti locali, poi lavori. Nel{" "}
          <a href="https://eur-lex.europa.eu/eli/reg_del/2023/2495/oj/ita">
            2024–25
          </a>{" "}
          le soglie sono 221.000 € e 5.538.000 €. Nel{" "}
          <a href="https://eur-lex.europa.eu/eli/reg_del/2025/2152/oj/ita">
            2026–27
          </a>{" "}
          sono 216.000 € e 5.404.000 €. Per i servizi identificati nell’allegato
          XIV il riferimento è 750.000 €.
        </p>
        <p>
          Il confronto è indicativo. La{" "}
          <a href="https://eur-lex.europa.eu/eli/dir/2014/24/oj/ita">
            direttiva 2014/24/UE, artt. 4–5
          </a>{" "}
          considera il valore stimato all’avvio, al netto dell’IVA e con opzioni
          e rinnovi. Qui la pubblicazione approssima l’avvio. Se invito o, in
          sua assenza, creazione ricadono in un altro biennio, escludiamo la
          gara. Verifica gli atti per data, importo e regime applicabile.
        </p>
        <p>
          La vista nazionale confronta tutte le procedure selezionate con i
          limiti dell’
          <a href="https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2023-03-31;36">
            art. 50 del D.Lgs. 36/2023
          </a>
          . Sono 140.000 € per servizi e forniture, 150.000 € per lavori. Il
          tipo di procedura è nella singola scheda.
        </p>
      </details>
    </section>
  );
}
function DistributionChart({
  mode,
  params,
  change,
  contracts,
  refs,
  journeys,
}: Props & {
  mode: Measure;
  params: URLSearchParams;
  change: (m: Measure, r: number, t: number) => void;
}) {
  const awards = mode === "award";
  const ranges = awards ? [50000, 250000, 1000000, 5000000] : [10, 20, 50, 100];
  const range =
    ranges.find((r) => String(r) === params.get("fascia")) ??
    (awards ? 250000 : 50);
  const [selected, setSelected] = useState<number | null>(null);
  const all = distributionItems(contracts, refs, journeys, mode);
  const limits = [...new Set(all.flatMap((a) => a.threshold ?? []))].sort(
    (a, b) => a - b,
  );
  const limit = limits.find((t) => String(t) === params.get("soglia")) ?? 0;
  const items = all.filter((a) => !limit || a.threshold === limit);
  const { bins, low, high } = histogram(items, range);
  const peak = Math.max(1, ...bins.map((b) => b.length));
  const below = bins.slice(0, 5).flat().length;
  const above = bins.slice(5).flat().length;
  const boundary = (i: number) =>
    awards
      ? formatEuro((range * i) / 10)
      : limit
        ? formatEuro((limit * (100 - range + (i * range) / 5)) / 100)
        : (i > 5 ? "+" : "") + ((i - 5) * range) / 5 + "%";
  function label(i: number) {
    return i === -1
      ? "Meno di " + boundary(0)
      : i === 10
        ? "Da " + boundary(10) + " in su"
        : "Da " + boundary(i) + " a meno di " + boundary(i + 1);
  }
  const bucket =
    selected == null
      ? []
      : selected === -1
        ? low
        : selected === 10
          ? high
          : bins[selected];
  const unit = (n: number) =>
    n + " " + (awards ? "CIG" : n === 1 ? "gara" : "gare");
  function toggle(i: number) {
    setSelected(i === selected ? null : i);
  }
  if (!items.length)
    return (
      <p role="status">
        {awards
          ? "Nessuna aggiudicazione con importo disponibile."
          : "Nessuna gara confrontabile con questi filtri."}
      </p>
    );
  return (
    <>
      <div className="cdist-controls">
        <p role="status">
          <strong>{unit(above + below)} nel grafico</strong> · {items.length}{" "}
          {awards
            ? "con importo aggiudicato"
            : items.length === 1
              ? "confrontabile"
              : "confrontabili"}{" "}
          su {contracts.length}{" "}
          {contracts.length === 1 ? "contratto" : "contratti"}
        </p>
        {!awards && (
          <select
            aria-label="Soglia di riferimento"
            value={limit}
            onChange={(e) => change(mode, range, Number(e.target.value))}
          >
            <option value={0}>
              {mode === "eu" ? "Tutte le soglie UE" : "Limiti italiani"}
            </option>
            {limits.map((l) => (
              <option key={l} value={l}>
                {formatEuro(l)} ·{" "}
                {l === 750000
                  ? "Allegato XIV"
                  : l === 150000 || l > 1000000
                    ? "Lavori"
                    : "Servizi e forniture"}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="Intervallo del grafico"
          value={range}
          onChange={(e) => change(mode, Number(e.target.value), limit)}
        >
          {ranges.map((r) => (
            <option key={r} value={r}>
              {awards ? "Fino a " + formatEuro(r) : "±" + r + "%"}
            </option>
          ))}
        </select>
      </div>
      {!awards && (
        <div className="cdist-split">
          <span>
            {below} tra −{range}% e la soglia
          </span>
          <span>
            {above} dalla soglia a +{range}%
          </span>
        </div>
      )}
      <div
        className="cdist-plot"
        data-awards={awards}
        role="group"
        aria-label={
          awards
            ? "Numero di CIG per importo"
            : "Numero di gare per distanza dalla soglia"
        }
      >
        {bins.map((bin, i) => (
          <button
            type="button"
            key={i}
            title={label(i) + " · " + unit(bin.length)}
            aria-label={label(i) + " · " + unit(bin.length)}
            aria-pressed={selected === i}
            disabled={!bin.length}
            onClick={() => toggle(i)}
          >
            <span>{bin.length}</span>
            <i
              style={{
                height: bin.length
                  ? "max(3px, " + (bin.length / peak) * 80 + "%)"
                  : "0",
              }}
            />
          </button>
        ))}
      </div>
      <div className="cdist-axis">
        <span>{boundary(0)}</span>
        <strong>
          {awards || limit
            ? boundary(5)
            : mode === "eu"
              ? "Soglia UE"
              : "Limite italiano"}
        </strong>
        <span>{boundary(10)}</span>
      </div>
      <div className="cdist-footer">
        <span>
          {above + below
            ? "Seleziona una colonna per aprire i CIG."
            : "Nessun valore in questa fascia. Amplia l’intervallo."}
        </span>
        {[
          [-1, low.length],
          [10, high.length],
        ].map(
          ([i, n]) =>
            n > 0 && (
              <button
                type="button"
                key={i}
                aria-pressed={selected === i}
                onClick={() => toggle(i)}
              >
                {label(i)} · {n}
              </button>
            ),
        )}
      </div>
      {selected !== null && (
        <div className="cdist-selection">
          <div>
            <strong role="status">
              {label(selected)} · {unit(bucket.length)}
            </strong>
            <button
              type="button"
              onClick={() => {
                document
                  .querySelector<HTMLButtonElement>(
                    ".cdist-plot [aria-pressed=true],.cdist-footer [aria-pressed=true]",
                  )
                  ?.focus();
                setSelected(null);
              }}
              aria-label="Chiudi elenco importi"
            >
              <X size={18} />
            </button>
          </div>
          <ul>
            {bucket
              .slice()
              .sort(
                (a, b) =>
                  a.amount / (a.threshold ?? 1) - b.amount / (b.threshold ?? 1),
              )
              .map((a) => (
                <li key={a.lots[0].cig}>
                  <div>
                    <span>{a.title}</span>
                    <strong>{formatEuro(a.amount)}</strong>
                  </div>
                  {a.threshold && (
                    <small>
                      {a.year} · riferimento {formatEuro(a.threshold)} ·{" "}
                      {a.amount < a.threshold ? "−" : "+"}
                      {formatEuro(Math.abs(a.amount - a.threshold))}
                    </small>
                  )}
                  <div>
                    {a.lots.map((l) => (
                      <Link
                        key={l.cig}
                        href={"/contratti/" + l.id}
                        state={{ contractsSearch: window.location.search }}
                      >
                        CIG {l.cig}
                      </Link>
                    ))}
                  </div>
                </li>
              ))}
          </ul>
        </div>
      )}
      {!awards && (
        <p className="cdist-note">
          Confronto indicativo sul valore totale di gara. Una concentrazione da
          sola non dimostra irregolarità.
        </p>
      )}
    </>
  );
}
