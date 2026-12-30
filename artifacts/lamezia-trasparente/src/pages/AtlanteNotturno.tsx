import { CivicRecordLink } from "@/components/CivicRecordLink";
import { useEffect, useRef, useState } from "react";
import {
  CarFront,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Images,
  MoonStar,
  Search,
  X,
  Table2,
  MapPinned,
  ArrowDown,
  Share2,
  Check,
} from "lucide-react";
import {
  AtlasHeading,
  AtlasNavigation,
  AtlasToolbar,
  useAtlasShell,
} from "@/components/atlas/AtlasShell";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import NightMap, {
  type NightGeometry,
  lightColors,
  trafficColors,
  lightBreaks,
  trafficBreaks,
} from "@/components/notte/NightMap";
import NightPhotos from "@/components/notte/NightPhotos";
import roads from "@/components/notte/tratti.json";
import { zonaInPunto } from "@/lib/zonaInPunto";
import "./atlanteNotturno.css";

type Road = (typeof roads)[number];
const base = import.meta.env.BASE_URL + "notte/";
const names = roads.map((r) => r.titolo);
/** La zona del catalogo a metà del tratto di 800 metri. */
const zones = new Map(
  roads.map((r) => [
    r.posizione,
    zonaInPunto([r.centro_lat, r.centro_lon])?.nome ?? "",
  ]),
);
const zoneOf = (r: Road) => zones.get(r.posizione)!;
const years = ["2023–25", "2023", "2024", "2025"];
const int = new Intl.NumberFormat("it-IT", {
  maximumFractionDigits: 0,
  useGrouping: "always",
});
const decimal = (n: number, digits = 2) =>
  n.toLocaleString("it-IT", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
const light = (road: Road, layer: number) =>
  [road.med23_25, road.r2023, road.r2024, road.r2025][layer] ?? road.med23_25;
const norm = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]/g, "");
const label = (n: number) => String(n).padStart(2, "0");
const files = [
  ["Lamezia_30_dossier.pdf", "I 30 dossier", "PDF · 64 pagine"],
  ["Guida_luce_traffico.pdf", "Guida ai dati", "PDF"],
  ["Traffico_Lamezia.xlsx", "Flussi e conteggi", "Excel"],
  ["Priorita_30.csv", "Graduatoria", "CSV · 30 tratti"],
  ["Punti_di_verifica.csv", "Punti di verifica", "CSV · 60 punti"],
];

function downloads() {
  return (
    <div className="nt-files">
      {files.map(([file, title, desc]) => (
        <a key={file} href={base + file} download>
          <Download size={15} aria-hidden />
          {title}
          <small>{desc}</small>
        </a>
      ))}
    </div>
  );
}

