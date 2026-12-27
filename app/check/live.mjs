// Live check against a running server: node check/live.mjs http://localhost:8797
const base=process.argv[2]??'http://localhost:8797',ws=base.replace('http','ws');let bad=0
const ok=(x,t)=>{console.log(x?'  ok  ':'FAILED',t);if(!x)bad++},sleep=ms=>new Promise(r=>setTimeout(r,ms)),uid=()=>crypto.randomUUID()
const {apply}=await import('../src/league.ts')
const make=async(name,solo)=>(await fetch(base+'/api/league',{method:'POST',body:JSON.stringify({name,solo})})).json()
class C{constructor(code,key){this.code=code;this.key=key;this.w=new Map;this.at={}}
 open(){return new Promise((r,no)=>{const w=this.s=new WebSocket(`${ws}/api/league/${this.code}`);w.onerror=no;w.onopen=()=>w.send(JSON.stringify({t:'hello',key:this.key}));w.onmessage=e=>{const m=JSON.parse(e.data)
  if(m.t==='state'){this.n=m.v;this.st=m.s;this.me=m.me;this.r=m.rescuer;r(this)}
  if(m.t==='ev'){if(m.from!==this.n)return w.send(JSON.stringify({t:'hello',key:this.key}));for(const e of m.e)this.st=apply(this.st,e);this.n+=m.e.length;this.last=performance.now()}
  if(m.t==='ok'||m.t==='no'){this.w.get(m.id)?.(m);this.w.delete(m.id)}}})}
 act(m,id=uid()){return new Promise(r=>{this.w.set(id,r);this.s.send(JSON.stringify({...m,id}))})}}
const season=(async()=>{const D=await make('Solo Side',true),d=await new C(D.code,D.token).open();ok(d.st.players.length===4&&d.st.players.filter(p=>p.bot).length===3,'solo game has three labelled computer teams')
for(let i=0;i<14;i++){await d.act({t:'clock',days:7});await sleep(920)}ok(d.st.day>=98,'a whole season plays to day '+d.st.day);ok((await d.act({t:'clock',days:1})).t==='no','then the season is over')
const u=d.st.players.map(p=>p.name+' '+d.st.receipts.filter(r=>!r.undone&&r.p===p.id).reduce((n,r)=>n+(r.pts??0),0));console.log('season:',u.join(', '),'| receipts',d.st.receipts.length,'| state',(JSON.stringify(d.st).length/1024|0)+' KB')})()
const L=await make('Testers',false),A=await new C(L.code,L.token).open(),B=await new C(L.code).open(),R=await new C(L.code,L.rescuer).open()
ok(/^[A-Z]{4}$/.test(L.code)&&A.me==='p1','league made, code '+L.code)
ok(B.me===null&&R.r&&!A.r,'visitor has no team; only the secret link is the rescuer')
let j=await B.act({t:'join',name:'Second Team'});ok(j.t==='ok'&&j.token,'second phone joins');await sleep(60);B.key=j.token
const same=()=>[A,B,R].every(c=>c.n===A.n&&JSON.stringify(c.st)===JSON.stringify(A.st))
ok(same()&&A.st.players.length===2,'all three show the same league')
ok((await A.act({t:'home',a:A.st.players[0].slots[0].a,day:1})).t==='no','a player cannot mark an animal home')
const eleven=c=>c.st.players[0].slots.map(x=>x.a).join(),old=eleven(A);ok((await A.act({t:'squad',way:'soon'})).t==='ok'&&eleven(A)!==old&&(await sleep(40),same()),'an opening squad can be chosen, on every phone')
ok((await A.act({t:'squad',way:'best'})).t==='no','a made-up kind of squad is refused')
ok((await A.act({t:'cap',a:A.st.players[0].slots[1].a})).t==='ok'&&(await A.act({t:'cap',a:A.st.players[1].slots[0].a})).t==='no','a captain can be picked, but only from your own squad')
const pet=A.st.players[0].slots[0].a,t0=performance.now(),id=uid(),first=await R.act({t:'home',a:pet,day:1},id);await sleep(80)
ok(first.t==='ok'&&A.st.receipts.length===1&&same(),`marked home; every phone had it after ${Math.round(Math.max(A.last,B.last)-t0)} ms`)
ok((await R.act({t:'home',a:pet,day:1},id)).again&&A.st.receipts.length===1,'same tap sent twice counts once')
ok((await R.act({t:'home',a:pet,day:1})).t==='no','already home is refused')
const pts=()=>A.st.receipts.filter(r=>r.kind!=='gift'&&!r.undone).reduce((n,r)=>n+(r.pts??0),0)
const before=pts();await R.act({t:'back',a:pet});await sleep(60);ok(before>0&&pts()===0&&same(),`a return takes back all ${before} points`)
const wait=Object.values(A.st.animals).filter(a=>a.home===undefined&&!A.st.players.some(p=>p.slots.some(x=>x.a===a.id))).slice(0,1)[0]
const race=await Promise.all([A.act({t:'pick',slot:1,a:wait.id}),B.act({t:'pick',slot:1,a:wait.id})]);await sleep(60)
ok(race.filter(x=>x.t==='ok').length===1&&same(),'two teams tap one animal at once: exactly one gets it ('+race.map(x=>x.t)+')')
ok((await A.act({t:'gift',rm:999})).t==='no'&&(await A.act({t:'gift',rm:25})).t==='ok'&&(await B.act({t:'gift',rm:25})).t==='ok','two friends finish one vaccination');await sleep(60)
ok(same()&&A.st.receipts.filter(r=>r.kind==='gift').reduce((n,r)=>n+r.rm,0)===50&&A.st.news.some(n=>n.k==='jab'||n.kind==='jab'),'every phone hears that it is paid for')
B.s.close();await A.act({t:'gift',rm:10});await A.act({t:'clock',days:7});await sleep(100);await B.open();await sleep(60)
ok(same()&&B.me==='p2'&&A.st.day===8,'a phone that was offline comes back up to date with its own team')
const f=[1,3,0,1,0,1,0,2,1,1,1,0,1,1,0,0,3,60],nw=await R.act({t:'new',name:'Bonda',f,sprite:3});await sleep(60);const x=Object.values(A.st.animals).find(a=>a.name==='Bonda')
ok(nw.t==='ok'&&x?.worth?.length&&same(),'typed listing has points on every phone at once: '+JSON.stringify(x?.worth))
await R.act({t:'new',name:'<b>x</b>',f,sprite:3});await sleep(40);ok(!Object.values(A.st.animals).some(a=>/[<>]/.test(a.name)),'code in a name is stripped');ok((await R.act({t:'new',name:'Tompok',f:[1],sprite:3})).t==='no','broken listings are refused')
ok((await B.act({t:'clock',days:1})).t==='no','only the host moves the practice clock')
for(const n of['Three','Four','Five','Six'])await (await new C(L.code).open()).act({t:'join',name:n});ok((await(await new C(L.code).open()).act({t:'join',name:'Seven'})).t==='no'&&same(),'a seventh team is refused')
ok((await fetch(base+'/api/league',{method:'POST',headers:{origin:'https://evil.example'},body:'{}'})).status===403,'other sites cannot call it')
const S=[];for(let i=0;i<30;i++)S.push(A.act({t:'star',a:'zzz',on:true}));ok((await Promise.all(S)).some(m=>/Too fast/.test(m.why)),'flooding is slowed down')
await season
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)
