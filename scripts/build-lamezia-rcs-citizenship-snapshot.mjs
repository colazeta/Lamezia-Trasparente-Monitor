// RCS form-0 is distinct from form-1 (birthplace) and the canonical SDMX writer.
// This offline projection exposes broad totals and five major countries only.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const keys=['maschi','femmine','totale'];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0);
const valid=row=>keys.every(k=>Number.isSafeInteger(row[k])&&row[k]>=0)&&row.maschi+row.femmine===row.totale;
const label=value=>value.replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").trim();
function countryDomain(formBytes){
  const form=formBytes.toString('utf8').match(/<form\b[^>]*id=["']form-0["'][^>]*>([\s\S]*?)<\/form>/i)?.[1];
  if(!form||!/<option\s+value="2026">2026<\/option>/.test(form)) throw Error('RCS citizenship year/form not declared');
  const fields=Object.fromEntries([...form.matchAll(/<input\b[^>]*type="hidden"[^>]*>/gi)].map(([tag])=>[tag.match(/\bname="([^"]+)"/)?.[1],tag.match(/\bvalue="([^"]*)"/)?.[1]]));
  if(fields['hid-i']!=='RCS'||fields['hid-cat']!=='RCS'||fields['hid-l']!=='it'||!/^\d{4}$/.test(fields['hid-a']??'')||fields['hid-dati']!=='dati-form-0'||fields['hid-tavola']!=='tavola-form-0') throw Error('RCS citizenship hidden contract');
  const selector=form.match(/<select\b[^>]*name=["']cittadinanza["'][^>]*>([\s\S]*?)<\/select>/i)?.[1];
  if(!selector||!/<option\b[^>]*value="9999"[^>]*>Tutti i Paesi<\/option>/.test(selector)) throw Error('citizenship domain missing');
  const domain=new Map();const codes=new Set();
  for(const [,value,raw] of selector.matchAll(/<option\b[^>]*value="(\d+)"[^>]*>([^<]*)<\/option>/gi)){
    const code=Number(value); if(code<100||code>=9999)continue;
    const name=label(raw);if(!name||domain.has(name)||codes.has(code))throw Error('ambiguous country code/label');
    domain.set(name,code);codes.add(code);
  }
  if(domain.size<100||domain.get('Italia')!==100) throw Error('incomplete citizenship domain');
  return domain;
}
export function materialise(rawBytes,formBytes,referenceBytes,strBytes,evidence){
  const {sha256,formSha256,referenceSha256,strSha256,checkedAt,revisionStatus,countryRows}=evidence;
  if(hash(rawBytes)!==sha256||hash(formBytes)!==formSha256||hash(referenceBytes)!==referenceSha256||hash(strBytes)!==strSha256||!Number.isFinite(Date.parse(checkedAt)))throw Error('source evidence mismatch');
  if(revisionStatus!=='unspecified'||!Number.isSafeInteger(countryRows)||countryRows<10)throw Error('source limitations must be explicit');
  const raw=JSON.parse(rawBytes);
  if(raw.Status!==true||raw.type!=='json'||!/^Popolazione residente al 1° gennaio per sesso e singola cittadinanza\s*<br>Comune: Lamezia Terme - Tutti i Paesi\s*$/.test(raw.caption)||(raw.nota??'').trim()!=='')throw Error('unexpected municipality, scope or status');
  const domain=countryDomain(formBytes), data=raw.datatable?.data;
  if(!Array.isArray(data)||data.length!==countryRows+1)throw Error('country coverage/total mismatch');
  const totals=data.filter(r=>r.denominazione==='Totale');
  if(totals.length!==1)throw Error('missing or duplicate footer');const total=totals[0];
  if(total.anno!==2026||total.ordine!==2||total.gerarchia!==2||total.territorio!==null||total.denominazionepaese!==null||!valid(total))throw Error('invalid total footer');
  const rows=data.filter(r=>r!==total);
  const names=new Set();
  for(const r of rows){const code=domain.get(r.denominazione);if(!code||names.has(r.denominazione)||r.anno!==2026||r.ordine!==1||r.gerarchia!==(code===100?1:2)||r.territorio!=='Lamezia Terme'||r.denominazionepaese!=='Tutti i Paesi'||!valid(r))throw Error('invalid citizenship row'); names.add(r.denominazione);}
  if(keys.some(k=>sum(rows,k)!==total[k]))throw Error('country sum differs from footer');
  const italy=rows.find(r=>r.denominazione==='Italia');if(!italy)throw Error('Italy row missing');
  const foreign=Object.fromEntries(keys.map(k=>[k,total[k]-italy[k]]));
  const posas=JSON.parse(referenceBytes),str=JSON.parse(strBytes);
  if(posas.year!==2026||posas.municipalityCode!=='079160'||str.source.referenceDate!=='2026-01-01'||str.geography.code!=='079160')throw Error('reference scope mismatch');
  if(total.maschi!==posas.counts.male||total.femmine!==posas.counts.female||total.totale!==posas.counts.total||foreign.maschi!==str.total.male||foreign.femmine!==str.total.female||foreign.totale!==str.total.total)throw Error('POSAS or STR sex totals do not reconcile');
  const topCountries=rows.filter(r=>![100,995].includes(domain.get(r.denominazione))).sort((a,b)=>b.totale-a.totale||a.denominazione.localeCompare(b.denominazione,'it')).slice(0,5).map(r=>({name:r.denominazione,total:r.totale}));
  if(topCountries.length!==5||topCountries.some(r=>r.total<5))throw Error('insufficient public ranking');
  return {schemaVersion:1,source:{url:'https://demo.istat.it/app/?i=RCS&l=it',queryUrl:'https://demo.istat.it/app/RPCCerca.php',licence:'CC BY 4.0',licenceUrl:'https://creativecommons.org/licenses/by/4.0/',referenceDate:'2026-01-01',checkedAt,editionDate:null,revisionStatus,municipalityCode:'079160',sourceSha256:sha256,formSha256},countryRows,counts:{population:total.totale,italian:italy.totale,foreign:foreign.totale,foreignMale:foreign.maschi,foreignFemale:foreign.femmine},independentReference:{population:posas.counts.total,foreign:str.total.total,populationDifference:0,foreignDifference:0},topCountries};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [raw,form,posas,str,evidence,out,mode]=process.argv.slice(2);
  if(!raw||!form||!posas||!str||!evidence||!out||!['--write','--check'].includes(mode))throw Error('usage: response.json form.html posas.json str.json evidence.json output.json --write|--check');
  const result=JSON.stringify(materialise(readFileSync(raw),readFileSync(form),readFileSync(posas),readFileSync(str),JSON.parse(readFileSync(evidence,'utf8'))),null,2)+'\n';
  if(mode==='--check'){if(readFileSync(out,'utf8')!==result)throw Error('projection changed');}else writeFileSync(out,result);
}