function readSelection() {
  const match = window.location.hash.match(/^#(priorita|dossier)-(\d{1,2})$/);
  const road = match && roads[Number(match[2]) - 1];
  return {
    n: road?.posizione ?? null,
    report: Boolean(road && match?.[1] === "dossier"),
  };
}
const hashFor = (n: number | null, report = false) =>
  n ? "#" + (report ? "dossier-" : "priorita-") + n : "";
function shareLink(hash: string) {
  return window.location.origin + window.location.pathname + hash;
}

function Bars({ road }: { road: Road }) {
  return (
    <div className="nt-bars">
      <div>
        <b>
          Più traffico <span>{decimal(road.p_traffico, 1)}</span>
        </b>
        <i>
          <em style={{ width: road.p_traffico + "%" }} />
        </i>
        <small>≈ {int.format(road.veicoli_g)} veicoli / giorno</small>
      </div>
      <div>
        <b>
          Meno luce <span>{decimal(road.p_buio, 1)}</span>
        </b>
        <i>
          <em style={{ width: road.p_buio + "%" }} />
        </i>
        <small>{decimal(road.med23_25)} nW/(cm² sr)</small>
      </div>
    </div>
  );
}

function Dossier({
  road,
  open,
  choose,
  close,
  restoreFocus,
}: {
  road: Road;
  open: boolean;
  choose: (id: number) => void;
  close: () => void;
  restoreFocus: (showMap: boolean) => void;
}) {
  const showMap = useRef(false);
  const [copied, setCopied] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const n = road.posizione;
  useEffect(() => {
    setCopied("");
    if (ref.current) ref.current.scrollTop = 0;
  }, [n, open]);
  async function share() {
    const url = shareLink(hashFor(n, true));
    try {
      await navigator.clipboard.writeText(url);
      setCopied("Link copiato");
    } catch {
      setCopied(url);
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent
        ref={ref}
        withCloseButton={false}
        aria-modal="true"
        className="nt-report"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          restoreFocus(showMap.current);
          showMap.current = false;
        }}
      >
        <div className="nt-row">
          <span className="nt-eyebrow">Dossier {label(n)} / 30 · 800 m</span>
          <div className="nt-actions">
            <button
              type="button"
              aria-label="Dossier precedente"
              onClick={() => choose(n === 1 ? roads.length : n - 1)}
            >
              <ChevronLeft size={17} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Dossier successivo"
              onClick={() => choose(n === roads.length ? 1 : n + 1)}
            >
              <ChevronRight size={17} aria-hidden />
            </button>
            <DialogClose aria-label="Chiudi dossier">
              <X size={18} aria-hidden />
            </DialogClose>
          </div>
        </div>
        <DialogTitle className="nt-title">{road.titolo}</DialogTitle>
        <DialogDescription className="nt-reason">
          <strong>{road.text[0]}</strong>
          {road.text[1]}
        </DialogDescription>
        <Bars road={road} />
        <p className="nt-fine">
          Percentili su 100 rispetto a 3.836 tratti. La tacca indica la mediana.
          Più lunghe sono le due barre, maggiore è la priorità di verifica.
        </p>
        <div className="nt-nav">
          <a
            className="nt-primary"
            href={base + "dossier/" + road.file}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FileText size={16} aria-hidden />
            Dossier PDF
          </a>
          <button
            type="button"
            onClick={() => {
              showMap.current = true;
              close();
            }}
          >
            <MapPinned size={15} aria-hidden />
            Mappa
          </button>
          <button
            type="button"
            onClick={share}
            aria-label="Copia link al dossier"
          >
            {copied === "Link copiato" ? (
              <Check size={16} aria-hidden />
            ) : (
              <Share2 size={16} aria-hidden />
            )}{" "}
            <span>Condividi</span>
          </button>
        </div>
        {copied && (
          <div role="status" className="nt-fine">
            {copied === "Link copiato" ? (
              copied
            ) : (
              <input
                readOnly
                value={copied}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="Link al dossier"
              />
            )}
          </div>
        )}
        <CivicRecordLink
          recordId={`segnalazione:notte:${n}`}
          title={road.titolo}
        />
        <NightPhotos key={n} road={road} />
        <div className="nt-scenarios">
          <h3>Quanto conta la stima del traffico?</h3>
          <div>
            {["Metà", "Stima", "Doppio"].map((k, i) => (
              <div key={k}>
                {k}
                <b>{[road.rank_meta, n, road.rank_doppio][i]}°</b>
              </div>
            ))}
          </div>
          <p>
            Posizione fra 31 strade se il flusso cambiasse sugli archi associati
            a questa strada, anche quelli condivisi. Il tratto selezionato può
            cambiare. Sono simulazioni.
          </p>
        </div>
        <p className="nt-fine">
          Traffico giornaliero stimato da Markelj e altri. Mediana VIIRS 2023–25
          su {road.celle} celle, incluse luci private. Servono conteggi serali e
          misure sulla strada prima di decidere i lavori.
        </p>
        <p className="nt-fine">
          Ortofoto AgEA 2024 rielaborate · EOG, Colorado School of Mines · CC BY
          4.0. © OpenStreetMap contributors. Contains modified Copernicus
          Sentinel data 2026.
        </p>
      </DialogContent>
    </Dialog>
  );
}

