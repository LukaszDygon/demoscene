#!/usr/bin/env node
// Headless Chrome with the real GPU: loads a debug build and evaluates an expression (or a script file) in it.
//   node tools/probe.mjs <page.html> '<js expression returning JSON-able value>'
import {spawn} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL} from 'node:url';
const [file,expr]=process.argv.slice(2);
const CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'probe-'));const port=9300+Math.floor(Math.random()*600);
const chrome=spawn(CH,['--headless=new','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist',`--user-data-dir=${tmp}/prof`,`--remote-debugging-port=${port}`,'--window-size=1280,720','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 let list=[];for(let i=0;i<60&&!list.length;i++){try{list=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(p=>p.type==='page')}catch{}if(!list.length)await sleep(250)}
 const ws=new WebSocket(list[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pend={},errs=[];
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id])pend[d.id](d);
  if(d.method==='Runtime.exceptionThrown'){const x=d.params.exceptionDetails;errs.push((x.exception?.description||x.text||'').slice(0,3000))}
  if(d.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(d.params.type))errs.push(d.params.args.map(a=>a.value??a.description).join(' ').slice(0,600))};
 const call=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 await call('Runtime.enable');await call('Page.enable');
 await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:+(process.env.DPR||1.5),mobile:false});
 await call('Page.navigate',{url:pathToFileURL(path.resolve(file)).href+(process.env.Q||'')});await sleep(+process.env.WAIT||1500);
 const src=fs.existsSync(expr)?fs.readFileSync(expr,'utf8'):expr;
 const r=await call('Runtime.evaluate',{expression:src,returnByValue:true,awaitPromise:true});
 const v=r.result?.result?.value;
 console.log(typeof v==='string'?v:JSON.stringify(v??r.result,null,1));
 if(errs.length)console.log('ERRORS:\n'+[...new Set(errs)].join('\n'));
 ws.close();
}finally{chrome.kill();await sleep(400);try{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:200})}catch{}}
