import { useState, type ReactNode } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import {
  archivio,
  distribuzione,
  fasi,
  numeroArticoli,
  voci,
  type Episodio,
  type vuoti,
} from "@/lib/cronaca";
import { SerieEpisodi, CoperturaArchivi } from "./CronacaSerie";
import "./cronacaStatistiche.css";

type Scegli = (patch: Partial<typeof vuoti>) => void;
type Selezione = {
  items: Episodio[];
  fino: string;
  filtro: string;
  giorno?: string;
  famiglia?: string;
  tipo?: string;
  senzaPeriodo?: Episodio[];
};
type Props = Selezione & {
  scegli?: Scegli;
  categorie?: string[];
  periodi?: readonly (readonly [string, string])[];
  copertura?: ReactNode;
  leggi?: () => void;
  apriMappa?: () => void;
};

/** Una domanda per scheda: niente grafici in fila uno sotto l’altro. */
const sezioni = ["Andamento", "Categorie", "Esiti", "Fonti"] as const;
type Sezione = (typeof sezioni)[number];

const giorni = [
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato",
  "Domenica",
];

const nomi = new Intl.DateTimeFormat("it-IT", { month: "long", timeZone: "UTC" });
const nomeMese = (i: number) => nomi.format(new Date(Date.UTC(2026, i, 1)));
const mesi = "Gen Feb Mar Apr Mag Giu Lug Ago Set Ott Nov Dic".split(" ");
const differenza = (n: number) =>
  n === 0 ? "stesso numero" : Math.abs(n) + (n > 0 ? " in più" : " in meno");
// A year outside the archive is not a year without episodes.
const raccolto = (anno: number) =>
  !!archivio?.some((e) => e.temporal.start.startsWith(anno + "-"));

function calcola({
  items,
  fino,
  filtro,
  giorno,
  famiglia,
  tipo,
  senzaPeriodo = items,
}: Selezione) {
  const oggi = Number(fino.slice(0, 4)),
    corrente = Number(fino.slice(5, 7));
  const anno = Number((giorno || filtro).slice(0, 4)) || oggi;
  const fine = anno === oggi ? corrente - 1 : 12;
  const completo = !giorno && filtro.length !== 7 && fine > 0;
  const limite = String(fine).padStart(2, "0");
  const periodo =
    fine === 12
      ? "Gen–dic"
      : fine === 1
        ? "Gen"
        : "Gen–" + mesi[fine - 1]?.toLowerCase();
  const estrai = (y: number) =>
    senzaPeriodo.filter(
      ({ temporal: t }) =>
        t.start.startsWith(y + "-") &&
        (t.end || t.start).slice(0, 7) <= y + "-" + limite,
    );
  const ora = completo
      ? estrai(anno)
      : fine === 0 && !giorno && !filtro
        ? items.filter((e) => e.temporal.start.startsWith(anno + "-"))
        : items,
    prima = estrai(anno - 1);
  const diff = ora.length - prima.length;
  const serie = [anno - 1, anno].map((y) =>
    mesi.map((_, i) => {
      const m = y + "-" + String(i + 1).padStart(2, "0");
      return senzaPeriodo.filter(
        ({ temporal: t }) =>
          t.start.startsWith(m) && (!t.end || t.end.startsWith(m)),
      ).length;
    }),
  );
  // One or two episodes must not fill the whole height.
  const max = Math.max(4, ...serie.flat());
  const chiavi = (e: Episodio) =>
    e.tipi
      .filter(
        (t) =>
          (!famiglia || t.famiglia === famiglia) &&
          (!tipo || tipo === t.codice),
      )
      .map((t) => (famiglia || tipo ? t.codice : t.famiglia));
  const attuali = new Map(distribuzione(ora, chiavi)),
    precedenti = new Map(distribuzione(prima, chiavi));
  const righe = [
    ...new Set([...attuali.keys(), ...(completo ? precedenti.keys() : [])]),
  ];
  const conPrima = raccolto(anno - 1);
  const confronto = completo && prima.length > 0;
  return { oggi, anno, fine, completo, periodo, ora, prima, diff, serie, max, attuali, precedenti, righe, conPrima, confronto };
}

