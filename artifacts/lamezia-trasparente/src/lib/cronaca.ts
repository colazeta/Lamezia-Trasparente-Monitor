import { tutteLeZone, zoneIndicate } from "./zoneDiLuogo";
import generale from "@/data/cronacaCatalogoGenerale.json";
import fatti from "@/data/cronacaAltriFatti.json";
import { luoghi, localizza } from "./cronacaLuoghi";
import { z } from "zod";
import {
  LTCEDS_SCHEMA_VERSION,
  validatePublicEventSemantics,
} from "@workspace/publication-standardisation/ltceds";
import catalogo from "@/data/cronacaCatalogo.json";
import edizione from "@/data/cronaca.json";
import elencoFasi from "@/data/cronacaFasi.json";

export const vociGenerali = generale.map(v => ({
  ...v, famiglia: "Cronaca generale", iccs_orientativo: "",
}));
export const voci = [...catalogo.voci, ...vociGenerali];
export const famiglie = [...new Set(voci.map((v) => v.famiglia))];
const perCodice = new Map(catalogo.voci.map((v) => [v.codice, v]));
// What the press reported afterwards. Never a judgement on the people involved.
export const fasi = elencoFasi;
const perFase = new Map(fasi.map((f) => [f.id, f]));
export const testate: Record<string, string> = {
  "www.ansa.it": "ANSA",
  "www.catanzaroinforma.it": "CatanzaroInforma",
  "www.calabrianews.it": "Calabria News",
  "www.lameziainforma.it": "LameziaInforma",
  "www.quotidianodelsud.it": "Il Quotidiano del Sud",
  "calabria7.news": "Calabria7",
  "www.lametino.it": "il Lametino",
  "www.tenonline.tv": "TEN TV",
  "www.videocalabria.it": "Video Calabria",
  "www.corrieredellacalabria.it": "Corriere della Calabria",
  "www.lameziaterme.it": "LameziaTerme.it",
  "cn24tv.it": "CN24TV",
  "www.lacnews24.it": "LaC News24",
  "www.radioazzurra.news": "Radio Azzurra",
  "cityonelamezia.it": "City One",
  "www.cityonelamezia.it": "City One",
  "www.soveratoweb.com": "Soverato Web",
  "www.corrieredilamezia.it": "Corriere di Lamezia",
};

const data = z.string().date().min(10);
const voce = z
  .object({
    offence_instance_id: z.string().uuid(),
    classification_basis: z.literal("behavioural_manual"),
    attempt_status: z.enum(["attempted", "completed", "unknown"]),
  })
  .strict();

const fonte = z
  .object({
    source_id: z.string().uuid(),
    source_type: z.enum(["news_agency", "press_secondary"]),
    url: z.string().refine((value) => {
      try {
        const url = new URL(value);
        return (
          url.protocol === "https:" &&
          !url.username &&
          !url.password &&
          !url.port &&
          !url.search &&
          !url.hash &&
          url.pathname !== "/" &&
          Object.hasOwn(testate, url.hostname)
        );
      } catch {
        return false;
      }
    }),
    published_at: data,
  })
  .strict();

