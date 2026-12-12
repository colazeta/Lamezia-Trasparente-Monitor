import { useState } from "react";
import { Link } from "wouter";
import night from "@/data/casa/notte.json";
import { Lines } from "./Charts";
import {
  V,
  M,
  G,
  I,
  C,
  ads,
  year,
  times,
  fmt,
  pct,
  ratio,
  quote,
  unit,
  title,
  short,
  last,
  label,
  stamp,
  series,
  asIndex,
  basis,
  stats,
  yieldPct,
  type Settings,
} from "./model";
import soil from "@/data/suolo-snpa.json";
const city = "Lamezia Terme";
type Panel = { s: Settings; z: string; end: number; start: number };
const range = (v: ReturnType<typeof quote>, m: number) =>
  v ? fmt(v.lo * m) + " – " + fmt(v.hi * m) + " €" : "—";
export function Cost({ s, z, end, start }: Panel) {
  const [size, resize] = useState(80);
  const sale = quote(z, end, { ...s, metric: "sale" }),
    rent = quote(z, end, { ...s, metric: "rent" });
  const y = year(end),
    income = C.income[city]?.[y],
    raw = quote(z, end, { ...s, metric: "sale", real: false });
  const f = yieldPct(sale, rent);
  const loan = C.taeg[stamp(end)];
  const prices = stats(z, end, start, {
    ...s,
    metric: "sale",
    real: false,
  }).seq;
  const series = times.map((_, i) => {
    const cost = prices[i];
    const tax = C.income[city]?.[year(i)];
    return cost && tax && Number(year(i)) >= 2007
      ? (cost.mid * size) / tax
      : null;
  });
  return (
    <div className="hm-split">
      <section>
        <h2>Quanto costa una casa di {size} m²?</h2>
        <p>
          {title(z, s.fixed ? last : end)} · {label(end)} ·{" "}
          {s.real ? "euro del 2025" : "euro correnti"}
        </p>
        <div className="hm-pills">
          {[50, 80, 100, 120].map((n) => (
            <button key={n} aria-pressed={size === n} onClick={() => resize(n)}>
              {n} m²
            </button>
          ))}
        </div>
        <input
          aria-label="Metri quadrati"
          type="range"
          min={30}
          max={250}
          step={5}
          value={size}
          onChange={(e) => resize(+e.target.value)}
        />
        <dl className="hm-facts">
          <dt>
            Acquisto · {size} m² {sale?.basis === "N" ? "netti" : "lordi"}
          </dt>
          <dd>{range(sale, size)}</dd>
          <dt>
            Affitto al mese{" "}
            {rent
              ? "· " + size + " m² " + (rent.basis === "N" ? "netti" : "lordi")
              : ""}
          </dt>
          <dd>{range(rent, size)}</dd>
          <dt>Rendimento lordo teorico</dt>
          <dd>{f == null ? "—" : fmt(f, 2) + "%"}</dd>
        </dl>
        <p className="hm-note">
          {f == null
            ? "Per calcolare il rendimento occorrono entrambe le quotazioni sulla stessa superficie e sulle stesse porzioni di territorio."
            : "Canone centrale × 12 diviso per la quotazione centrale di acquisto."}{" "}
          In caso di superfici diverse, i due esempi descrivono abitazioni di
          dimensioni differenti. Sono esclusi imposte, spese, manutenzione,
          sfitti e interessi.
        </p>
      </section>
      <section>
        <h2>Quanti redditi annui servono?</h2>
        <p>
          {raw && income ? (
            <>
              <b>{fmt((raw.mid * size) / income, 1)} annualità</b> di imponibile
              medio comunale nel {y} ({fmt(income)} €).
            </>
          ) : (
            "Il rapporto non è disponibile per questa selezione. Il grafico riporta le sole annualità documentate."
          )}
        </p>
        <Lines
          compact
          lines={[{ name: "Annualità", data: series }]}
          labels={times.map((_, i) => short(i))}
          end={end}
          start={start}
        />
        <p className="hm-note">
          Punto medio nominale di acquisto per {size} m² diviso per il reddito
          imponibile medio per dichiarante con imponibile a Lamezia nello stesso
          anno (MEF). Un reddito personale lordo non misura il risparmio
          disponibile di una famiglia.
        </p>
        {loan != null && (
          <p>
            Il TAEG nazionale sui nuovi mutui per la casa era{" "}
            <b>{fmt(loan, 2)}%</b> a{" "}
            {times[end].endsWith("1") ? "giugno" : "dicembre"} {y} (Banca
            d’Italia).
          </p>
        )}
      </section>
    </div>
  );
}

