import {useEffect,useMemo,useState} from 'preact/hooks'
import * as L from '../league.ts'
import type {Animal,State} from '../league.ts'
import {useLive} from './net.ts'
import type {Live} from './net.ts'
import {Face,Reasons,Sheet,Sprite,Tag,facts,many,rm,useBack,useBusy,useSome,waitText} from './bits.tsx'
import {Check} from './words.tsx'
import {worth} from '../score.ts'
import {clean,nameNo} from '../names.ts'
export function Rescuer({code}:{code:string}){
  const key=location.hash.slice(1),live=useLive(code,key),[ask,setAsk]=useState<{a:Animal,k:'home'|'back'}|null>(null),[add,setAdd]=useState(false),[find,setFind]=useState(''),[done,setDone]=useState(''),[some,more]=useSome(),[some2,more2]=useSome()
  useBack(!!ask||add,()=>{setAsk(null);setAdd(false)})
  useEffect(()=>{if(!done)return;const t=setTimeout(()=>setDone(''),7000);return()=>clearTimeout(t)},[done])
  useEffect(()=>{const f=()=>location.reload();addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
  const v=live?.v,s=v?.s
  if(v?.gone||(s&&!v!.rescuer))return <main class="lost"><section class="paper"><h2>Rescuer’s page</h2><p>{v!.gone||'This link isn’t complete. Ask the person who started the league to send it again.'}</p></section></main>
  if(!live||!s)return <main class="lost"><p class="loading">Opening your page…</p></main>
  const q=find.trim().toLowerCase(),all=Object.values(s.animals).filter(a=>!q||a.name.toLowerCase().includes(q)),wait=all.filter(a=>a.home===undefined).sort((a,b)=>L.asked(b)-L.asked(a)||a.name.localeCompare(b.name)),home=all.filter(a=>a.home!==undefined).sort((a,b)=>b.home!-a.home!)
  return <main class="desk"><header><h1>Rescuer’s page</h1><p>Tell the league when an animal goes home. You can do it whenever you have a minute. The points and money are the same if you do it next week.</p><div class="row"><button class="big" onClick={()=>setAdd(true)}>List a new animal</button></div></header>{done&&<p class="yes" key={done} role="status">{done}</p>}
    <Check s={s} live={live}/>
    <section class="paper"><label for="find">Find an animal</label><input id="find" type="search" value={find} onInput={e=>setFind(e.currentTarget.value)} placeholder="Name" autocomplete="off"/>
      <h2>Waiting</h2><ul class="rows">{wait.slice(0,some).map(a=><li key={a.id}><Face a={a}/><span><b>{a.name}</b><small>{facts(a)} when listed. {waitText(L.waitedDays(a,s.day))}.</small>{L.asked(a)>0&&<small class="asked">{many(L.asked(a),'person','people')} asked to meet {a.name}</small>}{!!a.guests&&<small>{many(a.guests,'tap','taps')} from a shared link, not checked</small>}</span><button class="plain" aria-label={`${a.name} went home`} onClick={()=>setAsk({a,k:'home'})}>Went home</button></li>)}</ul>{more(wait.length)}{!wait.length&&<p class="empty">No animal with that name is waiting.</p>}
      {home.length>0&&<><h2>Went home</h2><ul class="rows">{home.slice(0,some2).map(a=><li key={a.id}><Face a={a}/><span><b>{a.name}</b><small>Home since day {a.home}</small></span><button class="plain" aria-label={`Change ${a.name}`} onClick={()=>setAsk({a,k:'back'})}>Change</button></li>)}</ul>{more2(home.length)}</>}
      <p class="made">Practice league. These animals and shelters are made up, and no real money moves.</p></section>
    {!v!.up&&<p class="offline" role="status">Connection lost. Trying again…</p>}
    {ask&&<Ask key={ask.a.id} {...ask} s={s} live={live} close={()=>setAsk(null)} done={setDone}/>}{add&&<Add s={s} live={live} close={()=>setAdd(false)} done={setDone}/>}</main>
}
function Ask({a,k,s,live,close,done}:{a:Animal,k:'home'|'back',s:State,live:Live,close:()=>void,done:(t:string)=>void}){
  const [day,setDay]=useState(s.day),[busy,no,run]=useBusy(),send=(m:any,t:string)=>run(()=>live.act(m)).then(ok=>{if(ok){done(t);close()}}),days=Array.from({length:Math.min(14,s.day-a.from+1)},(_,i)=>s.day-i)
  return <Sheet close={close} label={a.name}><header class="who"><Sprite a={a}/><div><h2>{k==='home'?`Did ${a.name} go home?`:a.name}</h2><p>{facts(a)}</p></div></header>
    {k==='home'?<><label for="day">When?</label><select id="day" value={day} onChange={e=>setDay(+e.currentTarget.value)}>{days.map(d=><option key={d} value={d}>{d===s.day?'Today':d===s.day-1?'Yesterday':`${s.day-d} days ago`}</option>)}</select>{no&&<p class="no" role="alert">{no}</p>}<div class="row"><button class="big" disabled={busy} onClick={()=>send({t:'home',a:a.id,day},`${a.name} is home. Every player can see it now.`)}>Yes, {a.name} is home</button><button class="plain" onClick={close}>Not yet</button></div></>
    :<><p>If {a.name} came back, that’s all right. It happens. The points and the money are undone, and {a.name} can be picked again.</p>{no&&<p class="no" role="alert">{no}</p>}<div class="row"><button class="big" disabled={busy} onClick={()=>send({t:'back',a:a.id,why:'back'},`${a.name} is waiting again.`)}>{a.name} came back</button><button class="plain" disabled={busy} onClick={()=>send({t:'back',a:a.id,why:'mistake'},`Undone. ${a.name} is still waiting.`)}>I marked it by mistake</button></div></>}</Sheet>
}
const YN=[[1,'Yes'],[0,'No'],[-1,'Not sure']] as [number,string][]
function Add({s,live,close,done}:{s:State,live:Live,close:()=>void,done:(t:string)=>void}){
  const [name,setName]=useState(''),[dog,setDog]=useState(1),[age,setAge]=useState('6'),[unit,setUnit]=useState(1),[g,setG]=useState(0),[mixed,setMixed]=useState(1),[size,setSize]=useState(2),[fur,setFur]=useState(1),[vac,setVac]=useState(1),[dew,setDew]=useState(1),[neu,setNeu]=useState(0),[health,setHealth]=useState(1),[photos,setPhotos]=useState('3'),[text,setText]=useState(''),[pic,setPic]=useState(0),[black,setBlack]=useState(0),[busy,no,run]=useBusy()
  const num=(x:string,max:number)=>Math.max(0,Math.min(max,Math.round(+x)||0)),words=text.trim()?text.trim().split(/\s+/).length:0
  const f=[dog,num(num(age,255)*unit+'',255),mixed,0,g,0,black,size,fur,vac,dew,neu,health,1,0,0,num(photos,30),Math.min(1500,words)],now=useMemo(()=>Math.round(worth(f,0)),[f.join()]),label=clean(name,14)||'this one',bad=name.trim().length>1&&!clean(name,14)?nameNo(name,'the animal',14):''
  const Pick=({v,set,o,t}:{v:number,set:(n:number)=>void,o:[number,string][],t:string})=><fieldset><legend>{t}</legend><div class="opts">{o.map(([k,l])=><button type="button" key={k} aria-pressed={v===k} onClick={()=>set(k)}>{l}</button>)}</div></fieldset>
  return <Sheet close={close} label="List a new animal" wide><form class="add" onSubmit={e=>{e.preventDefault();run(()=>live.act({t:'new',name,f,sprite:pic+(dog?0:48)})).then(ok=>{if(ok){done(`${name.trim()} is listed, worth ${now} points. The practice clock leaves this one to you: mark the home here when it happens.`);close()}})}}>
    <h2>List a new animal</h2><div class="cols"><div class="form"><label for="an">Name</label><input id="an" value={name} onInput={e=>setName(e.currentTarget.value)} required minLength={2} maxLength={14} autocomplete="off"/>{bad&&<p class="no" role="alert">{bad}</p>}
    <Pick t="Animal" v={dog} set={n=>{setDog(n);setPic(0)}} o={[[1,'Dog'],[0,'Cat']]}/>
    <label for="age">Age</label><div class="two"><input id="age" type="number" min="0" max={unit===1?255:21} inputMode="numeric" value={age} onInput={e=>setAge(e.currentTarget.value)} required/><select aria-label="Months or years" value={unit} onChange={e=>setUnit(+e.currentTarget.value)}><option value={1}>months</option><option value={12}>years</option></select></div>
    <Pick t="Sex" v={g} set={setG} o={[[1,'Female'],[0,'Male']]}/><Pick t="Breed" v={mixed} set={setMixed} o={dog?[[1,'Mixed'],[0,'One breed']]:[[0,'House cat or breed'],[1,'Mixed']]}/><Pick t="All black?" v={black} set={setBlack} o={[[0,'No'],[1,'Yes']]}/><Pick t="Size when grown" v={size} set={setSize} o={[[1,'Small'],[2,'Medium'],[3,'Large'],[4,'Extra large']]}/><Pick t="Fur" v={fur} set={setFur} o={[[1,'Short'],[2,'Medium'],[3,'Long']]}/><Pick t="Vaccinated" v={vac} set={setVac} o={YN}/><Pick t="Dewormed" v={dew} set={setDew} o={YN}/><Pick t="Neutered" v={neu} set={setNeu} o={YN}/><Pick t="Health" v={health} set={setHealth} o={[[1,'Healthy'],[2,'Small injury'],[3,'Serious injury']]}/>
    <label for="ph">How many photos will the listing have?</label><input id="ph" type="number" min="0" max="30" inputMode="numeric" value={photos} onInput={e=>setPhotos(e.currentTarget.value)} required/>
    <label for="tx">Write-up</label><textarea id="tx" rows={3} value={text} onInput={e=>setText(e.currentTarget.value)} maxLength={3000}/><p class="fine">{many(words,'word')}. Only the number of words is used. The text stays on this phone. Photos and write-up length can move the number either way.</p>
    <fieldset><legend>Drawing for the squad photo</legend><div class="pics">{Array.from({length:48},(_,i)=><button type="button" key={i} aria-pressed={pic===i} aria-label={`Drawing ${i+1}`} onClick={()=>setPic(i)}><Sprite a={{sprite:i+(dog?0:48)}}/></button>)}</div></fieldset></div>
    <aside><div class="preview"><Sprite a={{sprite:pic+(dog?0:48)}}/><Tag n={now}/></div><Reasons f={f} stage={0} name={label} what={(dog?'puppy':'kitten')+' in the first week'}/></aside></div>
    {no&&<p class="no" role="alert">{no}</p>}<div class="row"><button class="big" disabled={busy}>List {clean(name,14)||'this animal'}</button></div></form></Sheet>
}
export {rm,Tag}