// Only the reviewed public projection can enter the reader. Never load the monitor inbox.
const scheda = z
  .object({
    codici: z.array(z.string().refine((c) => perCodice.has(c))).min(1),
    fase: z.string().refine((f) => perFase.has(f)).optional(),
    evento: z
      .object({
        event_id: z.string().uuid(),
        schema_version: z.literal(LTCEDS_SCHEMA_VERSION),
        record_status: z.literal("published"),
        event_form: z.enum(["discrete", "continuous_episode"]),
        title: z.string().trim().min(5).max(180),
        summary: z.string().trim().min(10).max(500),
        procedural_summary: z.string().trim().min(1).max(120).optional(),
        temporal: z
          .object({
            start: data,
            end: data.optional(),
            precision: z.enum(["exact_date", "bounded_interval"]),
          })
          .strict(),
        privacy_tier: z.literal("suppressed"),
        locations: z
          .array(
            z
              .object({
                role: z.literal("occurrence"),
                municipality: z.literal("Lamezia Terme"),
                precision: z.literal("municipality"),
                sensitivity: z.literal("unknown"),
                privacy_transform: z.literal("suppressed"),
                geometry: z.null(),
              })
              .strict(),
          )
          .length(1),
        offences: z.array(voce).min(1),
        sources: z.array(fonte).min(2),
        quality: z
          .object({
            source_count: z.number().int(),
            has_source_conflict: z.boolean(),
            classification_pending: z.literal(true),
            privacy_review: z.literal("passed"),
          })
          .strict(),
        updated_at: z.string().datetime({ offset: true }),
      })
      .strict(),
  })
  .strict()
  .refine(({ evento: e, codici, fase }) => {
    const { start, end, precision } = e.temporal;
    const updated = e.updated_at.slice(0, 10);
    return (
      (!fase || !!e.procedural_summary) &&
      start >= "2025-01-01" &&
      (end ?? start) <= updated &&
      (precision === "exact_date" ? end === undefined : !!end && end > start) &&
      e.sources.every(
        (s) => s.published_at >= start && s.published_at <= updated,
      ) &&
      new Set(e.sources.map((s) => s.url)).size === e.sources.length &&
      new Set(e.sources.map((s) => testate[new URL(s.url).hostname])).size >= 2 &&
      e.quality.source_count === e.sources.length &&
      e.offences.length === codici.length &&
      new Set(codici).size === codici.length &&
      !validatePublicEventSemantics(e).length
    );
  });

export function leggiArchivio(input: unknown) {
  const result = z
    .object({
      catalogo: z.literal(catalogo.versione),
      schede: z.array(scheda),
    })
    .strict()
    .safeParse(input);
  if (!result.success) return null;
  const ids = new Set<string>();
  const documenti = new Map<string, string>();
  const url = new Map<string, string>();
  for (const { evento } of result.data.schede) {
    if (ids.has(evento.event_id)) return null;
    ids.add(evento.event_id);
    for (const s of evento.sources) {
      // The same article may document two distinct episodes.
      const key = s.url + "|" + s.published_at;
      if (
        (documenti.has(s.source_id) && documenti.get(s.source_id) !== key) ||
        (url.has(s.url) && url.get(s.url) !== s.source_id)
      )
        return null;
      documenti.set(s.source_id, key);
      url.set(s.url, s.source_id);
    }
  }
  return result.data.schede
    .map(({ evento, codici, fase }) => ({
      ...evento,
      fase: fase ? perFase.get(fase) : undefined,
      luogo: localizza(evento.event_id),
      tipi: codici.map((key) => perCodice.get(key)!),
      sources: evento.sources
        .map((s) => ({ ...s, testata: testate[new URL(s.url).hostname] }))
        .sort((a, b) => a.published_at.localeCompare(b.published_at)),
    }))
    .sort(
      (a, b) =>
        b.temporal.start.localeCompare(a.temporal.start) ||
        a.title.localeCompare(b.title, "it"),
    );
}

type Scheda = NonNullable<ReturnType<typeof leggiArchivio>>[number];
// Modello di lettura comune. Nessuna proiezione LTCEDS per i fatti generali.
export type Episodio = Pick<Scheda, "event_id" | "temporal" | "title" | "summary" |
  "procedural_summary" | "fase" | "luogo" | "tipi" | "offences" | "updated_at"> & {
  catalogo: "generale" | "criminologico";
  sources: Omit<Scheda["sources"][number], "source_type">[];
  quality: Pick<Scheda["quality"], "has_source_conflict" | "source_count">;
};

const generaleSchema = z.object({
  id: z.string().uuid(), giorno: data, verifica: data,
  codice: z.string().refine(c => vociGenerali.some(v => v.codice === c)),
  titolo: z.string().trim().min(5).max(180), testo: z.string().trim().min(10).max(500),
  luogo: z.string().refine(k => Object.hasOwn(luoghi, k)),
  fonti: z.array(z.object({ id: z.string().uuid(), url: fonte.shape.url, pubblicata: data }).strict()).min(2),
}).strict();

