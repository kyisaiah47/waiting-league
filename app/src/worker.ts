import {DurableObject} from 'cloudflare:workers'
import base from './animals.json'
import {worths} from './score.ts'
import {clean,nameNo,sentence} from './names.ts'
import {album} from './album.ts'
import * as L from './league.ts'
import type {Animal,Ev,State} from './league.ts'

const LETTERS='ABCDEFGHJKMNPQRSTUVWXYZ'                    // no I, L or O: they are misread
const SHELTERS=['Rumah Kaki Kecil','Teduh Shelter','Lorong Paws']
const SPONSOR={name:'Tembikar Café',perPoint:1,perLine:L.LINE.rm,limit:800}   // made up, test money
const BOTS=['Kopi Club','Rain Dogs','Lorong United']
const LATER='Ziggy,Ketupat,Minnie,Bola,Peanut,Cendol,Nala,Boba,Oscar,Lada,Tofu,Mochi,Rusty,Kiwi,Duku,Simba,Penny,Sambal,Loki,Bunga,Archie,Serai,Maggie,Pesto,Kicap,Ruby,Otto,Halia,Daisy,Cempedak,Finn,Popo,Willow,Bingka,Hugo,Lychee,Rosie,Acar,Jasper,Kunyit,Poppy,Dodol,Leo,Kerepek,Stella,Ondeh,Gus,Salak,Hazel,Laksa,Benji,Kuih,Molly,Rempah,Scout,Ubi,Lola,Petai,Murphy,Santan'.split(',')
const rnd=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32
const pickOne=<T,>(a:T[])=>a[Math.floor(rnd()*a.length)]
const shuffle=<T,>(a:T[])=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const secret=(n=20)=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('')
const hash=async(s:string)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('')
const json=(x:unknown,status=200)=>Response.json(x,{status,headers:{'cache-control':'no-store'}})
interface Env{LEAGUE:DurableObjectNamespace<League>;ASSETS:Fetcher;LEAGUES_PER_HOUR?:string}
type Who={p?:string,r?:boolean,met?:number,left:number,at:number}

export default{
  async fetch(req:Request,env:Env):Promise<Response>{
    const u=new URL(req.url),from=req.headers.get('origin'),path=u.pathname.replace(/^\/hackathons\/waiting-league(?=\/)/,'')
    if(!path.startsWith('/api/'))return env.ASSETS.fetch(req)
    if(from&&new URL(from).host!==u.host)return json({why:'Please open the game on its own page.'},403)
    const get=(name:string)=>env.LEAGUE.get(env.LEAGUE.idFromName(name)) as DurableObjectStub<League>
    if(req.method==='POST'&&path==='/api/league'){
      const text=await req.text();if(text.length>500)return json({why:'That is too long.'},413)
      let b:any;try{b=JSON.parse(text)}catch{return json({why:'We couldn’t read that.'},400)}
      const name=clean(b?.name);if(!name)return json({why:nameNo(b?.name,'your team',18)},400)
      if(!await get('door:'+await hash(req.headers.get('cf-connecting-ip')??'local')).knock())return json({why:'That’s a lot of new leagues. Please wait an hour.'},429)
      for(let i=0;i<8;i++){const code=Array.from({length:4},()=>LETTERS[Math.floor(rnd()*LETTERS.length)]).join('');const made=await get('league:'+code).create(code,name,!!b.solo);if(made)return json({code,...made})}
      return json({why:'Please try again.'},503)
    }
    const m=path.match(/^\/api\/league\/([A-Z]{4})$/)
    if(m)return get('league:'+m[1]).fetch(req)
    const b=path.match(/^\/api\/album\/([A-Z]{4})\/([a-z0-9]{20})$/)
    if(b){const x=await get('league:'+b[1]).album(b[2]);return x?json(x):json({why:'We can’t find that album. Check the link.'},404)}
    return json({why:'Not found.'},404)
  }
}

