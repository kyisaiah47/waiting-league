// The season album: a picture book of one team's season. The first pages are free to read. Keeping it is a small test payment.
import {useEffect,useMemo,useState} from 'preact/hooks'
import type {ComponentChildren as Kids} from 'preact'
import * as L from '../league.ts'
import {album} from '../album.ts'
import type {Book,Page,Pal} from '../album.ts'
import {ageText,why} from '../score.ts'
import {Face,Sheet,Sprite,Tag,many,rm,useBack,useBusy} from './bits.tsx'
import {keep,useLive} from './net.ts'
import type {Live} from './net.ts'
const {rm:PRICE,fee:FEE}=L.ALBUM,GIVEN=Math.round((PRICE-FEE)*100)/100,money=(x:number)=>'RM'+x.toFixed(2)
const long=(d:number)=>d<14?many(d,'day'):`${Math.floor(d/7)} weeks`
const nth=(n:number)=>['1st','2nd','3rd','4th','5th','6th'][n-1]
const names=(l:string[])=>l.length<3?l.join(' and '):l.slice(0,-1).join(', ')+' and '+l.at(-1)
const what=(p:Pal)=>`${p.f[4]?'Female':'Male'} ${p.f[0]?(p.f[1]<8?'puppy':'dog'):(p.f[1]<8?'kitten':'cat')}, ${ageText(p.f[1])} when listed`
const Leaf=({children,k,n}:{children:Kids,k:string,n?:number})=><section class={'leaf '+k}>{children}{n!==undefined&&<footer><span>The Waiting League. Made-up animals, test league.</span><span>{n}</span></footer>}</section>
function Cover({b}:{b:Book}){
  const all=[...b.first,...b.pages],main=all.find(p=>p.id===b.cover)??all[0],two=b.pages.filter(p=>p.id!==main.id).slice(0,2)
  return <Leaf k="cover"><img class="bg" src={BASE+"/art/album/cover.webp"} alt=""/><header><p>{b.league}</p><h1>{b.team}</h1><p>{b.over?'One season, 14 weeks':`Season so far, day ${b.day}`}</p></header><div class="trio">{two[0]&&<Sprite a={two[0]}/>}<Sprite a={main}/>{two[1]&&<Sprite a={two[1]}/>}</div>{b.words&&<p class="words">{b.words}</p>}</Leaf>
}
const Weeks=({b}:{b:Book})=><><h3>Week by week</h3><ol class="weeks">{b.weeks.map(w=><li key={w.w}><small>Week {w.w}</small>{w.pals.length?<><span class="faces">{w.pals.map(p=><Face key={p.id} a={p}/>)}</span><b>{names(w.pals.map(p=>p.name))}</b></>:<i>quiet</i>}</li>)}</ol></>
function Story({b,n}:{b:Book,n:number}){
  const homes=b.pages.filter(p=>p.mine),first=homes[0],hard=[...homes].sort((x,y)=>y.worth-x.worth)[0],wait=[...homes].sort((x,y)=>y.days-x.days)[0],caps=homes.filter(p=>p.x2),back=b.pages.concat(b.also).filter(p=>p.back)
  return <Leaf k={"story"+(b.weeks.length>6?" roomy":"")} n={n}><h2>{homes.length?`${many(homes.length,'animal')} went home from this squad`:'A squad still waiting together'}</h2>
    <h3>The first eleven</h3><div class="faces">{b.first.map(p=><Face key={p.id} a={p}/>)}</div><p>{names(b.first.map(p=>p.name))}.</p>
    {b.weeks.length<7&&<Weeks b={b}/>}
    {first&&<ul class="told"><li><b>{first.name}</b> was first, on day {first.home}.</li>{hard!==first&&<li><b>{hard.name}</b> was the hardest to place, worth {hard.worth}.</li>}{wait!==first&&wait!==hard&&<li><b>{wait.name}</b> had waited {long(wait.days)}.</li>}{caps.length>0&&<li>{names(caps.map(p=>p.name))} went home as captain.</li>}{back.length>0&&<li>{names(back.map(p=>p.name))} came back once, and waited again.</li>}</ul>}</Leaf>
}
function Animal({p,b,n}:{p:Page,b:Book,n:number}){
  const w=useMemo(()=>why(p.f,p.stage),[p.id,p.stage]),top=w.parts.slice(0,p.line?2:3),rest=w.total-w.start-top.reduce((t,x)=>t+x.add,0),home=p.home!==undefined
  return <Leaf k="pal" n={n}><div class={'scene'+(p.line?' short':'')}><img class="bg" src={`${BASE}/art/album/${home?'home':'wait'}${p.scene+1}.webp`} alt="" loading="lazy"/><Sprite a={p}/></div>
    <div class="tell"><div class="name"><div><h2>{p.name}</h2><p>{what(p)}</p></div><Tag n={p.worth}/></div>
    <p class="fate">{home?<><b>Went home on day {p.home}</b> after waiting {long(p.days)}.</>:<><b>Still waiting</b>, {long(p.days)} so far.</>} {p.held>0&&`${many(p.held,'day')} in this squad.`}{p.pts>0&&` ${many(p.pts,'point')}${p.x2?', doubled as captain':''}.`}{p.back>0&&` Came back once, and waited again.`}</p>
    {p.line&&<><blockquote>{p.line.text}</blockquote><small class="by1">{p.line.by} wrote this</small></>}
    <h3>Why {p.worth}?</h3><ol class="sum"><li><span>A typical {p.f[0]?'puppy':'kitten'}{['',' after a week',' after a month'][p.stage]}</span><b>{w.start}</b></li>{top.map(x=><li key={x.text}><span>{x.text}</span><b>{x.add>0?'+':'−'}{Math.abs(x.add)}</b></li>)}{rest!==0&&<li><span>Smaller things together</span><b>{rest>0?'+':'−'}{Math.abs(rest)}</b></li>}</ol></div></Leaf>
}
function Also({b,n}:{b:Book,n:number}){return <Leaf k="also" n={n}><h2>They were here for a while</h2><p>These animals spent part of the season in this squad.</p><ul>{b.also.map(p=><li key={p.id}><Sprite a={p}/><b>{p.name}</b><small>{p.home!==undefined?`Home on day ${p.home}${p.by?`, from ${p.by}`:''}`:'Still waiting'}</small></li>)}</ul></Leaf>}
function End({b,n}:{b:Book,n:number}){
  return <Leaf k="end" n={n}><h2>{b.league}</h2><p>{b.over?(b.wins?`${b.team} won the season.`:`${b.team} finished ${nth(b.place)}.`):`${b.team} is ${nth(b.place)} on day ${b.day}.`} Together, the league saw <b>{many(b.all,'animal')}</b> go home.</p>
    <ol class="final-table">{b.table.map(t=><li key={t.name} class={t.me?'me':''}><span>{t.name}{t.bot&&<small> computer team</small>}</span><small>{many(t.homes,'home')}</small><b>{t.points}</b></li>)}</ol>
    {b.gone.length>0&&<><h3>Everyone who went home</h3><div class={'faces all'+(b.gone.length>48?' many':'')}>{b.gone.map(p=><Face key={p.id} a={p}/>)}</div></>}
    <h3>For {names(b.shelters)}</h3><ul class="told"><li>The sponsor’s share: <b>{rm(b.money.sponsor)}</b></li>{b.money.gifts>0&&<li>Gifts: <b>{rm(b.money.gifts)}</b>{b.money.jabs>0&&`, enough for ${many(b.money.jabs,'vaccination')}`}</li>}{b.money.albums>0&&<li>Albums like this one: <b>{rm(b.money.albums)}</b></li>}{b.said>0&&<li>{b.team} wrote {many(b.said,'line')} for waiting animals.</li>}</ul>
    <p class="fine">All test money, from a practice league. The animals, shelters and sponsor are made up.</p></Leaf>
}
/** The book. `free` shows only the pages everyone can read before paying. */
function Pages({b,free}:{b:Book,free?:boolean}){let n=1;return <div class="book"><Cover b={b}/><Story b={b} n={++n}/>{b.weeks.length>6&&<Leaf k="story roomy" n={++n}><Weeks b={b}/></Leaf>}{(free?b.pages.slice(0,1):b.pages).map(p=><Animal key={p.id} p={p} b={b} n={++n}/>)}{!free&&<>{b.also.length>0&&<Also b={b} n={++n}/>}<End b={b} n={++n}/></>}</div>}
const back=(code:string)=>{history.pushState(null,'',BASE+'/l/'+code);dispatchEvent(new PopStateEvent('popstate'));scrollTo(0,0)}
function Offer({b,buy}:{b:Book,buy:()=>void}){
  const rest=b.pages.length-1+(b.also.length?1:0)+1
  return <section class="paper offer-album"><h2>Keep the whole album</h2><p>{many(rest,'more page')} today{b.over?'':`, and it keeps filling up until day ${L.SEASON}`}. Every animal gets its own page. You can choose the cover, share it with a link, and print it.</p>{!b.over&&<p>It also hangs evening lights over your pitch, starting now. They’re only for looks.</p>}<Split/>
    <button class="big" onClick={buy}>Keep it for {rm(PRICE)}</button><p class="fine">It buys no points and no advantage. The whole game stays free without it. Test payment, no real money.</p></section>
}
const Split=()=><dl class="split"><div><dt>You pay</dt><dd>{money(PRICE)}</dd></div><div><dt>Payment company, 1% for DuitNow QR</dt><dd>−{money(FEE)}</dd></div><div><dt>We keep</dt><dd>{money(0)}</dd></div><div class="all"><dt>For the three shelters, split evenly</dt><dd>{money(GIVEN)}</dd></div></dl>
/** A stand-in for the player's bank. The server opens the order, checks the price and writes the receipt. */
function Bank({live,close,done}:{live:Live,close:()=>void,done:(key:string)=>void}){
  const [order,setOrder]=useState(''),[off,setOff]=useState(false),[b,no,run]=useBusy()
  const start=()=>run(async()=>{const r=await live.act({t:'order',rm:PRICE});if(!r.order)throw Error('That didn’t go through. Please try again.');setOff(false);setOrder(r.order)})
  const answer=(yes:boolean)=>run(async()=>{const r=await live.act({t:'pay',order,yes});if(r.declined){setOrder('');setOff(true)}else done(r.album??'')})
  useEffect(()=>{start()},[])
  return <Sheet close={close} label="Test bank"><div class="bank"><p class="stamp">Test bank</p><h2>{off?'Payment declined':`Pay ${money(PRICE)}`}</h2>{off?<p>Nothing was taken. Your team and points are just as they were.</p>:<><p>For your season album. This stands in for the bank app you’d use in a real league. No real money moves.</p><Split/></>}{no&&<p class="no" role="alert">{no}</p>}
    <div class="row">{no.startsWith('You already have')?<button class="big" onClick={()=>location.reload()}>Open my album</button>:off||(no&&!order)?<><button class="big" disabled={b} onClick={start}>Try again</button><button class="plain" onClick={close}>Not now</button></>:<><button class="big" disabled={b||!order} onClick={()=>answer(true)}>Approve</button><button class="plain" disabled={b||!order} onClick={()=>answer(false)}>Decline</button></>}</div></div></Sheet>
}
function Edit({b,live,close}:{b:Book,live:Live,close:()=>void}){
  const all=[...b.pages,...b.also],[a,setA]=useState(b.cover),[words,setWords]=useState(b.words),[busy,no,run]=useBusy()
  return <Sheet close={close} label="Change the cover" wide><form class="add" onSubmit={e=>{e.preventDefault();run(()=>live.act({t:'cover',a,words})).then(ok=>ok&&close())}}><h2>Your cover</h2><fieldset><legend>Who is in front?</legend><div class="pics">{all.map(p=><button type="button" key={p.id} aria-pressed={a===p.id} aria-label={p.name} onClick={()=>setA(p.id)}><Sprite a={p}/></button>)}</div></fieldset><label for="ded">A few words, if you like</label><input id="ded" value={words} maxLength={80} autocomplete="off" onInput={e=>setWords(e.currentTarget.value)} placeholder="For everyone who waited"/>{no&&<p class="no" role="alert">{no}</p>}<div class="row"><button class="big" disabled={busy}>Save the cover</button></div></form></Sheet>
}
/** Browsers load pictures late to save data. A printed book needs them all first. */
const print=async()=>{const l=[...document.querySelectorAll<HTMLImageElement>('.book img')];for(const i of l)i.loading='eager';await Promise.all(l.map(i=>i.decode().catch(()=>{})));window.print()}
export function MyAlbum({code}:{code:string}){
  const live=useLive(code,keep.get('key:'+code)),v=live?.v,s=v?.s,me=v?.me,[sheet,set]=useState<'bank'|'edit'|''>(''),[note,say]=useState(''),b=useMemo(()=>s&&me?album(s,me):null,[s,me])
  useBack(!!sheet,()=>set(''))
  useEffect(()=>{if(!note)return;const t=setTimeout(()=>say(''),6000);return()=>clearTimeout(t)},[note])
  if(v?.gone||(s&&!me))return <main class="lost"><section class="paper"><h2>Season album</h2><p>{v!.gone||'This album belongs to a team. Open it on the phone that team plays on.'}</p><button class="big" onClick={()=>back(code)}>Go to the league</button></section></main>
  if(!live||!b)return <main class="lost"><p class="loading">Turning to your page…</p></main>
  const url=()=>`${location.origin}${BASE}/a/${code}/${live.v.album}`,share=async()=>{if(navigator.share)try{return await navigator.share({title:`${b!.team}, a season album`,url:url()})}catch(e){if((e as Error).name==='AbortError')return}try{await navigator.clipboard.writeText(url());say('Link copied. Anyone with it can read the album.')}catch{say('Copy this link: '+url())}}
  return <main class="album"><nav class="bar"><button class="plain" onClick={()=>back(code)}>Back to the league</button>{b.kept&&<><button class="plain" onClick={()=>set('edit')}>Change cover</button><button class="plain" disabled={!live.v.album} onClick={share}>Share</button><button class="big" onClick={print}>Print or save as PDF</button></>}</nav>{note&&<p class="yes" role="status">{note}</p>}
    <Pages b={b} free={!b.kept}/>{!b.kept?<Offer b={b} buy={()=>set('bank')}/>:<p class="fine keepnote">The link works for a year after the league’s last day of play. A printed or saved copy is yours for good.</p>}
    {sheet==='bank'&&<Bank live={live} close={()=>set('')} done={k=>{if(k)live.set({album:k});set('');say(`It’s yours. ${money(GIVEN)} goes to the shelters (test).`);scrollTo(0,0)}}/>}{sheet==='edit'&&<Edit b={b} live={live} close={()=>set('')}/>}</main>
}
export function SharedAlbum({code,k}:{code:string,k:string}){
  const [b,set]=useState<Book|null>(null),[no,say]=useState('')
  useEffect(()=>{fetch(`${BASE}/api/album/${code}/${k}`).then(async r=>{const j=await r.json() as any;r.ok?set(j):say(j.why)}).catch(()=>say('We can’t open that album right now. Please try again.'))},[])
  if(no)return <main class="lost"><section class="paper"><h2>Season album</h2><p>{no}</p></section></main>
  if(!b)return <main class="lost"><p class="loading">Opening the album…</p></main>
  return <main class="album"><nav class="bar"><a class="plain" href={BASE+"/"}>Play The Waiting League</a><button class="big" onClick={print}>Print or save as PDF</button></nav><Pages b={b}/></main>
}
/** The way in, from the league page and the last day. */
export function AlbumCard({s,me,open}:{s:L.State,me:string,open:()=>void}){
  const p=L.player(s,me)!,face=p.slots.flatMap(x=>x.a?[s.animals[x.a]]:[]).slice(0,3)
  return <button class="albumcard" onClick={open}><span class="mini"><img src={BASE+"/art/album/cover.webp"} alt="" loading="lazy"/>{face[0]&&<Sprite a={face[0]}/>}</span><span><b>{p.album?'Open your season album':'Your season album'}</b><small>{p.album?'It fills up as you play.':`A picture book of ${p.name}. Read the first pages free.`}</small></span></button>
}
