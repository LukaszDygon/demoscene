(()=>{ // camera-inside-geometry check: for each sampled bar, the smallest distance from the eye to any opaque instance's bounding box, relative to the focus distance
const bad=[];let worst=[1e9,0];
for(let t=-1;t<96;t+=.05){__dbg.go(t);let best=1e9,bi='';
 for(const k of[0,1,2,3,4,5,9]){const b=buf[k];for(let i=0;i<cnt[k];i++){const o=i*16;let d2=0;
  for(let r=0;r<3;r++){const c=b[o+r*4+3],h=(Math.abs(b[o+r*4])+Math.abs(b[o+r*4+1])+Math.abs(b[o+r*4+2]))/2,d=Math.max(Math.abs(eye[r]-c)-h,0);d2+=d*d}
  if(d2<best){best=d2;bi=k+':'+i+' size '+[0,1,2].map(r=>(Math.abs(b[o+r*4])+Math.abs(b[o+r*4+1])+Math.abs(b[o+r*4+2])).toFixed(2))+' at '+[0,1,2].map(r=>b[o+r*4+3].toFixed(1))}}}
 const d=Math.sqrt(best),rel=d/foc;if(rel<worst[0])worst=[rel,t];
 if(d<zn*1.2)bad.push(t.toFixed(2)+' d='+d.toFixed(3)+' near='+zn.toFixed(3)+' foc='+foc.toFixed(2)+' eye '+eye.map(v=>v.toFixed(2))+' -> '+bi)}
return (bad.length?bad.length+' samples with geometry inside the near plane:\n'+bad.filter((_,i)=>i%Math.ceil(bad.length/25)==0).join('\n'):'no geometry inside the near plane')+'\nclosest relative distance '+worst[0].toFixed(3)+' at bar '+worst[1].toFixed(2)})()
