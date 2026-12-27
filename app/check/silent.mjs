// A connection that dies without saying so: the rescuer's page must find out and catch up by itself. node check/silent.mjs URL
import {chromium} from 'playwright-core'
const base=process.argv[2]??'http://localhost:8797',G=await(await fetch(base+'/api/league',{method:'POST',body:JSON.stringify({name:'Kaki Lima',solo:true})})).json()
const b=await chromium.launch({executablePath:process.env.CHROME}),r=await(await b.newContext()).newPage(),p=await(await b.newContext()).newPage();let dead=false,n=0
await r.routeWebSocket(/\/api\/league\//,w=>{const mine=++n,s=w.connectToServer();w.onMessage(m=>{if(!(dead&&mine===1))s.send(m)});s.onMessage(m=>{if(!(dead&&mine===1))w.send(m)})})
await p.addInitScript(([k,v])=>localStorage.setItem(k,v),['wl:key:'+G.code,G.token]);await Promise.all([p.goto(base+'/l/'+G.code),r.goto(`${base}/r/${G.code}#${G.rescuer}`)])
await p.waitForSelector('.photo .nm');await r.waitForSelector('text=List a new animal');dead=true
await p.locator('.tabs button',{hasText:'League'}).click();await p.click('.writefor');await p.fill('#say','Greets every visitor like an old friend');await p.click('.say .plain');const t=Date.now()
const ok=await r.waitForSelector('.check .big',{timeout:40e3}).then(()=>true,()=>false);console.log(ok?'  ok  ':'FAILED','the rescuer caught up after',((Date.now()-t)/1e3).toFixed(1),'seconds,',n,'connections');await b.close();process.exit(ok?0:1)
