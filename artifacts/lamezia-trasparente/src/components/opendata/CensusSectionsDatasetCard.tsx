import { type CSSProperties, useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import { formatPublicTimeField } from "@/lib/time";
import { Choice, count, decimal, Figures, Night, Source, Values } from "./sheet/parts";
import { isRecord, number, text, useDistribution } from "./sheet/useDistribution";
import { Waiting } from "./sheet/Waiting";
import { IdiseAreaSection } from "./IdiseAreaSection";

const measures = {
  residents: { label: "Residenti", unit: "residenti" },
  households: { label: "Famiglie", unit: "famiglie" },
  dwellings: { label: "Abitazioni", unit: "abitazioni" },
} as const;
type Measure = keyof typeof measures;
type Point = [number, number];

interface Section {
  id: string;
  rings: Point[][];
  residents: number | null;
  households: number | null;
  dwellings: number | null;
  before: number | null;
}

// Dal blu della notte alla luce: più chiaro, più persone. Il vuoto resta vuoto.
const SHADES = ["hsl(213 45% 29%)", "hsl(206 42% 42%)", "hsl(186 34% 52%)", "hsl(46 62% 62%)", "hsl(38 100% 79%)"];
const WIDTH = 480;

function readSections(payload: unknown) {
  if (!isRecord(payload) || !Array.isArray(payload.features)) return null;
  const sections = payload.features.flatMap((feature): Section[] => {
    if (!isRecord(feature) || !isRecord(feature.properties)) return [];
    const { properties, geometry } = feature;
    const now = isRecord(properties.indicators_istat_2023) ? properties.indicators_istat_2023 : {};
    const old = isRecord(properties.indicators_istat_2021) ? properties.indicators_istat_2021 : {};
    const coordinates = isRecord(geometry) && Array.isArray(geometry.coordinates) ? geometry.coordinates : [];
    const rings = (isRecord(geometry) && geometry.type === "MultiPolygon"
      ? coordinates.flat() : coordinates) as Point[][];
    return [{
      id: text(properties.sezione_censimento_id) ?? "—", rings,
      residents: number(now.popolazione_totale), households: number(now.famiglie_totale),
      dwellings: number(now.abitazioni_totali), before: number(old.pop21),
    }];
  });
  const processed = isRecord(payload.metadata) ? text(payload.metadata.processingDate) : null;
  return { sections, processed };
}

/** Classi con lo stesso numero di sezioni: poche grandi non oscurano le altre. */
function classes(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return SHADES.slice(1).map((_, index) => sorted[Math.floor(((index + 1) * sorted.length) / SHADES.length)] ?? 0);
}

export function CensusSectionsDatasetCard() {
  const file = useDistribution("istat-census-sections-lamezia-2023", readSections);
  return file.state === "ready" ? <Sections {...file.data} /> : <><Waiting state={file.state} /><IdiseAreaSection /><Origin /></>;
}

function Sections({ sections, processed }: NonNullable<ReturnType<typeof readSections>>) {
  const [measure, setMeasure] = useState<Measure>("residents");
  const [picked, setPicked] = useState<string | null>(null);
  const map = useMemo(() => {
    const points = sections.flatMap((section) => section.rings.flat());
    if (!points.length) return null;
    const lon = points.map(([value]) => value), lat = points.map(([, value]) => value);
    const west = lon.reduce((a, b) => Math.min(a, b)), east = lon.reduce((a, b) => Math.max(a, b));
    const south = lat.reduce((a, b) => Math.min(a, b)), north = lat.reduce((a, b) => Math.max(a, b));
    const shrink = Math.cos((((south + north) / 2) * Math.PI) / 180);
    const scale = WIDTH / ((east - west) * shrink);
    return {
      height: Math.ceil((north - south) * scale),
      paths: sections.map((section) => section.rings.map((ring) => `M${ring.map(([x, y]) =>
        `${((x - west) * shrink * scale).toFixed(1)} ${((north - y) * scale).toFixed(1)}`).join("L")}Z`).join("")),
    };
  }, [sections]);

  const known = sections.filter((section) => section[measure] !== null);
  const values = known.map((section) => section[measure]!);
  const total = values.reduce((sum, value) => sum + value, 0);
  const limits = classes(values.filter((value) => value > 0));
  const shade = (value: number | null) => value === null ? "none"
    : SHADES[value <= 0 ? 0 : limits.filter((limit) => value >= limit).length]!;
  const selected = sections.find((section) => section.id === picked) ?? null;
  const biggest = [...known].sort((a, b) => b[measure]! - a[measure]!);
  const both = sections.filter((section) => section.residents !== null && section.before !== null).length;

  return (
    <>
      <div className="ds-pair">
        <Night
          caption={selected ? `Sezione ${selected.id.slice(6)}` : "Tutta la città · 2023"}
          value={count(selected ? selected[measure] : total)}
          unit={measures[measure].unit}
          aside={selected && <button type="button" className="min-h-11 underline" onClick={() => setPicked(null)}>Torna alla città</button>}
        >
          <Choice label="Che cosa colorare sulla mappa" value={measure} onChange={setMeasure}
            options={(Object.keys(measures) as Measure[]).map((key) => [key, measures[key].label] as const)} />
          {map && (
            <div className="ds-map">
              <svg viewBox={`-2 -2 ${WIDTH + 4} ${map.height + 4}`} role="img"
                aria-label={`Mappa delle ${sections.length} sezioni di censimento, ${measures[measure].label.toLowerCase()} nel 2023`}>
                {sections.map((section, index) => (
                  <path key={section.id} d={map.paths[index]} fill={shade(section[measure])} fillRule="evenodd"
                    pointerEvents="all"
                    style={section[measure] === null ? { stroke: "var(--ds-fog)", strokeWidth: 0.4 } : undefined}
                    onClick={() => setPicked(section.id === picked ? null : section.id)}>
                    <title>{`${count(section[measure])} ${measures[measure].unit}`}</title>
                  </path>
                ))}
                {selected && <path d={map.paths[sections.indexOf(selected)]} fill="none" pointerEvents="none" data-on="" />}
              </svg>
            </div>
          )}
          {values.length > 1 && (
            <ul className="ds-scale" aria-label={`${measures[measure].label} per sezione`}>
              {SHADES.map((tone, index) => (
                <li key={tone}>
                  <i style={{ "--tone": tone } as CSSProperties} />
                  {index === 0 ? `meno di ${count(limits[0])}` : index === SHADES.length - 1
                    ? `da ${count(limits[index - 1])}` : `${count(limits[index - 1])}–${count(limits[index]! - 1)}`}
                </li>
              ))}
            </ul>
          )}
        </Night>
        {selected ? (
          <Figures items={[
            { label: "Residenti 2023", value: count(selected.residents) },
            { label: "Residenti 2021", value: count(selected.before) },
            { label: "Famiglie", value: count(selected.households) },
            { label: "Abitazioni", value: count(selected.dwellings) },
          ]} />
        ) : (
          <Figures items={[
            { label: "Sezioni", value: count(sections.length), detail: "Confini del 2021" },
            { label: "Con dati 2023", value: count(known.length), detail: `${count(sections.length - known.length)} senza dato` },
            { label: "Con dati in entrambi gli anni", value: count(both), detail: "Solo queste si confrontano" },
            { label: "Persone per famiglia", value: decimal(perHousehold(sections)), detail: "Media 2023" },
          ]} />
        )}
      </div>

      <IdiseAreaSection map={map ? {width:WIDTH,height:map.height,sections:sections.map((s,i)=>({id:s.id,path:map.paths[i]!}))} : null}/>
      <Values
        title={`Le sezioni con più ${measures[measure].label.toLowerCase()}`}
        caption={`Prime dieci sezioni di censimento per ${measures[measure].label.toLowerCase()}, 2023`}
        head={["Sezione", "Residenti 2021", "Residenti 2023", "Famiglie", "Abitazioni"]}
        rows={biggest.slice(0, 10).map((section) => [
          section.id.slice(6), cell(section.before), cell(section.residents), cell(section.households), cell(section.dwellings),
        ])}
      >
        <p>Tutte le righe sono nei file. Il trattino indica un dato assente.</p>
      </Values>

      <Link href="/atlante-territoriale" className="ds-link">
        Vedi le sezioni sulla mappa della città <ArrowUpRight size={16} aria-hidden="true" />
      </Link>

      <Origin processed={processed} />
    </>
  );
}

const cell = (value: number | null) => (value === null ? "—" : count(value));
function perHousehold(sections: Section[]) {
  const rows = sections.filter((section) => section.residents !== null && section.households);
  const people = rows.reduce((sum, section) => sum + section.residents!, 0);
  const homes = rows.reduce((sum, section) => sum + section.households!, 0);
  return homes ? people / homes : null;
}

function Origin({ processed }: { processed?: string | null }) {
  const date = formatPublicTimeField(processed);
  return (
    <Source id="istat-census-sections-lamezia-2023"
      from={[{ label: "ISTAT, dati per sezioni di censimento", url: "https://www.istat.it/notizia/dati-per-sezioni-di-censimento/" }]}
      licence={{ label: "CC BY 4.0" }}
    >
      <p>
        Il GeoJSON contiene confini e indicatori, per i programmi cartografici. I colori dividono
        le sezioni abitate in cinque gruppi uguali.
      </p>
      {processed && date !== "—" && <p>File elaborato il {date}.</p>}
    </Source>
  );
}
