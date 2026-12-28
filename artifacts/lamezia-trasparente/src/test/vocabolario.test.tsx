import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import axe from "axe-core";
import { geoEntity } from "../../../../lib/civic-atlas/src/geography";
import {
  entries,
  localities,
  readings,
  sources,
  type Reference,
} from "@/data/vocabolario";
import {
  dictionaryPath,
  dictionaryView,
  formsIn,
  normalise,
  parallelsFor,
  readingKeys,
  sourceUrl,
  textsFor,
  wordById,
} from "@/lib/vocabolario";
import { Vocabolario } from "@/pages/Vocabolario";

const view = (q: string) => dictionaryView(new URLSearchParams(q));
const show = (q = "") => {
  window.history.replaceState(null, "", dictionaryPath + "?" + q);
  return render(<Vocabolario />);
};
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("Vocabolario lametino", () => {
  it("parte dalla prima pagina e conserva la ricerca al rientro dalla scheda", () => {
    const { container } = show();
    const list = container.querySelector<HTMLElement>("#voc-index")!;
    expect(within(list).queryByText("← Precedenti")).toBeNull();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "autu" } });
    fireEvent.click(within(list).getByText("atu · autu"));
    expect(screen.queryByRole("button", { name: "Scheda successiva" })).toBeNull();
    expect(container.querySelector(".voc-form u")).toHaveTextContent("u");
    const trigger = list.querySelector<HTMLButtonElement>('[aria-expanded="true"]')!;
    expect(trigger.parentElement?.nextElementSibling).toBe(screen.getByRole("article"));
    fireEvent.click(screen.getByText("Fonti e attestazioni"));
    expect(screen.getByText("Fonti e attestazioni").closest("details")).toHaveAttribute("open");
    fireEvent.click(trigger);
    expect(screen.getByRole("searchbox")).toHaveValue("autu");
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("distingue la veste dalla coda dell’animale e le due fogge del costume", () => {
    expect(view("area=nicastro&q=maccaturu").selected?.id).toBe("maccaturu");
    expect(view("area=sambiase&q=spalliari").selected?.id).toBe("spalliari");
    expect(view("area=nicastro&q=spalliari").results).toHaveLength(0);
    expect(textsFor("cuda-abito").map(t => t.id)).toContain("annus-abito");
    expect(textsFor("cuda").map(t => t.id)).not.toContain("annus-abito");
    const poem = readings.find(t => t.id === "davoli-vestizione")!;
    expect(formsIn(poem, wordById.get("bustinu")!).map(f => f.spelling)).toEqual(["mbustìnu"]);
    expect(formsIn(poem, wordById.get("niuru")!).map(f => f.spelling)).toEqual(["nìuru", "nìura"]);
  });

  it("rinvia alla colonna di Pardi senza confondere le lamine con l’utensile", () => {
    expect(view("area=nicastro&q=cocchiare").selected?.id).toBe("cucchjara");
    const word = wordById.get("cucchjara")!;
    expect(word.compare).not.toBe("cucchiarelle");
    expect(word.origins?.[0].status).toBe("Ipotesi");
    expect(sourceUrl(word.forms.find(f => f.source === "pardi98")!)).toMatch(/#page=124$/);
  });

  it("privilegia la grafia del proverbio rispetto alle altre pagine della raccolta", () => {
    const proverb = readings.find(t => t.id === "buoi-parola")!;
    const men = wordById.get("uamini")!;
    expect(men.forms.some(f => f.spelling === "Uamini" && f.page === 1)).toBe(true);
    expect(formsIn(proverb, men).map(f => f.spelling)).toEqual(["ùamini"]);
    expect(formsIn(proverb, wordById.get("voi")!)[0].detail).toBe("Plurale");
    expect(view("vista=proverbi&area=sambiase&tema=Lavoro&q=gile").selected?.id).toBe("manto-gile");
  });

  it("separa la grafia del ferro nei due proverbi della stessa raccolta", () => {
    const iron = wordById.get("fhiarru")!;
    const spelling = (id: string) =>
      formsIn(readings.find(t => t.id === id)!, iron).map(f => f.spelling);
    expect(spelling("ferro-caldo")).toEqual(["fhiarru"]);
    expect(spelling("limite-ferro")).toEqual(["fhìarru"]);
  });
  it("distingue i canti di Lumini e il proverbio lametino dalla raccolta sambiasina", () => {
    expect(view("area=nicastro&q=ataru").selected?.id).toBe("ataru");
    expect(view("area=sambiase&q=assettanu").selected?.id).toBe("assetta");
    expect(view("vista=testi&area=nicastro&q=lumini").selected?.id).toBe("lumini-x");
    expect(view("vista=proverbi&area=sambiase&q=maturu").selected?.id).toBe("pera-matura");
    expect(view("vista=proverbi&area=lametino&q=ammazzanu").selected?.id).toBe("amici-maiale");
    expect(wordById.get("ataru")?.forms[0].page).toBe(125);
    expect(textsFor("ancilicchj").map(t => t.id)).toEqual(["lumini-ix"]);
  });
  it("collega le due grafie di pastìlli al verso della Vigilia", () => {
    for (const q of ["pastilli", "pastìlli", "castagne secche"]) {
      expect(view("q=" + q).selected?.id).toBe("pastilli");
    }
    const entry = wordById.get("pastilli")!;
    const poem = textsFor(entry.id).find((t) => t.id === "vigilia")!;
    expect(formsIn(poem, entry).map((f) => f.spelling)).toEqual(["pastilli"]);
  });

  it("riconduce le due grafie dei lavoratori alla memoria di Borrello", () => {
    for (const q of ["palmentari", "palmintari"]) {
      expect(view("area=sambiase&q=" + q).selected?.id).toBe("palmintari");
      expect(view("vista=testi&genere=Memoria&q=" + q).selected?.id).toBe(
        "piazza-vendemmia",
      );
    }
    expect(view("area=nicastro&q=palarchio").results).toHaveLength(0);
    expect(view("vista=proverbi&q=ciampa+ova").selected?.id).toBe("passo-uova");
    expect(view("vista=proverbi&area=sambiase&q=ciampa+ova").results).toHaveLength(0);
  });

  it("torna dalla parola di Zangarona alla leggenda dell’anello", () => {
    show("voce=jestima");
    expect(screen.getByRole("link", { name: /anello delle Fate/ })
      .getAttribute("href")).toBe("/leggende/?storia=anello");
  });

  it("sfoglia l’indice in entrambe le direzioni mantenendo l’area", () => {
    const rows = view("area=nicastro").results;
    const { container } = show("area=nicastro");
    const list = container.querySelector<HTMLElement>("#voc-index")!;
    expect(list.querySelectorAll("button:not(.save-button)").length).toBeLessThanOrEqual(42);
    expect(list.querySelectorAll(".save-button")).toHaveLength(40);
    fireEvent.click(within(list).getByText("Successivi →"));
    expect(view(location.search).selected).toBe(rows[40].item);
    expect(new URLSearchParams(location.search).get("area")).toBe("nicastro");
    fireEvent.click(within(list).getByText("← Precedenti"));
    expect(view(location.search).selected).toBe(rows[0].item);
  });

  it("distingue gli accenti, i significati e le forme verbali dello spoglio", () => {
    expect(entries.length).toBeGreaterThanOrEqual(1000);
    expect(view("q=cantaru").results.map((r) => r.item.id)).toEqual(
      expect.arrayContaining(["cantaru", "cantaru-peso"]),
    );
    expect(view("q=cantu&area=nicastro").selected?.id).toBe("cantu-luogo");
    expect(view("q=cantu&area=lametino").selected?.id).toBe("cantu-voce");
    expect(view("q=jiu&area=nicastro").selected).toBe(wordById.get("jiri"));
    expect(view("q=chiarusu&area=sambiase").results).toHaveLength(0);
    expect(textsFor("chiarusu").map((r) => r.id)).toContain("vigne-nicastro");
    expect(textsFor("nivi").map((r) => r.id)).toContain("ninna-bambiniallu");
    expect(view("ordine=italiano&iniziale=V&q=vino+rosato").selected?.id).toBe(
      "chiarusu",
    );
  });

  it("distingue il mattone dall’impasto e mantiene le varianti nella stessa scheda", () => {
    expect(view("q=vriastu").results.map((r) => r.item.id).sort()).toEqual([
      "vriastu",
      "vriastu-impasto",
    ]);
    expect(view("q=vriastu&area=sambiase").selected?.id).toBe("vriastu-impasto");
    expect(view("q=sbercia").selected?.id).toBe("spergia");
    expect(sourceUrl(wordById.get("vriastu")!.forms[0])).toBe(
      sources.termini.url + "#page=9",
    );
    expect(textsFor("putiga").map((t) => t.id)).toContain("botteghe-sambiase");
    expect(textsFor("trappitu").map((t) => t.id)).toContain("campi-sambiase");
  });

  it("distingue le due soste di Saveru e la forma del detto su Pasquale", () => {
    expect(wordById.get("fhirmava")?.forms.filter((f) => f.readingId === "saveru-borelli").map((f) => f.locator)).toEqual([
      "v. 11",
      "v. 32",
    ]);
    expect(wordById.get("cupiallu")?.forms).toContainEqual(
      expect.objectContaining({ spelling: "cupìalli", readingId: "saveru-borelli" }),
    );
    expect(textsFor("dijuna").map((t) => t.id)).toEqual(["digiuno"]);
  });

  it("keeps every saying discoverable by genre, theme and attested spelling", () => {
    const all = view("vista=proverbi");
    const subset = readings.filter((t) =>
      ["Proverbio", "Detto", "Modo di dire"].includes(t.genre),
    );
    expect(new Set(all.results.map((r) => r.item))).toEqual(new Set(subset));
    for (const { item, label, sub } of all.results) {
      if (!("genre" in item)) throw new Error(item.id);
      expect(label).toBe(item.excerpt);
      expect(sub.trim()).not.toBe("");
      expect(sub).toBe(item.saying?.translation);
    }
    expect(subset.length).toBeGreaterThanOrEqual(225);
    // Two fixed expressions are documented as whole dictionary entries.
    expect(subset.filter((t) => readingKeys(t).length < 2)
      .map((t) => readingKeys(t)[0]).sort())
      .toEqual(["papanella-coppia", "sarvu-piconi"]);
    expect(view("vista=proverbi&area=nicastro&genere=Proverbio").results.length).toBeGreaterThanOrEqual(18);
    expect(view("vista=proverbi&area=nicastro&q=abballanu").selected?.id).toBe("gatto-topi");
    expect(subset.filter((t) => t.genre === "Proverbio").length).toBeGreaterThanOrEqual(198);
    expect(view("vista=proverbi&area=lametino&q=finistrelli").selected?.id).toBe("sole-finestrelle");
    expect(view("vista=proverbi&area=eufemia&q=finistrelli").results).toHaveLength(0);
    expect(view("vista=proverbi&genere=Proverbio&q=quintali").selected?.id).toBe("quintale-sale");
    const phrases = subset.map((t) => normalise(t.excerpt ?? ""));
    expect(new Set(phrases).size).toBe(subset.length);
    for (const t of subset) {
      expect(t.excerpt?.trim()).toBeTruthy();
      expect(t.excerpt).not.toBe(t.title);
      expect(t.saying?.translation.trim()).toBeTruthy();
      for (const id of readingKeys(t)) {
        const forms = formsIn(t, wordById.get(id)!);
        expect(forms.some((f) =>
          normalise(t.excerpt!).includes(normalise(f.spelling)),
        )).toBe(true);
      }
      expect(t.saying?.example).toBeTruthy();
      const p = new URLSearchParams({
        vista: "proverbi",
        tema: t.saying!.topic,
        genere: t.genre,
        testo: t.id,
        q: normalise(t.excerpt!),
      });
      expect(dictionaryView(p).selected).toBe(t);
    }
    expect(view("vista=proverbi&area=nicastro&q=miadicu").selected?.id).toBe(
      "medico",
    );
    expect(new Set(view("vista=proverbi&area=eufemia").results.map((r) => r.item))).toEqual(
      new Set(subset.filter((t) => t.area === "eufemia")),
    );
    expect(view("vista=proverbi&area=sambiase&q=licerti").results).toHaveLength(
      0,
    );
    expect(view("vista=proverbi&genere=Poesia&testo=mamma").unavailable).toBe(
      true,
    );
    expect(view("vista=proverbi&q=bruschette").selected?.id).toBe("olio-vino");
  });
  it("keeps the saying view during filters, navigation and reset and links to the right word", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: /^Proverbi/ }));
    fireEvent.click(screen.getByRole("button", { name: "Battute" }));
    fireEvent.change(screen.getByLabelText("Genere del testo"), {
      target: { value: "Modo di dire" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Una frase a caso" }));
    expect(view(window.location.search)).toMatchObject({
      proverbs: true,
      topic: "Battute",
      genre: "Modo di dire",
      unavailable: false,
    });
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "licerti" },
    });
    fireEvent.keyDown(screen.getByRole("searchbox"), {key:"Enter"});
    const card = within(screen.getByRole("article"));
    expect(card.getByRole("heading", { level: 2 })).toHaveTextContent(
      "licèrti",
    );
    fireEvent.click(card.getByRole("button", { name: /licèrti/ }));
    expect(window.location.search).toBe("?voce=licerti");
    fireEvent.click(
      card.getByRole("button", { name: /Va’ a catturare lucertole!/ }),
    );
    expect(window.location.search).toBe("?vista=proverbi&testo=lucertole");
    fireEvent.change(screen.getByLabelText("Area di attestazione"), {
      target: { value: "eufemia" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Mostra tutte le espressioni" }),
    );
    expect(window.location.search).toBe("?vista=proverbi");
  });
  it("mostra la forma dialettale, la traduzione e la pagina della fonte", () => {
    show("vista=proverbi&testo=sarto");
    const card = within(screen.getByRole("article"));
    expect(card.getByRole("link", { name: /Scene di vita/ })).toHaveAttribute(
      "href",
      sources.scene.url + "#page=1",
    );
    expect(card.getByRole("heading", { level: 2 })).toHaveTextContent(
      "U mastru custuliri perdi l'acu e si gratta lla capu.",
    );
    expect(card.getByText("Il sarto perde l’ago e si gratta la testa.")).toBeVisible();
    for (const q of ["fhiarru vo vattutu", "il ferro va battuto"]) {
      expect(view("vista=proverbi&q=" + encodeURIComponent(q)).selected?.id).toBe("ferro-caldo");
    }
  });
  it("uses stable, distinct keys for every sense and reading", () => {
    const items = [...entries, ...readings];
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    for (const item of items) {
      expect(item.id).toMatch(/^[a-z0-9-]+$/);
      expect(
        view(("lemma" in item ? "voce" : "testo") + "=" + item.id).selected,
      ).toEqual(item);
    }
    for (const place of Object.values(localities))
      expect(geoEntity(place.atlas)?.id).toBe(place.atlas);
  });
  it("documents spellings and etymologies independently with working internal links", () => {
    const used = new Set();
    function check(ref: Reference) {
      used.add(ref.source);
      expect(new URL(sourceUrl(ref)).protocol).toBe("https:");
      expect(ref.locator.trim()).not.toBe("");
      expect(sources[ref.source].author.trim()).not.toBe("");
      if (ref.page) expect(sourceUrl(ref)).toMatch(/\.pdf#page=\d+$/);
    }
    for (const e of entries) {
      expect(e.italian.length).toBeGreaterThan(0);
      expect(e.definition.length).toBeGreaterThan(20);
      expect(e.forms.length).toBeGreaterThan(0);
      expect(
        e.forms.some((f) => normalise(f.spelling).includes(normalise(e.lemma))),
      ).toBe(true);
      for (const f of e.forms) {
        check(f);
        if (f.readingId) {
          expect(
            textsFor(e.id).some(
              (t) => t.id === f.readingId && formsIn(t, e).includes(f),
            ),
          ).toBe(true);
        }
        if (f.kind === "Da verificare") expect(f.area).toBe("lametino");
      }
      for (const o of e.origins ?? []) {
        check(o);
        expect(o.language && o.term).toBeTruthy();
      }
      if (e.compare) expect(wordById.get(e.compare)?.compare).toBe(e.id);
    }
    for (const t of readings) {
      check(t);
      const ids = readingKeys(t);
      expect(ids.length).toBeGreaterThan(0);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) {
        const word = wordById.get(id)!;
        expect(word).toBeDefined();
        if (t.area === null) {
          expect(t.parallels[id].trim()).not.toBe("");
          expect(parallelsFor(id)).toContain(t);
          expect(textsFor(id)).not.toContain(t);
          expect(word.forms.some((f) => f.source === t.source)).toBe(false);
        } else {
          const forms = formsIn(t, word);
          expect(forms.length).toBeGreaterThan(0);
          if (
            textsFor(id).filter(
              (other) => other.source === t.source && other.area === t.area,
            ).length > 1
          )
            expect(forms.every((f) => f.readingId === t.id)).toBe(true);
          expect(textsFor(id)).toContain(t);
        }
      }
    }
    expect(used).toEqual(new Set(Object.keys(sources)));
  });
  it("finds every original spelling without accents, with an Italian reverse index", () => {
    for (const e of entries)
      for (const f of e.forms) {
        expect(
          view("q=" + encodeURIComponent(normalise(f.spelling))).results.some(
            (r) => r.item === e,
          ),
        ).toBe(true);
      }
    expect(normalise("Sant'Eufemia")).toBe(normalise("Sant’Eufemia"));
    expect(view("q=AUTU").selected?.id).toBe("atu");
    expect(view("q=Trottola").selected?.id).toBe("strumbulu");
    expect(view("q=pasta+chiina").selected?.id).toBe("pasta-chjina");
    expect(
      view("ordine=italiano&iniziale=T").results.map((r) => r.label),
    ).toContain("trottola");
    expect(view("vista=testi&q=fiori&genere=Filastrocca").selected?.id).toBe(
      "pioggia",
    );
  });
  it("keeps each spelling of sindaco with its own Nicastro poem and page", () => {
    const mayor = wordById.get("sindicu")!;
    for (const [spelling, id, page] of [
      ["Sindicu", "tasse", 69],
      ["Sindacu", "cerio", 70],
    ] as const) {
      expect(view("area=nicastro&q=" + spelling).selected).toBe(mayor);
      const poem = readings.find((text) => text.id === id)!;
      const attestation = formsIn(poem, mayor);
      expect(attestation.map((f) => f.spelling)).toEqual([spelling]);
      expect(sourceUrl(attestation[0])).toMatch(
        new RegExp("#page=" + page + "$"),
      );
    }
    expect(view("area=nicastro&q=consiglio+comunale").selected?.id).toBe(
      "cunsigghiu-cumunali",
    );
  });
  it("separates related meanings and filters the evidence for each spelling by area", () => {
    expect(view("q=strina").results.map((r) => r.item.id)).toEqual(
      expect.arrayContaining(["strina-canto", "strina-dono"]),
    );
    expect(
      view("area=nicastro&q=strina").results.map((r) => r.item.id),
    ).toContain("strina-canto");
    expect(
      view("area=nicastro&q=strina").results.map((r) => r.item.id),
    ).not.toContain("strina-dono");
    expect(view("q=fhari+caviali&area=sambiase").selected?.id).toBe(
      "fhari-caviali",
    );
    expect(view("q=chiesa&area=nicastro").results[0].label).toBe("gghiasa");
    expect(view("q=chiesa&area=sambiase").results[0].label).toBe("jiasa");
    expect(view("area=confronti").results.map((r) => r.item.id)).toContain(
      "mammama",
    );
    expect(
      view("q=grispelli&vista=testi").results.map((r) => r.item.id),
    ).toEqual(expect.arrayContaining(["natale-borelli", "vigilia"]));
  });
  it("shows a verb as written in the fable and its infinitive in the entry", () => {
    const word = wordById.get("quazari")!;
    const story = readings.find((t) => t.id === "favola-lupo")!;
    expect(formsIn(story, word).map((f) => f.spelling)).toEqual(["quazandu"]);
    expect(word.forms.find((f) => f.kind === "Glossa")?.spelling).toBe(
      "quazàri",
    );
    expect(view("vista=testi&genere=Favola&q=quazandu").selected).toBe(story);
    expect(view("q=quazari").selected).toBe(word);
    expect(wordById.get("casu")?.compare).toBe("fhurmaggiu");
  });
  it("links synonyms without inferring multiple towns from two words in one fable", () => {
    const comparisons = view("area=confronti").results.map((r) => r.item.id);
    expect(comparisons).not.toContain("casu");
    expect(comparisons).not.toContain("fhurmaggiu");
    show("voce=casu");
    const article = within(screen.getByRole("article"));
    fireEvent.click(
      article.getByRole("button", { name: /Altra parola per .*fhurmaggiu/ }),
    );
    expect(window.location.search).toBe("?voce=fhurmaggiu");
  });
  it("navigates both ways between the gift and the song called strina", () => {
    show("voce=strina-dono");
    const article = within(screen.getByRole("article"));
    fireEvent.click(
      article.getByRole("button", {
        name: /Altro significato di strina.*canto/,
      }),
    );
    expect(window.location.search).toBe("?voce=strina-canto");
    fireEvent.click(
      article.getByRole("button", {
        name: /Altro significato di strina.*dono/,
      }),
    );
    expect(window.location.search).toBe("?voce=strina-dono");
  });
  it("keeps a place mentioned in a text distinct from where a form was attested", () => {
    expect(view("area=confronti").results.map((r) => r.item.id)).toEqual(
      expect.arrayContaining(["atu", "ninnu", "picirillo", "funilla"]),
    );
    expect(view("area=nicastro&q=autu").results).toHaveLength(0);
    expect(view("area=sambiase&q=alto").results[0].label).toBe("autu");
    expect(view("area=sambiase&q=ninnu").results).toHaveLength(0);
    const place = wordById.get("sambiasi")!;
    expect(view("area=sambiase&voce=sambiasi").selected).toBe(place);
    expect(place.forms.filter((f) => f.area === "sambiase").map((f) => f.readingId).sort())
      .toEqual(["misteru", "tre-paesi"]);
    expect(place.forms.find((f) => f.readingId === "patrono-davoli")?.area)
      .toBe("lametino");
    expect(
      view("area=eufemia").results.some((r) => r.item.id === "santafhemia"),
    ).toBe(false);
    expect(view("area=__proto__&voce=__proto__").unavailable).toBe(true);
    expect(view("area=constructor").area).toBeUndefined();
  });
  it("links different words for one meaning without assigning both to one place", () => {
    show("voce=ninnu");
    const article = within(screen.getByRole("article"));
    fireEvent.click(
      article.getByRole("button", { name: /Altra parola per .*picirillo/ }),
    );
    expect(article.getByRole("heading", { level: 2 })).toHaveTextContent(
      "picirillo",
    );
    expect(window.location.search).toBe("?voce=picirillo");
  });
  it("links words to readings and back, even from a filtered result", () => {
    show("area=nicastro");
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "tuselli" },
    });
    fireEvent.keyDown(screen.getByRole("searchbox"), {key:"Enter"});
    const article = within(screen.getByRole("article"));
    fireEvent.click(article.getByRole("button", { name: /Santu miraculusu/ }));
    expect(window.location.search).toBe("?testo=santo");
    fireEvent.click(article.getByRole("button", { name: /buffetti/ }));
    expect(window.location.search).toBe("?voce=buffetta");
    expect(article.getByRole("heading", { level: 2 })).toHaveTextContent(
      "buffetta",
    );
  });
  it("distinguishes a song collected locally from an authored song and a saying", () => {
    expect(
      view("vista=testi&genere=Canto+popolare&area=sambiase&q=piccirillu")
        .selected?.id,
    ).toBe("canto-francesco");
    expect(
      view("vista=testi&genere=Canto+popolare&q=davoli").results,
    ).toHaveLength(0);
    expect(
      view("vista=testi&genere=Canto+d’autore&q=davoli").selected?.id,
    ).toBe("saluti-davoli");
    expect(view("vista=testi&genere=Detto&q=mi+siarvu").selected?.id).toBe(
      "detto-costa",
    );
    expect(
      view("area=nicastro&q=ricuardi").results.map((r) => r.item.id),
    ).toEqual(["ricuardi", "ti-ndi-ricuardi"]);
    show("testo=canto-francesco");
    const article = within(screen.getByRole("article"));
    fireEvent.click(article.getByRole("button", { name: /piccirillu/ }));
    expect(window.location.search).toBe("?voce=picirillo");
    expect(article.getByText("piccirillu")).toBeVisible();
    expect(article.getByText("picirillo", { selector: "b" })).toBeVisible();
  });
  it("keeps the number of the noun tied to the correct work of the same author", () => {
    const word = wordById.get("fhatigaturi")!;
    expect(
      textsFor(word.id).map((t) => [
        t.id,
        formsIn(t, word).map((f) => f.detail),
      ]),
    ).toEqual([
      ["patrono-davoli", ["Singolare"]],
      ["saluti-davoli", ["Plurale"]],
    ]);
  });
  it("indexes the new authored texts without widening their geographical scope", () => {
    const mamma = readings.find((text) => text.id === "mamma-muraca")!;
    const matches = view("vista=testi&q=mamma&area=lametino");
    expect(matches.selected).toBe(mamma);
    expect(matches.results.map((r) => r.item.id)).toContain("ligea");
    expect(
      formsIn(mamma, wordById.get("mamma")!).map((form) => form.spelling),
    ).toEqual(["Mammà"]);

    const saveru = readings.find((text) => text.id === "saveru-borelli")!;
    expect(view("vista=testi&q=saveru&area=sambiase").selected).toBe(saveru);
    expect(
      formsIn(saveru, wordById.get("riscuardi")!).map((form) => form.spelling),
    ).toEqual(["riscùardi"]);

    const carrualu = readings.find((text) => text.id === "carrualu-lascala")!;
    expect(carrualu.area).toBe("sambiase");
    expect(view("area=sambiase&q=pesche").selected?.id).toBe("piarsichi");
    expect(view("area=nicastro&q=piarsichi").results).toHaveLength(0);
  });
  it("adds oral-tradition evidence with a distinct reading for each proverb", () => {
    expect(view("vista=testi&q=vicino&genere=Proverbio").selected?.id).toBe(
      "vicino-prospero",
    );
    const loans = readings.find((text) => text.id === "prestiti-vizi")!;
    expect(
      formsIn(loans, wordById.get("rriprindi")!).map((form) => form.spelling),
    ).toEqual(["rriprìndi"]);
    expect(view("area=eufemia&q=vicino").results).toHaveLength(0);
  });
  it("keeps Italian poems separate from attestations and place filters in both directions", () => {
    expect(view("vista=testi&q=costabile").selected?.id).toBe("rosa-costabile");
    for (const area of ["sambiase", "lametino", "nicastro", "eufemia"])
      expect(view("vista=testi&q=costabile&area=" + area).results).toHaveLength(
        0,
      );
    show("testo=rosa-costabile");
    const article = within(screen.getByRole("article"));
    expect(article.getByText("Poesia in italiano")).toBeVisible();
    fireEvent.click(article.getByRole("button", { name: /spiaggia.*praja/i }));
    expect(window.location.search).toBe("?voce=praja");
    expect(article.getByText("Confronti con l’italiano")).toBeVisible();
    expect(
      article.getByRole("button", { name: /Cumu jiamu alla praja navota/ }),
    ).toBeVisible();
    expect(
      article.queryByRole("link", { name: /Costabile/ }),
    ).not.toBeInTheDocument();
    fireEvent.click(article.getByRole("button", { name: /Costabile/ }));
    expect(window.location.search).toBe("?testo=rosa-costabile");
  });
  it("keeps the two places of use distinct in an oral history proposal", () => {
    const { container } = show("vista=proverbi&area=eufemia");
    const form = container.querySelector("dialog form")!;
    const place = form.querySelector<HTMLSelectElement>('select[name="Luogo"]')!;
    expect(place).toBeRequired();
    expect(place.value).toBe("");
    expect(place).toHaveTextContent("Sant’Eufemia Vetere");
    expect(place).toHaveTextContent("Sant’Eufemia Lamezia · centro ferroviario");
    expect(form.querySelector('select[name="Tipo di testimonianza"]')).toBeRequired();
  });
  it("distingue la trottola di riserva dal modo di dire sambiasino", () => {
    expect(view("q=servu+d'i+piconi").selected?.id).toBe("sarvu-piconi");
    expect(view("area=sambiase&q=servu+d'i+piconi").results).toHaveLength(0);
    expect(view("area=sambiase&vista=proverbi&q=sarvu+di+piconi").selected?.id)
      .toBe("pagare-per-tutti");
    expect(view("area=nicastro&vista=proverbi&q=sarvu").results).toHaveLength(0);
    expect(textsFor("sarvu-piconi").map((t) => t.id).sort()).toEqual([
      "fiera-trottole", "pagare-per-tutti", "trottole",
    ]);
  });

  it("conserva il singolare e il plurale nelle rispettive frasi sulle cicale", () => {
    const word = wordById.get("cicali")!;
    const spelling = (id: string) =>
      formsIn(readings.find((t) => t.id === id)!, word).map((f) => f.spelling);
    expect(spelling("cicala-fico")).toEqual(["cicala"]);
    expect(spelling("cicale-grano")).toEqual(["cicali"]);
  });

  it("confronta le forme di una locuzione senza scambiare le aree", () => {
    expect(view("area=confronti&q=barriquestra").selected?.id).toBe("barriquerta");
    expect(view("area=nicastro&q=barriquestra").selected?.id).toBe("barriquerta");
    expect(view("area=sambiase&q=barriquerta").selected?.id).toBe("barriquerta");
    expect(view("area=nicastro&q=barriquerta").results).toHaveLength(0);
    expect(view("area=sambiase&q=barriquestra").results).toHaveLength(0);
  });

  it("distingue cortile e arco, tuoni e pietre, mattone e impasto", () => {
    expect(view("q=vagliu").results.map((r) => r.item.id)).toEqual(
      expect.arrayContaining(["vagliu", "vagliu-arco"]),
    );
    expect(textsFor("trona").map((r) => r.id)).toContain("tuoni-marzo");
    expect(textsFor("trona-pietre").map((r) => r.id)).toEqual(["muro-garzoni"]);
    expect(view("q=vriesti").selected?.id).toBe("vriastu");
  });

  it("collega il mestiere alla piana senza assegnarlo al centro ferroviario", () => {
    expect(view("vista=testi&q=papararo").selected?.id).toBe("scuola-trigna");
    expect(view("area=eufemia&q=papararo").results).toHaveLength(0);
    show("voce=papararo");
    expect(screen.getByRole("link", { name: /Da Trigna/ })).toHaveAttribute(
      "href",
      "/tracce/#trigna-riso",
    );
  });

  it("distingue l’appellativo della stazione da un proverbio di Sant’Eufemia", () => {
    expect(view("area=eufemia&q=zzu").selected?.id).toBe("zzu");
    expect(view("area=eufemia&vista=testi&q=Peppi").selected?.id).toBe("valigie");
    expect(view("area=eufemia&vista=proverbi&q=Peppi").results).toHaveLength(0);
    show("area=eufemia&voce=zzu");
    expect(screen.getByRole("link", { name: /carrello di/ }).getAttribute("href"))
      .toBe("/tracce/#portabagagli");
  });
  it("mantiene il toponimo separato dalle attestazioni locali", () => {
    show("area=eufemia&q=santafhemia");
    expect(screen.getByRole("status")).toHaveTextContent("Nessun risultato");
    fireEvent.click(screen.getByRole("button", { name: /Il toponimo/ }));
    expect(screen.getByRole("article")).toHaveTextContent("Da verificare");
  });
  it("opens the matching page from the search keyboard without clearing filters", () => {
    show("area=sambiase&q=autu");
    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Enter" });
    expect(window.location.search).toBe("?area=sambiase&q=autu&voce=atu");
  });
  it("opens a different random result within the selected area or genre", () => {
    show("area=confronti&voce=atu");
    const result = () => view(window.location.search);
    fireEvent.click(screen.getByRole("button", { name: "Una voce a caso" }));
    expect(result().comparisons).toBe(true);
    expect(result().selected?.id).not.toBe("atu");
    expect(result().unavailable).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /^Testi/ }));
    fireEvent.change(screen.getByLabelText("Genere del testo"), {
      target: { value: "Filastrocca" },
    });
    const first = result().selected;
    fireEvent.click(screen.getByRole("button", { name: "Un testo a caso" }));
    expect(result().selected).not.toBe(first);
    expect(result().genre).toBe("Filastrocca");
    expect(result().unavailable).toBe(false);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "coccinella" },
    });
    expect(
      screen.getByRole("button", { name: "Un testo a caso" }),
    ).toBeDisabled();
  });
  it("links each local form to its place and opens the bibliography without changing the selection", () => {
    show("voce=atu");
    const card = within(screen.getByRole("article"));
    for (const name of ["Nicastro", "Sambiase"]) {
      expect(
        card.getByRole("link", { name: name + " nell’Atlante" }),
      ).toHaveAttribute(
        "href",
        "/atlante-territoriale?luogo=quartiere%3A" + name.toLowerCase(),
      );
    }
    expect(card.getByText("Da documentare")).toBeVisible();
    fireEvent.click(
      screen.getByRole("button", {
        name: "Fonti " + Object.keys(sources).length,
      }),
    );
    const guide = screen.getByText(/Come leggere il vocabolario/);
    expect(guide).toHaveFocus();
    expect(guide.closest("details")).toHaveAttribute("open");
    fireEvent.click(screen.getByRole("button", { name: "Torna alla ricerca" }));
    expect(guide.closest("details")).not.toHaveAttribute("open");
    expect(screen.getByRole("searchbox")).toHaveFocus();
    expect(window.location.search).toBe("?voce=atu");
  });
  it("espande una sola riga e mantiene accessibili le letture dalla scheda Testi", () => {
    const {container}=show();
    expect(screen.queryByText("Dalle parole ai testi")).toBeNull();
    const rows=container.querySelectorAll<HTMLButtonElement>(".voc-trigger");
    fireEvent.click(rows[0]);
    fireEvent.click(rows[1]);
    expect(rows[0]).toHaveAttribute("aria-expanded","false");
    expect(rows[1]).toHaveAttribute("aria-expanded","true");
    expect(screen.getAllByRole("article")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button",{name:/^Testi/}));
    for(const id of ["rosa-costabile","vendemmia","trottole"]){
      const reading=readings.find(t=>t.id===id)!;
      fireEvent.change(screen.getByRole("searchbox"),{target:{value:reading.title}});
      fireEvent.click(within(container.querySelector<HTMLElement>("#voc-index")!).getByText(reading.title));
      expect(within(screen.getByRole("article")).getByRole("heading",{level:2})).toHaveTextContent(reading.title);
    }
  });
  it.each([
    "vista=proverbi&testo=digiuno",
    "vista=proverbi&testo=sarto",
    "voce=sindicu",
    "testo=natale-borelli",
    "voce=atu",
    "testo=borelli",
    "testo=rosa-costabile",
  ])(
    "passes axe checks for %s",
    async (q) => {
      const { container } = show(q);
      const result = await axe.run(container, {
        rules: { "color-contrast": { enabled: false } },
      });
      expect(
        result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      ).toEqual([]);
    },
    15000,
  );
});



