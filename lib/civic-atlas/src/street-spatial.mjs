// Build-only spatial reconciliation. No raw address/coordinate data leave this module.
function parseRegister(text){const [header,...lines]=text.trim().split(/\r?\n/);if(!header.startsWith("CODICE_COMUNE;CODICE_ISTAT;PROGRESSIVO_NAZIONALE;"))throw Error("Unexpected register");const map=new Map();for(const line of lines){const [mun,istat,id,,label,locality,count]=line.split(";");if(mun!=="M208"||istat!=="079160"||!/^\d+$/.test(id)||map.has(id)||!label||!/^\d+$/.test(count))throw Error("Invalid register");map.set(id,{label,locality,count:Number(count)});}return map;}

function polyIndex(geometry,key,extra){const polys=geometry.type==="Polygon"?[geometry.coordinates]:geometry.type==="MultiPolygon"?geometry.coordinates:null;if(!polys)throw Error("Non polygon "+key);let minx=Infinity,miny=Infinity,maxx=-Infinity,maxy=-Infinity;for(const p of polys)for(const ring of p)for(const [x,y] of ring){minx=Math.min(minx,x);miny=Math.min(miny,y);maxx=Math.max(maxx,x);maxy=Math.max(maxy,y);}return {key,extra,polys,box:[minx,miny,maxx,maxy]};}

function ringContains(r,x,y){let inside=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [xi,yi]=r[i],[xj,yj]=r[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;}return inside;}

function ringClear(r,x,y,margin){for(let i=0,j=r.length-1;i<r.length;j=i++){const ax=(r[j][0]-x)*86500,ay=(r[j][1]-y)*111000,bx=(r[i][0]-x)*86500,by=(r[i][1]-y)*111000,dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy,t=d?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/d)):0;if((ax+t*dx)**2+(ay+t*dy)**2<margin**2)return false;}return true;}

function hit(p,x,y,margin=5){const [a,b,c,d]=p.box;if(x<a||x>c||y<b||y>d)return false;return p.polys.some(poly=>ringContains(poly[0],x,y)&&!poly.slice(1).some(r=>ringContains(r,x,y))&&poly.every(r=>ringClear(r,x,y,margin)));}

function csv(text){let rows=[],row=[],field="",quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(!quoted&&c===","){row.push(field);field="";}else if(!quoted&&(c==="\n"||c==="\r")){if(c==="\r"&&text[i+1]==="\n")i++;row.push(field);if(row.some(Boolean))rows.push(row);row=[];field="";}else field+=c;}if(quoted)throw Error("Unclosed CSV quote");if(field||row.length){row.push(field);rows.push(row);}const [head,...rest]=rows;return rest.map(v=>Object.fromEntries(head.map((k,i)=>[k,v[i]??""])));}

function streetReferences(register,crosswalkCsv){
 const names=new Map();for(const [id,v] of register){if(!names.has(v.label))names.set(v.label,[]);names.get(v.label).push(id);}
 const named=[];for(const [id,v] of register){if(!/^(TRAVERSA|VICO|VICOLO|ATRIO)\b/.test(v.label))continue;const target=v.label.match(/\b(?:VIA|VIALE|CORSO|PIAZZA)\b.*/)?.[0];if(!target)continue;const candidates=names.get(target)||[];if(candidates.length===1&&candidates[0]!==id)named.push({odonymId:"anncsu:"+id,targetId:"anncsu:"+candidates[0]});}
 const electoral=new Map();for(const row of csv(crosswalkCsv)){const id=row.anncsu_progressivo_nazionale;if(!/^\d+$/.test(id)||!["matched","matched_abbreviation_unique"].includes(row.crosswalk_status)||!register.has(id)||register.get(id).label!==row.anncsu_odonimo)continue;const ns=row.electoral_section_numbers.split(/[;,]\s*/).map(s=>Number(s.trim()));if(!ns.length||ns.some(n=>!Number.isInteger(n)||n<1||n>78))continue;const key="anncsu:"+id;const prev=electoral.get(key);electoral.set(key,{odonymId:key,sections:[...new Set([...(prev?.sections??[]),...ns])].sort((a,b)=>a-b),matchMethod:prev?.matchMethod==="abbreviation"||row.crosswalk_status==="matched_abbreviation_unique"?"abbreviation":"exact"});}
 return {named:named.sort((a,b)=>a.odonymId.localeCompare(b.odonymId)),electoral:[...electoral.values()].sort((a,b)=>a.odonymId.localeCompare(b.odonymId))};
}

