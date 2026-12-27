// The rules of the league. Pure functions: the server decides, then server and every page apply the same events.
import {stageOf} from './score.ts'
export const SQUAD=11,MAX_TEAMS=6,SEASON=98
export type Hold={p:string,from:number,to?:number}
export type Animal={id:string,name:string,look:string,sprite:number,flip?:boolean,f:number[],waited:number,from:number,shelter:number,worth:number[],home?:number,holds:Hold[],typed?:boolean}
export type Slot={a:string|null,was?:string}
export type Player={id:string,name:string,bot?:boolean,points:number,homes:number,slots:Slot[],stars:string[]}
export type Receipt={id:string,kind:'home'|'gift',a?:string,name?:string,p?:string,pts:number,rm:number,full?:number,day:number,undone?:'back'|'mistake'}
export type News={n:number,day:number,k:'home'|'worth'|'back'|'mistake'|'join'|'new'|'gift'|'pick',a?:string,p?:string,pts?:number,rm?:number}
export type Sponsor={name:string,perPoint:number,limit:number}
export type State={code:string,name:string,host:string,solo:boolean,day:number,sponsor:Sponsor,shelters:string[],animals:Record<string,Animal>,players:Player[],receipts:Receipt[],news:News[],n:number}
export type Ev=
 |{t:'open',code:string,name:string,host:string,solo:boolean,sponsor:Sponsor,shelters:string[],animals:Animal[]}
 |{t:'join',id:string,name:string,bot?:boolean,squad:string[]}
 |{t:'pick',p:string,slot:number,a:string,auto?:boolean}
 |{t:'star',p:string,a:string,on:boolean}
 |{t:'day'}
 |{t:'home',a:string,day:number,p:string|null,pts:number,rm:number,full:number,r:string}
 |{t:'back',a:string,why:'back'|'mistake'}
 |{t:'new',animal:Animal}
 |{t:'gift',p:string,rm:number,r:string}
