const tag='rime-light-window',DAY=1440,STEP=15,TAU=Math.PI*2,R=108,X=330,Y=173;
const mod=(x,n=DAY)=>(x%n+n)%n;
const bound=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=(t,a,b)=>{const p=bound((t-a)/(b-a));return p*p*(3-2*p);};
const mix=(a,b,t)=>a+(b-a)*t;
const snap=x=>mod(Math.round(x/STEP)*STEP);
const at=m=>{let x=mod(Math.round(m));return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');};
const parse=s=>typeof s==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s)?Number(s.slice(0,2))*60+Number(s.slice(3)):NaN;
const polar=(m,r=R)=>[X+Math.sin(m/DAY*TAU)*r,Y-Math.cos(m/DAY*TAU)*r];
const arc=(a,d,r=R)=>'M'+polar(a,r).join(' ')+' A'+r+' '+r+' 0 '+(d>720?1:0)+' 1 '+polar(a+d,r).join(' ');
export class RimeLightWindow extends HTMLElement{
 #a=480;#b=1020;#scene={a:480,d:540,light:540/DAY};#raf=0;#drag=null;#root;#plot;#svg;#read;#inputs;#motion;
 constructor(){
  super();
  const rt=this.attachShadow({mode:'open'});
  const ticks=Array.from({length:96},(_,i)=>'<path d="M'+polar(i*15,i%4?116:113).join(' ')+'L'+polar(i*15,i%4?120:126).join(' ')+'" opacity="'+(i%4?.38:.87)+'"/>').join('');
  const frost=Array.from({length:127},(_,i)=>{const x=(i%2?19:472)+i*79%172,y=19+(i*i*27+i*11)%300,a=i%7-3,b=3+i%8;return '<path d="M'+x+' '+y+'l'+a+' '+b+'m'+(-a/2)+' '+(-b/2)+'-4 1m4-1 3-2" opacity="'+(.2+i%6*.1)+'"/>';}).join('');
  rt.innerHTML=`<style>
  :host{display:block;color:#edf3e4;font:15px/1.5 system-ui,sans-serif}section{padding:clamp(13px,4vw,27px);border:1px solid #9baea7;border-radius:19px;background:linear-gradient(146deg,#3f574f,#263d44 67%);box-shadow:inset 0 0 0 4px #adc1ae20,inset 0 0 0 5px #c7d9bb59,0 14px 40px #142a3294}
  header{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:.3em .65em;color:#d3e9d5;font:750 .74rem/1.5 ui-monospace,monospace;letter-spacing:.1em}output{color:#f9e7b2;letter-spacing:.025em}
  .plot{touch-action:none;cursor:grab;overflow:hidden;margin:13px 0;border-radius:12px;border:1px solid #a4c0b7;background:#253d46}.plot[data-drag]{cursor:grabbing}svg{display:block;width:100%;height:auto;user-select:none}
  .controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(135px,100%),1fr));gap:.45rem .7rem}label{font-weight:700}input{display:block;min-height:44px;max-width:100%;padding:0 .5em;margin-top:5px;box-sizing:border-box;background:#344d4c;color:#fff0d0;color-scheme:dark;font:inherit;border:1px solid #9daf9e;border-radius:8px}input:focus-visible{outline:2px solid white;outline-offset:3px}p{margin:.68em 0 0;color:#cbdfd3;font-size:.86rem}
  </style><section><header><span>RA / 01 · GROW LIGHT WINDOW</span><output aria-live="polite"></output></header><div class="plot" aria-hidden="true">
  <svg viewBox="0 0 660 345" focusable="false"><defs>
   <linearGradient id="night" x2=".8" y2="1"><stop stop-color="#6b8581"/><stop offset=".57" stop-color="#385b5e"/><stop offset="1" stop-color="#1c374b"/></linearGradient><linearGradient id="frame" x2=".63" y2="1"><stop stop-color="#d9d6ae"/><stop offset=".23" stop-color="#819b8c"/><stop offset=".43" stop-color="#425e69"/><stop offset=".69" stop-color="#79958b"/><stop offset="1" stop-color="#455c68"/></linearGradient>
   <linearGradient id="pane" x2=".88" y2="1"><stop stop-color="#ecf0cb" stop-opacity=".37"/><stop offset=".31" stop-color="#acc8b8" stop-opacity=".14"/><stop offset=".72" stop-color="#448085" stop-opacity=".13"/><stop offset="1" stop-color="#264761" stop-opacity=".57"/></linearGradient>
   <linearGradient id="light"><stop stop-color="#d5dc9a"/><stop offset=".55" stop-color="#ffe8a0"/><stop offset="1" stop-color="#edbe7b"/></linearGradient>
   <radialGradient id="bloom"><stop stop-color="#fff0ab" stop-opacity=".86"/><stop offset=".42" stop-color="#efbf6e" stop-opacity=".47"/><stop offset="1" stop-color="#f5bb72" stop-opacity="0"/></radialGradient>
   <pattern id="grain" width="18" height="21" patternUnits="userSpaceOnUse"><path d="M2 3l4 2 2-2m4 13 3 2" stroke="#d5ecce" stroke-width=".68" opacity=".32" fill="none"/><circle cx="11" cy="9" r=".7" fill="#e3f3d2" opacity=".38"/></pattern>
   <clipPath id="glass"><rect x="14" y="14" width="632" height="317" rx="17"/></clipPath><filter id="shadow" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="3" dy="6" stdDeviation="7" flood-color="#172e3b" flood-opacity=".8"/></filter>
  </defs><rect width="660" height="345" fill="#48626b"/><rect x="10" y="10" width="640" height="325" rx="22" fill="url(#frame)" stroke="#ced1ae"/>
  <g clip-path="url(#glass)"><rect x="14" y="14" width="632" height="317" fill="url(#night)"/><g class="frost"><rect x="14" y="14" width="632" height="317" fill="url(#grain)"/><g stroke="#dcf1d9" stroke-width=".75" fill="none">${frost}</g></g>
   <path d="M113 9v333m435-333v333M12 75l317-56 319 55M12 97l317-55 319 54M12 286l317-43 319 44" fill="none" stroke="#bfd2c1" stroke-width="2.1" opacity=".43"/>
   <g class="lamps"><ellipse cx="116" cy="124" rx="140" ry="101" fill="url(#bloom)"/><ellipse cx="545" cy="124" rx="140" ry="101" fill="url(#bloom)"/><path d="M52 89h133m293 0h135" stroke="#fff2b9" stroke-width="3.6" stroke-linecap="round"/></g>
   <g fill="#356361" stroke="#8fb6a3" stroke-width="1.15" opacity=".72"><path d="M106 304q5-86 47-115-19 45-47 98m-2 9q-42-76-72-71 11 44 71 80m19-12q42-60 65-53-13 38-61 66"/><path d="M560 306q0-84-39-107 10 47 41 89m-1 12q42-78 75-74-13 42-75 80m-16-14q-30-53-55-46 11 35 56 61"/></g>
   <rect x="14" y="14" width="632" height="317" fill="url(#pane)"/>
  </g>
  <circle cx="330" cy="176" r="146" fill="url(#frame)" stroke="#e0dec0" filter="url(#shadow)"/><circle cx="330" cy="173" r="133" fill="#2a4a55" stroke="#c1d1b2"/><circle cx="330" cy="173" r="128" fill="url(#pane)" stroke="#97b8b2"/><circle cx="330" cy="173" r="108" fill="none" stroke="#173a48" stroke-width="16"/><circle cx="330" cy="173" r="98" fill="none" stroke="#b0c9b685"/>
  <path class="grade" fill="none" stroke="#fddd8d" stroke-width="24" stroke-opacity=".44" stroke-linecap="round"/><path class="active" fill="none" stroke="url(#light)" stroke-width="12" stroke-linecap="round"/><g stroke="#d9efd2" fill="none" stroke-width="1.1">${ticks}</g>
  <g fill="#dbe9d3" text-anchor="middle" font-family="ui-monospace,monospace" font-size="12"><text x="330" y="96">00</text><text x="408" y="177">06</text><text x="330" y="254">12</text><text x="251" y="177">18</text><text x="330" y="166" letter-spacing="2">DAILY LIGHT</text><text class="scene-time" x="330" y="193" fill="#f8e3a9" font-size="16"></text></g>
  <g class="spark" opacity="0"><circle r="30" fill="url(#bloom)"/><circle r="19" fill="none" stroke="#feefad"/></g>
  <g class="start"><circle r="11" fill="#d5e2b1" stroke="#365652" stroke-width="2"/><path d="M-4 0l2 3 6-7" fill="none" stroke="#45594e" stroke-width="1.5"/></g><g class="end"><circle r="11" fill="#f0ca92" stroke="#60484c" stroke-width="2"/><path d="M-4 0h8" stroke="#4a4040" stroke-width="1.5"/></g></svg></div>
  <div class="controls"><label>Light on time<input type="time" data-edge="start" step="900" value="08:00" aria-describedby="hint"></label><label>Light off time<input type="time" data-edge="end" step="900" value="17:00" aria-describedby="hint"></label></div><p id="hint">Drag either handle, or use the native time fields. The dial snaps to 15 minutes and off times before on end the next day.</p></section>`;
  this.#root=rt;this.#plot=rt.querySelector('.plot');this.#svg=rt.querySelector('svg');this.#read=rt.querySelector('output');this.#inputs=[...rt.querySelectorAll('input')];this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
  for(const input of this.#inputs)input.addEventListener('change',()=>{const n=parse(input.value);if(Number.isFinite(n))this.#edit(input.dataset.edge,n,true);else this.#sync();});
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])this.#plot.addEventListener(type,e=>this.#gesture(e));
 }
 connectedCallback(){const a=parse(this.getAttribute('start')),b=parse(this.getAttribute('end'));if(Number.isFinite(a))this.#a=snap(a);if(Number.isFinite(b))this.#b=snap(b);if(this.#a===this.#b)this.#b=mod(this.#a+STEP);this.#sync();this.#rest();}
 disconnectedCallback(){this.#stop();this.#drag=null;this.#plot.removeAttribute('data-drag');}
 get value(){return {start:this.#a,end:this.#b,duration:mod(this.#b-this.#a),overnight:this.#b<this.#a};}
 set value(value){if(!value||typeof value!=='object')return;const a=Number.isFinite(value.start)?snap(value.start):this.#a,b=Number.isFinite(value.end)?snap(value.end):this.#b;this.#commit(a,a===b?mod(a+STEP):b,false,'end',false);}
 #sync(){
  for(const input of this.#inputs)input.value=at(input.dataset.edge==='start'?this.#a:this.#b);
  const v=this.value,s=at(v.start)+'–'+at(v.end)+(v.overnight?' +1 day':'')+' · '+Math.floor(v.duration/60)+'h '+String(v.duration%60).padStart(2,'0')+'m';
  if(this.#read.value!==s)this.#read.value=s;
 }
 #edit(edge,n,user,dragged=false){const m=snap(n),start=edge==='start'?(m===this.#b?mod(m-STEP):m):this.#a,end=edge==='end'?(m===this.#a?mod(m+STEP):m):this.#b;this.#commit(start,end,user,edge,dragged);}
 #commit(start,end,user,edge,dragged){const changed=this.#a!==start||this.#b!==end;this.#a=start;this.#b=end;this.#sync();if(user)this.#settleToward(edge,!dragged,changed);else this.#rest();if(user&&changed)this.dispatchEvent(new CustomEvent('rime-change',{detail:this.value,bubbles:true,composed:true}));}
 #stop(){cancelAnimationFrame(this.#raf);this.#raf=0;}
 #rest(){this.#stop();const d=mod(this.#b-this.#a);this.#render(this.#a,d,d/DAY,0,'end');}
 #gesture(e){
  const matrix=this.#svg.getScreenCTM();if(!matrix)return;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()),type=e.type;
  if(type==='pointerdown'){
   if(!e.isPrimary||e.button!==0||this.#drag)return;
   const a=polar(this.#scene.a),b=polar(this.#scene.a+this.#scene.d),da=Math.hypot(p.x-a[0],p.y-a[1]),db=Math.hypot(p.x-b[0],p.y-b[1]);
   if(Math.min(da,db)>37)return;
   this.#stop();this.#drag={id:e.pointerId,edge:da<=db?'start':'end'};this.#plot.dataset.drag='';this.#plot.setPointerCapture(e.pointerId);return;
  }
  const drag=this.#drag;if(!drag||drag.id!==e.pointerId)return;
  const distance=Math.hypot(p.x-X,p.y-Y),m=snap(mod(Math.atan2(p.x-X,Y-p.y),TAU)*DAY/TAU);
  if(type==='pointermove'){
   if(Math.abs(distance-R)>42||this.#motion.matches)return;
   const a=drag.edge==='start'?(m===this.#b?mod(m-STEP):m):this.#a,b=drag.edge==='end'?(m===this.#a?mod(m+STEP):m):this.#b,d=mod(b-a);this.#render(a,d,d/DAY,0,drag.edge);return;
  }
  this.#drag=null;this.#plot.removeAttribute('data-drag');
  if(this.#plot.hasPointerCapture(e.pointerId))this.#plot.releasePointerCapture(e.pointerId);
  if(type==='pointerup'&&Math.abs(distance-R)<=42)this.#edit(drag.edge,m,true,true);else this.#settleToward(drag.edge,false,false);
 }
 #settleToward(edge,primed,hit){
  this.#stop();const from={...this.#scene},d=mod(this.#b-this.#a),shift=mod(this.#a-from.a+720)-720;
  if(!this.isConnected||this.#motion.matches||(!hit&&shift===0&&from.d===d)){this.#rest();return;}
  const start=performance.now(),duration=primed?730:415;
  const draw=now=>{
   const t=bound((now-start)/duration);if(!this.isConnected)return;if(t>=1||this.#motion.matches){this.#rest();return;}
   const take=primed?.061*(ease(t,0,.11)-ease(t,.11,.25)):0,spring=.043*(ease(t,.68,.78)-ease(t,.78,.97)),v=ease(t,primed?.145:0,.72)-take+spring;
   const glow=hit?ease(t,.65,.75)-ease(t,.77,.93):0;
   this.#render(from.a+shift*v,bound(mix(from.d,d,v),10,1430),mix(from.light,d/DAY,ease(t,.22,.97)),glow,edge);
   this.#raf=requestAnimationFrame(draw);
  };
  this.#raf=requestAnimationFrame(draw);
 }
 #render(a,d,light,pulse,edge){
  this.#scene={a,d,light};const [x,y]=polar(a),[u,v]=polar(a+d),q=s=>this.#root.querySelector(s);
  q('.start').setAttribute('transform','translate('+x+' '+y+')');q('.end').setAttribute('transform','translate('+u+' '+v+')');
  q('.active').setAttribute('d',arc(a,d));q('.grade').setAttribute('d',arc(a,d,109));q('.grade').style.opacity=String(.32+light*.68);q('.lamps').style.opacity=String(.22+light*.78);q('.frost').style.opacity=String(.96-light*.39);
  q('.spark').setAttribute('transform',edge==='start'?'translate('+x+' '+y+')':'translate('+u+' '+v+')');q('.spark').setAttribute('opacity',String(pulse));
  q('.scene-time').textContent=this.#drag?at(snap(a))+'–'+at(snap(a+d)):at(this.#a)+'–'+at(this.#b);
 }
}
if(!customElements.get(tag))customElements.define(tag,RimeLightWindow);
