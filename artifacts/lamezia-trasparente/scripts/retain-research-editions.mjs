// Explicit, offline retention of verified research distributions. The caller
// must review the archive additions before committing; ordinary builds only
// materialise already committed editions, not auto-retain generated files.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const fields=['csv','zip','data','xlsx','dictionary','quality','metadata'];
const sha=/^[a-f0-9]{64}$/;
const idPattern=/^[a-z0-9][a-z0-9-]{0,100}$/;
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const canonical=value=>Array.isArray(value)?value.map(canonical):value!==null&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
const encode=value=>JSON.stringify(canonical(value),null,2)+'\n';
const editionHash=entry=>hash(encode({schemaVersion:1,entry}));
const names=id=>({csv:id+'.csv',zip:id+'.zip',data:'data.json',xlsx:id+'.xlsx',dictionary:'dictionary.csv',quality:'quality.json',metadata:'metadata.json'});
function immutableLinks(id,digest){
  const base='/ricerca/edizioni/'+id+'/'+digest+'/';
  return Object.fromEntries(fields.map(f=>[f,base+names(id)[f]]));
}
function receiptFor(entry,digest){
  return {schemaVersion:1,bundleSha256:digest,
    note:'entry conserva il descrittore della copia corrente al momento della conservazione; per questa edizione usare immutableDistributions.',
    immutableDistributions:immutableLinks(entry.id,digest),entry};
}

function checkEntry(entry){
  assert.ok(idPattern.test(entry.id)&&/^[a-f0-9]{12}$/.test(entry.version),'Invalid edition identifier');
  assert.deepEqual(Object.keys(entry.distributionSha256??{}).sort(),[...fields].sort());
  const files=names(entry.id);
  for(const field of fields){
    assert.equal(entry[field],'/ricerca/'+entry.id+'/'+files[field],'Unexpected distribution path');
    assert.ok(sha.test(entry.distributionSha256[field]),'Invalid distribution digest');
  }
  return files;
}
function directory(path){assert.ok(lstatSync(path).isDirectory()&&!lstatSync(path).isSymbolicLink(),'Invalid directory');}
function safeFile(path){const stat=lstatSync(path);assert.ok(stat.isFile()&&!stat.isSymbolicLink()&&stat.size>0&&stat.size<=10*1024*1024,'Invalid archive file');return readFileSync(path);}
function bytesFor(entry,folder){
  directory(folder);const mapping=checkEntry(entry),out={};
  for(const field of fields){const bytes=safeFile(join(folder,mapping[field]));assert.equal(hash(bytes),entry.distributionSha256[field],'Archive digest mismatch');out[mapping[field]]=bytes;}
  const {data,xlsx,distributionSha256,...meta}=entry;
  assert.deepEqual(JSON.parse(out['metadata.json']),meta,'Archive metadata mismatch');
  assert.equal(JSON.parse(out['quality.json']).dataSha256,entry.distributionSha256.csv,'Archive quality mismatch');
  return out;
}
function verifyEdition(folder,id,digest){
  directory(folder);assert.ok(idPattern.test(id)&&sha.test(digest),'Invalid archive path');
  const receipt=JSON.parse(safeFile(join(folder,'edition.json')));
  assert.equal(receipt.schemaVersion,1);assert.equal(receipt.bundleSha256,digest);
  assert.equal(receipt.entry.id,id);assert.equal(editionHash(receipt.entry),digest,'Archive descriptor mismatch');
  assert.deepEqual(receipt,receiptFor(receipt.entry,digest),'Archive receipt links mismatch');
  const bytes=bytesFor(receipt.entry,folder);
  assert.deepEqual(readdirSync(folder).sort(),[...Object.keys(bytes),'edition.json'].sort(),'Unexpected archive files');
  return {receipt,bytes};
}
function existingOrCreate(path){if(!existsSync(path))mkdirSync(path,{recursive:true});directory(path);}

