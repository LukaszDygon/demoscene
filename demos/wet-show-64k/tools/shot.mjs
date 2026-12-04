#!/usr/bin/env node
// Frame capture / frame timing / pop detection for the intro, in headless Chrome ON THE GPU (Node >= 22, no deps).
//
//   node tools/shot.mjs <outdir> [--size 640x360] [--html path] <cmd> ...
//     12.5      render song time 12.5 s (the page replays the fixed simulation steps up to it) -> <outdir>/f_0012.50.png
//     -1        the start screen
//     p12.5     pair test: mean / worst-block absolute difference between the frames at t and t+1/30 (0..255)
//     f12.5     GPU frame time at t: 60 x (one sim step + one render), then readPixels; ms per frame
//     x<expr>   evaluate a JS expression in the page and print the result
//     s12.5     luminance statistics of the frame at t (mean, p5, p50, p95, fraction near black / near white)
// Times must be given in ascending order to avoid replays from zero.
import {spawn} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';
const args=process.argv.slice(2);const out=args.shift();
let size='640x360',html=path.join(path.dirname(fileURLToPath(import.meta.url)),'../dist/wet-show-64k.fable-5.2-high.html');
const cmds=[];
while(args.length){const a=args.shift();if(a==='--size')size=args.shift();else if(a==='--html')html=args.shift();else cmds.push(a)}
fs.mkdirSync(out,{recursive:true});
const CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wet-shot-'));
const port=9300+Math.floor(Math.random()*600);
const [W,Hh]=size.split('x').map(Number);
const chrome=spawn(CH,['--headless=new','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist',`--user-data-dir=${tmp}/prof`,`--remote-debugging-port=${port}`,`--window-size=${W},${Hh}`,'--hide-scrollbars','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let code=0;
try{
  let list=[];for(let i=0;i<80&&!list.length;i++){try{list=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(p=>p.type==='page')}catch{}if(!list.length)await sleep(250)}
  const ws=new WebSocket(list[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend={},errs=[];
  ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id])pend[d.id](d);
    if(d.method==='Runtime.exceptionThrown'){const x=d.params.exceptionDetails;errs.push(x.exception?.description||x.exception?.value||x.text)}
    if(d.method==='Runtime.consoleAPICalled'&&(d.params.type==='error'||d.params.type==='warning'))errs.push(d.params.args.map(a=>a.value??a.description).join(' '))};
  const call=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
  const ev=async x=>{const r=await call('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.result?.exceptionDetails)throw new Error(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text);return r.result?.result?.value};
  await call('Runtime.enable');await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride',{width:W,height:Hh,deviceScaleFactor:1,mobile:false});
  await call('Page.navigate',{url:pathToFileURL(path.resolve(html)).href+'#dev'});
  for(let i=0;i<40&&!(await ev('typeof __s')==='function');i++)await sleep(250);
  if(errs.length){console.log('load errors:',errs);errs.length=0}
  console.log('renderer:',await ev(`(()=>{const g=document.createElement('canvas').getContext('webgl2');const e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'})()`),'canvas',await ev('document.querySelector("canvas").width+"x"+document.querySelector("canvas").height'));
  const STAT=`(b=>{const n=b.length/4,h=new Uint32Array(256);let s=0;for(let i=0;i<b.length;i+=4){const l=(b[i]*.2126+b[i+1]*.7152+b[i+2]*.0722)|0;h[l]++;s+=l}
    const pc=q=>{let a=0;for(let i=0;i<256;i++){a+=h[i];if(a>=q*n)return i}return 255};let lo=0,hi=0;for(let i=0;i<8;i++)lo+=h[i];for(let i=250;i<256;i++)hi+=h[i];
    let sat=0,bad=0;for(let i=0;i<b.length;i+=4){const mx=Math.max(b[i],b[i+1],b[i+2]),mn=Math.min(b[i],b[i+1],b[i+2]);sat+=mx?(mx-mn)/mx:0}
    return{mean:+(s/n).toFixed(1),p5:pc(.05),p50:pc(.5),p95:pc(.95),black:+(lo/n).toFixed(3),white:+(hi/n).toFixed(3),sat:+(sat/n).toFixed(3)}})`;
  for(const c of cmds){
    const t0=Date.now();
    if(c[0]==='p'){const t=+c.slice(1);
      const r=await ev(`(()=>{const a=__s(${t},1),b=__s(${t}+1/30,1),W=document.querySelector('canvas').width,H=a.length/4/W,bw=16,bh=9,S=new Float64Array(bw*bh),N=new Float64Array(bw*bh);let s=0;
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,d=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3;s+=d;const k=(y*bh/H|0)*bw+(x*bw/W|0);S[k]+=d;N[k]++}
        let m=0;for(let k=0;k<S.length;k++)m=Math.max(m,S[k]/N[k]);return{t:${t},mean:+(s/(W*H)).toFixed(2),worstBlock:+m.toFixed(2)}})()`);
      console.log('pair',JSON.stringify(r));
    }else if(c[0]==='f'){const t=+c.slice(1);
      const r=await ev(`__f(${t},60)`);console.log('frame time at',t,'=',r.toFixed(2),'ms');
    }else if(c[0]==='x'){   // x<js expression>: evaluate in the page
      console.log('eval',JSON.stringify(await ev(c.slice(1))));
    }else if(c[0]==='s'){const t=+c.slice(1);
      console.log('stat',t,JSON.stringify(await ev(`${STAT}(__s(${t},1))`)));
    }else{const t=+c;
      const d=await ev(`__s(${t})`);
      const f=path.join(out,`f_${t<0?'start':t.toFixed(2).padStart(7,'0')}.png`);
      fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
      console.log(f,(Date.now()-t0)+'ms');
    }
    if(errs.length){console.log('errors:',errs);errs.length=0;code=1}
  }
  ws.close();
}catch(e){console.error('shot failed:',e);code=1}
chrome.kill();await sleep(300);fs.rmSync(tmp,{recursive:true,force:true});process.exit(code);
