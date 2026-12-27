// Wrong links say so, and a second payment window can't pay twice: node check/lost.mjs URL
import {chromium} from 'playwright-core'
const S=process.argv[2]??'http://localhost:8797',b=await chromium.launch({executablePath:process.env.CHROME}),p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();let bad=0
const ok=(x,t)=>{console.log(x?'  ok  ':'FAILED',t);if(!x)bad++}
for(const [u,w] of [['/l/ZZZZ','No league has that code'],['/l/12','Nothing here'],['/nope','Nothing here']]){const t=Date.now();await p.goto(S+u);const x=await p.getByText(w).waitFor({timeout:6000}).then(()=>1,()=>0);ok(x,`${u}: "${w}" after ${Date.now()-t} ms`)}
if(process.argv[3])await p.screenshot({path:process.argv[3]})
// The same player opens the test bank in two windows
const G=await (await fetch(S+'/api/league',{method:'POST',body:JSON.stringify({name:'Two Windows',solo:true})})).json(),pay=async()=>{const q=await p.context().newPage();await q.goto(S+'/a/'+G.code);await q.getByRole('button',{name:/Keep it for/}).click();const y=q.getByRole('button',{name:'Approve'});await y.waitFor();await q.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent==='Approve'&&!b.disabled));return [q,y]}
await p.goto(S);await p.evaluate(([k,t])=>localStorage.setItem(k,t),['wl:key:'+G.code,G.token])
const [q1,y1]=await pay(),[q2,y2]=await pay();await y1.click();await q1.waitForTimeout(1500)
if(await y2.isVisible().catch(()=>false))await y2.click()
const open=q2.getByRole('button',{name:'Open my album'});if(await open.isVisible({timeout:1}).catch(()=>false)||await open.waitFor({timeout:4000}).then(()=>1,()=>0)){ok(!await y2.isVisible(),'the second window offers no second payment');await open.click()}
ok(await q2.getByRole('button',{name:/Keep it for/}).waitFor({state:'detached',timeout:6000}).then(()=>1,()=>0),'the second window ends at the album, paid once')
await b.close();process.exit(bad?1:0)
