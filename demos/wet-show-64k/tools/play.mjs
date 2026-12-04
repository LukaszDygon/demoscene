#!/usr/bin/env node
// Drives the real page (no dev gate) in headless Chrome on the GPU: clicks to start, then a script of waits, keys
// and clicks, with screenshots. For the parts the dev gate cannot reach: live audio clock, seeking, the encore.
//   node tools/play.mjs <outdir> <step> ...     steps: w2.5 (wait s) | k<Key> (key down+up) | h<Key> (hold key 1.5 s)
//                                                       c<x>,<y> (click at page px) | m<x>,<y> (move) | s<name> (screenshot)
//                                                       x<js> (evaluate)
import {spawn} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';
const args=process.argv.slice(2),out=args.shift();fs.mkdirSync(out,{recursive:true});
const html=path.join(path.dirname(fileURLToPath(import.meta.url)),'../dist/wet-show-64k.fable-5.2-high.html');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wet-play-')),port=9300+Math.floor(Math.random()*600);
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required',`--user-data-dir=${tmp}/prof`,`--remote-debugging-port=${port}`,'--window-size=960,540','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let code=0;
try{
  let list=[];for(let i=0;i<80&&!list.length;i++){try{list=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(p=>p.type==='page')}catch{}if(!list.length)await sleep(250)}
  const ws=new WebSocket(list[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend={},errs=[];
  ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id])pend[d.id](d);
    if(d.method==='Runtime.exceptionThrown'){const x=d.params.exceptionDetails;errs.push(x.exception?.description||x.exception?.value||x.text)}
    if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')errs.push(d.params.args.map(a=>a.value??a.description).join(' '))};
  const call=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
  await call('Runtime.enable');await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
  await call('Page.navigate',{url:pathToFileURL(path.resolve(html)).href});await sleep(1500);
  const mouse=(type,x,y)=>call('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',clickCount:1});
  for(const a of args){const v=a.slice(1);
    if(a[0]==='w')await sleep(+v*1000);
    else if(a[0]==='k'||a[0]==='h'){const p={key:v,code:v,windowsVirtualKeyCode:v===' '?32:v==='Enter'?13:v==='Escape'?27:v.length===1?v.toUpperCase().charCodeAt(0):0};
      await call('Input.dispatchKeyEvent',{type:'keyDown',...p});if(a[0]==='h')await sleep(1500);await call('Input.dispatchKeyEvent',{type:'keyUp',...p})}
    else if(a[0]==='c'){const [x,y]=v.split(',').map(Number);await mouse('mouseMoved',x,y);await mouse('mousePressed',x,y);await mouse('mouseReleased',x,y)}
    else if(a[0]==='m'){const [x,y]=v.split(',').map(Number);await mouse('mouseMoved',x,y)}
    else if(a[0]==='s'){const r=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,v+'.png'),Buffer.from(r.result.data,'base64'));console.log(path.join(out,v+'.png'))}
    else if(a[0]==='x'){const r=await call('Runtime.evaluate',{expression:v,returnByValue:true});console.log('eval',JSON.stringify(r.result?.result?.value))}
    if(errs.length){console.log('errors after',a,':',errs);errs.length=0;code=1}}
  ws.close();
}catch(e){console.error('play failed:',e);code=1}
chrome.kill();await sleep(300);fs.rmSync(tmp,{recursive:true,force:true});process.exit(code);
