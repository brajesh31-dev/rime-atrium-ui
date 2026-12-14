const tag='rime-frost-vent';
const positions=['sealed','balance','purge'];
export class RimeFrostVent extends HTMLElement{
 #model={position:'sealed',frost:true};#box;#checkbox;#labels;#result;
 constructor(){
  super();const r=this.attachShadow({mode:'open'});
  const gills=Array.from({length:7},(_,i)=>'<g transform="translate('+(127+i*60)+' 102)"><g class="gill"><path d="M-23-57H20L30 55H-17Z" fill="url(#brass)" stroke="#d6b891"/><path d="M-19-49H16m-27 97h35" stroke="#ffe6ad" opacity=".62"/></g></g>').join('');
  r.innerHTML=`<style>
  :host{display:block;color:#edf3df;font:15px/1.5 system-ui,sans-serif}section{background:linear-gradient(147deg,#51655b,#293f45 70%);border:1px solid #99aca3;border-radius:17px;padding:clamp(13px,4vw,27px);box-shadow:inset 0 0 0 4px #b8c1ab20,0 10px 26px #15242d72}header{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.4rem;color:#cfdfc3;font:750 .73rem ui-monospace,monospace;letter-spacing:.09em}output{color:#ffe5ae}
  svg{display:block;width:100%;margin:13px 0;border:1px solid #bac4b2;border-radius:10px;background:#294956}.gill{transform:rotate(calc(-31deg*var(--open,0)));transition:transform 480ms cubic-bezier(.19,.67,.24,1.14)}.air{opacity:calc(.15 + var(--open,0)*.76);transform:translateX(calc(var(--open,0)*15px));transition:opacity 400ms 110ms,transform 565ms}.frost{opacity:0;transition:opacity 360ms}[data-frost] .frost{opacity:.68}
  fieldset{border:0;margin:0;padding:0;display:flex;gap:8px;flex-wrap:wrap}legend{margin-bottom:.4em;font-weight:700}label{display:inline-flex;min-height:44px;align-items:center;gap:.36em;border:1px solid #a9beb1;border-radius:7px;padding:0 .68em;cursor:pointer}label:has(:checked){background:#a8c2a3;color:#273a3b}label:has(:disabled){opacity:.57;cursor:not-allowed}label:has(:focus-visible){outline:2px solid #fff;outline-offset:3px}input{accent-color:#46615b;margin:0}.guard{margin-top:.6em}p{color:#c1d5cc;font-size:.85rem;margin:.54em 0 0}@media(prefers-reduced-motion:reduce){.gill,.air,.frost{transition:none}}
  </style><section><header><span>RA / 02 · FROST VENT</span><output aria-live="polite"></output></header><svg viewBox="0 0 630 207" aria-hidden="true"><defs>
   <linearGradient id="metal" x2=".78" y2="1"><stop stop-color="#c0c5a3"/><stop offset=".29" stop-color="#7f8e81"/><stop offset="1" stop-color="#475e63"/></linearGradient><linearGradient id="brass"><stop stop-color="#b7a078"/><stop offset=".53" stop-color="#765f58"/><stop offset="1" stop-color="#b59e7d"/></linearGradient>
   <pattern id="etch" width="24" height="20" patternUnits="userSpaceOnUse"><path d="m8 4 5 11m-7-6 9 1m-8 5 6-7" stroke="#d4efdc" stroke-width=".75" opacity=".68"/></pattern><clipPath id="window"><rect x="45" y="37" width="539" height="132" rx="12"/></clipPath></defs>
   <rect x="27" y="21" width="576" height="164" rx="19" fill="url(#metal)" stroke="#c6cfb4"/><g clip-path="url(#window)"><rect x="45" y="37" width="539" height="132" fill="#1d394b"/><g class="air" fill="none" stroke="#b8e6d8"><path d="M51 66c64-16 130 27 190 5s120-4 189-9 91-10 153-1M51 105c73-20 129 26 192 4s129-9 185-10 104-13 157-3M51 140c78-11 153 10 218-3s113-5 164-6 104-5 168-6"/></g>${gills}<rect class="frost" x="45" y="37" width="539" height="132" fill="url(#etch)"/></g><path d="M54 174h523" stroke="#e6d1ab" stroke-width="1.35" opacity=".66"/></svg>
   <fieldset aria-describedby="guard-hint"><legend>Vent position</legend><label><input type="radio" name="vent" value="sealed">Sealed</label><label><input type="radio" name="vent" value="balance">Balance</label><label><input type="radio" name="vent" value="purge">Purge</label></fieldset>
   <label class="guard"><input type="checkbox">Mock frost guard</label><p id="guard-hint">In this simulation, turning on the guard while purging returns the position to Balance. This does not control a real vent.</p></section>`;
  this.#box=r.querySelector('section');this.#checkbox=r.querySelector('input[type=checkbox]');this.#labels=[...r.querySelectorAll('input[type=radio]')];this.#result=r.querySelector('output');
  this.#checkbox.addEventListener('input',()=>this.#apply({...this.#model,frost:this.#checkbox.checked},true));
  for(const r of this.#labels)r.addEventListener('change',()=>{if(r.checked)this.#apply({...this.#model,position:r.value},true);});
 }
 connectedCallback(){const position=this.getAttribute('value');this.#apply({position:positions.includes(position)?position:this.#model.position,frost:this.hasAttribute('guard-off')?false:this.#model.frost});}
 get value(){return {...this.#model};}
 set value(raw){if(raw&&typeof raw==='object')this.#apply({...this.#model,...raw});}
 #apply(raw,user=false){
  const frost=Boolean(raw.frost),p=positions.includes(raw.position)?raw.position:this.#model.position,position=frost&&p==='purge'?'balance':p;
  const changed=this.#model.frost!==frost||this.#model.position!==position;this.#model={position,frost};
  this.#checkbox.checked=frost;for(const r of this.#labels){r.checked=r.value===position;r.disabled=frost&&r.value==='purge';}
  this.#box.toggleAttribute('data-frost',frost);this.#box.style.setProperty('--open',String([0,.43,1][positions.indexOf(position)]));
  this.#result.value=position[0].toUpperCase()+position.slice(1)+(frost?' · guarded':' · unguarded');
  if(user&&changed)this.dispatchEvent(new CustomEvent('rime-change',{detail:this.value,bubbles:true,composed:true}));
 }
}
if(!customElements.get(tag))customElements.define(tag,RimeFrostVent);
