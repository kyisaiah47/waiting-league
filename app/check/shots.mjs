// Screens on phone and desktop: node check/shots.mjs URL OUTDIR
import {chromium} from 'playwright-core';import {mkdirSync} from 'fs'
const [,,base='http://localhost:8797',out='/tmp/pfl-shots']=process.argv;mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:undefined,executablePath:process.env.CHROME,args:['--mute-audio']}),errs=[]
await Promise.all([['p',{width:390,height:844}],['d',{width:1440,height:900}]].map(async([k,vp])=>{
  const c=await b.newContext({viewport:vp,deviceScaleFactor:k==='p'?2:1,isMobile:k==='p',hasTouch:k==='p'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()))
  const s=n=>p.screenshot({path:`${out}/${k}-${n}.png`}),wide=async n=>{const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(w>0)errs.push(`${k} ${n}: ${w}px too wide`)}
  await p.goto(base);await p.waitForTimeout(500);await s('1-start');await wide('start')
  await p.locator('input').first().fill('Mango United');await p.locator('button.big').first().click();await p.waitForSelector('.photo .nm');await p.waitForTimeout(1400)
  if(await p.locator('dialog[open]').count()){await s('2-how');await p.locator('dialog[open] .x').click()}
  await s('3-squad');await wide('squad')
  await p.locator('.photo button').nth(2).click();await p.waitForTimeout(400);await s('4-animal');await p.locator('dialog[open] .x').click()
  for(const [i,n] of ['Waiting','League','Pot'].entries()){await p.locator('.tabs button',{hasText:n}).click();await p.waitForTimeout(300);await s(`${5+i}-${n.toLowerCase()}`);await wide(n)}
  await p.evaluate(()=>scrollTo(0,0));await p.locator('.tabs button').first().click();await p.waitForTimeout(200)
  await p.locator('button',{hasText:/week/i}).first().click().catch(()=>errs.push('no week button'));await p.waitForTimeout(6500);await s('8-after');await p.evaluate(()=>scrollTo(0,9999));await p.waitForTimeout(300);await s('9-news')
  await c.close()}))
await b.close();console.log(errs.length?errs.join('\n'):'no page errors')
