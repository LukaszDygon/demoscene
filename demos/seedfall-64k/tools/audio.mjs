#!/usr/bin/env node
// Measure the soundtrack without hearing it: renders SONG offline in headless Chrome and prints, per song section,
// RMS, peak, crest factor, stereo correlation and how the energy splits across five bands; then RMS bar by bar.
//   node tools/audio.mjs dist/music.min.js
import {spawn} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL} from 'node:url';
const file=process.argv[2];
const CH=[process.env.CHROME,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p&&fs.existsSync(p));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'seedfall-a-'));
fs.writeFileSync(path.join(tmp,'a.html'),`<!doctype html><meta charset=utf-8><body><script src="${pathToFileURL(path.resolve(file)).href}"></script><script>
(async()=>{try{const b=await SONG.render(),L=b.getChannelData(0),R=b.getChannelData(1),SR=b.sampleRate,S=SONG.S,T=SONG.T;
const db=x=>+(10*Math.log10(x+1e-12)).toFixed(1);
// five bands from cascaded one-pole splits (coarse, but enough to see a boomy or a shrill mix)
const fc=[150,600,2500,8000],sec=[];
for(let s=0;s<S.length-1;s++){const a=S[s]*SR|0,z=S[s+1]*SR|0;let e=0,pk=0,pkT=0,ll=0,rr=0,lr=0;const lp=[0,0,0,0],be=[0,0,0,0,0],k=fc.map(f=>1-Math.exp(-2*Math.PI*f/SR));
 for(let i=a;i<z;i++){const l=L[i],r=R[i],m=(l+r)/2;e+=l*l+r*r;ll+=l*l;rr+=r*r;lr+=l*r;const p=Math.max(Math.abs(l),Math.abs(r));if(p>pk){pk=p;pkT=i/SR}
  let x=m;for(let j=3;j>=0;j--){lp[j]+=(x-lp[j])*k[j];const h=x-lp[j];be[j+1]+=h*h;x=lp[j]}be[0]+=x*x}
 const tot=be.reduce((a,b)=>a+b);
 sec.push({from:+S[s].toFixed(1),rmsDb:db(e/(z-a)/2),peak:+pk.toFixed(3),peakAt:+pkT.toFixed(2),crestDb:+(20*Math.log10(pk)-10*Math.log10(e/(z-a)/2)).toFixed(1),corr:+(lr/Math.sqrt(ll*rr+1e-20)).toFixed(2),
  bandsPct:be.map(v=>Math.round(100*v/tot))})}
const bars=[];for(let i=0;i<T.length-1;i++){const a=T[i]*SR|0,z=T[i+1]*SR|0;let e=0;for(let j=a;j<z;j++)e+=L[j]*L[j]+R[j]*R[j];bars.push(db(e/(z-a)/2))}
let pk=0,nan=0;for(let i=0;i<L.length;i++){if(L[i]!==L[i])nan++;pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]))}
window.__R={seconds:+b.duration.toFixed(1),peak:+pk.toFixed(3),nan,sec,bars}}catch(e){window.__R={error:String(e&&e.stack||e)}}})();
</script>`);
const port=9700+Math.floor(Math.random()*90);
const chrome=spawn(CH,['--headless=new',`--user-data-dir=${tmp}/prof`,`--remote-debugging-port=${port}`,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 let list=[];for(let i=0;i<80&&!list.length;i++){try{list=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(p=>p.type==='page')}catch{}if(!list.length)await sleep(250)}
 const ws=new WebSocket(list[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pend={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id])pend[d.id](d)};
 const call=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 await call('Page.enable');await call('Page.navigate',{url:pathToFileURL(path.join(tmp,'a.html')).href});
 let r;for(let i=0;i<600&&!(r=(await call('Runtime.evaluate',{expression:'window.__R',returnByValue:true})).result?.result?.value);i++)await sleep(500);
 if(!r||r.error)console.log(r);else{
  console.log(`length ${r.seconds}s  peak ${r.peak}  NaN ${r.nan}`);
  const nm=['air','soil','forest','bloom','sky','ending'];
  r.sec.forEach((s,i)=>console.log(`${nm[i].padEnd(7)} from ${String(s.from).padStart(6)}  rms ${s.rmsDb} dB  peak ${s.peak} @${s.peakAt}s  crest ${s.crestDb}  L/R corr ${s.corr}  bands <150|600|2.5k|8k|> ${s.bandsPct.join(' ')} %`));
  console.log('rms per bar:');for(let i=0;i<r.bars.length;i+=12)console.log(String(i).padStart(4),r.bars.slice(i,i+12).map(v=>v.toFixed(0).padStart(4)).join(''));}
 ws.close();
}catch(e){console.error(e)}
chrome.kill();await sleep(300);fs.rmSync(tmp,{recursive:true,force:true});