export function registroUnico(input: unknown): Episodio[] | null {
  const base = leggiArchivio(edizione);
  const extra = z.array(generaleSchema).safeParse(input);
  if (!base || !extra.success) return null;
  const righe: Episodio[] = base.map(e => ({ ...e, catalogo: "criminologico" }));
  const ids = new Set(base.map(e => e.event_id));
  const fonti = new Set(base.flatMap(e => e.sources.flatMap(s => [s.url, s.source_id])));
  const chiavi = new Set(base.map(e => e.temporal.start + normalizza(e.title)));
  for (const r of extra.data) {
    const key = r.giorno + normalizza(r.titolo);
    if (ids.has(r.id) || chiavi.has(key) || r.giorno < "2025-01-01") return null;
    ids.add(r.id);
    chiavi.add(key);
    const sources = r.fonti.map(s => ({
      url: s.url, source_id: s.id, published_at: s.pubblicata, testata: testate[new URL(s.url).hostname],
    })).sort((a, b) => a.published_at.localeCompare(b.published_at));
    if (new Set(sources.map(s => s.testata)).size < 2) return null;
    for (const s of sources) {
      if (fonti.has(s.url) || fonti.has(s.source_id) ||
          s.published_at < r.giorno || s.published_at > r.verifica) return null;
      fonti.add(s.url);
      fonti.add(s.source_id);
    }
    righe.push({
      catalogo: "generale", event_id: r.id, title: r.titolo, summary: r.testo,
      temporal: { start: r.giorno, precision: "exact_date" }, updated_at: r.verifica + "T00:00:00Z",
      fase: undefined, luogo: luoghi[r.luogo], sources,
      tipi: vociGenerali.filter(v => v.codice === r.codice), offences: [],
      quality: { has_source_conflict: false, source_count: sources.length },
    });
  }
  return righe.sort((a, b) => b.temporal.start.localeCompare(a.temporal.start) ||
    a.title.localeCompare(b.title, "it"));
}
export const archivio = registroUnico(fatti);
export const numeroArticoli = (items: Episodio[]) =>
  new Set(items.flatMap((e) => e.sources.map((s) => s.source_id))).size;

export function periodo(e: Episodio) {
  const { start, end } = e.temporal;
  return end && start.slice(0, 7) !== end.slice(0, 7)
    ? "intervallo"
    : start.slice(0, 7);
}

// An interval spanning two months belongs only to the separate interval row.
export function coperturaMensile(items: Episodio[], aggiornato: string) {
  const gruppi = new Map<string, Episodio[]>();
  const anno = Number(aggiornato.slice(0, 4));
  const mesi = (anno - 2025) * 12 + Number(aggiornato.slice(5, 7));
  for (let i = 0; i < mesi; i++) {
    const chiave = new Date(Date.UTC(2025, i, 1)).toISOString().slice(0, 7);
    gruppi.set(chiave, []);
  }
  for (const e of items) {
    const chiave = periodo(e);
    if (!gruppi.has(chiave)) gruppi.set(chiave, []);
    gruppi.get(chiave)!.push(e);
  }
  return Array.from(gruppi, ([chiave, episodi]) => ({
    chiave,
    schede: episodi.length,
    articoli: numeroArticoli(episodi),
  }));
}

function normalizza(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’']/g, " ");
}
export const vuoti = { catalogo: "", q: "", giorno: "", mese: "", famiglia: "", tipo: "", fonte: "", luogo: "", sviluppi: "" };
// "noti" and "nessuno" sit beside the single phases in the same filter.
function sviluppo(e: Episodio, scelta: string) {
  if (scelta === "noti") return !!e.procedural_summary;
  if (scelta === "nessuno") return !e.procedural_summary;
  return e.fase?.id === scelta;
}
const indicate = ({ luogo }: Pick<Episodio, "luogo">) =>
  zoneIndicate(luogo.livello === "Comune" ? [] : [luogo.area ?? luogo.id]);
