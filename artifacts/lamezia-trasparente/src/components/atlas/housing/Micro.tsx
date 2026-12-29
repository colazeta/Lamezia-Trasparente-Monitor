import production from "../../../config/production.json";
import { useState, useRef, useMemo, useEffect } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Copy,
  Search,
  Download,
  ChevronRight,
  MapPin,
  Layers3,
} from "lucide-react";
import { AtlasSwitcher } from "../AtlasShell";
import { localRow, linkTo, percent } from "./changeModel";
import { MicroMap } from "./MicroMap";
import {
  lookup,
  index,
  examples,
  sections,
  display,
  sheets,
  summary,
  agreement,
  marketLinks,
  numberOf,
  profiles,
  details,
  exportText,
  exportGeo,
  roadName,
  related,
  vacancy,
  audit,
  sheetAudit,
  aligned,
  readSelection,
  type Selection,
  type Colour,
} from "./microModel";
import {
  title,
  quote,
  last,
  defaults,
  fmt,
  stats,
  pct,
  short,
  saveFile,
  unit,
  basis,
} from "./model";
import "./micro.css";

const layers = {
  vie: "Vie",
  sezioni: "Sezioni ISTAT",
  fogli: "Fogli catastali",
};
const labels = {
  sale: "Vendite",
  rent: "Affitti",
  homes: "Case senza residenti",
};
const hints = {
  vie: "Cerca una via, piazza o contrada",
  sezioni: "Numero di sezione ISTAT",
  fogli: "Codice del foglio, es. A-12",
};
type Layer = Selection["layer"];

function SearchArea({
  s,
  choose,
}: {
  s: Selection;
  choose: (s: Selection) => void;
}) {
  const [txt, type] = useState(""),
    [focus, show] = useState(false),
    [linked, only] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const [mode, layer] = useState<Layer>(s.layer);
  useEffect(() => {
    layer(s.layer);
    show(false);
    type("");
    only(false);
  }, [s.layer, s.id]);
  const visible = useMemo(
    () => lookup(mode, txt, linked && mode === "vie"),
    [txt, mode, linked],
  );
  const pick = (id: string) => {
    choose({ layer: mode, id });
    type("");
    show(false);
    input.current?.blur();
  };
  return (
    <div
      className="md-finder"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          show(false);
          type("");
          layer(s.layer);
          only(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          show(false);
          layer(s.layer);
          type("");
          only(false);
          input.current?.blur();
        }
      }}
    >
      <div className="hm-group">
        {(Object.keys(layers) as Layer[]).map((k) => (
          <button
            key={k}
            aria-pressed={mode === k}
            onClick={() => {
              layer(k);
              only(false);
              type("");
              show(true);
              input.current?.focus();
            }}
          >
            {layers[k]}
          </button>
        ))}
      </div>
      <div className="md-search">
        <Search size={18} />
        <input
          ref={input}
          value={txt}
          onFocus={() => show(true)}
          onClick={() => show(true)}
          onChange={(e) => {
            type(e.target.value);
            show(true);
          }}
          placeholder={hints[mode]}
          type="search"
          autoComplete="off"
          aria-label={hints[mode]}
          onKeyDown={(e) => {
            if (e.key === "Enter" && visible[0]) {
              e.preventDefault();
              pick(visible[0]);
            }
          }}
        />
        {focus && (
          <div className="md-results">
            <div role="status">
              {fmt(visible.length)}{" "}
              {visible.length === 1 ? "risultato" : "risultati"}{" "}
              {mode === "vie" && (
                <label>
                  <input
                    type="checkbox"
                    checked={linked}
                    onChange={(e) => only(e.target.checked)}
                  />{" "}
                  Con scheda annunci
                </label>
              )}
            </div>
            {!visible.length && (
              <p>Prova con una parte del nome o cambia livello.</p>
            )}
            {visible.slice(0, 40).map((id) => (
              <button key={id} onClick={() => pick(id)}>
                <span>{display(mode, id)}</span>
                <small>{summary(mode, id)}</small>
              </button>
            ))}
            {visible.length > 40 && (
              <small>
                Primi 40 risultati. Scrivi per restringere la ricerca.
              </small>
            )}
          </div>
        )}
      </div>
      <select
        aria-label="Sfoglia tutte le aree"
        value={mode === s.layer ? s.id : ""}
        onChange={(e) => pick(e.target.value)}
      >
        <option disabled value="">
          Tutte le aree
        </option>
        {index[mode].map((k) => (
          <option key={k} value={k}>
            {display(mode, k)}
          </option>
        ))}
      </select>
    </div>
  );
}

