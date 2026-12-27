import test from "node:test";
import assert from "node:assert/strict";
import { buildMissingPeriods, extractLameziaRecord, latestPeriod } from "./refresh-lamezia-air-traffic-data.mjs";
const dec = {year:2026, month:12, id:"2026-12"};
test("only missing releases, including January, with a bounded catch-up", () => {
  const feb = latestPeriod('<a href="https://data-upload.assaeroporti.com/download-export/2027/2">');
  assert.deepEqual(buildMissingPeriods(dec, feb).map(p=>p.id), ["2027-01","2027-02"]);
  assert.deepEqual(buildMissingPeriods(feb, feb), []);
  assert.throws(()=>latestPeriod("No Excel link"));
  assert.throws(()=>buildMissingPeriods(dec,{year:2027,month:4}));
});
test("reject ambiguous, missing or inconsistent SUF counts", () => {
  const row = [19,"Lamezia Terme",191952,0,44273,0,0,0,136,0,236361,25.4,23,-41,236384,25.4];
  const sheets = new Map(["Totali","Movimenti","Passeggeri","Cargo"].map(n=>[n+" Mese",[row]]));
  sheets.set("Totali Mese", [[19,"Lamezia Terme",1886,20.5,236384]]);
  sheets.set("Movimenti Mese", [[19,"Lamezia Terme",...Array(10),1886,20.5]]);
  sheets.set("Cargo Mese", [[19,"Lamezia Terme",...Array(8),134.772,30]]);
  const read = () => extractLameziaRecord({sheets},dec);
  assert.equal(read().passengers.total,236384);
  assert.equal(read().passengers.total_yoy_pct,0.254);
  row[14] = 236385;
  assert.throws(read,/totals/);
  row[14] = null;
  assert.throws(read,/totals/);
  sheets.get("Totali Mese").push(row);
  assert.throws(read,/exactly one/);
});
