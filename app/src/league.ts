// The rules of the league. Pure functions: the server decides, then server and every page apply the same events.
import {stageOf} from './score.ts'
export const SQUAD=11,MAX_TEAMS=6,SEASON=98
export type Hold={p:string,from:number,to?:number}
export type Animal={id:string,name:string,look:string,sprite:number,flip?:boolean,f:number[],waited:number,from:number,shelter:number,worth:number[],home?:number,holds:Hold[],typed?:boolean,meets?:string[],guests?:number}
export type Slot={a:string|null,was?:string}
/** `since`, `dealt` and `extra` are for choosing the opening squad; `caps` says who wore the captain's armband on which days. */
export type Player={id:string,name:string,bot?:boolean,points:number,homes:number,slots:Slot[],stars:string[],since?:number,dealt?:string[],extra?:string[],way?:Way,caps?:{a:string,from:number,to?:number}[],album?:{day:number,a?:string,words?:string}}
export type Way='dealt'|'soon'|'long'
export type Receipt={id:string,kind:'home'|'gift'|'album'|'line',a?:string,name?:string,p?:string,pts:number,rm:number,full?:number,x2?:boolean,day:number,undone?:'back'|'mistake',on?:number,paid?:number,line?:string}
export type News={n:number,day:number,k:'home'|'worth'|'back'|'mistake'|'join'|'new'|'gift'|'pick'|'jab'|'line',a?:string,p?:string,pts?:number,rm?:number,x2?:boolean}
/** One sentence a team wrote for an animal. Nobody but the rescuer sees it until `ok`. */
export type Words={id:string,a:string,p:string,text:string,day:number,ok?:boolean,cheers:string[]}
export type Sponsor={name:string,perPoint:number,limit:number,perLine?:number}
export type State={code:string,name:string,host:string,solo:boolean,day:number,sponsor:Sponsor,shelters:string[],animals:Record<string,Animal>,players:Player[],receipts:Receipt[],news:News[],n:number,lines?:Words[]}
export type Ev=
 |{t:'open',code:string,name:string,host:string,solo:boolean,sponsor:Sponsor,shelters:string[],animals:Animal[]}
 |{t:'join',id:string,name:string,bot?:boolean,squad:string[],extra?:string[]}
 |{t:'squad',p:string,way:Way,squad:string[]}
 |{t:'cap',p:string,a:string}
 |{t:'pick',p:string,slot:number,a:string,auto?:boolean}
 |{t:'star',p:string,a:string,on:boolean}
 |{t:'day'}
 |{t:'home',a:string,day:number,p:string|null,pts:number,rm:number,full:number,x2?:boolean,r:string}
 |{t:'back',a:string,why:'back'|'mistake'}
 |{t:'new',animal:Animal}
 |{t:'meet',a:string,p:string|null}
 |{t:'gift',p:string,rm:number,r:string,a?:string}
 |{t:'line',id:string,p:string,a:string,text:string}
 |{t:'said',id:string,ok:boolean,rm:number,r:string}
 |{t:'cheer',id:string,p:string}
 |{t:'album',p:string,paid:number,rm:number,r:string}
 |{t:'cover',p:string,a:string,words:string}
export const waitedDays=(a:Animal,day:number)=>a.waited+day-a.from
export const worthOn=(a:Animal,day:number)=>a.worth[stageOf(waitedDays(a,day))]
export const player=(s:State,id:string)=>s.players.find(p=>p.id===id)
/** Whose squad an animal is in right now. */
export const owner=(s:State,a:string)=>s.players.find(p=>p.slots.some(x=>x.a===a))
/** Whose squad it counted for on a given day. */
export const holder=(a:Animal,day:number)=>a.holds.find(h=>h.from<=day&&(h.to===undefined||h.to>=day))?.p??null
export const sponsored=(s:State)=>s.receipts.reduce((t,r)=>t+(ofSponsor(r)&&!r.undone?r.rm:0),0)
const ofSponsor=(r:Receipt)=>r.kind==='home'||r.kind==='line'
/** Sponsor money waits 14 days before a shelter can be paid, in case the animal comes back or the home was never real.
 *  The wait starts on the day it was marked, so a backdated home can't skip it. */