function collectStreetSpatialEvidence(registerCsv,accessCsv,flagsCsv,census,sheets,crosswalkCsv){
 const register=parseRegister(registerCsv);const [header,...lines]=accessCsv.trim().split(/\r?\n/);if(!header.startsWith("CODICE_COMUNE;CODICE_ISTAT;PROGRESSIVO_NAZIONALE;")||!header.includes(";COORD_X_COMUNE;COORD_Y_COMUNE;"))throw Error("Unexpected access file");
 const flags=new Set(flagsCsv.trim().split(/\r?\n/).slice(1).map(l=>l.split(",")[0]));const seen=new Set(),counts=new Map(),points=new Map(),owners=new Map();
 for(const l of lines){const a=l.split(";"),id=a[2],acc=a[8],row=register.get(id);if(a[0]!=="M208"||a[1]!=="079160"||!row||a[4]!==row.label||seen.has(acc))throw Error("Inconsistent access "+id);seen.add(acc);counts.set(id,(counts.get(id)||0)+1);const x=Number(a[15].replace(",",".")),y=Number(a[16].replace(",","."));if(flags.has(acc)||!Number.isFinite(x)||!Number.isFinite(y)||x<16.20||x>16.38||y<38.84||y>39.03)continue;const key=x.toFixed(6)+","+y.toFixed(6);if(!points.has(id))points.set(id,new Map());points.get(id).set(key,[x,y]);if(!owners.has(key))owners.set(key,new Set());owners.get(key).add(id);}
 for(const [id,row] of register)if((counts.get(id)||0)!==row.count)throw Error("Count mismatch "+id);for(const id of flags)if(!seen.has(id))throw Error("Unknown flag");
 const cp=census.features.map(f=>polyIndex(f.geometry,f.properties.sezione_censimento_id,f.properties.istat_location_2021.loc21_id));const sp=Object.entries(sheets.sheets).map(([id,f])=>polyIndex(f.geometry,id,id.split("-")[0]));
 if(cp.length!==317||sp.length!==237||new Set(cp.map(p=>p.key)).size!==cp.length||sp.some(p=>!["A","B","C"].includes(p.extra)))throw Error("Unexpected spatial edition");
 const result=[], dispositions=[];let shared=0,isolated=0,censusHits=0,cadastralHits=0;
 for(const [id,row] of register){const pp=[...(points.get(id)||new Map())].filter(([key])=>{if(owners.get(key).size>2){shared++;return false;}return true;});
  // Keep distinct, locally coherent positions; single/two-position links remain limited.
  const usable=pp.filter(([k,[x,y]])=>{if(pp.length<3)return true;const ok=pp.some(([j,[u,v]])=>k!==j&&Math.hypot((u-x)*86500,(v-y)*111000)<=250);if(!ok)isolated++;return ok;});
  const groups=new Map();const add=(scope,area,key)=>{const k=scope+"|"+area;if(!groups.has(k))groups.set(k,{scope,areaId:area,keys:new Set()});groups.get(k).keys.add(key);};
  for(const [key,[x,y]] of usable){const c=cp.filter(p=>hit(p,x,y));if(c.length===1){censusHits++;add("census-section-context","sez:"+c[0].key,key);if(c[0].extra[6]!=="4")add("statistical-locality-context","loc:"+c[0].extra,key);}
   const cats=new Set(sp.filter(p=>hit(p,x,y)).map(p=>p.extra));if(cats.size===1){cadastralHits++;add("cadastral-section-context","catasto:"+[...cats][0],key);}}
  const status=groups.size?"spatial-evidence":row.count===0?"no-registered-access":usable.length?"no-unambiguous-polygon":"no-eligible-position";
  // Publish only a support band, never points, address numbers or small exact counts.
  for(const {scope,areaId,keys} of groups.values())result.push({odonymId:"anncsu:"+id,areaId,scope,support:keys.size>=3?"3+":keys.size===2?"2":"1",confidence:keys.size>=3?"multiple-positions":"limited-positions"});
  dispositions.push({odonymId:"anncsu:"+id,status});
 }
 result.sort((a,b)=>a.odonymId.localeCompare(b.odonymId)||a.scope.localeCompare(b.scope)||a.areaId.localeCompare(b.areaId));
 return {relations:result,dispositions,references:streetReferences(register,crosswalkCsv),audit:{register:register.size,accesses:seen.size,excludedFlagged:flags.size,sharedPositionsExcluded:shared,isolatedPositionsExcluded:isolated,censusPositionMatches:censusHits,cadastralPositionMatches:cadastralHits}};
}

export { collectStreetSpatialEvidence, parseRegister, streetReferences, polyIndex, hit };
