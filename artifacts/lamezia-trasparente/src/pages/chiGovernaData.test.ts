import { describe, expect, it } from "vitest";
import {
  blocks,
  dates,
  elected,
  executive,
  lists,
  members,
  searchTopics,
  sources,
  topics,
} from "./chiGovernaData";

describe("Chi governa · fonti e perimetro", () => {
  it("keeps the dates of the profiles, the roll call and the review distinct", () => {
    expect(dates).toEqual({
      executive: "2026-09-25",
      council: "2026-11-03",
      checked: "2026-12-28",
    });
    expect(sources.appello.url).toContain(dates.council);
    expect(executive).toHaveLength(8);
    expect(executive[0]).toMatchObject({
      name: "Mario Murone",
      role: "Sindaco",
    });
    for (const person of executive) {
      expect(person.profile).toMatch(
        /^https:\/\/comune\.lamezia-terme\.cz\.it\/it\/persone\//,
      );
      expect(person.deleghe?.length).toBeGreaterThan(0);
    }
    expect(new Set(executive.map((person) => person.name)).size).toBe(8);
    expect(new Set(topics.map((topic) => topic.d)).size).toBe(37);
  });

  it("accounts for each seat once per view, excluding the mayor and including the president and replacement", () => {
    const names = members.map((m) => m.name);
    expect(members).toHaveLength(24);
    expect(new Set(names).size).toBe(24);
    expect(names).not.toContain(executive[0].name);
    expect(names).not.toContain("Gennaro Gianturco");
    expect(
      members.find((m) => m.role === "Presidente del Consiglio")?.name,
    ).toBe("Maria Grandinetti");
    expect(members.filter((m) => !m.profile).map((m) => m.name)).toEqual([
      "Salvatore Gennaro Vescio",
    ]);
    expect(blocks.find((g) => g.label === "Lamezia Domani")?.sources).toContain(
      "sub",
    );
    expect(elected.map((g) => [g.label, g.members.length])).toEqual([
      ["Mario Murone", 15],
      ["Doris Lo Moro", 6],
      ["Gianpaolo Bevilacqua", 3],
    ]);
    expect(
      elected.flatMap((g) => g.members.map((person) => person.name)).sort(),
    ).toEqual(names.sort());
    expect(blocks.map((g) => g.members.length)).toEqual([
      4, 4, 4, 3, 2, 2, 2, 1, 1, 1,
    ]);
  });

  it("preserves candidacies separately from the reported affiliations, with evidence for each", () => {
    for (const group of [...elected, ...blocks]) {
      expect(group.sources.length).toBeGreaterThan(0);
      for (const key of group.sources) {
        expect(sources[key].url).toMatch(/^https:\/\//);
        expect(sources[key].name).toBeTruthy();
      }
    }
    for (const m of members) {
      expect(lists[m.origin2025!]).toBeTruthy();
      expect(m.originSource).toMatch(
        /^https:\/\/elezionilameziaterme\.maggiolicloud\.it\//,
      );
    }
    const muraca = members.find((m) => m.name === "Carmelina Isa Muraca")!;
    expect(elected.find((g) => g.members.includes(muraca))?.label).toBe(
      "Gianpaolo Bevilacqua",
    );
    expect(blocks.find((g) => g.members.includes(muraca))?.label).toBe(
      "Noi Moderati",
    );
    const nicotera = blocks.find((g) => g.label === "UDC")!;
    expect(nicotera.sources).toContain("udc");
    expect(nicotera.members[0].origin2025).toBe("CALABRIA AZZURRA");
  });
});

describe("Chi governa · deleghe", () => {
  it("resolves all 37 menu entries without extra results", () => {
    expect(topics).toHaveLength(37);
    for (const topic of topics) {
      expect(searchTopics(topic.d)).toEqual([topic]);
      expect(executive[topic.i].deleghe).toContain(topic.d);
    }
  });

  it.each([
    ["Scuola", "Pubblica istruzione", "Annalisa Spinelli"],
    [
      "Chi si occupa dell’istruzione?",
      "Pubblica istruzione",
      "Annalisa Spinelli",
    ],
    ["MOBILITA", "Mobilità urbana", "Rachele Vanessa Gatto"],
    ["bus", "Mobilità urbana", "Rachele Vanessa Gatto"],
    ["   casa   ", "Politiche abitative e social housing", "Gennaro Gianturco"],
    ["sport", "Sport", "Salvatore Pirelli"],
    ["impianti sportivi", "Sport", "Salvatore Pirelli"],
    ["strade", "Lavori pubblici", "Michelangelo Cardamone"],
    ["personale", "Personale", "Salvatore Pirelli"],
    ["tributi", "Tributi", "Maria Nardo"],
    ["decoro", "Decoro urbano", "Mario Murone"],
    [
      "digital",
      "Sistemi informativi e transizione al digitale",
      "Tranquillo Paradiso",
    ],
  ])("returns the corresponding public role for %s", (term, d, name) => {
    const result = searchTopics(term);
    expect(result).toHaveLength(1);
    expect(result[0].d).toBe(d);
    expect(executive[result[0].i].name).toBe(name);
  });

  it("accepts multiple matches, without inventing a fallback for an unknown query", () => {
    expect(searchTopics("Spinelli")).toHaveLength(9);
    expect(searchTopics("benessere")).toHaveLength(2);
    expect(searchTopics("")).toEqual([]);
    expect(searchTopics("???")).toEqual([]);
    expect(searchTopics("delega inesistente")).toEqual([]);
  });
});
