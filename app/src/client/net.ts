import {useEffect,useState} from 'preact/hooks'
import {apply} from '../league.ts'
import type {Ev,State} from '../league.ts'
export type View={s:State|null,me:string|null,rescuer:boolean,up:boolean,gone:string,busy:boolean}
const uid=()=>crypto.randomUUID()
export const keep={get:(k:string)=>{try{return localStorage.getItem('wl:'+k)}catch{return null}},set:(k:string,v:string)=>{try{localStorage.setItem('wl:'+k,v)}catch{}}}
/** One live league. Every page applies the server's events in order and asks for a fresh copy if one is missing. */
export class Live{
  v:View={s:null,me:null,rescuer:false,up:false,gone:'',busy:false};n=-1;ws?:WebSocket;tries=0;wait=new Map<string,{ok:(m:any)=>void,no:(e:Error)=>void,m:any}>();subs=new Set<()=>void>();heard=new Set<(e:Ev,before:State,after:State)=>void>();queue:Ev[]=[];timer=0;shut=false;beat=0;seen=0
  code:string;key:string|null
  constructor(code:string,key:string|null){this.code=code;this.key=key;this.open();this.beat=setInterval(()=>{if(this.ws?.readyState===1){if(this.seen&&Date.now()-this.seen>45e3)this.ws.close();else this.ws.send('{"t":"ping"}')}},20e3) as any;addEventListener('online',this.now);document.addEventListener('visibilitychange',this.now)}
  now=()=>{if(!this.shut&&document.visibilityState==='visible'&&this.ws&&this.ws.readyState>1){this.tries=0;this.open()}}
  set(p:Partial<View>){this.v={...this.v,...p};this.subs.forEach(f=>f())}
  async open(){
    if(this.shut||(this.ws&&this.ws.readyState<2))return
    const w=this.ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/api/league/${this.code}`);let opened=false
    w.onopen=()=>{opened=true;this.seen=Date.now();w.send(JSON.stringify({t:'hello',key:this.key??undefined}))}
    w.onmessage=e=>{this.seen=Date.now();this.hear(JSON.parse(e.data))}
    w.onclose=async()=>{if(w!==this.ws||this.shut)return;this.set({up:false})
      if(!opened&&!this.v.s){const r=await fetch(`/api/league/${this.code}`).catch(()=>null);if(r&&(r.status===404)){return this.set({gone:'No league has that code. Check the four letters.'})}
        // a plain request can't tell a missing league from a live one, so give up kindly after a few tries
        if(this.tries>=3)return this.set({gone:'We can’t open that league. Check the code, or try again in a minute.'})}
      setTimeout(()=>this.open(),Math.min(8000,400*2**this.tries++)*(.7+Math.random()*.6))}
  }
  hear(m:any){
    if(m.t==='state'){clearTimeout(this.timer);this.timer=0;this.queue=[];this.n=m.v;this.tries=0;this.set({s:m.s,me:m.me,rescuer:m.rescuer,up:true,busy:false});for(const x of this.wait.values())this.ws!.send(JSON.stringify(x.m));return}
    if(m.t==='ok'){const w=this.wait.get(m.id);this.wait.delete(m.id);w?.ok(m);return}
    if(m.t==='no'){const w=this.wait.get(m.id);this.wait.delete(m.id);w?.no(Error(m.why));return}
    if(m.t==='ev'){if(m.from!==this.n)return this.ws!.send(JSON.stringify({t:'hello',key:this.key??undefined}));this.n+=m.e.length;this.queue.push(...m.e);if(!this.timer)this.play()}
  }
  /** Single events show at once. A practice week plays day by day, so people can see who went home. */
  play=()=>{
    this.timer=0;let s=this.v.s!,stop=false,wait=0
    while(this.queue.length&&!stop){const e=this.queue.shift()!,b=s;s=apply(s,e);this.heard.forEach(f=>f(e,b,s));if(e.t==='home'&&e.p&&this.queue.length){stop=true;wait=1100}else if(this.queue[0]?.t==='day'){stop=true;wait=260}}
    this.set({s,busy:this.queue.length>0});if(this.queue.length)this.timer=setTimeout(this.play,document.hidden?0:wait) as any
  }
  /** Someone tapped Skip ahead: show the result of the rest of the week at once. */
  skip(){clearTimeout(this.timer);this.timer=0;let s=this.v.s;if(!s)return;for(const e of this.queue)s=apply(s,e);this.queue=[];this.set({s,busy:false})}
  /** Sends one action. It keeps its own ID, so sending it again after a lost connection never counts twice. */
  act(m:Record<string,unknown>):Promise<any>{const x={...m,id:uid()};return new Promise((ok,no)=>{this.wait.set(x.id,{ok,no,m:x});if(this.ws?.readyState===1&&this.v.up)this.ws.send(JSON.stringify(x));setTimeout(()=>{if(this.wait.delete(x.id))no(Error('No answer yet. Check your connection and try again.'))},12e3)})}
  close(){this.shut=true;clearInterval(this.beat);clearTimeout(this.timer);removeEventListener('online',this.now);document.removeEventListener('visibilitychange',this.now);this.ws?.close()}
}
export function useLive(code:string,key:string|null){
  const [live,setLive]=useState<Live|null>(null),[,tick]=useState(0)
  useEffect(()=>{const l=new Live(code,key),f=()=>tick(n=>n+1);l.subs.add(f);setLive(l);return()=>{l.subs.delete(f);l.close()}},[code,key])
  return live
}
