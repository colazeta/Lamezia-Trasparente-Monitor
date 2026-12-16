import { describe, expect, it } from "vitest";

import snapshot from "@/data/generated/fornitoriRiscontri.json";
import awards from "@/data/generated/incarichimetroAwards.json";
import { riscontriFornitore } from "./fornitoriRiscontri";

describe("riscontri documentali sui fornitori", () => {
  const { checkedAt, agcm, whitelist } = snapshot;
  const keys = new Set(awards.records.map((record) => record.operatorKey));

  it("richiede una chiave ANAC esatta e mantiene neutri i dati mancanti", () => {
    const empty = { whitelist: [], agcm: [] };
    expect(riscontriFornitore("")).toEqual(empty);
    for (const { name } of awards.records) {
      expect(riscontriFornitore(name)).toEqual(empty);
    }
    for (const { operatorKey } of [...agcm.records, ...whitelist.records]) {
      expect(keys.has(operatorKey)).toBe(true);
      expect(operatorKey).toMatch(/^[a-f0-9]{32}$/);
      expect(JSON.stringify(riscontriFornitore(operatorKey))).not.toMatch(
        /[0-9]{11}/,
      );
    }
  });

  it("riporta la scala originale del rating e le date dell’elenco AGCM", () => {
    expect(agcm.records.length).toBeGreaterThan(0);
    expect(agcm.edition <= checkedAt).toBe(true);
    for (const row of agcm.records) {
      const { agcm: entries } = riscontriFornitore(row.operatorKey);
      expect(entries).toHaveLength(1);
      expect(entries[0]).toMatchObject({
        source: `AGCM · ${row.docket}`,
        date: row.date,
        expires: row.expires,
        checkedAt,
      });
      expect(entries[0]?.label).toContain(row.rating.replaceAll("*", "★"));
      expect(row.date <= agcm.edition && agcm.edition < row.expires).toBe(true);
    }
  });

  it("separa registri, domande e rinnovi, segnalando le scadenze già trascorse", () => {
    expect(whitelist.records.length).toBeGreaterThan(0);
    expect(whitelist.last <= checkedAt).toBe(true);
    const registers = new Set<string>();
    for (const row of whitelist.records) {
      const key = [row.operatorKey, row.source, row.register].join("/");
      expect(registers.has(key)).toBe(false);
      registers.add(key);
      const entry = riscontriFornitore(row.operatorKey).whitelist.find(
        (item) =>
          item.source === row.source &&
          item.note?.startsWith(row.register + " ·"),
      );
      expect(entry).toMatchObject({ date: row.date, checkedAt });
      expect(entry?.url).toMatch(
        /^https:\/\/prefettura\.interno\.gov\.it\/it\/prefetture\//,
      );
      expect(row.date >= whitelist.first && row.date <= whitelist.last).toBe(
        true,
      );
      if (row.status === "pending") expect(entry?.label).toMatch(/^Domanda/);
      if (row.status === "renewal_update_in_progress")
        expect(entry?.label).toMatch(/^Rinnovo/);
      if (row.expires && row.expires < checkedAt) {
        expect(entry?.note).toContain("precede la consultazione");
      }
    }
  });
});
