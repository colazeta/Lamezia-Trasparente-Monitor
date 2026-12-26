import { useState, type ComponentProps, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
} from "react-leaflet";
import type { LatLngTuple } from "leaflet";
import "leaflet/dist/leaflet.css";
import { MunicipalSoil } from "../MunicipalSoil";
import coast from "./costa.json";
import olives from "./oliveti.json";
import earthquake from "./sisma.json";
import commuting from "./pendolari.json";
import schools from "./scuole.json";
import barriers from "./barriere.json";
import waste from "./rifiuti.json";
import bathing from "./balneazione.json";
import archaeology from "./archeologia.json";
import boundary from "../../../../../../data/processed/territorio/lamezia_confine_comunale.geojson?raw";
import "./changes.css";

const municipalArea = JSON.parse(boundary);

const format = (n: number, precision = 0) =>
  n.toLocaleString("it-IT", {
    useGrouping: "always",
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
const sum = <T,>(rows: T[], measure: (x: T) => number) =>
  rows.reduce((total, row) => total + measure(row), 0);
const route = "/atlante-territoriale?tema=territorio";
const paths = [
  ["costa", "Linea di costa"],
  ["oliveti", "Oliveti"],
  ["suolo", "Consumo di suolo"],
  ["pendolari", "Pendolarismo"],
  ["scuole", "Scuole"],
  ["rifiuti", "Rifiuti"],
  ["balneazione", "Balneazione"],
  ["sisma", "Terremoto del 1638"],
  ["archeologia", "Archeologia"],
] as const;
type Key = (typeof paths)[number][0];
const clc: Record<string, string> = {
  "112": "Tessuto urbano discontinuo",
  "121": "Industria e commercio",
  "131": "Aree estrattive",
  "133": "Cantieri",
  "211": "Seminativi non irrigui",
  "223": "Oliveti",
  "242": "Colture complesse",
  "243": "Colture e spazi naturali",
};
const colors: Record<string, string> = {
  Erosione: "hsl(var(--destructive))",
  Avanzamento: "hsl(var(--success))",
  Stabilità: "hsl(var(--primary))",
  "Nessuna informazione": "hsl(var(--muted-foreground))",
  "Riva 2006": "hsl(var(--foreground))",
};

function Chart({
  labels,
  rows,
}: {
  labels: string[];
  rows: (string | number)[][];
}) {
  return (
    <div className="tc-scroll">
      <table>
        <thead>
          <tr>
            {labels.map((x) => (
              <th key={x} scope="col">
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) =>
                j ? (
                  <td key={j}>{v}</td>
                ) : (
                  <th key={j} scope="row">
                    {v}
                  </th>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function DataMap({
  bounds,
  children,
  label,
}: {
  bounds: [LatLngTuple, LatLngTuple];
  children: ReactNode;
  label: string;
}) {
  return (
    <div role="region" aria-label={label} className="tc-map">
      <MapContainer
        bounds={bounds}
        boundsOptions={{ padding: [18, 18] }}
        scrollWheelZoom={false}
        style={{ height: "100%" }}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={18}
          attribution='<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>'
        />
        <GeoJSON
          data={municipalArea}
          interactive={false}
          style={{
            color: "hsl(var(--muted-foreground))",
            weight: 1.2,
            fillColor: "hsl(var(--chart-3))",
            fillOpacity: 0.19,
          }}
        />
        {children}
      </MapContainer>
    </div>
  );
}
function Sources({
  snapshot,
  links,
  children,
}: {
  snapshot:
    | typeof coast
    | typeof olives
    | typeof earthquake
    | typeof commuting
    | typeof schools
    | typeof waste
    | typeof bathing
    | typeof archaeology;
  links: [string, string][];
  children: ReactNode;
}) {
  const requested = new URLSearchParams(useSearch()).get("fonte");
  const key = paths.find(([id]) => id === requested)?.[0] ?? "costa";
  return (
    <footer>
      <p>{children}</p>
      <small>
        Estratto del {snapshot.acquired.split("-").reverse().join("/")}
      </small>
      <div className="tc-links">
        {links.map(([name, url]) => (
          <a key={url} href={url}>
            {name}
            <ArrowUpRight size={14} aria-hidden />
          </a>
        ))}
        <a
          download={"lamezia-" + key + ".json"}
          href={
            "data:application/json;charset=utf-8," +
            encodeURIComponent(JSON.stringify(snapshot))
          }
        >
          <Download size={15} aria-hidden />
          Dati e fonti · JSON
        </a>
      </div>
    </footer>
  );
}
function Coast() {
  const [old, showOld] = useState(true);
  const [recent, showRecent] = useState(true);
  const lines = coast.data.filter((r) => r.year === 2020);
  return (
    <>
      <h2>Due rive a confronto</h2>
      <p>
        Tratti di costa bassa nel comune. Ingrandisci la mappa per distinguere
        le due linee.
      </p>
      <div className="tc-keys">
        <label>
          <input
            type="checkbox"
            checked={old}
            disabled={!recent}
            onChange={() => showOld(!old)}
          />{" "}
          2006 · tratteggio
        </label>
        <label>
          <input
            type="checkbox"
            checked={recent}
            disabled={!old}
            onChange={() => showRecent(!recent)}
          />{" "}
          2020 · variazione dal 2006
        </label>
      </div>
      <DataMap
        bounds={[
          [38.848, 16.214],
          [38.927, 16.224],
        ]}
        label="Rive del 2006 e 2020"
      >
        {[...coast.data].reverse().map(
          (r, i) =>
            (r.year === 2006 ? old : recent) && (
              <Polyline
                key={i}
                positions={r.points as LatLngTuple[]}
                pathOptions={{
                  color: colors[r.kind],
                  weight: r.year === 2006 ? 3 : 6,
                  dashArray: r.year === 2006 ? "6 6" : undefined,
                }}
              >
                <Tooltip>
                  {r.year} · {r.kind}
                </Tooltip>
              </Polyline>
            ),
        )}
      </DataMap>
      <div className="tc-keys">
        {Object.entries(colors)
          .slice(0, 4)
          .map(([name, color]) => (
            <span key={name}>
              <i style={{ background: color }} />
              {name} · {lines.filter((r) => r.kind === name).length}
            </span>
          ))}
      </div>
      <p>
        Il numero indica segmenti di diversa lunghezza. La classificazione ISPRA
        riguarda il periodo 2006–2020.
      </p>
      <Sources
        snapshot={coast}
        links={[
          ["Riva 2006", coast.sources[0].url.split("/query")[0]],
          ["Dinamica litoranea", coast.sources[1].url.split("/query")[0]],
        ]}
      >
        ISPRA · Assetto costiero. Sono esclusi porti, sponde fluviali e raccordi
        alle foci.
      </Sources>
    </>
  );
}
function Olives() {
  const [period, choose] = useState("");
  const rows = olives.data.filter((r) => !period || r.period === period);
  const total = (from: boolean) =>
    format(
      sum(
        rows.filter((r) => (r.before === "223") === from),
        (r) => r.ha,
      ),
      2,
    );
  return (
    <>
      <h2>Dove cambiano gli oliveti</h2>
      <label>
        Intervallo{" "}
        <select value={period} onChange={(e) => choose(e.target.value)}>
          <option value="">1990–2018 · tutti</option>
          {["1990–2000", "2000–2006", "2006–2012", "2012–2018"].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
      <div className="tc-keys">
        <span>
          <i style={{ background: "hsl(var(--chart-2))" }} />
          Da oliveto · {total(true)} ha
        </span>
        <span>
          <i style={{ background: "hsl(var(--success))" }} />A oliveto ·{" "}
          {total(false)} ha
        </span>
      </div>
      <p>
        Cambiamenti CORINE da 5 ettari prima del ritaglio comunale. La stessa
        area può cambiare più volte.
      </p>
      <DataMap
        bounds={[
          [38.847, 16.211],
          [39.025, 16.37],
        ]}
        label="Cambiamenti degli oliveti"
      >
        {rows.map((r) => (
          <GeoJSON
            key={r.period + r.ha}
            data={r.geometry as ComponentProps<typeof GeoJSON>["data"]}
            style={{
              color:
                r.before === "223"
                  ? "hsl(var(--chart-2))"
                  : "hsl(var(--success))",
              weight: 2,
              fillOpacity: 0.65,
            }}
          >
            <Popup>
              {r.period} · {clc[r.before]} → {clc[r.after]} · {format(r.ha, 2)}{" "}
              ha
            </Popup>
          </GeoJSON>
        ))}
      </DataMap>
      {rows.length ? (
        <Chart
          labels={["Periodo", "Da", "A", "Ettari"]}
          rows={rows.map((r) => [
            r.period,
            clc[r.before],
            clc[r.after],
            format(r.ha, 2),
          ])}
        />
      ) : (
        <p>Nessun passaggio rilevato a questa scala nel periodo selezionato.</p>
      )}
      <Sources
        snapshot={olives}
        links={[
          ["Strati ISPRA", olives.sources[0].url.split("/0/query")[0]],
          [
            "Classe 223",
            "https://land.copernicus.eu/content/corine-land-cover-nomenclature-guidelines/html/index-clc-223.html",
          ],
          ["Condizioni", "https://land.copernicus.eu/en/data-policy"],
        ]}
      >
        Elaborazione su Copernicus Land Monitoring Service · CORINE Land Cover
        Change, distribuito da ISPRA. Superfici stimate.
      </Sources>
    </>
  );
}
function Work() {
  const [query, search] = useState("");
  const flows = commuting.data.filter((r) => r.code !== "079160");
  const internal = commuting.data.find((r) => r.code === "079160")!;
  const rows = flows
    .filter((r) =>
      (r.name + " " + r.code)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => b.incoming + b.outgoing - a.incoming - a.outgoing);
  return (
    <>
      <h2>Chi si sposta per lavoro</h2>
      <p>
        ISTAT 2021 · Occupati che raggiungono la sede abituale almeno tre giorni
        a settimana con rientro giornaliero.
      </p>
      <div className="tc-stats">
        {[
          ["Entrano", sum(flows, (r) => r.incoming)],
          ["Escono", sum(flows, (r) => r.outgoing)],
          ["Restano in città", internal.internal],
        ].map(([k, v]) => (
          <div key={k}>
            <strong>{format(Number(v))}</strong>
            {k}
          </div>
        ))}
      </div>
      <label>
        Cerca un comune{" "}
        <input
          type="search"
          placeholder="Nome o codice ISTAT"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <p>
        Le colonne indicano le persone che arrivano a Lamezia e quelle che
        partono da Lamezia.
      </p>
      {rows.length ? (
        <Chart
          labels={["Comune", "Entrano", "Escono"]}
          rows={rows.map((r) => [
            r.name,
            format(r.incoming),
            format(r.outgoing),
          ])}
        />
      ) : (
        <p>Nessun comune corrispondente nella matrice.</p>
      )}
      <Sources
        snapshot={commuting}
        links={[
          [
            "Matrice e metodo",
            "https://www.istat.it/notizia/matrice-di-pendolarismo-per-lavoro/",
          ],
          ["Archivio ZIP", commuting.sources[0].url],
        ]}
      >
        ISTAT · Censimento 2021. Lo zero indica l’assenza di un flusso
        pubblicato in quella direzione.
      </Sources>
    </>
  );
}
type Facilities = {
  year: string;
  buildings: number;
  yes: number;
  no: number;
  unknown: number;
  missing: number;
  conflicting: number;
};
function FacilitiesPanel({ data }: { data: Facilities | null }) {
  if (!data)
    return (
      <p>
        Le schede ministeriali sulle barriere sono da verificare. L’indirizzo da
        solo non certifica l’accessibilità.
      </p>
    );
  return (
    <>
      <p>
        {data.year.slice(0, 4)}/{data.year.slice(4)} · In{" "}
        <strong>
          {data.yes} edifici su {data.buildings}
        </strong>{" "}
        sono dichiarati accorgimenti per superare le barriere.
      </p>
      <p>
        La dichiarazione non certifica la piena accessibilità. «Non definito»
        non significa «assente».
      </p>
      <Chart
        labels={["Accorgimenti per le barriere", "Edifici"]}
        rows={[
          ["Presenti", data.yes],
          ["Assenti", data.no],
          ["Non definiti", data.unknown],
          ["Scheda mancante", data.missing],
          ["Risposte discordanti", data.conflicting],
        ]}
      />
      <a
        className="text-sm underline"
        download="lamezia-edifici.json"
        href={
          "data:application/json;charset=utf-8," +
          encodeURIComponent(JSON.stringify(barriers))
        }
      >
        MIM · Dati e fonti degli edifici · JSON
      </a>
    </>
  );
}
function Schools() {
  const [q, set] = useState("");
  const rows = schools.data.rows.filter((r) =>
    [r.code, r.name, r.address, r.kind]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <h2>Le scuole statali</h2>
      <h3>Barriere architettoniche</h3>
      <FacilitiesPanel data={barriers.data} />
      <h3>Indirizzi delle scuole</h3>
      <p>
        {schools.data.year} · {schools.data.rows.length} codici scolastici. Più
        scuole possono condividere un edificio.
      </p>
      <label>
        Cerca una scuola{" "}
        <input
          type="search"
          value={q}
          placeholder="Nome, codice o via"
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {rows.length ? (
        <Chart
          labels={["Scuola", "Indirizzo", "Codice"]}
          rows={rows.map((r) => [
            r.name + " · " + r.kind,
            r.address || "—",
            r.code,
          ])}
        />
      ) : (
        <p>Nessuna corrispondenza.</p>
      )}
      <Sources
        snapshot={schools}
        links={[
          ["Anagrafe", schools.sources[0].url],
          [
            "Edifici",
            "https://dati.istruzione.it/opendata/opendata/catalog/EDIANAGRAFESTA2021",
          ],
          [
            "Barriere",
            "https://dati.istruzione.it/opendata/opendata/catalog/EDISUPBARARCSTA2021",
          ],
          [
            "Copie CSV · Italienation",
            "https://github.com/Eugenix94/Italienation/tree/47b9fed5f9f92cb0f24b1943f0f66af3aa92f110/local_data/MinIstruzione/Edifici",
          ],
          ["Attribuzione", "https://cruscotto-italia.dati.gov.it/LICENSE.txt"],
        ]}
      >
        Indirizzi da Cruscotto Italia su dati MIUR · CC BY 4.0. Edifici da due
        archivi MIM del 6 agosto 2025.
      </Sources>
    </>
  );
}
function Waste() {
  return (
    <>
      <h2>Rifiuti e costo del servizio</h2>
      <p>
        Serie comunale. Il costo annuo per residente include anche le utenze non
        domestiche e differisce dalla TARI individuale.
      </p>
      <Chart
        labels={["Anno", "Totale (t)", "Differenziata", "€/ab."]}
        rows={waste.data.map((r) => [
          r.year,
          format(r.total, 1),
          format(r.share, 2) + "%",
          r.cost === null ? "—" : format(r.cost, 2),
        ])}
      />
      <p>
        Trattino per costi non pubblicati. Nel 2012 le due serie riportano
        popolazioni diverse.
      </p>
      <Sources
        snapshot={waste}
        links={[
          ["Produzione", waste.sources[0].url],
          ["Costi", waste.sources[1].url],
          [
            "Metodo",
            "https://www.catasto-rifiuti.isprambiente.it/index.php?pg=metodoru",
          ],
        ]}
      >
        ISPRA · Catasto nazionale rifiuti. Le variazioni richiedono riscontro
        nei consuntivi.
      </Sources>
    </>
  );
}
function History() {
  return (
    <>
      <h2>27 marzo 1638</h2>
      <p>
        Quattro località storiche. L’intensità MCS descrive gli effetti locali
        del terremoto. I punti rappresentano gli abitati.
      </p>
      <DataMap
        label="Intensità nelle località storiche"
        bounds={[
          [38.915, 16.24],
          [38.98, 16.36],
        ]}
      >
        {earthquake.data.map((r) => (
          <CircleMarker
            key={r.id}
            center={[r.lat, r.lon]}
            radius={9}
            pathOptions={{
              color: "hsl(var(--foreground))",
              fillColor: "hsl(var(--chart-2))",
              fillOpacity: 1,
            }}
          >
            <Tooltip
              direction={r.id === "IT_64844" ? "top" : "bottom"}
              offset={[0, r.id === "IT_64844" ? -5 : 5]}
              permanent
            >
              {r.id === "IT_64844" ? "Nicastro" : r.name} · {r.mcs}
            </Tooltip>
          </CircleMarker>
        ))}
      </DataMap>
      <Chart
        labels={["Località", "Intensità MCS"]}
        rows={earthquake.data.map((r) => [r.name, r.mcs])}
      />
      <Sources
        snapshot={earthquake}
        links={[
          ["Evento", earthquake.sources[0].url],
          [
            "DBMI15",
            "https://emidius.mi.ingv.it/CPTI15-DBMI15/download_DBMI15.htm",
          ],
        ]}
      >
        INGV · CC BY 4.0. Locati M., Camassi R., Rovida A., Ercolani E.,
        Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A.,
        Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico
        Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di
        Geofisica e Vulcanologia (INGV). https://doi.org/10.13127/dbmi/dbmi15.4
      </Sources>
    </>
  );
}
function Archaeology() {
  return (
    <>
      <h2>Le tracce archeologiche</h2>
      <p>
        {sum(archaeology.data, (r) => r.count)} schede associate a Lamezia
        Terme. Più schede possono riguardare uno stesso sito.
      </p>
      <Chart
        labels={["Categoria del catalogo", "Schede"]}
        rows={archaeology.data.map((r) => [r.category, r.count])}
      />
      <p>
        La distribuzione dipende dalle indagini e dalla documentazione
        disponibile. Le posizioni dei ritrovamenti sono omesse.
      </p>
      <Sources
        snapshot={archaeology}
        links={[
          ["Geoportale", "https://gna.cultura.gov.it/download.html"],
          ["Attribuzione", "https://gna.cultura.gov.it/disclaimer.html"],
        ]}
      >
        Ministero della Cultura · Geoportale nazionale per l’archeologia, schede
        MOSI · CC BY 4.0.
      </Sources>
    </>
  );
}
function Water() {
  return (
    <>
      <h2>La qualità delle acque</h2>
      <p>
        La classe di ciascun tratto sintetizza quattro stagioni. Per i divieti
        in vigore consulta il Portale Acque.
      </p>
      <Chart
        labels={["Classificazione", "Tratti eccellenti", "Metri monitorati"]}
        rows={bathing.data.map((r) => [
          r.year,
          r.excellent + " su 9",
          format(r.metres),
        ])}
      />
      <Sources
        snapshot={bathing}
        links={[
          [
            "ARPACAL 2023",
            "https://www.arpacal.it/allegati/Classificazione__acque_di_balneazione2023.pdf#page=16",
          ],
          [
            "ARPACAL 2025",
            "https://www.arpacal.it/allegati/report%20balneazione%20con%20elenco%20classificazione%20delle%20acque%20di%20balneazione%202025.pdf#page=42",
          ],
          [
            "Portale Acque",
            "https://www.portaleacque.salute.gov.it/PortaleAcquePubblico/mappa?lang=it",
          ],
        ]}
      >
        Sintesi comunale da ARPACAL. Gli elenchi e gli esiti puntuali restano
        alla fonte.
      </Sources>
    </>
  );
}
const panels: Record<Key, () => ReactNode> = {
  costa: Coast,
  oliveti: Olives,
  suolo: MunicipalSoil,
  pendolari: Work,
  scuole: Schools,
  rifiuti: Waste,
  balneazione: Water,
  sisma: History,
  archeologia: Archaeology,
};
export default function Explorer() {
  const [, go] = useLocation();
  const requested = new URLSearchParams(useSearch()).get("fonte");
  const current = paths.find(([id]) => id === requested)?.[0] ?? "costa";
  const Panel = panels[current];
  return (
    <div className="tc mx-auto max-w-6xl px-4 py-6 sm:px-8">
      <Link
        href="/atlante-territoriale"
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
      >
        <ArrowLeft size={16} aria-hidden />
        Atlante territoriale
      </Link>
      <h1 className="my-5 font-display text-3xl font-bold tracking-tight sm:text-5xl">
        Come cambia Lamezia
      </h1>
      <div className="grid gap-5 md:grid-cols-[14rem_minmax(0,1fr)]">
        <nav className="hidden md:block" aria-label="Dati territoriali">
          {paths.map(([id, name]) => (
            <Link
              aria-current={current === id ? "page" : undefined}
              key={id}
              href={route + "&fonte=" + id}
            >
              {name}
            </Link>
          ))}
        </nav>
        <select
          className="md:hidden"
          aria-label="Dati territoriali"
          value={current}
          onChange={(e) => go(route + "&fonte=" + e.target.value)}
        >
          {paths.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <section className="min-w-0" aria-label="Dati del territorio">
          <Panel />
        </section>
      </div>
    </div>
  );
}
