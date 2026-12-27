// The player's choices on phone and desktop: node check/choices.mjs URL OUTDIR
import {chromium} from 'playwright-core';import {mkdirSync} from 'fs'
const [,,base='http://localhost:8797',out='/tmp/wl-choices',size]=process.argv;mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--mute-audio']}),bad=[],ok=(x,t)=>{console.log(x?'  ok  ':'FAILED',t);if(!x)bad.push(t)}
await Promise.all([['p',390,844,2],['s',360,640,2],['d',1440,900,1]].filter(x=>!size||x[0]===size).map(async([k,width,height,q])=>{
  const p=await(await b.newContext({viewport:{width,height},deviceScaleFactor:q,hasTouch:k!=='d'})).newPage();p.on('pageerror',e=>bad.push(k+' '+e.message))
  const shot=async(n,full)=>{if(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)>0)bad.push(`${k} ${n} too wide`);await p.screenshot({path:`${out}/${k}-${n}.png`,fullPage:!!full&&k!=='d'})},names=()=>p.locator('ul.photo .nm').allTextContents()
  await p.goto(base);await p.locator('#team').fill('Mango United');await p.locator('button.big').first().click();await p.waitForSelector('.photo .nm');await p.waitForTimeout(1400);await shot('1-open',1)
  const was=await names();await p.locator('.three button').nth(2).click();await p.waitForTimeout(1800);const big=await names();ok(was.join()!==big.join(),k+' big numbers squad comes in');await shot('2-big',1);await p.locator('.three button').nth(1).click();await p.waitForTimeout(1500)   // small numbers, so a home comes soon
  await p.locator('ul.photo button').nth(9).click();await p.waitForTimeout(400);await shot('3-sheet');await p.getByRole('button',{name:'Make captain'}).click();await p.waitForTimeout(500);ok(await p.locator('.photo .arm').count()===1,k+' one captain on the pitch');await shot('4-captain')
  for(let i=0;i<60&&!await p.locator('.stepin').count();i++){await p.locator('.tick button').first().click();await p.waitForTimeout(250);await p.waitForFunction(()=>!document.querySelector('.tick button').disabled);await p.waitForTimeout(80)}
  await p.waitForTimeout(2600);await shot('5-home',1);ok(await p.locator('.offer').count()===2,k+' two step forward');ok(await p.locator('.photo .arm').count()===1||await p.locator('.stepin').count(),k+' still a captain')
  const first=await p.locator('.offer').first().locator('> b').textContent();await p.locator('.offer').first().click();await p.waitForTimeout(1500);ok((await names()).some(n=>n.endsWith(first)),k+' the chosen one joins');await shot('6-joined')
  while(await p.locator('.offer').count()){await p.locator('.offer').first().click();await p.waitForTimeout(1500)}   // two homes on one day
  for(let i=0;i<2;i++){await p.locator('.give .plain').last().click();await p.waitForTimeout(500);if(!await p.locator('.home .give').count())break}
  await shot('7-gift',1);await p.locator('.tabs button',{hasText:'Pot'}).click();await p.waitForTimeout(400);await shot('8-pot',1)}))
await b.close();console.log(bad.length?bad.join('\n'):'ALL OK');process.exit(bad.length?1:0)
