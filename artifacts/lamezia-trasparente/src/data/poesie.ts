import { readings, sources, type Area } from "@/data/vocabolario";
import {
  formsIn,
  nameOf,
  normalise,
  sourceUrl,
  wordById,
} from "@/lib/vocabolario";

export type Poem = {
  id: string;
  title: string;
  author: string | null;
  area: Area;
  excerpt: string;
  note: string;
  credit: string;
  url: string;
  words: string[];
  dictionary?: boolean;
  comparisons?: string[];
  caution?: string;
};

// Editorial additions to existing readings. Keep citations, spellings and word
// links in the dictionary. A newspaper's name is never a poet's signature.
const details: Record<
  string,
  { credit?: string; excerpt?: string; anchor?: string; caution?: string; comparisons?: string[] }
> = {
  "tre-paesi": {"comparisons": ["nicastru", "sambiasi", "santafhemia"], "credit": "Intervista di Marco Foti · Corriere di Lamezia, 29 agosto 2025", "anchor": "Cchi rricchìzzi hanù smuntàtu"},
  "vii-sambiasii": {"comparisons": ["strata", "vinella", "vindigna"], "credit": "Sambiase.com · Antonio Agatone, prima poesia", "anchor": "I vii e lli casi ancora i Sambiasii"},
  "juachi": {"comparisons": ["strumbulu", "vinella", "ammucciari"], "credit": "Sambiase.com · Antonio Agatone, seconda poesia", "anchor": "I JUACHI \"i\" 'NA VOTA"},
  "misteru": {"comparisons": ["suli", "cori", "sambiasi"], "credit": "Sambiase.com · Antonio Agatone, sotto il titolo «Misteru»", "anchor": "supra 'sta trempa 'i Sambiasi"},
  "vita-passata": {"comparisons": ["muartu", "guagliuni", "dinari"], "credit": "‘A vita è ‘na passata · Sambiase.com, poesia di apertura", "anchor": "Madonna quantu fhacci a chilli mura"},
  "ritrattu": {"comparisons": ["tiampu", "ricuardi", "cori"], "credit": "‘A vita è ‘na passata · Sambiase.com, poesia della foto di classe", "anchor": "U tiampu passa e puru a vanità"},
  "ligea": {"comparisons": ["praja", "negghji", "stilli"], "credit": "Sambiase.com · Francesco La Scala, dopo i versi natalizi", "anchor": "A NINNA A LIGEA"},
  "africano": {"comparisons": ["sindicu", "cumuni", "fhesta"], "credit": "’A Sbumba · 13 giugno 1950 · Trascrizione di Gaia Materazzo, pp. 74–76", "caution": "La firma è uno pseudonimo."},
  "sposo-nicastro": {
    excerpt: "dammi tu ‘nu maritìallu",
    caution: "Titolo redazionale. Il giornale non è una firma d’autore.",
  },
  "vigne-nicastro": {
    excerpt: "Puru alli vigni dùnacci n’ucchijata",
    caution: "Titolo redazionale. Il giornale non è una firma d’autore.",
  },
  "ninna-bambiniallu": {
    excerpt: "U cialu cerni stilli\nParu paru.\nCadinu d'intra i vagghji\nCumu a nivi!",
    anchor: "Ninna allu Bambiniallu",
    comparisons: ["vinella", "fhurnesta", "mbambiniallu"],
  },
  "mamma-muraca": {
    excerpt:
      "Vu dicu puru iu ccu bbuci carma\nca un c’è nissunu miagghjiu di na mamma",
  },
  "saveru-borelli": {
    excerpt:
      "Nemmènu n'ha 'bbirtùtu ch'arrivava,\nèranu quarant'anni chi mancava.",
    anchor: "Ha turnatu 'u zzu Saveru",
  },
  santo: { caution: "Il titolo riprende il primo verso." },
  borelli: { anchor: "Làmpadi e candili" },
  "patrono-davoli": {
    excerpt: "U misi ‘i giugnu\na Sambiàsi ‘u fhistiggiàmu,",
    anchor: "U PATRUNI ‘I SAMBIASI",
  },
  "festa-bella": {
    excerpt:
      "ccu lla nonna da manu caminava e rughi rughi alli parianti mi purtava",
  },
  "partenza-galli": {
    excerpt:
      "Ti 'ndi ricùardi quandu...\niu ti guardava ddintra l'ùacchji chjàri",
    caution:
      "La trascrizione online riporta «Catini» e attribuisce i versi a Dario Galli. Manca il riscontro a stampa.",
  },
  tasse: {
    excerpt: "O Sant’Antoni chi si santu e vali,",
    caution:
      "Titolo redazionale. La trascrizione consultata non indica la firma.",
  },
  cerio: {
    excerpt: "Su ridutti a stu Cumuni",
    caution: "La trascrizione consultata non indica la firma.",
  },
  "natale-borelli": {
    excerpt: "Trasia dicèmbri e ll'aria pruthumàva,",
    anchor: "QUANDU VINIA NATALI",
  },
  vigilia: {
    excerpt:
      "Thra na chjaccjara e nathra a sirata passava.\nAspittandu a campana quandu sunava.",
  },
};

function at(url: string, anchor?: string) {
  return anchor ? url + "#:~:text=" + encodeURIComponent(anchor) : url;
}

const fromDictionary = readings.flatMap<Poem>((r) => {
  if (r.genre !== "Poesia") return [];
  const extra = details[r.id];
  const source = sources[r.source];
  const [signature] = r.byline.split(" · ");
  const unsigned = signature === "La Nuova Stampa" || signature === "A Sbumba";
  const galli = r.id === "partenza-galli";
  return [
    {
      id: r.id,
      title: galli ? "Catini" : r.title,
      author: unsigned ? null : signature,
      area: r.area,
      excerpt: r.excerpt ?? extra?.excerpt ?? "",
      note: r.meaning,
      words: r.words,
      comparisons: extra?.comparisons,
      dictionary: true,
      caution: extra?.caution,
      url: galli
        ? "https://dialettoconflentese.blogspot.com/2010/03/dario-galli-dialetto-nicastrese.html"
        : at(sourceUrl(r), extra?.anchor),
      credit: extra?.credit ?? (r.page
        ? [source.author, source.title, r.locator].join(" · ")
        : [
            source.publication,
            ...(r.source === "riti" ? [r.locator] : []),
          ].join(" · ")),
    },
  ];
});

export const poems = fromDictionary;
export const signatures = [
  ...new Set(poems.map((p) => p.author).filter((a): a is string => !!a)),
].sort((a, b) => a.localeCompare(b, "it"));
export const scopes = [...new Set(poems.map((p) => p.area))].sort();

const fields = new Map(
  poems.map((p) => {
    const reading = p.dictionary && readings.find((r) => r.id === p.id);
    const words = [...p.words, ...(p.comparisons ?? [])].flatMap((id) => {
      const word = wordById.get(id)!;
      return [
        word.lemma,
        word.italian,
        ...(reading ? formsIn(reading, word).map((f) => f.spelling) : []),
      ];
    });
    return [
      p,
      normalise(
        [
          p.title,
          p.author,
          nameOf(p.area),
          p.excerpt,
          p.note,
          p.credit,
          reading ? reading.title : "",
          ...words,
        ].join(" "),
      ),
    ];
  }),
);

export function searchPoems(query: string, author: string, area: string) {
  const tokens = normalise(query).split(" ");
  return poems.filter(
    (p) =>
      (!author || (p.author ?? "-") === author) &&
      (!area || p.area === area) &&
      tokens.every((token) => fields.get(p)!.includes(token)),
  );
}
