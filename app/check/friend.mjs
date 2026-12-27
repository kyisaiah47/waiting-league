// A friend's animal goes home: does it run across your pitch as well? node check/friend.mjs URL OUTDIR
import {chromium} from 'playwright-core';const [,,base,out='/tmp/wl-friend']=process.argv,b=await chromium.launch({executablePath:process.env.CHROME,args:['--mute-audio','--use-angle=metal','--enable-gpu']}),bad=[]
const page=async(w=390,h=844)=>{const p=await(await b.newContext({viewport:{width:w,height:h}})).newPage();p.on('pageerror',e=>bad.push(e.message));p.on('console',m=>m.type()==='error'&&bad.push(m.text()));return p}
const A=await page(),B=await page(),D=await page(1440,900),R=await page()
await A.goto(base);await A.locator('#team').fill('Mango United');await A.locator('button',{hasText:'Start a league with friends'}).click();await A.waitForSelector('.photo .nm')
const code=A.url().slice(-4),key=await A.evaluate(c=>localStorage.getItem('wl:rescuer:'+c),code)
for(const [p,n] of [[B,'Night Zookeepers'],[D,'Paws FC']]){await p.goto(`${base}/l/${code}`);await p.locator('#team').fill(n);await p.locator('button.big',{hasText:'Join'}).click();await p.waitForSelector('.alive',{timeout:15000}).catch(()=>bad.push('motion never started'))}
await R.goto(`${base}/r/${code}#${key}`);await R.waitForSelector('.rows li');await B.evaluate(()=>scrollTo(0,0));await D.evaluate(()=>scrollTo(0,0));await B.waitForTimeout(700)
const seated=new Set(Object.keys(await(await fetch(base+'/art/trot.json')).json())),list=await A.evaluate(()=>[...document.querySelectorAll('.photo .nm')].map(x=>x.textContent.trim()))
console.log(list.join(', '))
const home=async(n,tag)=>{await R.locator('#find').fill(n);await R.locator(`button[aria-label="${n} went home"]`).click();await R.locator('dialog[open] button.big').click();const t=Date.now()
  for(let i=0;i<16;i++){await Promise.all([[A,'a'],[B,'b'],[D,'d']].map(([p,k])=>p.screenshot({type:'jpeg',path:`${out}/${tag}-${k}${String(i).padStart(2,'0')}.jpg`,...(k==='d'?{clip:{x:0,y:0,width:850,height:760}}:{clip:{x:0,y:0,width:390,height:560}})})))}console.log(tag,n,'filmed',Date.now()-t,'ms')}
await home(list[4],'one');await B.waitForTimeout(1500)
const last=await B.evaluate(()=>document.querySelectorAll('.cheer').length);console.log('cheer left behind:',last);await home(list[9],'two');console.log(bad.length?bad:'no page errors',seated.size,'seated');await b.close()