function StreetTable({
  s,
  choose,
}: {
  s: Selection;
  choose: (s: Selection) => void;
}) {
  const d = details(s);
  if (d.bySheet)
    return (
      <section className="hm-bottom md-table">
        <h2>Quali zone attraversano il foglio?</h2>
        <p>
          Identificativo nazionale {sheets[s.id].nationalId}. Le percentuali
          misurano la parte del foglio coperta senza ambiguità da ciascuna zona.
        </p>
        <div className="hm-overflow">
          <table>
            <thead>
              <tr>
                <th>Zona OMI</th>
                <th>Superficie del foglio</th>
              </tr>
            </thead>
            <tbody>
              {d.parts.map((r) => (
                <tr key={r.zone}>
                  <td>
                    {r.zone} · {title(r.zone)}
                  </td>
                  <td>{fmt(r.area, 3)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hm-note">
          I fogli possono sovrapporsi. Un foglio identifica una porzione della
          cartografia catastale, senza attribuire un valore alla singola
          particella.
        </p>
      </section>
    );
  const rows = d.ids.map((id) => ({
    id,
    ...sections[id],
    share: vacancy(id),
    before: vacancy(id, 2021),
    zones: d.rows.filter(([k]) => k === id),
  }));
  return (
    <section className="hm-bottom md-table">
      <h2>
        {d.road
          ? "Come cambiano le abitazioni lungo la via?"
          : "Chi abita nella sezione?"}
      </h2>
      <p>
        Conteggi ISTAT su <b>tutta la sezione</b>. «Senza residenti» comprende le
        seconde case.
      </p>
      <div
        className="hm-overflow"
        tabIndex={0}
        role="region"
        aria-label="Indicatori per sezione"
      >
        <table>
          <thead>
            <tr>
              <th>Sezione</th>
              <th>
                {d.road
                  ? "Zona e civici della via"
                  : "Zona e quota di superficie"}
              </th>
              <th>Residenti 2023</th>
              <th>Abitazioni 2023</th>
              <th>Senza residenti</th>
              <th>Quota 2023</th>
              <th>Quota 2021</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  {d.road ? (
                    <button
                      className="hm-link"
                      onClick={() => choose({ layer: "sezioni", id: r.id })}
                    >
                      {numberOf(r.id)} <ChevronRight size={14} />
                    </button>
                  ) : (
                    numberOf(r.id)
                  )}
                </td>
                <td>
                  {d.road
                    ? r.zones.map(([, z, n]) => z + " · " + n).join(" / ")
                    : r.parts
                        .map((a) => a.zone + " · " + fmt(a.area, 2) + "%")
                        .join(" / ")}
                </td>
                <td>{fmt(r.pop)}</td>
                <td>{fmt(r.homes)}</td>
                <td>{fmt(r.unoccupied)}</td>
                <td>
                  <b>{r.share == null ? "—" : fmt(r.share, 1) + "%"}</b>
                </td>
                <td>{r.before == null ? "—" : fmt(r.before, 1) + "%"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hm-note">
        Percentuali da 30 abitazioni in su. Trattino: dati mancanti o base
        ridotta.{" "}
        {d.road
          ? "Per approfondire, seleziona il numero di sezione."
          : "Le quote possono non dare 100%."}
      </p>
      {!d.road && (
        <>
          <h3>Strade con civici nella sezione</h3>
          <div className="hm-pills">
            {related(s.id).map((a) => (
              <button
                key={a.road}
                onClick={() => choose({ layer: "vie", id: a.road })}
              >
                {roadName(a.road)} · {fmt(a.n)}
              </button>
            ))}
            {!related(s.id).length && (
              <p>Nessun civico associato in modo univoco.</p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
function Agreement({ s }: { s: Selection }) {
  const [profile, set] = useState<keyof typeof profiles>("normale");
  const groups = details(s).parts.filter((p) => agreement.zones[p.zone]);
  return (
    <details className="hm-bottom md-table">
      <summary>Affitto a canone concordato · accordo territoriale 2026</summary>
      <p>{agreement.notes[0]}</p>
      <div className="hm-pills">
        {(Object.keys(profiles) as (keyof typeof profiles)[]).map((k) => (
          <button key={k} aria-pressed={profile === k} onClick={() => set(k)}>
            {profiles[k]}
          </button>
        ))}
      </div>
      <div className="hm-overflow">
        <table>
          <thead>
            <tr>
              <th>Zona dell’accordo</th>
              <th>{agreement.unit}</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((p) => {
              const a = agreement.zones[p.zone];
              return (
                <tr key={p.zone}>
                  <td>
                    {p.zone} · {a.name}
                  </td>
                  <td>{a[profile].map((n) => fmt(n, 2)).join(" – ")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="hm-note">{agreement.notes.slice(1).join(" ")}</p>
      {agreement.sources.map((r) => (
        <p key={r.url}>
          <a href={r.url} className="hm-link" rel="noreferrer" target="_blank">
            {r.title} ↗
          </a>
        </p>
      ))}
    </details>
  );
}
type Props = { back: (codes?: string[], metric?: "sale" | "rent") => void };
export default function Micro({ back }: Props) {
  const query = useMemo(() => new URLSearchParams(location.search), []);
  const [s, set] = useState<Selection>(() => readSelection(query));
  const [previous, remember] = useState<string | null>(null);
  const [colour, paint] = useState<Colour>(() =>
    query.get("mappa") === "rent"
      ? "rent"
      : query.get("mappa") === "homes" && s.layer !== "fogli"
        ? "homes"
        : "sale",
  );
  const [tile, streets] = useState(false),
    [copy, msg] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const d = details(s);
  const choose = (target: Selection) => {
    remember(
      s.layer === "vie" && target.layer === "sezioni"
        ? s.id
        : target.layer === "sezioni"
          ? previous
          : null,
    );
    if (target.layer === "fogli" && colour === "homes") paint("sale");
    set(target);
    if (top.current && top.current.getBoundingClientRect().top < 0)
      top.current.scrollIntoView({ block: "start" });
  };
  const metric: "sale" | "rent" = colour === "rent" ? "rent" : "sale";
  const selection = display(s.layer, s.id);
  const comparison = { ...s, start: last - 2, end: last, metric, real: false };
  const result = localRow(s.layer, s.id, comparison);
  const share = async () => {
    const params = new URLSearchParams({
      tema: "casa",
      scala: s.layer,
      mappa: colour,
      [d.road ? "via" : d.bySheet ? "foglio" : "sezione"]: s.id,
    });
    const href =
      (location.protocol === "file:"
        ? `${production.origin}/atlante-territoriale/`
        : location.origin + location.pathname) +
      "?" +
      params;
    try {
      await navigator.clipboard.writeText(href);
      msg("Link copiato");
    } catch {
      msg(href);
    }
  };
  useEffect(() => {
    if (!copy) return;
    const t = setTimeout(() => msg(""), 5500);
    return () => clearTimeout(t);
  }, [copy]);
  if (!aligned)
    return (
      <div className="hm">
        <button onClick={() => back()}>Torna alle zone OMI</button>
        <p>Raccordi geografici in verifica per il nuovo semestre.</p>
      </div>
    );
  return (
    <div className="atlas-explorer hm md-explorer" ref={top}>
      <h1 className="sr-only">
        Abitare a Lamezia · Vie, sezioni e fogli catastali
      </h1>
      <header className="hm-head">
        <AtlasSwitcher edition="housing" />
        <button className="hm-icon md-back" onClick={() => back()}>
          <ArrowLeft size={16} />
          Zone OMI
        </button>
        <button
          className="hm-icon"
          aria-label="Copia link all’area"
          title="Copia link all’area"
          onClick={share}
        >
          <Copy size={16} />
        </button>
        {copy && (
          <span className="hm-pop" role="status">
            {copy}
          </span>
        )}
      </header>
      <SearchArea s={s} choose={choose} />
      <div className="hm-layout">
        <section className="hm-left">
          <div className="md-scale">
            <div className="hm-group">
              {(Object.keys(labels) as Colour[])
                .filter((k) => !d.bySheet || k !== "homes")
                .map((k) => (
                  <button
                    key={k}
                    onClick={() => paint(k)}
                    aria-pressed={colour === k}
                  >
                    {labels[k]}
                  </button>
                ))}
            </div>
            <label>
              <input
                type="checkbox"
                checked={tile}
                onChange={(e) => streets(e.target.checked)}
              />{" "}
              Stradario OSM
            </label>
          </div>
          <MicroMap
            key={s.layer + "-" + s.id}
            colour={colour}
            s={s}
            select={choose}
            tile={tile}
          />
          <div className="md-legendtext">
            <span className="md-selected">
              {d.road
                ? "Sezioni con civici della via"
                : d.bySheet
                  ? "Foglio selezionato"
                  : "Sezione selezionata"}
            </span>
            <span className="md-border">Confini OMI</span>
            {!!d.markers.length && (
              <span className="md-dot">
                Celle di 50 m con almeno 3 civici della via
              </span>
            )}
          </div>
          <p className="hm-note md-caption">
            {colour === "homes"
              ? "Colori per sezione ISTAT · 2023, almeno 30 abitazioni."
              : "Colori per zona OMI · " +
                short(last) +
                " · punti medi delle quotazioni."}{" "}
            {d.road && "Le sezioni possono estendersi oltre la via."} Seleziona
            un’area per approfondire.
          </p>
        </section>
        <aside className="hm-side md-aside">
          <div className="md-overline">
            <MapPin size={14} />
            {d.bySheet
              ? "Cartografia catastale"
              : d.road
                ? "Strada selezionata"
                : "Sezione di censimento"}
          </div>
          <h2 aria-live="polite">{selection}</h2>
          <div className="md-chips">
            {d.road && (
              <>
                <span>{fmt(d.total)} civici</span>
                <span>
                  {d.ids.length} {d.ids.length === 1 ? "sezione" : "sezioni"}
                </span>
              </>
            )}
            {d.bySheet && <span>{sheets[s.id].nationalId}</span>}
            {!d.bySheet && !d.road && (
              <span>{fmt(sections[s.id].homes)} abitazioni nel 2023</span>
            )}
            <span>
              {d.parts.length} {d.parts.length === 1 ? "zona OMI" : "zone OMI"}
            </span>
          </div>
          <a className="hm-mini-change" href={linkTo(comparison)}>
            <span>
              Variazione in un anno{" "}
              <small>
                {short(last - 2)} → {short(last)} ·{" "}
                {metric === "sale" ? "vendita" : "affitto"}
                <br />
                Stima OMI a civici costanti
              </small>
            </span>
            <b>{result.change != null ? percent(result.change) : "N.d."}</b>
            <ChevronRight size={16} />
          </a>
          {previous && (
            <button
              className="hm-link md-previous"
              onClick={() => choose({ layer: "vie", id: previous })}
            >
              <ArrowLeft size={15} />
              {roadName(previous)}
            </button>
          )}
          {d.road && marketLinks[s.id] && (
            <a
              href={marketLinks[s.id]}
              className="md-external"
              rel="noreferrer"
              target="_blank"
            >
              <span>
                Prezzi richiesti in questa via
                <small>Annunci · Immobiliare.it</small>
              </span>
              <ArrowUpRight size={18} />
            </a>
          )}
          <div>
            <h3>{metric === "sale" ? "Vendite" : "Affitti"} nelle zone OMI</h3>
            <p className="hm-note">
              Abitazioni civili in stato normale · {short(last)}. Gli intervalli
              si riferiscono a ciascuna zona intera.
            </p>
          </div>
          <div className="md-values">
            {d.parts.map((p) => {
              const v = quote(p.zone, last, { ...defaults, metric });
              const change = stats(p.zone, last, last - 10, {
                ...defaults,
                metric,
              }).change;
              return (
                <div key={p.zone}>
                  <div className="md-value-heading">
                    <b>
                      {p.zone} · {title(p.zone)}
                    </b>
                    <small>
                      {d.road
                        ? fmt(p.n) + " civici"
                        : fmt(p.area, 2) + "% dell’area"}
                    </small>
                  </div>
                  {v ? (
                    <>
                      <strong>
                        {fmt(v.lo, 2)} – {fmt(v.hi, 2)}
                      </strong>{" "}
                      <small>
                        {unit(metric)} · sup. {basis(v.basis)}
                      </small>
                      {change != null && (
                        <div className="hm-note">
                          Punto medio {fmt(v.mid, 2)} · {pct(change)} in 5 anni¹
                        </div>
                      )}
                    </>
                  ) : (
                    <span>Quotazione assente</span>
                  )}
                </div>
              );
            })}
          </div>
          <button
            className="md-primary"
            onClick={() =>
              back(
                d.parts.slice(0, 4).map((p) => p.zone),
                metric,
              )
            }
          >
            <Layers3 size={16} />
            {d.parts.length > 4
              ? "Confronta le prime 4 zone"
              : "Andamento delle zone"}{" "}
            <ChevronRight size={16} />
          </button>
          <p className="hm-note">
            ¹ Euro correnti, confini {short(last)}, copertura minima 95%. Stima
            per superficie quando variano i confini.
          </p>
        </aside>
      </div>
      <div className="md-samples">
        <b>Esplora una via</b>
        {examples.map((id) => (
          <button
            key={id}
            aria-pressed={s.id === id}
            onClick={() => choose({ layer: "vie", id })}
          >
            {roadName(id)}
          </button>
        ))}
      </div>
      <StreetTable s={s} choose={choose} />
      <Agreement s={s} />
      <section className="hm-bottom md-table">
        <h2>Dati e limiti della mappa</h2>
        <p>
          Nessuna quotazione è calcolata per singolo foglio, sezione o civico.
        </p>
        <details className="method">
          <summary>Come sono collegati i dati</summary>
          <p>
            Abbiamo collegato {fmt(audit.civicsJoined)} civici a{" "}
            {fmt(audit.roads)} strade o località, {audit.sections} sezioni ISTAT e{" "}
            {audit.zones} zone OMI. Per {audit.roadsMultipleZones} nomi di strada
            compaiono più zone. Il conteggio degli accessi non corrisponde al
            numero di alloggi o di vendite.
          </p>
          <p className="hm-note">
            I pallini sono centri di celle, senza numeri civici. Le sezioni sono
            quelle del 2021. Mostriamo le zone che coprono almeno l’1% di una
            sezione o contengono almeno un suo civico abbinato. I{" "}
            {sheetAudit.count} fogli catastali coprono il{" "}
            {fmt(Number(sheetAudit.omiCoveredPct), 2)}% della superficie OMI e
            possono sovrapporsi. Nessuna quotazione è calcolata per singolo
            foglio, sezione o civico.
          </p>
          <p className="hm-note">
            Le richieste per via si consultano nelle{" "}
            {Object.keys(marketLinks).length} schede esterne individuate. Data e
            campione dipendono dal portale. Per i corrispettivi dichiarati negli
            atti, l’Agenzia consente la ricerca su mappa nell’area riservata.{" "}
            <a
              className="hm-link"
              href="https://servizionline.agenziaentrate.gov.it/pdf/OMI_ConsultazioneValoriImmobiliariDichiarati_GUIDA_AL_SERVIZIO.pdf"
              target="_blank"
              rel="noreferrer"
            >
              Guida alla consultazione ↗
            </a>
          </p>
        </details>
        <div className="hm-pills">
          <button
            onClick={() =>
              saveFile("Lamezia_raccordi.csv", exportText(s), "text/csv")
            }
          >
            <Download size={15} />
            Raccordi CSV
          </button>
          <button
            onClick={() =>
              saveFile(
                "Lamezia_aree.geojson",
                exportGeo(s),
                "application/geo+json",
              )
            }
          >
            <Download size={15} />
            Aree GeoJSON
          </button>
        </div>
        <p className="hm-note">
          Fonti · ISTAT, ANNCSU, Agenzia delle Entrate – OMI e cartografia
          catastale via AgID. Raccordi e semplificazioni di Lumera ·{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            className="hm-link"
          >
            CC BY 4.0
          </a>{" "}
          ·{" "}
          <a
            className="hm-link"
            href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/tree/main/docs/geo/casa/MICRO.md"
          >
            Metodo e verifiche ↗
          </a>
        </p>
      </section>
    </div>
  );
}
