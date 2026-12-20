import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { QueryClient, useQuery } from "@tanstack/react-query";
import {
  Bike,
  BookOpen,
  House,
  Route,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  getSectionId,
  getSectionPublicLabel,
  type AtlanteFeature,
} from "@/data/atlanteTerritoriale";
import { withPublicBasePath } from "@/lib/publicBasePath";
import {
  accessRows,
  attention,
  censusTotals,
  nearbyRoads,
  services,
  validContext,
  type Context,
  type Road,
} from "@/lib/spatial/zoneProfile";
import { locality } from "./AtlasSearch";
import { themesHref, type useCivicLayer } from "./CivicMapLayer";

const cache = new QueryClient();
const url = withPublicBasePath("/data/contesto-zone.json");
async function fetchContext(): Promise<Context> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Contesto non disponibile");
  const data = await response.json();
  if (!validContext(data)) throw new Error("Edizione non valida");
  return data;
}

const n = (v: number) => v.toLocaleString("it-IT");
const hint = "mt-2 text-xs leading-5 text-muted-foreground";
const link =
  "mt-2 inline-flex items-center min-h-9 text-xs font-semibold text-primary underline underline-offset-4";

function Card({
  icon: Icon,
  title,
  children,
  wide = false,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <section
      className={
        "min-w-0 rounded-2xl border border-border bg-card p-4 " +
        (wide ? "sm:col-span-2" : "")
      }
    >
      <h3 className="mb-3 flex items-center gap-2 font-semibold">
        <Icon size={18} className="shrink-0 text-primary" aria-hidden />
        {title}
      </h3>
      {children}
    </section>
  );
}

function Figure({
  rows,
  id,
  label,
  large = false,
}: {
  rows: AtlanteFeature[];
  id: string;
  label: string;
  large?: boolean;
}) {
  const { count, total } = censusTotals(rows, id);
  const number =
    total === null
      ? "n.d."
      : (id.startsWith("variazione") && total > 0 ? "+" : "") + n(total);
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-2 py-1">
      <span>{label}</span>
      <strong className={large ? "text-2xl tracking-tight text-primary" : ""}>
        {number}
      </strong>
      {count < rows.length && rows.length > 1 && (
        <span className="w-full text-xs text-muted-foreground">
          Dato in {count} di {rows.length} sezioni
        </span>
      )}
    </div>
  );
}