/** Le zone del catalogo in cui cade il luogo indicato. «A Nicastro» sono tutte quelle di Nicastro, «a Lamezia» nessuna. */
export const zoneDellEpisodio = (e: Pick<Episodio, "luogo">) => tutteLeZone(indicate(e));
/** Il vecchio comune di un episodio di cui non si sa altro. */
export const soloNelComune = (e: Pick<Episodio, "luogo">) => indicate(e).comuni[0];
export function filtra(items: Episodio[], f: typeof vuoti) {
  const query = normalizza(f.q).trim().split(/\s+/);
  return items.filter((e) => {
    if (f.catalogo && f.catalogo !== e.catalogo) return false;
    if (f.giorno && (e.temporal.end || e.temporal.start !== f.giorno)) return false;
    if (f.luogo.startsWith("zona:")) {
      if (!zoneDellEpisodio(e).some((z) => "zona:" + z.id === f.luogo)) return false;
    } else if (f.luogo && f.luogo !== e.luogo.id) return false;
    if (f.sviluppi && !sviluppo(e, f.sviluppi)) return false;
    if (f.mese && (f.mese.length === 4 ? annoDelFatto(e) : periodo(e)) !== f.mese)
      return false;
    if (f.fonte && !e.sources.some((s) => s.testata === f.fonte)) return false;
    if (
      !e.tipi.some(
        (v) =>
          (!f.famiglia || v.famiglia === f.famiglia) &&
          (!f.tipo || v.codice === f.tipo),
      )
    )
      return false;
    const testo = normalizza(
      [
        e.title,
        e.luogo.nome,
        e.summary,
        e.procedural_summary,
        e.fase?.nome,
        ...e.tipi.flatMap((v) => [v.codice, v.tipologia, v.famiglia]),
        ...e.sources.map((s) => s.testata),
      ].join(" "),
    );
    return query.every((word) => testo.includes(word));
  });
}

export function annoDelFatto(e: Episodio) {
  const { start, end } = e.temporal;
  const anno = start.slice(0, 4);
  return end && !end.startsWith(anno) ? "Tra più anni" : anno;
}

// Each event contributes at most once to each bucket, even with multiple codes.
export function distribuzione(items: Episodio[], chiavi: (e: Episodio) => string[]) {
  const valori = new Map<string, number>();
  for (const e of items) {
    for (const k of new Set(chiavi(e))) valori.set(k, (valori.get(k) ?? 0) + 1);
  }
  return [...valori].sort(([a, x], [b, y]) => y - x || a.localeCompare(b, "it"));
}

// An interval can be counted only when its two ends fall in the same bucket.
export function serieStorica(items: Episodio[], fino: string, passo: 1 | 3, filtro = "") {
  const chiave = (iso: string) => {
    const m = Number(iso.slice(5, 7)) - 1;
    return iso.slice(0, 4) + "-" + String(1 + passo * Math.floor(m / passo)).padStart(2, "0");
  };
  const limite = fino.slice(0, 7);
  const gruppi = new Map<string, Episodio[]>();
  const fine = (Number(limite.slice(0, 4)) - 2025) * 12 + Number(limite.slice(-2));
  for (let i = 0; i < fine; i++) {
    const mese = new Date(Date.UTC(2025, i, 1)).toISOString().slice(0, 7);
    if (mese > limite) break;
    if (!filtro || filtro === "intervallo" || mese.startsWith(filtro))
      gruppi.set(chiave(mese), []);
  }
  let esclusi = 0;
  for (const e of items) {
    const { start, end } = e.temporal;
    const k = chiave(start);
    if ((end && chiave(end) !== k) || !gruppi.has(k)) {
      esclusi++;
      continue;
    }
    gruppi.get(k)!.push(e);
  }
  return { esclusi, righe: [...gruppi].map(([mese, eventi]) => ({ mese, eventi })) };
}
