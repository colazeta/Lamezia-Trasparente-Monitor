// Offline projection of the public, municipality-level ISTAT STR response.
// The public product contains five broad age bands; the source bytes are not
// redistributed by this materializer. No network calls, no municipal writer.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const bands = [[0,14,'0–14'],[15,24,'15–24'],[25,44,'25–44'],[45,64,'45–64'],[65,100,'65+']];
const source = 'https://demo.istat.it/app/?a=2026&i=STR&l=it';
const keys = ['maschi','femmine','totale'];
const digits = (v) => Number.isSafeInteger(v) && v >= 0;
const sum = (rs,key) => rs.reduce((acc,r)=>acc+r[key],0);
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
export function materialise(rawBytes, evidence) {
  const {sha256, checkedAt, formSha256, populationStatus, p03Check} = evidence;
  if (!/^[a-f0-9]{64}$/.test(sha256) || hash(rawBytes)!==sha256 || !/^[a-f0-9]{64}$/.test(formSha256) || !Number.isFinite(Date.parse(checkedAt))) throw Error('source evidence mismatch');
  if (populationStatus!=='not-stated' || p03Check!==503) throw Error('edition and cross-check status must be explicit');
  const raw = JSON.parse(rawBytes);
  if (raw.Status!==true || raw.type!=='json' || !/^Popolazione straniera residente al 1° gennaio 2026 per sesso ed età\s*<br>Comune: Lamezia Terme\s*$/.test(raw.caption) || (raw.nota??'').trim()!=='') throw Error('unexpected municipality, period or status');
  const rows=raw.datatable?.data;
  if (!Array.isArray(rows) || rows.length!==102 || rows.some(r=>r.codistat!=='079160'||r.denominazione!=='Lamezia Terme'||!keys.every(k=>digits(r[k]))||r.maschi+r.femmine!==r.totale)) throw Error('invalid population rows');
  const ages = rows.filter(r=>r.eta!==999);
  const total = rows.find(r=>r.eta===999);
  if (!total || ages.length!==101 || ages.some((r,i)=>r.eta!==i) || keys.some(k=>sum(ages,k)!==total[k])) throw Error('incomplete age coverage or total mismatch');
  const ageBands=bands.map(([lo,hi,label])=>{const a=ages.filter(r=>r.eta>=lo&&r.eta<=hi);return {label,male:sum(a,'maschi'),female:sum(a,'femmine'),total:sum(a,'totale')};});
  if (ageBands.some(r=>r.male<5||r.female<5)) throw Error('small cell in public projection');
  return {schemaVersion:1,source:{name:'ISTAT',dataset:'STR',url:source,licence:'CC BY 4.0',licenceUrl:'https://creativecommons.org/licenses/by/4.0/',sourceSha256:sha256,formSha256,checkedAt,referenceDate:'2026-01-01',editionDate:null,populationStatus,p03Check},geography:{code:'079160',name:'Lamezia Terme'},sourceRows:rows.length,ageRows:ages.length,total:{male:total.maschi,female:total.femmine,total:total.totale},ageBands};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const [raw,evidence,out,mode] = process.argv.slice(2);
  if(!raw||!evidence||!out||!['--write','--check'].includes(mode)) throw Error('usage: raw.json evidence.json output.json --write|--check');
  const result=JSON.stringify(materialise(readFileSync(raw),JSON.parse(readFileSync(evidence,'utf8'))),null,2)+'\n';
  if(mode==='--check'){if(readFileSync(out,'utf8')!==result) throw Error('projection changed');}
  else writeFileSync(out,result);
}