export class League extends DurableObject<Env>{
  s:State|null=null;v=0;lastClock=0
  constructor(ctx:DurableObjectState,env:Env){
    super(ctx,env)
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}','{"t":"pong"}'))   // heartbeats never wake a sleeping league
    ctx.blockConcurrencyWhile(async()=>{
      const q=ctx.storage.sql;this.tables()
      const r=q.exec<{v:number,s:string}>('select v,s from snap').toArray()[0];if(r){this.v=r.v;this.s=JSON.parse(r.s)}
    })
  }
  tables(){const q=this.ctx.storage.sql;q.exec('create table if not exists events(v integer primary key,e text not null,at integer not null);create table if not exists done(id text primary key);create table if not exists keys(hash text primary key,who text not null);create table if not exists snap(one integer primary key,v integer,s text);create table if not exists knocks(at integer);create table if not exists orders(id text primary key,p text not null,rm integer not null,state text not null,at integer not null);create table if not exists albums(k text primary key,p text not null)')}
  /** At most 20 new leagues an hour from one address, or the number in wrangler.jsonc. */
  knock(){const q=this.ctx.storage.sql,t=Date.now();q.exec('delete from knocks where at<?',t-36e5);if(q.exec<{n:number}>('select count(*) n from knocks').one().n>=+(this.env.LEAGUES_PER_HOUR??20))return false;q.exec('insert into knocks values(?)',t);this.ctx.storage.setAlarm(t+72e5);return true}
  async create(code:string,name:string,solo:boolean){
    if(this.s)return null
    const animals:Animal[]=(base as any[]).map((b,i)=>({id:'a'+(i+1),name:b.name,look:b.look,sprite:b.sprite,f:b.f,waited:b.waited,from:1,shelter:b.shelter,worth:worths(b.f),holds:[]}))
    const deck=shuffle(animals.map(a=>a.id)),token=secret(),rescuer=secret(),e:Ev[]=[{t:'open',code,name:solo?`${name} and friends`:`${name}’s league`,host:'p1',solo,sponsor:SPONSOR,shelters:SHELTERS,animals},{t:'join',id:'p1',name,squad:deck.splice(0,L.SQUAD),extra:deck.splice(0,2*L.SQUAD)}]
    if(solo)BOTS.filter(b=>b!==name).forEach((b,i)=>e.push({t:'join',id:'c'+(i+1),name:b,bot:true,squad:deck.splice(0,L.SQUAD)}))
    const a=await hash(token),b=await hash(rescuer);this.ctx.storage.sql.exec('insert into keys values(?,?),(?,?)',a,'p1',b,'rescuer')
    this.commit(e);return{me:'p1',token,rescuer}
  }
  /** Writes the events and the new state together, then tells every open page. */
  commit(events:Ev[],id?:string){
    let s=this.s;for(const e of events)s=L.apply(s,e)
    const from=this.v,q=this.ctx.storage.sql
    this.ctx.storage.transactionSync(()=>{let v=from;for(const e of events)q.exec('insert into events values(?,?,?)',++v,JSON.stringify(e),Date.now());if(id)q.exec('insert into done values(?)',id);q.exec('insert or replace into snap values(1,?,?)',v,JSON.stringify(s));this.v=v})
    this.s=s;this.ctx.storage.setAlarm(Date.now()+(s!.players.some(p=>p.album)?365:60)*864e5)
    const m=JSON.stringify({t:'ev',from,e:events});for(const w of this.ctx.getWebSockets())try{w.send(m)}catch{}
  }
  /** A bought album, for anyone who has its link. The page gets the album only, not the league. */
  album(k:string){const p=this.ctx.storage.sql.exec<{p:string}>('select p from albums where k=?',k).toArray()[0]?.p;return this.s&&p&&L.player(this.s,p)?.album?album(this.s,p):null}
  link(p?:string){return p?this.ctx.storage.sql.exec<{k:string}>('select k from albums where p=?',p).toArray()[0]?.k??null:null}
  /** The test bank. An order is opened at the price shown, then approved or declined. Only an approved order writes to the league, and only once. */
  bank(m:any,p:string,id:string){
    const s=this.s!,q=this.ctx.storage.sql
    if(m.t==='order'){
      if(L.player(s,p)!.album)throw Error('You already have this album.')
      if(m.rm!==L.ALBUM.rm)throw Error('The price has changed. Please open the album again.')
      if(q.exec<{n:number}>('select count(*) n from orders where p=? and at>?',p,Date.now()-36e5).one().n>=20)throw Error('That’s a lot of tries. Please wait an hour.')
      const order=secret();q.exec("insert into orders values(?,?,?,'open',?)",order,p,L.ALBUM.rm,Date.now());return{order}
    }
    const o=q.exec<{rm:number,state:string,at:number}>('select rm,state,at from orders where id=? and p=?',String(m.order),p).toArray()[0]
    if(!o)throw Error('We can’t find that payment.')
    if(o.state==='paid')return{album:this.link(p)}
    if(o.state!=='open'||Date.now()-o.at>9e5)throw Error('That payment has closed. Nothing was taken. Please start again.')
    if(m.yes!==true){q.exec("update orders set state='declined' where id=?",String(m.order));return{declined:true}}
    const e=L.album(s,p,'r'+(this.v+1)),k=secret()
    this.ctx.storage.transactionSync(()=>{q.exec("update orders set state='paid' where id=?",String(m.order));q.exec('insert into albums values(?,?)',k,p)})
    this.commit([e],id);return{album:k}
  }
  /** A league nobody touches for 60 days is deleted. One with an album in it is kept for a year. */
  async alarm(){for(const w of this.ctx.getWebSockets())w.close(1000,'closed');await this.ctx.storage.deleteAll();this.tables();this.s=null;this.v=0}
  async fetch(req:Request){
    if(!this.s)return json({why:'No league has that code.'},404)
    if(req.headers.get('upgrade')!=='websocket')return json({why:'This address is for the live game.'},426)
    if(this.ctx.getWebSockets().length>=60)return json({why:'This league is full of watchers right now.'},429)
    const [a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);b.serializeAttachment({left:20,at:Date.now()} satisfies Who);return new Response(null,{status:101,webSocket:a})
  }
  webSocketClose(w:WebSocket){try{w.close()}catch{}}
  async webSocketMessage(w:WebSocket,raw:string|ArrayBuffer){
    const who=w.deserializeAttachment() as Who,now=Date.now();who.left=Math.min(20,who.left+(now-who.at)/250)-1;who.at=now;w.serializeAttachment(who)
    let m:any;const say=(x:unknown)=>w.send(JSON.stringify(x))
    if(typeof raw!=='string'||raw.length>4096)return w.close(1009,'too big')
    if(who.left<0){if(who.left<-40)w.close(1008,'too fast');try{return say({t:'no',id:JSON.parse(raw)?.id,why:'Too fast. Give it a second.'})}catch{return}}
    try{m=JSON.parse(raw)}catch{return say({t:'no',why:'We couldn’t read that.'})}
    if(!this.s||typeof m!=='object'||!m)return
    if(m.t==='hello'){
      if(typeof m.key==='string'){const h=await hash(m.key),k=this.ctx.storage.sql.exec<{who:string}>('select who from keys where hash=?',h).toArray()[0]?.who;if(k==='rescuer')who.r=true;else if(k)who.p=k}
      w.serializeAttachment(who);return say({t:'state',v:this.v,s:this.s,me:who.p??null,rescuer:!!who.r,album:this.link(who.p)})
    }
    if(m.t==='ping')return say({t:'pong'})
    const id=m.id;if(typeof id!=='string'||!/^[\w-]{8,40}$/.test(id))return
    if(this.ctx.storage.sql.exec('select 1 from done where id=?',id).toArray().length)return say({t:'ok',id,again:true})
    try{
      if(m.t==='join'){
        if(who.p)throw Error('You already have a team here.')
        const name=clean(m.name);if(!name)throw Error(nameNo(m.name,'your team',18))
        const token=secret(),h=await hash(token),s=this.s   // hash first: nothing may change between the check and the write
        if(s.players.length>=L.MAX_TEAMS)throw Error(`This league already has ${L.MAX_TEAMS} teams.`)
        if(s.players.some(p=>p.name.toLowerCase()===name.toLowerCase()))throw Error('Someone here already has that name.')
        const f=shuffle(L.free(s).map(a=>a.id));if(f.length<L.SQUAD)throw Error('Not enough animals are waiting for a new team.')
        const p='p'+(s.players.length+1);this.ctx.storage.sql.exec('insert into keys values(?,?)',h,p);who.p=p;w.serializeAttachment(who)
        this.commit([{t:'join',id:p,name,squad:f.slice(0,L.SQUAD),extra:f.slice(L.SQUAD,3*L.SQUAD)}],id);return say({t:'ok',id,me:p,token})
      }
      if(m.t==='order'||m.t==='pay'){if(!who.p)throw Error('Join the league first.');return say({t:'ok',id,...this.bank(m,who.p,id)})}
      this.commit(this.decide(m,who),id);w.serializeAttachment(who);say({t:'ok',id})
    }catch(x){say({t:'no',id,why:x instanceof Error?x.message:'That didn’t work.'})}
  }
  decide(m:any,who:Who):Ev[]{
    const s=this.s!,me=who.p,r='r'+(this.v+1)
    if(m.t==='pick'||m.t==='squad'||m.t==='cap'||m.t==='star'||m.t==='gift'||m.t==='clock'||m.t==='line'||m.t==='cheer'){if(!me)throw Error('Join the league first.');if(L.over(s))throw Error('This season is over.')}
    switch(m.t){
      case'pick':return[L.pick(s,me!,m.slot,String(m.a))]
      case'squad':return[L.squad(s,me!,m.way)]
      case'cap':return[L.cap(s,me!,String(m.a))]
      case'star':{const a=s.animals[String(m.a)];if(!a||a.home!==undefined)throw Error('That animal isn’t waiting any more.');if(m.on&&L.player(s,me!)!.stars.length>=20)throw Error('You can star up to 20 animals.');return[{t:'star',p:me!,a:a.id,on:!!m.on}]}
      case'gift':{if(![5,10,25,L.JAB-L.toJab(s)].includes(m.rm))throw Error('Pick one of the amounts shown.');if(s.receipts.filter(x=>x.kind==='gift'&&x.p===me&&x.day===s.day).length>=3)throw Error('Three test gifts a day is plenty.');const a=s.animals[String(m.a)];return[{t:'gift',p:me!,rm:m.rm,r,...(a?.home!==undefined&&{a:a.id})}]}
      case'clock':{if(me!==s.host)throw Error('Only the person who started the league moves the practice clock.');if(Date.now()-this.lastClock<900)throw Error('Give the last day a moment.');this.lastClock=Date.now();return this.days(m.days===7?7:1)}
      case'meet':{const a=s.animals[String(m.a)];if(!a||a.home!==undefined)throw Error('That animal isn’t waiting any more.')
        if(me)return a.meets?.includes(me)?[]:[{t:'meet',a:a.id,p:me}]
        // A visitor from a shared link counts once for each animal, by a random number their own browser made up.
        if(typeof m.guest!=='string'||!/^[\w-]{8,40}$/.test(m.guest)||(a.guests??0)>=200)return[]
        if((who.met??0)>=5)throw Error('That’s plenty for one visit.')
        const k=`meet:${a.id}:${a.from}:${m.guest}`,q=this.ctx.storage.sql;if(q.exec('select 1 from done where id=?',k).toArray().length)return[]
        q.exec('insert into done values(?)',k);who.met=(who.met??0)+1;return[{t:'meet',a:a.id,p:null}]}
      case'line':{const text=sentence(m.text,L.LINE.max);if(text.length<L.LINE.min)throw Error(text||!String(m.text??'').trim()?`A line needs at least ${L.LINE.min} letters.`:'That line can’t be used here. No links, numbers to call or rude words, please.');return[L.line(s,me!,String(m.a),text,'w'+(this.v+1))]}
      case'cheer':return L.cheer(s,String(m.line),me!)
      case'cover':{const p=me&&L.player(s,me);if(!p||!p.album)throw Error('The album comes first.');const a=s.animals[String(m.a)];if(!a?.holds.some(h=>h.p===me))throw Error('Pick someone from your own squad.');const words=sentence(m.words,80);if(!words&&String(m.words??'').trim())throw Error('Those words can’t be used here. Please try others.');return[{t:'cover',p:p.id,a:a.id,words}]}
      case'home':case'back':case'new':case'said':break
      default:throw Error('We don’t know that button.')
    }
    if(!who.r)throw Error('Only the rescuer’s link can do that.')
    if(m.t==='said')return L.said(s,String(m.line),m.ok===true,r)
    if(m.t==='home'&&s.receipts.filter(x=>x.kind==='home'&&(x.on??x.day)===s.day).length>=L.HOMES_A_DAY)throw Error('Ten homes in one day is a lot. The next ones can be marked tomorrow.')
    if(m.t==='home')return[L.home(s,String(m.a),m.day,r)]
    if(m.t==='back'){const a=s.animals[String(m.a)];if(!a||a.home===undefined)throw Error('That animal isn’t marked as home.');return[{t:'back',a:a.id,why:m.why==='mistake'?'mistake':'back'}]}
    const typed=Object.values(s.animals).filter(a=>a.typed);if(typed.length>=40)throw Error('This practice league can take 40 new listings.')
    const name=clean(m.name,14),f=m.f,ok=(i:number,a:number[])=>a.includes(f[i]),range=(i:number,a:number,b:number)=>Number.isInteger(f[i])&&f[i]>=a&&f[i]<=b
    if(!name)throw Error(nameNo(m.name,'the animal',14))
    if(Object.values(s.animals).some(a=>a.home===undefined&&a.name.toLowerCase()===name.toLowerCase()))throw Error(`There is already a ${name} waiting here.`)
    if(!Array.isArray(f)||f.length!==18||![0,2,3,4,5,6,15].every(i=>ok(i,[0,1]))||!range(1,0,255)||!range(7,1,4)||!range(8,1,3)||![9,10,11].every(i=>ok(i,[-1,0,1]))||!range(12,1,3)||!range(13,1,20)||!range(14,0,3000)||!range(16,0,30)||!range(17,0,1500))throw Error('Something in the listing doesn’t look right.')
    const sprite=m.sprite;if(!Number.isInteger(sprite)||sprite<0||sprite>95||(sprite<48?1:0)!==f[0])throw Error('Please pick a picture.')
    return[{t:'new',animal:{id:'n'+(typed.length+1),name,look:'',sprite,f,waited:0,from:s.day,shelter:0,worth:worths(f),holds:[],typed:true}}]
  }
  /** The practice clock: each animal goes home with the chance its points stand for. Real leagues have no clock, only rescuers. */
  days(n:number){
    const out:Ev[]=[];let s=this.s!,v=this.v;const add=(e:Ev)=>{out.push(e);v++;s=L.apply(s,e)}
    for(let i=0;i<n&&!L.over(s);i++){
      L.refill(s,rnd).forEach(add);L.armbands(s,rnd).forEach(add);add({t:'day'})
      for(const a of Object.values(s.animals))if(a.home===undefined&&!a.typed&&rnd()<L.chance(a,s.day))add(L.home(s,a.id,s.day,'r'+(v+1)))
      const all=Object.values(s.animals),used=new Set(all.map(a=>a.name)),names=LATER.filter(x=>!used.has(x)),again=new Set(all.filter(a=>a.id[0]==='b').map(a=>a.sprite))
      const gone=shuffle(all.filter(a=>a.id[0]==='a'&&a.home!==undefined&&!again.has(a.sprite)))
      for(let short=96-all.filter(a=>a.home===undefined&&!a.typed).length;short>0&&gone.length&&names.length;short--){
        const g=gone.pop()!,f=g.f.slice();f[14]=pickOne([0,0,0,50]);f[15]=0;f[16]=pickOne([1,2,3,4,6]);f[17]=pickOne([12,28,45,80])
        add({t:'new',animal:{id:'b'+g.sprite,name:names.splice(Math.floor(rnd()*names.length),1)[0],look:g.look,sprite:g.sprite,flip:true,f,waited:0,from:s.day,shelter:Math.floor(rnd()*3),worth:worths(f),holds:[]}})
      }
    }
    return out
  }
}
