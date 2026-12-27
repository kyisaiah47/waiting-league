// Turns data/animals.txt (names and drawings) into made-up listings. Fixed seed, so every build gives the same animals.
import fs from 'node:fs'
let s=20261227;const r=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=a=>a[Math.floor(r()*a.length)]
const out=[];let sheet=''
for(const l of fs.readFileSync('../data/animals.txt','utf8').split('\n')){
  const h=l.match(/^\[(.+)\]/);if(h){sheet=h[1];continue}
  if(!l.includes('|')||l.startsWith('#'))continue
  const [name,look,age,size,fur,sex]=l.split('|'),dog=sheet.startsWith('dog')?1:0,a=+age,adult=a>=8
  const vac=a<2?0:pick(adult?[1,1,1,0,-1]:[1,1,0,0]),dew=pick(vac===1?[1,1,1,0]:[1,0,0]),ster=adult?pick([1,1,0]):0
  const hurt=/three legs|one eye|torn ear/.test(look)?2:1
  const black=/^(solid |glossy |old )?black (dog|cat|puppy|kitten|labrador)/.test(look)?1:0
  // order: Dog Age Mixed TwoBreeds Female MixedGroup Black Size Fur Vaccinated Dewormed Sterilized Health Quantity Fee Videos Photos Words
  const f=[dog,a,dog?pick([1,1,1,1,1,1,0]):pick([0,0,0,1]),pick([0,0,0,1]),+sex===2?1:0,0,black,+size,+fur,vac,dew,ster,hurt,1,pick([0,0,0,0,0,50,100]),pick([0,0,0,0,0,1]),pick([1,1,2,3,3,4,5,6,9]),pick([9,14,22,30,41,55,70,95,150])]
  const span=pick([[0,7],[8,30],[8,30],[31,85]]),waited=Math.min(span[0]+Math.floor(r()*(span[1]-span[0]+1)),a*30-5)
  out.push({name,look,sprite:out.length,f,waited,shelter:out.length%3})
}
if(out.length!==96)throw Error('expected 96 animals, got '+out.length)
if(new Set(out.map(a=>a.name)).size!==96)throw Error('names must be unique')
fs.writeFileSync('src/animals.json',JSON.stringify(out));console.log(out.length,'made-up animals')
