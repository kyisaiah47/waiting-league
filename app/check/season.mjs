// Meeting an animal, a shared link, name refusals and the end of a season: node check/season.mjs URL OUTDIR
// Then slow-network loads that tap "Big tags" at once: no picture may be drawn before it has arrived.
import {chromium} from 'playwright-core';import {mkdirSync} from 'fs'
const [,,base='http://localhost:8797',out='/tmp/wl-season',loads='12']=process.argv;mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--mute-audio','--use-angle=metal','--enable-gpu']}),bad=[],ok=(x,t)=>{console.log(x?'  ok  ':'FAILED',t);if(!x)bad.push(t)}
const phone=async()=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,permissions:['clipboard-read','clipboard-write']}),p=await c.newPage();p.on('pageerror',e=>bad.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/40[03]|ReadPixels/.test(m.text()))bad.push(m.text().slice(0,160))});return p}
const start=async(p,name='Mango United')=>{await p.goto(base);await p.locator('#team').fill(name);await p.locator('button.big').first().click();await p.waitForSelector('.photo .nm');return p.url().slice(-4)}
const flow=async()=>{
  const A=await phone(),code=await start(A);await A.waitForTimeout(1500);await A.screenshot({path:out+'/1-day1.png'})
  await A.locator('.photo button').nth(8).click();await A.locator('.meet').scrollIntoViewIfNeeded();const id=await A.locator('dialog h2').first().textContent()
  await A.locator('.meet button',{hasText:'Meet'}).click();await A.waitForSelector('.meet .yes');await A.locator('.meet').evaluate(x=>x.scrollIntoView({block:'end'}));await A.screenshot({path:out+'/2-meet.png'})
  await A.evaluate(()=>{navigator.share=undefined});await A.locator('.meet button',{hasText:'Share'}).click();const link=await A.evaluate(()=>navigator.clipboard.readText())
  const G=await phone();await G.goto(link);await G.waitForSelector('dialog[open] .meet');ok((await G.locator('dialog h2').first().textContent())===id,'a shared link opens on '+id);await G.screenshot({path:out+'/3-guest.png'});await G.locator('.meet button',{hasText:'Meet'}).click();await G.waitForSelector('.meet .yes')
  await G.reload();await G.waitForSelector('.photo .nm')
  const key=await A.evaluate(c=>localStorage.getItem('wl:rescuer:'+c),code),R=await phone();await R.goto(`${base}/r/${code}#${key}`);await R.waitForSelector('.rows li')
  ok(/2 people asked to meet/.test(await R.locator('.asked').first().textContent()),'the rescuer sees that two people asked');await R.screenshot({path:out+'/4-rescuer.png'});console.log('rescuer page height',await R.evaluate(()=>document.body.scrollHeight))
  await R.locator('button',{hasText:'List a new animal'}).click();await R.locator('#an').fill('shitty dog');ok(/can’t be used/.test(await R.locator('.add .no').first().textContent())&&!/shitty/.test(await R.locator('.add').textContent()),'a rude name is refused and not repeated')
  await A.locator('dialog[open] .x').click();for(let i=0;i<14;i++){await A.locator('.now>.tick button',{hasText:'week'}).click({timeout:20000});await A.waitForFunction(()=>{const b=document.querySelector('.now>.tick button');return !b||!b.disabled},null,{timeout:30000});await A.waitForTimeout(950)}
  ok(await A.locator('.final').isVisible(),'the season ends with a result: '+(await A.locator('.final h2').textContent()));ok(!await A.locator('.give:visible').count(),'no gift buttons after the season');await A.evaluate(()=>scrollTo(0,0));await A.waitForTimeout(3500);await A.screenshot({path:out+'/5-end.png',fullPage:true})
  await A.locator('.tabs button',{hasText:'League'}).click();console.log('league page height',await A.evaluate(()=>document.body.scrollHeight));await A.locator('.tabs button',{hasText:'Pot'}).click();ok(!await A.locator('.give:visible').count(),'no gift buttons on the pot page');await A.screenshot({path:out+'/6-pot.png'})
}
const slow=async i=>{const p=await phone(),c=await p.context().newCDPSession(p);await c.send('Network.enable');await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:[90e3,200e3,450e3][i%3],uploadThroughput:90e3})
  await start(p,'Slow '+'abcdefghijklmnop'[i]);await p.locator('.three button',{hasText:'Big tags'}).click();await p.waitForSelector('.alive',{timeout:60000});await p.waitForTimeout(2500);if(i<3)await p.screenshot({path:`${out}/slow-${i}.png`});await p.context().close()}
const n=+loads,run=async()=>{for(let i=0;i<n;i+=3)await Promise.all([0,1,2].map(k=>slow(i+k)));const w=bad.filter(x=>/WebGL|tex|image/i.test(x));ok(!w.length,`${n} slow first loads with a squad swap: ${w.length} picture warnings`)}
await flow();await run();await b.close();console.log(bad.length?'PROBLEMS\n'+[...new Set(bad)].join('\n'):'all ok');process.exit(bad.length?1:0)
