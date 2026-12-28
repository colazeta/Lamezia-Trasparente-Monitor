import db from './index-2026-12-28.json';
import css from './catalog.css?raw';
import view from './view.html?raw';
import art from './telescope.webp';

const {rows,ev,cc,piao,perf,tourism,tenders}=db;
export function mount(host) {
 const shadow=host.shadowRoot || host.attachShadow({mode:'open'});
 const root=document.createElement('div');
 root.className='D2';
 root.style.setProperty('--art','url("'+art+'")');
 root.innerHTML=view;
 const style=document.createElement('style');
 style.textContent=css;
 shadow.replaceChildren(style,root);
 const sync=()=>root.classList.toggle('dark',document.documentElement.matches('.dark,[data-theme="dark"]') || document.body.matches('.dark,[data-theme="dark"]'));
 const observer=new MutationObserver(sync);
 for(const node of [document.documentElement,document.body])observer.observe(node,{attributes:true,attributeFilter:['class','data-theme']});
 sync();
 const $=s=>root.querySelector(s),q=$('#q'),sheet=$('#sheet'),inside=$('#inside');
 const absolute=u=>/^(https?:\/\/|\/(?!\/))/.test(u)?u:'#';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const num=n=>n.toLocaleString('it-IT'),date=d=>new Date(d+'T12:00:00Z').toLocaleDateString('it-IT',{dateStyle:'long',timeZone:'UTC'});
const link=(u,t,cl='source')=>`<a class="${cl}" href="${esc(absolute(u))}" target="_blank" rel="noopener noreferrer">${esc(t)} <svg aria-hidden="true" class="lucide lucide-arrow-up-right" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M7 7h10v10" /> <path d="M7 17 17 7" /> </svg> </a>`;
const dot='<svg aria-hidden="true" class="lucide lucide-chevron-right" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="m9 18 6-6-6-6" /> </svg> ', arrow='<svg aria-hidden="true" class="lucide lucide-arrow-right" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M5 12h14" /> <path d="m12 5 7 7-7 7" /> </svg> ', agenda=cc[3].verifica.riferimenti.at(-1).url;
const groups=[['Impegni e risultati',[0,1,2]],['Amministrazione',[3,4]],['Territorio e politiche pubbliche',[5,6]]];
const tools=[
 ['Programma del sindaco','<svg aria-hidden="true" class="lucide lucide-notebook-text" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M2 6h4" /> <path d="M2 10h4" /> <path d="M2 14h4" /> <path d="M2 18h4" /> <rect width="16" height="20" x="4" y="2" rx="2" /> <path d="M9.5 8h5" /> <path d="M9.5 12H16" /> <path d="M9.5 16H14" /> </svg> ','/promessometro','Proposte e atti','154','proposte','154 proposte','Programma elettorale 2025'],
 ['Monitor civico','<svg aria-hidden="true" class="lucide lucide-radar" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M19.07 4.93A10 10 0 0 0 6.99 3.34" /> <path d="M4 6h.01" /> <path d="M2.29 9.62a10 10 0 1 0 19.02-1.27" /> <path d="M16.24 7.76a6 6 0 1 0-8.01 8.91" /> <path d="M12 18h.01" /> <path d="M17.99 11.66a6 6 0 0 1-2.22 5.01" /> <circle cx="12" cy="12" r="2" /> <path d="m13.41 10.59 5.66-5.66" /> </svg> ','/monitoraggio','Casi e documenti','11','fascicoli','11 fascicoli con cronologia','Con cronologia documentata'],
 ['Risultati del Comune','<svg aria-hidden="true" class="lucide lucide-chart-no-axes-combined" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M12 16v5" /> <path d="M16 14.639V21" /> <path d="M20 10.656V21" /> <path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15" /> <path d="M4 18.463V21" /> <path d="M8 14.656V21" /> </svg> ','/performance#ris-obiettivi','Obiettivi e fasi','8 su 9','fasi concluse','8 fasi su 9 concluse · 2024','3 obiettivi · 2024'],
 ['Fornitori e incarichi','<svg aria-hidden="true" class="lucide lucide-handshake" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="m11 17 2 2a1 1 0 1 0 3-3" /> <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" /> <path d="m21 3 1 11h-2" /> <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" /> <path d="M3 4h8" /> </svg> ','/incarichimetro?vista=fornitori','Gare e consulenze','103','fornitori','103 fornitori · 22 con più gare','22 con più gare'],
 ['PIAO','<svg aria-hidden="true" class="lucide lucide-shield-check" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /> <path d="m9 12 2 2 4-4" /> </svg> ','/piao?vista=presidi','Piano integrato di attività e organizzazione','4 su 7','da verificare','Antiriciclaggio · 4 su 7 da verificare','Antiriciclaggio · 2026–28'],
 ['Turismo a Lamezia','<svg aria-hidden="true" class="lucide lucide-map-pin" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /> <circle cx="12" cy="10" r="3" /> </svg> ','/opendata/?tema=tourism-stays&dataset=lamezia-tourist-stays-2025','Arrivi e presenze','78.320','pernottamenti','78.320 pernottamenti · 2025','Gennaio – dicembre 2025'],
 ['Che cosa funziona altrove','<svg aria-hidden="true" class="lucide lucide-signpost" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M12 13v8" /> <path d="M12 3v3" /> <path d="M2.354 10.354a1.207 1.207 0 0 1 0-1.708l2.06-2.06A2 2 0 0 1 5.828 6h12.344a2 2 0 0 1 1.414.586l2.06 2.06a1.207 1.207 0 0 1 0 1.708l-2.06 2.06a2 2 0 0 1-1.414.586H5.828a2 2 0 0 1-1.414-.586z" /> </svg> ','/interventi-locali','Studi e interventi','151','schede','151 schede · 16 aree','16 aree di intervento']
];
const levels=[['nessuno','Solo programma'],['linee','Linee di mandato'],['citazione','Citazioni'],['atto','Atti'],['risultato','Risultati osservati']];
const states=[['riscontrato','Riscontro documentato'],['da_verificare','Da verificare'],['non_osservabile','Esito non osservabile']];
const strength=[['molto_forte','Molto forte'],['forte','Forte'],['moderata','Moderata']];
const counts=(keys,data,get)=>keys.map(([v])=>data.filter(r=>get(r)===v).length);
const v0=counts(levels,rows,r=>r.level),v1=counts(states,cc,r=>r.verifica.esito),v6=counts(strength,ev,v=>v.level);
const steps=perf.map(f=>f.phases.map(p=>p.finalStatus==='completed'));
const statuses=piao.filter(r=>r.g==='AML').map(r=>r.st);
const months='Gennaio Febbraio Marzo Aprile Maggio Giugno Luglio Agosto Settembre Ottobre Novembre Dicembre'.split(' ');
const nights=tourism.months.map(m=>m.nights);
const dots=(numbers,cols)=>numbers.map((n,i)=>`<i class="c${cols[i]}"></i>`.repeat(n)).join('');
const stacked=(numbers,colors)=>numbers.map((n,i)=>`<i class="c${colors[i]}" style="flex:${n}"></i>`).join('');
const charts=[
 dots(v0,[0,1,2,3,4]),
 dots(v1,[4,3,0]),
 steps.map(s=>`<span>${s.map(x=>`<i class="${x?'c4':'hollow'}"></i>`).join('')}</span>`).join(''),
 stacked([db.sup[1],db.sup[2]+db.sup[3]+db.sup[7]],[1,4]),
 statuses.map(x=>`<i class="c${x==='Da verificare'?3:x==='Descritto'?4:2}"></i>`).join(''),
 nights.map((n,i)=>`<i class="c${i===7?3:1}" style="height:${n/Math.max(...nights)*100}%"></i>`).join(''),
 stacked(v6,[4,1,2])
];
function chart(i){return `<span class="chart z${i}" aria-hidden="true">${charts[i]}</span>`}
let hist=[],matches=[],query='';
const sets=[
 rows.map(r=>[r.t,r.g,r.goal,r.id]),
 cc.map(f=>[f.titolo,f.verifica.ambito,f.verifica.domanda,f.verifica.fatto]),
 perf.map(f=>[f.title,f.shortTitle,...f.phases.map(p=>p.title)]),
 tenders.map(v=>v),
 piao.map(r=>[r.t,r.g,r.description,r.check,r.g==='AML'?'antiriciclaggio':'']),
 tourism.months.map((m,i)=>['turismo arrivi pernottamenti presenze lamezia 2025',months[i]]),
 ev.map(v=>[v.text])
].map(s=>s.map(v=>norm(v.join(' '))));
function lookup(raw){
 let term=norm(raw);
 if(['luce','luci','lampioni','illuminare'].includes(term))term='illuminazione';
 const words=term.split(' '), list=sets.map(s=>term?s.reduce((acc,row,i)=>{if(words.every(w=>row.includes(w)))acc.push(i);return acc},[]):[]);
 return list
}
const light=()=>norm(q.value)==='illuminazione';
const cnt=(i,n)=>n+' '+(n===1?['proposta','fascicolo','obiettivo','contratto','voce','mese','scheda']:['proposte','fascicoli','obiettivi','contratti','voci','mesi','schede'])[i];
function hint(i){
 if(light())return ['Impianti, parchi e sensori','Area PIP di Rotoli','','','','','4 città · 5 schede'][i];
 return ['Nel programma','Nel Monitor civico','Nel 2024','Nel registro','Nel piano','Nel 2025','Nell’archivio'][i]
}
function item(i){
 const [title,ico,path,desc,val,unit,m,sub]=tools[i],n=matches[i].length,yes=n>0, phrase=hint(i);
 const small=light()&&i===6?'New York, Filadelfia, Newark e Rio':phrase;
 const summary=light()&&i===6?'5 schede · 4 città':light()&&i===1?'1 fascicolo · Rotoli':cnt(i,n);
 const inside=`<span class="rowtop"><span class="name">${title}</span>${yes?arrow:dot}</span>
 <span class="data"><span class="val">${yes?n:val}</span><span class="unit">${yes?cnt(i,n).split(' ')[1]:unit}</span></span>
 <span class="mstat">${yes?summary:m}</span>
 ${yes?`<span class="firstHit">${light()?['3 proposte','Rotoli','','','','','4 città'][i]:cnt(i,n)}</span>`:chart(i)}
 <span class="caption">${yes?small:sub}</span>`
 return `<button type="button" class="entry e${i}${yes?' match':''}" data-tool="${i}" aria-haspopup="dialog">${inside}</button>`
}
function draw(){
 query=norm(q.value);matches=lookup(query);
 $('.catalog').classList.toggle('seeking',!!query);
 const many=matches.filter(g=>g.length).length,num=matches.reduce((v,g)=>v+g.length,0);
 $('#found').textContent=num?num+(num===1?' risultato in ':' risultati in ')+many+(many===1?' strumento':' strumenti'):'Nessun risultato nell’indice';
 $('.status').hidden=!query;$('#clear').hidden=!q.value;$('#easy').hidden=!!q.value;
 $('#all').innerHTML=groups.map(([name,indices],j)=>`<section class="cluster g${j}"><h2>${name}</h2><div class="entries">${indices.map(i=>item(i)).join('')}</div></section>`).join('');
}

const over=t=>`<p class="label">${esc(t)}</p>`;
const p=s=>`<p>${esc(s)}</p>`;
const note=t=>`<div class="note"><b>Da verificare</b>${esc(t)}</div>`;
const source=(i,label='Apri lo strumento')=>link(tools[i][2],label,'goLink');
const names={21:['New York','Illuminazione negli spazi esterni · Studio preliminare'],72:['New York','Lo stesso esperimento · Articolo scientifico'],123:['Rio de Janeiro','Quartiere Méier · Più interventi combinati'],127:['Filadelfia','Conversione dei lampioni a LED'],142:['Newark','Sostituzione mirata dei lampioni con LED']};
function rec(i,j,t,d){
 return `<button type="button" class="rec" data-ref="${i}-${j}"><span><b>${esc(t)}</b><small>${esc(d)}</small></span>${dot}</button>`
}
function row(i,j){
 if(i===0){const r=rows[j];return rec(i,j,r.t,'Programma 2025 · Pagina '+r.page)}
 if(i===1){const f=cc[j];return rec(i,j,f.titolo.split(' · CUP')[0],f.verifica.domanda)}
 if(i===2){const f=perf[j];return rec(i,j,f.shortTitle,steps[j].filter(Boolean).length+' fasi su '+steps[j].length+' concluse')}
 if(i===3){const [cig,t]=tenders[j];return link('/contratti?q='+cig,cig+' · '+t)}
 if(i===4){const f=piao[j];return rec(i,j,f.t, (f.g==='AML'?'Antiriciclaggio':f.g==='MS'?'Misure specifiche':'Misure generali')+' · '+f.st)}
 if(i===5){const r=tourism.months[j];return `<div class="month"><span>${months[j]}</span><b>${num(r.arrivals)}</b><b>${num(r.nights)}</b></div>`}
 const f=ev[j];return names[j]?rec(6,j,...names[j]):rec(6,j,f.title,f.country);
}
const legends={
 0:[levels.map(v=>v[1]),v0,[0,1,2,3,4]],
 1:[states.map(v=>v[1]),v1,[4,3,0]],
 3:[['Una sola gara','Più gare'],[db.sup[1],db.sup[2]+db.sup[3]+db.sup[7]],[1,4]],
 4:[['Da verificare','Descritto','Programmato'],[4,2,1],[3,4,2]],
 6:[strength.map(v=>v[1]),v6,[4,1,2]]
}
function group(i,j){
 const a=legends[i][0][j], k=i===0?rows:i===1?cc:i===4?piao:ev;
 const key=v=>i===0?v.level:i===1?v.verifica.esito:i===4?v.g==='AML'?v.st:'':v.level;
 const value=i===0?levels[j][0]:i===1?states[j][0]:i===4?a:strength[j][0];
 const list=k.map((v,l)=>key(v)===value?row(i,l):'').filter(Boolean);
 show(a,over(tools[i][0]+' · '+list.length)+list.join('')+source(i))
}
function explanation(i){
 let text='';
 if(i===0)text=over('Programma elettorale 2025')+p('154 proposte in 15 temi. Ogni punto mostra il riscontro più concreto trovato per una proposta al 24 dicembre 2026. Anche un risultato parziale può essere documentato.')+p('Il grafico misura la documentazione disponibile, non la percentuale di promesse mantenute.');
 if(i===1)text=over('Monitor civico · dicembre 2026')+p('Undici fascicoli con una cronologia delle fonti. Ogni punto sintetizza la verifica riportata nella scheda. Un riscontro può riguardare un atto intermedio.');
 if(i===2)text=over('Monitoraggio finale · 31 dicembre 2024')+p('Otto fasi concluse su nove per tre obiettivi documentati. Il conteggio dà lo stesso peso alle singole fasi e riguarda solo questi tre obiettivi.');
 if(i===3)text=over('Registro del 26 dicembre 2026')+p('103 fornitori censiti. Di questi, 81 compaiono in una gara, 16 in due, 5 in tre e uno in sette gare.')+p('Ogni gara si conta una volta per fornitore. Il registro conserva anche i riferimenti a due codici di gara annullati. La frequenza non dimostra irregolarità.');
 if(i===4)text=over('PIAO 2026–2028 · Antiriciclaggio')+p('Nel Piano integrato di attività e organizzazione, sette quesiti guidano la lettura delle misure antiriciclaggio. Quattro richiedono altre fonti. I riquadri seguono l’ordine dei quesiti da D1 a D7.');
 if(i===5)text=over('Istat · Lamezia Terme · 2025')+p('78.320 pernottamenti e 48.069 arrivi nell’anno. Agosto ha il valore più alto, con 13.683 pernottamenti. Ogni barra rappresenta un mese, da gennaio a dicembre.')+p('Le presenze sono notti trascorse nelle strutture ricettive, compresi gli affitti non imprenditoriali.');
 if(i===6)text=over('Archivio degli interventi valutati')+p('151 schede pubbliche in 16 aree, raggruppate per solidità delle evidenze. Più schede possono descrivere lo stesso intervento.')+p('Gli effetti osservati in altre città vanno interpretati nel loro contesto.');
 const g=legends[i];
 const list=g?`<div class="legend">${g[0].map((s,j)=>{
 let body=`<i class="c${g[2][j]}"></i><span>${s}</span><b>${g[1][j]}</b>`;
 return i===3?' <div>'+body+'</div>':`<button data-group="${i}-${j}">${body}${dot}</button>`
 }).join('')}</div>`:'';
 let extra='';
 if(i===0)extra=link(db.pdf,'Programma originale · PDF');
 if(i===2)extra=perf.map((f,j)=>row(2,j)).join('')+link(perf[0].evidenceUrl,'Monitoraggio del Comune · PDF');
 if(i===3)extra=p('Fonte ANAC, aggiudicatari verificati il 12 dicembre 2026 e incrociati con il registro di ’a Lumera.');
 if(i===4)extra=p('Lettura del 21 dicembre 2026. Una verifica aperta indica che serve altra documentazione.');
 if(i===5)extra=tableHead+nights.map((n,j)=>row(5,j)).join('')+link(tourism.source.url,'Istat · Archivio comunale ZIP');
 return text+`<div class="wideChart">${chart(i)}</div>`+list+extra+source(i)
}
const tableHead='<div class="month headM"><span>2025</span><b>Arrivi</b><b>Presenze</b></div>';
function openTool(i,all=false){
 const a=matches[i];
 if(!all&&a.length){
  if(i===1&&a.length===1){detail(1,a[0]);return}
  let extra='';
  if(i===6&&light())extra=p('Le cinque schede riguardano quattro città. Le due su New York descrivono lo stesso esperimento. A Rio l’illuminazione fa parte di un intervento più ampio.');
  if(i===0&&light())extra=p('Il programma cita l’illuminazione anche nelle proposte su parchi e sensori.');
  if(i===5)extra=tableHead;
  return show(tools[i][0],over('«'+q.value.trim()+'» · '+cnt(i,a.length))+extra+a.map(j=>row(i,j)).join('')+`<button class="source" data-full="${i}">Vedi il quadro generale ${arrow}</button>`+source(i),false)
 }
 const warning=!all&&query?p('Nessuna corrispondenza nell’indice per «'+q.value+'». Qui trovi il quadro generale.'):'';
 show(tools[i][0],warning+explanation(i),all)
}
function detail(i,j){
 if(i===0){
  const r=rows[j];return show(r.t,over('Programma 2025 · Pagina '+r.page)+p(r.goal)+link(db.pdf+'#page='+r.page,r.ref+' · Testo originale')+r.steps.map(x=>`<div class="phase"><small>${date(x[1])}</small>${link(x[3],x[2])}${x[4]?p(x[4]):''}</div>`).join('')+note(r.ask)+link('/promessometro?proposta='+r.id,'Apri la proposta','goLink'))
 }
 if(i===1){
  const f=cc[j],v=f.verifica;
  if(j===3)return show('Illuminazione a Rotoli',over('Monitor civico · Area PIP')+p('Il Consiglio ha approvato una mozione il 19 maggio 2026. All’ordine del giorno del 30 dicembre ci sono due interrogazioni sui tempi e sullo stato di attuazione, ai punti 12 e 14.')+note('La discussione in aula, la risposta del Comune e l’accensione degli impianti.')+link(agenda,'Convocazione · 23 dic 2026, p. 2')+link(v.riferimenti[1].url,'Il Lametino · Seduta del 19 maggio')+over('Nello stesso ordine del giorno')+p('Il punto 11 riguarda l’illuminazione e le alberature in via Montello, a Sant’Eufemia. È un riferimento collegato, escluso dal conteggio dei fascicoli.')+link('/monitoraggio?fascicolo='+encodeURIComponent(f.id),'Apri il fascicolo di Rotoli','goLink'));
  return show(f.titolo.split(' · CUP')[0],over('Monitor civico · '+date(v.data))+p(v.fatto)+p(v.limite)+note(v.prossimo)+v.riferimenti.map(x=>link(x.url,x.titolo)).join('')+link('/monitoraggio?fascicolo='+encodeURIComponent(f.id),'Apri il fascicolo','goLink'))
 }
 if(i===2){
  const f=perf[j];return show(f.shortTitle,over('Obiettivo '+f.id+' · Comune di Lamezia Terme')+f.phases.map(a=>`<div class="phase"><small>${a.finalStatus==='completed'?'Fase conclusa':'Fase non conclusa'}</small>${p(a.title)}</div>`).join('')+link(f.evidenceUrl+'#page='+[1,3,6][j],'Monitoraggio finale · PDF')+source(i))
 }
 if(i===4){
  const r=piao[j];return show(r.t,over('PIAO · '+r.id+' · '+r.st)+p(r.description)+note(r.check)+r.refs.map(x=>link(x[1],x[0])).join('')+source(i))
 }
 if(i===6){
  const f=ev[j];return show(names[j]?.[0]||'Intervento valutato',over(f.country+' · '+date(f.verified))+`<h3>${esc(f.title)}</h3>`+p(f.measure)+link(f.primary,'Fonte della scheda')+(f.study&&f.study!==f.primary?link(f.study,'Studio di valutazione'):'')+link('/interventi-locali/'+f.id,'Apri lo studio su ’a Lumera','goLink'))
 }
}
function sources(){
 const base=over('Indice · 28 dicembre 2026')+p('La ricerca confronta le parole con le schede disponibili in questo indice. Le voci evidenziate aprono i risultati. Le altre restano consultabili.')+p('L’indice copre le schede elencate qui sotto. Per i contratti puoi cercare il titolo e il CIG. Sono esclusi i PDF integrali e i nomi dei fornitori.');
 const ts=['154 proposte · 24 dicembre 2026','11 cronologie documentate','3 obiettivi del 2024','301 contratti · 26 dicembre 2026','34 voci del PIAO 2026–2028','12 mesi · Istat 2025','151 schede di valutazione'];
 show('Dati e fonti',base+tools.map(([t],i)=>`<button class="rec" data-full="${i}"><span><b>${t}</b><small>${ts[i]}</small></span>${dot}</button>`).join('')+p('Il materiale proviene dai registri di ’a Lumera. Per gli aggiornamenti successivi consulta i singoli strumenti.'),false)
}

function show(title,html,keep=true){
 if(!keep)hist=[];
 if(sheet.open&&keep)hist.push([$('#modalTitle').textContent,inside.innerHTML,inside.scrollTop]);
 $('#modalTitle').textContent=title;inside.innerHTML=html;$('#prev').hidden=!hist.length;
 if(!sheet.open)sheet.showModal();inside.scrollTop=0;$('#close').focus({preventScroll:true})
}
function search(v){q.value=v;draw();scrollTo(0,0)}
root.addEventListener('input',e=>{if(e.target===q)draw()});
root.addEventListener('click',e=>{
 let b=e.target.closest('button');
 if(!b){if(e.target===sheet){let box=sheet.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)sheet.close()}return}
 const d=b.dataset;
 if(b.id==='easy')search('illuminazione');
 if(b.id==='clear')search('');
 if(b.id==='info'||b.id==='about')sources();
 if(b.id==='close')sheet.close();
 if(b.id==='prev'){const [title,content,y]=hist.pop();$('#prev').hidden=!hist.length;$('#modalTitle').textContent=title;inside.innerHTML=content;inside.scrollTop=y;$('#close').focus({preventScroll:true})}
 if(d.tool)openTool(+d.tool);
 if(d.full)openTool(+d.full,true);
 if(d.ref)detail(...d.ref.split('-').map(Number));
 if(d.group)group(...d.group.split('-').map(Number))
});
root.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!sheet.open&&q.value)search('');
 if(e.key==='Enter'&&e.target===q){e.preventDefault();q.blur();const a=matches.findIndex(m=>m.length);if(a!==-1)$('.match').focus({preventScroll:true})}
});
 draw();
 return ()=>{observer.disconnect();sheet.close();shadow.replaceChildren()};
}
