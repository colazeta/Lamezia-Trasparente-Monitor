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
  { excerpt?: string; anchor?: string; caution?: string; comparisons?: string[] }
> = {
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
    comparisons: ["stilli", "vinella", "fhurnesta", "mbambiniallu"],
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
      credit: r.page
        ? [source.author, source.title, r.locator].join(" · ")
        : [
            source.publication,
            ...(r.source === "riti" ? [r.locator] : []),
          ].join(" · "),
    },
  ];
});

const agatone =
  "https://www.sambiase.com/index.php?Itemid=24&catid=57%3Al-angolo-della-poesia&id=98%3Aantonio-agatone&option=com_content&view=article";
const ippolito =
  "https://www.sambiase.com/index.php?Itemid=24&catid=57&id=99%3Adippolito-aurelio&option=com_content&view=article";
const additional: Poem[] = [
  {
    id: "tre-paesi",
    title: "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta",
    author: "Cesare Teodoro Mercuri",
    area: "sambiase",
    excerpt: "Tri ppaisi hanù jungiùtu,\nma ccu’ ccòlla assài ‘mbalùsa…",
    note: "Quale colla tiene insieme tre paesi? Mercuri, in arte mecete, torna sulla nascita di Lamezia e misura la distanza che ancora separa Nicastro, Sambiase e Sant’Eufemia.",
    credit: "Intervista di Marco Foti · Corriere di Lamezia, 29 agosto 2025",
    url: at(
      "https://www.corrieredilamezia.it/ilpunto/2025_08_29/il-punto-di-marco-foti-la-poesia-incontra-il-territorio-il-dialettofono-e-lingegnere-lamezia-termi-bbona-pinzata-mala-ndirizzata_55196/",
      "Cchi rricchìzzi hanù smuntàtu",
    ),
    words: ["nicastru", "sambiasi", "santafhemia"],
  },
  {
    id: "vii-sambiasii",
    title: "I vii e lli casi ancora i Sambiasii",
    author: "Antonio Agatone",
    area: "sambiase",
    excerpt: "quandu passu 'i 'na via",
    note: "Dal Bracciu alla Craparizza, la passeggiata si ferma davanti alle porte. Una tina lavata in strada e il grano steso ad asciugare bastano a riconoscere un paese che cambia.",
    credit: "Sambiase.com · Antonio Agatone, prima poesia",
    url: at(agatone, "I vii e lli casi ancora i Sambiasii"),
    words: ["strata", "vinella", "vindigna"],
  },
  {
    id: "juachi",
    title: 'I juachi "i" \'na vota',
    author: "Antonio Agatone",
    area: "sambiase",
    excerpt: "jucavamu assai all'ammucciatella;",
    note: "Agatone fa l’inventario dei giochi di strada. Tra trottole e nascondino spunta una camicia persa giocando e, sulla soglia di casa, la madre infuriata.",
    credit: "Sambiase.com · Antonio Agatone, seconda poesia",
    url: at(agatone, 'I JUACHI "i" \'NA VOTA'),
    words: ["strumbulu", "vinella", "ammucciari"],
  },
  {
    id: "misteru",
    title: "Misteru",
    author: "Antonio Agatone",
    area: "sambiase",
    excerpt: "guardu du' mari 'a 'ncurvatùra,",
    note: "Dall’altura di Sambiase lo sguardo segue la curva del mare. Quando scende il buio, sono le rane e la musica che sale dal paese a disegnare il paesaggio.",
    credit: "Sambiase.com · Antonio Agatone, sotto il titolo «Misteru»",
    url: at(agatone, "supra 'sta trempa 'i Sambiasi"),
    words: ["suli", "cori", "sambiasi"],
  },
  {
    id: "passata",
    title: "‘A vita è ‘na passata",
    author: "Aurelio d’Ippolito",
    area: "sambiase",
    excerpt: "Madonna quantu fhacci a chilli mura!",
    note: "Al cimitero i volti sulle lapidi si mettono a parlare. Le conversazioni immaginate fra vecchi amici fanno riaffiorare le rivalità e le vanità di quando erano vivi.",
    credit: "‘A vita è ‘na passata · Sambiase.com, poesia di apertura",
    url: at(ippolito, "Madonna quantu fhacci a chilli mura"),
    words: ["muartu", "guagliuni", "dinari"],
  },
  {
    id: "ritrattu",
    title: "U tiampu passa e puru a vanità",
    author: "Aurelio d’Ippolito",
    area: "sambiase",
    excerpt: "N'amicu m'ha mandatu nu ritrattu,",
    note: "Una fotografia di quinta elementare restituisce i bambini disposti a gradinata e il maestro accanto alla bandiera. Da un volto all’altro il poeta ricostruisce le strade prese dai compagni.",
    credit: "‘A vita è ‘na passata · Sambiase.com, poesia della foto di classe",
    url: at(ippolito, "U tiampu passa e puru a vanità"),
    words: ["tiampu", "ricuardi", "cori"],
  },
  {
    id: "ligea",
    title: "A ninna a Ligea",
    author: "Francesco Gaspare La Scala",
    area: "lametino",
    excerpt: "Amara fhu lla morti E duci u cantu.",
    note: "Sulla spiaggia i cavallucci marini depongono Ligea. Il canto della sirena passa a chi è rimasto sulla riva, dove un giorno saranno gli uomini a cantarle la ninna nanna.",
    credit: "Sambiase.com · Francesco La Scala, dopo i versi natalizi",
    url: at(sources.lascala.url, "A NINNA A LIGEA"),
    words: ["praja", "negghji", "stilli"],
  },
  {
    id: "africano",
    title: "‘A prighiera d’u Sindicu a Sant’Antoni",
    author: "L’Africano",
    area: "nicastro",
    excerpt: "S. Antoni biallu biallu",
    note: "Il sindaco chiede al santo di tornare in Comune dopo le elezioni. Il poeta alterna latino e dialetto per dare alla campagna elettorale il ritmo di una preghiera.",
    credit:
      "’A Sbumba · 13 giugno 1950 · Trascrizione di Gaia Materazzo, pp. 74–76",
    caution: "La firma è uno pseudonimo.",
    url: sourceUrl({ source: "festa", page: 74, locator: "pp. 74–76" }),
    words: ["sindicu", "cumuni", "fhesta"],
  },
];

export const poems = [...additional, ...fromDictionary];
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
