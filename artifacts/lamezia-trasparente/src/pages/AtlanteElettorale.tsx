import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import {
  ArrowUpRight,
  ChartColumn,
  ChevronDown,
  ChevronRight,
  Download,
  Info,
  Map as MapIcon,
  MapPin,
  MapPinned,
  Navigation,
  Table2,
} from "lucide-react";
import {
  AtlasHeading,
  AtlasNavigation,
  AtlasReset,
  AtlasTableLink,
  AtlasToolbar,
  useAtlasShell,
} from "@/components/atlas/AtlasShell";
import {
  ElectoralMap,
  type ElectoralFocus,
} from "@/components/atlas/ElectoralMap";
import {
  ElectoralTable,
  ElectoralSources,
} from "@/components/atlas/ElectoralData";
import { ElectoralSearch } from "@/components/atlas/ElectoralSearch";
import {
  RoundButtons,
  VoteDetail,
  VoteFigures,
  VoteLegend,
  VotePicker,
} from "@/components/atlas/ElectoralReadout";
import {
  candidates,
  indicator,
  loadMap,
  loadResults,
  loadStreets,
  section,
  zonesOf,
  percent,
  type MapData,
  type Results,
  type Round,
  type Street,
} from "@/data/electoralAtlas";
import { zonaCitta, zoneInOrdine } from "@/lib/zoneCitta";
import "./electoralAtlas.css";

function useResource<T>(loader: (signal: AbortSignal) => Promise<T>) {
  const [data, setData] = useState<T | null | undefined>();
  useEffect(() => {
    const abort = new AbortController();
    loader(abort.signal)
      .then((result) => {
        if (!abort.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!abort.signal.aborted) setData(null);
      });
    return () => abort.abort();
  }, [loader]);
  return data;
}

const valid = (n: number) => Number.isInteger(n) && n >= 1 && n <= 78;
function readView() {
  const p = new URLSearchParams(window.location.search);
  const number = Number(p.get("sezione"));
  const opacity = Number(p.get("opacita"));
  return {
    id: valid(number) ? number : 0,
    turn: p.get("turno") === "2" ? (2 as const) : (1 as const),
    requested: p.get("tema") || "first",
    open: valid(number) && p.get("scheda") !== "chiusa",
    names: p.get("nomi") !== "0",
    soft: p.get("attenua") !== "0",
    opacity:
      Number.isInteger(opacity) && opacity >= 15 && opacity <= 100
        ? opacity
        : 92,
    pins: [
      ...new Set(
        (p.get("confronto") ?? "").split(",").map(Number).filter(valid),
      ),
    ].slice(0, 3),
  };
}
function jump(id: string) {
  const el = document.getElementById(id);
  el?.scrollIntoView?.({ block: "start", behavior: "instant" });
  el?.focus({ preventScroll: true });
}

function Warning({ go }: { go: () => void }) {
  return (
    <button
      type="button"
      className="vote-warning"
      onClick={go}
      title="Apri fonti e metodo"
    >
      <Info size={15} aria-hidden />
      <strong>Risultati ufficiosi e confini stimati.</strong>
      <ChevronRight size={14} aria-hidden />
    </button>
  );
}

const MapLayer = memo(ElectoralMap);
const DataTable = memo(ElectoralTable);
const back = () => jump("atlante-mappa");

