// Buys an album with the test bank, reads the shared copy, prints it, and passes one line from a player to the rescuer and back.
import {chromium} from 'playwright-core';import assert from 'node:assert/strict'
const base=process.argv[2]??'http://localhost:8797',out='/tmp/pfl-shots/al-',errs=[],weeks=+(process.argv[3]??3)
const post=async b=>(await fetch(base+'/api/league',{method:'POST',body:JSON.stringify(b)})).json(),G=await post({name:'Kaki Lima',solo:false})
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--mute-audio']}),pg=async(vp,url,o={})=>{const c=await b.newContext({viewport:vp,deviceScaleFactor:vp.width<500?2:1,permissions:['clipboard-read','clipboard-write']});for(const [k,v] of Object.entries(o))await c.addInitScript(([k,v])=>localStorage.setItem(k,v),[k,v]);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(base+url);return p},phone={width:390,height:844},shot=(p,n,o={})=>p.screenshot({path:out+n+'.png',...o})
process.on('uncaughtException',async e=>{console.log(String(e).slice(0,300),errs);for(const [i,c] of b.contexts().entries())for(const p of c.pages())await p.screenshot({path:`${out}fail${i}.png`}).catch(()=>{});await b.close();process.exit(1)})
const key={['wl:key:'+G.code]:G.token},me=await pg(phone,'/l/'+G.code,key),r=await pg(phone,`/r/${G.code}#${G.rescuer}`),f=await pg(phone,'/l/'+G.code)
await f.fill('#team','Rain Club');await f.click('.join .big');await f.waitForSelector('.photo .nm')
// a line: written, checked, cheered
await me.click('.tabs button:has-text("League")');await me.click('.writefor');await me.fill('#say','call me 0123456789');await me.click('.say .plain');await me.waitForSelector('.say .no');await shot(me,'line-no')
await me.fill('#say','Greets every visitor like an old friend');await me.locator('.say').scrollIntoViewIfNeeded();await shot(me,'line-write');await me.click('.say .plain');await me.waitForSelector('.say blockquote')
assert.equal(await f.locator('.says blockquote').count(),0);await r.waitForSelector('.check .big');await shot(r,'line-check');await r.click('.check .big')
await f.click('.tabs button:has-text("League")');await f.waitForSelector('.says blockquote');await f.click('button.cheerbtn');await f.waitForSelector('.cheerbtn.on');await f.locator('.says').scrollIntoViewIfNeeded();await shot(f,'line-cheer')
await me.keyboard.press('Escape');await me.waitForTimeout(400);await shot(me,'before-play')
for(let i=0;i<weeks;i++){await me.click('button:has-text("Play a week"):visible');await me.waitForTimeout(1300);const s=me.locator('button:has-text("Skip ahead"):visible').first();if(await s.count())await s.click().catch(()=>{});await me.waitForTimeout(300)}
await shot(me,'played');await me.locator('.albumcard:visible').first().scrollIntoViewIfNeeded();await shot(me,'card')
// the album: free pages, a declined payment, a paid one
await shot(me,'played');await me.locator('.albumcard:visible').first().click();await me.waitForSelector('.offer-album');const free=await me.locator('.leaf').count();await me.waitForTimeout(500);await shot(me,'free',{fullPage:true})
const points=()=>me.evaluate(()=>document.title);await me.click('.offer-album .big');await me.waitForSelector('.bank .big:not([disabled])');await shot(me,'bank');await me.click('.bank .plain');await me.waitForSelector('text=Nothing was taken');await shot(me,'declined')
await me.click('.bank .big');await me.waitForSelector('text=Approve');await me.click('.bank .big:not([disabled])');await me.waitForSelector('.bar .big');const all=await me.locator('.leaf').count();assert.ok(all>free)
await me.click('text=Change cover');await me.locator('.pics button').nth(2).click();await me.fill('#ded','For everyone who waited');await shot(me,'cover');await me.click('text=Save the cover');await me.waitForSelector('.cover .words');await me.waitForTimeout(400);await shot(me,'mine')
await me.evaluate(()=>{navigator.share=undefined});await me.click('.bar .plain:has-text("Share")');const link=await me.waitForSelector('text=Link copied').then(()=>me.evaluate(()=>navigator.clipboard.readText()));assert.match(link,/\/a\/[A-Z]{4}\/[a-z0-9]{20}$/)
const g=await pg({width:1200,height:900},link.replace(base,''));await g.waitForSelector('.leaf');assert.equal(await g.locator('.leaf').count(),all);await shot(g,'shared')
for(const i of await g.locator('.book img').all())await i.evaluate(i=>{i.loading='eager';return i.decode()});await g.pdf({path:out+'album.pdf',preferCSSPageSize:true,printBackground:true});for(const n of [1,2,all-1])await g.locator('.leaf').nth(n).screenshot({path:out+`page${n}.png`});await g.locator('.leaf').nth(all-1).screenshot({path:out+'end.png'});if(await g.locator('.leaf.also').count())await g.locator('.leaf.also').screenshot({path:out+'also.png'})
const bad=await fetch(link.replace('/a/','/api/album/').replace(/.$/,'2'));console.log('wrong key',bad.status)
await me.click('text=Back to the league');await me.waitForSelector('.park.lit');await me.waitForTimeout(900);await shot(me,'lit');await me.click('.tabs button:has-text("Pot")');await me.waitForTimeout(300);await shot(me,'pot',{fullPage:true})
const wide=await pg({width:1440,height:900},'/l/'+G.code,key);await wide.waitForTimeout(1500);await shot(wide,'wide')
await b.close();console.log(errs.join('\n')||'no page errors',{free,all,link})
