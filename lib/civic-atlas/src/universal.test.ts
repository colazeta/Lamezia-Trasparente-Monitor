import test from "node:test";
import assert from "node:assert/strict";
import { federateKnowledge, publicRoutePatterns, routeMatches } from "./universal.mjs";

const placeId="/temi?luogo=quartiere%3Anicastro";
const base={"@context":{lt:"https://lamezia-trasparente.pages.dev/ontology#"},"@graph":[{"@id":placeId,"@type":"lt:PlaceIdentity"}]};
const index={places:{"quartiere:nicastro":{}},records:[{kind:"delibera"}],sourceHash:"example"};
const memory={id:"stable",title:"A memory",day:"02-29",year:2000,place:"p",theme:"t",evidence:{kind:"Atto",note:"Source note",sources:["s"]}};
const calendar={reviewedAt:"2026-12-13",themes:{t:"History"},places:{p:{label:"Nicastro",atlasIds:["quartiere:nicastro","missing"],locality:null}},sources:{s:{url:"https://example.org/source"}},episodes:[memory]};
const controls=[{id:"APP-01",titolo:"Requirement",presidio:"Control definition",fonte:"Legal reference",natura:"obbligo"}];
const model={semanticProfile:{version:"1.3.0"},concepts:[{id:"place",terms:["lt:PlaceIdentity"]}],siteSections:[{id:"/atlante-territoriale",label:"Territory",domain:"territory",routes:["/atlante-territoriale"],concepts:["place"],semanticCoverage:"local"},{id:"/admin",label:"Private",domain:"application",routes:["/admin/*"],concepts:[],semanticCoverage:"outside"}]};
const build=(c=calendar)=>federateKnowledge(base,index,c,controls,model,["/atlante-territoriale","/admin/secret","/new"]);
test("federation reuses the established place, preserves base records and reports unresolved IDs",()=>{
  const result=build(), nodes=result.graph["@graph"];
  assert.equal(nodes[0],base["@graph"][0]);
  const m=nodes.find(x=>x["@type"]==="lt:CivicMemory");
  assert.deepEqual(m["dct:spatial"],[{"@id":placeId}]);
  assert.deepEqual(m["lt:isMemoryOfPlace"],[{"@id":placeId}]);
  assert.deepEqual(m["lt:hasMemoryTheme"],m["dct:subject"]);
  assert.deepEqual(m["lt:hasLocationEvidence"][0]["lt:indicatesPlace"],{"@id":placeId});
  assert.ok(m["lt:hasLocationEvidence"][0]["dct:identifier"]);
  const control=nodes.find(x=>x["@type"]==="lt:ControlRequirement");
  assert.deepEqual(control["lt:hasControlFunction"],control["dct:subject"]);
  assert.equal(m["lt:hasLocationEvidence"][0]["dct:type"],"calendar-crosswalk");
  assert.deepEqual(result.coverage.unresolvedCalendarPlaces,[{memory:"stable",place:"missing"}]);
  assert.equal(result.coverage.counts.civicReferences,1);
  assert.equal(result.coverage.counts.requirements,1);
  assert.equal(result.coverage.sections[1].projection,"outside_civic_facts");
  assert.deepEqual(result.coverage.routeAudit.unmapped,["/new"]);
  assert.equal(new Set(nodes.map(x=>x["@id"])).size,nodes.length);
  assert.equal(base["@graph"].length,1);
});
test("date correction keeps the memory identity; traditions have no invented year",()=>{
  const get=(c)=>build(c).graph["@graph"].find(x=>x["@type"]==="lt:CivicMemory");
  const changed=get({...calendar,episodes:[{...memory,year:null,day:"03-01"}]});
  assert.equal(changed["@id"],get(calendar)["@id"]);
  assert.equal(changed["dct:date"],undefined);
  assert.equal(changed["lt:memoryKind"],"tradition");
  assert.throws(()=>get({...calendar,episodes:[{...memory,year:2001}]}),/Invalid calendar date/);
  assert.throws(()=>get({...calendar,episodes:[memory,memory]}),/Duplicate knowledge IRI/);
});
test("route patterns respect segments, parameters and trailing slash",()=>{
  assert.equal(routeMatches("/admin/*","/admin/secret"),true);
  assert.equal(routeMatches("/admin/*","/administrator"),false);
  assert.equal(routeMatches("/convocazioni/:id","/convocazioni/demo"),true);
  assert.equal(routeMatches("/albo","/albo/"),true);
  assert.deepEqual(publicRoutePatterns('<Route path="/a"/><Route path="/a"/><Route path="/b/:id"/>'),["/a","/b/:id"]);
});
