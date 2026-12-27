// The rescuer's page, on a phone and a desktop, beside a player's phone
import {chromium} from 'playwright-core'
const base=process.argv[2]??'http://localhost:8797',out='/tmp/pfl-shots',errs=[]
const L=await(await fetch(base+'/api/league',{method:'POST',body:JSON.stringify({name:'Kaki Lima',solo:true})})).json()
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--mute-audio']}),pg=async(vp,url,key)=>{const c=await b.newContext({viewport:vp,deviceScaleFactor:vp.width<500?2:1});if(key)await c.addInitScript(([k,v])=>localStorage.setItem(k,v),key);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(base+url);return p}
const [me,r,d]=await Promise.all([pg({width:390,height:844},'/l/'+L.code,['wl:key:'+L.code,L.token]),pg({width:390,height:844},`/r/${L.code}#${L.rescuer}`),pg({width:1440,height:900},`/r/${L.code}#${L.rescuer}`)])
await me.waitForSelector('.photo .nm');await r.waitForSelector('.rows li')
await r.waitForTimeout(500);await r.screenshot({path:out+'/r-1.png'});await d.screenshot({path:out+'/r-d1.png'})
const name=await me.locator('.photo .nm').nth(5).textContent()
await r.locator('#find').fill(name);   // the list shows the first animals only, so look the name up as a rescuer would
const row=r.locator('.rows li',{hasText:name}).first();await row.locator('button').first().click();await r.waitForTimeout(400);await r.screenshot({path:out+'/r-2.png'})
const go=r.locator('dialog[open] button.big, .rows button.big').first();if(await go.count())await go.click()
await me.waitForTimeout(500);await me.screenshot({path:out+'/r-3.png'});await me.waitForTimeout(700);await me.screenshot({path:out+'/r-4.png'});await me.waitForTimeout(2000);await me.screenshot({path:out+'/r-5.png'})
await r.waitForTimeout(200);await r.screenshot({path:out+'/r-6.png'})
const add=r.locator('button',{hasText:/new animal/i}).first();if(await add.count()){await add.click();await r.waitForTimeout(400);await r.screenshot({path:out+'/r-7.png',fullPage:false});await d.locator('button',{hasText:/new animal/i}).first().click();await d.waitForTimeout(400);await d.screenshot({path:out+'/r-d2.png'})}
await b.close();console.log(errs.join('\n')||'no page errors','|',name)