function RoadList({
  title,
  roads,
  unit,
}: {
  title: string;
  roads: Road[] | null;
  unit: [string, string];
}) {
  const count = roads?.reduce((s, r) => s + r.count, 0) ?? 0;
  return (
    <div className="mt-2 border-t border-border pt-2">
      <p className="text-xs text-muted-foreground">{title}</p>
      {!roads ? (
        <p>Fonte non disponibile</p>
      ) : roads.length === 0 ? (
        <p>Nessun tratto mappato entro 500 m</p>
      ) : (
        <details>
          <summary className="cursor-pointer py-2 font-medium">
            {n(count)} {count === 1 ? unit[0] : unit[1]} · {roads.length}{" "}
            {roads.length === 1 ? "riferimento" : "riferimenti"}
          </summary>
          <ul className="space-y-1 text-xs">
            {roads.map((r) => (
              <li key={r.place} className="flex justify-between gap-2">
                <span>{r.place}</span>
                <b>{r.count}</b>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

type Model = ReturnType<typeof useCivicLayer>;
export type Zone = { feature: AtlanteFeature; whole: boolean };
export function ZoneProfile({
  zone,
  features,
  civic,
  close,
}: {
  zone: Zone;
  features: AtlanteFeature[];
  civic: Model;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [whole, setWhole] = useState(zone.whole);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const { data, isError, refetch } = useQuery(
    { queryKey: [url], queryFn: fetchContext, staleTime: 300000, retry: false },
    cache,
  );
  const { feature } = zone;
  const section = getSectionId(feature);
  const area = feature.properties?.istat_location_2021?.loc21_id;
  const name = locality(feature);
  const rows = whole
    ? features.filter(
        (f) => f.properties?.istat_location_2021?.loc21_id === area,
      )
    : [feature];
  const id = whole ? "loc:" + area : "sez:" + section;
  const params = new URLSearchParams(civic.query());
  params.delete("luogo");
  params.set("profilo", "zona");
  if (whole && area) params.set("localita", area);
  else params.set("sezione", section);
  const permalink = withPublicBasePath(`/atlante-territoriale?${params}`);
  const [copied, setCopied] = useState("");
  async function copyProfile() {
    try {
      await navigator.clipboard.writeText(
        new URL(permalink, window.location.origin).href,
      );
      setCopied(permalink);
    } catch {
      setCopied("error");
    }
  }
  const ids = rows.map((f) => "sez:" + getSectionId(f));
  const groups = civic.index?.groups;
  const totals = groups ? attention(groups, whole ? [id, ...ids] : ids) : null;
  const serviceRows = data ? accessRows(rows, data) : [];
  const covered = data
    ? rows.filter((f) => data.sections[getSectionId(f)]).length
    : 0;
  const missing = (
    <p role="status">
      {isError ? (
        <button type="button" className={link} onClick={() => void refetch()}>
          Dati non disponibili · Riprova
        </button>
      ) : (
        "Caricamento in corso…"
      )}
    </p>
  );
  return (
    <dialog
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby="zone-title"
      onCancel={close}
      className="m-auto w-[min(94vw,48rem)] max-w-none overflow-hidden rounded-3xl border border-border bg-background text-foreground shadow-xl backdrop:bg-foreground/50"
    >
      <div className="flex max-h-[88dvh] flex-col text-sm leading-5 tabular-nums">
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-5 py-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Profilo della zona ·{" "}
              {whole ? "Località ISTAT 2021" : name || "Sezione ISTAT 2021"}
            </p>
            <h2
              className="font-display text-xl font-bold tracking-tight"
              id="zone-title"
            >
              {whole ? name : getSectionPublicLabel(feature)}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Chiudi profilo della zona"
            onClick={close}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-muted hover:bg-accent"
          >
            <X size={18} aria-hidden />
          </button>
        </header>
        <div
          key={id}
          className="min-h-0 overflow-y-auto overscroll-contain bg-muted/40 p-3 sm:p-5"
          tabIndex={0}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 px-1 text-xs">
            <span>
              {whole
                ? rows.length +
                  (rows.length === 1 ? " sezione" : " sezioni") +
                  " · confini statistici"
                : "Sezione " + section}{" "}
              · dati ISTAT 2023
            </span>
            {!zone.whole && name && (
              <button
                type="button"
                className="min-h-10 font-semibold text-primary underline underline-offset-4"
                onClick={() => setWhole(!whole)}
              >
                {whole ? "Torna alla sezione" : "Vedi tutta la località"}
              </button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Card title="Popolazione" icon={Users}>
              <Figure
                rows={rows}
                id="popolazione-residente"
                label="Residenti"
                large
              />
              <Figure
                rows={rows}
                id="popolazione-65-piu"
                label="Residenti di 65 anni e più"
              />
              <Figure
                rows={rows}
                id="variazione-residenti"
                label="Variazione dal 2021"
              />
            </Card>
            <Card title="Abitazioni" icon={House}>
              <Figure
                rows={rows}
                id="abitazioni"
                label="Abitazioni totali"
                large
              />
              <Figure rows={rows} id="famiglie" label="Famiglie residenti" />
              <Figure
                rows={rows}
                id="variazione-abitazioni"
                label="Variazione case dal 2021"
              />
            </Card>
            <p className="px-1 text-xs leading-5 text-muted-foreground sm:col-span-2">
              Somme sui dati disponibili. Le variazioni usano solo sezioni
              confrontabili e risentono della geocodifica. N.d. indica un dato
              assente.
            </p>
            <Card title="Accessibilità in bici" icon={Bike}>
              {!data ? (
                missing
              ) : (
                <>
                  <p className="mb-2 text-xs text-muted-foreground">
                    {whole
                      ? "Residenti entro 15 minuti sul totale con tempo stimabile"
                      : "Tempo stimato dal punto interno della sezione"}
                  </p>
                  {serviceRows.map((r) => (
                    <div
                      key={r.key}
                      className="flex flex-wrap items-baseline justify-between gap-x-1 border-b border-border py-1.5"
                    >
                      <span>{services[r.key]}</span>
                      <strong
                        className={
                          (
                            whole
                              ? r.served > 0
                              : r.seconds !== null && r.seconds <= 900
                          )
                            ? "text-primary"
                            : ""
                        }
                      >
                        {whole
                          ? r.residents
                            ? n(r.served) + " / " + n(r.residents)
                            : "n.d."
                          : r.seconds === null
                            ? "n.d."
                            : Math.ceil(r.seconds / 60) + " min"}
                      </strong>
                      {whole && !r.residents && r.observed > 0 && (
                        <span className="w-full text-xs text-muted-foreground">
                          {r.near} su {r.observed} punti entro 15 min
                        </span>
                      )}
                      {whole && r.observed < rows.length && (
                        <span className="w-full text-xs text-muted-foreground">
                          Tempi in {r.observed} di {rows.length} sezioni
                        </span>
                      )}
                    </div>
                  ))}
                  <p className={hint}>
                    {whole
                      ? "Un punto per sezione, pesato con i residenti 2023."
                      : "Soglia di 15 minuti. Tempi arrotondati per eccesso."}{" "}
                    Simulazione su rete OSM con pendenza, senza verifica degli
                    accessi.
                  </p>
                </>
              )}
              <a
                className={link}
                href={withPublicBasePath(
                  ("/lamezia-ciclabile?vista=accesso" +
                    (whole ? "" : "&sezione=" + section)) as `/${string}`,
                )}
                target="_blank"
                rel="noopener"
              >
                Metodo e servizi ↗
              </a>
            </Card>
            <Card title="Sicurezza stradale" icon={Route}>
              {!data ? (
                missing
              ) : !covered ? (
                <p>Copertura non disponibile</p>
              ) : (
                <>
                  <p className="text-xs">
                    Strade e incroci entro 500 m{" "}
                    {whole
                      ? "da almeno un punto di sezione"
                      : "dal punto della sezione"}
                    . I conteggi riguardano il tratto intero, anche fuori zona.
                  </p>
                  {covered < rows.length && (
                    <p>
                      {covered} di {rows.length} sezioni coperte
                    </p>
                  )}
                  <RoadList
                    unit={["incidente con lesioni", "incidenti con lesioni"]}
                    title="ACI–ISTAT · 2023–2025"
                    roads={nearbyRoads(rows, data, "aci")}
                  />
                  <RoadList
                    unit={["episodio", "episodi"]}
                    title={"Cronaca · 2023–" + data.asOf}
                    roads={nearbyRoads(rows, data, "news")}
                  />
                  <p className={hint}>
                    Copertura parziale. Le due fonti possono descrivere lo
                    stesso episodio. I conteggi non misurano il rischio.
                  </p>
                </>
              )}
              <a
                className={link}
                href={withPublicBasePath(
                  "/atlante-territoriale?tema=incidenti",
                )}
                target="_blank"
                rel="noopener"
              >
                Fonti e tratti stradali ↗
              </a>
            </Card>
            <Card title="Attenzione amministrativa" icon={BookOpen} wide>
              {!totals ? (
                <p role="status">{civic.status}</p>
              ) : (
                <>
                  <p className="mb-2 text-xs text-muted-foreground">
                    {civic.interpretation || "Tutto l’archivio indicizzato"} ·{" "}
                    {whole
                      ? "località e relative sezioni, senza duplicati"
                      : "solo riferimenti alla sezione e ai siti collegati"}
                  </p>
                  <dl className="grid gap-2 sm:grid-cols-3">
                    {[
                      ["Atti", totals.acts],
                      ["Proposte", totals.proposals],
                      ["Progetti e interventi", totals.projects],
                    ].map(([label, count]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between gap-2 rounded-xl bg-muted px-3 py-2"
                      >
                        <dt>{label}</dt>
                        <dd className="text-lg font-bold">{count}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className={hint}>
                    Gli atti comprendono delibere, determine e altri atti. I
                    collegamenti documentali possono derivare anche da CUP e
                    CIG. Una menzione non prova l’esecuzione di un’opera. Uno
                    zero indica che l’archivio non ha restituito riferimenti
                    nella categoria.
                  </p>
                  {civic.data?.places[id] && (
                    <a
                      className={link}
                      target="_blank"
                      rel="noopener"
                      href={withPublicBasePath(
                        themesHref(civic.filters, id) as `/${string}`,
                      )}
                    >
                      Consulta i riferimenti{" "}
                      {whole ? "della località" : "della sezione"} ↗
                    </a>
                  )}
                </>
              )}
            </Card>
          </div>
          <div aria-live="polite">
            {copied === "error" ? (
              <a
                href={permalink}
                className={link}
                target="_blank"
                rel="noopener"
              >
                Apri il link al profilo ↗
              </a>
            ) : (
              <button type="button" className={link} onClick={copyProfile}>
                {copied === permalink
                  ? "Link al profilo copiato"
                  : "Copia link al profilo"}
              </button>
            )}
          </div>
          <p className={hint}>
            ISTAT e ACI · CC BY 4.0 · © contributori OpenStreetMap · pendenze
            TINITALY 1.1, INGV. I collegamenti si aprono in una nuova scheda.
          </p>
        </div>
      </div>
    </dialog>
  );
}
