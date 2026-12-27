import {build} from 'esbuild';import fs from 'node:fs'
const BASE=process.env.BASE??''   // '' for staging and local play, '/hackathons/waiting-league' for kyisaiah47.dev (npm run live)
fs.mkdirSync('public/fonts',{recursive:true})
for(const [p,f] of [['gabarito','gabarito-latin-wght-normal.woff2'],['atkinson-hyperlegible-next','atkinson-hyperlegible-next-latin-wght-normal.woff2']])fs.copyFileSync(`node_modules/@fontsource-variable/${p}/files/${f}`,`public/fonts/${p}.woff2`)
const r=await build({entryPoints:['src/client/main.tsx','src/client/style.css'],bundle:true,minify:true,format:'esm',define:{BASE:JSON.stringify(BASE)},target:'es2022',outdir:'public/build',entryNames:'[name]-[hash]',jsx:'automatic',jsxImportSource:'preact',external:['/fonts/*','/art/*'],metafile:true,legalComments:'none'})
const out=Object.keys(r.metafile.outputs),js=out.find(x=>x.endsWith('.js')),css=out.find(x=>x.endsWith('.css'))
for(const f of fs.readdirSync('public/build'))if(!out.some(o=>o.endsWith(f)))fs.rmSync('public/build/'+f)
fs.writeFileSync('public/index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>The Waiting League</title><meta name="description" content="Fantasy football for shelter animals. Pick 11 who are waiting. When one finds a home, you score."><meta name="theme-color" content="#BFE6F5"><meta name="robots" content="noindex"><link rel="icon" href="/art/icon.svg"><link rel="preload" href="/fonts/gabarito.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/build/${css.split('/').pop()}"></head><body><div id="app"></div><script type="module" src="/build/${js.split('/').pop()}"></script></body></html>`)
console.log(js,(fs.statSync(js).size/1024).toFixed(0)+' KB',css,(fs.statSync(css).size/1024).toFixed(0)+' KB')
// The live site sits in a folder of a bigger site, so its files go in the same folder and every link starts with it.
if(BASE){const to='dist'+BASE,fix=(f,a,b)=>fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(a,b));fs.rmSync('dist',{recursive:true,force:true});fs.cpSync('public',to,{recursive:true})
  fix(to+'/index.html',/(href|src)="\//g,`$1="${BASE}/`);fix(to+'/build/'+css.split('/').pop(),/url\((["']?)\//g,`url($1${BASE}/`);fs.rmSync(to+'/robots.txt');fs.copyFileSync(to+'/index.html','dist/index.html')}