function Sintesi({ categorie = [], periodi = [], scegli, leggi, ...selezione }: Props) {
  const { filtro, giorno, famiglia, tipo, items } = selezione;
  const { anno, completo, periodo, ora, prima, diff, conPrima, confronto } = calcola(selezione);
  const intervallo = filtro === "intervallo";
  const n = intervallo ? items.length : ora.length;
  return (
    <div className="cr-sintesi" aria-live="polite">
      <div className="cr-sintesi-scelte">
        {categorie.length > 0 && (
          <select
            aria-label="Categoria della rassegna"
            value={
              famiglia || voci.find((v) => v.codice === tipo)?.famiglia || ""
            }
            onChange={(e) => scegli?.({ famiglia: e.target.value, tipo: "" })}
          >
            <option value="">Tutte le categorie</option>
            {categorie.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
        {periodi.length > 0 && (
          <select
            aria-label="Periodo delle statistiche"
            value={filtro}
            onChange={(e) => scegli?.({ mese: e.target.value, giorno: "" })}
          >
            <option value="">Tutti i periodi</option>
            {periodi.map(([valore, nome]) => (
              <option key={valore} value={valore}>
                {nome}
              </option>
            ))}
          </select>
        )}
      </div>
      <div>
        <strong>{n}</strong> {n === 1 ? "episodio" : "episodi"}
      </div>
      {confronto && !intervallo && (
        <b>
          {differenza(diff)}
          {prima.length >= 10 && diff !== 0
            ? " · " +
              (diff > 0 ? "+" : "−") +
              ((100 * Math.abs(diff)) / prima.length).toLocaleString("it-IT", {
                useGrouping: "always",
                maximumFractionDigits: 1,
              }) +
              "%"
            : ""}
        </b>
      )}
      <p>
        {intervallo
          ? "Tra più mesi"
          : completo
            ? periodo + " " + anno
            : giorno || filtro || anno}
        {completo && conPrima && !intervallo
          ? " · " + prima.length + " nello stesso periodo del " + (anno - 1)
          : ""}
        . Schede raccolte dalla stampa, non reati avvenuti.
      </p>
      {leggi && items.length > 0 && (
        <button type="button" onClick={leggi}>
          Leggi le schede <ArrowRight size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function Mesi({ scegli, ...selezione }: Props) {
  const { giorno, filtro } = selezione;
  const [varia, setVaria] = useState(false);
  const [scelto, seleziona] = useState<number>();
  const { oggi, anno, fine, serie, max, conPrima } = calcola(selezione);
  const indice =
    scelto ?? (Number((giorno || filtro).slice(5, 7)) || fine || 1) - 1;
  return (
    <div className="cr-month-section">
      <div className="cr-pair">
        <h3>Episodi per mese</h3>
        {conPrima && (
          <button type="button" onClick={() => setVaria(!varia)}>
            {varia ? "Per anno" : "Differenze"}
          </button>
        )}
      </div>
      <div className="cr-legenda">
        {varia ? (
          "Episodi in più o in meno rispetto al " + (anno - 1)
        ) : (
          <>
            {conPrima && <span className="cr-prima">{anno - 1}</span>}
            <span>{anno}</span>
          </>
        )}
      </div>
      <div className="cr-month-grid cr-duo" data-change={varia}>
        {mesi.map((m, i) => {
          const a = serie[0][i],
            b = serie[1][i],
            n = b - a;
          const mese = anno + "-" + String(i + 1).padStart(2, "0");
          return (
            <button
              type="button"
              key={m}
              data-month={mese}
              aria-pressed={i === indice}
              aria-label={
                nomeMese(i) +
                " " +
                (conPrima ? anno - 1 + ": " + a + ", " : "") +
                anno +
                ": " +
                (i < fine || (anno === oggi && i === fine) ? b : "—")
              }
              onClick={() => {
                if (giorno || filtro.length === 7) {
                  if (b > 0)
                    scegli?.({
                      mese:
                        !giorno && filtro === mese ? String(anno) : mese,
                    });
                }
                seleziona(i);
              }}
            >
              <span className="cr-columns">
                {varia ? (
                  i < fine && (
                    <i
                      className={n < 0 ? "cr-meno" : undefined}
                      style={{
                        position: "absolute",
                        bottom: n >= 0 ? "50%" : "auto",
                        top: n < 0 ? "50%" : "auto",
                        height: (Math.abs(n) * 48) / max + "%",
                      }}
                    />
                  )
                ) : (
                  <>
                    {conPrima && (
                      <i
                        className="cr-prima"
                        style={{ height: (96 * a) / max + "%" }}
                      />
                    )}
                    {(i < fine || (anno === oggi && i === fine)) && (
                      <i style={{ height: (96 * b) / max + "%" }} />
                    )}
                  </>
                )}
              </span>
              <span>{m[0]}<span className="cr-resto">{m.slice(1)}</span></span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="cr-readout">
        <b>{nomeMese(indice)[0].toUpperCase() + nomeMese(indice).slice(1)}</b>{" "}
        {[
          conPrima && serie[0][indice] + " nel " + (anno - 1),
          indice <= fine && serie[1][indice] + " nel " + anno,
          indice === fine && anno === oggi
            ? "mese in corso"
            : conPrima &&
              indice <= fine &&
              differenza(serie[1][indice] - serie[0][indice]),
        ]
          .filter(Boolean)
          .join(" · ")}
      </div>
      {!giorno && filtro.length !== 7 && serie[1][indice] > 0 && scegli && (
        <button
          type="button"
          onClick={() =>
            scegli({
              mese: anno + "-" + String(indice + 1).padStart(2, "0"),
            })
          }
        >
          Mostra solo {nomeMese(indice)} {anno}
        </button>
      )}
    </div>
  );
}

/** Sette colonne: il ritmo della settimana si legge in orizzontale. */
function Settimana({ items }: { items: Episodio[] }) {
  const precisi = items.filter((e) => e.temporal.precision === "exact_date");
  if (!precisi.length) return null;
  const righe = giorni.map((_, i) =>
    precisi.filter(
      (e) => new Date(e.temporal.start).getUTCDay() === (i + 1) % 7,
    ).length,
  );
  const max = Math.max(4, ...righe);
  return (
    <div className="cr-settimana">
      <h3>Giorno della settimana</h3>
      <ol>
        {righe.map((n, i) => (
          <li key={giorni[i]}>
            <b>{n}</b>
            <i style={{ height: (100 * n) / max + "%" }} />
            <span>
              {giorni[i].slice(0, 3)}
              <span className="cr-resto">{giorni[i].slice(3)}</span>
            </span>
          </li>
        ))}
      </ol>
      <p>
        {precisi.length} episodi su {items.length} con la data esatta.
      </p>
    </div>
  );
}

function Classifica({ scegli, ...selezione }: Props) {
  const { famiglia, tipo } = selezione;
  const { anno, completo, periodo, attuali, precedenti, righe } = calcola(selezione);
  return (
    <div className="cr-classifica">
      <div className="cr-pair">
        <h3>{famiglia || tipo ? "Tipologie" : "Categorie"}</h3>
        <small>{completo ? periodo : "Selezione"}</small>
      </div>
      <div className="cr-counts">
        <span />
        {completo && <small>{anno - 1}</small>}
        <small>{anno}</small>
      </div>
      <ul className="cr-rank">
        {righe.map((k) => {
          const n = attuali.get(k) ?? 0;
          return (
            <li key={k}>
              <button
                type="button"
                className="cr-counts"
                disabled={!scegli || !!tipo}
                onClick={() =>
                  scegli?.(
                    famiglia ? { tipo: k } : { famiglia: k, tipo: "" },
                  )
                }
              >
                <span>
                  {famiglia || tipo
                    ? (voci.find((v) => v.codice === k)?.tipologia ?? k)
                    : k}
                </span>
                {completo && <span>{precedenti.get(k) ?? 0}</span>}
                <b>{n}</b>
                <i>
                  <span
                    style={{
                      width:
                        (100 * n) / Math.max(1, ...attuali.values()) + "%",
                    }}
                  />
                </i>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Matrice({ items, famiglia, tipo, scegli }: Props) {
  const locali = items.filter((e) => e.luogo.livello !== "Comune");
  const nomi = new Map(locali.map((e) => [e.luogo.id, e.luogo.nome]));
  const categorie = (e: Episodio) =>
    e.tipi
      .filter(
        (t) =>
          (!famiglia || t.famiglia === famiglia) &&
          (!tipo || t.codice === tipo),
      )
      .map((t) => t.famiglia);
  const righe = distribuzione(locali, categorie);
  const colonne = distribuzione(locali, (e) => [e.luogo.id]).slice(0, 6).map(([id]) => ({
    id,
    valori: new Map(
      distribuzione(
        locali.filter((e) => e.luogo.id === id),
        categorie,
      ),
    ),
  }));
  const max = Math.max(
    1,
    ...colonne.flatMap((c) => Array.from(c.valori.values())),
  );
  if (!locali.length) return null;
  return (
    <div
      className="cr-cross"
      tabIndex={0}
      role="region"
      aria-label="Categorie e luoghi"
    >
      <table>
        <caption>Nei luoghi più citati</caption>
        <thead>
          <tr>
            <th scope="col">Categoria</th>
            {colonne.map((c) => (
              <th key={c.id} scope="col">
                {nomi.get(c.id)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {righe.map(([k]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              {colonne.map(({ id, valori }) => {
                const n = valori.get(k) ?? 0;
                return (
                  <td key={id}>
                    {n ? (
                      <button
                        type="button"
                        aria-label={k + ", " + nomi.get(id) + ": " + n}
                        disabled={!scegli}
                        style={{
                          background:
                              "color-mix(in srgb, var(--teal) " +
                            (8 + Math.round((27 * n) / max)) +
                            "%, transparent)",
                        }}
                        onClick={() => scegli?.({ famiglia: k, luogo: id })}
                      >
                        {n}
                      </button>
                    ) : (
                      "–"
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Barre({
  titolo,
  righe,
  totale,
  etichetta = (nome) => nome,
  seleziona,
}: {
  titolo: string;
  righe: [string, number][];
  totale: number;
  etichetta?: (nome: string) => string;
  seleziona?: (nome: string) => void;
}) {
  if (!righe.length) return null;
  return (
    <div>
      {titolo && <h3>{titolo}</h3>}
      <ul className="cr-rank">
        {righe.map(([nome, n]) => {
          const riga = (
            <>
              <span>{etichetta(nome)}</span>
              <b>{n}</b>
              {seleziona && <ChevronRight size={16} aria-hidden="true" />}
              <i aria-hidden="true">
                <span style={{ width: (100 * n) / totale + "%" }} />
              </i>
            </>
          );
          return (
            <li key={nome}>
              {seleziona ? (
                <button
                  type="button"
                  data-value={nome}
                  onClick={() => seleziona(nome)}
                >
                  {riga}
                </button>
              ) : (
                <div>{riga}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Statistiche(props: Props) {
  const { items, fino, filtro, scegli, copertura, apriMappa } = props;
  const [sezione, setSezione] = useState<Sezione>("Andamento");
  const fonti = new Set(items.flatMap((e) => e.sources.map((s) => s.testata)));
  const locali = items.filter((e) => e.luogo.livello !== "Comune").length;
  const sviluppi = distribuzione(items, (e) => [e.fase?.id ?? "nessuno"]).filter(
    ([k]) => k !== "nessuno",
  );
  const intervalli = items.filter(
    ({ temporal: t }) => t.end && t.end.slice(0, 7) !== t.start.slice(0, 7),
  ).length;
  const chiave = props.giorno || filtro;
  return (
    <section
      className="cr-panel cr-stat"
      aria-label="Statistiche della selezione"
    >
      <h2 className="sr-only">Statistiche della selezione</h2>
      <Sintesi {...props} />
      <div className="cr-stat-nav" role="group" aria-label="Che cosa guardare">
        {sezioni.map((nome) => (
          <button
            type="button"
            key={nome}
            aria-pressed={sezione === nome}
            onClick={() => setSezione(nome)}
          >
            {nome}
          </button>
        ))}
      </div>
      {!items.length && sezione !== "Fonti" && (
        <p>Nessun episodio per questa selezione.</p>
      )}
      {items.length > 0 && sezione === "Andamento" && (
        <div className="cr-stat-vista">
          {filtro !== "intervallo" && <Mesi key={chiave} {...props} />}
          <Settimana items={items} />
        </div>
      )}
      {items.length > 0 && sezione === "Categorie" && (
        <div className="cr-stat-vista">
          <Classifica {...props} />
          <SerieEpisodi items={items} fino={fino} filtro={filtro} />
          <Matrice {...props} />
          {apriMappa && (
            <button type="button" className="cr-stat-mappa" onClick={apriMappa}>
              {locali} episodi su {items.length} hanno un luogo. Vedili sulla
              mappa <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
      {items.length > 0 && sezione === "Esiti" && (
        <div className="cr-stat-vista">
          <Barre
            titolo="Che cosa è successo dopo"
            righe={sviluppi}
            totale={items.length}
            etichetta={(id) => fasi.find((f) => f.id === id)?.nome ?? id}
            seleziona={
              scegli
                ? (id) => {
                    scegli({ sviluppi: id });
                    props.leggi?.();
                  }
                : undefined
            }
          />
          <p>
            {sviluppi.reduce((n, [, v]) => n + v, 0)} su {items.length} con uno
            sviluppo. Chi è coinvolto resta innocente fino a una condanna
            definitiva.
          </p>
        </div>
      )}
      {sezione === "Fonti" && (
        <div className="cr-stat-vista">
          <dl className="cr-figures-total">
            <div>
              <dt>episodi</dt>
              <dd>{items.length}</dd>
            </div>
            <div>
              <dt>articoli distinti</dt>
              <dd>{numeroArticoli(items)}</dd>
            </div>
            <div>
              <dt>testate</dt>
              <dd>{fonti.size}</dd>
            </div>
          </dl>
          <Barre
            titolo="Precisione del luogo"
            righe={distribuzione(items, (e) => [e.luogo.livello])}
            totale={items.length}
          />
          <CoperturaArchivi />
          {copertura}
          <details className="cr-method">
            <summary>Come leggere i dati</summary>
            <p>
              La rassegna descrive le notizie raccolte, non il rischio di reato.
              Il confronto annuale usa i mesi conclusi. Il grafico mensile
              esclude gli intervalli tra più mesi, {intervalli} in questa
              selezione. Ogni episodio conta una volta per categoria. Per gli
              esiti compare solo la fase più recente.
            </p>
          </details>
        </div>
      )}
    </section>
  );
}