export const HOLD=14,HOMES_A_DAY=10
export const holdLeft=(s:State,r:Receipt)=>Math.max(0,HOLD-(s.day-(r.on??r.day)))
export const ready=(s:State)=>s.receipts.reduce((t,r)=>t+(ofSponsor(r)&&!r.undone&&!holdLeft(s,r)?r.rm:0),0)
export const gifts=(s:State)=>s.receipts.reduce((t,r)=>t+(r.kind==='gift'?r.rm:0),0)
/** League members who asked to meet an animal, each team once. Taps from a shared link can be faked, so they are kept apart in `guests` and move nothing. Neither touches points. */
export const asked=(a:Animal)=>a.meets?.length??0
export const albums=(s:State)=>s.receipts.reduce((t,r)=>t+(r.kind==='album'?r.rm:0),0)
export const pot=(s:State)=>sponsored(s)+gifts(s)+albums(s)
/** The season album: what a player pays, what the bank keeps, and the rest, which all goes to the shelters. */
export const ALBUM={rm:10,fee:.1}
/** One line a team a week, and three tries. The sponsor pays a little for a line the rescuer says is true. */
export const LINE={min:12,max:90,week:7,tries:3,rm:2}
export const lines=(s:State)=>s.lines??[]
export const lineFor=(s:State,a:string)=>lines(s).find(l=>l.a===a&&l.ok)
/** Why this team can't write a line now, or ''. */
export const lineNo=(s:State,p:string,a?:string)=>{const mine=lines(s).filter(l=>l.p===p&&s.day-l.day<LINE.week),x=mine.find(l=>l.ok!==false)
  return over(s)?'This season is over.':x?`Your next line opens on day ${x.day+LINE.week}.`:mine.length>=LINE.tries?'That’s enough tries for this week.':a&&lines(s).some(l=>l.a===a&&l.ok!==false)?`${s.animals[a].name} already has a line${lineFor(s,a)?'':' waiting for the rescuer'}.`:''}
