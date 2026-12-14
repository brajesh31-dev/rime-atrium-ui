const tag='rime-dose-budget';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export class RimeDoseBudget extends HTMLElement{
 #goal=12;#logged=6;#body;#input;#out;#add;#sub;
 constructor(){
  super();const r=this.attachShadow({mode:'open'});
  const chips=Array.from({length:24},(_,i)=>'<rect x="'+(61+i*21)+'" y="72" width="17" height="40" rx="4" fill="'+(i%3?'#b7c7a0':'#d0d9ac')+'"/>').join('');
  r.innerHTML=`<style>
  :host{display:block;color:#eff5df;font:15px/1.5 system-ui,sans-serif}section{padding:clamp(13px,4vw,27px);border:1px solid #a0ae9c;border-radius:17px;background:linear-gradient(144deg,#536359,#2b3f48);box-shadow:inset 0 0 0 4px #b3c8a422,0 10px 28px #29364376}header{display:flex;justify-content:space-between;gap:.4rem;flex-wrap:wrap;color:#d5e7cc;font:750 .73rem ui-monospace,monospace;letter-spacing:.09em}output{color:#ffe2a9}
  svg{display:block;width:100%;margin:13px 0;border:1px solid #a9bca8;border-radius:10px;background:#253e49}.log{transform-origin:60px 0;transform:scaleX(var(--logged,.25));transition:transform 520ms cubic-bezier(.18,.65,.28,1.16)}.target{transform:translateX(calc(var(--goal,.5)*504px));transition:transform 360ms cubic-bezier(.23,.69,.2,1.25)}label{display:block;font-weight:700}input{width:100%;height:44px;margin:0;accent-color:#e1cb88}input:focus-visible,button:focus-visible{outline:2px solid white;outline-offset:3px}.buttons{display:flex;gap:.45rem;flex-wrap:wrap}button{min-height:44px;padding:0 .7em;color:#f9e8bc;background:#53635a;border:1px solid #acba9b;border-radius:7px;font:inherit;cursor:pointer}button[aria-disabled=true]{opacity:.55;cursor:default}small{display:block;margin-top:.5em;color:#c1d4c5}@media(prefers-reduced-motion:reduce){.log,.target{transition:none}}
  </style><section><header><span>RA / 03 · LIGHT HOUR BUDGET</span><output aria-live="polite"></output></header>
  <svg viewBox="0 0 626 163" aria-hidden="true"><defs><linearGradient id="bronze" x2=".68" y2="1"><stop stop-color="#d5c498"/><stop offset=".32" stop-color="#8f9276"/><stop offset="1" stop-color="#4e6567"/></linearGradient><linearGradient id="light"><stop stop-color="#9acfb4"/><stop offset=".62" stop-color="#dde6ab"/><stop offset="1" stop-color="#ffcc80"/></linearGradient><pattern id="etch" width="17" height="12" patternUnits="userSpaceOnUse"><path d="m0 11 15-8m-6 8 8-4" stroke="#deedbc" opacity=".27" stroke-width=".8"/></pattern></defs><rect x="30" y="29" width="566" height="111" rx="18" fill="url(#bronze)" stroke="#cfd9b4"/><rect x="47" y="47" width="532" height="74" rx="11" fill="#25464a" stroke="#b9c6a7"/><rect x="48" y="48" width="530" height="72" rx="10" fill="url(#etch)"/><g opacity=".38">${chips}</g><rect class="log" x="60" y="74" width="503" height="35" rx="4" fill="url(#light)"/><g class="target"><path d="M60 58v60" stroke="#fff1ba" stroke-width="2.2"/><path d="m53 55 7 8 7-8-7-6Z" fill="#fff1ba" stroke="#637c73"/></g></svg>
  <label for="goal">Daily light-hour goal</label><input id="goal" type="range" min="4" max="20" value="12" step="1"><div class="buttons"><button type="button" data-sub>Remove 30 min</button><button type="button" data-add>Log 30 min</button></div><small>Editable example accounting, not a light measurement or growing recommendation.</small></section>`;
  this.#body=r.querySelector('section');this.#out=r.querySelector('output');this.#input=r.querySelector('input');this.#add=r.querySelector('[data-add]');this.#sub=r.querySelector('[data-sub]');
  this.#input.addEventListener('input',()=>this.#apply(+this.#input.value,this.#logged,true));
  this.#add.addEventListener('click',()=>this.#apply(this.#goal,this.#logged+.5,true));
  this.#sub.addEventListener('click',()=>this.#apply(this.#goal,this.#logged-.5,true));
 }
 connectedCallback(){const goal=this.getAttribute('goal'),logged=this.getAttribute('logged');this.#apply(goal===null?this.#goal:+goal,logged===null?this.#logged:+logged);}
 get value(){return {goal:this.#goal,logged:this.#logged,remaining:Math.max(0,this.#goal-this.#logged)};}
 set value(v){if(v&&typeof v==='object')this.#apply(v.goal??this.#goal,v.logged??this.#logged);}
 #apply(goal,logged,user=false){
  const g=Number.isFinite(goal)?clamp(Math.round(goal),4,20):this.#goal,l=Number.isFinite(logged)?clamp(Math.round(logged*2)/2,0,24):this.#logged;
  const changed=g!==this.#goal||l!==this.#logged;this.#goal=g;this.#logged=l;
  this.#input.value=String(g);this.#input.setAttribute('aria-valuetext',g+' hours');
  this.#body.style.setProperty('--goal',String(g/24));this.#body.style.setProperty('--logged',String(l/24));
  this.#add.setAttribute('aria-disabled',String(l===24));this.#sub.setAttribute('aria-disabled',String(l===0));
  this.#out.value=l+' h logged · '+this.value.remaining+' h left';
  if(user&&changed)this.dispatchEvent(new CustomEvent('rime-change',{detail:this.value,bubbles:true,composed:true}));
 }
}
if(!customElements.get(tag))customElements.define(tag,RimeDoseBudget);
