import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, MapPin, Download } from "lucide-react";
import { AtlasSwitcher } from "../AtlasShell";
import { fmt, pct, saveFile, title, unit, type Measure } from "./model";
import {
  analyse,
  archive,
  areaExample,
  closeTo,
  distanceLabel,
  mapped,
  minimum,
  months,
  perMetre,
  previousMonth,
  services,
  serviceComparison,
  snapshot,
  zoneOf,
  zonesOf,
  type Observation,
  type Service,
} from "./offerModel";
import { OfferMap } from "./OfferMap";
import { OfferIndex, linkCount } from "./OfferIndex";
import "./offers.css";

const categories = Object.keys(services) as Service[];
const date = (d: string) => d.split("-").reverse().join("/");
const monthName = (m: string) =>
  new Date(m + "-01T12:00:00Z").toLocaleDateString("it-IT", {
    month: "long",
    year: "numeric",
  });
const money = (r: Observation) =>
  fmt(r.price) + " €" + (r.market === "rent" ? " al mese" : "");
const rate = (r: Observation) =>
  fmt(perMetre(r), r.market === "sale" ? 0 : 2) + " " + unit(r.market);
const label = (r: Observation) =>
  zoneOf(r) !== "other"
    ? title(zoneOf(r))
    : zonesOf(r).length
      ? "Più zone OMI"
      : "Via da verificare";
const surface = (r: Observation) =>
  r.area +
  " m² " +
  (r.basis === "calpestabile"
    ? "calpestabili"
    : r.basis === "dichiarata"
      ? "dichiarati"
      : "di abitazione");
const byArea = (area: number) =>
  area < 80 ? "small" : area < 130 ? "mid" : "large";

function Dynamics({
  rows,
  prior,
  market,
  month,
}: {
  rows: Observation[];
  prior: Observation[];
  market: Measure;
  month: string;
}) {
  const a = analyse(rows, prior);
  const example = areaExample(rows);
  return (
    <section className="of-read" aria-label="Andamento dei prezzi richiesti">
      <div>
        <h2>Quanto chiedono al m²?</h2>
        {a.median != null ? (
          <>
            <strong>
              {fmt(a.median, market === "sale" ? 0 : 2)} {unit(market)}
            </strong>
            <p>
              Mediana di {a.n} annunci su {rows.length} con prezzo e superficie
              commerciale confrontabili.
            </p>
          </>
        ) : (
          <p>
            Servono almeno {minimum} annunci confrontabili. Qui ne trovi {a.n}.
          </p>
        )}
        <small>
          {a.sources.length === 1
            ? "Unica fonte dei prezzi confrontabili · " + a.sources[0] + "."
            : "Il campione dipende dalle fonti osservate e dai filtri scelti."}
        </small>
      </div>
      <div>
        <h2>È cambiato il prezzo?</h2>
        {a.change === null ? (
          <p>
            Per confrontare {monthName(month)} con{" "}
            {monthName(previousMonth(month))} servono almeno {minimum}{" "}
            osservazioni per mese.
          </p>
        ) : (
          <p>
            Mediana {pct(a.change)} sul mese prima. {a.entrants} offerte su{" "}
            {a.n} non figuravano nel campione precedente.
          </p>
        )}
        {a.revision != null ? (
          <p>
            Sugli stessi {a.paired} annunci la variazione mediana è{" "}
            {pct(a.revision)}. Ribassi in {a.cuts} casi.
          </p>
        ) : (
          <small>
            Per isolare le revisioni di prezzo servono almeno {minimum} annunci
            ritrovati a parità di caratteristiche.
          </small>
        )}
      </div>
      {example && (
        <div>
          <h2>Stesso prezzo, diversa superficie</h2>
          <p>
            {example[0].street} e {example[1].street} · {money(example[0])} per{" "}
            {example[0].area} m² di abitazione.
          </p>
          {example.map((r) => (
            <p key={r.id}>
              {r.street} · {r.commercial} m² commerciali · <b>{rate(r)}</b>
            </p>
          ))}
          <small>
            Le pertinenze cambiano il calcolo. Lo scarto da solo non misura il
            valore della zona.
          </small>
        </div>
      )}
    </section>
  );
}

