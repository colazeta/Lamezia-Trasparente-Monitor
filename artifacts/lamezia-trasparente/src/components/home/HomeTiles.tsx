import { memo, useId, useState } from "react";
import { Link } from "wouter";
import { Pause, Play } from "lucide-react";
import { isChristmasSeason } from "@/lib/christmasSeason";
import { inRome } from "@/lib/vivere";
import { usePaused } from "./motion/clock";
import { Pages } from "./Pages";

const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const shades=["#c86445","#ffc576","#e69a58","#f5d399","#ad4d3e","#62949a"];
type Scene="winter"|"fireworks"|"food"|"town"|"hills";
const Picture=memo(function Picture({scene}:{scene:Scene}){
  const id=useId();
  const food=scene==="food", night=scene==="fireworks", sun=scene==="hills";
  return <svg aria-hidden="true" viewBox="0 0 400 270">
    <defs><linearGradient id={id} x2="0" y2="1">
      <stop stopColor={food?"#872e22":night?"#151635":sun?"#217998":"#092341"}/>
      <stop offset="1" stopColor={food?"#ed7834":night?"#8c4560":sun?"#ffd98e":"#6797aa"}/>
    </linearGradient></defs>
    <rect width="400" height="270" fill={"url(#"+id+")"}/>
    {food?<g>
      <path d="M0 144L400 114V270H0Z" fill="#f2bc80"/>
      {range(13).map(i=><path key={i} d={"M"+i*33+" 144v130"} stroke="#b53f29" strokeWidth="12" opacity=".35"/>)}
      <ellipse cx="198" cy="189" rx="164" ry="70" fill="#692a25"/>
      <ellipse cx="198" cy="181" rx="164" ry="70" fill="#f9edc3"/>
      <ellipse cx="198" cy="181" rx="150" ry="61" fill="none" stroke="#164459" strokeWidth="4"/>
      {[[126,149,-20],[254,145,13],[195,122,-8],[123,193,12],[252,192,-19],[194,173,10]].map(([x,y,d])=>
        <g key={x} transform={`translate(${x} ${y}) rotate(${d})`}>
          <ellipse rx="48" ry="25" fill="none" stroke="#9e4017" strokeWidth="26"/>
          <ellipse cy="-6" rx="47" ry="24" fill="none" stroke="#ec8b28" strokeWidth="23"/>
          <path d="M-49 -7Q-44 -34 9 -34" stroke="#ffd679" fill="none" strokeWidth="6"/>
          <ellipse rx="46" ry="23" cy="-6" stroke="#fff0b2" strokeDasharray="2 9" strokeWidth="3" fill="none"/>
        </g>)}
      {[154,198,235].map((x,i)=><path key={x} className="steam" style={{animationDelay:-i+"s"}} d={`M${x} 90q14-15 0-28t0-25`} stroke="#ffe8be" fill="none" strokeWidth="4"/>)}
    </g>:<>
      {!sun&&range(58).map(i=><circle key={i} cx={(i*79)%400} cy={(i*i*31)%145} r=".85" fill="#fff5c3"/>)}
      {night?[[96,76,59],[250,60,53],[178,100,41],[351,58,27]].map(([x,y,r],i)=>
        <g key={x} transform={`translate(${x} ${y})`}><g className="burst" style={{animationDelay:-i*1.1+"s"}}>
          {range(22).map(n=><path key={n} transform={"rotate("+n*360/22+")"} d={`M0 ${r*.35}V${r*.82}m0 5v2`} stroke={i%2?"#ffdbb0":"#ffa457"} strokeWidth="2"/>)}
        </g></g>):<circle cx="92" cy="68" r="32" fill="#ffdf92"/>}
      <path d="M0 130Q60 96 165 136Q306 55 400 106V270H0" fill="#20445c"/>
      <path d="M0 178L100 159 257 98 324 93 400 139V270H0" fill="#102d42"/>
      <path fill="#d08a54" d="M258 104V76h4v4h5v-4h5v4h5v-4h5v9h22V70h5v4h5v-4h5v4h5v-4h5v32Z"/>
      {range(4).map(j=>range(15-j*2).map(i=>{
        const w=30+j*8, x=i*w-12, y=113+j*31+Math.abs(285-x)*.23+(i*17+j*7)%19;
        return <g key={j+"-"+i} transform={`translate(${x} ${y})`}>
          <rect width={w} height="83" fill={shades[(i*5+j*3)%6]}/>
          <rect width={w*.22} height="83" fill="#422034" opacity=".32"/>
          <path d={`M-2 0L${w/2} -11 ${w+2} 0Z`} fill="#5c2d38" stroke="#ffdda2" strokeWidth="1.7"/>
          <path d={`M${w*.3} 6v10m${w*.38} 0V6`} stroke="#11283a" strokeWidth="6"/>
          <rect className="shine" style={{animationDelay:-(i+j)%5+"s"}} x={w*.3-2} y="7" width="4" height="8" fill="#ffe687"/>
        </g>
      }))}
      <path d="M0 238L82 200 166 248 218 230 303 270H0M312 270L385 215 420 237V270" fill="#132d40" stroke="#f7ad65" strokeWidth="3"/>
      {scene==="winter"&&range(74).map(i=><circle key={i} className="flake" style={{animationDelay:-(i*1.13%8)+"s"}} cx={i*83%423} cy="0" r={1+i%3*.45} fill="white"/>)}
    </>}
  </svg>;
});

export default function HomeTiles({now}:{now:Date}){
  const globalPause=usePaused();
  const [stop,setStop]=useState(false);
  const date=inRome(now).slice(5,10);
  const scenes:[Scene,string,string][]=isChristmasSeason(now)
    ? [["winter","Natale a Lamezia","/natale"],["food","Le crispelle","/sapori"]]
    : [["town","Storie di Lamezia","/tracce"],["hills","Le stagioni in città","/stagioni"]];
  if(date>="12-27"&&date<="12-31") scenes.push(["fireworks","La notte di San Silvestro","/vivere-lamezia"]);
  return <section className="oggi-memory" aria-labelledby="oggi-memory-title" data-stop={globalPause||stop}>
    <div className="home-today-head"><h2 id="oggi-memory-title">Memorie</h2>
      {!globalPause&&<button type="button" aria-label={stop?"Avvia animazioni":"Pausa animazioni"} onClick={()=>setStop(!stop)}>
        {stop?<Play size={18}/>:<Pause size={18}/>}
      </button>}
    </div>
    <Pages name="Memorie" items={scenes.map(([scene,title,href])=>
      <Link key={scene} href={href}><Picture scene={scene}/><strong>{title} <span aria-hidden="true">→</span></strong></Link>)}/>
  </section>;
}
