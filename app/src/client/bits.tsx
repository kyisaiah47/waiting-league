import {useEffect,useMemo,useRef,useState} from 'preact/hooks'
import type {ComponentChildren as Kids} from 'preact'
import {worthOn,waitedDays,holder,owner,player,captain} from '../league.ts'
import type {Animal,State} from '../league.ts'
import spots from './spots.json'
import {ageText,stageOf,why} from '../score.ts'
export const rm=(x:number)=>'RM'+(Number.isInteger(x)?x:x.toFixed(2))
export const many=(n:number,one:string,more=one+'s')=>`${n} ${n===1?one:more}`
export const Sprite=({a,size}:{a:{sprite:number,flip?:boolean,name?:string},size?:string})=><img class={'sprite'+(a.flip?' flip':'')} src={`${BASE}/art/s/${a.sprite}.webp`} alt="" draggable={false} style={size?{height:size}:undefined} loading="lazy"/>
/** Where the tag hangs on this animal, in percent of its picture. Read from the animal's own neck. */
export const neck=(a:{sprite:number,flip?:boolean})=>{const [x,y]=spots[a.sprite];return{left:(a.flip?100-x:x)+'%',top:y+'%'}}
/** Where the animal itself is inside its picture: its middle and its width, in percent. */
export const box=(a:{sprite:number,flip?:boolean})=>{const [,,,,,l,r]=spots[a.sprite],m=(l+r)/2;return{mid:a.flip?100-m:m,wide:r-l}}
/** The middle and half width of the face, in percent of the picture's width. */
export const faceAt=(a:{sprite:number,flip?:boolean})=>{const [,,x,,r]=spots[a.sprite];return{x:a.flip?100-x/3.8:x/3.8,r:r/3.8*.85}}
/** Just the face, for small round pictures. The picture is 380 by 400. */
export const Face=({a}:{a:{sprite:number,flip?:boolean}})=>{const [,,x,y,r]=spots[a.sprite],z=50/r;return <i class={'face'+(a.flip?' flip':'')}><img src={`${BASE}/art/s/${a.sprite}.webp`} alt="" draggable={false} loading="lazy" style={{width:380*z+'%',left:50-x*z+'%',top:50-y*z+'%'}}/></i>}
export const Tag=({n,soft}:{n:number,soft?:boolean})=><span class={'tag'+(soft?' soft':'')}><b>{n}</b></span>
export const kind=(a:Animal)=>a.f[0]?(a.f[1]<8?'puppy':'dog'):(a.f[1]<8?'kitten':'cat')
export const facts=(a:Animal)=>`${a.f[4]?'Female':'Male'} ${kind(a)}, ${ageText(a.f[1])}`
export const waitText=(d:number)=>d===0?'Listed today':d<14?`Waiting ${many(d,'day')}`:`Waiting ${Math.floor(d/7)} weeks`
export function Sheet({close,label,children,wide}:{close:()=>void,label:string,children:Kids,wide?:boolean}){
  const r=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const d=r.current!,back=document.activeElement as HTMLElement|null;d.showModal();d.scrollTop=0;return()=>{d.close();back?.focus?.({preventScroll:true})}},[])
  return <dialog ref={r} class={'sheet'+(wide?' wide':'')} aria-label={label} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===r.current)close()}}><div class="sheet-in"><button class="x" onClick={close} aria-label="Close"><svg viewBox="0 0 20 20" width="20"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>{children}</div></dialog>
}
/** The phone's Back button closes an open sheet instead of leaving the league. */
let ours=0,skip=false
addEventListener('popstate',()=>{skip=ours>0;if(skip)ours--})
export function useBack(open:boolean,close:()=>void){
  const now=useRef(close);now.current=close
  useEffect(()=>{if(!open)return
    history.pushState({sheet:1},'',location.href)
    const f=()=>{if(!skip)now.current()}
    addEventListener('popstate',f)
    return()=>{removeEventListener('popstate',f);if(history.state?.sheet){ours++;history.back()}}
  },[open])
}
/** The points, taken apart. Each line is a real amount from the model and together they make the total. */
export function Reasons({f,stage,name,what}:{f:number[],stage:number,name:string,what:string}){
  const w=useMemo(()=>why(f,stage),[f.join(),stage]),top=w.parts.slice(0,4),rest=w.parts.slice(4).reduce((t,p)=>t+p.add,0)
  const when=['in their first week','after a week of waiting','after a month of waiting'][stage],pack=f[0]?'dogs':'cats'
  return <div class="reasons">
    <p class="pace">{w.total===1?<>{pack[0].toUpperCase()+pack.slice(1)} like {name} find homes quickly {when}, about one a week for each one waiting.</>:<>With {w.total} {pack} like {name} waiting, about one goes home each week {when}.</>} So {name} is worth <b>{many(w.total,'point')}</b>.</p>
    <ol class="sum"><li><span>A typical {what}</span><b>{w.start}</b></li>{top.map(p=><li key={p.text}><span>{p.text}</span><b class={p.add>0?'up':'down'}>{p.add>0?'+':'−'}{Math.abs(p.add)}</b></li>)}{rest!==0&&<li><span>Smaller things together</span><b>{rest>0?'+':'−'}{Math.abs(rest)}</b></li>}<li class="total"><span>{name[0].toUpperCase()+name.slice(1)}</span><Tag n={w.total}/></li></ol>
    <p class="fine">A plus means that homes took longer to find for animals like this. Each amount depends on the whole animal, so one fact can add here and take off for another. Learned from 14,993 past listings on PetFinder.my. It shows what happened before, not what an animal deserves.</p>
  </div>
}
export function AnimalTop({a,day,s}:{a:Animal,day:number,s:State}){
  const o=owner(s,a.id)
  return <header class="who"><Sprite a={a}/><div><h2>{a.name}</h2><p>{facts(a)} when listed</p><p>{a.home!==undefined?`Went home on day ${a.home}`:waitText(waitedDays(a,day))} at {s.shelters[a.shelter]}</p>{o&&<p class="fine">{captain(o)===a.id?'Captain of':'In'} {o.name}’s squad</p>}</div></header>
}
export const Line=({n,s,me,open}:{n:State['news'][number],s:State,me:string|null,open:(id:string)=>void})=>{
  const a=n.a?s.animals[n.a]:null,p=n.p?player(s,n.p):null,mine=!!n.p&&n.p===me,team=mine?'your squad':p?.name
  const [head,sub]=n.k==='home'?[`${a!.name} went home`,p?(n.x2?`Captain! ${many(n.pts!,'point')} doubled for ${team}`:`${many(n.pts!,'point')} for ${team}`):'Not in a squad that day. Still good news.']
    :n.k==='worth'?[`${a!.name} is worth ${n.pts} now`,`Still waiting, in ${team}`]
    :n.k==='back'?[`${a!.name} is waiting again`,p?`${many(n.pts!*(n.x2?2:1),'point')} and ${rm(n.rm!)} handed back`:'Back on the waiting board']
    :n.k==='mistake'?[`${a!.name} is still waiting`,'That was marked by mistake. Points and money are undone.']
    :n.k==='new'?[`${a!.name} just got listed`,`Worth ${worthOn(a!,s.day)}, open to every squad`]
    :n.k==='pick'?[`${a!.name} joined ${team}`,'Stepped in for an animal that went home']
    :n.k==='gift'?[`${mine?'You':p!.name} gave ${rm(n.rm!)}`,a?`In ${a.name}’s name, towards a vaccination (test)`:'Towards a vaccination (test)']
    :n.k==='line'?[`${a!.name} has a line now`,`${mine?'You':p!.name} wrote it${n.rm?`. ${rm(n.rm)} for the pot (test)`:''}`]
    :n.k==='jab'?['One vaccination paid for',`Number ${n.pts} from this league. ${mine?'You':p!.name} finished it (test)`]:[`${p!.name} joined the league`,'With a squad of 11']
  return <li class={'line '+n.k+(mine?' mine':'')}><button disabled={!a} onClick={()=>a&&open(a.id)}>{a?<Face a={a}/>:<i class={'mark '+n.k}>{n.k==='gift'||n.k==='jab'?'RM':p?.name.slice(0,1)}</i>}<span><b>{head}</b><small>{sub}</small></span>{n.k==='home'&&p&&<Tag n={n.pts!*(n.x2?2:1)}/>}<time>{n.day===s.day?'Today':n.day===s.day-1?'Yesterday':`Day ${n.day}`}</time></button></li>
}
export const useWide=()=>{const q='(min-width:940px)',[w,set]=useState(matchMedia(q).matches);useEffect(()=>{const m=matchMedia(q),f=()=>set(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);return w}
export const useBusy=():[boolean,string,(f:()=>Promise<any>)=>Promise<boolean>,(s:string)=>void]=>{const [b,set]=useState(false),[no,say]=useState('');return[b,no,async f=>{set(true);say('');try{await f();return true}catch(e){say((e as Error).message);return false}finally{set(false)}},say]}
/** A long list, twelve at a time. */
export const useSome=(step=12):[number,(all:number)=>Kids]=>{const [n,set]=useState(step);return[n,all=>all>n&&<button class="link" onClick={()=>set(n+3*step)}>Show more ({all-n})</button>]}
export {holder,stageOf}
