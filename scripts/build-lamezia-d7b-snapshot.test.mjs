import test from "node:test";
import assert from "node:assert/strict";
import { materialiseD7b, queryFields } from "./build-lamezia-d7b-snapshot.mjs";
const at = "2026-12-22T19:03:29Z";
const row = (month, sex, start, births, deaths, foreignIn, foreignOut) => ({
  codistat:"079160",denominazione:"Lamezia Terme", mese:month,sesso:sex,flag:"p",
  pop_iniziale:start,nati_vivi:births,morti:deaths,saldo_naturale:births-deaths,
  imm_altrocomune:0,emi_altrocomune:0,saldomig_interno:0,
  imm_estero:foreignIn,emi_estero:foreignOut,saldomig_estero:foreignIn-foreignOut,
  var_terr:0,pop_finale:start+births-deaths+foreignIn-foreignOut,
  iscr_altrimotivi:0,canc_altrimotivi:0,saldo_altrimotivi:0
});
function table(year=2026, months=2) {
  const data=[];
  for(let m=1, a=10,b=20;m<=months;m++){
    const rows=[row(m,1,a,2,1,1,0),row(m,2,b,1,2,1,0),row(m,9,a+b,3,3,2,0)];
    data.push(...rows);a=rows[0].pop_finale;b=rows[1].pop_finale;
  }
  return {Status:true,caption:"Bilancio demografico mensile anno "+year+" (dati provvisori) Comune: Lamezia Terme",
    nota:"p = dato provvisorio. Il dato della popolazione inizio periodo di gennaio è definitivo.",
    datatable:{data}};
}
const run = (x, prior, time=at) => materialiseD7b(JSON.stringify(x),time,prior);
test("exact D7B totals, source date, closing balance and no restamp",()=>{
  const t=table(), a=run(t);
  assert.equal(a.response.current.length,2);
  assert.equal(a.response.summaries.full.observedChange,4);
  assert.equal(a.response.summaries.full.foreignBalance,4);
  assert.equal(a.response.current[0].sourceStatus,"provisional");
  assert.equal(a.startOfJanuaryIsFinal,true);
  assert.equal(a.sourceReceipts.length,1);
  assert.equal(materialiseD7b(JSON.stringify(t,null,2),"2026-12-23T12:00:00Z",a),a);
});
test("no mixed municipality, sex rows, missing month, duplicate, or changed balance",()=>{
  for (const change of [
    t=>t.datatable.data[0].codistat="079161",
    t=>t.datatable.data[0].sesso=9,
    t=>t.datatable.data.splice(0,3),
    t=>t.datatable.data[0].pop_finale++,
    t=>t.datatable.data[0].flag="v",
    t=>t.datatable.data[2].iscr_altrimotivi++,
    t=>t.nota="unverified final January",
    t=>t.datatable.data[0].var_terr=1,
    t=>t.datatable.data[3].pop_iniziale++,
    t=>{for(const r of t.datatable.data) if(r.mese===2)r.mese=3;},
  ]) {const t=table();change(t);assert.throws(()=>run(t));}
});
test("reject shrinkage, incomplete year rollover or future source; preserve past verified months",()=>{
  const a=run(table());
  assert.throws(()=>run(table(2026,1),a));
  assert.throws(()=>run(table(2027,1),a,"2027-02-01T00:00:00Z"));
  assert.throws(()=>run(table(2027,1),null,at));
  const complete=run(table(2026,12));
  const b=run(table(2027,1),complete,"2027-02-01T00:00:00Z");
  assert.equal(b.response.current.length,13);
  assert.equal(b.sourceReceipts.length,2);
  assert.deepEqual(b.response.current.slice(0,12),complete.response.current);
});
test("only fixed municipal form contract is submitted",()=>{
  const fields={"hid-i":"D7B","hid-a":"2026","hid-l":"it","hid-cat":"D7B","hid-dati":"dati-form-0","hid-tavola":"tavola-form-0"};
  const form='<form id="form-0">'+Object.entries(fields).map(([k,v])=>'<input type="hidden" name="'+k+'" value="'+v+'">').join("")+'</form>';
  assert.equal(queryFields(form,2026).comune,"079160");
  assert.throws(()=>queryFields(form,2027));
  assert.throws(()=>queryFields(form.replace("D7B","P02"),2026));
});

test("ordinary Open Data workflow checks only the bounded source and proposes its generated file", async()=>{
  const {readFile} = await import("node:fs/promises");
  const workflow = await readFile(new URL("../.github/workflows/lamezia-opendata-series.yml",import.meta.url),"utf8");
  const submit = await readFile(new URL("./submit-data-refresh-pr.sh",import.meta.url),"utf8");
  assert.match(workflow,/id: d7b_snapshot\s+continue-on-error: true\s+run: node scripts\/build-lamezia-d7b-snapshot\.mjs --fetch/);
  assert.match(workflow,/steps\.d7b_snapshot\.outcome == 'failure'/);
  assert.match(workflow,/bash scripts\/submit-data-refresh-pr\.sh opendata[\s\S]*artifacts\/lamezia-trasparente\/src\/data\/generated\/lameziaD7bSnapshot\.json/);
  assert.match(submit,/opendata:artifacts\/lamezia-trasparente\/src\/data\/generated\/lameziaD7bSnapshot\.json\|/);
});
