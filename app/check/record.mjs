// Three separate browsers in one live league, side by side in one film. Usage: CHROME=... node check/record.mjs URL OUT.mp4
// Browser 1 and 3 are Chromium, 2 is WebKit (Safari's engine). Muted. Each has its own storage, like three phones.
import {chromium,webkit} from 'playwright-core';import {mkdirSync,writeFileSync,rmSync} from 'fs';import {execFileSync} from 'child_process'
const [,,base,out='three-phones.mp4']=process.argv,W=390,H=844,dir=out+'.frames',errs=[];rmSync(dir,{recursive:true,force:true});mkdirSync(dir,{recursive:true})
const kinds=[chromium,webkit,chromium],names=['Player one','Player two','The rescuer'],who=[]
for(const [i,k] of kinds.entries()){const b=await k.launch(k===chromium?{executablePath:process.env.CHROME,args:['--mute-audio','--use-angle=metal','--enable-gpu']}:{});const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(names[i]+': '+e.message));who.push({b,p,f:[]})}
const [A,B,R]=who.map(x=>x.p),nap=ms=>new Promise(r=>setTimeout(r,ms)),caps=[];let t0=0,going=true
const say=t=>{caps.push([(Date.now()-t0)/1000,t]);console.log(((Date.now()-t0)/1000).toFixed(1)+'s',t)}
await Promise.all([A.goto(base),B.goto(base),R.goto(base)]);await nap(600)
t0=Date.now()
const film=who.map(async(x,i)=>{let n=0;while(going){const at=(Date.now()-t0)/1000,s=Date.now();const j=await x.p.screenshot({type:'jpeg',quality:88}).catch(()=>null);if(j){const f=`${dir}/${i}-${String(n++).padStart(5,'0')}.jpg`;writeFileSync(f,j);x.f.push([at,f])}await nap(Math.max(5,66-(Date.now()-s)))}})
const shut=async p=>{if(await p.locator('dialog[open]').count())await p.locator('dialog[open] .x').click()}
say('Three separate browsers. Player one starts a league with friends.')
await nap(1200);await A.locator('#team').pressSequentially('Mango United',{delay:55});await nap(300);await A.locator('button',{hasText:'Start a league with friends'}).click();await A.waitForSelector('.photo .nm')
const code=A.url().slice(-4),key=await A.evaluate(c=>localStorage.getItem('wl:rescuer:'+c),code);await nap(1200)
say(`Player two joins with the code ${code}.`)
await B.locator('button',{hasText:'I have a league code'}).click();await B.locator('#code').pressSequentially(code,{delay:140});await B.locator('button.big').click();await B.waitForSelector('#team');await nap(600);await B.locator('#team').pressSequentially('Night Zookeepers',{delay:45});await B.locator('button.big',{hasText:'Join'}).click();await nap(1500);await B.evaluate(()=>scrollTo(0,0))
say('A rescuer opens the private link. No account needed.')
await R.goto(`${base}/r/${code}#${key}`);await R.waitForSelector('.rows li');await nap(1500)
const mark=async(p,slot,yes)=>{const n=(await p.locator('.photo .nm').nth(slot).textContent()).trim();await R.locator('#find').fill('');await R.locator('#find').pressSequentially(n,{delay:70});await nap(500);await R.locator(`button[aria-label="${n} went home"]`).click();await nap(1100);return n}
const n1=await mark(A,5);say(`The rescuer confirms ${n1} went home. Watch both players.`);await nap(500);await R.locator('dialog[open] button.big').click();await nap(3800)
const n2=await mark(B,9);say(`${n2} was in player two's squad. The points go there.`);await nap(400);await R.locator('dialog[open] button.big').click();await nap(3600)
say('The table and the shared pot are the same on both phones.')
await Promise.all([A.locator('.tabs button',{hasText:'League'}).click(),B.locator('.tabs button',{hasText:'Pot'}).click()]);await nap(3600)
say(`${n1} comes back to the shelter. Points and money are taken back.`)
await A.locator('.tabs button',{hasText:'Pot'}).click();await R.locator('#find').fill(n1);await nap(700);await R.locator(`button[aria-label="Change ${n1}"]`).click();await nap(1300);await R.locator('dialog[open] button.big').click();await nap(3600)
say('A brand new listing gets its points at once, with the reasons.')
await Promise.all([A,B].map(p=>p.locator('.tabs button',{hasText:'Waiting'}).click()));await R.locator('#find').fill('');await R.locator('button',{hasText:'List a new animal'}).click();await nap(500);await R.locator('#an').pressSequentially('Biscotti',{delay:60});await R.locator('#age').fill('60');await nap(900);await R.locator('#ph').fill('1');await R.locator('dialog aside').evaluate(e=>e.scrollIntoView({behavior:'smooth',block:'end'}));await nap(2600);await R.locator('dialog button.big').click();await nap(1200)
for(const p of [A,B]){const b=p.locator('.board li',{hasText:'Biscotti'}).first();await b.evaluate(e=>e.scrollIntoView({behavior:'smooth',block:'center'}))}await nap(1600);await A.locator('.board li button',{hasText:'Biscotti'}).first().click();await nap(3400)
const end=(Date.now()-t0)/1000;going=false;await Promise.all(film)
// title strips, drawn by the browser so the type matches the game
const page=await (await who[0].b.newContext({viewport:{width:1920,height:1080}})).newPage(),font=await(await fetch(base+'/')).text().then(h=>h.match(/href="([^"]+\.css)"/)?.[1])
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),strip=async(t,f)=>{await page.goto(base+'/robots.txt');await page.setContent(`<link rel=stylesheet href="${new URL(font??'/style.css',base+'/')}"><style>*{box-sizing:border-box}html,body{margin:0;width:1920px;height:1080px;background:#BFE6F5!important;overflow:hidden}h1{font:700 40px/1.15 Gabarito,sans-serif;color:#12402F;text-align:center;margin:22px 0 0}.n{position:absolute;top:84px;width:434px;text-align:center;font:600 24px Gabarito,sans-serif;color:#12402F}.s{position:absolute;bottom:10px;width:100%;text-align:center;font:500 18px "Atkinson Hyperlegible Next",sans-serif;color:#12402F}</style><h1>${esc(t)}</h1>${names.map((n,i)=>`<div class=n style="left:${209+i*534}px">${n}</div>`).join('')}<div class=s>Recorded live on our test site. Practice league: animals, shelters and sponsor are made up. No real money moves.</div>`);await page.evaluate(()=>document.fonts.ready);await nap(150);await page.screenshot({path:f})}
const concat=(list,f,last)=>writeFileSync(f,'ffconcat version 1.0\n'+list.map(([at,p],i)=>`file '${p.split('/').pop()}'\nduration ${Math.max(.01,(list[i+1]?.[0]??last)-(i?at:0)).toFixed(3)}`).join('\n')+`\nfile '${list.at(-1)[1].split('/').pop()}'\n`)
const back=[];for(const [i,[at,t]] of caps.entries()){const f=`${dir}/back${i}.png`;await strip(t,f);back.push([at,f])}
concat(back,dir+'/back.txt',end);who.forEach((x,i)=>concat(x.f,`${dir}/${i}.txt`,end))
await Promise.all(who.map(x=>x.b.close()))
const inp=['back','0','1','2'].flatMap(n=>['-f','concat','-safe','0','-i',`${dir}/${n}.txt`])
execFileSync('ffmpeg',['-y','-loglevel','error',...inp,'-filter_complex','[1]scale=426:922,fps=30[a];[2]scale=426:922,fps=30[b];[3]scale=426:922,fps=30[c];[0]fps=30[z];[z][a]overlay=213:122[p];[p][b]overlay=747:122[q];[q][c]overlay=1281:122,format=yuv420p','-t',end.toFixed(2),'-c:v','libx264','-crf','20','-preset','veryfast','-movflags','+faststart',out],{stdio:'inherit'})
rmSync(dir,{recursive:true});console.log('film',end.toFixed(1)+'s','frames',who.map(x=>x.f.length).join('/'),errs.length?errs.join('\n'):'no page errors')
