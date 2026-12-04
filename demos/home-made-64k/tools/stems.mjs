#!/usr/bin/env node
// Offline-render the soundtrack once per bus (and once in full) and print RMS dB per 4 bars, plus peaks for the full mix.
//   node tools/stems.mjs [masks, e.g. 63,1,2]   buses: 1 drums+machines 2 bass 4 e-piano 8 vibes 16 marimba 32 clav/brass/strings
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const masks=(process.argv[2]||'63,1,2,4,8,16,32').split(',').map(Number);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'stems-'));const port=9300+Math.floor(Math.random()*600);
const music=fs.readFileSync(path.join(root,'src/music.js'),'utf8');
fs.writeFileSync(path.join(tmp,'a.html'),`<!doctype html><body><script>${music}</script><script>
window.go=async m=>{self.SOLO=m;const b=await SONG.render(),L=b.getChannelData(0),R=b.getChannelData(1),st=Math.floor(SONG.BAR*4*b.sampleRate),o=[],pk=[];
for(let s=0;s<L.length-st/2;s+=st){let e=0,c=0,p=0;for(let i=s;i<Math.min(s+st,L.length);i++){e+=L[i]*L[i]+R[i]*R[i];c+=2;p=Math.max(p,Math.abs(L[i]),Math.abs(R[i]))}o.push(Math.round(10*Math.log10(e/c+1e-12)));pk.push(+p.toFixed(2))}return{o,pk}}</script>`);
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new',`--user-data-dir=${tmp}/p`,`--remote-debugging-port=${port}`,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{let list=[];for(let i=0;i<60&&!list.length;i++){try{list=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(p=>p.type==='page')}catch{}if(!list.length)await sleep(250)}
 const ws=new WebSocket(list[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id])pend[d.id](d)};
 const call=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 await call('Page.enable');await call('Page.navigate',{url:pathToFileURL(path.join(tmp,'a.html')).href});await sleep(800);
 console.log('bars     '+[...Array(24)].map((_,i)=>String(i*4).padStart(4)).join(''));
 for(const m of masks){const r=(await call('Runtime.evaluate',{expression:`go(${m})`,returnByValue:true,awaitPromise:true})).result.result.value;
  console.log(('bus '+m).padEnd(9)+r.o.slice(0,24).map(v=>String(v<-80?'--':v).padStart(4)).join(''));
  if(m==63)console.log('peak     '+r.pk.slice(0,24).map(v=>String(Math.round(v*100)).padStart(4)).join(''))}
 ws.close()}finally{chrome.kill();await sleep(200);fs.rmSync(tmp,{recursive:true,force:true})}
