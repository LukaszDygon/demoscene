#!/usr/bin/env node
// Mix report for a soundtrack nobody here can hear: renders the song offline in headless Chrome, whole and with
// each bus soloed (globalThis.SOLO), and prints per section: RMS dB, peak, and the share of energy in four bands.
//   node tools/mix.mjs [dist/music.min.js] [buses, e.g. "all" or "-1,0,3"]
import {spawn} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL} from 'node:url';
const file=process.argv[2]||'dist/music.min.js',which=process.argv[3]||'all';
const CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wet-mix-'));
const NAMES=['sitar','tanpura L','tanpura R','tabla','kit','bass','pads','swarmandal','backwards','12-string','flute','voice','room'];
fs.writeFileSync(path.join(tmp,'a.html'),`<!doctype html><meta charset=utf-8><body><script src="${pathToFileURL(path.resolve(file)).href}"></script><script>
window.run=async solo=>{globalThis.SOLO=solo<0?undefined:solo;const b=await SONG.render(),L=b.getChannelData(0),R=b.getChannelData(1),SR=b.sampleRate,T=SONG.T,out=[];
 for(let s=0;s<T.length-1;s++){const a=T[s]*SR|0,e=Math.min(L.length,T[s+1]*SR|0);let sq=0,pk=0,lr=0,ll=0,rr=0;
  for(let i=a;i<e;i++){sq+=L[i]*L[i]+R[i]*R[i];pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));lr+=L[i]*R[i];ll+=L[i]*L[i];rr+=R[i]*R[i]}
  // band energies with cascaded one-pole splits at 200, 1k, 5k (rough but enough for balance)
  const bands=[0,0,0,0];let l1=0,l2=0,l3=0;const k=f=>1-Math.exp(-6.2832*f/SR),k1=k(200),k2=k(1000),k3=k(5000);
  for(let i=a;i<e;i+=1){const x=(L[i]+R[i])*.5;l3+=(x-l3)*k3;l2+=(l3-l2)*k2;l1+=(l2-l1)*k1;bands[0]+=l1*l1;bands[1]+=(l2-l1)**2;bands[2]+=(l3-l2)**2;bands[3]+=(x-l3)**2}
  const tot=bands.reduce((p,c)=>p+c,0)+1e-20;
  out.push({rms:+(10*Math.log10(sq/(2*(e-a))+1e-12)).toFixed(1),pk:+pk.toFixed(2),bands:bands.map(x=>Math.round(100*x/tot)).join('/'),lr:+(10*Math.log10((ll+1e-12)/(rr+1e-12))).toFixed(1),corr:+(lr/Math.sqrt(ll*rr+1e-20)).toFixed(2)})}
 let nan=0,pk=0;for(let i=0;i<L.length;i++){if(L[i]!==L[i])nan++;pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]))}
 return{out,nan,pk:+pk.toFixed(3)}};
</script>`);
const port=9300+Math.floor(Math.random()*600);
const chrome=spawn(CH,['--headless=new',`--user-data-dir=${tmp}/prof`,`--remote-debugging-port=${port}`,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
  let list=[];for(let i=0;i<80&&!list.length;i++){try{list=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(p=>p.type==='page')}catch{}if(!list.length)await sleep(250)}
  const ws=new WebSocket(list[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id])pend[d.id](d)};
  const call=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
  await call('Runtime.enable');await call('Page.enable');
  await call('Page.navigate',{url:pathToFileURL(path.join(tmp,'a.html')).href});await sleep(1500);
  const ev=async x=>{const r=await call('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.result?.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails));return r.result?.result?.value};
  const secs=['lamp','drop','two','gat','rock','order','jhala','boil','coda'];
  console.log('section      '+secs.map(s=>s.padStart(15)).join(''));
  const ids=which==='all'?[-1,0,1,3,4,5,6,7,8,9,10,11,12]:which.split(',').map(Number);
  for(const s of ids){
    const r=await ev(`run(${s})`);
    console.log((s<0?'FULL MIX':NAMES[s]).padEnd(12),r.out.map(o=>(o.rms<-90?'-':o.rms+' '+o.pk).padStart(15)).join(''),' peak',r.pk,r.nan?'NaN '+r.nan:'');
    console.log('  lo/lm/hm/hi',r.out.map(o=>(o.rms<-90?'-':o.bands).padStart(15)).join(''));
    if(s<0)console.log('  L-R dB,corr',r.out.map(o=>(o.lr+' '+o.corr).padStart(15)).join(''));
  }
  ws.close();
}catch(e){console.error('mix failed:',e)}
chrome.kill();await sleep(300);fs.rmSync(tmp,{recursive:true,force:true});
