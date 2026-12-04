// SEEDFALL - picture. Everything on screen is a pure function of song time (plus idle time on the start screen).
const D=document,C=D.getElementById('c'),g=C.getContext('webgl2',{alpha:!1,antialias:!1,powerPreference:'high-performance'});
g.getExtension('EXT_color_buffer_float');
const HEAD="$HEAD$",VSRC="$VS$",SC="$SCENE$";
const mk=(fs,ch,vs)=>{const p=g.createProgram();[vs||VSRC,fs].map((s,i)=>{const o=g.createShader(i?35632:35633);
 g.shaderSource(o,'#version 300 es\n#define CH '+ch+'\n'+HEAD+(i?'out vec4 O;':'')+s);g.compileShader(o);
 /*DBG*/if(!g.getShaderParameter(o,35713)){const L=g.getShaderInfoLog(o);window.__err=(window.__err||'')+'CH'+ch+(i?' FS ':' VS ')+L+'\n'+(L.match(/0:(\d+)/)?g.getShaderSource(o).split('\n')[+L.match(/0:(\d+)/)[1]-1].slice(0,300):'')+'\n'}/*END*/
 g.attachShader(p,o)});g.linkProgram(p);return p};
const PS=[0,1,2,3].map(i=>mk(SC,i)),PD=mk("$DOF$",0),PP=mk("$PFS$",0,"$PVS$"),PB=mk("$BRT$",0),PL=mk("$BLUR$",0),PR=mk("$RAY$",0),PO=mk("$POST$",0);
const tgt=()=>{const t=g.createTexture(),f=g.createFramebuffer();g.bindTexture(3553,t);[10241,10240].map(k=>g.texParameteri(3553,k,9729));[10242,10243].map(k=>g.texParameteri(3553,k,33071));
 g.bindFramebuffer(36160,f);g.framebufferTexture2D(36160,36064,3553,t,0);return{t,f}};
const size=(o,w,h)=>{g.bindTexture(3553,o.t);g.texImage2D(3553,0,34842,o.w=w,o.h=h,0,6408,5131,null)};
const TS=tgt(),TD=tgt(),B1=tgt(),B2=tgt(),B3=tgt();
// noise texture: R random, G = R shifted by (37,17) so one fetch gives two z-slices, B and A independent
{const n=new Uint8Array(262144);let s=7;const r=()=>(s=(s*1103515245+12345)&0x7fffffff)>>16&255;
 for(let i=0;i<65536;i++){n[i*4]=r();n[i*4+2]=r();n[i*4+3]=r()}
 for(let y=0;y<256;y++)for(let x=0;x<256;x++)n[(y*256+x)*4+1]=n[((y-17&255)*256+(x-37&255))*4];
 g.activeTexture(33987);g.bindTexture(3553,g.createTexture());g.texImage2D(3553,0,6408,256,256,0,6408,5121,n);
 g.texParameteri(3553,10241,9729);g.texParameteri(3553,10240,9729);g.activeTexture(33984)}
const UA=new Float32Array(96),set=(i,...v)=>UA.set(v.flat(),i*4);
let W,H,pw,ph,ox,oy,sw,sh,Q=1;
const setq=q=>{Q=q;sw=Math.round(160*q)*4;sh=Math.round(96*q)*4;size(TS,sw,sh);size(TD,sw,sh);[B1,B2,B3].map(b=>size(b,sw/4,sh/4))};
const fit=()=>{const r=Math.min(devicePixelRatio,2,1920/innerWidth);W=C.width=innerWidth*r|0;H=C.height=innerHeight*r|0;
 pw=Math.min(W,H*5/3|0);ph=pw*.6|0;ox=W-pw>>1;oy=H-ph>>1};
