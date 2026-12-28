const q=new URLSearchParams(location.search);
const P=(q.get('p')||'/').split(',').map(x=>x.startsWith('/')?x:'/'+x);
const W=+(q.get('w')||1440),H=+(q.get('h')||1500),T=q.get('t')||'light',M=q.get('m')||'sheet',C=+(q.get('c')||4),Y=+(q.get('y')||0);
localStorage.setItem('rlt-theme',T);
const out=document.getElementById('o'),sheet=document.getElementById('s');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let axeSrc;
async function ready(f){const t0=Date.now();let last=-1,still=0;
  while(Date.now()-t0<14000){await wait(300);let d;try{d=f.contentDocument}catch{return}
    const m=d&&d.querySelector('main');if(!m)continue;
    const busy=/Caricamento sezione/.test(m.innerText)||[...m.querySelectorAll('.animate-pulse')].some(e=>e.offsetWidth);
    const n=m.innerText.length+d.documentElement.scrollHeight;
    if(!busy&&n>80&&n===last){if(++still>=3)return true}else still=0;last=n}
  return false}
const lum=c=>{const m=c.match(/[\d.]+/g);if(!m)return null;const a=m.length>3?+m[3]:1;if(a<.6)return null;let v=m.slice(0,3).map(Number);if(/^color\(srgb/.test(c))v=v.map(x=>x*255);const l=v.map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*l[0]+.7152*l[1]+.0722*l[2]};
const name=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;const c=(e.getAttribute('class')||'').split(/\s+/).filter(Boolean).slice(0,3).join('.');return s+(c?'.'+c:'')};
const txt=e=>(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,38);
function pick(a,n=4){const m=new Map;for(const x of a)m.set(x,(m.get(x)||0)+1);return [...m].sort((x,y)=>y[1]-x[1]).slice(0,n).map(([k,v])=>v>1?k+' ×'+v:k).join(' | ')}
async function check(f,ok){const w=f.contentWindow,d=f.contentDocument,r=[];const gs=e=>w.getComputedStyle(e);
  const main=d.querySelector('main');const all=[...main.querySelectorAll('*')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&gs(e).visibility!=='hidden'});
  const add=(k,v)=>{if(v&&v!=='0')r.push('  '+k+': '+v)};
  if(!ok)add('NON STABILE dopo 14s',[...main.querySelectorAll('.animate-pulse')].filter(e=>e.offsetWidth).length+' sagome');
  if(/^a Lumera/.test(d.title))add('TITOLO GENERICO',d.title);
  const h1=[...main.querySelectorAll('h1')].filter(e=>e.offsetWidth);if(h1.length!==1)add('H1',h1.length+' '+h1.map(txt).join(' / '));
  const ov=d.documentElement.scrollWidth-w.innerWidth;if(ov>1){add('OVERFLOW',ov+'px '+pick(all.filter(e=>e.getBoundingClientRect().right>w.innerWidth+1&&gs(e).position!=='fixed').slice(-3).map(name)))}
  const own=e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1);
  const text=all.filter(own);
  const sr=e=>{const b=e.getBoundingClientRect();return b.width<=2||b.height<=2};
  const vis=text.filter(e=>!sr(e));
  add('font fuori sistema',pick(vis.map(e=>gs(e).fontFamily.split(',')[0].replace(/["']/g,'')).filter(x=>!/^(Inter|Space Grotesk|Georgia|ui-monospace|JetBrains Mono|system-ui|IBM Plex Mono)$/.test(x)).map(x=>x)));
  add('testo <12px',pick(vis.filter(e=>parseFloat(gs(e).fontSize)<11.9&&!e.closest('svg,.leaflet-control-attribution')).map(e=>parseFloat(gs(e).fontSize).toFixed(1)+' '+name(e)),4));
  if(W<900){add('tocco <44',pick([...main.querySelectorAll('a,button,select,input,summary,[role=tab],[role=button]')].filter(e=>{const b=e.getBoundingClientRect();if(!b.width||sr(e)||/checkbox|radio|range|hidden/.test(e.type||''))return false;if(e.tagName==='A'&&gs(e).display==='inline')return false;return b.height<43.5}).map(e=>Math.round(e.getBoundingClientRect().height)+' '+name(e)),5));}
  if(T==='dark'){add('CHIARO IN SCURO',pick(all.filter(e=>{if(e.closest('svg,.leaflet-container,img'))return false;const b=e.getBoundingClientRect();if(b.width*b.height<6000)return false;const l=lum(gs(e).backgroundColor);return l!==null&&l>.6}).map(e=>name(e)+' '+Math.round(e.getBoundingClientRect().width)+'px'),5));}
  else add('SCURO IN CHIARO?',null);
  if(W>=1200){const bl=vis.filter(e=>!e.closest('nav,header'));const cont=main.querySelector('.civic-wrap,.container')||main;const cb=cont.getBoundingClientRect();const cs=gs(cont);const right=cb.right-parseFloat(cs.paddingRight),left=cb.left+parseFloat(cs.paddingLeft);
    let mx=0;for(const e of all){if(e.closest('header,nav,svg'))continue;const b=e.getBoundingClientRect();const s=gs(e);if((own(e)||e.tagName==='IMG'||e.tagName==='CANVAS'||s.borderTopWidth!=='0px')&&b.top>330&&b.right<=right+3)mx=Math.max(mx,b.right)}
    const u=(mx-left)/(right-left);if(mx&&u<.8)add('LARGHEZZA USATA',Math.round(u*100)+'% di '+Math.round(right-left));}
  const cards=all.filter(e=>{const s=gs(e),b=e.getBoundingClientRect();return b.width>160&&b.height>70&&parseFloat(s.borderTopLeftRadius)>=6&&s.borderTopWidth!=='0px'&&s.borderLeftWidth!=='0px'&&!/^(INPUT|SELECT|BUTTON|TEXTAREA)$/.test(e.tagName)});
  const nested=cards.filter(e=>cards.some(p=>p!==e&&p.contains(e)));if(cards.length>5)add('riquadri bordati',cards.length+' '+pick(cards.map(name),2));if(nested.length)add('RIQUADRI ANNIDATI',nested.length+' '+pick(nested.map(name),2));
  const pills=vis.filter(e=>{const s=gs(e),b=e.getBoundingClientRect();return b.height<36&&b.height>14&&b.width>24&&parseFloat(s.borderTopLeftRadius)>=b.height/2-1&&(s.borderTopWidth!=='0px'||(lum(s.backgroundColor)!==null))&&!e.closest('button,a,label')});if(pills.length>3)add('pillole',pills.length+' '+pick(pills.map(name),2));
  const caps=vis.filter(e=>gs(e).textTransform==='uppercase'&&txt(e).length>3);if(caps.length>3)add('etichette maiuscole',caps.length+' '+pick(caps.map(name),2));
  const bar=all.filter(e=>{const s=gs(e);return parseFloat(s.borderLeftWidth)>=3&&s.borderRightWidth==='0px'});if(bar.length)add('barre laterali',bar.length+' '+pick(bar.map(name),2));
  const gr=all.filter(e=>/gradient/.test(gs(e).backgroundImage)&&!e.closest('svg'));if(gr.length)add('sfumature',gr.length+' '+pick(gr.map(name),2));
  const tiles=all.filter(e=>{const b=e.getBoundingClientRect(),s=gs(e);return e.children.length===1&&e.firstElementChild.tagName==='svg'&&b.width>=32&&Math.abs(b.width-b.height)<2&&lum(s.backgroundColor)!==null&&!/^(BUTTON|A)$/.test(e.tagName)});if(tiles.length)add('icone in riquadro',tiles.length+' '+pick(tiles.map(name),2));
  const br=[...main.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth&&i.offsetWidth);if(br.length)add('IMMAGINI ROTTE',br.length+' '+br.slice(0,2).map(i=>i.src.slice(-50)).join(' '));
  const er=(main.innerText.match(/[^.\n]*(non disponibil|indisponibil|non risponde|non è stato possibile|Riprova|undefined|NaN|\[object)[^.\n]*/gi)||[]).map(x=>x.trim().slice(0,70));if(er.length)add('stati',pick(er,4));
  const pd=vis.filter(e=>e.scrollWidth>e.clientWidth+2&&gs(e).overflowX==='hidden'&&gs(e).textOverflow==='ellipsis');if(pd.length)add('testo troncato',pd.length+' '+pick(pd.map(txt),2));
  if(M==='full'){try{axeSrc??=await(await fetch('https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js')).text();w.eval(axeSrc);
    const a=await w.axe.run(d,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa'],resultTypes:['violations']});
    for(const v of a.violations)add('axe '+v.id,v.nodes.length+' '+pick(v.nodes.map(n=>{const g=(n.any[0]||{}).data;return n.target.join(' ').slice(-70)+(g&&g.contrastRatio?' ('+g.contrastRatio+' '+g.fgColor+' su '+g.bgColor+')':'')}),3))}catch(e){add('axe errore',e.message.slice(0,80))}}
  return (r.length?'':'  pulita')+r.join('\n')}
async function one(p,box){const cell=document.createElement('div');cell.className='c';const s=box/W;cell.innerHTML='<b></b><div class="v"></div>';cell.firstChild.textContent=p;const v=cell.lastChild;v.style.cssText=`width:${box}px;height:${H*s}px`;const f=document.createElement('iframe');f.style.cssText=`width:${W}px;height:${H}px;transform:scale(${s})`;f.src=p;v.append(f);sheet.append(cell);return f}
(async()=>{sheet.setAttribute('aria-hidden','true');await wait(1800);const inner=document.documentElement.clientWidth-8;const box=Math.floor((inner-6*(C-1))/C);sheet.style.gridTemplateColumns=`repeat(${C},${box}px)`;let res='';
  if(M==='links'){for(const p of P){const f=await one(p,200);await ready(f);await wait(800);const l=[...f.contentDocument.querySelectorAll('main a[href^="/"]')].map(a=>a.getAttribute('href')).filter(h=>/^\/[a-z-]+\/[^/?#]+/.test(h));res+=p+' → '+[...new Set(l)].slice(0,6).join('  ')+'\n';f.closest('.c').remove()}out.textContent=res+'FATTO';return}
  if(M==='sheet'){const fs=await Promise.all(P.map(p=>one(p,box)));const oks=await Promise.all(fs.map(ready));await wait(700);if(Y)fs.forEach(f=>f.contentWindow.scrollTo(0,Y));await wait(300);out.textContent='FATTO '+P.map((p,i)=>p+' '+Math.round(fs[i].contentDocument.documentElement.scrollHeight)+(oks[i]?'':'!')).join(' · ');return}
  const L=[...P];const got={};await Promise.all([0,1,2].map(async()=>{while(L.length){const p=L.shift();const f=await one(p,220);let r;try{const ok=await ready(f);await wait(400);r=await check(f,ok);const fin=f.contentWindow.location.pathname;if(fin.replace(/\/$/,'')!==p.split('?')[0].replace(/\/$/,''))r='  → '+fin+'\n'+r}catch(e){r='  errore '+e.message}got[p]=r;f.closest('.c').remove()}}));
  out.textContent=P.map(p=>'■ '+p+' '+got[p].replace(/\n\s*/g,' • ')).join('\n')+'\nFATTO'})();
