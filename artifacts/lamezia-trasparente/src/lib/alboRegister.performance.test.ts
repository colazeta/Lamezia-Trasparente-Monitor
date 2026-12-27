import { expect, it, vi } from "vitest";
import { ALBO_RECORDS, isPersonal, publicationId, searchPublications } from "./alboRegister";

it("keeps approved titles scoped to the current search even with warm register text", () => {
  const row = ALBO_RECORDS.find(record => !isPersonal(record))!;
  const titles = new Map([[publicationId(row.number), "Zqvtestmobilità"]]);
  const q = row.number + " zqvtestmobilita";
  expect(searchPublications({ q }, titles)).toEqual([row]);
  expect(searchPublications({ q })).toEqual([]);
  titles.clear();
  expect(searchPublications({ q }, titles)).toEqual([]);
});

it("never asks for titles of personal records", () => {
  const row = ALBO_RECORDS.find(isPersonal)!;
  const titles = new Map([[publicationId(row.number), "Zqvtestriservato"]]);
  const read = vi.spyOn(titles, "get");
  expect(searchPublications({ q: "zqvtestriservato" }, titles)).toEqual([]);
  expect(read).not.toHaveBeenCalledWith(publicationId(row.number));
});