export function Locality({ s, z, end, start }: Panel) {
  const checks =
    (night.zones as Record<string, { name: string; id: number; n: number }[]>)[
      z
    ] ?? [];
  const i = I.zones[z],
    a = stats(z, end, start, s),
    sale = quote(z, end, { ...s, metric: "sale" }),
    rent = quote(z, end, { ...s, metric: "rent" });
  const fixed = s.fixed || end === last,
    name = title(z, s.fixed ? last : end);
  const d = times[s.fixed ? last : end];
  return (
    <div className="hm-split">
      <section>
        <h2>
          {z} · {name}
        </h2>
        <p className="hm-note">
          {M.names[d]?.[z]} ·{" "}
          {M.links[d]?.[z] ?? "Zona senza quotazioni abitative"}
        </p>
        <p>
          {a.change != null && end > start ? (
            <>
              Tra {short(start)} e {short(end)} il valore centrale{" "}
              {s.real ? "in euro 2025" : "nominale"}{" "}
              {s.metric === "sale" ? "di vendita" : "di locazione"}{" "}
              {Math.abs(a.change) < 0.05
                ? "è rimasto pressoché invariato"
                : a.change > 0
                  ? "è aumentato"
                  : "è diminuito"}{" "}
              ({pct(a.change)}).{" "}
              {a.b?.estimated || a.v?.estimated
                ? "Almeno uno degli estremi è una stima per sovrapposizione delle aree."
                : ""}
            </>
          ) : (
            "Mancano due estremi omogenei per misurare la variazione nel periodo scelto."
          )}
        </p>
        <dl className="hm-facts">
          <dt>Vendita · €/m² · sup. {basis(sale?.basis)}</dt>
          <dd>{sale ? fmt(sale.lo) + " – " + fmt(sale.hi) : "—"}</dd>
          <dt>Affitto · €/m² mese · sup. {basis(rent?.basis)}</dt>
          <dd>{rent ? fmt(rent.lo, 2) + " – " + fmt(rent.hi, 2) : "—"}</dd>
          <dt>1 anno</dt>
          <dd>{pct(a.year)}</dd>
          <dt>5 anni</dt>
          <dd>{pct(a.five)}</dd>
          <dt>10 anni</dt>
          <dd>{pct(a.ten)}</dd>
          <dt>Dal primo dato {a.first >= 0 && short(a.first)}</dt>
          <dd>{a.first >= 0 && a.first < end ? pct(a.total) : "—"}</dd>
          <dt>Media annua composta · intervallo scelto</dt>
          <dd>{pct(a.growth)}</dd>
          <dt>Dal massimo osservato al {short(end)}</dt>
          <dd>{pct(a.drawdown)}</dd>
        </dl>
        <p className="hm-note">
          Raccordo al {short(end)} ·{" "}
          {a.v
            ? a.v.estimated
              ? "stima su " + fmt(100 * a.v.coverage, 1) + "% della superficie"
              : "intervallo originario OMI"
            : "non disponibile"}
          .{" "}
          {a.v?.estimated &&
            a.v.parts
              .map(
                ([code, w]) =>
                  code + " " + (w < 0.001 ? "<0,1" : fmt(100 * w, 1)) + "%",
              )
              .join(" · ")}
        </p>
        {a.b?.estimated && (
          <p className="hm-note">
            Raccordo al {short(start)} ·{" "}
            {a.b.parts
              .map(
                ([code, w]) =>
                  code + " " + (w < 0.001 ? "<0,1" : fmt(100 * w, 1)) + "%",
              )
              .join(" · ")}
          </p>
        )}
      </section>
      <section>
        <h2>Chi abita qui?</h2>
        {fixed && i && i.population != null ? (
          <>
            <p>
              Nel 2023 si stimano <b>{fmt(i.population)} residenti</b> in{" "}
              {fmt(i.households)} famiglie.{" "}
              {i.unoccupiedPct != null && (
                <>
                  Il {fmt(i.unoccupiedPct, 1)}% delle {fmt(i.homes)} abitazioni
                  risultava senza residenti abituali, incluse le seconde case.
                </>
              )}
            </p>
            <dl className="hm-facts">
              <dt>Residenti di almeno 65 anni</dt>
              <dd>{fmt(i.over65Pct, 1)}%</dd>
              <dt>Variazione residenti 2021–23</dt>
              <dd>{pct(i.popChangePct)}</dd>
              <dt>Variazione delle abitazioni 2021–23</dt>
              <dd>{pct(i.homesChangePct)}</dd>
              <dt>Variazione quota non occupate</dt>
              <dd>{fmt(i.unoccupiedDeltaPp, 1)} p.p.</dd>
              <dt>Distanza da Lamezia Centrale</dt>
              <dd>{fmt(i.stationKm, 1)} km</dd>
              <dt>Distanza dall’aeroporto</dt>
              <dd>{fmt(i.airportKm, 1)} km</dd>
              <dt>Codici scuola / farmacie associati</dt>
              <dd>
                {fmt(i.schools)} / {fmt(i.pharmacies)}
              </dd>
            </dl>
            <p className="hm-note">
              Stime su sezioni ISTAT ripartite per civici o superficie.
              Copertura territoriale {fmt(i.areaCoveragePct, 1)}%. Dai confini
              tagliati proviene il {fmt(i.splitPct, 1)}% dei residenti. Usando
              solo l’area la differenza relativa è {fmt(i.sensitivityPct, 1)}%.
              Confronto 2021–23 limitato alle sezioni comuni.
            </p>
            <p className="hm-note">
              Distanze mediane in linea d’aria dai civici. Nel 2026 risultano
              localizzabili nel comune solo 36 codici scuola su 74 e 15 farmacie
              su 21. Un trattino non indica assenza.
            </p>
            {!!checks.length && (
              <details>
                <summary>
                  Luce e strade · {checks.reduce((n, r) => n + r.n, 0)} punti da
                  verificare
                </summary>
                <p className="hm-note">
                  Proposte di sopralluogo dell’Atlante notturno. Non misurano il
                  livello di illuminazione.
                </p>
                {checks.map((r) => (
                  <p key={r.id}>
                    <Link
                      className="hm-link"
                      href={"/atlante-notturno#dossier-" + r.id}
                    >
                      {r.name} · {r.n} ↗
                    </Link>
                  </p>
                ))}
              </details>
            )}
            {i.section && (
              <Link
                className="hm-link"
                href={"/atlante-territoriale?sezione=" + i.section + "&vista=1"}
              >
                Apri una sezione censuaria della zona ↗
              </Link>
            )}
          </>
        ) : (
          <p>
            Le stime censuarie sono disponibili per le zone attuali con dati
            sufficienti. Per consultarle seleziona i confini costanti e una zona
            abitata.
          </p>
        )}
      </section>
    </div>
  );
}

