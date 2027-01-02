import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { generate } from './generate-research-exports.mjs';
import { retain, materialise, verifyBuildArchive } from './retain-research-editions.mjs';
const app=fileURLToPath(new URL('../',import.meta.url));
const paths=['src/data/lamezia-arrivi-pernottamenti-2025.csv','src/data/generated/lameziaIstatResidentsReference.json','../../data/processed/territorio/istat_sezioni_censimento_lamezia.geojson','../../data/processed/territorio/istat_sezioni_censimento_lamezia.metadata.json','../api-server/src/data/lameziaHouseholdComposition2023.json'];
function fixture(t){const root=mkdtempSync(join(tmpdir(),'research-editions-'));t.after(()=>rmSync(root,{recursive:true,force:true}));const dir=join(root,'artifacts/lamezia-trasparente');for(const file of paths){mkdirSync(dirname(join(dir,file)),{recursive:true});cpSync(join(app,file),join(dir,file));}generate(dir);return {dir,publicRoot:join(dir,'public'),archive:join(root,'retained')};}
const manifest=p=>JSON.parse(readFileSync(join(p,'ricerca/manifest.json')));

test('Four exact seed editions, 28 distributions at stable URLs and no latest changes',t=>{
 const {publicRoot,archive}=fixture(t);const original=readFileSync(join(publicRoot,'ricerca/manifest.json'));
 const first=retain(publicRoot,archive);assert.equal(first.length,4);assert.ok(first.every(x=>x.retained));
 assert.ok(retain(publicRoot,archive).every(x=>!x.retained));const entries=materialise(archive,publicRoot);
 assert.equal(entries.length,4);assert.deepEqual(readFileSync(join(publicRoot,'ricerca/manifest.json')),original);
 for(const row of entries){
   const current=manifest(publicRoot).datasets.find(x=>x.id===row.id);
   const receipt=JSON.parse(readFileSync(join(publicRoot,row.receipt)));
   assert.deepEqual(receipt.immutableDistributions,row.distributions);
   assert.equal(receipt.entry.csv,current.csv);
   for(const field of Object.keys(row.distributions))assert.deepEqual(readFileSync(join(publicRoot,row.distributions[field])),readFileSync(join(publicRoot,current[field])));
 }
 assert.deepEqual(materialise(archive,publicRoot),entries);
});
test('New edition retains old bytes under same immutable URL, latest changes',t=>{
 const {dir,publicRoot,archive}=fixture(t);retain(publicRoot,archive);const old=materialise(archive,publicRoot).find(x=>x.id==='lamezia-demographic-trend');const oldFile=readFileSync(join(publicRoot,old.distributions.csv));
 const filename=join(dir,paths[1]);const data=JSON.parse(readFileSync(filename));data.observations[0].residents+=1;writeFileSync(filename,JSON.stringify(data));generate(dir);
 const retained=retain(publicRoot,archive);assert.equal(retained.filter(x=>x.retained).length,1);const all=materialise(archive,publicRoot);assert.equal(all.length,5);
 const newer=all.find(x=>x.id===old.id&&x.bundleSha256!==old.bundleSha256);assert.ok(newer);assert.deepEqual(readFileSync(join(publicRoot,old.distributions.csv)),oldFile);assert.notDeepEqual(readFileSync(join(publicRoot,newer.distributions.csv)),oldFile);
 assert.equal(manifest(publicRoot).datasets.find(x=>x.id===old.id).version,newer.version);
});
test('Reject substituted source bytes before creating archive',t=>{
 const {publicRoot,archive}=fixture(t);const file=manifest(publicRoot).datasets[0].csv;writeFileSync(join(publicRoot,file),'wrong');assert.throws(()=>retain(publicRoot,archive),/digest mismatch/);
 assert.throws(()=>readdirSync(archive),{code:'ENOENT'});
});
test('Reject corrupted retained file instead of overwriting or materialising',t=>{
 const {publicRoot,archive}=fixture(t);const first=retain(publicRoot,archive)[0];const path=join(archive,first.id,first.digest,first.id+'.csv');writeFileSync(path,'corrupt');assert.throws(()=>retain(publicRoot,archive),/digest mismatch/);assert.throws(()=>materialise(archive,publicRoot),/digest mismatch/);assert.equal(readFileSync(path,'utf8'),'corrupt');
});
test('Reject immutable output collision and unsafe distribution path',t=>{
 const {publicRoot,archive}=fixture(t);retain(publicRoot,archive);const items=materialise(archive,publicRoot);const path=join(publicRoot,items[0].distributions.csv);writeFileSync(path,'conflict');assert.throws(()=>materialise(archive,publicRoot),/Immutable URL collision/);
 const entry=manifest(publicRoot);entry.datasets[0].csv='/ricerca/../outside';writeFileSync(join(publicRoot,'ricerca/manifest.json'),JSON.stringify(entry));assert.throws(()=>retain(publicRoot,archive),/Unexpected distribution path/);
});
test('Reject symlinked distribution, even when pointing to the same bytes',t=>{
 const {publicRoot,archive}=fixture(t);const file=join(publicRoot,manifest(publicRoot).datasets[0].csv);const backup=file+'.backup';cpSync(file,backup);rmSync(file);symlinkSync(backup,file);assert.throws(()=>retain(publicRoot,archive),/Invalid archive file/);
});

test('Build readback rejects equal source and build corruption and changed catalogue',t=>{
 const {dir,publicRoot,archive}=fixture(t);retain(publicRoot,archive);const items=materialise(archive,publicRoot);
 const dist=join(dir,'dist/public');cpSync(publicRoot,dist,{recursive:true});assert.deepEqual(verifyBuildArchive(archive,publicRoot,dist),{editions:4,distributions:28});
 const file=items[0].distributions.csv;const original=readFileSync(join(publicRoot,file));
 for(const root of [publicRoot,dist])writeFileSync(join(root,file),'same corruption');
 assert.throws(()=>verifyBuildArchive(archive,publicRoot,dist),/digest mismatch/);
 for(const root of [publicRoot,dist])writeFileSync(join(root,file),original);
 const catalogue=join(publicRoot,'ricerca/edizioni/manifest.json');const altered=JSON.parse(readFileSync(catalogue));altered.editions.pop();
 for(const root of [publicRoot,dist])writeFileSync(join(root,'ricerca/edizioni/manifest.json'),JSON.stringify(altered));
 assert.throws(()=>verifyBuildArchive(archive,publicRoot,dist),/does not match retained editions/);
});

test('Build refuses unlisted stale editions or an empty archive',t=>{
 const {dir,publicRoot,archive}=fixture(t);retain(publicRoot,archive);const items=materialise(archive,publicRoot);
 const dist=join(dir,'dist/public');cpSync(publicRoot,dist,{recursive:true});
 mkdirSync(join(dist,'ricerca/edizioni',items[0].id,'a'.repeat(64)));
 assert.throws(()=>verifyBuildArchive(archive,publicRoot,dist),/Unexpected archive edition output/);
 rmSync(archive,{recursive:true});mkdirSync(archive);
 assert.throws(()=>materialise(archive,publicRoot),/No retained research editions/);
});

test('Receipt cannot substitute current or external URLs for immutable paths',t=>{
 const {publicRoot,archive}=fixture(t);const first=retain(publicRoot,archive)[0];
 const file=join(archive,first.id,first.digest,'edition.json');const receipt=JSON.parse(readFileSync(file));
 receipt.immutableDistributions.csv=receipt.entry.csv;writeFileSync(file,JSON.stringify(receipt));
 assert.throws(()=>materialise(archive,publicRoot),/Archive receipt links mismatch/);
});