function SourceNotes() {
  return (
    <div className="nt-method" id="notte-fonti">
      <div>
        <h2>Come sono stati scelti i tratti</h2>
        <p>
          Molto traffico stimato e poca luce, su 31 strade con almeno 800 m
          continui. Le segnalazioni non entrano nel calcolo.
        </p>
        <details className="method">
          <summary>Il calcolo della graduatoria</summary>
          <p>
            Su 155,25 km di rete selezionata, 31 denominazioni offrono almeno 800
            m continui. Si confrontano 3.836 tratti sovrapposti, in genere a passi
            di 20 m. Ogni strada ha lo stesso peso totale.
          </p>
          <p>
            Un valore di 90 nella barra della luce indica un segnale più debole di
            circa il 90% del confronto ponderato. Si calcola la radice quadrata
            del prodotto dei due percentili, contando i pari per metà. Si conserva
            il tratto con indice più alto per nome e si mostrano i primi 30. Nomi
            diversi possono appartenere allo stesso asse. Le segnalazioni non
            entrano nel calcolo.
          </p>
        </details>
        <details>
          <summary>Il riscontro dei sensori ANAS</summary>
          <p>
            Il modello di{" "}
            <a href="https://doi.org/10.5281/zenodo.22638377">
              Markelj e altri (2026)
            </a>{" "}
            stima passaggi in 24 ore. L’anno esatto dei flussi non è
            specificato. Sulle strade divise la stima può riferirsi a una sola
            carreggiata.
          </p>
          <p>
            Al km 376+284 della SS 18, fuori dai 30 tratti,{" "}
            <a href="https://www.stradeanas.it/it/dati-di-traffico-medio">
              ANAS
            </a>{" "}
            registra nel 2024 una media di 5.529 veicoli al giorno, su 364
            giorni validi, contro i 1.044 stimati. Su 43 sezioni statali
            calabresi lo scarto percentuale assoluto mediano è del 69%. L’errore
            sulle strade urbane resta ignoto.
          </p>
        </details>
        <details>
          <summary>Immagini, risoluzione e licenze</summary>
          <p>
            Ogni cella VIIRS copre circa 360 × 460 m. Il sensore ha una
            risoluzione di circa 750 m. La mediana delle tre medie annue
            filtrate è ponderata sui metri di strada in ogni cella.
            Contribuiscono anche edifici e strade vicine. Per misurare la luce
            sulla carreggiata servono rilievi sul posto.
          </p>
          <p>
            <a href="https://earth-search.aws.element84.com/v1/collections/sentinel-2-c1-l2a/items/S2C_T33SXD_20260717T094745_L2A">
              Sentinel-2C
            </a>{" "}
            del 17 luglio 2026, 10 m per pixel. Contains modified Copernicus
            Sentinel data 2026. Ortofoto{" "}
            <a href="https://geoportale.agea.gov.it/image/rest/services/AgEA/Ortofoto_AgEA_2024/ImageServer">
              AgEA 2024
            </a>{" "}
            ritagliate, mosaicate e riproiettate. La data locale dei voli è
            incerta. Le immagini mostrano il contesto diurno.
          </p>
          <p>
            This product was made utilizing VIIRS Nighttime Lights (VNL V2.1 and
            V2.2) data produced by the{" "}
            <a href="https://eogdata.mines.edu/products/vnl/">
              Earth Observation Group
            </a>
            , Payne Institute for Public Policy, Colorado School of Mines.
            VIIRS, AgEA e stime di traffico in{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
            . Rete ©{" "}
            <a href="https://www.openstreetmap.org/copyright">
              OpenStreetMap contributors
            </a>
            , ODbL 1.0. Confini ISTAT 2025 e accessi ANNCSU.
          </p>
        </details>
      </div>
      <div>
        <h2>Scarica i dati</h2>
        {downloads()}
      </div>
    </div>
  );
}

function Key({ layer }: { layer: number }) {
  const flow = layer === 4;
  const colors = flow ? trafficColors : lightColors;
  const breaks = flow ? trafficBreaks : lightBreaks;
  return (
    <div className="nt-key">
      <div>
        {flow ? "Veicoli stimati / giorno" : "Radianza · " + years[layer]}
        <span>{flow ? "24 ore" : "nW/(cm² sr)"}</span>
      </div>
      <div>
        <span>&lt;{breaks[0]}</span>
        <div aria-hidden>
          {colors.map((c) => (
            <i style={{ backgroundColor: c }} key={c} />
          ))}
        </div>
        <span>≥{int.format(breaks[breaks.length - 1])}</span>
      </div>
    </div>
  );
}

function Comparison({
  onSelect,
}: {
  onSelect: (n: number, opener?: HTMLButtonElement) => void;
}) {
  const [sort, setSort] = useState<"posizione" | "veicoli_g" | "med23_25">(
    "posizione",
  );
  const ordered = [...roads].sort((a, b) =>
    sort === "veicoli_g" ? b.veicoli_g - a.veicoli_g : a[sort] - b[sort],
  );
  return (
    <section
      id="notte-confronto"
      tabIndex={-1}
      aria-labelledby="titolo-confronto"
      className="nt-comparison"
    >
      <div className="nt-row">
        <h2 id="titolo-confronto">Confronta i 30 tratti</h2>
        <label>
          Ordina per{" "}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
          >
            <option value="posizione">Priorità</option>
            <option value="veicoli_g">Più traffico</option>
            <option value="med23_25">Meno luce</option>
          </select>
        </label>
      </div>
      <p>
        Tratti di 800 metri. Mediana: 1.116 veicoli stimati al giorno e 6,23
        nW/(cm² sr) di radianza.
      </p>
      <div
        tabIndex={0}
        role="region"
        aria-label="Elenco dei tratti e dei dossier"
        className="nt-scroll"
      >
        <table>
          <caption className="sr-only">
            Graduatoria per traffico stimato e radianza notturna, mediana
            2023–25
          </caption>
          <thead>
            <tr>
              <th scope="col">N.</th>
              <th scope="col">Strada</th>
              <th scope="col">
                Veicoli/g <small>stimati</small>
              </th>
              <th scope="col">
                Luce <small>2023–25</small>
              </th>
              <th scope="col">
                Indice <small>su 100</small>
              </th>
              <th scope="col">Dossier</th>
            </tr>
          </thead>
          <tbody>
            {ordered.map((r) => (
              <tr key={r.posizione}>
                <td>{r.posizione}</td>
                <th scope="row">
                  <button onClick={() => onSelect(r.posizione)}>
                    {r.titolo}
                  </button>
                  <small>{zoneOf(r)}</small>
                </th>
                <td>{int.format(r.veicoli_g)}</td>
                <td>{decimal(r.med23_25)}</td>
                <td>{decimal(r.indice, 1)}</td>
                <td>
                  <button
                    aria-label={"Apri dossier di " + r.titolo}
                    onClick={(event) =>
                      onSelect(r.posizione, event.currentTarget)
                    }
                  >
                    <Images size={17} aria-hidden />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function AtlanteNotturno() {
  const [selection, setSelection] = useState(readSelection);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [geometry, setGeometry] = useState<NightGeometry | null>();
  const [layer, setLayer] = useState(0);
  const [query, setQuery] = useState("");
  const go = (n: number | null, report = false) => {
    setSelection({ n, report });
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search + hashFor(n, report),
    );
  };
  const n = selection.n;
  const road = n ? roads[n - 1] : null;
  const shell = useAtlasShell({
    edition: "night",
    detail: !!road,
    onCloseDetail: () => go(null),
  });
  const { frame, panel, panelBody, tab, smallScreen } = shell;
  const blocked = smallScreen && panel;
  useEffect(() => {
    const controller = new AbortController();
    fetch(base + "carta.json", { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        return (await r.json()) as NightGeometry;
      })
      .then((m) => {
        if (
          m.grid.length !== 1071 ||
          Object.keys(m.profiles).length !== 30 ||
          !m.boundary.length ||
          !m.roads.length
        )
          throw Error();
        if (!controller.signal.aborted) setGeometry(m);
      })
      .catch(() => {
        if (!controller.signal.aborted) setGeometry(null);
      });
    const read = () => {
      setSelection(readSelection());
    };
    window.addEventListener("hashchange", read);
    return () => {
      controller.abort();
      window.removeEventListener("hashchange", read);
    };
  }, []);
  const selected = roads.filter((r) =>
    [r.strada, r.titolo, zoneOf(r), r.sigla, String(r.posizione)].some((v) =>
      norm(v).includes(norm(query)),
    ),
  );
  function restoreFocus(showMap: boolean) {
    const trigger = opener.current;
    opener.current = null;
    const map = frame.current;
    if (!map) return;
    if (!showMap && trigger?.isConnected) {
      trigger.focus({ preventScroll: true });
      return;
    }
    const button = map.querySelector<HTMLButtonElement>(".nt-open");
    (button ?? map).focus({ preventScroll: true });
    if (showMap && !shell.isFullPageMap)
      map.scrollIntoView?.({ block: "start" });
  }
  function scrollTo(id: string) {
    shell.setFullPageMap(false);
    shell.closeSmallPanel();
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "start" });
    });
  }
  function select(num: number, report = false) {
    go(num, report);
    if (window.matchMedia?.("(max-width: 1070px)")?.matches)
      shell.setPanel(false);
    if (!report)
      requestAnimationFrame(() =>
        frame.current
          ?.querySelector<HTMLButtonElement>(".nt-open")
          ?.focus({ preventScroll: true }),
      );
  }
  function chooseLayer(i: number) {
    setLayer(i);
    shell.closeSmallPanel();
  }
  function toggle() {
    setLayer(layer === 4 ? 0 : 4);
  }
  const layerName = layer === 4 ? "Traffico" : "Luce";
  const filters = (
    <div role="group" aria-label="Livelli della mappa" className="nt-layers">
      {[
        "Luce 2023–25",
        "Luce 2023",
        "Luce 2024",
        "Luce 2025",
        "Traffico stimato",
      ].map((l, i) => (
        <button
          key={i}
          type="button"
          aria-pressed={layer === i}
          onClick={() => chooseLayer(i)}
        >
          {i === 4 ? (
            <CarFront size={17} aria-hidden />
          ) : (
            <MoonStar size={16} aria-hidden />
          )}
          {l}
          {i === layer && <Check size={16} aria-hidden />}
        </button>
      ))}
    </div>
  );
  return (
    <div className="atlas-explorer nt-page min-w-0 text-foreground tabular-nums">
      <h1 className="sr-only">Lamezia di notte · Luce e traffico</h1>
      <section
        ref={frame}
        id="atlante-mappa"
        tabIndex={-1}
        className={"atlas-frame " + (shell.isFullPageMap ? "atlas-full" : "")}
        data-open={panel}
        data-profile={!!road}
        aria-label="Luce e traffico a Lamezia Terme"
      >
        <AtlasToolbar
          shell={shell}
          href={() => shareLink(hashFor(n))}
          table={() => scrollTo("notte-confronto")}
          downloadLabel="Scarica i dossier e i dati"
          download={() => scrollTo("notte-fonti")}
        />
        {!panel && !road && <AtlasNavigation shell={shell} mobile />}
        {panel && (
          <div
            className="atlas-panel"
            role="region"
            aria-label="Esplora la luce notturna"
          >
            <AtlasHeading shell={shell} />
            <div className="atlas-search">
              <label className="nt-search">
                <Search size={16} aria-hidden />
                <input
                  type="search"
                  aria-label="Cerca una strada o una località"
                  placeholder="Cerca una strada o una zona"
                  value={query}
                  onFocus={() => {
                    if (tab !== "Esplora") shell.setTab("Esplora");
                  }}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (panelBody.current) panelBody.current.scrollTop = 0;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && selected[0])
                      select(selected[0].posizione);
                  }}
                />
              </label>
            </div>
            <AtlasNavigation shell={shell} />
            <div ref={panelBody} className="atlas-panel-body" key={tab}>
              {tab === "Esplora" ? (
                <>
                  <h2 className="nt-heading">
                    {query
                      ? selected.length + " risultati"
                      : "30 tratti da verificare"}
                  </h2>
                  <p className="nt-fine">
                    Più passaggi stimati e meno luce dal satellite alzano la
                    priorità del sopralluogo.
                  </p>
                  <div className="nt-columns">
                    <span>Ordine · tratti di 800 m</span>
                    <span>Indice / 100</span>
                  </div>
                  {selected.length ? (
                    selected.map((r) => (
                      <button
                        type="button"
                        className="nt-item"
                        aria-pressed={r.posizione === n}
                        key={r.posizione}
                        onClick={() => select(r.posizione)}
                      >
                        <span>{r.posizione}</span>
                        <span>
                          {r.titolo}
                          <small>
                            {zoneOf(r)} · ≈ {int.format(r.veicoli_g)}{" "}
                            veicoli/g · luce{" "}
                            {decimal(r.med23_25)}
                          </small>
                        </span>
                        <b>{decimal(r.indice, 1)}</b>
                      </button>
                    ))
                  ) : (
                    <div className="nt-empty">
                      Nessun tratto in elenco.
                      <button type="button" onClick={() => setQuery("")}>
                        Mostra tutte le strade
                      </button>
                    </div>
                  )}
                </>
              ) : tab === "Livelli" ? (
                <>
                  <h2 className="nt-heading">Cosa mostra la mappa?</h2>
                  <p className="nt-fine">
                    Scegli un anno o passa ai flussi. I numeri restano quelli
                    della graduatoria triennale.
                  </p>
                  {filters}
                  <Key layer={layer} />
                  <p className="nt-fine">
                    Luci private incluse. Traffico stimato sulle 24 ore. Le linee di contesto
                    non indicano traffico nullo.
                  </p>
                  <button
                    type="button"
                    className="nt-text"
                    onClick={() => {
                      go(null);
                      shell.closeSmallPanel();
                    }}
                  >
                    Torna al comune
                  </button>
                </>
              ) : (
                <>
                  <h2 className="nt-heading">Materiali per i sopralluoghi</h2>
                  <p className="nt-fine">
                    Edizione del 12 dicembre 2026. Due punti per tratto, con
                    coordinate e verifiche proposte.
                  </p>
                  {downloads()}
                  <button
                    className="nt-text"
                    type="button"
                    onClick={() => scrollTo("notte-fonti")}
                  >
                    Metodo e fonti <ArrowDown size={14} aria-hidden />
                  </button>
                </>
              )}
            </div>
            <button
              type="button"
              className="atlas-table-link"
              onClick={() => scrollTo("notte-confronto")}
            >
              <Table2 size={17} aria-hidden />
              Confronta i 30 tratti
              <ChevronRight size={17} aria-hidden />
            </button>
          </div>
        )}
        {geometry ? (
          <NightMap
            data={geometry}
            layer={layer}
            selected={n}
            select={select}
            panel={panel}
            names={names}
          />
        ) : (
          <div role="status" className="nt-loader">
            {geometry === null
              ? "Cartografia non disponibile. I dati e i dossier restano accessibili dall’elenco."
              : "Caricamento della mappa…"}
          </div>
        )}
        {!blocked && (
          <>
            {road ? (
              <div
                className="nt-sheet"
                data-night-overlay=""
                aria-live="polite"
              >
                <div className="nt-row">
                  <h2>
                    <span>{label(road.posizione)}</span> {road.titolo}
                  </h2>
                  <button
                    className="nt-close"
                    type="button"
                    onClick={() => go(null)}
                    aria-label="Torna alla vista del comune"
                  >
                    <X size={18} aria-hidden />
                  </button>
                </div>
                <p>
                  {zoneOf(road)} · 800 m ·{" "}
                  {layer === 4
                    ? "Traffico stimato in 24 ore"
                    : "Luce " +
                      years[layer] +
                      " · " +
                      decimal(light(road, layer)) +
                      " nW/(cm² sr)"}{" "}
                  · indice {decimal(road.indice, 1)}
                </p>
                <Bars road={road} />
                <div className="nt-nav">
                  <button
                    className="nt-primary nt-open"
                    type="button"
                    onClick={(event) => {
                      opener.current = event.currentTarget;
                      go(n, true);
                    }}
                  >
                    <Images size={16} aria-hidden />
                    Apri dossier
                  </button>
                  <button type="button" onClick={toggle}>
                    {layer === 4 ? (
                      <MoonStar size={16} aria-hidden />
                    ) : (
                      <CarFront size={16} aria-hidden />
                    )}
                    {layer === 4 ? "Luce" : "Traffico"}
                  </button>
                  <button
                    type="button"
                    aria-label="Tratto precedente"
                    onClick={() =>
                      select(
                        road.posizione === 1
                          ? roads.length
                          : road.posizione - 1,
                      )
                    }
                  >
                    <ChevronLeft size={17} aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label="Tratto successivo"
                    onClick={() =>
                      select(
                        road.posizione === roads.length
                          ? 1
                          : road.posizione + 1,
                      )
                    }
                  >
                    <ChevronRight size={17} aria-hidden />
                  </button>
                </div>
              </div>
            ) : (
              <div className="atlas-legend nt-legend">
                <div
                  className="nt-mode"
                  role="group"
                  aria-label="Indicatore visibile"
                >
                  <button
                    type="button"
                    aria-pressed={layerName === "Luce"}
                    onClick={() => setLayer(layer === 4 ? 0 : layer)}
                  >
                    <MoonStar size={15} aria-hidden /> Luce
                  </button>
                  <button
                    type="button"
                    aria-pressed={layerName === "Traffico"}
                    onClick={() => setLayer(4)}
                  >
                    <CarFront size={15} aria-hidden /> Traffico
                  </button>
                </div>
                <Key layer={layer} />
              </div>
            )}
            <div className="nt-credit">
              {layer === 4 ? "Markelj et al." : "EOG · VIIRS"} · © OpenStreetMap
              contributors · ISTAT
            </div>
          </>
        )}
        {road && (
          <Dossier
            road={road}
            open={selection.report}
            choose={(id) => go(id, true)}
            close={() => go(n)}
            restoreFocus={restoreFocus}
          />
        )}
      </section>
      <div className="atlas-library mx-auto max-w-6xl px-3 py-6">
        <Comparison
          onSelect={(id, trigger) => {
            if (trigger) opener.current = trigger;
            else scrollTo("atlante-mappa");
            select(id, Boolean(trigger));
          }}
        />
        <SourceNotes />
      </div>
    </div>
  );
}
