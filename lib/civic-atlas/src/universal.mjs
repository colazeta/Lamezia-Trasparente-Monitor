// Additive public projection over the existing civic graph. No private inputs.
function publicRoutePatterns(router) {
  return [...new Set([...router.matchAll(/\bpath\s*=\s*"(\/[^"]*)"/g)].map(m=>m[1]))].sort();
}

function routeMatches(pattern, path) {
  const clean=s=>s.replace(/\/+$/,"")||"/";
  const a=clean(pattern).split("/"), b=clean(path).split("/");
  for(let i=0;i<a.length;i++){
    if(a[i]==="*") return true;
    if(i>=b.length || (!a[i].startsWith(":") && a[i]!==b[i])) return false;
  }
  return a.length===b.length;
}

function federateKnowledge(base, index, calendar, controls, model, routePatterns) {
  const context={...base["@context"],xsd:"http://www.w3.org/2001/XMLSchema#"};
  const graph=[...base["@graph"]];
  const ids=new Set();
  for(const node of graph){
    if(!node["@id"]||ids.has(node["@id"])) throw Error("Duplicate or absent base IRI: "+node["@id"]);
    ids.add(node["@id"]);
  }
  const add=node=>{
    if(ids.has(node["@id"])) throw Error("Duplicate knowledge IRI: "+node["@id"]);
    ids.add(node["@id"]);graph.push(node);return node["@id"];
  };
  const id=(path,key,value)=>path+"?"+key+"="+encodeURIComponent(value);
  const link=value=>({"@id":value});
  const resource=value=>{
    if(typeof value!=="string"||!value||!(/^(https?:\/\/[^/\s@]+(?:\/|$)|\/(?!\/))/.test(value))) throw Error("Invalid public source: "+value);
    return link(value);
  };
  const scheme="/calendario-civico#temi", controlScheme="/presidi#funzioni";
  add({"@id":scheme,"@type":"skos:ConceptScheme","dct:title":"Temi della memoria civica"});
  add({"@id":controlScheme,"@type":"skos:ConceptScheme","dct:title":"Funzioni osservate nei presìdi comunali"});
  const topicIds=new Map(Object.entries(calendar.themes).sort(([a],[b])=>a.localeCompare(b)).map(([key,label])=>[key,add({"@id":id("/calendario-civico","tema",key),"@type":["skos:Concept","lt:TaxonomyConcept"],"skos:inScheme":link(scheme),"skos:prefLabel":label,"dct:identifier":key})]));
  const placeIris=new Map();
  for(const [key,p] of Object.entries(index.places)){
    const iri=id("/temi","luogo",key);
    if(!ids.has(iri)) throw Error("Place missing from base graph: "+key);
    placeIris.set(key,iri);
  }
  const unresolved=[];
  let linkedMemories=0, dated=0, traditions=0;
  for(const episode of [...calendar.episodes].sort((a,b)=>a.id.localeCompare(b.id))){
    const place=calendar.places[episode.place], topic=topicIds.get(episode.theme);
    if(!episode.id||!episode.title||!place||!topic||!episode.evidence?.sources?.length) throw Error("Incomplete calendar episode: "+episode.id);
    const day=episode.day, year=episode.year;
    if(!/^\d{2}-\d{2}$/.test(day)) throw Error("Invalid calendar day: "+day);
    const checkDate=(year===null?"2000":String(year).padStart(4,"0"))+"-"+day;
    const parsed=new Date(checkDate+"T00:00:00Z");
    if((year!==null&&(!Number.isInteger(year)||year<1||year>9999))||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==checkDate) throw Error("Invalid calendar date: "+checkDate);
    const sources=episode.evidence.sources.map(key=>{
      const source=calendar.sources[key];
      if(!source) throw Error("Missing calendar source "+key);
      return resource(source.url);
    });
    const memId=id("/calendario-civico","storia",episode.id);
    const targets=new Map();
    for(const key of place.atlasIds??[]) targets.set(key,"calendar-crosswalk");
    if(place.locality&&!targets.has("loc:"+place.locality)) targets.set("loc:"+place.locality,"calendar-locality-context");
    const locations=[];
    for(const [key,method] of targets){
      const target=placeIris.get(key);
      if(!target){unresolved.push({memory:episode.id,place:key});continue;}
      locations.push({"@id":memId+"#place-"+encodeURIComponent(key),"@type":"lt:LocationEvidence","dct:identifier":JSON.stringify(["memoria",episode.id,key]),"lt:indicatesPlace":link(target),"schema:about":link(target),"dct:type":method,"dct:description":"Rinvio geografico del repertorio; non è una coordinata storica né la prova di un intervento.","prov:wasDerivedFrom":sources});
    }
    if(locations.length) linkedMemories++;
    if(year===null) traditions++;else dated++;
    add({"@id":memId,"@type":"lt:CivicMemory","dct:identifier":episode.id,"dct:title":episode.title,"schema:url":link("/calendario-civico?giorno="+day+"&storia="+encodeURIComponent(episode.id)),"lt:calendarDay":day,"lt:memoryKind":year===null?"tradition":"dated_episode",...(year===null?{}:{"dct:date":{"@value":checkDate,"@type":"xsd:date"}}),"dct:subject":link(topic),"lt:hasMemoryTheme":link(topic),"lt:isMemoryOfPlace":locations.filter(x=>x["dct:type"]==="calendar-crosswalk").map(x=>x["schema:about"]),"lt:calendarPlaceLabel":place.label,"lt:hasLocationEvidence":locations,"dct:spatial":locations.map(x=>x["schema:about"]),"dct:description":episode.evidence.note,"dct:type":episode.evidence.kind,"prov:wasDerivedFrom":sources});
  }
  const functions=new Set();
  for(const control of [...controls].sort((a,b)=>a.id.localeCompare(b.id))){
    if(!/^[A-Z]+-\d+$/.test(control.id)||!control.titolo||!control.fonte||!["obbligo","pratica","facoltà"].includes(control.natura)) throw Error("Invalid control definition "+control.id);
    const prefix=control.id.split("-")[0], functionId=controlScheme+"-"+prefix;
    if(!functions.has(prefix)){
      functions.add(prefix);add({"@id":functionId,"@type":["skos:Concept","lt:TaxonomyConcept"],"skos:inScheme":link(controlScheme),"dct:identifier":"funzione:"+prefix,"skos:notation":prefix,"skos:prefLabel":prefix});
    }
    add({"@id":"/presidi#requisito-"+encodeURIComponent(control.id),"@type":"lt:ControlRequirement","dct:identifier":control.id,"dct:title":control.titolo,"dct:description":control.presidio,"lt:requirementNature":control.natura,"lt:legalReferenceText":control.fonte,"dct:subject":link(functionId),"lt:hasControlFunction":link(functionId),"schema:url":link("/presidi"),"prov:wasDerivedFrom":link("/presidi")});
  }
  // These are coverage of this export, not claims about every record in a route.
  const projected={
    "/albo":["delibera","determina","atto"],
    "/contratti":["contratto"],
    "/pnrr":["progetto"],
    "/convocazioni":["consiglio","commissione"],
    "/macchina-comunale":["programma"],
    "/proposte-civiche":["proposta"],
    "/interventi-locali":["intervento"],
    "/monitoraggio":["monitoraggio","segnalazione"],
    "/temi":["tema"],
    "/atlante-territoriale":["places"],
    "/calendario-civico":["memory"],
    "/presidi":["requirement"],
    "/vivere-lamezia":["eventi"],
    "/opendata":["serie"]
  };
  const counts={places:placeIris.size,memory:calendar.episodes.length,requirement:controls.length};
  for(const record of index.records) counts[record.kind]=(counts[record.kind]??0)+1;
  for(const entry of index.archiveIndex?.references??[]){
    if(entry.archive==="eventi"||entry.archive==="serie")
      counts[entry.archive]=(counts[entry.archive]??0)+1;
  }
  const concepts=new Map(model.concepts.map(c=>[c.id,c]));
  const coverage=model.siteSections.map(s=>{
    const kinds=projected[s.id]??[];
    return {section:s.id,label:s.label,domain:s.domain,routes:[...s.routes,...(s.staticPaths??[])],concepts:s.concepts.map(key=>{const c=concepts.get(key);if(!c)throw Error("Unknown catalog concept "+key);return {id:key,terms:c.terms??[]};}),conceptualCoverage:s.semanticCoverage,projection:s.semanticCoverage==="outside"?"outside_civic_facts":kinds.length?"partial_graph":"catalogue_only",projectedKinds:kinds.map(kind=>({kind,nodes:counts[kind]??0})),...(s.id==="/calendario-civico"?{extensionClass:"lt:CivicMemory"}:s.id==="/presidi"?{extensionClass:"lt:ControlRequirement"}:{})};
  });
  const unknownRoutes=routePatterns.filter(path=>!coverage.some(s=>s.routes.some(pattern=>routeMatches(pattern,path))));
  return {graph:{"@context":context,"@graph":graph},coverage:{version:"1.0.0",baseProfile:model.semanticProfile.version,sourceHash:index.sourceHash,calendarReviewedAt:calendar.reviewedAt,sections:coverage,routeAudit:{inspected:routePatterns.length,unmapped:unknownRoutes},counts:{baseNodes:base["@graph"].length,totalTopLevelNodes:graph.length,places:placeIris.size,civicReferences:index.records.length,memories:calendar.episodes.length,linkedMemories,dated,traditions,requirements:controls.length},unresolvedCalendarPlaces:unresolved,limitations:["Conceptual coverage is not instance coverage, verified truth, or permission to publish.","Counts describe this edition, not all underlying records; kinds may span multiple sections.","Memory and control definitions do not contribute to administrative attention indicators.","Unresolved place identifiers are reported, not substituted with coordinates or name matches."]}};
}

export { publicRoutePatterns, routeMatches, federateKnowledge };