export const waitedDays=(a:Animal,day:number)=>a.waited+day-a.from
export const worthOn=(a:Animal,day:number)=>a.worth[stageOf(waitedDays(a,day))]
export const player=(s:State,id:string)=>s.players.find(p=>p.id===id)
/** Whose squad an animal is in right now. */
export const owner=(s:State,a:string)=>s.players.find(p=>p.slots.some(x=>x.a===a))
/** Whose squad it counted for on a given day. */
export const holder=(a:Animal,day:number)=>a.holds.find(h=>h.from<=day&&(h.to===undefined||h.to>=day))?.p??null
export const sponsored=(s:State)=>s.receipts.reduce((t,r)=>t+(r.kind==='home'&&!r.undone?r.rm:0),0)
export const gifts=(s:State)=>s.receipts.reduce((t,r)=>t+(r.kind==='gift'?r.rm:0),0)
export const pot=(s:State)=>sponsored(s)+gifts(s)
export const table=(s:State)=>[...s.players].sort((a,b)=>b.points-a.points||b.homes-a.homes||a.name.localeCompare(b.name))
export const place=(s:State,id:string)=>1+s.players.filter(p=>p.points>player(s,id)!.points).length
export const free=(s:State)=>{const held=new Set(s.players.flatMap(p=>p.slots.map(x=>x.a)));return Object.values(s.animals).filter(a=>a.home===undefined&&!held.has(a.id))}
export const over=(s:State)=>s.day>=SEASON
const cents=(x:number)=>Math.round(x*100)/100
const starts=(day:number)=>day===1?1:day+1          // opening day counts at once, later signings count from tomorrow
export function apply(s:State|null,e:Ev):State{
  if(e.t==='open')return{code:e.code,name:e.name,host:e.host,solo:e.solo,day:1,sponsor:e.sponsor,shelters:e.shelters,animals:Object.fromEntries(e.animals.map(a=>[a.id,a])),players:[],receipts:[],news:[],n:0}
  s=structuredClone(s!)
  const news=(x:Omit<News,'n'|'day'>)=>{s!.news.unshift({n:++s!.n,day:s!.day,...x});s!.news.length=Math.min(s!.news.length,80)}
  const letGo=(id:string,to:number)=>{const h=s!.animals[id].holds.find(h=>h.to===undefined);if(h){if(h.from>to)s!.animals[id].holds.splice(s!.animals[id].holds.indexOf(h),1);else h.to=to}}
  switch(e.t){
    case'join':s.players.push({id:e.id,name:e.name,bot:e.bot,points:0,homes:0,slots:e.squad.map(a=>({a})),stars:[]});for(const a of e.squad)s.animals[a].holds.push({p:e.id,from:starts(s.day)});if(!e.bot)news({k:'join',p:e.id});break
    case'pick':{const p=player(s,e.p)!,slot=p.slots[e.slot];if(slot.a)letGo(slot.a,s.day);p.slots[e.slot]={a:e.a};s.animals[e.a].holds.push({p:e.p,from:starts(s.day)});p.stars=p.stars.filter(x=>x!==e.a);if(e.auto)news({k:'pick',a:e.a,p:e.p});break}
    case'star':{const p=player(s,e.p)!;p.stars=e.on?[...p.stars.filter(x=>x!==e.a),e.a]:p.stars.filter(x=>x!==e.a);break}
    case'day':{const b=s.day++;for(const p of s.players)for(const x of p.slots){const a=x.a&&s.animals[x.a];if(a&&worthOn(a,b)!==worthOn(a,s.day))news({k:'worth',a:a.id,p:p.id,pts:worthOn(a,s.day)})}break}
    case'home':{const a=s.animals[e.a];a.home=e.day;letGo(a.id,e.day);for(const p of s.players){for(const x of p.slots)if(x.a===a.id){x.a=null;x.was=a.id}p.stars=p.stars.filter(x=>x!==a.id)}
      const p=e.p&&player(s,e.p);if(p){p.points+=e.pts;p.homes++}
      s.receipts.unshift({id:e.r,kind:'home',a:a.id,p:e.p??undefined,pts:p?e.pts:0,rm:e.rm,full:e.full,day:e.day});news({k:'home',a:a.id,p:e.p??undefined,pts:e.pts,rm:e.rm});break}
    case'back':{const a=s.animals[e.a],r=s.receipts.find(r=>r.a===a.id&&!r.undone)!;r.undone=e.why;const p=r.p&&player(s,r.p);if(p){p.points-=r.pts;p.homes--}
      delete a.home;if(e.why==='back'){a.waited=0;a.from=s.day}
      for(const q of s.players)for(const x of q.slots)if(!x.a&&x.was===a.id){x.was=undefined;if(e.why==='mistake'){x.a=a.id;a.holds.push({p:q.id,from:Math.min(s.day,r.day)})}}
      news({k:e.why,a:a.id,p:r.p,pts:r.pts,rm:r.rm});break}
    case'new':s.animals[e.animal.id]=e.animal;if(e.animal.typed)news({k:'new',a:e.animal.id});break
    case'gift':s.receipts.unshift({id:e.r,kind:'gift',p:e.p,pts:0,rm:e.rm,day:s.day});news({k:'gift',p:e.p,rm:e.rm});break
  }
  return s
}
/** Works out one home: who it counts for, the points and the sponsor's money. Throws a plain sentence if it can't be right. */
export function home(s:State,id:string,day:number,r:string):Ev{
  const a=s.animals[id]
  if(!a)throw Error('We can’t find that animal.')
  if(a.home!==undefined)throw Error(`${a.name} is already marked as home.`)
  if(!Number.isInteger(day)||day>s.day)throw Error('That date is still to come.')
  if(day<a.from)throw Error(`${a.name} joined this league on day ${a.from}.`)
  const p=holder(a,day),pts=worthOn(a,day),full=p?cents(pts*s.sponsor.perPoint):0
  return{t:'home',a:id,day,p,pts,full,rm:Math.min(full,Math.max(0,cents(s.sponsor.limit-sponsored(s)))),r}
}
export function pick(s:State,p:string,slot:number,id:string):Ev{
  const me=player(s,p),a=s.animals[id]
  if(!me||!Number.isInteger(slot)||slot<0||slot>=SQUAD)throw Error('That place doesn’t exist.')
  if(!a)throw Error('We can’t find that animal.')
  if(a.home!==undefined)throw Error(`${a.name} has just gone home.`)
  const o=owner(s,id);if(o)throw Error(o.id===p?`${a.name} is already in your squad.`:`${o.name} just picked ${a.name}.`)
  return{t:'pick',p,slot,a:id}
}
/** Places left empty overnight: starred animals first, then anyone waiting. Nobody has to come back to keep playing. */
export function refill(s:State,rnd:()=>number):Ev[]{
  const out:Ev[]=[];let left=free(s)
  for(const p of s.players)p.slots.forEach((x,slot)=>{if(x.a||!left.length)return;const star=p.stars.find(id=>left.some(a=>a.id===id)),a=star?s.animals[star]:left[Math.floor(rnd()*left.length)];left=left.filter(b=>b!==a);out.push({t:'pick',p:p.id,slot,a:a.id,auto:true})})
  return out
}
/** Chance that an animal finds a home on one day, at the pace its points stand for. */
export const chance=(a:Animal,day:number)=>1-Math.exp(-1/(7*worthOn(a,day)))
