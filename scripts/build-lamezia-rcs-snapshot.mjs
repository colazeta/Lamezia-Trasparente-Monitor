// Offline projection of the retained public ISTAT RCS form-1 response.
// This does not acquire data, write the database, or redistribute country cells.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseRcsBirthFormContract, parseRcsBirthResponse, summarizeBirthCountry } from '../artifacts/api-server/src/lib/populationBirthCountryCore.ts';

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
export function materialise(rawBytes, formBytes, referenceBytes, evidence) {
  const {sha256,formSha256,referenceSha256,checkedAt,revisionStatus,countryRows} = evidence;
  if (hash(rawBytes)!==sha256 || hash(formBytes)!==formSha256 || hash(referenceBytes)!==referenceSha256 || !Number.isFinite(Date.parse(checkedAt))) throw Error('source evidence mismatch');
  if(revisionStatus!=='unspecified' || !Number.isSafeInteger(countryRows) || countryRows<10) throw Error('source limitations must be explicit');
  const raw=JSON.parse(rawBytes);
  if(raw.Status!==true || raw.type!=='json' || !/^Popolazione residente al 1° gennaio per sesso e Paese di nascita\s*<br>Comune: Lamezia Terme - Tutti i Paesi\s*$/.test(raw.caption) || (raw.nota??'').trim()!=='') throw Error('unexpected municipality, scope or status');
  const data=raw.datatable?.data;
  if(!Array.isArray(data) || data.length!==countryRows+1 || data.filter(row=>row.denominazione==='Totale').length!==1) throw Error('country coverage/total footer mismatch');
  const contract=parseRcsBirthFormContract(formBytes.toString('utf8'));
  if(!contract.years.includes(2026)) throw Error('requested year not declared');
  const observations=parseRcsBirthResponse(rawBytes.toString('utf8'),contract,2026);
  if(observations.length!==countryRows*3) throw Error('country observations missing');
  const reference=JSON.parse(referenceBytes);
  if(reference.year!==2026 || reference.municipalityCode!=='079160') throw Error('independent reference year/geography mismatch');
  const summary=summarizeBirthCountry(observations,'2026',reference.counts.total);
  if(summary.sourceStatus!=='unknown'||summary.quality.coverageDifference!==0 || summary.counts.male!==reference.counts.male || summary.counts.female!==reference.counts.female || summary.counts.bornInItaly+summary.counts.bornAbroad!==reference.counts.total) throw Error('independent population or source status mismatch');
  const topBirthCountries=summary.topBirthCountries.slice(0,5).map(({name,total})=>({name,total}));
  if(topBirthCountries.length!==5 || topBirthCountries.some(row=>row.total<5)) throw Error('small cell or insufficient public ranking');
  const {population,bornInItaly,bornAbroad,male,female}=summary.counts;
  return {schemaVersion:1,source:{url:'https://demo.istat.it/app/?i=RCS&l=it',queryUrl:'https://demo.istat.it/app/RPCCerca.php',licence:'CC BY 4.0',licenceUrl:'https://creativecommons.org/licenses/by/4.0/',referenceDate:'2026-01-01',checkedAt,editionDate:null,revisionStatus,municipalityCode:'079160',sourceSha256:sha256,formSha256,referencePopulationSource:'ISTAT Demo POSAS, 1° gennaio 2026'},countryRows,counts:{population,bornInItaly,bornAbroad,male,female},independentReferencePopulation:reference.counts.total,coverageDifference:summary.quality.coverageDifference,topBirthCountries};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const [raw,form,reference,evidence,out,mode]=process.argv.slice(2);
  if(!raw||!form||!reference||!evidence||!out||!['--write','--check'].includes(mode)) throw Error('usage: response.json form.html posas.json evidence.json output.json --write|--check');
  const result=JSON.stringify(materialise(readFileSync(raw),readFileSync(form),readFileSync(reference),JSON.parse(readFileSync(evidence,'utf8'))),null,2)+'\n';
  if(mode==='--check'){if(readFileSync(out,'utf8')!==result) throw Error('projection changed');}
  else writeFileSync(out,result);
}