export function retain(publicRoot,archiveRoot){
  directory(publicRoot);const root=join(publicRoot,'ricerca');directory(root);
  const manifest=JSON.parse(safeFile(join(root,'manifest.json')));
  assert.equal(manifest.schemaVersion,1);assert.ok(Array.isArray(manifest.datasets)&&manifest.datasets.length>0);
  const seen=new Set(), candidates=[];
  for(const entry of manifest.datasets){
    checkEntry(entry);assert.ok(!seen.has(entry.id),'Duplicate dataset');seen.add(entry.id);
    const bytes=bytesFor(entry,join(root,entry.id));const digest=editionHash(entry);
    candidates.push({entry,bytes,digest});
  }
  existingOrCreate(archiveRoot);
  // Validate all existing candidates before adding any new edition.
  for(const {entry,digest} of candidates){const idRoot=join(archiveRoot,entry.id);if(existsSync(idRoot)){directory(idRoot);if(existsSync(join(idRoot,digest)))verifyEdition(join(idRoot,digest),entry.id,digest);}}
  const result=[];
  for(const {entry,bytes,digest} of candidates){
    const idRoot=join(archiveRoot,entry.id);existingOrCreate(idRoot);const folder=join(idRoot,digest);
    if(existsSync(folder)){verifyEdition(folder,entry.id,digest);result.push({id:entry.id,digest,retained:false});continue;}
    const stage=mkdtempSync(join(idRoot,'.retain-'));
    try{
      for(const [name,body] of Object.entries(bytes))writeFileSync(join(stage,name),body,{flag:'wx'});
      writeFileSync(join(stage,'edition.json'),encode(receiptFor(entry,digest)),{flag:'wx'});
      verifyEdition(stage,entry.id,digest);
      // Atomic same-filesystem move; never replace an existing edition.
      assert.ok(!existsSync(folder),'Edition already exists');renameSync(stage,folder);
      result.push({id:entry.id,digest,retained:true});
    }finally{if(existsSync(stage))rmSync(stage,{recursive:true,force:true});}
  }
  return result;
}

export function materialise(archiveRoot,publicRoot){
  directory(archiveRoot);directory(publicRoot);
  const editions=[];
  for(const id of readdirSync(archiveRoot).sort()){
    assert.ok(idPattern.test(id),'Unexpected archive dataset');const idRoot=join(archiveRoot,id);directory(idRoot);
    for(const digest of readdirSync(idRoot).sort()){
      assert.ok(sha.test(digest),'Unexpected archive edition');const folder=join(idRoot,digest);
      const verified=verifyEdition(folder,id,digest);editions.push({id,digest,folder,...verified});
    }
  }
  assert.ok(editions.length>0,'No retained research editions');
  const root=join(publicRoot,'ricerca');existingOrCreate(root);const target=join(root,'edizioni');existingOrCreate(target);
  const catalogue=[];
  // Refuse conflicting existing immutable outputs before copying any file.
  for(const {id,digest,receipt,bytes} of editions){
    const idRoot=join(target,id);if(!existsSync(idRoot))continue;directory(idRoot);
    const folder=join(idRoot,digest);if(!existsSync(folder))continue;directory(folder);
    const output={...bytes,'edition.json':Buffer.from(encode(receipt))};
    for(const [name,data] of Object.entries(output)){const dest=join(folder,name);if(existsSync(dest))assert.deepEqual(safeFile(dest),data,'Immutable URL collision');}
  }
  for(const {id,digest,receipt,bytes} of editions){
    const idRoot=join(target,id);existingOrCreate(idRoot);const folder=join(idRoot,digest);existingOrCreate(folder);
    const output={...bytes,'edition.json':Buffer.from(encode(receipt))};
    for(const [name,data] of Object.entries(output)){
      const dest=join(folder,name);if(existsSync(dest))assert.deepEqual(safeFile(dest),data,'Immutable URL collision');else writeFileSync(dest,data,{flag:'wx'});
    }
    verifyEdition(folder,id,digest);
    const base='/ricerca/edizioni/'+id+'/'+digest+'/';
    catalogue.push({id,version:receipt.entry.version,bundleSha256:digest,title:receipt.entry.title,period:receipt.entry.period,
      receipt:base+'edition.json',distributionSha256:receipt.entry.distributionSha256,
      distributions:receipt.immutableDistributions});
  }
  const body=encode({schemaVersion:1,editions:catalogue});const path=join(target,'manifest.json');
  if(existsSync(path))safeFile(path);
  const stage=mkdtempSync(join(target,'.catalogue-'));
  try{const newPath=join(stage,'manifest.json');writeFileSync(newPath,body,{flag:'wx'});renameSync(newPath,path);}
  finally{rmSync(stage,{recursive:true,force:true});}
  return catalogue;
}

