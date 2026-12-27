import {useEffect,useLayoutEffect,useRef,useState} from 'preact/hooks'
import {worthOn,captain} from '../league.ts'
import type {Player,State} from '../league.ts'
import {Sprite,Tag,neck,box,faceAt,useWide} from './bits.tsx'
import {createPark} from './park-motion.ts'
import type {Pal} from './park-motion.ts'
import type {Live} from './net.ts'
// Where the eleven stand, like a team photo: x and y of the feet in percent of the pitch, and size.
// On a phone the back row is three and starts to the right of the yellow door, so you can see it open.
const FORM={wide:{rows:[[0,1,2,3],[4,5,6,7],[8,9,10]],clear:0},tall:{rows:[[0,1,2],[3,4,5,6],[7,8,9,10]],clear:19}} as const
type Form={feet:[number,number][],rows:readonly (readonly number[])[],clear:number}
const form=(wide:boolean):Form=>{const f=FORM[wide?'wide':'tall'],feet:[number,number][]=[];f.rows.forEach((row,k)=>row.forEach((i,j)=>feet[i]=[[31.6,65.6,99.4][k]+(j&&j<row.length-1?[-1,-.6,.6][k]:0),[.93,.97,1][k]]));return{...f,feet}}
type Place={x:number,flip:boolean}
/** Lines up each row by how wide the animals really are, so nobody is squeezed, and turns them so no tail lies over a neighbour's face.
 *  `tall` is the height of a full-size animal as a part of the photo's width. */
function lineUp(s:State,p:Player,tall:number,{feet:FEET,rows,clear}:Form):Place[]{
  const out:Place[]=[]
  for(const row of rows){
    const lo=row===rows[0]?clear:0,room=98-lo
    const who=row.map(i=>{const x=p.slots[i],id=x.a??x.was;return id?s.animals[id]:null}),k=row.map(i=>tall*95*FEET[i][1]),w=who.map((a,j)=>a?box(a).wide/100*k[j]:24)
    const n=row.length,sum=w.reduce((a,b)=>a+b,0),gap=sum<room?Math.min(9,(room-sum)/(n+1)):(room-sum)/(n-1);let from=lo+(100-lo)/2-(sum+gap*(n-1))/2
    const mid=w.map(v=>{const m=from+v/2;from+=v+gap;return m})
    let best=0,least=Infinity
    for(let turn=0;turn<1<<n;turn++){
      const flip=who.map((a,j)=>!!a?.flip!==!!(turn>>j&1));let cost=0
      who.forEach((a,j)=>{if(!a)return;if(turn>>j&1)cost+=.6;const f=faceAt({...a,flip:flip[j]}),c=mid[j]+(f.x-box({...a,flip:flip[j]}).mid)/100*k[j],r=f.r/100*k[j]
        for(const o of [j-1,j+1])if(who[o]){const d=o<j?mid[o]+w[o]/2-(c-r):c+r-(mid[o]-w[o]/2);if(d>0)cost+=d}})
      if(cost<least){least=cost;best=turn}}
    row.forEach((i,j)=>out[i]={x:mid[j],flip:!!who[j]?.flip!==!!(best>>j&1)})}
  return out}
