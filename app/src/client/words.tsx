// One line a week for an animal: written by a team, checked by the rescuer, cheered by the league.
import {useMemo,useState} from 'preact/hooks'
import * as L from '../league.ts'
import type {Animal,State,Words} from '../league.ts'
import {why} from '../score.ts'
import {Face,many,rm,stageOf,useBusy,useSome} from './bits.tsx'
import type {Live} from './net.ts'
const Paw=()=><svg viewBox="0 0 28 28" width="20" aria-hidden="true" fill="currentColor"><ellipse cx="14" cy="18.5" rx="6" ry="5"/><circle cx="6" cy="12.6" r="2.4"/><circle cx="11" cy="8" r="2.5"/><circle cx="17" cy="8" r="2.5"/><circle cx="22" cy="12.6" r="2.4"/></svg>
function Cheer({s,l,me,live}:{s:State,l:Words,me:string|null,live:Live}){
  const [b,,run]=useBusy(),on=!!me&&l.cheers.includes(me),n=l.cheers.length
  return me&&me!==l.p&&!on&&!L.over(s)?<button class="cheerbtn" disabled={b} onClick={()=>run(()=>live.act({t:'cheer',line:l.id}))} aria-label={`Cheer for ${L.player(s,l.p)!.name}’s line`}><Paw/>{n||'Cheer'}</button>:n?<span class={'cheerbtn'+(on?' on':'')} aria-label={many(n,'cheer')}><Paw/>{n}</span>:null
}
/** On an animal's own sheet: its line, or a place to write one. */
export function Say({s,a,me,live}:{s:State,a:Animal,me:string|null,live:Live}){
  const [text,set]=useState(''),[sent,mark]=useState(''),[b,no,run]=useBusy(),l=L.lineFor(s,a.id),mine=me&&L.lines(s).find(l=>l.a===a.id&&l.p===me&&l.ok===undefined),g=stageOf(L.waitedDays(a,s.day)),slow=useMemo(()=>a.home===undefined&&!l?why(a.f,g).parts.find(p=>p.add>0):undefined,[a.id,g,!!l])
  if(l)return <div class="say"><blockquote>{l.text}</blockquote><div class="by"><span>{l.p===me?'You':L.player(s,l.p)!.name} wrote this for {a.name}. The rescuer agreed.</span><Cheer s={s} l={l} me={me} live={live}/></div></div>
  if(a.home!==undefined||!me)return null
  if(mine)return <div class="say"><blockquote>{mine.text}</blockquote><p class="fine">Waiting for the rescuer to say it’s right. Then everyone sees it.</p></div>
  const shut=L.lineNo(s,me,a.id);if(shut)return <div class="say"><h3>A line for {a.name}</h3><p class="lead2">{shut}</p></div>
  const n=text.trim().length
  return <form class="say" onSubmit={e=>{e.preventDefault();mark(text);run(()=>live.act({t:'line',a:a.id,text}))}}><h3><label for="say">Write a line for {a.name}</label></h3><p class="lead2">One friendly sentence a family would stop for.{slow&&<> What slows {a.name}’s home the most: <b>{slow.text.toLowerCase()}</b>.</>}</p>
    <textarea id="say" rows={2} maxLength={L.LINE.max} value={text} onInput={e=>set(e.currentTarget.value.replace(/\n/g,' '))} placeholder="What would you tell a friend?"/>{no&&text===sent&&<p class="no" role="alert">{no}</p>}<div class="row"><button class="plain" disabled={b||n<L.LINE.min}>Send to the rescuer</button><small>{L.LINE.max-text.length} left</small></div>
    <p class="fine">If the rescuer says it’s true, it goes on {a.name}’s page and {s.sponsor.name} adds {rm(s.sponsor.perLine??0)} to the pot (test). One a week for each team. No points.</p></form>
}
/** In the league: what everybody wrote, newest first, and one animal to write for next. */
export function Lines({s,me,live,open}:{s:State,me:string|null,live:Live,open:(id:string)=>void}){
  const all=L.lines(s).filter(l=>l.ok).reverse(),[some,more]=useSome(6),my=me?L.player(s,me):null,no=me?L.lineNo(s,me):'x',busy=new Set(L.lines(s).filter(l=>l.ok!==false).map(l=>l.a))
  const next=!no&&my?my.slots.flatMap(x=>x.a&&!busy.has(x.a)?[x.a]:[]).sort((a,b)=>L.mix(a,s.day)-L.mix(b,s.day))[0]:undefined,sent=me&&L.lines(s).find(l=>l.p===me&&l.ok===undefined)
  if(!all.length&&!my)return null
  return <><h3>Lines for the animals</h3>{next?<button class="writefor" onClick={()=>open(next)}><Face a={s.animals[next]}/><span><b>Write this week’s line for {s.animals[next].name}</b><small>One sentence. A true one adds {rm(s.sponsor.perLine??0)} to the pot (test).</small></span></button>:sent?<p class="lead2">Your line for {s.animals[sent.a].name} is with the rescuer.</p>:my&&!L.over(s)&&<p class="lead2">{no}</p>}
    <ul class="says">{all.slice(0,some).map(l=><li key={l.id}><button onClick={()=>open(l.a)} aria-label={`Open ${s.animals[l.a].name}`}><Face a={s.animals[l.a]}/></button><div><blockquote>{l.text}</blockquote><div class="by"><span>{l.p===me?'You':L.player(s,l.p)!.name}, for {s.animals[l.a].name}{s.animals[l.a].home!==undefined?', now home':''}</span><Cheer s={s} l={l} me={me} live={live}/></div></div></li>)}</ul>{more(all.length)}</>
}
/** On the rescuer's page: one tap each. */
export function Check({s,live}:{s:State,live:Live}){
  const [b,no,run]=useBusy(),wait=L.lines(s).filter(l=>l.ok===undefined),up=L.lines(s).filter(l=>l.ok).reverse(),[some,more]=useSome(6),tell=(l:Words,ok:boolean)=>run(()=>live.act({t:'said',line:l.id,ok}))
  if(!wait.length&&!up.length)return null
  return <section class="paper check">{wait.length>0&&<><h2>Is this true and kind?</h2><p class="lead2">Players wrote these for your animals. Nobody else sees a line until you say yes. No is fine too, and nobody is told off.</p><ul class="says">{wait.map(l=><li key={l.id}><Face a={s.animals[l.a]}/><div><blockquote>{l.text}</blockquote><div class="by"><span>{L.player(s,l.p)!.name}, for {s.animals[l.a].name}</span></div><div class="row"><button class="big" disabled={b} onClick={()=>tell(l,true)}>Yes, show it</button><button class="plain" disabled={b} onClick={()=>tell(l,false)}>No</button></div></div></li>)}</ul></>}
    {no&&<p class="no" role="alert">{no}</p>}{up.length>0&&<details><summary>{many(up.length,'line')} you said yes to</summary><ul class="says">{up.slice(0,some).map(l=><li key={l.id}><Face a={s.animals[l.a]}/><div><blockquote>{l.text}</blockquote><div class="by"><span>{L.player(s,l.p)!.name}, for {s.animals[l.a].name}</span><button class="link" disabled={b} onClick={()=>tell(l,false)}>Take it down</button></div></div></li>)}</ul>{more(up.length)}</details>}</section>
}