export function verifyBuildArchive(archiveRoot,publicRoot,distRoot){
  directory(archiveRoot);directory(publicRoot);directory(distRoot);
  const a=join(publicRoot,'ricerca','edizioni'), b=join(distRoot,'ricerca','edizioni');
  directory(a);directory(b);
  const catalogue=JSON.parse(safeFile(join(a,'manifest.json')));
  assert.deepEqual(safeFile(join(b,'manifest.json')),safeFile(join(a,'manifest.json')),'Archive catalogue mismatch');
  assert.equal(catalogue.schemaVersion,1);const expected=[];
  for(const id of readdirSync(archiveRoot).sort()){
    const root=join(archiveRoot,id);directory(root);assert.ok(idPattern.test(id));
    for(const digest of readdirSync(root).sort()){
      const original=verifyEdition(join(root,digest),id,digest);
      for(const location of [a,b]){
        directory(join(location,id));const candidate=verifyEdition(join(location,id,digest),id,digest);
        assert.deepEqual(candidate.receipt,original.receipt,'Archive build receipt mismatch');
        for(const [name,bytes] of Object.entries(original.bytes))assert.deepEqual(candidate.bytes[name],bytes,'Archive build byte mismatch');
      }
      const entry=original.receipt.entry,base='/ricerca/edizioni/'+id+'/'+digest+'/';
      expected.push({id,version:entry.version,bundleSha256:digest,title:entry.title,period:entry.period,
        receipt:base+'edition.json',distributionSha256:entry.distributionSha256,
        distributions:original.receipt.immutableDistributions});
    }
  }
  assert.ok(expected.length>0,'No retained research editions');
  for(const location of [a,b]){
    const ids=[...new Set(expected.map(x=>x.id))].sort();
    assert.deepEqual(readdirSync(location).sort(),[...ids,'manifest.json'].sort(),'Unexpected archive dataset output');
    for(const id of ids)assert.deepEqual(readdirSync(join(location,id)).sort(),
      expected.filter(x=>x.id===id).map(x=>x.bundleSha256).sort(),'Unexpected archive edition output');
  }
  assert.deepEqual(catalogue.editions,JSON.parse(encode(expected)),'Archive catalogue does not match retained editions');
  return {editions:expected.length,distributions:expected.length*fields.length};
}

const here=fileURLToPath(import.meta.url);
if(process.argv[1]&&resolve(process.argv[1])===here){
  const [action,publicRoot,archiveRoot,distRoot]=process.argv.slice(2);assert.ok(publicRoot&&archiveRoot);
  const result=action==='retain'?retain(resolve(publicRoot),resolve(archiveRoot)):action==='materialise'?materialise(resolve(archiveRoot),resolve(publicRoot)):action==='verify-build'&&distRoot?verifyBuildArchive(resolve(archiveRoot),resolve(publicRoot),resolve(distRoot)):null;
  assert.ok(result,'Expected retain, materialise or verify-build');console.log(JSON.stringify(result,null,2));
}