// The painted yellow door, as parts of each picture's width and height.
const DOORS={tall:[1086,1448,.061,.303,.069,.088],wide:[1536,1024,.0585,.252,.041,.08]}
type Moves={joints:Record<string,Pal['rig']>,trot:Record<string,{z:number,rig:any}>}
let rigs:Promise<Moves>|undefined
const at=(a:{sprite:number,flip?:boolean}|null,x:number)=>a?{'--mid':box(a).mid,left:x+'%'}:{left:`clamp(66px,${x}%,calc(100% - 66px))`}
/** How far down the tag hangs. Small animals get their name a little lower so it stays clear of the tag. */
const spotY=(a:{sprite:number,flip?:boolean})=>parseFloat(neck(a).top)
type Run={key:number,a:State['animals'][string],slot:number,pts:number,to?:string}
export function Park({s,p,live,open,mine,how,over}:{over?:boolean,s:State,p:Player,live:Live|null,open:(slot:number)=>void,mine:boolean,how:()=>void}){
  const wide=useWide(),fm=form(wide),FEET=fm.feet,front=fm.rows[2][0],shape=useRef(fm);shape.current=fm
  const [runs,setRuns]=useState<Run[]>([]),[door,setDoor]=useState(false),k=useRef(0)
  useEffect(()=>{if(!live)return;const f=(e:any,b:State,after:State)=>{if(e.t==='back'&&motion.current){const i=after.players.find(q=>q.id===p.id)?.slots.findIndex(x=>x.a===e.a)??-1;if(i>=0){now.current={s:after,p};motion.current.comeBack(pal(e.a,i))}return}
    if(e.t!=='home')return;const q=b.players.find(q=>q.id===p.id),slot=q?.slots.findIndex(x=>x.a===e.a)??-1,key=++k.current,off=()=>{setRuns(r=>r.filter(x=>x.key!==key));setDoor(false)}
    // A friend's animal runs across your pitch too, so one home is a moment on every phone.
    if(slot<0){const f=e.p&&after.players.find(q=>q.id===e.p);if(f&&park.current!.clientWidth){motion.current?.passBy(guest(b.animals[e.a]));setRuns(r=>[...r,{key,a:b.animals[e.a],slot,pts:e.pts*(e.x2?2:1),to:f.name}]);setTimeout(off,3400)}return}
    motion.current?.goHome(e.a);setRuns(r=>[...r,{key,a:b.animals[e.a],slot,pts:e.p===p.id?e.pts*(e.x2?2:1):0}]);setDoor(true);setTimeout(off,2600)};live.heard.add(f);return()=>{live.heard.delete(f)}},[live,p.id])
  const [tall,setTall]=useState(.42);useLayoutEffect(()=>{const ul=park.current!.querySelector<HTMLElement>('ul.photo')!,f=()=>{if(ul.clientWidth)setTall(ul.querySelector('button')!.offsetHeight/ul.clientWidth)},o=new ResizeObserver(f);f();o.observe(ul);return()=>o.disconnect()},[])
  // The living picture. Until it is ready, or if it can't start, the still pictures stand in.
  const park=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null),motion=useRef<ReturnType<typeof createPark>|null>(null),rig=useRef<Moves>({joints:{},trot:{}}),[alive,setAlive]=useState(false)
  const first=useRef(new Set(p.slots.map(x=>x.a))),now=useRef({s,p});now.current={s,p}
  const pal=(id:string,i:number):Pal=>{const {s,p}=now.current,ul=park.current!.querySelector<HTMLElement>('ul.photo')!,W=ul.clientWidth,full=ul.querySelector('button')!.offsetHeight,F=shape.current,h=full*F.feet[i][1],o=lineUp(s,p,full/W,F)[i],a={...s.animals[id],flip:o.flip}
    return{id,src:`${BASE}/art/s/${a.sprite}.webp`,flip:a.flip,x:ul.offsetLeft+o.x/100*W+(50-box(a).mid)/100*h*.95,y:ul.offsetTop+F.feet[i][0]/100*ul.clientHeight,h,...moves(a.sprite)}}
  /** Seated animals have a second picture, up on their feet, for the run. */
  const moves=(n:number):Pick<Pal,'rig'|'trot'>=>{const t=rig.current.trot[n];return{rig:rig.current.joints[n],...(t&&{trot:{src:`${BASE}/art/t/${n}.webp`,...t}})}}
  const guest=(a:State['animals'][string]):Pal=>{const ul=park.current!.querySelector<HTMLElement>('ul.photo')!,h=ul.querySelector('button')!.offsetHeight;return{id:a.id,src:`${BASE}/art/s/${a.sprite}.webp`,flip:!!a.flip,x:park.current!.clientWidth+h*.6,y:ul.offsetTop+.86*ul.clientHeight,h,...moves(a.sprite)}}
  // Behind another tab the pitch has no size, so there is nothing to place yet.
  const place=()=>park.current!.clientWidth&&motion.current?.setSquad(now.current.p.slots.map((x,i)=>x.a?pal(x.a,i):null))
  useEffect(()=>{let stop=false,seen:ResizeObserver|undefined;const host=park.current!,reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
    const door=()=>{const W=host.clientWidth,H=host.clientHeight,wide=host.querySelector('img')!.currentSrc.includes('wide'),[w,h,x,y,dw,dh]=DOORS[wide?'wide':'tall'],z=Math.max(W/w,H/h);return{x:x*w*z,y:H-h*z+y*h*z,w:dw*w*z,h:dh*h*z}}
    rigs??=Promise.all(['joints','trot'].map(n=>fetch(`${BASE}/art/${n}.json`).then(r=>r.ok?r.json():{}).catch(()=>({})))).then(([joints,trot])=>({joints,trot}))
    Promise.all([rigs,...[...host.querySelectorAll<HTMLImageElement>('img')].map(i=>i.decode().catch(()=>{}))]).then(([j])=>{if(stop)return
      rig.current=j;motion.current=createPark(stage.current!,{door:door(),reduced});place();seen=new ResizeObserver(()=>{if(!host.clientWidth)return;motion.current!.resize();motion.current!.setDoor(door());place()});seen.observe(host);setTimeout(()=>!stop&&setAlive(true),120)}).catch(()=>{})
    return()=>{stop=true;seen?.disconnect();motion.current?.destroy();motion.current=null;setAlive(false)}},[p.id])
  const squad=p.slots.map(x=>x.a).join();useLayoutEffect(()=>{place()},[squad,tall,wide])
  const line=lineUp(s,p,tall,fm),cap=captain(p)
  return <div ref={park} class={(p.album?'lit ':'')+'park'+(alive?' alive':door?' door-open':'')}>
    <picture><source srcset={`${BASE}/art/${p.album?"evening":"pitch"}-wide.webp`} media="(min-width:940px)"/><img class="pitch" src={`${BASE}/art/${p.album?"evening":"pitch"}-tall.webp`} alt=""/></picture>
    <div class="stage" ref={stage}/>
    <div class="photo pics-only" aria-hidden="true">{p.slots.map((x,i)=>{const {x:X,flip}=line[i],a=x.a?{...s.animals[x.a],flip}:null,[Y,Z]=FEET[i];return a&&<div class="at" key={a.id} style={{...at(a,X),top:Y+'%','--z':Z,'--d':(i*37%11)/4+'s',zIndex:Math.round(Y)}}><span class="body"><Sprite a={a}/></span></div>})}
      {runs.filter(r=>!r.to).map(r=><div key={'r'+r.key} class="at run" style={{...at(r.a,line[r.slot].x),top:FEET[r.slot][0]+'%','--z':FEET[r.slot][1]}}><Sprite a={r.a}/></div>)}</div>
    <ul class="photo" aria-label={`${p.name}’s squad`}>{p.slots.map((x,i)=>{const {x:X,flip}=line[i],a=x.a?{...s.animals[x.a],flip}:null,[Y,Z]=FEET[i];return <li class={'at'+(i<front?' up':'')} key={i} style={{...at(a,X),top:Y+'%','--z':Z}}>
      <button onClick={()=>open(i)} aria-label={a?`${a.name}, worth ${worthOn(a,s.day)}${cap===a.id?', captain':''}`:x.was?`${s.animals[x.was].name} went home.${over?'':' Choose who steps in.'}`:'Free place'}>
        {a?<span class={'pal'+(first.current.has(a.id)?'':' late')} key={a.id}><span class="body"><span class="hang" style={neck(a)}><Tag n={worthOn(a,s.day)}/></span></span><span class="nm" style={{bottom:`clamp(1px,${((100-spotY(a))*.385*Z-12.6).toFixed(1)}cqh,${i<front?4.4:.8}cqh)`}}>{cap===a.id&&<i class="arm">C</i>}{a.name}</span></span>
        :<span class="gap"><i/><span class="nm">{over&&x.was?`${s.animals[x.was].name} is home`:mine?'Pick someone':'Free place'}</span></span>}</button></li>})}</ul>
    <p class="label">Practice league. Animals are made up. <button onClick={how}>How it works</button></p>
    {runs[0]&&<p class={'cheer'+(runs[0].to?' theirs':'')} key={runs[0].key} role="status"><b>{runs[0].a.name} is home!</b>{runs[0].pts>0&&<span>+{runs[0].pts}{runs[0].to&&<small> for {runs[0].to}</small>}</span>}</p>}
  </div>
}
