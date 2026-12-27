import { useId, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Stamp({date}: {date: string}) {
  const d = new Date(date.length === 10 ? date+"T12:00:00Z" : date);
  const local = (options: Intl.DateTimeFormatOptions) =>
    d.toLocaleDateString("it-IT", { timeZone: "Europe/Rome", ...options });
  return <time dateTime={date} aria-label={local({dateStyle:"long"})}>
    {local({day:"numeric"})}<em>{local({month:"short"})}</em>
  </time>;
}

export function Pages({name, items, size=1}: {name:string; items: ReactNode[]; size?:number}) {
  const id = useId();
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = Math.ceil(items.length / size);
  const selected = Math.min(index,count-1);
  function go(i:number) {
    const node = track.current;
    if (node) node.scrollTo({left: i*node.clientWidth,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  }
  if (!count) return null;
  return <>
    <div className="oggi-track" ref={track} role="group" aria-label={name} id={id}
      onScroll={({currentTarget: t})=>{if(t.clientWidth) setIndex(Math.max(0,Math.round(t.scrollLeft/t.clientWidth)))}}
      onKeyDown={e=>{
        if(e.key==="ArrowLeft" || e.key==="ArrowRight"){
          e.preventDefault();
          go(selected+(e.key==="ArrowLeft"?-1:1));
        }
      }}>
      {Array.from({length:count},(_,i)=>
        <div className="oggi-page" key={i} inert={i!==selected}>
          {items.slice(i*size,(i+1)*size)}
        </div>)}
    </div>
    {count>1 && <div className="oggi-pages" role="group" aria-label={name+" · pagine"}>
      <button type="button" aria-controls={id} disabled={!selected} aria-label="Pagina precedente" onClick={()=>go(selected-1)}><ChevronLeft size={17}/></button>
      {Array.from({length:count},(_,i)=>Math.abs(i-Math.max(2,Math.min(count-3,selected)))<=2 &&
        <button className="oggi-step" type="button" key={i} aria-controls={id} aria-label={"Pagina "+(i+1)+" di "+count}
          aria-current={i===selected?"page":undefined} onClick={()=>go(i)}/>)}
      <span className="sr-only" aria-live="polite">{selected+1} di {count}</span>
      <button type="button" aria-controls={id} disabled={selected===count-1} aria-label="Pagina successiva" onClick={()=>go(selected+1)}><ChevronRight size={17}/></button>
    </div>}
  </>;
}
