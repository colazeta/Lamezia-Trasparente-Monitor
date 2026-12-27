import { type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import {
  annoDelFatto, distribuzione, fasi, numeroArticoli, serieStorica, voci,
  type Episodio, type vuoti,
} from "@/lib/cronaca";
import { SerieEpisodi, CoperturaArchivi } from "./CronacaSerie";
import "./cronacaStatistiche.css";

type Scegli = (patch: Partial<typeof vuoti>) => void;
type Props = {
  items: Episodio[];
  fino: string;
  filtro: string;
  giorno?: string;
  famiglia?: string;
  tipo?: string;
  scegli?: Scegli;
  confronto?: ReactNode;
  senzaPeriodo?: Episodio[];
};

const mesi = new Intl.DateTimeFormat("it-IT", { month: "long", timeZone: "UTC" });
const giorni = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];

function PerMese({ items, fino, filtro, scegli, giorno }: Props) {
  // A selected month keeps its annual context, without clearing the other filters.
  const anno = (giorno || filtro).slice(0, 4);
  const { righe, esclusi } = serieStorica(
    anno ? items.filter(e => annoDelFatto(e) === anno) : items, fino, 1, anno,
  );
  const anni = [...new Set(righe.map(r => r.mese.slice(0, 4)))].reverse();
  const max = Math.max(1, ...righe.map(r => r.eventi.length));
  return (
    <div className="cr-month-section">
      <h3>Episodi per mese</h3>
      <p>Data del fatto o del riscontro. Il periodo in corso è parziale.</p>
      {giorno && <p>Scegli un mese per sostituire il filtro giornaliero.</p>}
      {anni.map(y => (
        <div key={y} role="group" aria-label={"Episodi nel " + y}>
          <div className="cr-year-label">
            <strong>{y}</strong>
            {(giorno || filtro.length === 7) && scegli && (
              <button type="button" onClick={() => scegli({ mese: y })}>Tutto l’anno</button>
            )}
          </div>
          <div className="cr-month-grid">
            {righe.filter(r => r.mese.startsWith(y)).map(({ mese, eventi }) => {
              const nome = mesi.format(new Date(mese + "-01"));
              const n = eventi.length;
              return (
                <button key={mese} type="button" data-month={mese} aria-pressed={!giorno && filtro === mese}
                  aria-label={nome + " " + y + ", " + (n === 1 ? "un episodio" : n + " episodi")}
                  disabled={!n || !scegli} onClick={() => scegli?.({ mese: !giorno && filtro === mese ? y : mese })}>
                  <b>{n || "–"}</b>
                  <i style={{ height: (n / max) * 62 + "%" }} />
                  <span>{nome.slice(0, 3)}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <p>Il trattino indica mesi senza schede nella selezione. La rassegna non misura la criminalità.</p>
      {esclusi > 0 && <p>Schede a cavallo di più mesi escluse dal grafico: {esclusi}.</p>}
    </div>
  );
}

function Barre({ titolo, righe, totale, etichetta = nome => nome, seleziona }: {
  titolo: string;
  righe: [string, number][];
  totale: number;
  etichetta?: (nome: string) => string;
  seleziona?: (nome: string) => void;
}) {
  if (!righe.length) return null;
  return (
    <div>
      <h3>{titolo}</h3>
      <ul className="cr-rank">
        {righe.map(([nome, n]) => {
          const riga = (
            <>
              <span>{etichetta(nome)}</span><b>{n}</b>
              {seleziona && <ChevronRight size={16} aria-hidden="true" />}
              <i aria-hidden="true"><span style={{ width: (100 * n) / totale + "%" }} /></i>
            </>
          );
          return (
            <li key={nome}>
              {seleziona ? (
                <button type="button" data-value={nome} onClick={() => seleziona(nome)}>{riga}</button>
              ) : <div>{riga}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Statistiche({ items, fino, filtro, famiglia, tipo, scegli, confronto, senzaPeriodo, giorno }: Props) {
  const fonti = new Set(items.flatMap(e => e.sources.map(s => s.testata)));
  const locali = items.filter(e => e.luogo.livello !== "Comune").length;
  const luoghi = new Map(items.map(e => [e.luogo.id, e.luogo.livello === "Comune" ? "Solo comune" : e.luogo.nome]));
  const sviluppi = distribuzione(items, e => [e.fase?.id ?? "nessuno"]);
  const anni = distribuzione(items, e => [annoDelFatto(e)]).sort(([a], [b]) => a.localeCompare(b));
  const precisi = items.filter(e => e.temporal.precision === "exact_date");
  const settimana = giorni.map<[string, number]>((giorno, i) => [
    giorno, precisi.filter(e => new Date(e.temporal.start).getUTCDay() === (i + 1) % 7).length,
  ]);
  const famiglie = distribuzione(items, e => e.tipi.map(t => t.famiglia));
  const tipologie = distribuzione(items, e => e.tipi
    .filter(t => (!famiglia || t.famiglia === famiglia) && (!tipo || t.codice === tipo))
    .map(t => t.codice));
  const mostraFamiglie = !famiglia && !tipo;
  const nomeTipo = (codice: string) => voci.find(v => v.codice === codice)?.tipologia ?? codice;
  return (
    <section className="cr-panel cr-stat" aria-label="Statistiche della selezione">
      <h2 className="sr-only">Statistiche della selezione</h2>
      <dl className="cr-figures-total" aria-live="polite">
        <div><dt>{items.length === 1 ? "episodio" : "episodi"}</dt><dd>{items.length}</dd></div>
        <div><dt>articoli distinti</dt><dd>{numeroArticoli(items)}</dd></div>
      </dl>
      {items.length > 0 && (
        <>
          <div className="cr-stat-main">
            {filtro !== "intervallo" ? (
              <PerMese items={senzaPeriodo ?? items} fino={fino} filtro={filtro} scegli={scegli} giorno={giorno} />
            ) : <p>Gli episodi selezionati attraversano più mesi. Non è possibile attribuirli a un mese preciso.</p>}
            <div>
              {mostraFamiglie ? (
                <Barre titolo="Famiglie" righe={famiglie} totale={items.length}
                  seleziona={scegli && (nome => scegli({ famiglia: nome, tipo: "" }))} />
              ) : (
                <Barre titolo="Tipologie" righe={tipologie} totale={items.length} etichetta={nomeTipo}
                  seleziona={scegli && !tipo ? codice => scegli({ tipo: codice }) : undefined} />
              )}
              <p>Ogni episodio conta una volta per voce. Può rientrare in più famiglie o tipologie.</p>
            </div>
          </div>
          <details>
            <summary>Serie e confronti</summary>
            {confronto}
            <SerieEpisodi items={items} fino={fino} filtro={filtro} />
          </details>
          <details>
            <summary>Date, luoghi e sviluppi</summary>
            <div className="cr-charts">
              <div>
                <Barre titolo="Anno del fatto" righe={anni} totale={items.length} />
                <Barre titolo="Giorno della settimana" righe={precisi.length ? settimana : []} totale={precisi.length} />
                <p>Date esatte del fatto o del riscontro: {precisi.length} su {items.length}.</p>
              </div>
              <div>
                <Barre titolo="Precisione del luogo" righe={distribuzione(items, e => [e.luogo.livello])} totale={items.length} />
                <p>Per {locali} schede su {items.length} è indicata una zona, una strada o una piazza.</p>
                <Barre titolo="Sviluppi riferiti dalla stampa" righe={sviluppi} totale={items.length}
                  etichetta={id => fasi.find(f => f.id === id)?.nome ?? "Nessuno raccolto"}
                  seleziona={scegli && sviluppi.length > 1 ? id => scegli({ sviluppi: id }) : undefined} />
                <p>Indagini e misure non accertano responsabilità. Gli esiti possono cambiare nei gradi successivi.</p>
              </div>
              <Barre titolo="Luoghi indicati" righe={distribuzione(items, e => [e.luogo.id])} totale={items.length}
                etichetta={id => luoghi.get(id)!}
                seleziona={scegli && luoghi.size > 1 ? id => scegli({ luogo: id }) : undefined} />
              {mostraFamiglie && <Barre titolo="Tipologie" righe={tipologie} totale={items.length} etichetta={nomeTipo}
                seleziona={scegli && (codice => scegli({ tipo: codice }))} />}
            </div>
            <p>Le barre mostrano quote sul totale selezionato. Per i giorni della settimana contano solo le date esatte.</p>
          </details>
        </>
      )}
      <details>
        <summary>Copertura delle fonti</summary>
        <p>Testate citate nella selezione: {fonti.size}. Più testate possono riprendere lo stesso comunicato.</p>
        <CoperturaArchivi />
      </details>
    </section>
  );
}