export function Cities({ s, start, end, z }: Panel) {
  const [other, choose] = useState("Catanzaro"),
    [idx, index] = useState(true);
  const b = quote(z, end, s)?.basis ?? "L",
    data = M.bench[s.kind]?.[s.metric + b] ?? {};
  const names = [
    city,
    "Calabria",
    "Mezzogiorno",
    "Italia",
    ...Object.keys(M.cities).filter((x) => x !== city),
  ];
  const list = [city, other, "Mezzogiorno", "Italia"];
  const a = series(data[city], s.real),
    south = series(data.Mezzogiorno, s.real);
  const va = ratio(a[end], a[start]),
    vs = ratio(south[end], south[start]);
  return (
    <section>
      <div className="hm-split">
        <div>
          <h2>Come si colloca Lamezia?</h2>
          <div className="hm-flex">
            <label>
              Confronta con
              <select value={other} onChange={(e) => choose(e.target.value)}>
                {names
                  .filter((n) => ![city, "Italia", "Mezzogiorno"].includes(n))
                  .map((n) => (
                    <option key={n}>{n}</option>
                  ))}
              </select>
            </label>
            <label>
              Scala
              <select
                value={+idx}
                onChange={(e) => index(e.target.value === "1")}
              >
                <option value="1">Base 100 · {short(start)}</option>
                <option value="0">{unit(s.metric)}</option>
              </select>
            </label>
          </div>
          <Lines
            lines={list.map((name) => {
              const values = series(data[name], s.real);
              return { name, data: idx ? asIndex(values, start) : values };
            })}
            end={end}
            start={start}
            labels={times.map((_, i) => short(i))}
          />
          {va != null && vs != null && (
            <p>
              Da {short(start)} a {short(end)} la mediana delle zone di Lamezia
              varia del <b>{pct(va)}</b>. Nei comuni del Mezzogiorno la mediana
              varia del <b>{pct(vs)}</b>.
            </p>
          )}
          <p className="hm-note">
            Superficie {basis(b)}. Mediana dei punti medi delle zone originali
            per comune, quindi mediana dei comuni senza pesi demografici.
            Campione variabile. Le revisioni del 2014 e 2024 possono spostare la
            mediana anche senza variazioni di prezzo. La mappa a confini
            costanti calcola prima la variazione di ogni zona e poi la mediana.
            Qui si confrontano le mediane di due insiemi di zone diversi. Nel
            2021 cambia il confine di Trapani. Il 2006–08 riguarda solo i codici
            lametini reperiti.
          </p>
        </div>
        <div className="hm-overflow">
          <table>
            <caption>
              {s.metric === "sale" ? "Vendita" : "Locazione"} · {label(end)}
            </caption>
            <thead>
              <tr>
                <th>Territorio</th>
                <th>{unit(s.metric)}</th>
                <th>Δ periodo</th>
                <th>n</th>
              </tr>
            </thead>
            <tbody>
              {names.map((n) => {
                const v = series(data[n], s.real);
                return (
                  <tr key={n}>
                    <th>{n}</th>
                    <td>{fmt(v[end], 2)}</td>
                    <td>{pct(ratio(v[end], v[start]))}</td>
                    <td>{fmt(data[n]?.[times[end]]?.[1])}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="hm-note">
            n indica le zone, oppure i comuni per le tre aggregazioni. Brindisi,
            Trapani e Vittoria sono centri meridionali di dimensione simile con
            territorio costiero. Il confronto è descrittivo.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Sales() {
  const [y, choose] = useState(V.years.length - 1);
  const areas = {
    [city]: "M208",
    Calabria: "CAL",
    Mezzogiorno: "MEZ",
    Italia: "ITA",
    ...M.cities,
  };
  return (
    <div className="hm-split">
      <section>
        <h2>Quante case cambiano proprietario?</h2>
        <p>
          Nel {V.years[y]} a Lamezia risultano{" "}
          <b>{fmt(V.ntn.M208[y], 2)} transazioni normalizzate</b>{" "}
          {y > 0
            ? "(" +
              pct(ratio(V.ntn.M208[y], V.ntn.M208[y - 1])) +
              " in un anno)"
            : ""}
          .
        </p>
        <Lines
          lines={[{ name: city + " · NTN", data: V.ntn.M208 }]}
          labels={V.years.map(String)}
          end={y}
          onPick={choose}
        />
        <label>
          Anno delle compravendite
          <select value={y} onChange={(e) => choose(+e.target.value)}>
            {V.years.map((a, i) => (
              <option key={a} value={i}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <p className="hm-note">
          Il trasferimento di mezza proprietà conta 0,5 NTN. L’intensità (IMI) è
          la quota dello stock residenziale compravenduta secondo OMI. A Lamezia
          è disponibile per {Object.keys(V.imi.M208).join(", ")}. Le serie sono
          comunali. Italia esclusi territori tavolari.
        </p>
        <h3>Prezzi delle compravendite · ISTAT</h3>
        <Lines
          lines={[
            { name: "Italia", data: Object.values(C.ipab) },
            {
              name: "Sud e Isole",
              data: Object.keys(C.ipab).map((y) => C.ipabSud[y] ?? null),
            },
          ]}
          labels={Object.keys(C.ipab)}
          end={Object.keys(C.ipab).length - 1}
          compact
        />
        <p className="hm-note">
          IPAB annuo delle abitazioni acquistate dalle famiglie, 2025 = 100. Il
          secondo trimestre 2026 è provvisorio e disponibile nell’archivio
          semestrale. L’indice ha una metodologia diversa dalle quotazioni OMI.
        </p>
      </section>
      <div className="hm-overflow">
        <table>
          <caption>Mercato residenziale · {V.years[y]}</caption>
          <thead>
            <tr>
              <th>Territorio</th>
              <th>NTN</th>
              <th>Un anno</th>
              <th>IMI %</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(areas).map(([name, key]) => {
              const v = V.ntn[key];
              return (
                <tr key={name}>
                  <th>{name}</th>
                  <td>{fmt(v?.[y], 2)}</td>
                  <td>{pct(ratio(v?.[y], v?.[y - 1]))}</td>
                  <td>{fmt(V.imi[key]?.[V.years[y]], 2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="hm-note">
          Per il 2015–16 i totali sono ricostruiti dalle cinque classi di
          superficie. Le revisioni successive possono divergere dai rapporti
          usati per l’IMI. Dal 2021 Trapani esclude Misiliscemi.
        </p>
      </div>
    </div>
  );
}

export function Listings() {
  const a = ads.find((x) => x.city === city)!;
  return (
    <div className="hm-split">
      <div>
        <h2>Quanto chiedono negli annunci?</h2>
        <p>
          A novembre 2026 la mediana a Lamezia è <b>{fmt(a.sale)} €/m²</b> nella
          vendita e <b>{fmt(a.rent, 2)} €/m² al mese</b> nella locazione. Il 50%
          centrale delle richieste di vendita va da {fmt(a.q1)} a {fmt(a.q3)}{" "}
          €/m².
        </p>
        <p>
          Fonte{" "}
          <a className="hm-link" href={a.url}>
            MORYA Research ↗
          </a>
          . Rilevazione comunale riferita al mese indicato. Gli annunci
          descrivono richieste, con una composizione diversa da quella delle
          quotazioni zonali. La differenza fra i due dati non misura uno sconto.
        </p>
        <h3>Canoni dichiarati · Lamezia</h3>
        <Lines
          compact
          lines={[
            {
              name: "€/m² al mese",
              data: Object.values(a.declaredRent).map((v) => v ?? null),
            },
          ]}
          labels={Object.keys(a.declaredRent)}
          end={Object.keys(a.declaredRent).length - 1}
        />
        <p className="hm-note">
          Serie secondaria OMI riportata da MORYA Research, perimetro dei
          contratti non dettagliato. Per le vendite non sono disponibili
          corrispettivi di atti ripubblicabili. Nessun importo relativo a più
          immobili è diviso per la superficie di uno solo.
        </p>
      </div>
      <div className="hm-overflow">
        <table>
          <caption>MORYA Research · novembre 2026</caption>
          <thead>
            <tr>
              <th>Comune e fonte</th>
              <th>€/m²</th>
              <th>n</th>
              <th>€/m² mese</th>
              <th>n</th>
            </tr>
          </thead>
          <tbody>
            {ads.map((row) => (
              <tr key={row.city}>
                <th>
                  <a className="hm-link" href={row.url}>
                    {row.city} ↗
                  </a>
                </th>
                <td>{fmt(row.sale)}</td>
                <td>{fmt(row.saleN)}</td>
                <td>{fmt(row.rent, 2)}</td>
                <td>{fmt(row.rentN)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="hm-note">
          n indica il numero di annunci. Le mediane basate su pochi annunci sono
          particolarmente instabili.
        </p>
      </div>
    </div>
  );
}

export function Timeline({ s, end, start, z }: Panel) {
  const m = I.municipal;
  return (
    <div className="hm-split">
      <div>
        <h2>Come cambia il territorio?</h2>
        <p>
          A Lamezia nel {soil.year} il suolo consumato raggiunge{" "}
          {fmt(soil.hectares, 2)} ettari ({fmt(soil.percent, 2)}%). La crescita
          netta nell’ultimo anno è di {fmt(soil.periods.at(-1)?.net, 2)} ettari.
        </p>
        <p>
          Il comune è in zona sismica {m.seismicZone}. Il{" "}
          {fmt(+m.floodP3AreaPct, 2)}% del territorio ricade in aree a
          pericolosità idraulica elevata e il {fmt(+m.landslideP3P4AreaPct, 2)}%
          in aree a pericolosità da frana elevata o molto elevata (ISPRA). Sono
          dati comunali.
        </p>
        <table>
          <caption>Patrimonio abitativo · censimenti ISTAT</caption>
          <thead>
            <tr>
              <th>Anno</th>
              <th>Abitazioni</th>
              <th>Con residenti</th>
              <th>Senza residenti</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(V.stock.M208 ?? {}).map(([y, r]) => (
              <tr key={y}>
                <th>{y}</th>
                <td>{fmt(r.total)}</td>
                <td>{fmt(r.occupied)}</td>
                <td>{fmt(r.unoccupied)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="hm-note">
          Le definizioni censuarie variano nel tempo. La categoria senza
          residenti abituali comprende le seconde case. Le opere elencate
          riguardano il comune o le aree indicate. Non implicano effetti sulla
          zona selezionata.
        </p>
        <a href={soil.url} className="hm-link">
          Rapporto sul consumo di suolo ↗
        </a>
      </div>
      <div>
        <h2>Atti e interventi nel tempo</h2>
        <p className="hm-note">
          Accanto a ogni atto è riportato, quando disponibile, il punto medio
          nella zona {z} nello stesso semestre, con i filtri di vendita o
          affitto correnti. Una coincidenza temporale non prova un effetto.
        </p>
        {V.events.map((e) => {
          const i = times.indexOf(
            e.date.slice(0, 4) + (+e.date.slice(5, 7) <= 6 ? "1" : "2"),
          );
          const v = i >= 0 ? stats(z, end, start, s).seq[i] : null;
          return (
            <article key={e.date + e.title}>
              <small>
                {e.date.split("-").reverse().join("/")} · {e.area}
              </small>
              <h3>
                <a href={e.url}>{e.title} ↗</a>
              </h3>
              {e.detail}
              {v && (
                <p className="hm-note">
                  {z} · {fmt(v.mid, 2)} {unit(s.metric)}{" "}
                  {v.estimated ? "· stima" : ""}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
