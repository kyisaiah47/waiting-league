// The model, as exported by ml/export.py. Runs the same in the page and on the server.
import model from './model.json' with {type:'json'}
import typical from './typical.json' with {type:'json'}
type Node=number[]
const trees=model.trees as Node[][],spans=model.spans
export const FEATURES=model.features.slice(0,18)
/** Points before rounding: weeks a home takes at the pace similar animals found one. stage 0 = first week, 1 = days 8 to 30, 2 = day 31 on. */
export function worth(f:number[],stage:number){
  let sum=0
  for(const t of trees){let n=t[0];while(n.length>1)n=t[(n[0]===18?stage:f[n[0]])<=n[1]?n[2]:n[3]];sum+=n[0]}
  const p=1/(1+Math.exp(-sum)),perDay=-Math.log1p(-Math.min(.9999,Math.max(1e-4,p)))/spans[stage]
  return Math.min(model.max,Math.max(model.min,1/(7*perDay)))
}
export const worths=(f:number[])=>[0,1,2].map(s=>Math.round(worth(f,s)))
export const stageOf=(days:number)=>days<=7?0:days<=30?1:2
const old=(m:number)=>m<24?`${m} month${m===1?'':'s'} old`:`${Math.floor(m/12)} years old`
export const ageText=old
// Listing facts that belong together are judged together.
const GROUPS:{on:number[],say:(f:number[],t:number[])=>string}[]=[
  {on:[1],say:(f,t)=>`${old(f[1])[0].toUpperCase()+old(f[1]).slice(1)}, ${f[1]>t[1]?'older':'younger'} than most`},
  {on:[16,15],say:f=>f[16]===0?'No photo yet':`${f[16]} photo${f[16]===1?'':'s'}${f[15]?' and a video':''}`},
  {on:[17],say:(f,t)=>!f[17]?'No write-up yet':f[17]>t[17]?`Long write-up, ${f[17]} words`:`Short write-up, ${f[17]} word${f[17]===1?'':'s'}`},
  {on:[2,3],say:f=>f[2]||f[3]?'Mixed breed':f[0]?'One named breed':'Common house cat'},
  {on:[4,5],say:f=>f[5]?'Boys and girls together':f[4]?'Female':'Male'},
  {on:[6],say:()=>'All-black coat'},
  {on:[7],say:f=>['','Small','Medium','Large','Extra large'][f[7]]+' when grown'},
  {on:[8],say:f=>['','Short','Medium','Long'][f[8]]+' fur'},
  {on:[9],say:f=>f[9]===1?'Vaccinated':f[9]===0?'Not vaccinated yet':'Vaccination not known'},
  {on:[10],say:f=>f[10]===1?'Dewormed':f[10]===0?'Not dewormed yet':'Deworming not known'},
  {on:[11],say:f=>f[11]===1?'Listed as neutered':f[11]===0?'Not neutered yet':'Neutering not known'},
  {on:[12],say:f=>f[12]===2?'Has a small injury':f[12]===3?'Has a serious injury':'Healthy'},
  {on:[13],say:f=>`${f[13]} animals in one listing`},
  {on:[14],say:f=>f[14]?`Adoption fee RM${f[14]}`:'No adoption fee'}]
export type Why={start:number,parts:{text:string,add:number}[],total:number}
/** Splits the points into a start value and one amount per fact (exact Shapley values). The rounded parts always add up to the total. */
export function why(f:number[],stage:number):Why{
  const t=(f[0]?typical.dog:typical.cat) as number[],all=GROUPS.filter(g=>g.on.some(i=>f[i]!==t[i])),n0=worth(t,stage)
  const alone=new Map(all.map(g=>{const x=t.slice();for(const i of g.on)x[i]=f[i];return[g,Math.abs(worth(x,stage)-n0)]}))
  let G=[...all].sort((a,b)=>alone.get(b)!-alone.get(a)!)
  if(G.length>9){const rest=G.slice(8);G=[...G.slice(0,8),{on:rest.flatMap(g=>g.on),say:()=>'Everything else in the listing'}]}   // keeps it quick
  const n=G.length,size=1<<n,v=new Float64Array(size)
  for(let m=0;m<size;m++){const x=t.slice();for(let g=0;g<n;g++)if(m>>g&1)for(const i of G[g].on)x[i]=f[i];v[m]=worth(x,stage)}
  const fact=[1];for(let i=1;i<=n;i++)fact[i]=fact[i-1]*i
  const raw=G.map((_,g)=>{let s=0;for(let m=0;m<size;m++)if(!(m>>g&1)){let k=0;for(let b=m;b;b&=b-1)k++;s+=fact[k]*fact[n-k-1]/fact[n]*(v[m|1<<g]-v[m])}return s})
  const total=Math.round(v[size-1]),start=Math.round(v[0]),add=raw.map(Math.round);let left=total-start-add.reduce((a,b)=>a+b,0)
  while(left){const d=Math.sign(left);let best=0,gap=-Infinity;raw.forEach((r,i)=>{const e=(r-add[i])*d;if(e>gap){gap=e;best=i}});if(!n)break;add[best]+=d;left-=d}
  return{start,total,parts:G.map((g,i)=>({text:g.say(f,t),add:add[i],r:Math.abs(raw[i])})).sort((a,b)=>b.r-a.r).filter(p=>p.add).map(({text,add})=>({text,add}))}
}
