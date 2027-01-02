import { useState } from "react";
import { ArrowUpRight, Crosshair, Wind, X } from "lucide-react";
import { airObservationAgeCount } from "./monitorStatus";
import {
  at,
  day,
  relative,
  fmt,
  zoneOf,
  hour,
  label,
  level,
  methodURL,
  names,
  params,
  shortDate,
  sirSources,
  sourceFor,
  sources,
  trusted,
  visibleReadings,
  when,
  type Episode,
  type Feed,
} from "./model";

export function Details({
  episode: e,
  cycle,
  onCycle,
  close,
}: {
  episode: Episode;
  cycle: string;
  onCycle: (t: string) => void;
  close: () => void;
}) {
  const o = e.origin,
    proof = e.record?.ignition;
  const times = [...new Set(e.points.map((p) => p.t))];
  const sir = e.id === "ex-sir-20260628";
  return (
    <section className="oa-detail" aria-label="Scheda episodio">
      <div className="oa-line">
        <strong className="oa-tag">{level(e)}</strong>
        <button type="button" className="oa-clear" onClick={close}>
          <X size={15} aria-hidden /> Elenco
        </button>
      </div>
      <h2>{label(e)}</h2>
      <p>
        {shortDate(e.date)} · {e.points.length} rilevazioni
      </p>
      <p>
        {e.record?.note ??
          "Segnale di calore rilevato da satellite. La natura del fenomeno e il punto di origine restano da verificare."}
      </p>
      {e.record && <a href={e.record.url}>{e.record.source} ↗</a>}
      {o && (
        <div className="oa-origin">
          <strong>
            <Crosshair aria-hidden size={16} />{" "}
            {proof ? "Punto d’innesco" : "Area di origine stimata"}
          </strong>
          <p>
            {at(o)} · {proof ? "Precisione" : "Raggio indicativo"} {o.radius} m
          </p>
          {proof ? (
            <a href={proof.url}>
              {proof.authority} · {proof.locator}
            </a>
          ) : (
            <p>
              Stima basata{" "}
              {o.method === "FCI"
                ? "sul primo passaggio Meteosat utile"
                : "sul primo passaggio VIIRS utile entro un’ora"}
              . La posizione reale può essere esterna al cerchio.
            </p>
          )}
          {o.basis && (
            <button
              type="button"
              className="oa-clear"
              aria-pressed={cycle === "basis"}
              onClick={() => onCycle(cycle === "basis" ? "" : "basis")}
            >
              {cycle === "basis"
                ? "Mostra tutti i passaggi"
                : "Isola " +
                  (o.basis.count === 1
                    ? "il pixel"
                    : "i " + o.basis.count + " pixel") +
                  " della stima · " +
                  hour(o.basis.t)}
            </button>
          )}
          <p>{relative(o)}</p>
          <span>
            {zoneOf(o)?.nome ?? "Vicino al confine comunale"} ·{" "}
            {proof ? "Innesco documentato" : "Innesco non accertato"}
          </span>
        </div>
      )}
      {e.points.length > 0 && (
        <>
          <dl className="oa-stats">
            <div>
              <dt>Prima misura</dt>
              <dd>{hour(e.points[0].t)}</dd>
            </div>
            <div>
              <dt>Passaggi</dt>
              <dd>{times.length}</dd>
            </div>
            <div>
              <dt>Picco per pixel</dt>
              <dd>{fmt(Math.max(...e.points.map((p) => p.mw)), 2)} MW</dd>
            </div>
          </dl>
          {e.repeat && (
            <p className="oa-note">
              <strong>Segnale ripetuto alle {hour(e.repeat)}.</strong> Seconda
              scansione sopra soglia entro 20 minuti. Orario di misura,
              disponibilità successiva.
            </p>
          )}
          <label className="oa-field">
            Passaggio sulla mappa
            <select value={cycle} onChange={(ev) => onCycle(ev.target.value)}>
              <option value="">Tutti i passaggi</option>
              {times.map((t) => (
                <option key={t} value={t}>
                  {shortDate(t)} · {hour(t)} ·{" "}
                  {names[e.points.find((p) => p.t === t)!.s]}
                </option>
              ))}
              {o?.basis && (
                <option value="basis">Pixel usati per la stima</option>
              )}
            </select>
          </label>
          <div
            className="oa-readings"
            tabIndex={0}
            role="region"
            aria-label="Misure e fonti"
          >
            <table>
              <thead>
                <tr>
                  <th>Ora locale</th>
                  <th>Sensore</th>
                  <th>MW</th>
                  <th>Confid.</th>
                </tr>
              </thead>
              <tbody>
                {visibleReadings(e, cycle).map((p, i) => (
                  <tr key={i}>
                    <td>
                      {day(p.t) !== e.date && (
                        <small>
                          {shortDate(p.t)}
                          <br />
                        </small>
                      )}
                      {hour(p.t)}
                      {p.end && "–" + hour(p.end)}
                    </td>
                    <td>
                      <a
                        href={sourceFor(p)}
                        title={"Dati originali · " + at(p)}
                      >
                        {names[p.s]} ↗
                      </a>
                    </td>
                    <td>{fmt(p.mw, 2)}</td>
                    <td>
                      {typeof p.q === "number"
                        ? fmt(p.q) + "%"
                        : p.q === "high"
                          ? "Alta"
                          : "Nom."}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="oa-small">
            Orari italiani. I megawatt misurano la potenza radiativa del singolo
            pixel.{" "}
            {e.points.some((p) => !trusted(p)) &&
              "In grigio le misure sotto soglia."}{" "}
            {e.points.some(
              (p) => p.s !== "FCI" && !p.available && p.t > "2026",
            ) &&
              "I collegamenti FIRMS recenti coprono gli ultimi sette giorni."}
          </p>
        </>
      )}
      {sir && (
        <p className="oa-note">
          La foto Sentinel-2 del 27 giugno è precedente al rogo. Il secondo
          passaggio NOAA-21, alle 03:02 del 29, mostra ancora calore.
        </p>
      )}
    </section>
  );
}

export function Air({ feed }: { feed: Feed }) {
  const { wind } = feed;
  const earlier = airObservationAgeCount(feed);
  return (
    <section className="oa-air">
      <article>
        <h2>Aria al Municipio</h2>
        <p>
          Stazione IT2087A · Medie orarie dei gas e giornaliere delle polveri.
          Ogni riga riporta l’inizio della misura o il giorno di riferimento.
        </p>
        {feed.airChecked && (
          <p>Ultimo controllo aria: {when(feed.airChecked)}.</p>
        )}
        {earlier !== null && earlier > 0 && (
          <p className="oa-small" role="status">
            Al controllo, {earlier} {earlier === 1 ? "misura" : "misure"} su {feed.air.length}
            {" "} {earlier === 1 ? "risaliva" : "risalivano"} a oltre 24 ore prima.
          </p>
        )}
        {!feed.air.length ? (
          <p role="status">Nessuna misura disponibile.</p>
        ) : (
          <div className="oa-airtable">
            <table>
              <thead>
                <tr>
                  <th>Parametro</th>
                  <th>Ultima media</th>
                  <th>Mediana</th>
                  <th>Data e ora</th>
                </tr>
              </thead>
              <tbody>
                {feed.air.map((r) => (
                  <tr key={r.name}>
                    <td>
                      <strong>{params[r.name]}</strong>
                      <br />
                      {r.name === "CO" ? "mg" : "µg"}/m³
                    </td>
                    <td>{fmt(r.v, 3)}</td>
                    <td>
                      {r.median === null ? "–" : fmt(r.median, 3)}
                      <br />
                      <small>{r.n} dati</small>
                    </td>
                    <td>{when(r.t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="oa-small">
          Mediana dei 28 giorni precedenti, alla stessa ora per i gas, con
          almeno dieci confronti validi. Dati EEA preliminari, riferiti a
          un’unica stazione. Il confronto è statistico e non costituisce una
          soglia sanitaria.
        </p>
        <a href="https://eeadmz1-downloads-webapp.azurewebsites.net/">
          EEA · Air Quality Download Service ↗
        </a>
      </article>
      <article>
        <div className="oa-air-title">
          <Wind size={22} aria-hidden />
          <h2>Vento all’aeroporto</h2>
        </div>
        {wind ? (
          <>
            <div className="oa-wind">{fmt(wind.km)} km/h</div>
            <p>
              {wind.deg === null
                ? "Direzione variabile o assente"
                : wind.km === 0
                  ? "Calma di vento"
                  : "Da " +
                    wind.deg +
                    "°, verso " +
                    ((wind.deg + 180) % 360) +
                    "°"}{" "}
              · {when(wind.t)}
            </p>
          </>
        ) : (
          <p>Bollettino non disponibile.</p>
        )}
        <p>
          Il vento misurato a terra all’aeroporto può differire da quello sul
          luogo dell’incendio o in quota. Da solo non determina il percorso dei
          fumi.
        </p>
        <a href="https://aviationweather.gov/api/data/metar?ids=LICA&format=json&hours=3">
          METAR · LICA ↗
        </a>
        <h3>CNR-ISAC di Lamezia</h3>
        <p>
          Non è disponibile un flusso pubblico verificato per le misure al
          minuto. Nessun valore è simulato o sostituito con una previsione.
        </p>
        <a href="https://www.isac.cnr.it/osservatorio/osservatorio-climatico-ambientale-lamezia-terme/">
          Osservatorio LMT ↗
        </a>
      </article>
    </section>
  );
}

export function SirFacts() {
  return (
    <section className="oa-case">
      <h2>Ex SIR · Cosa sappiamo dei fumi</h2>
      <div className="oa-textcols">
        <p>
          <strong>Vicino all’impianto.</strong> Nel punto esterno più investito
          dal fumo, <a href={sirSources.arp43448}>ARPACAL</a> riporta 345,7
          ng/m³ di benzo(a)pirene nel primo campione e 0,11 nelle 24 ore
          successive. Sono analisi su polveri totali sospese. Questi valori
          descrivono il punto di prelievo.
        </p>
        <p>
          <strong>In città.</strong> Tra le 14 e le 16 le medie orarie di CO e
          NO₂ al Municipio sono sotto il 95° percentile della stessa ora nei 28
          giorni prima. Solo 12 confronti per CO alle 14. Alle 14:20 e alle
          14:50 il <a href={sirSources["iowa.csv"]}>vento all’aeroporto</a>{" "}
          soffiava da ovest a circa 24 km/h. Rimane incerta l’esposizione nei
          quartieri.
        </p>
      </div>
    </section>
  );
}
export function Sources({ feed }: { feed: Feed }) {
  const [show, setShow] = useState(false);
  const totals = sources.reduce(
    (c, r) => [c[0] + r.low, c[1] + r.other, c[2] + r.accepted],
    [0, 0, 0],
  );
  return (
    <section className="oa-method" id="oa-metodo">
      <h2>Come leggere il registro</h2>
      <div className="oa-textcols">
        <div>
          <h3>Dal segnale al luogo</h3>
          <p>
            Un satellite può osservare molte volte lo stesso fenomeno.
            Raggruppiamo le letture entro 3 ore e 1 km dal primo punto, fino a
            2,5 km se nel confronto entra Meteosat. Un caso verificato può
            riunire passaggi più distanti nel tempo.
          </p>
          <p>
            L’area di ricerca si basa sulla media dei centri del primo passaggio
            VIIRS nella prima ora, altrimenti sul primo passaggio Meteosat. Il
            cerchio considera dimensione dei pixel e distanza dal centro. È una
            stima orientativa. Solo una fonte esplicita può documentare
            l’innesco.
          </p>
          <p>
            Un segnale ripetuto richiede due cicli Meteosat distinti entro 20
            minuti e 2,5 km, con confidenza di almeno il 50%. Regola
            sperimentale, soggetta a falsi positivi e omissioni.
          </p>
        </div>
        <div>
          <h3>Copertura discontinua</h3>
          <p>
            <a href="https://firms.modaps.eosdis.nasa.gov/download/">
              NASA FIRMS
            </a>{" "}
            · Suomi NPP dal 2012 e NOAA-20 dal 2018, fino al 2025. {totals[2]}{" "}
            pixel conservati. Esclusi {totals[0]} a bassa confidenza e{" "}
            {totals[1]} di tipo diverso da 0. La copertura cambia nel tempo.
          </p>
          <p>
            Per il 2026 la ricostruzione dell’ex SIR è puntuale. La raccolta
            incrementale parte separatamente. La prima lettura di FIRMS recupera
            fino a sette giorni. I periodi intermedi restano scoperti. Nuvole e
            intervalli tra i passaggi possono nascondere un incendio.
          </p>
          <p>
            <a href="https://lsa-saf.eumetsat.int/en/news/news/release-of-mtg-fire-radiative-power-product-as-demonstration/">
              EUMETSAT LSA SAF
            </a>{" "}
            · Scansioni ogni 10 minuti, ritardo tipico di 20 minuti, fino a 45.
            Fonte sperimentale. Dati elaborati con licenza{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
            . <a href={methodURL}>Metodo e limiti ↗</a>
          </p>
        </div>
      </div>
      <details>
        <summary>Disponibilità, orari e file originali</summary>
        <p>
          Interrogazione programmata ogni 10 minuti, soggetta a ritardi.
          Pubblicazione su variazioni e circa ogni ora. Ultimo controllo
          pubblicato {when(feed.checked)}. Cicli Meteosat da {when(feed.since)}{" "}
          a {when(feed.cycle)}. Scansioni in attesa di recupero{" "}
          {feed.missing.length}. Intervalli mancanti {feed.gaps.length}.
        </p>
        <p>
          Ultime acquisizioni FIRMS per NOAA-20 e NOAA-21 rispettivamente{" "}
          {when(feed.N20)} e {when(feed.N21)}. Controllo dell’aria{" "}
          {when(feed.airChecked)}. Le ore di misura compaiono sulle singole
          righe. Le ore di ricezione del bollettino sono diverse.
        </p>
        {feed.gaps.map(([start, end]) => (
          <p key={start}>
            Meteosat assente dal {when(start)} al {when(end)}.
          </p>
        ))}
        <p>
          Ex SIR ·{" "}
          <a href={sirSources["v_n20_115706.nc"]}>NOAA-20 delle 13:57</a>,{" "}
          <a href={sirSources["v_n21_124403.nc"]}>NOAA-21 delle 14:44</a> e{" "}
          <a href={sirSources["v_n21_010220.nc"]}>delle 03:02</a>. Contiene dati{" "}
          <a href={sirSources.s2_27}>Copernicus Sentinel-2</a> modificati
          (2026). Base e confini ©{" "}
          <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>.
        </p>
        <button
          type="button"
          className="oa-clear"
          onClick={() => setShow(!show)}
          aria-expanded={show}
        >
          {show ? "Nascondi" : "Elenca"} i {sources.length} archivi annuali
        </button>
        {show && (
          <ul>
            {sources.map((s) => (
              <li key={s.url}>
                <a href={s.url}>
                  {s.url.split("/").pop()}{" "}
                  <ArrowUpRight size={13} aria-hidden />
                </a>{" "}
                · {s.accepted} pixel
              </li>
            ))}
          </ul>
        )}
      </details>
    </section>
  );
}
