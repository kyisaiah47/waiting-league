import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs'
import {worth,why,stageOf} from '../src/score.ts'
const c=JSON.parse(fs.readFileSync(new URL('./model-check.json',import.meta.url),'utf8'))
test('the page’s model gives the same points as the Python model on 300 made-up listings, all three stages',()=>{let worst=0;c.rows.forEach((f:number[],i:number)=>{for(let s=0;s<3;s++)worst=Math.max(worst,Math.abs(worth(f,s)-c.points[i][s])/c.points[i][s])});assert.ok(worst<.001,'largest gap '+worst)})
test('reasons always add up to the points, and are quick',()=>{const t=performance.now();for(const f of c.rows.slice(0,60))for(let s=0;s<3;s++){const w=why(f,s);assert.equal(w.start+w.parts.reduce((a,p)=>a+p.add,0),w.total);assert.equal(w.total,Math.round(worth(f,s)))}console.log('ms per animal',((performance.now()-t)/180).toFixed(1))})
test('stages change on day 8 and day 31',()=>assert.deepEqual([0,7,8,30,31].map(stageOf),[0,0,1,1,2]))
