import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {join,resolve,extname} from 'node:path';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const type={'.js':'text/javascript','.css':'text/css','.html':'text/html','.txt':'text/plain','.json':'application/json'};
const dist=resolve('dist');
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    const name=url.pathname.endsWith('/') ? url.pathname+'index.html':url.pathname;
    const file=join(dist,name);
    if(!file.startsWith(dist+'/'))throw new Error('Invalid path');
    const body=await readFile(file);
    res.writeHead(200,{'Content-Type':type[extname(file)]??'text/plain'});
    res.end(body);
  }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
  const binary=process.env.CHROME_PATH??['/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync);
  browser=await chromium.launch({headless:true,...(binary?{executablePath:binary}:{}),args:['--no-sandbox']});
  const origin='http://127.0.0.1:'+server.address().port;
  const slugs=['light-window','frost-vent','dose-budget'];
  const tags=slugs.map(slug=>'rime-'+slug);
  const frames=[];
  for(const cfg of [{width:1024,height:850,reducedMotion:'no-preference'},{width:390,height:830,reducedMotion:'reduce',hasTouch:true}]){
    const page=await browser.newPage({viewport:{width:cfg.width,height:cfg.height},reducedMotion:cfg.reducedMotion,hasTouch:Boolean(cfg.hasTouch)});
    const problems=[];page.on('pageerror',e=>problems.push(e.message));page.on('response',r=>{if(r.status()>=400)problems.push(r.status()+' '+r.url());});
    assert.equal((await page.goto(origin+'/')).status(),200);
    for(const tag of tags)assert.equal(await page.locator(tag).count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    for(const slug of slugs){
      assert.equal((await page.goto(origin+'/'+slug+'/')).status(),200);
      const tag='rime-'+slug,element=page.locator(tag),svg=element.locator('svg');
      await svg.waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      assert.deepEqual(await page.evaluate(tags=>tags.filter(t=>customElements.get(t)),tags),[tag]);
      await page.evaluate(()=>{window.events=[];document.addEventListener('rime-change',e=>events.push({detail:e.detail,target:e.target.localName,bubbles:e.bubbles,composed:e.composed}));});
      const event=()=>page.evaluate(()=>events.at(-1));
      const data=(detail)=>({target:tag,detail,bubbles:true,composed:true});
      if(slug==='light-window'){
        const start=element.getByLabel('Light on time'),end=element.getByLabel('Light off time');
        assert.equal(await start.inputValue(),'08:00');assert.equal(await end.inputValue(),'17:00');
        const point=minutes=>svg.evaluate((art,m)=>{
          const angle=m/1440*Math.PI*2,p=new DOMPoint(330+Math.sin(angle)*108,173-Math.cos(angle)*108).matrixTransform(art.getScreenCTM());
          return {x:p.x,y:p.y};
        },minutes);
        if(cfg.hasTouch){
          const session=await page.context().newCDPSession(page),from=await point(1020);
          await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]});
          for(let i=1;i<=8;i++){
            const p=await point(1020+90*i/8);
            await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[p]});
          }
          assert.equal(await end.inputValue(),'17:00','preview not committed');
          await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach();
          assert.deepEqual(await event(),data({start:480,end:1110,duration:630,overnight:false}));
          assert.equal(await element.locator('.spark').getAttribute('opacity'),'0');
        }else{
          await element.evaluate(e=>{
            const s=e.shadowRoot,ring=s.querySelector('.active'),lamp=s.querySelector('.lamps'),glow=s.querySelector('.spark');
            window.choreography=[];
            const watcher=new MutationObserver(()=>choreography.push([ring.getAttribute('d'),Number(lamp.style.opacity),Number(glow.getAttribute('opacity'))]));
            watcher.observe(ring,{attributes:true});setTimeout(()=>watcher.disconnect(),1100);
          });
          if(process.env.RIME_QA)frames.push(await svg.screenshot());
          await start.focus();await start.fill('21:45');await end.focus();
          assert.deepEqual(await event(),data({start:1305,end:1020,duration:1155,overnight:true}));
          if(process.env.RIME_QA){await page.waitForTimeout(235);frames.push(await svg.screenshot());}
          await page.waitForTimeout(830);
          const profiles=await page.evaluate(()=>choreography);
          assert(new Set(profiles.map(e=>e[0])).size>10,'dial travels through real arcs');
          assert(new Set(profiles.map(e=>e[1])).size>8,'lamp response follows separate curve');
          assert(profiles.some(e=>e[2]>.7),'contact pulse rendered');
          await end.fill('06:00');await start.focus();
          assert.deepEqual(await event(),data({start:1305,end:360,duration:495,overnight:true}));
          await page.waitForTimeout(850);
          if(process.env.RIME_QA)frames.push(await svg.screenshot());
          assert((await element.locator('output').textContent()).includes('+1 day'));
          const a=await point(360),b=await point(276);
          await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:8});await page.mouse.up();
          assert.deepEqual(await event(),data({start:1305,end:270,duration:405,overnight:true}),'real drag snaps 04:36 to 04:30');
          await page.waitForTimeout(505);
          const c=await point(270),d=await point(420);
          await element.locator('.plot').evaluate(n=>n.addEventListener('pointerdown',e=>window.pid=e.pointerId,{once:true}));
          await page.mouse.move(c.x,c.y);await page.mouse.down();await page.mouse.move(d.x,d.y,{steps:6});
          const pointerId=await page.evaluate(()=>pid);await element.locator('.plot').dispatchEvent('pointercancel',{pointerId});await page.mouse.up();
          assert.equal(await end.inputValue(),'04:30');
          assert.equal(await page.evaluate(()=>events.length),3);
          await page.waitForTimeout(485);
          const mid=await svg.evaluate(svg=>{const p=new DOMPoint(330,173).matrixTransform(svg.getScreenCTM());return {x:p.x,y:p.y};});
          await page.mouse.move(c.x,c.y);await page.mouse.down();await page.mouse.move(mid.x,mid.y,{steps:6});await page.mouse.up();
          assert.equal(await page.evaluate(()=>events.length),3,'off-ring release is ignored');
        }
        const n=await page.evaluate(()=>events.length);
        await element.evaluate(e=>e.value={start:525,end:525});
        assert.deepEqual(await element.evaluate(e=>e.value),{start:525,end:540,duration:15,overnight:false});
        assert.equal(await page.evaluate(()=>events.length),n,'programmatic values are silent');
      }
      if(slug==='frost-vent'){
        const guard=element.getByRole('checkbox',{name:'Mock frost guard'}),purge=element.getByRole('radio',{name:'Purge'}),balance=element.getByRole('radio',{name:'Balance'});
        assert(await purge.isDisabled());
        await guard.focus();await guard.press('Space');
        assert(await purge.isEnabled());
        await purge.focus();await purge.press('Space');
        assert.deepEqual(await event(),data({position:'purge',frost:false}));
        await guard.focus();await guard.press('Space');
        assert(await balance.isChecked());assert(await purge.isDisabled());
        assert.deepEqual(await event(),data({position:'balance',frost:true}));
      }
      if(slug==='dose-budget'){
        const range=element.getByRole('slider',{name:'Daily light-hour goal'}),button=element.getByRole('button',{name:'Log 30 min'});
        await range.focus();await range.press('End');
        assert.equal(await range.getAttribute('aria-valuetext'),'20 hours');
        if(cfg.hasTouch)await button.tap();else{await button.focus();await button.press('Enter');}
        assert.deepEqual(await event(),data({goal:20,logged:6.5,remaining:13.5}));
        if(cfg.reducedMotion==='reduce')assert.equal(await element.locator('.log').evaluate(e=>getComputedStyle(e).transitionDuration),'0s');
      }
    }
    assert.deepEqual(problems,[]);
    console.log('Rime Atrium '+cfg.width+' px ('+cfg.reducedMotion+'): gallery and 3 routes, time semantics, touch/snap/rollback, staged SVG, guard and budget behavior');
    await page.close();
  }
  if(process.env.RIME_QA){
    const page=await browser.newPage({viewport:{width:1480,height:500}});
    const caps=['08:00–17:00 · initial window','Ring travels · growth light lags','21:45–06:00 · settled overnight window'];
    await page.setContent('<style>*{box-sizing:border-box}body{margin:0;padding:30px;background:#25424a;color:#eff5d9;font:18px/1.45 system-ui}main{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}figure{margin:0;padding:9px;background:#375259;border:1px solid #a8c2b4;border-radius:14px}img{width:100%;border-radius:9px;display:block}figcaption{margin:8px 4px;color:#d6e7d2}h1,p{margin:.2em 0 .8em}</style><h1>Rime Atrium · winter light window</h1><p>Real Chromium captures of the clock and greenhouse glazing through a schedule change.</p><main>'+frames.map((b,i)=>'<figure><img src="data:image/png;base64,'+b.toString('base64')+'"><figcaption>'+caps[i]+'</figcaption></figure>').join('')+'</main>');
    await page.screenshot({path:process.env.RIME_QA,fullPage:true});
  }
}finally{await browser?.close();server.close();}