export const table=(s:State)=>[...s.players].sort((a,b)=>b.points-a.points||b.homes-a.homes||a.name.localeCompare(b.name))
export const place=(s:State,id:string)=>1+s.players.filter(p=>p.points>player(s,id)!.points).length
export const free=(s:State)=>{const held=new Set(s.players.flatMap(p=>p.slots.map(x=>x.a)));return Object.values(s.animals).filter(a=>a.home===undefined&&!held.has(a.id))}
export const over=(s:State)=>s.day>=SEASON
/** One small shared goal at a time. RM50 is what SPCA Selangor lists for one vaccination. */
export const JAB=50
export const jabs=(s:State)=>Math.floor(gifts(s)/JAB)
export const toJab=(s:State)=>gifts(s)%JAB
export const captain=(p:Player)=>p.caps?.find(c=>c.to===undefined)?.a??null
const capOn=(p:Player,a:string,day:number)=>!!p.caps?.some(c=>c.a===a&&c.from<=day&&(c.to===undefined||c.to>=day))
/** The same shuffle for everybody on one day: it never looks at points, waiting time or anything in the listing. */
export const mix=(id:string,day:number,salt='')=>{let h=day*7919+17;for(const c of id+salt)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return h>>>0}
const cents=(x:number)=>Math.round(x*100)/100
const starts=(day:number)=>day===1?1:day+1          // opening day counts at once, later signings count from tomorrow
export function apply(s:State|null,e:Ev):State{
  if(e.t==='open')return{code:e.code,name:e.name,host:e.host,solo:e.solo,day:1,sponsor:e.sponsor,shelters:e.shelters,animals:Object.fromEntries(e.animals.map(a=>[a.id,a])),players:[],receipts:[],news:[],n:0}
  s=structuredClone(s!)
  const news=(x:Omit<News,'n'|'day'>)=>{s!.news.unshift({n:++s!.n,day:s!.day,...x});s!.news.length=Math.min(s!.news.length,80)}
  const noCap=(p:Player,to:number)=>{p.caps=(p.caps??[]).filter(c=>c.to!==undefined||c.from<=to).map(c=>c.to===undefined?{...c,to}:c)}
  const letGo=(id:string,to:number)=>{const h=s!.animals[id].holds.find(h=>h.to===undefined);if(h){if(h.from>to)s!.animals[id].holds.splice(s!.animals[id].holds.indexOf(h),1);else h.to=to}}
  switch(e.t){
    case'join':s.players.push({id:e.id,name:e.name,bot:e.bot,points:0,homes:0,slots:e.squad.map(a=>({a})),stars:[],since:s.day,dealt:e.squad,extra:e.extra,way:'dealt'});for(const a of e.squad)s.animals[a].holds.push({p:e.id,from:starts(s.day)});if(!e.bot)news({k:'join',p:e.id});break
    case'squad':{const p=player(s,e.p)!;for(const x of p.slots)if(x.a)letGo(x.a,starts(s.day)-1);noCap(p,starts(s.day)-1);p.slots=e.squad.map(a=>({a}));p.way=e.way;for(const a of e.squad)s.animals[a].holds.push({p:e.p,from:starts(s.day)});p.stars=p.stars.filter(a=>!e.squad.includes(a));break}
    case'cap':{const p=player(s,e.p)!;noCap(p,starts(s.day)-1);p.caps!.push({a:e.a,from:starts(s.day)});break}
    case'pick':{const p=player(s,e.p)!,slot=p.slots[e.slot];if(slot.a){if(captain(p)===slot.a)noCap(p,s.day);letGo(slot.a,s.day)}p.slots[e.slot]={a:e.a};s.animals[e.a].holds.push({p:e.p,from:starts(s.day)});p.stars=p.stars.filter(x=>x!==e.a);if(e.auto)news({k:'pick',a:e.a,p:e.p});break}
    case'star':{const p=player(s,e.p)!;p.stars=e.on?[...p.stars.filter(x=>x!==e.a),e.a]:p.stars.filter(x=>x!==e.a);break}
    case'day':{const b=s.day++;for(const p of s.players){delete p.dealt;delete p.extra}for(const p of s.players)for(const x of p.slots){const a=x.a&&s.animals[x.a];if(a&&worthOn(a,b)!==worthOn(a,s.day))news({k:'worth',a:a.id,p:p.id,pts:worthOn(a,s.day)})}break}
    case'home':{const a=s.animals[e.a];a.home=e.day;letGo(a.id,e.day);for(const p of s.players){if(captain(p)===a.id)noCap(p,e.day);for(const x of p.slots)if(x.a===a.id){x.a=null;x.was=a.id}p.stars=p.stars.filter(x=>x!==a.id)}
      const p=e.p&&player(s,e.p);if(p){p.points+=e.pts*(e.x2?2:1);p.homes++}
      s.receipts.unshift({id:e.r,kind:'home',a:a.id,p:e.p??undefined,pts:p?e.pts:0,rm:e.rm,full:e.full,...(e.x2&&{x2:true}),day:e.day,...(s.day!==e.day&&{on:s.day})});news({k:'home',a:a.id,p:e.p??undefined,pts:e.pts,rm:e.rm,...(e.x2&&{x2:true})});break}
    case'back':{const a=s.animals[e.a],r=s.receipts.find(r=>r.kind==='home'&&r.a===a.id&&!r.undone)!;r.undone=e.why;const p=r.p&&player(s,r.p);if(p){p.points-=r.pts*(r.x2?2:1);p.homes--}
      delete a.home;if(e.why==='back'){a.waited+=r.day-a.from;a.from=s.day}   // the weeks already waited and the people who asked to meet it still count
      for(const q of s.players)for(const x of q.slots)if(!x.a&&x.was===a.id){x.was=undefined;if(e.why==='mistake'){x.a=a.id;a.holds.push({p:q.id,from:Math.min(s.day,r.day)});if(r.x2&&!captain(q))q.caps!.push({a:a.id,from:Math.min(s.day,r.day)})}}
      news({k:e.why,a:a.id,p:r.p,pts:r.pts,rm:r.rm,...(r.x2&&{x2:true})});break}
    case'new':s.animals[e.animal.id]=e.animal;if(e.animal.typed)news({k:'new',a:e.animal.id});break
    case'meet':{const a=s.animals[e.a];if(!e.p)a.guests=(a.guests??0)+1;else if(!a.meets?.includes(e.p))a.meets=[...a.meets??[],e.p];break}
    case'gift':{const b=jabs(s);s.receipts.unshift({id:e.r,kind:'gift',p:e.p,pts:0,rm:e.rm,day:s.day,...(e.a&&{a:e.a})});news({k:'gift',p:e.p,rm:e.rm,...(e.a&&{a:e.a})});if(jabs(s)>b)news({k:'jab',p:e.p,pts:jabs(s)});break}
    case'line':(s.lines??=[]).push({id:e.id,a:e.a,p:e.p,text:e.text,day:s.day,cheers:[]});break
    case'said':{const l=s.lines!.find(l=>l.id===e.id)!,old=s.receipts.find(r=>r.line===l.id&&!r.undone);l.ok=e.ok
      if(e.ok){s.receipts.unshift({id:e.r,kind:'line',a:l.a,p:l.p,pts:0,rm:e.rm,day:s.day,line:l.id});news({k:'line',a:l.a,p:l.p,rm:e.rm})}
      else{if(old)old.undone='mistake';s.news=s.news.filter(n=>!(n.k==='line'&&n.a===l.a&&n.p===l.p))}break}
    case'cheer':{const l=s.lines!.find(l=>l.id===e.id)!;if(!l.cheers.includes(e.p))l.cheers.push(e.p);break}
    case'album':player(s,e.p)!.album={day:s.day};s.receipts.unshift({id:e.r,kind:'album',p:e.p,pts:0,rm:e.rm,paid:e.paid,day:s.day});break
    case'cover':{const b=player(s,e.p)!.album!;b.a=e.a;b.words=e.words;break}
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
  const p=holder(a,day),pts=worthOn(a,day),full=p?cents(pts*s.sponsor.perPoint):0,x2=!!p&&capOn(player(s,p)!,id,day)   // the armband doubles league points, never money
  return{t:'home',a:id,day,p,pts,full,rm:Math.min(full,Math.max(0,cents(s.sponsor.limit-sponsored(s)))),...(x2&&{x2}),r}
}
export function pick(s:State,p:string,slot:number,id:string):Ev{
  const me=player(s,p),a=s.animals[id]
  if(!me||!Number.isInteger(slot)||slot<0||slot>=SQUAD)throw Error('That place doesn’t exist.')
  if(!a)throw Error('We can’t find that animal.')
  if(a.home!==undefined)throw Error(`${a.name} has just gone home.`)
  const o=owner(s,id);if(o)throw Error(o.id===p?`${a.name} is already in your squad.`:`${o.name} just picked ${a.name}.`)
  return{t:'pick',p,slot,a:id}
}
/** The opening squad can be swapped for one with small numbers or one with big numbers, only on the day a team joins.
 *  Both come from 22 animals drawn at random, so every waiting animal has the same chance to be offered. */
export function openings(s:State,p:Player):Record<Way,string[]>|null{
  if(p.since!==s.day||!p.dealt||!p.extra||p.homes||p.slots.some(x=>!x.a||x.was))return null
  const mine=new Set(p.slots.map(x=>x.a)),ok=new Set([...free(s).map(a=>a.id),...mine as Set<string>]),spare=[...ok].filter(a=>!p.dealt!.includes(a)&&!p.extra!.includes(a)).sort((a,b)=>mix(a,s.day)-mix(b,s.day))
  const fill=(l:string[],n:number)=>{const k=l.filter(a=>ok.has(a));while(k.length<n&&spare.length)k.push(spare.shift()!);return k}
  const dealt=fill(p.dealt,SQUAD),two=fill(p.extra,2*SQUAD).sort((a,b)=>worthOn(s.animals[a],s.day)-worthOn(s.animals[b],s.day)||mix(a,s.day)-mix(b,s.day))
  return dealt.length<SQUAD||two.length<2*SQUAD?null:{dealt,soon:two.slice(0,SQUAD),long:two.slice(SQUAD)}
}
export function squad(s:State,p:string,way:Way):Ev{
  const o=openings(s,player(s,p)!);if(!o||!Object.hasOwn(o,way))throw Error('The opening squad can only change on your first day.')
  return{t:'squad',p,way,squad:o[way]}
}
export function cap(s:State,p:string,a:string):Ev{
  if(!player(s,p)?.slots.some(x=>x.a===a))throw Error('Your captain has to be in your squad.')
  if(captain(player(s,p)!)===a)throw Error(`${s.animals[a].name} is already your captain.`)
  return{t:'cap',p,a}
}
/** Two animals step forward for a free place: one from the half with smaller numbers, one from the half with bigger ones. */
export function two(s:State,p:Player,slot:number):[Animal,Animal]|null{
  let f=free(s);const salt=p.id+slot
  p.slots.forEach((x,i)=>{if(i<slot&&!x.a){const t=pair(f,s.day,p.id+i);if(t)f=f.filter(a=>!t.includes(a))}})
  return pair(f,s.day,salt)
}
function pair(f:Animal[],day:number,salt:string):[Animal,Animal]|null{
  if(f.length<2)return null
  const by=f.map(a=>({a,w:worthOn(a,day),h:mix(a.id,day,salt)})).sort((x,y)=>x.w-y.w||x.h-y.h),m=by.length>>1,top=(l:typeof by)=>l.reduce((b,x)=>x.h<b.h?x:b).a
  return[top(by.slice(0,m)),top(by.slice(m))]
}
/** A squad with no captain gets one overnight, so doing nothing costs nothing. */
export const armbands=(s:State,rnd:()=>number):Ev[]=>s.players.flatMap(p=>{const l=p.slots.filter(x=>x.a);return captain(p)||!l.length?[]:[{t:'cap',p:p.id,a:l[Math.floor(rnd()*l.length)].a!} as Ev]})
/** Places left empty overnight: starred animals first, then anyone waiting. Nobody has to come back to keep playing. */
export function refill(s:State,rnd:()=>number):Ev[]{
  const out:Ev[]=[];let left=free(s)
  for(const p of s.players)p.slots.forEach((x,slot)=>{if(x.a||!left.length)return;const star=p.stars.find(id=>left.some(a=>a.id===id)),a=star?s.animals[star]:left[Math.floor(rnd()*left.length)];left=left.filter(b=>b!==a);out.push({t:'pick',p:p.id,slot,a:a.id,auto:true})})
  return out
}
/** Chance that an animal finds a home on one day, at the pace its points stand for. */
export const chance=(a:Animal,day:number)=>1-Math.exp(-1/(7*worthOn(a,day)))

const plain=(x:string)=>x.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
/** A team's line for a waiting animal. `text` is already cleaned. */
export function line(s:State,p:string,a:string,text:string,id:string):Ev{
  const x=s.animals[a];if(!x||x.home!==undefined)throw Error('That animal isn’t waiting any more.')
  const no=lineNo(s,p,a);if(no)throw Error(no)
  if(new Set(text.toLowerCase().match(/\p{L}{2,}/gu)??[]).size<3)throw Error('Please write a few real words.')
  if(lines(s).some(l=>plain(l.text)===plain(text)))throw Error('Someone already wrote that line. Try your own words.')
  return{t:'line',id,p,a,text}
}
/** The rescuer says whether a line is true and kind. Yes pays once. No later takes it back. */
export function said(s:State,id:string,ok:boolean,r:string):Ev[]{
  const l=lines(s).find(l=>l.id===id);if(!l)throw Error('We can’t find that line.')
  if(l.ok===ok||(l.ok===false&&ok))throw Error('That line is already answered.')
  return[{t:'said',id,ok,rm:ok?Math.min(s.sponsor.perLine??0,Math.max(0,cents(s.sponsor.limit-sponsored(s)))):0,r}]
}
export function cheer(s:State,id:string,p:string):Ev[]{
  const l=lines(s).find(l=>l.id===id&&l.ok);if(!l)throw Error('That line isn’t up any more.')
  if(l.p===p)throw Error('That one is yours. Cheer for someone else’s.')
  return l.cheers.includes(p)?[]:[{t:'cheer',id,p}]
}
export function album(s:State,p:string,r:string):Ev{
  if(player(s,p)!.album)throw Error('You already have this album.')
  return{t:'album',p,paid:ALBUM.rm,rm:cents(ALBUM.rm-ALBUM.fee),r}
}