type Sources = {
  data: Results;
  map: MapData | null | undefined;
  streets: Street[] | null | undefined;
};
function Explorer({ data, map, streets }: Sources) {
  const [initial] = useState(readView);
  const [turn, setTurn] = useState<Round>(initial.turn);
  const [id, setId] = useState(initial.id);
  const [detail, setDetail] = useState(initial.open);
  const [soft, setSoft] = useState(initial.soft);
  const [opacity, setOpacity] = useState(initial.opacity);
  const [names, setNames] = useState(initial.names);
  const [pins, setPins] = useState(initial.pins);
  const [requested, setRequested] = useState(initial.requested);
  const [focus, setFocus] = useState<ElectoralFocus | null>(null);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const shell = useAtlasShell({
    edition: "elections",
    detail,
    onCloseDetail: () => setDetail(false),
  });
  const {
    panel,
    tab,
    smallScreen,
    frame,
    panelBody,
    setPanel,
    closeSmallPanel,
    setFullPageMap,
  } = shell;
  const { lists, rounds } = data;
  const rows = rounds[turn];
  const standard = useMemo(
    () => [
      { id: "first", name: "Candidato prevalente" },
      { id: "turnout", name: "Affluenza" },
      { id: "delta", name: "Variazione affluenza fra i turni" },
      ...candidates.slice(0, turn === 1 ? 3 : 2),
      { id: "support", name: "Supporto geografico" },
    ],
    [turn],
  );
  const choices = useMemo(
    () => (turn === 1 ? [...standard, ...lists] : standard),
    [turn, standard, lists],
  );
  const active = choices.find((x) => x.id === requested) ?? choices[0];
  const theme = active.id;
  const view = useMemo(
    () => indicator(theme, turn, lists),
    [theme, turn, lists],
  );
  const properties = useMemo(
    () =>
      new Map(
        map?.geo.features.map((f) => [f.properties.sezione, f.properties]),
      ),
    [map],
  );
  const quality = useCallback(
    (n: number) => properties.get(n)?.supporto || "",
    [properties],
  );
  const colour = useCallback(
    (n: number) => view.color(rows[n], quality(n)),
    [view, rows, quality],
  );
  const caption = useCallback(
    (n: number) =>
      [
        section(n),
        zonesOf(n),
        view.value(rows[n], quality(n)),
        ...(theme === "first"
          ? [percent(view.score(rows[n], quality(n)))]
          : []),
        "Supporto " + quality(n),
      ]
        .filter(Boolean)
        .join(" · "),
    [view, rows, quality, theme],
  );
  const setTarget = useCallback((target: ElectoralFocus["target"]) => {
    setFocus((last) => ({ target, seq: (last?.seq ?? 0) + 1 }));
  }, []);
  const select = useCallback(
    (n: number) => {
      setId(n);
      setDetail(!!n);
      if (n === 0) {
        setTarget("all");
        setPanel(true);
        shell.setTab("Esplora");
        requestAnimationFrame(() =>
          frame.current
            ?.querySelector<HTMLSelectElement>(
              '[aria-label="Comune o sezione"]',
            )
            ?.focus({ preventScroll: true }),
        );
      } else {
        if (window.matchMedia?.("(max-width: 1070px)").matches) setPanel(false);
        setTarget(n === 78 ? "all" : "selected");
      }
    },
    [setPanel, setTarget, shell.setTab, frame],
  );
  const change = (n: Round) => {
    setTurn(n);
    if (n === 2 && (theme === "bevila" || lists.some((l) => l.id === theme)))
      setRequested("first");
  };
  function choose(key: string) {
    setRequested(key);
    shell.setTab("Esplora");
    closeSmallPanel();
    if (panelBody.current) panelBody.current.scrollTop = 0;
  }
  function go(destination: string) {
    setFullPageMap(false);
    closeSmallPanel();
    requestAnimationFrame(() => jump(destination));
  }
  const goTable = () => go("confronto");
  const goSources = () => go("fonti");
  const goFiles = () => go("download-elettorali");
  const fromTable = useCallback(
    (n: number) => {
      back();
      select(n);
    },
    [select],
  );

  // Only share validated controls. Search text, addresses and page anchors are never copied.
  const params = new URLSearchParams();
  if (turn === 2) params.set("turno", "2");
  if (id) params.set("sezione", String(id));
  if (theme !== "first") params.set("tema", theme);
  if (id && !detail) params.set("scheda", "chiusa");
  if (!names) params.set("nomi", "0");
  if (!soft) params.set("attenua", "0");
  if (opacity !== 92) params.set("opacita", String(opacity));
  if (pins.length) params.set("confronto", pins.join(","));
  const query = params.toString();
  useEffect(() => {
    const url = new URL(window.location.href);
    const keys = [
      "turno",
      "sezione",
      "tema",
      "scheda",
      "nomi",
      "attenua",
      "opacita",
      "confronto",
    ];
    const safe = new URLSearchParams(query);
    for (const key of keys) {
      const value = safe.get(key);
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== window.location.href)
      window.history.replaceState(window.history.state, "", url);
  }, [query]);
  const shareUrl = () =>
    window.location.origin +
    window.location.pathname +
    (query ? "?" + query : "");
  const common = { rows, turn, theme, lists, view, choose };
  const picker = (
    <VotePicker
      theme={theme}
      choose={choose}
      title={active.name}
      standard={standard}
      lists={turn === 1 ? lists : []}
    />
  );
  const warning = <Warning go={goSources} />;
  const blocked = smallScreen && panel;
  return (
    <>
      <section
        ref={frame}
        id="atlante-mappa"
        tabIndex={-1}
        className={"atlas-frame " + (shell.isFullPageMap ? "atlas-full" : "")}
        data-geography={!!map}
        data-profile={detail}
        data-open={panel}
        aria-label="Mappa interattiva dell’Atlante elettorale"
      >
        <AtlasToolbar
          shell={shell}
          href={shareUrl}
          downloadLabel="Scarica dati elettorali"
          download={goFiles}
          table={goTable}
        />
        {!blocked && warning}
        {!panel && !detail && <AtlasNavigation shell={shell} mobile />}
        {panel && (
          <div
            className="atlas-panel"
            role="region"
            aria-label="Esplora le elezioni"
          >
            <AtlasHeading shell={shell} />
            {blocked && warning}
            <ElectoralSearch
              inputRef={inputRef}
              streets={streets}
              choices={choices}
              choose={choose}
              select={select}
              onSearching={setSearching}
            />
            {!searching && (
              <>
                <AtlasNavigation shell={shell} />
                <div className="atlas-panel-body" ref={panelBody} key={tab}>
                  <h2 className="sr-only">{tab}</h2>
                  {tab === "Esplora" && (
                    <>
                      {picker}
                      <RoundButtons turn={turn} change={change} />
                      <div className="vote-scope">
                        <label className="atlas-picker">
                          <MapPin size={16} aria-hidden />
                          <span>{section(id)}</span>
                          <ChevronDown size={16} aria-hidden />
                          <select
                            className="atlas-select"
                            aria-label="Comune o sezione"
                            value={id}
                            onChange={(e) => select(Number(e.target.value))}
                          >
                            {rows.map((r) => (
                              <option key={r.id} value={r.id}>
                                {[section(r.id), zonesOf(r.id)]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                      {id > 0 && (
                        <div className="atlas-kicker vote-municipality">
                          Intero comune
                        </div>
                      )}
                      <VoteFigures {...common} r={rows[0]} />
                      <div className="atlas-themes">
                        <h3 className="atlas-kicker">
                          Esplora per tema{" "}
                          <span>{choices.length} indicatori</span>
                        </h3>
                        {standard
                          .filter((x) => !candidates.some((c) => c.id === x.id))
                          .map((x) => (
                            <div
                              key={x.id}
                              className="atlas-group"
                              data-current={theme === x.id}
                            >
                              <button
                                className="atlas-theme-row"
                                aria-pressed={theme === x.id}
                                type="button"
                                onClick={() => choose(x.id)}
                              >
                                <ChartColumn size={17} aria-hidden />
                                {x.name}
                                <ChevronRight size={16} aria-hidden />
                              </button>
                            </div>
                          ))}
                      </div>
                    </>
                  )}
                  {tab === "Livelli" && (
                    <>
                      <h3 className="atlas-kicker">
                        Sezioni elettorali <span>77 perimetri stimati</span>
                      </h3>
                      <label className="atlas-setting">
                        <input
                          type="checkbox"
                          checked={soft}
                          onChange={(e) => setSoft(e.target.checked)}
                        />
                        Attenua oltre 150 m
                      </label>
                      <label className="atlas-setting">
                        <input
                          type="checkbox"
                          checked={names}
                          onChange={(e) => setNames(e.target.checked)}
                        />
                        Nomi delle zone
                      </label>
                      <label className="atlas-setting">
                        <span>Opacità · {opacity}%</span>
                        <input
                          aria-label="Opacità delle sezioni"
                          className="w-28 accent-primary"
                          type="range"
                          min={15}
                          max={100}
                          value={opacity}
                          onChange={(e) => setOpacity(+e.target.value)}
                        />
                      </label>
                      <p className="atlas-fine">
                        Le aree attenuate sono a più di 150 m dai civici usati per la stima.
                      </p>
                      <button
                        type="button"
                        className="atlas-deep-link text-primary"
                        onClick={() => choose("support")}
                      >
                        <Info size={17} aria-hidden />
                        Mostra il supporto geografico
                        <ChevronRight size={16} aria-hidden />
                      </button>
                      <div className="atlas-layer-list">
                        <h3 className="atlas-kicker">Vai a una zona</h3>
                        <label className="atlas-picker">
                          <Navigation size={16} aria-hidden />
                          <span>
                            {zonaCitta(focus?.target)?.nome ?? "Tutta la città"}
                          </span>
                          <ChevronDown size={16} aria-hidden />
                          <select
                            className="atlas-select"
                            aria-label="Inquadra una zona"
                            value={zonaCitta(focus?.target)?.id ?? "all"}
                            onChange={(e) => {
                              setDetail(false);
                              setTarget(e.target.value);
                              closeSmallPanel();
                            }}
                          >
                            <option value="all">Tutta la città</option>
                            {zoneInOrdine.map((z) => (
                              <option key={z.id} value={z.id}>
                                {z.nome}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <p className="atlas-fine">
                        I nomi sono quelli delle zone della città. Per il tuo
                        seggio consulta il Comune.
                      </p>
                    </>
                  )}
                  {tab === "Dati" && (
                    <div className="atlas-resources">
                      <h3 className="atlas-kicker">Comunali 2025</h3>
                      <button type="button" onClick={goTable}>
                        <Table2 />
                        Tabella delle sezioni
                        <ChevronRight />
                      </button>
                      <button type="button" onClick={goSources}>
                        <Info />
                        Fonti e limiti
                        <ChevronRight />
                      </button>
                      <button type="button" onClick={goFiles}>
                        <Download />
                        Dati e metadati
                        <ChevronRight />
                      </button>
                      <p className="atlas-fine">
                        77 perimetri sperimentali, senza conferma comunale. La sezione ospedaliera
                        78 è solo nei dati.
                      </p>
                      <h3 className="atlas-kicker">Altri atlanti</h3>
                      <Link href="/esplora/mappe?dato=affluenza">
                        <MapIcon />
                        Affluenza e voti nell’Atlante
                        <ArrowUpRight />
                      </Link>
                      <Link href="/atlante-territoriale">
                        <MapIcon />
                        Atlante territoriale
                        <ArrowUpRight />
                      </Link>
                      <p className="atlas-fine">
                        Le sezioni censuarie e quelle elettorali seguono confini
                        diversi. Il numero di una sezione vale solo nel suo
                        atlante.
                      </p>
                    </div>
                  )}
                </div>
                {tab !== "Dati" && (
                  <AtlasTableLink onClick={goTable}>78</AtlasTableLink>
                )}
              </>
            )}
          </div>
        )}
        <div inert={blocked}>
          {map ? (
            <>
              <MapLayer
                geo={map.geo}
                far={soft ? map.far : null}
                selected={id}
                select={select}
                colour={colour}
                caption={caption}
                names={names}
                opacity={opacity}
                panel={panel}
                detail={detail}
                focus={focus}
              />
              <AtlasReset
                reset={() => {
                  setId(0);
                  setDetail(false);
                  setTarget("all");
                }}
              />
            </>
          ) : (
            <div className="vote-unavailable" role="status">
              <MapPinned size={28} aria-hidden />
              <p>
                {map === null
                  ? "Cartografia non disponibile. I risultati restano consultabili nella scheda e nella tabella."
                  : "Caricamento della mappa…"}
              </p>
              {map === null && (
                <button type="button" className="atlas-back" onClick={goTable}>
                  Confronta le 78 sezioni
                </button>
              )}
            </div>
          )}
          <div className="atlas-legend">
            {!panel && (
              <div className="vote-quick">
                {picker}
                <label>
                  {turn === 1 ? "1° turno" : "2° turno"}
                  <ChevronDown size={13} aria-hidden />
                  <select
                    aria-label="Cambia turno"
                    value={turn}
                    className="atlas-select"
                    onChange={(e) => change(Number(e.target.value) as Round)}
                  >
                    <option value="1">Primo turno · 25–26 maggio 2025</option>
                    <option value="2">Ballottaggio · 8–9 giugno 2025</option>
                  </select>
                </label>
              </div>
            )}
            <VoteLegend
              theme={theme}
              title={panel ? active.name : ""}
              view={view}
              soft={soft}
              turn={turn}
              rows={rows}
            />
          </div>
          {id > 0 && !detail && (
            <button
              className="atlas-reopen text-xs font-semibold"
              type="button"
              aria-label={section(id) + " · apri dati"}
              onClick={() => select(id)}
            >
              <MapPinned size={16} aria-hidden />
              {section(id)}
              {pins.length
                ? " · " +
                  pins.length +
                  (pins.length === 1 ? " fissata" : " fissate")
                : ""}
              <ChevronRight size={16} aria-hidden />
            </button>
          )}
        </div>
        {detail && (
          <VoteDetail
            id={id}
            {...common}
            title={active.name}
            quality={quality}
            change={change}
            compact={!panel}
            close={shell.closeProfile}
            select={select}
            evidence={properties.get(id)}
            search={() => shell.openTools("Esplora", true)}
            focus={() => setTarget("selected")}
            pins={pins}
            toggle={(n) =>
              setPins((old) =>
                old.includes(n)
                  ? old.filter((x) => x !== n)
                  : [...old, n].slice(0, 3),
              )
            }
          />
        )}
      </section>
      <div className="atlas-library mx-auto max-w-6xl px-3 pt-4">
        <DataTable
          rows={rows}
          id={id}
          turn={turn}
          theme={theme}
          title={active.name}
          view={view}
          quality={quality}
          select={fromTable}
          back={back}
        />
      </div>
    </>
  );
}

export function AtlanteElettorale() {
  const data = useResource(loadResults);
  const map = useResource(loadMap);
  const streets = useResource(loadStreets);
  useEffect(() => {
    if (data === undefined) return;
    const hash = window.location.hash.slice(1);
    if (["confronto", "fonti", "download-elettorali"].includes(hash))
      jump(hash);
  }, [data]);
  return (
    <div className="atlas-explorer electoral-atlas min-w-0 text-foreground tabular-nums">
      <h1 className="sr-only">Atlante elettorale</h1>
      {data ? (
        <Explorer data={data} map={map} streets={streets} />
      ) : (
        <div className="vote-loader" role="status">
          <MapIcon size={28} aria-hidden />
          <h2 className="title-block">Atlante elettorale</h2>
          <p>Risultati ufficiosi e confini stimati.</p>
          {data === null ? (
            <>
              <p>
                Impossibile verificare i risultati. Consulta i file e le fonti
                qui sotto.
              </p>
              <Link className="atlas-back" href="/atlante-territoriale">
                Apri l’Atlante territoriale
              </Link>
            </>
          ) : (
            "Caricamento dello scrutinio…"
          )}
        </div>
      )}
      <div className="atlas-library mx-auto max-w-6xl px-3 py-4">
        <ElectoralSources
          back={() =>
            data ? jump("atlante-mappa") : window.scrollTo({ top: 0 })
          }
        />
      </div>
    </div>
  );
}