onresize=fit;fit();setq(1);
const pass=(p,o,a,b,c,pts)=>{g.bindFramebuffer(36160,o?o.f:null);o?g.viewport(0,0,o.w,o.h):g.viewport(ox,oy,pw,ph);g.useProgram(p);
 if(!p.u){p.u=g.getUniformLocation(p,'U');['uA','uB','uC','uN'].map((n,i)=>g.uniform1i(g.getUniformLocation(p,n),i))}
 g.uniform4fv(p.u,UA);[a,b,c].map((t,i)=>{if(t){g.activeTexture(33984+i);g.bindTexture(3553,t.t)}});
 pts?g.drawArrays(0,0,pts):g.drawArrays(4,0,3)};

// ---- maths
const {sin,cos,min,max,sqrt,abs,PI,floor,hypot,exp,pow}=Math;
const cl=x=>x<0?0:x>1?1:x,mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>(x=cl((x-a)/(b-a)),x*x*(3-2*x));
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),nrm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)},
 crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 mixv=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
// keyframes [[t,...values],...] through a smooth cubic (non-uniform Catmull-Rom)
const key=(k,t)=>{let i=0;while(i<k.length-2&&t>k[i+1][0])i++;const a=k[i],b=k[i+1],p=k[i-1]||a,n=k[i+2]||b,h=b[0]-a[0],u=cl((t-a[0])/h),u2=u*u,u3=u2*u;
 return a.slice(1).map((_,j)=>{j++;const m0=(b[j]-p[j])/(b[0]-p[0])*h,m1=(n[j]-a[j])/(n[0]-a[0])*h;
  return(2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*m0+(3*u2-2*u3)*b[j]+(u3-u2)*m1})};
const S=SONG.S,END=S[6];
const gh=(x,z)=>sin(x*.021+1.3)*cos(z*.017)*6+sin(x*.05+z*.043)*1.5-5.78;

// ---- choreography: fills the uniform block for song time t (tau = t + idle time)
const KA_SEED=[[0,-12,118,70],[7,-8,104,52],[14,6,62,26],[20,3,22,8],[24,.5,5,1.5],[26,0,.42,0],[28.8,0,-1.6,0]],
 KA_CAM=[[0,.4,-.7,3.4,2.6],[6,1.5,.5,5,2.4],[11,2,5,9,1.9],[17,4,6,12,1.8],[21,5,2,11,1.9],[24,2,-2.8,4.5,2.1],[26,1.8,.9,5,2.3],[28.8,.8,2.4,2.6,2.6]];
const REL=S[3]+28.8,ANC=[-14,320,52],
 air=(q,tau)=>{const f=ss(26,19,q),sd=add(key(KA_SEED,q),[sin(tau*.9)*1.3,sin(tau*1.3)*.5,cos(tau*.7)*1.3],f),c=key(KA_CAM,q);
  return[sd,add(sd,c),c[3],nrm([.18*sin(tau*.7)*f+.1,1,.18*cos(tau*.53)*f])]},
 // the one seed we follow out of the flower: it moves like the rest (see the particle shader)
 hero=rc=>{const ag=rc-3.2,r=1.7+3.2*(1-exp(-ag*.6))+.22*ag,ph=1.1+.22*ag,w=.25+.07*ag;
  return[.92*cos(ph)*r+sin(ag*.9)*w,.39*r+1.2+2.6*ag+sin(ag*1.1)*.5*w,.92*sin(ph)*r+cos(ag*.8)*w]},
 DUSK=[nrm([-.45,.22,-.85]),[1,.55,.25],[.2,.14,.32],[.85,.42,.28]],DUSK2=[nrm([.25,.1,-.9]),[1,.42,.16],[.14,.12,.3],[.75,.35,.25]];
const state=(t,tau)=>{
 let ch=0,seed,ss_=.35,sax=[0,1,0],sop=1,ro,ta,foc=2,aper=.5,expo=.8,sun=nrm([.25,.33,-.9]),suni=2,sunc=[1,.7,.4],fogd=.0025,
  zen=[.2,.3,.42],hor=[.7,.5,.3],haze=.6,cloud=.45,pa=[.7,.7,1,0],pb=[0,0,0,0],fade=0,iris=0,leak=0,glow=1,rays=.5,fadec=[.02,.01,.005],
  pm=0,pp=[60,.12,1,0],pq=[0,0,0,0],psy=0,loc=0,raysrc,fdist,np=1500,tint=[1,1,1];
 if(t<S[1]){
  [seed,ro,foc,sax]=air(t,tau);ta=add(seed,[0,.35,0]);
  aper=mix(.9,.35,ss(4,12,t))+.5*ss(24,28,t);
  // the down opens and closes a little, as if it breathed
  sop=(1-.9*ss(26.3,28.3,t))*(.94+.06*sin(tau*1.1));
  fade=ss(27,28.8,t);iris=1;glow=mix(1,.45,ss(20,26,t));
  // on the start screen the seed glows and dims, slowly: the only invitation there is
  if(!t)glow=1+.35*sin(tau*1.6);pb=[0,0,0,ss(9,1,t)];
  loc=t/S[1];
 }else if(t<S[2]){
  // SOIL
  const u=t-S[1],sx=y=>{const k=ss(1,5,y);return[sin(y*.21)*.9*k+sin(y*1.3)*.07,y,(cos(y*.17)*.9-.9)*k+(cos(y*1.1)-1)*.07]};
  ch=1;seed=[0,.05,0];ss_=1.1+.04*sin(u*3.49)*ss(14,8,u);sax=nrm([-.55,.6,-.3]);sop=0;pm=1;
  const ht=.45+ss(14,20,u)*2.6+pow(cl((u-20)/8.8),1.6)*30,bud=sx(ht),lamp=mixv(add(seed,[0,.7,0]),add(bud,[0,.12,.1]),ss(14,17,u)),
   pulse=.75+.25*pow(.5+.5*sin(u/1.8*PI*2),3),li=(.25+ss(1,8,u)*1.1)*pulse+ss(20,26,u)*.6,day=ss(23,28.8,u);
  pa=[ss(8,17,u)*6.4,u<14?0:ht,day*day,ss(2.5,12,u)*9];pb=[...lamp,li];
  const an=.6+u*.11,rr=mix(2.1,3.1,ss(2,12,u)),cy=mix(.9,.55,ss(4,14,u));
  ro=[sin(an)*rr,cy,cos(an)*rr];ta=[0,mix(0,.8,ss(3,8,u))-.7*ss(9,13,u)+1.*ss(14,19,u),0];foc=mix(2.6,1.9,ss(2,12,u));
  if(u>19){const k=ss(19,23.5,u),c=sx(max(ht-3.6,.8)),a2=an+1.5;
   ro=mixv(ro,add(c,[sin(a2)*.9,0,cos(a2)*.9]),k);ta=mixv(ta,add(bud,[0,.3,0]),k);foc=mix(foc,1.5,k)}
  aper=.16;fogd=.03;expo=1.1;glow=0;tint=[1.05,.97,.9];
  fade=max(ss(3.5,0,u),ss(27.2,28.8,u));iris=u<5?1:0;if(u>5)fadec=[1.3,1.05,.7];
  rays=.9*day;raysrc=nrm(add(sx(60),ro,-1));
  pp=[9,.02,.15,0];loc=u/28.8;
  fdist=hypot(...add(u<14?seed:bud,ro,-1));
 }else if(t<S[3]){
  // FOREST
  const u=t-S[2],H=.35+33*pow(u/58.8,1.25),tp=[sin(H*.5)*.3,H,(cos(H*.37)-1)*.3],an=.5+u*.085,k=ss(0,10,u),k2=ss(34,50,u);
  ch=2;seed=add(tp,[0,-.3,0]);sop=0;ss_=.3+.2*ss(40,58,u);
  const cr=3.3+.22*sin(u*.21)*k;
  ro=[sin(an)*cr,H+mix(1.3,.4,k)-1.3*k2,cos(an)*cr];ta=add(tp,[0,mix(0,.7,k)+.5*k2,0]);foc=mix(2.2,1.55,k);
  psy=ss(8,50,u);
  pa=[H,0,0,0];
  sun=nrm([.35,.85,-.4]);suni=3;sunc=[1,.8,.5];
  zen=mixv([.1,.16,.06],[.2,.08,.2],psy);hor=mixv([.07,.11,.04],[.28,.12,.18],psy);haze=.25;fogd=.045+.5*pow(ss(54,58.8,u),2);
  hor=mixv(hor,[1.2,.8,.45],ss(54,58.8,u));
  // the bud at the tip glows on the pulse
  aper=.14;expo=1;glow=.5+.3*exp(-((u/.3)%2)*1.6);rays=.6;tint=[.97,1.02,.93];
  fade=max(ss(2.5,0,u),ss(57,58.8,u));fadec=[1.3,1.05,.7];leak=.5*ss(3.5,1,u);
  pm=2;pp=[12,.035,.3,8+psy*16];pq=[...tp,1.2];np=2600;loc=u/58.8;
  fdist=hypot(...add(tp,ro,-1));
 }else if(t<S[5]){
  // BLOOM, then the SKY: one continuous flight, the scene program changes when only sky is in frame
  const u=t-S[3],rc=t-REL,v=t-S[4],sky=t>=S[4],hp=hero(rc),
   kf=key(u<14.4?[[0,9.5,-4,3,2.2],[8,11,-1,2.5,2.6],[14.4,12.5,1,2.3,2.9]]:u<21.6?[[14.4,10.5,9.5,1.8,.8],[21.6,8.2,7.6,1.9,1.25]]:u<28.8?[[21.6,17,1.5,2.2,3.6],[28.8,15,4,2.4,3.9]]:[[28.8,12,7.5,2,4.6],[45,15,5,2,5.4]],u),
   an=kf[3],k=ss(31,39,u),dn=ss(18,34,rc),dq=air(6,tau);
  ch=sky?0:3;psy=1;
  // petals open, the heart swells, then gives up its seeds and settles
  pa=sky?[.7,.7,1,0]:[pow(ss(5,23,u),.8),ss(13,26,u)*(1-.25*ss(31,41,u)),ss(27,30,u)*ss(41,35,u),0];
  pb=[0,sky?0:.5*sin(tau*.6)*pa[1],0,0];
  seed=rc>3.2?hp:[0,1,0];ss_=.35*ss(3.2,4.2,rc);sop=ss(3.3,5,rc);
  ro=[sin(an)*kf[0],kf[1],cos(an)*kf[0]];ta=[0,kf[2],0];foc=1.6;
  // let the others go: follow one seed up, then swing round behind it as it starts down
  ro=mixv(ro,add(hp,[sin(an)*5,-3.8,cos(an)*5]),k);ta=mixv(ta,hp,k);
  if(sky){
   seed=mixv(add(seed,ANC),dq[0],dn);sax=mixv(sax,dq[3],dn);
   // over the cloud deck, down through it, out underneath
   ro=add(seed,mixv(mixv([sin(an)*5,-3.8,cos(an)*5],[-3.5,3.2,5.5],ss(16.5,22,rc)),add(dq[1],dq[0],-1),ss(27,34,rc)));ta=add(seed,[0,.35*dn,0]);foc=mix(foc,dq[2],dn);
  }
  const dk=ss(4,21.6,v);
  sun=nrm(mixv(DUSK[0],DUSK2[0],dk));sunc=mixv(DUSK[1],DUSK2[1],dk);zen=mixv(DUSK[2],DUSK2[2],dk);hor=mixv(DUSK[3],DUSK2[3],dk);
  suni=2.6;haze=mix(.9,.55,dk);cloud=.75;fogd=sky?mix(.012,.006,dn):.006;
  aper=.3;expo=.85-.12*dk;glow=1;rays=.7;tint=[1.03,.97,1];
  fade=ss(3,0,u);fadec=[1.3,1.05,.7];
  leak=ss(13,16,u)*ss(24,17,u)*.5+.4*ss(27.5,29,u)*ss(33,29,u);
  pm=rc>0?3:0;pp=[40,.1,1,rc>0?3600:0];pq=[...(sky?ANC:[0,0,0]),rc];np=rc>0?5000:1500;
  loc=u/64.8;
 }else{
  // ENDING: it comes down as it did at the start, at dusk; night passes over it; by morning it is a dandelion,
  // and the last thing we see is the first thing we saw
  const u=t-S[5],q=6+min(u,11.4)*1.9,ni=ss(9.5,12.5,u)*ss(16,13.5,u),day=ss(13.5,16.5,u),gr=ss(12.8,19.6,u),up=max(u-19.7,0),w=ss(11.6,17,u);
  [seed,ro,foc,sax]=air(q,tau);ta=add(seed,[0,.35,0]);
  aper=mix(.9,.35,ss(4,12,q))+.5*ss(24,28,q)*(1-w);
  sop=1-ss(11.5,12.4,u);
  // camera backs off to take in the whole plant
  ro=mixv(ro,[4.5,3.6,8.2],w);ta=mixv(ta,[0,5.2,0],w);foc=mix(foc,1.5,w);fdist=mix(hypot(...add(seed,ro,-1)),10,w);
  if(up){seed=[sin(tau*.9)*.3+up*.3,10.4+up*1.3,up*.2];sop=ss(0,.5,up);glow=1}
  else glow=mix(1,.45,ss(20,26,q));
  sun=nrm(mixv(DUSK2[0],sun,day));sunc=mixv(DUSK2[1],sunc,day);zen=mixv(mixv(DUSK2[2],zen,day),[.02,.02,.07],ni);hor=mixv(mixv(DUSK2[3],hor,day),[.1,.07,.14],ni);
  suni=mix(2.6,2,day)*(1-.85*ni);haze=.55;cloud=mix(.75,.45,day);fogd=mix(.006,.0025,day);expo=mix(.73,.8,day);
  pb=[ni,gr,(1-day)*ss(4,10,u),0];
  fade=ss(20.5,21.6,u);fadec=[0,0,0];tint=mixv([1.03,.97,1],[1,1,1],day);
  if(up){pm=3;pp=[40,.1,1,40];pq=[0,8,0,up*5+4];np=1500;pb[3]=ss(0,1.5,up)}
  loc=u/21.6;
 }
 // a hand-held camera never quite stands still
 ta=add(ta,[sin(tau*.83)+sin(tau*1.37),sin(tau*.71)+cos(tau*1.13),sin(tau*.59)],(fdist||hypot(...add(seed,ro,-1)))*.004);
 const fw=nrm(add(ta,ro,-1)),rg=nrm(crs(fw,[0,1,0])),up=crs(rg,fw),fd=fdist||hypot(...add(seed,ro,-1));
 raysrc=raysrc||sun;
 const z=dot(raysrc,fw);
 set(0,tau,t,loc,psy);set(1,sw,sh,pw,ph);set(2,ro,foc);set(3,fw,fd);set(4,rg,aper);set(5,up,expo*fi*fi);set(6,seed,ss_);set(7,sax,sop);
 set(8,sun,suni);set(9,sunc,fogd);set(10,zen,haze);set(11,hor,cloud);set(12,pa);set(13,pb);set(14,fade,iris,leak,glow);
 set(15,.5+dot(raysrc,rg)*foc/z*.3,.5+dot(raysrc,up)*foc/z*.5,z>.05?rays:0,floor(tau*24));set(16,fadec,pm);set(17,ox,oy,0,0);set(18,pp);set(20,pq);set(21,tint,exp(-((t/.3)%(t>S[2]&&t<S[3]?2:3))*1.6));
 return[ch,np]};
const frame=(t,tau)=>{
 const [ch,np]=state(t,tau),pp=[...UA.slice(72,76)];
 pass(PS[ch],TS);
 pass(PD,TD,TS);
 g.enable(3042);g.blendFuncSeparate(1,771,0,1);pass(PP,TD,TS,0,0,np);g.disable(3042);
 pass(PB,B1,TD);
 set(18,1,0,0,0);pass(PL,B2,B1);set(18,0,1,0,0);pass(PL,B3,B2);
 pass(PR,B1,B3);
 set(18,pp);
 g.bindFramebuffer(36160,null);g.viewport(0,0,W,H);g.clearColor(0,0,0,1);g.clear(16384);
 pass(PO,0,TD,B3,B1)};

// ---- run
let A,song,idle=0,last=0,slow=0,nf=0,hold=0,back=6,up=9,f0=0,fi=1;
const QS=[1,.875,.75,.65,.56,.5],qt=location.search.slice(3);
let qi=0;
const loop=now=>{requestAnimationFrame(loop);
 const dt=min(now-last,100);last=now;
 let t=0;
 if(qt)return frame(+qt,+qt);
 if(song){t=A.currentTime-song.base;if(t>END+4){song.stop();song=0;f0=now;D.body.style.cursor='pointer'}}else idle+=dt/1e3;
 fi=min(1,(now-f0)/2500);
 // resolution governor, on frame pacing alone (GPU timer queries turned out too noisy to steer by): when 8 of the last
 // 20 frames ran late the scene target shrinks a step; when none did for a while it tries the step back up, and if
 // that try fails it waits twice as long before the next, so a heavy chapter costs a stutter or two, not a flutter
 slow+=dt>20;if(++nf==20){
  if(slow>7&&qi<5){if(up<3)back=min(back*2,64);setq(QS[++qi]);hold=back;up=9}
  else if(slow<2&&qi>0&&--hold<0){setq(QS[--qi]);hold=back;up=0}
  up++;slow=nf=0}
 frame(max(t,0),idle+max(t,0))};
onclick=()=>{if(!song){A=A||new AudioContext;A.resume().then(()=>{song=song||SONG.live(A);D.body.style.cursor='none'})}};
// draw once with every scene program into a small target: the shaders are compiled before the first frame, so no chapter opens with a hitch
state(0,0);PS.map(p=>pass(p,B1));
requestAnimationFrame(loop);
/*DBG*/window.__dbg={g,UA,C,setq,frame,state,live:()=>[Q,back,song?+(A.currentTime-song.base).toFixed(1):-1],TS,TD,B1,B3,B2,pass,PS,PD,PP,PB,PL,PR,PO,
 rd(o){g.bindFramebuffer(36160,o.f);const f=new Float32Array(o.w*o.h*4);g.readPixels(0,0,o.w,o.h,6408,5126,f);let nan=0,mx=0,sm=0;for(let i=0;i<f.length;i++){if(i%4==3)continue;const v=f[i];if(!(v==v)||!isFinite(v))nan++;else{mx=max(mx,v);sm+=v}}return{nan,mx,mean:sm/f.length*4/3}},
 shot(t,tau){frame(t,tau==null?t:tau);return C.toDataURL('image/png')},
 time(t,n=10){frame(t,t);const b=new Uint8Array(4);g.readPixels(0,0,1,1,6408,5121,b);const t0=performance.now();for(let i=0;i<n;i++)frame(t,t);g.readPixels(0,0,1,1,6408,5121,b);return(performance.now()-t0)/n},
 px(t){frame(t,t);const b=new Uint8Array(W*H*4);g.readPixels(0,0,W,H,6408,5121,b);return{W,H,ox,oy,pw,ph,b}},
 probe(t){const [ch]=state(t,t);UA[78]=1;pass(PS[ch],TS);UA[78]=0;const f=new Float32Array(sw*sh*4);g.readPixels(0,0,sw,sh,6408,5126,f);
  let mx=0,sm=0,cap=0;for(let i=0;i<sw*sh;i++){mx=max(mx,f[i*4+1]);sm+=f[i*4+1];if(f[i*4+1]>=f[3]&&0)cap++}
  return{sdfAtCam:f[0],maxSteps:mx,avgSteps:sm/(sw*sh)}}};/*END*/
