// The optional choices: an opening squad, who steps in, and a small shared gift. Leaving any of them alone costs nothing.
import {useMemo,useState} from 'preact/hooks'
import * as L from '../league.ts'
import type {Animal,Player,State} from '../league.ts'
import {why} from '../score.ts'
import {Face,Sprite,Tag,facts,many,rm,stageOf,useBusy} from './bits.tsx'
import {AlbumCard} from './album.tsx'
import type {Live} from './net.ts'
type Act=(m:Record<string,unknown>,after?:()=>void)=>void
const names=(l:string[])=>l.length<3?l.join(' and '):l.slice(0,-1).join(', ')+' and '+l.at(-1)
export function Opening({s,my,act,busy}:{s:State,my:Player,act:Act,busy:boolean}){
  const o=L.openings(s,my);if(!o)return null
  return <div class="opening"><h2>Your opening eleven</h2><div class="three" role="group" aria-label="Opening squad">{([['dealt','As dealt'],['soon','Small tags'],['long','Big tags']] as [L.Way,string][]).map(([k,t])=>{const w=o[k].map(id=>L.worthOn(s.animals[id],s.day)).sort((a,b)=>a-b),show=[0,5,10].map(i=>s.animals[o[k][i]])
    return <button key={k} aria-pressed={my.way===k} disabled={busy} onClick={()=>my.way!==k&&act({t:'squad',way:k})}><span class="faces">{show.map(a=><Face key={a.id} a={a}/>)}</span><b>{t}</b><small>worth {w[0]} to {w[10]}</small></button>})}</div>
    <p class="lead2">A small number means a home is likely sooner. A big one takes longer and scores more. Then tap an animal to make it <b>captain</b>: its home scores double for you. Skip all this and you still play.</p></div>
}
/** Two animals step forward for a free place, each with the main reason for its number. */
export function StepIn({s,my,slot,act,busy,more}:{s:State,my:Player,slot:number,act:Act,busy:boolean,more?:()=>void}){
  const t=L.two(s,my,slot);if(!t)return null
  return <div class="stepin">{t.map((a,i)=><Offer key={a.id} s={s} a={a} soon={!i} busy={busy} take={()=>act({t:'pick',slot,a:a.id})}/>)}{more&&<button class="link" onClick={more}>See everyone who is waiting</button>}</div>
}
function Offer({s,a,soon,take,busy}:{s:State,a:Animal,soon:boolean,take:()=>void,busy:boolean}){
  const g=stageOf(L.waitedDays(a,s.day)),r=useMemo(()=>why(a.f,g).parts.find(p=>soon?p.add<0:p.add>0),[a.id,g])
  return <button class="offer" disabled={busy} onClick={take}><span class="pal"><Sprite a={a}/><Tag n={L.worthOn(a,s.day)}/></span><b>{a.name}</b><small>{facts(a)}</small><em>{soon?'Likely home sooner':'Harder to place'}</em>{r&&<small>{r.text} <b class={r.add>0?'up':'down'}>{r.add>0?'+':'−'}{Math.abs(r.add)}</b></small>}</button>
}
/** One small, finished thing the whole league can pay for together. */
export function Give({s,me,live,a}:{s:State,me:string,live:Live,a?:Animal}){
  const [b,no,run]=useBusy(),in_=L.toJab(s),left=L.JAB-in_,done=in_?0:L.jabs(s);let sum=0;const who:string[]=[]
  for(const r of s.receipts){if(r.kind!=='gift')continue;if(sum>=in_)break;sum+=r.rm;const n=r.p===me?'you':L.player(s,r.p!)!.name;if(!who.includes(n))who.push(n)}
  const sums=[...new Set([5,10,25].filter(x=>x<left).concat(left<=25?left:[]))].sort((x,y)=>x-y).slice(-3)
  return <div class="give"><div class="givetop"><Jab part={done?1:in_/L.JAB}/><p><b>{done?(done===1?'Vaccination paid for':`${done} vaccinations paid for`):`${rm(L.JAB)} pays for one vaccination`}</b><small>{in_?`${rm(in_)} so far, from ${names(who)}. ${rm(left)} to go.`:done?`Together. ${rm(L.JAB)} more pays for the next one.`:'Any animal still waiting could be next.'}</small></p></div>
    <div class="row">{sums.map(x=><button key={x} class="plain" disabled={b} onClick={()=>run(()=>live.act({t:'gift',rm:x,...(a&&{a:a.id})}))}>{x===left?`${rm(x)} finishes it`:rm(x)}</button>)}</div>{no&&<p class="no" role="alert">{no}</p>}<p class="fine">Only if you want to. It buys no points. Test payment, no real money.</p></div>
}
const Jab=({part}:{part:number})=><svg class="jab" viewBox="0 0 92 34" aria-hidden="true"><path d="M3 9v16M3 17h11M70 17h19" stroke="#12402F" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="14" y="6" width="56" height="22" rx="5" fill="#fff"/><rect class="fill" x="14" y="6" width={56*part} height="22" rx="5" fill="#FFC72E"/><path d="M28 6v7M42 6v7M56 6v7" stroke="#12402F" stroke-width="2.4"/><rect x="14" y="6" width="56" height="22" rx="5" fill="none" stroke="#12402F" stroke-width="4"/></svg>
/** The last page of a season: who won, who found a home, and where the money is. */
export function Final({s,my,again,album}:{s:State,my:Player|null,again:()=>void,album:()=>void}){
  const top=L.table(s).filter(p=>p.points===L.table(s)[0].points),won=!!my&&top.includes(my),homes=s.receipts.filter(r=>r.kind==='home'&&!r.undone),mine=my?homes.filter(r=>r.p===my.id):[],set=L.ready(s),later=L.sponsored(s)-set
  return <div class="block final"><h2>{won?(top.length>1?'You share first place':'You won the season'):`${names(top.map(p=>p.name))} won the season`}</h2><p class="lead2">{won?`${many(my!.points,'point')} for ${my!.name}.`:my?`${top[0].points} points. You finished ${['1st','2nd','3rd','4th','5th','6th'][L.place(s,my.id)-1]} with ${my.points}.`:`${top[0].points} points.`}</p>
    <p class="count"><strong>{homes.length}</strong> animals found a home{my?`, ${mine.length} of them from your squad.`:'.'}</p>{mine.length>0&&<div class="faces">{mine.slice(0,9).map(r=><Face key={r.id} a={s.animals[r.a!]}/>)}</div>}
    <p>{rm(set)} is ready for the shelters.{later>0&&` ${rm(later)} more follows ${L.HOLD} days after each home, unless an animal comes back.`}{L.jabs(s)>0&&` Gifts paid for ${many(L.jabs(s),'vaccination')}.`}</p>{my&&<AlbumCard s={s} me={my.id} open={album}/>}<div class="row"><button class="big" onClick={again}>Start a new season</button></div><p class="fine">Test money. In a real league the shelters would be paid.</p></div>
}
/** What shows on the squad page after somebody went home: who steps in, then the gift. */
export function AfterHome({s,my,live,act,busy,more}:{s:State,my:Player,live:Live,act:Act,busy:boolean,more:(slot:number)=>void}){
  const [hid,hide]=useState(''),slot=my.slots.findIndex(x=>!x.a),gone=slot<0?null:my.slots[slot].was,recent=s.receipts.filter(r=>r.kind==='home'&&!r.undone&&r.p&&s.day-r.day<7),r=recent.find(r=>r.p===my.id&&s.day-r.day<2)??recent[0],a=r?.a?s.animals[r.a]:null,over=L.over(s)
  const gave=r?s.receipts.find(g=>g.kind==='gift'&&g.a===r.a&&g.p===my.id):null
  return <>{slot>=0&&!over&&<div class="block"><h2>{gone?`${s.animals[gone].name} is home. Who’s next?`:'You have a free place'}</h2><StepIn s={s} my={my} slot={slot} act={act} busy={busy} more={()=>more(slot)}/><p class="fine">Can’t choose? Someone steps in overnight.</p></div>}
    {a&&r&&hid!==r.id&&!over&&slot<0&&<div class="block gifted"><button class="x" aria-label="Hide" onClick={()=>hide(r.id)}><svg viewBox="0 0 20 20" width="18"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>
      <h2>{gave?`Thank you, from ${a.name}’s old kennel`:`Glad ${a.name} is home?`}</h2><p class="lead2">{gave?`${rm(gave.rm)} in ${a.name}’s name went towards the next vaccination.`:'Help the next animal get ready, together with your league.'}</p>{!gave&&<Give s={s} me={my.id} live={live} a={a}/>}</div>}</>
}
