import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import {
  INSTITUTIONAL_COMMISSION_ORGANI,
  INSTITUTIONAL_MEMBERSHIPS,
} from "../../../lib/db/src/institutional-officials-data";
import type { Knowledge } from "../../../lib/civic-atlas/src/knowledge-links";
import tari from "../../../data/public/norme/tari.json";
import assets from "../../../data/curated/territorio/beni_confiscati_lamezia_pilot.json";
import grammar from "../src/data/grammatica.json";
import { stories } from "../src/data/leggende";
import { canti, giorni, piatti } from "../src/data/natale";
import { poems } from "../src/data/poesie";
import { occasions, products } from "../src/data/sapori";
import { periods, traceHref } from "../src/data/tracce";
import { places, type HistoricPlace, type PlaceId } from "../src/data/tracceLuoghi";
import { entries, localities, readings, type Area } from "../src/data/vocabolario";
import { sourceUrl } from "../src/lib/vocabolario";
import type { institutionalSources } from "./civic-sessions";

const atlas = (area: Area | null) =>
  !area || area === "lametino" ? undefined : localities[area].atlas;
const document = (url: string) => url.replace(/#.*$/, "");
const wordHref = (id: string) => "/vocabolario/?voce=" + encodeURIComponent(id);

// The catalogue asks the bundler for file addresses. Here only its own
// description matters: an address that the build decides stays unknown.
async function catalogue() {
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      const [path, query] = specifier.split("?");
      if (query === "raw" && context.parentURL)
        return {
          url:
            "data:text/javascript," +
            encodeURIComponent(
              "export default " +
                JSON.stringify(readFileSync(new URL(path, context.parentURL), "utf8")),
            ),
          shortCircuit: true,
        };
      if (query?.startsWith("url"))
        return { url: "data:text/javascript,export default ''", shortCircuit: true };
      return next(specifier, context);
    },
  });
  try {
    return await import("../src/data/openDataDatasetRegistry");
  } finally {
    hooks.deregister();
  }
}

/** The numeral that names one standing committee. Joint sittings have two. */
export const committeeNumeral = (title: string) =>
  /^([IVX]+) Commissione\b/.exec(title)?.[1];

