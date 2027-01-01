import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { materialise } from './build-lamezia-str-snapshot.mjs';
const base=JSON.parse(readFileSync(new URL('../data/curated/demografia/str/2026-evidence.json',import.meta.url)));
const published=JSON.parse(readFileSync(new URL('../artifacts/lamezia-trasparente/src/data/generated/lameziaIstatStr2026.json',import.meta.url)));
const make=()=>{const data=Array.from({length:101},(_,eta)=>({codistat:'079160',denominazione:'Lamezia Terme',eta,maschi:2,femmine:3,totale:5}));data.push({codistat:'079160',denominazione:'Lamezia Terme',eta:999,maschi:202,femmine:303,totale:505});return {Status:true,type:'json',caption:'Popolazione straniera residente al 1° gennaio 2026 per sesso ed età \n<br>Comune: Lamezia Terme \n',nota:'',datatable:{data}};};
function run(x,override={}){const b=Buffer.from(JSON.stringify(x));return materialise(b,{...base,sha256:createHash('sha256').update(b).digest('hex'),...override});}
test('publishes the retained five-band projection and explicit source limitations',()=>{
  assert.equal(published.source.sourceSha256,base.sha256);assert.equal(published.source.formSha256,base.formSha256);assert.equal(published.source.checkedAt,base.checkedAt);assert.equal(published.source.populationStatus,'not-stated');assert.equal(published.source.editionDate,null);assert.equal(published.source.p03Check,503);assert.equal(published.sourceRows,102);assert.equal(published.ageRows,101);assert.equal(published.ageBands.length,5);
  assert.deepEqual(published.total,{male:3378,female:2374,total:5752});for(const k of ['male','female','total'])assert.equal(published.ageBands.reduce((s,r)=>s+r[k],0),published.total[k]);assert.ok(published.ageBands.every(r=>r.male>=5&&r.female>=5&&r.total===r.male+r.female));
});
test('aggregates an ordered complete single-age response without exposing age rows',()=>{const a=run(make());assert.deepEqual(a.ageBands.map(x=>x.total),[75,50,100,100,180]);assert.equal(a.total.total,505);assert.equal(a.ageRows,101);assert.ok(!('rows' in a));});
test('rejects duplicate/missing ages, geography, count/total failures and false status',()=>{for(const modify of [x=>x.datatable.data[1].eta=0,x=>x.datatable.data.pop(),x=>x.datatable.data[0].codistat='079161',x=>x.datatable.data[0].maschi=3,x=>x.datatable.data.at(-1).totale=506,x=>x.caption=x.caption.replace('2026','2025'),x=>x.nota='dato provvisorio']){const x=make();modify(x);assert.throws(()=>run(x));}assert.throws(()=>run(make(),{populationStatus:'definitive'}));assert.throws(()=>run(make(),{sha256:'0'.repeat(64)}));});