function Details({
  row,
  service,
  choose,
}: {
  row: Observation;
  service: Service;
  choose: (s: Service) => void;
}) {
  const street = archive.streets[row.street];
  const series = archive.observations.filter(
    (r) => r.id === row.id && r.date <= row.date,
  );
  return (
    <section className="of-detail" aria-label="Scheda dell’annuncio">
      <div className="of-between">
        <h2>{row.street}</h2>
        <a
          className="hm-link"
          href={row.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {row.source} <ArrowUpRight size={14} />
        </a>
      </div>
      <small>
        {label(row)} · {date(row.date)} · Rif. {row.ref}
      </small>
      <div className="of-amount">
        {money(row)} {perMetre(row) !== null && <b>{rate(row)}</b>}
      </div>
      <p>
        {surface(row)}
        {row.rooms !== null &&
          (row.rooms === 1
            ? " · 1 locale"
            : " · " + row.rooms.toLocaleString("it-IT") + " locali")}{" "}
        · {row.floor === 0 ? "piano terra" : "piano " + row.floor}
        {row.condition && " · " + row.condition}
      </p>
      {row.priceReview && (
        <p>
          Il catalogo riporta un importo diverso. Mostriamo la richiesta della
          singola scheda, esclusa dai confronti.
        </p>
      )}
      {row.commercial ? (
        <p>
          {row.commercial} m² commerciali{row.extra && " · " + row.extra}
        </p>
      ) : (
        <p>
          La fonte non specifica la superficie commerciale. Escluso dalla
          mediana.
        </p>
      )}
      {series.length > 1 && (
        <details>
          <summary>Prezzi osservati · {series.length}</summary>
          {series.map((s) => (
            <p key={s.date}>
              {date(s.date)} · {money(s)}
            </p>
          ))}
        </details>
      )}
      {mapped(row) ? (
        <>
          <h3>Servizi lungo la via</h3>
          <p className="hm-note">
            Distanze in linea d’aria dal tratto osservato al servizio censito
            più vicino.
          </p>
          <div className="of-near">
            {categories.map((key) => {
              const item = street.nearby[key];
              return (
                item && (
                  <button
                    type="button"
                    key={key}
                    aria-pressed={key === service}
                    onClick={() => choose(key)}
                  >
                    <span>{services[key]}</span>
                    <b>{distanceLabel(item)}</b>
                  </button>
                )
              );
            })}
          </div>
          <p className="hm-note">
            {street.covered} accessi su {street.accesses} rappresentati. Le
            distanze dall’abitazione possono essere diverse.
          </p>
          <a
            className="hm-link"
            href={
              "?tema=casa&scala=vie&mappa=" +
              row.market +
              "&via=" +
              encodeURIComponent(row.street.toUpperCase())
            }
          >
            Esplora la via e le quotazioni OMI →
          </a>
        </>
      ) : (
        <p>
          {street.accesses
            ? "La via è nello stradario, ma mancano tratti pubblicabili."
            : "La via non è localizzata con certezza."}{" "}
          Non calcoliamo le distanze.
        </p>
      )}
    </section>
  );
}

export default function Offers({ url }: { url: URLSearchParams }) {
  const [indexMode, setIndexMode] = useState(url.get("indice") === "1");
  const [market, setMarket] = useState<Measure>(
    url.get("mercato") === "rent" ? "rent" : "sale",
  );
  const [month, setMonth] = useState(
    months.find((m) => m === url.get("mese")) ?? months[0],
  );
  const [zone, setZone] = useState(
    () =>
      snapshot(archive.observations, month, market)
        .map(zoneOf)
        .find((z) => z === url.get("zona")) ?? "",
  );
  const [area, setArea] = useState(
    ["small", "mid", "large"].find((a) => a === url.get("taglio")) ?? "",
  );
  const [near, setNear] = useState<Service | "">(
    categories.find((k) => k === url.get("vicino")) ?? "",
  );
  const [service, setService] = useState<Service>(near || "bus");
  const [id, select] = useState(url.get("annuncio") ?? "");
  const [focus, setFocus] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const all = useMemo(
    () => snapshot(archive.observations, month, market),
    [market, month],
  );
  const zones = [...new Set(all.map(zoneOf))].sort();
  const [rows, prior] = useMemo(() => {
    const accept = (r: Observation) =>
      (!zone || zoneOf(r) === zone) &&
      (!area || byArea(r.area) === area) &&
      closeTo(r, near);
    return [
      all.filter(accept),
      snapshot(archive.observations, previousMonth(month), market).filter(
        accept,
      ),
    ];
  }, [all, area, month, market, zone, near]);
  const selected = rows.find((r) => r.id === id) ?? rows[0];
  const reset = () => {
    setZone("");
    setArea("");
    setNear("");
    setService("bus");
    setFocus(false);
    select("");
  };
  const comparison = selected
    ? serviceComparison(all, selected, service)
    : null;
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>(
      'button[aria-pressed="true"]',
    );
    if (list && active) {
      list.scrollLeft = active.offsetLeft - list.offsetLeft;
      if (
        active.offsetTop < list.offsetTop + list.scrollTop ||
        active.offsetTop + active.offsetHeight >
          list.offsetTop + list.scrollTop + list.clientHeight
      )
        list.scrollTop = active.offsetTop - list.offsetTop;
    }
  }, [selected]);
  useEffect(() => {
    const query = new URLSearchParams({
      tema: "casa",
      scala: "annunci",
      mercato: market,
      mese: month,
    });
    if (indexMode) {
      query.delete("mese");
      query.set("indice", "1");
      history.replaceState(history.state, "", "?" + query);
      return;
    }
    if (zone) query.set("zona", zone);
    if (area) query.set("taglio", area);
    if (near) query.set("vicino", near);
    if (selected) query.set("annuncio", selected.id);
    history.replaceState(history.state, "", "?" + query);
  }, [market, month, zone, area, near, selected, indexMode]);
  return (
    <div className="atlas-explorer hm of-root">
      <header className="hm-head">
        <AtlasSwitcher edition="housing" />
        <a className="hm-icon of-back" href={"?tema=casa&mercato=" + market}>
          <ArrowLeft size={15} /> Quotazioni OMI
        </a>
      </header>
      <div className="of-wrap">
        <div className="of-between of-top">
          <div>
            <h1>Annunci e servizi</h1>
            <p>
              {indexMode
                ? "Lamezia Terme · Risultati indicizzati, disponibilità da verificare. Esclusi dai calcoli dei prezzi."
                : "Appartamenti a Lamezia Terme · Prezzi richiesti · Campione parziale, disponibilità da verificare."}
            </p>
          </div>
          <div className="hm-group" role="group" aria-label="Contratto">
            {(["sale", "rent"] as const).map((m) => (
              <button
                key={m}
                aria-pressed={market === m}
                onClick={() => {
                  if (m !== market) {
                    setMarket(m);
                    reset();
                  }
                }}
              >
                {m === "sale" ? "Vendite" : "Affitti"}
              </button>
            ))}
          </div>
        </div>
        <div className="hm-group of-switch" role="group" aria-label="Archivio">
          <button aria-pressed={!indexMode} onClick={() => setIndexMode(false)}>
            Prezzi osservati
          </button>
          <button aria-pressed={indexMode} onClick={() => setIndexMode(true)}>
            Indice annunci · {linkCount}
          </button>
        </div>
        {indexMode ? (
          <OfferIndex key={market} market={market} />
        ) : (
          <>
            <div className="of-filters">
              <label>
                Mese
                <select
                  value={month}
                  onChange={(e) => {
                    setMonth(e.target.value);
                    reset();
                  }}
                >
                  {months.map((m) => (
                    <option key={m} value={m}>
                      {monthName(m)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Zona
                <select value={zone} onChange={(e) => setZone(e.target.value)}>
                  <option value="">Tutta Lamezia</option>
                  {zones.map((z) => (
                    <option key={z} value={z}>
                      {z === "other" ? "Zona non univoca" : title(z)} ·{" "}
                      {all.filter((r) => zoneOf(r) === z).length}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Superficie indicata
                <select value={area} onChange={(e) => setArea(e.target.value)}>
                  <option value="">Ogni superficie</option>
                  <option value="small">Meno di 80 m²</option>
                  <option value="mid">80–129 m²</option>
                  <option value="large">Da 130 m²</option>
                </select>
              </label>
              <label>
                Entro 500 m in linea d’aria
                <select
                  value={near}
                  onChange={(e) => {
                    const key = e.target.value as Service | "";
                    setNear(key);
                    setService(key || "bus");
                  }}
                >
                  <option value="">Qualsiasi distanza</option>
                  {categories.map((k) => (
                    <option key={k} value={k}>
                      {services[k]}
                    </option>
                  ))}
                </select>
              </label>
              <button className="hm-link" onClick={reset}>
                Azzera filtri
              </button>
            </div>
            {near && (
              <p className="hm-note">
                Filtro applicato a tutti i tratti rappresentati della via. La
                copertura dei servizi è parziale.
              </p>
            )}
            <div className="of-between of-total">
              <span role="status">
                <b>
                  {rows.length} {rows.length === 1 ? "annuncio" : "annunci"}
                </b>{" "}
                · {rows.filter(mapped).length} in mappa
              </span>
              <button
                className="hm-link"
                onClick={() =>
                  saveFile(
                    "lamezia-annunci.json",
                    JSON.stringify({
                      ...archive,
                      observations: rows,
                      streets: Object.fromEntries(
                        rows.map((r) => [r.street, archive.streets[r.street]]),
                      ),
                      note: "Prezzi richiesti. Distanze in metri dai centri di celle ANNCSU ai servizi censiti. © OpenStreetMap contributors ODbL, Ministero della Salute via AgID. Vedi docs/geo/casa/ANNUNCI.md.",
                    }),
                    "application/json",
                  )
                }
                disabled={!rows.length}
              >
                <Download size={15} /> Dati e distanze
              </button>
            </div>
            {selected ? (
              <div className="of-body">
                <div
                  ref={listRef}
                  className="of-list"
                  aria-label="Annunci osservati"
                  role="group"
                >
                  {rows.map((r) => (
                    <button
                      key={r.id}
                      aria-pressed={selected.id === r.id}
                      onClick={() => {
                        select(r.id);
                        setFocus(false);
                      }}
                    >
                      <span>
                        {r.street}
                        <small>
                          {label(r)} · {r.area} m²
                          {r.basis === "calpestabile" && " calp."}
                        </small>
                      </span>
                      <b>
                        {money(r)}
                        <small>
                          {r.priceReview
                            ? "Prezzo da verificare"
                            : r.commercial
                              ? rate(r)
                              : "Base da verificare"}
                        </small>
                      </b>
                    </button>
                  ))}
                </div>
                <div className="of-geography">
                  <div className="of-between">
                    <span>
                      <i /> Vie · <i /> Selezione · <i /> {services[service]}
                    </span>
                    <button
                      className="hm-link"
                      disabled={!mapped(selected)}
                      aria-pressed={focus}
                      onClick={() => setFocus(!focus)}
                    >
                      <MapPin size={14} />
                      {focus ? "Tutte le vie" : "Inquadra via"}
                    </button>
                  </div>
                  <OfferMap
                    rows={rows}
                    selected={selected}
                    select={select}
                    service={service}
                    focus={focus}
                  />
                  <p className="hm-note">
                    I punti rappresentano gruppi di civici della via. Nessun
                    edificio è identificato.
                  </p>
                </div>
                <Details
                  row={selected}
                  service={service}
                  choose={(key) => {
                    setService(key);
                    setFocus(true);
                  }}
                />
              </div>
            ) : (
              <p className="of-empty">
                Nessun annuncio nel campione con questi filtri.{" "}
                <button className="hm-link" onClick={reset}>
                  Mostra tutti
                </button>
              </p>
            )}
            {rows.length > 0 && (
              <Dynamics
                rows={rows}
                prior={prior}
                month={month}
                market={market}
              />
            )}
            {selected && mapped(selected) && (
              <section className="of-compare">
                <h3>
                  {services[service]} entro 500 m · Quanto cambia la richiesta?
                </h3>
                {comparison ? (
                  <>
                    <p>
                      Entro 500 m · {fmt(comparison.near, 2)} {unit(market)} su{" "}
                      {comparison.nNear} annunci. Oltre ·{" "}
                      {fmt(comparison.far, 2)} {unit(market)} su{" "}
                      {comparison.nFar} annunci.
                    </p>
                    <small>
                      Stessa zona, mese, stato e pertinenze. Superficie simile.
                      La differenza non dimostra un effetto del servizio.
                    </small>
                  </>
                ) : (
                  <p className="hm-note">
                    Il campione non consente ancora di confrontare abitazioni
                    simili nella stessa zona sui due lati della soglia.
                  </p>
                )}
              </section>
            )}
          </>
        )}
        <details className="of-method">
          <summary>Fonti, copertura e metodo</summary>
          <p>
            L’indice riunisce i collegamenti trovati sul web e filtrati per
            possibili duplicati. La data indica il riscontro nella ricerca. Un
            annuncio può essere scaduto o riguardare un alloggio già presente. I
            prezzi provengono solo dalle schede del campione editoriale.
          </p>
          <p>
            Rilevazioni editoriali delle schede collegate. Una richiesta per
            annuncio e mese, l’ultima osservata. Un ritiro non prova una
            vendita.
          </p>
          <p>
            Prezzo diviso per la superficie commerciale totale indicata dalla
            fonte. Affitti al mese, spese condominiali escluse. Le richieste
            discordanti restano fuori dai calcoli.
          </p>
          <p>
            Il filtro usa i metri quadri indicati in scheda. La superficie
            calpestabile può essere inferiore a quella abitativa lorda.
          </p>
          <p>
            I servizi possono cambiare lungo la via. Mostriamo il minimo e il
            massimo tra le distanze più brevi, arrotondati verso l’esterno a 50
            m.
          </p>
          <p>
            Il confronto per servizio riparte dal mese e dal contratto della
            scheda. Richiede una sola zona, stato e pertinenze uguali, superfici
            omogenee entro il 10% e almeno cinque annunci per gruppo. Si
            escludono vie con copertura inferiore al 70% o distanze a cavallo
            dei 500 m.
          </p>
          <p>
            ANNCSU · Agenzia delle Entrate e ISTAT · {date(archive.streetsDate)}
            . Celle di 50 m con almeno tre accessi. Zone OMI 2026 S1.
          </p>
          <p>
            Ministero della Salute via AgID · {date(archive.pharmacyDate)} ·{" "}
            {archive.counts.pharmacy} farmacie su {archive.pharmacyTotal}{" "}
            localizzate. Altri servizi e rete ©{" "}
            <a href="https://www.openstreetmap.org/copyright">
              OpenStreetMap contributors
            </a>{" "}
            · ODbL.
          </p>
          <p>
            {categories
              .map((k) => services[k] + " · " + archive.counts[k])
              .join(" / ")}
          </p>
          <a
            className="hm-link"
            href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/geo/casa/ANNUNCI.md"
          >
            Metodo e aggiornamenti ↗
          </a>
        </details>
      </div>
    </div>
  );
}
