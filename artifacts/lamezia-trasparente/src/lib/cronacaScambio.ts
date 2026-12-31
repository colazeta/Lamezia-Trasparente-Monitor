import {
  annoDelFatto,
  archivio,
  famiglie,
  fasi,
  periodo,
  testate,
  voci,
  vuoti,
  soloNelComune,
  zoneDellEpisodio,
  type Episodio,
} from "./cronaca";
import { nomiZone } from "./zoneCitta";

type Filtri = typeof vuoti;
const parametri: [string, keyof Filtri][] = [
  ["q", "q"],
  ["catalogo", "catalogo"],
  ["giorno", "giorno"],
  ["periodo", "mese"],
  ["famiglia", "famiglia"],
  ["tipo", "tipo"],
  ["testata", "fonte"],
  ["luogo", "luogo"],
  ["sviluppi", "sviluppi"],
];
export const sviluppiAmmessi = ["noti", ...fasi.map((f) => f.id), "nessuno"];

const ammessi: Record<keyof Filtri, (valore: string) => boolean> = {
  q: (v) => v.length <= 120,
  catalogo: (v) => ["generale", "criminologico"].includes(v),
  giorno: (v) => !!archivio?.some(e => !e.temporal.end && e.temporal.start === v),
  mese: (v) => !!archivio?.some((e) => periodo(e) === v || annoDelFatto(e) === v),
  famiglia: (v) => famiglie.includes(v),
  tipo: (v) => voci.some((t) => t.codice === v),
  fonte: (v) => Object.values(testate).includes(v),
  luogo: (v) =>
    !!archivio?.some((e) =>
      v.startsWith("zona:")
        ? zoneDellEpisodio(e).some((z) => "zona:" + z.id === v)
        : e.luogo.id === v,
    ),
  sviluppi: (v) => sviluppiAmmessi.includes(v),
};

// Unknown values are dropped, so an old link still opens a readable page.
export function leggiFiltri(search: string): Filtri {
  const query = new URLSearchParams(search);
  const f = { ...vuoti };
  for (const [nome, campo] of parametri) {
    const valore = query.get(nome)?.trim();
    if (valore && ammessi[campo](valore)) f[campo] = valore;
  }
  if (f.giorno) f.mese = "";
  return f;
}

export function scriviFiltri(f: Filtri) {
  const query = new URLSearchParams();
  for (const [nome, campo] of parametri) {
    const valore = f[campo].trim();
    if (valore) query.set(nome, valore);
  }
  const testo = query.toString();
  return testo && "?" + testo;
}

const ANCORA = "#fatto-";
export const ancora = (id: string) => ANCORA + id;
export const episodioDa = (hash: string) =>
  hash.startsWith(ANCORA)
    ? archivio?.find((e) => e.event_id === hash.slice(ANCORA.length))
    : undefined;

const AVVERTENZA =
  "Rassegna stampa parziale. Non misura i reati e non accerta responsabilità.";
const colonne: [string, (e: Episodio, pagina: string) => string][] = [
  ["id", (e) => e.event_id],
  ["catalogo", (e) => e.catalogo],
  ["dal", (e) => e.temporal.start],
  ["al", (e) => e.temporal.end ?? e.temporal.start],
  ["titolo", (e) => e.title],
  ["descrizione", (e) => e.summary],
  ["codici", (e) => e.tipi.map((t) => t.codice).join(" | ")],
  ["tipologie", (e) => e.tipi.map((t) => t.tipologia).join(" | ")],
  ["zona", (e) => {
    const comune = soloNelComune(e);
    return comune ? `${comune.nome}, una delle ${comune.zone.length} zone` : nomiZone(zoneDellEpisodio(e));
  }],
  ["luogo", (e) => e.luogo.nome],
  ["precisione_luogo", (e) => e.luogo.livello],
  ["fase", (e) => e.fase?.nome ?? ""],
  ["sviluppi", (e) => e.procedural_summary ?? ""],
  ["fonti_discordanti", (e) => (e.quality.has_source_conflict ? "sì" : "no")],
  ["testate", (e) => [...new Set(e.sources.map((s) => s.testata))].join(" | ")],
  ["articoli", (e) => e.sources.map((s) => s.url).join(" | ")],
  ["verifica", (e) => e.updated_at.slice(0, 10)],
  ["scheda", (e, pagina) => pagina + ancora(e.event_id)],
  ["avvertenza", () => AVVERTENZA],
];

const cella = (v: string) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
export function csv(items: Episodio[], pagina: string) {
  return [
    colonne.map(([nome]) => nome),
    ...items.map((e) => colonne.map(([, valore]) => cella(valore(e, pagina)))),
  ]
    .map((riga) => riga.join(","))
    .join("\r\n");
}
