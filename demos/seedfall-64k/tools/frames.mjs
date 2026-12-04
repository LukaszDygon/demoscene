#!/usr/bin/env node
// Look at real frames of the intro. Headless Chrome on the GPU, driven over the DevTools protocol (Node >= 22).
// Needs the debug build:  python3 build.py dbg /path/dbg.html
//
//   node tools/frames.mjs shots <dbg.html> <outdir> [--size=640x384] t1 t2 ...   PNG of the frame at each song time
//   node tools/frames.mjs time  <dbg.html> [--size=1440x864] [--q=1] t1 t2 ...    GPU ms per frame (draw + readPixels)
//   node tools/frames.mjs pairs <dbg.html> t1 t2 ...       frames 1/30 s apart: mean and worst-block difference (grain frozen)
//   node tools/frames.mjs probe <dbg.html> t0 t1 step      SDF at the camera position and raymarch step counts
//   node tools/frames.mjs eval  <dbg.html> 'js expression'
import {spawn} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL} from 'node:url';
let [mode,file,...rest]=process.argv.slice(2);
const opt={};rest=rest.filter(a=>{const m=a.match(/^--(\w+)=(.*)$/);if(m)opt[m[1]]=m[2];return!m});
const [SW,SH]=(opt.size||'640x384').split('x').map(Number);
const CH=[process.env.CHROME,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p&&fs.existsSync(p));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'seedfall-'));
const port=9900+Math.floor(Math.random()*90);
const chrome=spawn(CH,['--headless=new','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars',`--user-data-dir=${tmp}/prof`,`--remote-debugging-port=${port}`,`--window-size=${SW},${SH}`,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let code=0;
try{
 let list=[];for(let i=0;i<80&&!list.length;i++){try{list=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(p=>p.type==='page')}catch{}if(!list.length)await sleep(250)}
 const ws=new WebSocket(list[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pend={},errs=[];
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id])pend[d.id](d);
  if(d.method==='Runtime.exceptionThrown'){const x=d.params.exceptionDetails;errs.push(x.exception?.description||x.text)}
  if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')errs.push(d.params.args.map(a=>a.value??a.description).join(' '))};
 const call=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await call('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.result?.exceptionDetails)throw new Error(r.result.exceptionDetails.exception?.description||'eval failed');return r.result?.result?.value};
 await call('Runtime.enable');await call('Page.enable');
 await call('Emulation.setDeviceMetricsOverride',{width:SW,height:SH,deviceScaleFactor:1,mobile:false});
 await call('Page.navigate',{url:pathToFileURL(path.resolve(file)).href+'?t=0'});
 let ok;for(let i=0;i<120&&!(ok=await ev('!!window.__dbg'));i++)await sleep(250);
 const err=await ev('window.__err||""');if(err){console.log('SHADER ERRORS:\n'+err);code=1}
 if(errs.length){console.log('errors:',errs);code=1}
 if(!ok)throw new Error('no __dbg');
 if(mode==='shots'){console.log(await ev('(()=>{const e=__dbg.g.getExtension("WEBGL_debug_renderer_info");return e?__dbg.g.getParameter(e.UNMASKED_RENDERER_WEBGL):"?"})()'));}
 if(opt.q)await ev(`__dbg.setq(${opt.q})`);
 if(opt.freeze)await ev('__dbg.UA[79]=1');
 const times=rest.map(Number);
 if(mode==='shots'){
  const out=times.length&&isNaN(times[0])?rest.shift():'.';fs.mkdirSync(out,{recursive:true});
  for(const a of rest){const [t,tau]=a.split('@').map(Number);
   const u=await ev(`__dbg.shot(${t}${tau==null||isNaN(tau)?'':','+tau})`);
   const f=path.join(out,`${opt.tag||'f'}_${a.replace('@','i').padStart(6,'0')}.png`);fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));console.log(f)}
 }else if(mode==='time'){
  for(const t of times){let m=1e9;for(let k=0;k<5;k++)m=Math.min(m,await ev(`__dbg.time(${t},6)`));console.log(`t=${t}  ${m.toFixed(2)} ms (best of 5 batches)`)}
 }else if(mode==='pairs'){
  for(const t of times){const r=await ev(`(()=>{__dbg.UA[79]=1;const a=__dbg.px(${t},1),b=__dbg.px(${t}+1/30,1),B=16;let s=0,n=0,wb=0,wx=0,wy=0,l=0;
   for(let y=a.oy;y<a.oy+a.ph-B;y+=B)for(let x=a.ox;x<a.ox+a.pw-B;x+=B){let d=0;for(let j=0;j<B;j++)for(let i=0;i<B;i++){const k=((y+j)*a.W+x+i)*4;
    d+=Math.abs(a.b[k]-b.b[k])+Math.abs(a.b[k+1]-b.b[k+1])+Math.abs(a.b[k+2]-b.b[k+2]);l+=a.b[k]+a.b[k+1]+a.b[k+2]}
    d/=B*B*3;s+=d;n++;if(d>wb){wb=d;wx=x;wy=y}}
   return{mean:+(s/n).toFixed(2),worstBlock:+wb.toFixed(1),at:[wx,a.H-wy],lum:+(l/n/B/B/3).toFixed(1)}})()`);console.log(`t=${t}`,JSON.stringify(r))}
 }else if(mode==='probe'){
  const [t0,t1,st]=times;
  for(let t=t0;t<=t1+1e-6;t+=st){const r=await ev(`__dbg.probe(${t})`);console.log(`t=${t.toFixed(2)} sdf@cam=${r.sdfAtCam.toFixed(3)} steps avg ${r.avgSteps.toFixed(1)} max ${r.maxSteps}`)}
 }else if(mode==='eval'){console.log(JSON.stringify(await ev(rest.join(' ')),null,1))}
 if(errs.length){console.log('errors:',errs);code=1}
 ws.close();
}catch(e){console.error('failed:',e);code=1}
chrome.kill();await sleep(300);fs.rmSync(tmp,{recursive:true,force:true});process.exit(code);
