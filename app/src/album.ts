// The season album: everything one team's season leaves behind, read straight from the league. Pure, so the server and the page make the same book.
import * as L from './league.ts'
import type {State} from './league.ts'
import {stageOf} from './score.ts'
export type Pal={id:string,name:string,sprite:number,flip?:boolean,f:number[]}
/** One animal's page. `days` is its whole wait, `held` the days it spent in this squad. */
export type Page=Pal&{shelter:string,home?:number,mine:boolean,by?:string,days:number,held:number,stage:number,worth:number,pts:number,x2?:boolean,back:number,line?:{text:string,by:string},scene:number}
export type Book={code:string,league:string,team:string,day:number,over:boolean,kept:boolean,cover:string,words:string,
  first:Pal[],weeks:{w:number,pals:Pal[]}[],pages:Page[],also:Page[],points:number,homes:number,place:number,wins:boolean,
  table:{name:string,points:number,homes:number,me:boolean,bot?:boolean}[],all:number,gone:Pal[],money:{sponsor:number,gifts:number,albums:number,jabs:number},shelters:string[],said:number}
export function album(s:State,me:string):Book{
  const p=L.player(s,me)!,pal=(id:string):Pal=>{const {name,sprite,flip,f}=s.animals[id];return{id,name,sprite,...(flip&&{flip}),f}},at=(d:number)=>Math.min(d,s.day)
  const page=(id:string):Page=>{
    const a=s.animals[id],won=s.receipts.find(r=>r.kind==='home'&&!r.undone&&r.a===id),mine=won?.p===me,to=a.home??s.day,days=Math.max(0,a.waited+to-a.from),l=L.lineFor(s,id)
    const held=a.holds.filter(h=>h.p===me).reduce((t,h)=>t+Math.max(0,at(h.to??s.day)-h.from+1),0)
    return{...pal(id),shelter:s.shelters[a.shelter],...(a.home!==undefined&&{home:a.home}),mine,...(won?.p&&!mine&&{by:L.player(s,won.p)!.name}),days,held,stage:stageOf(days),worth:a.worth[stageOf(days)],pts:mine?won!.pts*(won!.x2?2:1):0,...(mine&&won!.x2&&{x2:true}),
      back:s.receipts.filter(r=>r.kind==='home'&&r.a===id&&r.undone==='back').length,...(l&&{line:{text:l.text,by:L.player(s,l.p)!.name}}),scene:0}
  }
  const now=p.slots.flatMap(x=>x.a?[x.a]:[]),ever=Object.values(s.animals).filter(a=>a.holds.some(h=>h.p===me)).map(a=>page(a.id)).filter(x=>x.held||now.includes(x.id))
  // Homes in the order they happened, then everyone still in the squad in its own order. Nobody is ranked.
  const homes=ever.filter(x=>x.mine).sort((a,b)=>a.home!-b.home!),wait=now.map(id=>ever.find(x=>x.id===id)!),pages=[...homes,...wait],in_=new Set(pages.map(x=>x.id))
  let h=0,w=0;for(const x of pages)x.scene=x.home!==undefined?h++%4:w++%4
  const start=Math.min(...Object.values(s.animals).flatMap(a=>a.holds.filter(h=>h.p===me).map(h=>h.from))),rank=L.table(s)
  const cover=p.album?.a&&s.animals[p.album.a]?p.album.a:homes[0]?.id??L.captain(p)??now[0]
  return{code:s.code,league:s.name,team:p.name,day:s.day,over:L.over(s),kept:!!p.album,cover,words:p.album?.words??'',
    first:Object.values(s.animals).filter(a=>a.holds.some(h=>h.p===me&&h.from===start)).slice(0,L.SQUAD).map(a=>pal(a.id)),
    weeks:Array.from({length:Math.ceil(s.day/7)},(_,i)=>({w:i+1,pals:homes.filter(x=>Math.ceil(x.home!/7)===i+1).map(x=>pal(x.id))})),
    pages,also:ever.filter(x=>!in_.has(x.id)).sort((a,b)=>a.name.localeCompare(b.name)),points:p.points,homes:p.homes,place:L.place(s,me),wins:rank[0].points===p.points,
    table:rank.map(q=>({name:q.name,points:q.points,homes:q.homes,me:q.id===me,...(q.bot&&{bot:true})})),all:s.receipts.filter(r=>r.kind==='home'&&!r.undone).length,
    gone:Object.values(s.animals).filter(a=>a.home!==undefined).sort((x,y)=>x.home!-y.home!).map(a=>pal(a.id)),
    money:{sponsor:L.sponsored(s),gifts:L.gifts(s),albums:L.albums(s),jabs:L.jabs(s)},shelters:s.shelters,said:L.lines(s).filter(l=>l.p===me&&l.ok).length}
}