function bodies(): Knowledge["bodies"] {
  const source = (slug: string) => {
    const found = INSTITUTIONAL_MEMBERSHIPS.find((m) => m.organoSlug === slug);
    if (!found) throw Error("Body without a source " + slug);
    return found.sourceUrl;
  };
  return [
    { slug: "consiglio-comunale", name: "Consiglio comunale" },
    { slug: "giunta-comunale", name: "Giunta comunale" },
    ...INSTITUTIONAL_COMMISSION_ORGANI.map(({ slug, name }) => ({
      slug,
      name: name.replace(/a'(?!\p{L})/gu, "à"),
      numeral: committeeNumeral(name),
    })),
  ].map((b) => ({ ...b, source: source(b.slug) }));
}

// The act is cited in words. Read number and date, never guess them.
const months =
  "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split(" ");
export function executiveAct(text: string | undefined) {
  const match =
    /^Deliberazione di Giunta comunale n\. (\d+) del (\d{1,2})°? (\p{L}+) (\d{4})$/u.exec(text ?? "");
  const month = match ? months.indexOf(match[3]) + 1 : 0;
  return match && month
    ? {
        number: match[1],
        date: [match[4], String(month).padStart(2, "0"), match[2].padStart(2, "0")].join("-"),
      }
    : null;
}

// A lesson quotes a text already in the dictionary. A word belongs to it when
// the same document attests that very spelling, for one entry alone.
export function lessonWords(quote: string, url: string) {
  const text = quote.replaceAll("*", "").trim();
  const reading = readings.find(
    (r) => r.excerpt === text && document(sourceUrl(r)) === document(url),
  );
  const found = new Set<string>();
  for (const token of text.toLowerCase().split(/[^\p{L}‘’']+/u)) {
    if (token.length < 3) continue;
    const matches = entries.filter(
      (e) =>
        (!reading || reading.words.includes(e.id)) &&
        e.forms.some(
          (f) =>
            f.spelling.toLowerCase() === token &&
            document(sourceUrl(f)) === document(url),
        ),
    );
    if (matches.length === 1) found.add(matches[0].id);
  }
  return [...found];
}

function culture(): Pick<
  Knowledge,
  "words" | "texts" | "traditions" | "lessons" | "products" | "related"
> {
  const inPoems = new Set(poems.map((p) => p.id));
  const table = (id: string) => occasions.find((o) => o.id === id)?.words ?? [];
  // A story without a place on the map stays without one here too.
  const setting = (point: PlaceId | undefined) => {
    if (!point) return undefined;
    const place: HistoricPlace = places[point];
    return place.atlas ?? place.within;
  };
  return {
    words: entries.map((e) => ({
      id: e.id,
      title: e.lemma,
      description: e.italian,
      source: sourceUrl(e.forms[0]),
      places: [
        ...new Set(
          e.forms
            .filter((f) => f.kind !== "Da verificare")
            .flatMap((f) => atlas(f.area) ?? []),
        ),
      ],
    })),
    texts: [
      ...readings.map((r) => ({
        href:
          (inPoems.has(r.id) ? "/poesie/?testo=" : "/vocabolario/?testo=") +
          encodeURIComponent(r.id),
        id: "testo:" + r.id,
        title: r.title,
        genre: r.genre,
        source: sourceUrl(r),
        attested: atlas(r.area),
        words: "words" in r ? (r.words ?? []) : [],
      })),
      ...stories.map((s) => ({
        href: "/leggende/?storia=" + encodeURIComponent(s.id),
        id: "leggenda:" + s.id,
        title: s.title,
        genre: s.genre,
        source: s.sources[0].url,
        setting: setting(s.point),
        words: s.word ? [s.word.id] : [],
      })),
    ],
    traditions: [
      ...[...giorni, ...piatti, ...canti].map((t) => ({
        href: "/natale/#" + encodeURIComponent(t.id),
        id: t.id,
        title: t.title,
        sources: t.sources.map((s) => s.url),
        links: [
          ...(t.links ?? []).map((l) => l.href),
          ...(t.id === "vigilia" ? table("vigilie").map(wordHref) : []),
        ],
      })),
      {
        href: "/sapori/#festa-pasqua",
        id: "tavola-pasqua",
        title: "La tavola di Pasqua",
        sources: table("pasqua").flatMap((id) => {
          const word = entries.find((e) => e.id === id);
          return word ? [sourceUrl(word.forms[0])] : [];
        }),
        links: table("pasqua").map(wordHref),
      },
    ],
    lessons: grammar.lessons.map((l) => {
      const source = grammar.sources[l.source as keyof typeof grammar.sources];
      return {
        id: l.id,
        title: l.title,
        source: source.url,
        places: Object.values(localities)
          .filter((p) => source.area.split(" e ").includes(p.name))
          .map((p) => p.atlas),
        words: lessonWords(l.quote, source.url),
      };
    }),
    products: products.map((p) => ({
      id: p.id,
      title: p.name,
      source: p.source.url,
      places: p.places ?? [],
      specification: p.specification,
    })),
    related: periods.flatMap((p) =>
      p.sights.flatMap((s) =>
        (s.related ?? []).map((r) => [traceHref(s.id), r.href] as [string, string]),
      ),
    ),
  };
}

export async function civicKnowledge(
  sessions: ReturnType<typeof institutionalSources>["sessions"],
): Promise<Knowledge> {
  const { OPEN_DATA_DATASET_REGISTRY, OPEN_DATA_SOURCE_REGISTRY } = await catalogue();
  return {
    bodies: bodies(),
    sittings: sessions.map(({ id, kind, title, day }) => ({
      id,
      kind,
      day,
      numeral: committeeNumeral(title),
    })),
    regulations: [
      {
        id: tari.id,
        title: tari.titolo,
        acts: tari.atti.map((a) => ({
          id: a.id,
          body: a.organo,
          number: a.numero,
          date: a.data,
          publication: a.albo_id,
        })),
        versions: tari.versioni.map((v) => ({
          id: v.id,
          act: v.atto,
          url: v.fonte_url,
          sha256: v.sha256,
        })),
      },
    ],
    assets: assets.records.map((r) => ({
      slug: r.slug,
      name: r.name,
      cup: r.refunctionalization?.cup ?? null,
      act: executiveAct(r.refunctionalization?.municipal_act_reference),
      source: r.sources[0].url,
    })),
    sources: OPEN_DATA_SOURCE_REGISTRY.map(({ id, label }) => ({ id, label })),
    datasets: OPEN_DATA_DATASET_REGISTRY.map((d) => ({
      id: d.id,
      title: d.label,
      theme: d.themeId,
      source: d.sourceId,
      url: d.sourceUrl && /^https:\/\//.test(d.sourceUrl) ? d.sourceUrl : null,
      files: (d.distributions ?? [])
        .filter((f) => !f.metadataOnly)
        .map((f) => ({
          id: f.id,
          title: f.label,
          format: f.format,
          url: /^\/[^/]/.test(f.url) ? f.url : null,
        })),
    })),
    ...culture(),
  };
}
