import { zonaCitta, zonaDiSezione, zoneInOrdine } from "@/lib/zoneCitta";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { ArchivePlaces } from "@/components/ArchivePlaces";
import { useCallback, useEffect, useState } from "react";
import { useSearch } from "wouter";
import { Bike, Timer, Mountain, TriangleAlert, Undo2 } from "lucide-react";
import { AtlasSwitcher } from "@/components/atlas/AtlasShell";
import { BikeMap } from "@/components/ciclabilita/BikeMap";
import {
  AccessPanel,
  GradePanel,
  IncidentPanel,
  NetworkPanel,
} from "@/components/ciclabilita/Panels";
import {
  type Data,
  type Mode,
  type Category,
  type Service,
  fetchData,
  base,
  services,
  categories,
  modes,
  ink,
  timeColors,
  gradeColors,
  mapInk,
  incidentColors,
  segmentName,
} from "@/components/ciclabilita/model";
import "./ciclabilita.css";

const icons = {
  rete: Bike,
  pendenze: Mountain,
  accesso: Timer,
  incidenti: TriangleAlert,
};
function update(values: Record<string, string>) {
  const url = new URL(window.location.href);
  for (const [k, v] of Object.entries(values)) {
    if (v) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
  }
  window.history.replaceState(window.history.state, "", url);
}
function options<T extends string>(labels: Record<T, string>) {
  return (Object.keys(labels) as T[]).map((k) => (
    <option key={k} value={k}>
      {labels[k]}
    </option>
  ));
}
function legend(labels: string[], colors: string[]) {
  return labels.map((label, i) => (
    <span key={label}>
      <i style={{ backgroundColor: colors[i] }} />
      {label}
    </span>
  ));
}
function Legend({
  mode,
  minutes,
  onlyTracks,
  selectedColor,
}: {
  mode: Mode;
  minutes: number;
  onlyTracks: boolean;
  selectedColor?: string;
}) {
  return (
    <div className="bike-legend" aria-label="Legenda">
      {onlyTracks && legend(["Piste mappate"], [ink.pista_mappata_osm])}
      {mode === "rete" &&
        !onlyTracks &&
        legend(
          ["Piste mappate", "Progetti", "Ipotesi", "Da verificare"],
          [
            ink.pista_mappata_osm,
            ink.progetto_ricostruito_indicativo,
            ink.ipotesi_di_studio,
            ink.area_da_verificare,
          ],
        )}
      {mode === "pendenze" &&
        legend(
          ["Fino al 3%", "Oltre 3–5%", "Oltre 5–8%", "Oltre 8%"],
          gradeColors,
        )}
      {mode === "incidenti" &&
        legend(["0 con lesioni", "1–2", "3 o più"], incidentColors)}
      {mode === "incidenti" &&
        selectedColor &&
        legend(["Tracciato"], [selectedColor])}
      {mode === "accesso" && (
        <>
          {legend(
            ["≤ 5 min", "6–10", "11–15"].slice(0, minutes / 5),
            timeColors,
          )}
          {legend(
            ["Oltre " + minutes, "Senza stima", "Servizio"],
            [timeColors[3], timeColors[4], mapInk.service],
          )}
        </>
      )}
    </div>
  );
}
function Notes() {
  return (
    <details className="bike-notes">
      <summary>Fonti, metodo e dati da scaricare</summary>
      <div>
        <section>
          <h3>Rete e progetti</h3>
          <p>
            Estratto{" "}
            <a href="https://download.geofabrik.de/europe/italy/sud.html">
              Geofabrik Sud
            </a>{" "}
            del 17 dicembre 2026. ©{" "}
            <a href="https://www.openstreetmap.org/copyright">
              OpenStreetMap contributors · ODbL
            </a>
            . Solo le geometrie classificate come <code>highway=cycleway</code>{" "}
            concorrono al totale.
          </p>
          <p>
            Le linee dei progetti seguono gli assi riconoscibili nelle{" "}
            <a href="https://www.lametino.it/ultimora/lamezia-dalla-regione-4-milioni-per-nuovi-percorsi-ciclopedonali.html">
              descrizioni pubbliche
            </a>
            . Il tratto P3 si ferma prima dell’aeroporto. Il{" "}
            <a href="https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/3289">
              PINQuA
            </a>{" "}
            resta distinto e non viene contato fra le opere realizzate.
          </p>
          <a download href={base + "rete.geojson"}>
            Rete, ipotesi e fonti · GeoJSON
          </a>
        </section>
        <section>
          <h3>Quote e percorrenza</h3>
          <p>
            Elaborazione su Tarquini e altri,{" "}
            <a href="https://doi.org/10.13127/tinitaly/1.1">
              TINITALY 1.1, INGV
            </a>
            , 2023, CC BY 4.0. Modello del terreno a 10 m. Le pendenze sono
            indicative e non certificano la fattibilità.
          </p>
          <p>
            La simulazione segue strade ordinarie e ciclabili, sensi unici e
            divieti mappati. Esclude autostrade e assi veloci. Velocità di base
            di 15 km/h, con 2,4 secondi aggiuntivi per metro di salita e nessun
            bonus in discesa. I tempi ignorano attese, traffico e interruzioni
            temporanee.
          </p>
          <a download href={base + "pendenze.json"}>
            Pendenze · JSON
          </a>
        </section>
        <section>
          <h3>Servizi e popolazione</h3>
          <p>
            <a href="https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/">
              Sezioni ISTAT 2021
            </a>{" "}
            e{" "}
            <a href="https://www.istat.it/notizia/dati-per-sezioni-di-censimento/">
              residenti 2023
            </a>
            , CC BY 4.0. Un punto interno rappresenta l’intera sezione. La stima
            è meno precisa nelle sezioni estese.
          </p>
          <p>
            Tempo minimo verso una struttura OSM della categoria scelta. I
            raccordi a piedi sono stimati in linea d’aria a 4 km/h, fino a 300
            m. Ingressi, barriere e accessibilità dei servizi richiedono
            verifica. Scuole e sport coprono solo le strutture mappate con nome.
          </p>
          <a download href={base + "accesso.json"}>
            Sezioni e tempi · JSON
          </a>
        </section>
        <section>
          <h3>Incidenti con lesioni</h3>
          <p>
            <a href="https://lis.aci.it/">ACI LIS</a>, rilevazione ISTAT-ACI
            2023–2025. Solo chilometri interi nel confine comunale sui tre assi
            esaminati. I conteggi comprendono ogni tipo di veicolo e non
            misurano il rischio per transito.
          </p>
          <p>
            La fascia di 50 m serve a individuare punti da verificare. Lo stesso
            chilometro può comparire in più schede. Nessun dato su singole
            persone coinvolte.
          </p>
          <a href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/geo/ciclabilita.md">
            Metodo e riproducibilità
          </a>
        </section>
      </div>
    </details>
  );
}
function Explorer({ data }: { data: Data }) {
  const params = new URLSearchParams(useSearch());
  const rawMode = params.get("vista") as Mode;
  const mode: Mode = Object.hasOwn(modes, rawMode) ? rawMode : "rete";
  const rawService = params.get("servizio") as Service;
  const service: Service = Object.hasOwn(services, rawService)
    ? rawService
    : "station";
  const minutes =
    [5, 10, 15].find((v) => v === Number(params.get("minuti"))) ?? 15;
  const active = data.access.sections.find(
    (s) => s.id === params.get("sezione"),
  );
  const zone = active
    ? zonaDiSezione(active.id)
    : zonaCitta(params.get("zona"));
  const streets = [...new Set(data.grades.map(([s]) => s))];
  const street = streets.find((s) => s === params.get("via")) || "";
  const { features } = data.network;
  const routes = features.filter(
    (f) => mode !== "incidenti" || f.geometry.type === "LineString",
  );
  const onlyTracks = mode === "rete" && params.get("traccia") === "piste";
  const selected = routes.find((f) => f.id === params.get("traccia"));
  const segment = data.comparison.segments.findIndex(
    (s, i) => !selected && String(i) === params.get("km"),
  );
  const year =
    ["2023", "2024", "2025"].find((y) => y === params.get("anno")) || "tutti";
  const choose = useCallback(
    (id: string) => update({ traccia: id, km: "" }),
    [],
  );
  const setStreet = useCallback((via: string) => update({ via }), []);
  const setZone = useCallback(
    (zona: string) => update({ zona, sezione: "" }),
    [],
  );
  // Sulla mappa il primo tocco sceglie la zona, il secondo la sezione.
  const setSection = useCallback(
    (sezione: string) => {
      const next = zonaDiSezione(sezione);
      if (next && next.id !== zone?.id) setZone(next.id);
      else update({ sezione, zona: next?.id ?? "" });
    },
    [zone?.id, setZone],
  );
  const setSegment = useCallback(
    (i: number) => update({ km: i < 0 ? "" : String(i), traccia: "" }),
    [],
  );
  const change = (vista: Mode) =>
    update({
      vista,
      km: "",
      traccia:
        mode === "rete" || mode === "incidenti" ? selected?.id || "" : "",
    });
  const reset = () =>
    update({
      traccia: "",
      km: "",
      via: "",
      sezione: "",
      zona: "",
      anno: "",
      minuti: "",
      servizio: "",
    });
  const help = {
    rete: onlyTracks
      ? "Sono visibili solo le piste censite in OpenStreetMap. Apertura e continuità richiedono un sopralluogo."
      : "Le linee tratteggiate mostrano progetti e ipotesi. Prima di pedalare verifica accessi e segnaletica.",
    pendenze:
      "Stima del terreno lungo le strade mappate. I colori indicano la pendenza in entrambi i sensi.",
    accesso:
      "Tempi simulati verso i servizi anche su strade aperte al traffico. Ogni zona somma le sue sezioni, ognuna con un solo punto di partenza.",
    incidenti:
      "Copertura parziale. I dati riguardano tutti gli utenti della strada e l’intero chilometro, anche quando il tracciato passa solo nelle vicinanze.",
  };
  return (
    <>
      <div className="bike-header">
        <AtlasSwitcher edition="bike" />
        <div className="bike-tabs" role="group" aria-label="Vista della mappa">
          {(Object.keys(modes) as Mode[]).map((k) => {
            const Icon = icons[k];
            return (
              <button
                key={k}
                aria-pressed={mode === k}
                onClick={() => change(k)}
              >
                <Icon aria-hidden size={17} />
                {modes[k]}
              </button>
            );
          })}
        </div>
      </div>
      <div className="bike-grid">
        <div className="bike-controls">
          {(mode === "rete" || mode === "incidenti") && (
            <label>
              Tracciato
              <select
                value={onlyTracks ? "piste" : selected?.id || ""}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="">
                  {mode === "rete" ? "Tutta la rete" : "Tutti i tratti ACI"}
                </option>
                {mode === "rete" && (
                  <option value="piste">Solo piste mappate</option>
                )}
                {(
                  [
                    "esempio_su_piste_osm",
                    "progetto_ricostruito_indicativo",
                    "ipotesi_di_studio",
                    "area_da_verificare",
                    "pista_mappata_osm",
                  ] as Category[]
                ).map((cat) => {
                  const group = routes.filter(
                    (f) => f.properties.categoria === cat,
                  );
                  return group.length ? (
                    <optgroup key={cat} label={categories[cat]}>
                      {group.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.id} · {f.properties.nome}
                        </option>
                      ))}
                    </optgroup>
                  ) : null;
                })}
              </select>
            </label>
          )}
          {mode === "accesso" && (
            <>
              <label>
                Destinazione
                <select
                  value={service}
                  onChange={(e) => update({ servizio: e.target.value })}
                >
                  {options(services)}
                </select>
              </label>
              <label>
                Tempo
                <select
                  value={minutes}
                  onChange={(e) => update({ minuti: e.target.value })}
                >
                  {[5, 10, 15].map((t) => (
                    <option key={t} value={t}>
                      {t} min
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Zona
                <select
                  value={zone?.id || ""}
                  onChange={(e) => setZone(e.target.value)}
                >
                  <option value="">Tutta la città</option>
                  {zoneInOrdine.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.nome}
                    </option>
                  ))}
                </select>
              </label>
              {zone && (
                <label>
                  Sezione ISTAT
                  <select
                    value={active?.id || ""}
                    onChange={(e) =>
                      update({ sezione: e.target.value, zona: zone.id })
                    }
                  >
                    <option value="">Tutta la zona</option>
                    {data.access.sections
                      .filter((s) => zonaDiSezione(s.id) === zone)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {Number(s.id.slice(6))}
                        </option>
                      ))}
                  </select>
                </label>
              )}
            </>
          )}
          {mode === "incidenti" && (
            <>
              <label>
                Anno
                <select
                  value={year}
                  onChange={(e) => update({ anno: e.target.value })}
                >
                  <option value="tutti">2023–25</option>
                  {["2023", "2024", "2025"].map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </label>
              <label>
                Chilometro ACI
                <select
                  value={segment}
                  onChange={(e) => setSegment(+e.target.value)}
                >
                  <option value={-1}>{selected ? "Confronto" : "Tutti"}</option>
                  {data.comparison.segments.map((s, i) => (
                    <option value={i} key={i}>
                      {segmentName(s)}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          {mode === "pendenze" && (
            <label>
              Strada
              <select
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              >
                <option value="">Tutte le strade</option>
                {streets.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          )}
          <button
            className="bike-clear"
            onClick={reset}
            title="Azzera filtri"
            aria-label="Azzera filtri"
          >
            <Undo2 size={17} />
          </button>
        </div>
        {mode === "rete" && selected && (
          <ArchivePlaces archive="percorsi" id={selected.id} />
        )}
        <div className="bike-visual">
          <BikeMap
            data={data}
            mode={mode}
            onlyTracks={onlyTracks}
            selected={selected}
            street={street}
            segment={segment}
            minutes={minutes}
            service={service}
            section={active?.id || ""}
            zone={zone?.id || ""}
            year={year}
            choose={choose}
            setStreet={setStreet}
            setSection={setSection}
            setSegment={setSegment}
          />
          <Legend
            mode={mode}
            minutes={minutes}
            onlyTracks={onlyTracks}
            selectedColor={
              selected ? ink[selected.properties.categoria] : undefined
            }
          />
        </div>
        <aside
          key={[mode, selected?.id, segment, street].join("/")}
          className="bike-panel"
          aria-label="Risultati della mappa"
        >
          {mode === "rete" && (
            <NetworkPanel
              data={data}
              selected={selected}
              choose={choose}
              compare={() => change("incidenti")}
            />
          )}
          {mode === "pendenze" && (
            <GradePanel data={data} street={street} select={setStreet} />
          )}
          {mode === "accesso" && (
            <AccessPanel
              data={data}
              service={service}
              minutes={minutes}
              active={active}
              zone={zone}
              selectZone={setZone}
              select={(servizio) => update({ servizio })}
            />
          )}
          {mode === "incidenti" && (
            <IncidentPanel
              data={data}
              route={selected}
              index={segment}
              year={year}
              choose={choose}
              pick={setSegment}
            />
          )}
        </aside>
        <p className="bike-warning">{help[mode]}</p>
      </div>
      <Notes />
    </>
  );
}
export function LameziaCiclabile() {
  const [data, setData] = useState<Data>();
  const [failed, fail] = useState(false);
  const [retry, again] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    fetchData(ctrl.signal)
      .then((result) => {
        if (!ctrl.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) fail(true);
      });
    return () => ctrl.abort();
  }, [retry]);
  return (
    <div className="atlas-explorer bike-atlas">
      <h1 className="sr-only">Lamezia ciclabile · Atlante della mobilità</h1>
      {data ? (
        <Explorer data={data} />
      ) : failed ? (
        <div role="alert">
          Dati della mappa non disponibili.{" "}
          <button
            className="bike-link"
            onClick={() => {
              fail(false);
              again((i) => i + 1);
            }}
          >
            Riprova
          </button>
        </div>
      ) : (
        <ListSkeleton label="Caricamento della rete ciclabile…" rows={6} />
      )}
    </div>
  );
}
