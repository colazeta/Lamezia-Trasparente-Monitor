import { Link } from "wouter";
import { z } from "zod";
import { giorno } from "./fascicoli";

const count = z.number().int().nonnegative();
const cig = z.string().regex(/^[A-Z0-9]{10}$/);
const cup = z.string().regex(/^[A-Z]\d{2}[A-Z]\d{11}$/);
const places = z
  .array(
    z.object({
      id: z.string().regex(/^(?:quartiere|anncsu|area|loc|edificio):[a-z0-9._-]+$/i),
      label: z.string().min(1),
      method: z.enum(["testo", "documento"]),
    }),
  )
  .nonempty();
export const identita = z.object({
  schemaVersion: z.literal("civic-entities.v1"),
  observedOn: z.string().date().nullable(),
  atlas: z.boolean(),
  coverage: z.object({ operators: count, cigsWithOperator: count, places: count, works: count }),
  operatorsByCig: z.record(
    cig,
    z
      .array(
        z.object({
          key: z.string().regex(/^[a-f0-9]{32}$/),
          role: z.string().min(1),
          solo: z.boolean(),
          date: z.string().date(),
        }),
      )
      .nonempty(),
  ),
  placesByCig: z.record(cig, places),
  placesByCup: z.record(cup, places),
  worksByCup: z.record(cup, z.object({ id: z.string(), title: z.string().min(1) })),
});
type Indice = z.infer<typeof identita>;
type Atto = { cig: string; cups: string[]; status: string };

export function valido(e: Indice, rows: Atto[]) {
  const valid = rows.filter((r) => r.status === "linked" || r.status === "no-cup");
  const cigs = new Set(valid.map((r) => r.cig));
  const cups = new Set(valid.flatMap((r) => r.cups));
  const suppliers = Object.values(e.operatorsByCig).flat();
  const geo = [...Object.values(e.placesByCig), ...Object.values(e.placesByCup)].flat();
  return (
    [...Object.keys(e.operatorsByCig), ...Object.keys(e.placesByCig)].every((id) => cigs.has(id)) &&
    Object.keys(e.placesByCup).every((id) => cups.has(id)) &&
    Object.entries(e.worksByCup).every(
      ([id, work]) => cups.has(id) && work.id === "intervento:piano:" + id,
    ) &&
    e.coverage.operators === new Set(suppliers.map((s) => s.key)).size &&
    e.coverage.cigsWithOperator === Object.keys(e.operatorsByCig).length &&
    (!suppliers.length || !!e.observedOn) &&
    e.coverage.places === new Set(geo.map((p) => p.id)).size &&
    e.coverage.works === Object.keys(e.worksByCup).length &&
    (e.atlas || !(geo.length || e.coverage.works))
  );
}

export function relazioni(e: Indice | undefined, row: Atto) {
  const operators = e?.operatorsByCig[row.cig] ?? [];
  const works = row.cups.flatMap((c) => e?.worksByCup[c] ?? []);
  const mentions = [
    ...(e?.placesByCig[row.cig] ?? []).map((p) => ({ ...p, source: "CIG " + row.cig })),
    ...row.cups.flatMap((c) =>
      (e?.placesByCup[c] ?? []).map((p) => ({ ...p, source: "CUP " + c })),
    ),
  ];
  return { operators, works, mentions };
}

export function Identita({ indice, row }: { indice?: Indice; row: Atto }) {
  const { operators, works, mentions } = relazioni(indice, row);
  if (!operators.length && !works.length && !mentions.length) return null;
  return (
    <div>
      {operators.map(({ key, role, solo, date }, i) => (
        <Link key={key} href={"/incarichimetro?fornitore=" + key}>
          {solo ? "Aggiudicatario" : role.toLocaleLowerCase("it") + " " + (i + 1)} · {giorno(date)}{" "}
          ↗
        </Link>
      ))}
      {works.map(({ id, title }) => (
        <Link key={id} href={"/temi?rif=" + encodeURIComponent(id)}>
          Intervento proposto · {title}
        </Link>
      ))}
      {mentions.map(({ id, label, source }) => (
        <Link key={source + id} href={"/temi?luogo=" + encodeURIComponent(id)}>
          {label} · citato in {source}
        </Link>
      ))}
    </div>
  );
}
