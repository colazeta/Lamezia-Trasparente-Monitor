import test from "node:test";
import assert from "node:assert/strict";
import { hit, polyIndex, parseRegister, streetReferences } from "./street-spatial.mjs";
const ring = [[16.2,38.9],[16.21,38.9],[16.21,38.91],[16.2,38.91],[16.2,38.9]];
const hole = [[16.203,38.903],[16.207,38.903],[16.207,38.907],[16.203,38.907],[16.203,38.903]];
test("real polygon, holes and boundary margin; never a bounding box assignment",()=>{
  const p = polyIndex({type:"Polygon",coordinates:[ring,hole]},"area","A");
  assert.equal(hit(p,16.201,38.901),true);
  assert.equal(hit(p,16.205,38.905),false);
  assert.equal(hit(p,16.200001,38.905),false);
  assert.equal(hit(p,16.25,38.905),false);
});
test("structural reference is a street ID, not geographic membership",()=>{
  const reg = parseRegister("CODICE_COMUNE;CODICE_ISTAT;PROGRESSIVO_NAZIONALE;\nM208;079160;1;;VIA ROMA;;0\nM208;079160;2;;VICO PRIMO DI VIA ROMA;;0\nM208;079160;3;;VIA DUPLICE;;0\nM208;079160;4;;VIA DUPLICE;;0\nM208;079160;5;;VICO PRIMO DI VIA DUPLICE;;0\n");
  const refs = streetReferences(reg,"anncsu_progressivo_nazionale,crosswalk_status,anncsu_odonimo,electoral_section_numbers\n1,matched,VIA ROMA,2\n");
  assert.deepEqual(refs.named,[{odonymId:"anncsu:2",targetId:"anncsu:1"}]);
  assert.deepEqual(refs.electoral,[{odonymId:"anncsu:1",sections:[2],matchMethod:"exact"}]);
});
