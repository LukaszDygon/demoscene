(()=>{ // is anything standing between the camera and what it is aimed at? Ray from eye to target against every opaque instance's bounding box.
const out=[];let last='';
for(let t=-1;t<96;t+=.125){__dbg.go(t);const d=[0,1,2].map(r=>tgt[r]-eye[r]);let hit=null;
 for(const k of[0,1,2,3,4,5,9]){const b=buf[k];for(let i=0;i<cnt[k];i++){const o=i*16;let t0=0,t1=1;
  for(let r=0;r<3&&t0<=t1;r++){const c=b[o+r*4+3],h=(Math.abs(b[o+r*4])+Math.abs(b[o+r*4+1])+Math.abs(b[o+r*4+2]))/2;
   if(Math.abs(d[r])<1e-9){if(Math.abs(eye[r]-c)>h)t0=2}else{let a=(c-h-eye[r])/d[r],e=(c+h-eye[r])/d[r];if(a>e)[a,e]=[e,a];t0=Math.max(t0,a);t1=Math.min(t1,e)}}
  if(t0<=t1&&t0<.8&&(!hit||t0<hit[0]))hit=[t0,k+' size '+[0,1,2].map(r=>(Math.abs(b[o+r*4])+Math.abs(b[o+r*4+1])+Math.abs(b[o+r*4+2])).toFixed(2))+' at '+[0,1,2].map(r=>b[o+r*4+3].toFixed(1))+' mat '+b[o+15].toFixed(2)]}}
 if(hit){const s=hit[1];if(s!=last)out.push('bar '+t.toFixed(2)+' blocked at '+(hit[0]*100|0)+'% of the way: list '+s);last=s}else last=''}
return out.length?out.join('\n'):'the line of sight to every target is clear'})()
