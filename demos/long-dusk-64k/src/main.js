// LONG DUSK 64k - part III. WebGL2: raytraced space, procedural sky, raster terrain, GPU-placed flora, capsule-soup animals.
const D=document,C=D.getElementById('c'),HC=D.getElementById('h'),X=HC.getContext('2d'),
 gl=C.getContext('webgl2',{antialias:false,depth:false,alpha:false,powerPreference:'high-performance'});
gl.getExtension('EXT_color_buffer_float');
const M=Math,{sin,cos,abs,min,max,sqrt,floor,exp,pow,hypot,atan2,PI}=M,BAR=SONG.BAR;
const COM="$COMMON$";
function prog(vs,fs){const p=gl.createProgram();
 [[35633,vs],[35632,fs]].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\n'+COM+s);gl.compileShader(h);
  /*DBG*/if(!gl.getShaderParameter(h,35713))console.error(gl.getShaderInfoLog(h));/*END*/gl.attachShader(p,h)});
 gl.linkProgram(p);/*DBG*/if(!gl.getProgramParameter(p,35714))console.error(gl.getProgramInfoLog(p));/*END*/
 const bi=gl.getUniformBlockIndex(p,'G');if(bi<1e6)gl.uniformBlockBinding(p,bi,0);
 p.u={};for(let i=gl.getProgramParameter(p,35718);i--;){const n=gl.getActiveUniform(p,i).name;p.u[n]=gl.getUniformLocation(p,n)}return p}
const FSV="$FS$",PSK=prog(FSV,"$SKY$"),PTE=prog("$TERV$","$TERF$"),PFL=prog("$FLOV$","$FLOF$"),PCA=prog("$CAPV$","$CAPF$"),
 PME=prog("$MEMV$","$MEMF$"),PPT=prog("$PTSV$","$PTSF$"),PBL=prog(FSV,"$BLUR$"),PPO=prog(FSV,"$POST$");
// ---------- small maths
const fr=x=>x-floor(x),rh=i=>fr(sin(i*91.17+7.3)*43758.55),cl=(x,a,b)=>min(max(x,a),b),sst=(a,b,x)=>(x=cl((x-a)/(b-a),0,1),x*x*(3-2*x)),
 lerp=(a,b,t)=>a+(b-a)*t,E=u=>sst(0,1,u),
 ad=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],sc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
 ma=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],ln=a=>hypot(...a),nm=a=>sc(a,1/(ln(a)||1)),mx=(a,b,t)=>ma(a,sb(b,a),t),UP=[0,1,0];
// terrain height: the same function as H() in common.glsl
const LK=(x,z)=>sst(0,10,min(min(x-222,266-x),42-abs(z))),H=(x,z)=>lerp(lerp(.35,1,sst(30,120,abs(z)))*(4*sin(x*.021+1.5*sin(z*.013))+3*sin(z*.019+1.2*sin(x*.015))+1.3*sin(x*.05+z*.031)*sin(z*.043-x*.027))
 +sst(140,520,abs(z+30*sin(x*.006)))*(95*pow(abs(sin(x*.0047+z*.0013+sin(z*.004))),.6)+50*sin(z*.0061+x*.0021)+40),-2.2,LK(x,z)),
 G=p=>[p[0],H(p[0],p[2]),p[2]],EL=x=>cl(.25-.002*x,-.7,1.2),SDJ=x=>{const e=EL(x);return[-cos(e)*.96,sin(e),cos(e)*.28]};
const h12=(x,y)=>(M.imul((M.imul(floor(x)|0,1597334673)^M.imul(floor(y)|0,-482951495))>>>0,1597334673)>>>0)*2.328306e-10,
 n2=(x,y)=>{const i=floor(x),j=floor(y),u=E(x-i),v=E(y-j);return lerp(lerp(h12(i,j),h12(i+1,j),u),lerp(h12(i,j+1),h12(i+1,j+1),u),v)};
// ---------- buffers
const BUF=(d,t=34962,u=35044)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b},
 AT=(l,b,n,s=0,o=0,dv=0)=>{gl.bindBuffer(34962,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,5126,0,s,o);gl.vertexAttribDivisor(l,dv)},
 VA=()=>{const v=gl.createVertexArray();gl.bindVertexArray(v);return v};
const UB=new Float32Array(216),UBO=BUF(UB.byteLength,35345,35048);gl.bindBufferBase(35345,0,UBO);
const gs=(i,a,b,c,d)=>UB.set([a,b,c,d],16+i*4);
const V0=VA();
// terrain grid, denser near the camera
const TN=250,tg=[],ti=[];for(let j=0;j<=TN;j++)for(let i=0;i<=TN;i++)tg.push(i/TN*2-1,j/TN*2-1);
for(let j=0;j<TN;j++)for(let i=0;i<TN;i++){const k=j*(TN+1)+i;ti.push(k,k+TN+1,k+1,k+1,k+TN+1,k+TN+2)}
const VT=VA();AT(0,BUF(new Float32Array(tg)),2);BUF(new Uint32Array(ti),34963);
// ---------- plant meshes: two poses per mesh (open / closed, extended / retracted)
let rs=1;const rn=()=>(rs=rs*16807%2147483647)/2147483647;
function mk(fn){const P=[],N=[],A=[],Q=[],I=[];let ps=1,vi=0;
 const vx=(p,n,a)=>{if(ps){P.push(...p);N.push(...n);A.push(...a)}else Q.push(...p);return vi++},
  tan=(c,v)=>nm(sb(c(min(v+.01,1)),c(max(v-.01,0)))),
  tube=(c,r,nv,na,m,sw)=>{const b=vi;for(let i=0;i<=nv;i++){const v=i/nv,p=c(v),t=tan(c,v),e1=nm(cr(t,abs(t[1])<.9?UP:[1,0,0])),e2=cr(t,e1);
   for(let j=0;j<=na;j++){const a=j/na*6.283,d=ad(sc(e1,cos(a)),sc(e2,sin(a)));vx(ma(p,d,r(v)),d,[sw(v),m,j/na,v])}}
   if(ps)for(let i=0;i<nv;i++)for(let j=0;j<na;j++){const k=b+i*(na+1)+j;I.push(k,k+na+1,k+1,k+1,k+na+1,k+na+2)}},
  blade=(c,s,nv,m,sw)=>{const b=vi;for(let i=0;i<=nv;i++){const v=i/nv,p=c(v),d=s(v),n=nm(cr(tan(c,v),d));vx(sb(p,d),n,[sw(v),m,0,v]);vx(ad(p,d),n,[sw(v),m,1,v])}
   if(ps)for(let i=0;i<nv;i++){const k=b+i*2;I.push(k,k+2,k+1,k+1,k+2,k+3)}};
 rs=7;fn(tube,blade,1);ps=0;vi=0;rs=7;fn(tube,blade,0);
 const v=VA();[P,N,Q,A].forEach((d,i)=>AT(i,BUF(new Float32Array(d)),i>2?4:3));BUF(new Uint16Array(I),34963);return[v,I.length]}
const MV=mk((T,B,o)=>{const h=2.7,top=[-.4,h,0];T(v=>[-.4*v*v,h*v,0],v=>.08-.045*v,6,5,0,v=>v*v);
 for(let k=0;k<5;k++){const a=(k/4-.5)*(o?2.3:.3)+(rn()-.5)*.25,L=1.25+rn()*.5,ca=cos(a),sa=sin(a);
  B(v=>[top[0]-(o*.3+.05)*v*L-.25*v*v*o,h+ca*L*v,sa*L*v],v=>[0,-sa,ca].map(q=>q*((o?.34:.1)*pow(sin(3.1*min(v*1.1,1)),.7)+.01)),7,1,v=>.9+.1*v)}
 for(let k=0;k<3;k++){const a=k*2.1+rn(),ca=cos(a),sa=sin(a);B(v=>[ca*v*.6,.05+v*(o?.5:.7)-v*v*.3*o,sa*v*.6],v=>[-sa*.12*sin(3*v),0,ca*.12*sin(3*v)],4,1,v=>v*.3)}}),
 ML=mk((T,B,o)=>{for(let k=0,n=4;k<n;k++){const a=k/n*6.28+rn(),L=.8+rn()*.8,ca=cos(a),sa=sin(a),st=v=>[ca*sin(v*.9)*L*.45,L*v,sa*sin(v*.9)*L*.45],tp=st(1);
  T(st,v=>.032-.014*v,5,4,0,v=>v*v*.8);
  T(v=>ad(tp,[0,.03+v*.32,0]),v=>.15*sqrt(sin(3.14*v))+.005,6,7,2,v=>.8);
  for(let j=0;j<5;j++){const b=j/5*6.28+a,cb=cos(b),sn=sin(b),R=v=>o?.08+.34*v:.03+.15*sin(3.*v),Y=v=>o?.06+.16*v-.12*v*v:.03+.37*v;
   B(v=>ad(tp,[cb*R(v),Y(v),sn*R(v)]),v=>[-sn*.075*sin(3.1*v),0,cb*.075*sin(3.1*v)],5,3,v=>.8)}}}),
 MM=mk((T,B,o)=>{for(let k=0;k<7;k++){const a=rn()*6.28,r=rn()*.24,h=(.14+rn()*.26)*(o?1:.1),x=cos(a)*r,z=sin(a)*r;T(v=>[x*(1+.4*v),h*v,z*(1+.4*v)],v=>.04-.01*v,2,5,4,v=>v)}}),
 MC=mk((T,B)=>{for(let j=0;j<3;j++)T(v=>{const a=v*7+j*2.09,r=.05*(1-v)+.012;return[cos(a)*r,v,sin(a)*r]},v=>.022-.012*v,26,5,6,v=>v*v*.15);
  for(let k=0;k<10;k++){const a=k/10*6.28+rn()*.5,L=.25+rn()*.2,ca=cos(a),sa=sin(a);B(v=>[ca*(.02+v*L*.6),1+v*.06-v*v*L*1.4,sa*(.02+v*L*.6)],v=>[-sa*.02,0,ca*.02],8,7,v=>.15+v*.85)}}),
 MH=mk(T=>{const ph=rn()*9;T(v=>[.015*sin(v*9+ph),v,.015*cos(v*7+ph)],v=>(.11+.035*sin(v*23+ph)+.03*sin(v*9))*(v>.86?1.55:1)*(1-.35*v)*sqrt(1-pow(v,14))+.004,22,9,5,v=>0)}),
 MG=mk(T=>{for(let k=0;k<9;k++){const a=rn()*6.28,r=rn()*.5,h=1.6+rn()*1.4,x=cos(a)*r,z=sin(a)*r,bx=rn()-.5,bz=rn()-.5;T(v=>[x+bx*v*v*.5,h*v,z+bz*v*v*.5],v=>.025-.017*v,6,4,8,v=>v*v)}}),
 MA=mk(T=>{T(v=>[cos(PI*v)*.5,sin(PI*v)*.62,0],v=>.075+.03*sin(PI*v*3+1)+.05*(1-sin(PI*v)),30,9,5,v=>0)}),
 MF=mk(T=>{for(let k=0;k<6;k++){const L=.5+rn()*1.3,dx=(rn()-.5)*.9,dz=(rn()-.5)*.9,x=(rn()-.5)*.6,z=(rn()-.5)*.6;T(v=>[x+dx*v*L,v*L,z+dz*v*L],v=>.09*(1-v)+.003,1,6,9,v=>0)}}),
 MR=mk(T=>{T(v=>[0,v*.8-.15,0],v=>.5*sqrt(sin(3.14*v))*(1+.15*sin(v*9))+.01,6,7,5,v=>0)});
// [mesh, cell, window, type, scale]
const FLORA=[[MA,1,2,7,160],[MH,75,30,4,48],[MC,26,24,3,16],[MV,4.6,56,0,1],[ML,3.5,48,1,1],[MR,5,40,5,.7],[MG,2.5,40,6,1],[MF,6,36,8,1],[MM,1.6,60,2,1]];
// ---------- capsules (instanced) and membranes (dynamic)
const cv=[],ci=[];[-1,-.7,-.4,-.15,0,1,1.15,1.4,1.7,2].forEach(s=>{for(let j=0;j<=16;j++)cv.push(s,j/16*6.283)});
for(let i=0;i<9;i++)for(let j=0;j<16;j++){const k=i*17+j;ci.push(k,k+17,k+1,k+1,k+17,k+18)}
const NCAP=3200,CB=new Float32Array(NCAP*12),VC=VA();AT(0,BUF(new Float32Array(cv)),2);BUF(new Uint16Array(ci),34963);
const CBB=BUF(CB.byteLength,34962,35048);for(let i=0;i<3;i++)AT(i+1,CBB,4,48,i*16,1);
const NMV=24000,MB=new Float32Array(NMV*10),VM=VA(),MBB=BUF(MB.byteLength,34962,35048);AT(0,MBB,3,40,0);AT(1,MBB,3,40,12);AT(2,MBB,4,40,24);
// CPU particles: dust kicked up by footfalls, breath on the cold night side
const NP=3000,PB=new Float32Array(NP*8),VPB=VA(),PBB=BUF(PB.byteLength,34962,35048);AT(0,PBB,4,32,0);AT(1,PBB,4,32,16);
let nc=0,nv=0,np=0;const pt=(p,s,c)=>{if(np<NP)PB.set([...p,s,...c,0],8*np++)},
 dust=(p,ag,i,el,n)=>{const dy=sst(-.05,.1,el),w=(1-ag/1.4)**2*.35;for(let q=0;q<n;q++){const a=q*6.28/n+i,r=.12+ag*.45;pt(ad(p,[cos(a)*r,.06+ag*.22,sin(a)*r]),.3+ag*.45,sc([.4*dy+.12,.15*dy+.16-.16*dy+.0,.06*dy+.2-.2*dy],w))}};
const cp=(a,ra,b,rb,c,m)=>{if(nc<NCAP)CB.set([...a,ra,...b,rb,...c,m],12*nc++)},
 mv=(p,c,u,v,tr,g)=>{if(nv<NMV)MB.set([...p,...c,u,v,tr,g],10*nv++)},
 quad=(a,b,c,d,col,tr,g,u0,u1,v0,v1)=>{mv(a,col,u0,v0,tr,g);mv(b,col,u0,v1,tr,g);mv(c,col,u1,v1,tr,g);mv(a,col,u0,v0,tr,g);mv(c,col,u1,v1,tr,g);mv(d,col,u1,v0,tr,g)},
 ik=(hp,ft,l1,l2,bd)=>{let v=sb(ft,hp);const d=ln(v),dd=min(d,(l1+l2)*.985);v=sc(v,1/d);
  const a=(l1*l1-l2*l2+dd*dd)/(2*dd),h=sqrt(max(l1*l1-a*a,0)),pp=nm(ma(bd,v,-dt(bd,v)));return[ma(ma(hp,v,a),pp,h),ma(hp,v,dd)]};
// space: stars to fly past
const sp=[];for(let i=0;i<2600;i++){const z=-30*pow(220,rn()),r=abs(z)*(.03+.35*rn()),a=rn()*6.28,w=rn();sp.push(cos(a)*r,sin(a)*r,z,abs(z)*.0016,lerp(1,.7,w),lerp(.62,.8,w),lerp(.45,1,w),0)}
const VS=VA(),SPB=BUF(new Float32Array(sp));AT(0,SPB,4,32,0);AT(1,SPB,4,32,16);
// ---------- render targets
let cw,ch,wx,wy,ww,wh,S,BA,BB,BC,BD,scl=1;
function tex(w,h){const t=gl.createTexture();gl.bindTexture(3553,t);gl.texStorage2D(3553,1,34842,w,h);
 [[10241,9729],[10240,9729],[10242,33071],[10243,33071]].forEach(([a,b])=>gl.texParameteri(3553,a,b));
 const f=gl.createFramebuffer();gl.bindFramebuffer(36160,f);gl.framebufferTexture2D(36160,36064,3553,t,0);return[t,f,w,h]}
function mkT(){const k=min(scl,sqrt(8.5e5/(ww*wh))),w=ww*k|0,h=wh*k|0;
 [S,BA,BB,BC,BD].forEach(x=>x&&(gl.deleteTexture(x[0]),gl.deleteFramebuffer(x[1]),x[4]&&gl.deleteRenderbuffer(x[4])));
 S=tex(w,h);const rb=gl.createRenderbuffer();gl.bindRenderbuffer(36161,rb);gl.renderbufferStorage(36161,33190,w,h);gl.framebufferRenderbuffer(36160,36096,36161,rb);S[4]=rb;
 BA=tex(w>>1,h>>1);BB=tex(w>>1,h>>1);BC=tex(w>>2,h>>2);BD=tex(w>>2,h>>2)}
function size(){const dp=min(devicePixelRatio||1,1.5);cw=C.width=innerWidth*dp|0;ch=C.height=innerHeight*dp|0;HC.width=innerWidth*devicePixelRatio|0;HC.height=innerHeight*devicePixelRatio|0;
 ww=cw;wh=cw/2.39|0;if(wh>ch){wh=ch;ww=ch*2.39|0}wx=(cw-ww)>>1;wy=(ch-wh)>>1;mkT()}
onresize=size;size();
// ---------- the herd: six-legged sailbacks with world-anchored feet
const HERD=[[32,-70,0,0],[56,-35,0,1],[64,70,0,2],[80,185,0,3],[112,262,0,4]];
const hs=(m,r,tc,i)=>{if(!m){const a=.45,w=.5,ph=r*2.1;return[a*(tc-(sin(w*tc+ph)-sin(ph))/w),a*(1-cos(w*tc+ph))]}
 if(m<4){const v=[0,1.8,2.2,1.6][m];return[v*tc+.35*sin(.5*tc+i),v+.175*cos(.5*tc+i)]}const L=5+rh(i)*4;return[L*(1-exp(-tc/4)),L/4*exp(-tc/4)]};
const HIDE=[.075,.06,.085],LEG=[.045,.035,.05],SAIL=[.05,.009,.025],DARK=[.02,.02,.02];
let SBS=[],FEET=[],TRL=[];
function sail(i,tc,ch){const jv=i==12||i==13||i==20||i==21,k=jv?.6:.88+.25*rh(i+9),row=i%3,HC2=[.07+.03*rh(i+40),.055+.012*rh(i+41),.08+.025*rh(i+42)],fx=jv?9.4:(floor(i/3)-2)*6+(rh(i)-.5)*1.6,fz=(row-1)*8+(jv?2.6:(rh(i+5)-.5)*1.6),m=ch[3],[s,spd]=hs(m,row,tc,i),
 P=u=>{const x=ch[1]+fx+u,z=ch[2]+fz+1.2*sin(u*.04+i);return[x,H(x,z),z]},p=P(s),q0=sb(P(s+.6),p);q0[1]=0;const fh=nm(q0),rt=[-fh[2],0,fh[0]];
 const rr=m>3?sst(7,13,tc):0,fd=m?(m>3?sst(9,14,tc):0):1-sst(.05,.4,spd),el=EL(p[0]),sr=lerp(.35,1,sst(-.08,.1,el))*(1-rr*.3),gw=sst(.02,-.1,el)*.49,
  SL=1.5*k,c=s/SL,yF=H(p[0]+fh[0]*1.4*k,p[2]+fh[2]*1.4*k),yB=H(p[0]-fh[0]*1.4*k,p[2]-fh[2]*1.4*k),
  Cn=[p[0],(yF+yB)/2+lerp(1.75,.62,rr)*k+.04*k*cos(4*PI*c)*min(spd,1)+.02*sin(tc*1.3+i),p[2]],
  fb=nm([fh[0]*2.8*k,yF-yB,fh[2]*2.8*k]),ub=cr(rt,fb);
 for(let j=0;j<3;j++)for(const sd of[-1,1]){const aj=(1-j)*1.05*k,hp=ma(ma(ma(Cn,fb,aj),rt,sd*.42*k),ub,-.18*k),ph=((j+(sd>0))%2)*.5,cc=c+ph,kf=floor(cc),u=cc-kf,
   FP=n=>G(ma(P(SL*(n+.31-ph)+aj),rt,sd*1.05*k));let F=FP(kf);
  if(u>.62){const w=(u-.62)/.38;F=mx(F,FP(kf+1),E(w));F[1]+=sin(PI*w)*.35*k*min(1,spd*1.5)}
  else{const ag=u*SL/max(spd,.05);if(ag<1.4&&spd>.15)dust(F,ag,i+j,el,5)}
  const[kn,ft]=ik(hp,F,1.2*k,1.35*k,nm(ad(ub,sc(rt,sd*.8))));cp(hp,.15*k,kn,.11*k,LEG,1);cp(kn,.1*k,ft,.055*k,LEG,1);cp(ft,.08*k,ma(ft,fh,.14*k),.06*k,LEG,1);FEET.push([ft,.55*k]);
  for(const sd2 of[-.25,.25])cp(ma(ft,fh,.1*k),.04*k,ma(ma(ft,fh,.3*k),rt,sd2*k),.025*k,LEG,1);
  if(u<.62&&(LK(ft[0],ft[2])>.5||EL(ft[0])<-.12)&&!TRL.some(q=>hypot(q[0]-ft[0],q[1]-ft[2])<.4))TRL.push([ft[0],ft[2],tc+ch[0]*BAR])}
 const rear=ma(Cn,fb,-1.25*k),fr2=ma(ma(Cn,fb,1.2*k),ub,.06*k);
 cp(rear,.5*k,Cn,.72*k,HC2,0);cp(Cn,.72*k,fr2,.56*k,HC2,0);
 cp(ma(rear,fb,-.3*k),.32*k,ma(ma(ma(rear,fb,-1.1*k),ub,-.35*k),rt,.3*k*sin(tc*1.3+i)),.07*k,HC2,0);
 const nb=ma(ma(fr2,fb,.35*k),ub,.3*k),hu=ma(ma(ma(nb,fh,1.25*k),UP,1.15*k),rt,.15*k*sin(tc*.7+i)),hd=m>3?G(ma(ma(p,fh,2.6*k),rt,.6*k)):G(ma(p,fh,3.4*k));hd[1]+=.35*k;
 let hp=mx(hu,hd,fd);hp[1]+=.05*k*sin(4*PI*c)*min(spd,1);{const bb=tc/BAR+ch[0],sg=m==3?UB[35]:i==4&&m==1?sst(0,.4,bb-56)*(1-sst(1.5,2.2,bb-56))+sst(2,2.4,bb-56)*(1-sst(3.5,4.2,bb-56)):0;if(sg>0)hp=mx(hp,ma(nb,nm(sb(m==3?DRm:ma(nb,UP,9),nb)),1.6*k),sg*.85)}
 if(i==8&&!m){const bb=tc/BAR+ch[0];hp=mx(hp,ma(ma(nb,nm(sb(LE,nb)),1.5*k),UP,.7*k),sst(42.2,42.9,bb)*(1-sst(43.5,44.2,bb)))}
 const c2=ma(ma(nb,fh,.9*k),UP,(.65-.5*fd)*k),BZ=u=>ad(ad(sc(nb,(1-u)*(1-u)),sc(c2,2*u*(1-u))),sc(hp,u*u));
 for(let q=0;q<5;q++)cp(BZ(q/5),(.36-.045*q)*k,BZ((q+1)/5),(.315-.045*q)*k,HC2,0);
 const hdir=nm(sb(hp,BZ(.85))),sn=ma(ma(hp,hdir,.55*k),UP,-.05*k);cp(hp,.19*k,sn,.09*k,HC2,0);
 {const c0=ma(hp,UP,.12*k),cs=[-1,1].map(sd=>ma(ma(ma(hp,hdir,-.4*k),UP,.5*k),rt,sd*.16*k));cs.forEach(c=>cp(c0,.04*k,c,.015*k,LEG,1));quad(c0,cs[0],cs[1],ma(c0,hdir,.01),SAIL,2,gw*2,0,1,0,1)}
 if(gw>.05){const a=(tc+i*.7)%3.2;if(a<2.2)for(let q=0;q<4;q++)pt(ma(ma(ma(sn,hdir,.15+a*.45),UP,a*.18+q*.05),rt,(q-1.5)*.05*a),.18+a*.35,sc([.07,.09,.11],(1-a/2.2)*gw*2))}
 for(const sd of[-1,1]){const e=ma(ma(ma(hp,hdir,.12*k),rt,sd*.15*k),UP,.08*k);cp(e,.05*k,e,.05*k,DARK,2+gw);
  if(fd>.3)cp(sn,.03*k,ma(ma(sn,UP,-.35*k*fd),rt,sd*.1*k+.04*sin(tc*8+sd)),.015*k,LEG,1)}
 const sh=SDJ(p[0]),tl=cl(sh[0]*rt[0]+sh[2]*rt[2],-1,1)*.45*sr;let qb,qt;
 for(let q=0;q<5;q++){const b=ma(ma(Cn,fb,(-1+q*.5)*k),ub,(.62-.05*abs(q-2))*k),L=(1.1+sin(PI*(q+.5)/5))*k*lerp(.75,1,sr),
   d=nm(ad(ad(ad(sc(ub,cos(tl)),sc(rt,sin(tl))),sc(fb,(q-2)*.13-(.12+(1-sr)*1.6))),sc(rt,.03*sin(tc*2.3+q+i)))),t=ma(b,d,L);
  cp(b,.05*k,t,.02*k,LEG,1);if(q)quad(qb,qt,t,b,SAIL,2.2,gw*2,(q-1)/4,q/4,0,1);qb=b;qt=t}
 SBS.push([Cn,fh,rt,hp,k])}
// ---------- hoppers: bipeds that hop in bursts and hide in a stone-coloured shell
const SHELL=[.3,.15,.08];let HOPS=[];
function hopper(i,tc,hc,h0,h1){const K=i>13?.62:1,sn=i?0:sst(h0-1.8,h0-1.2,tc)*(1-sst(h0-.1,h0+.1,tc)),per=.75+.5*rh(i+20),hl=.5+.3*rh(i+21),hd=.3,ph0=h0%per,L=ph0<hd?h0-ph0+hd:h0,
 te=tc<h0?tc:tc<h1?min(tc,L):L+tc-h1,hA=sst(L,L+.2,tc)*(1-sst(h1-.5,h1,tc)),n=floor(te/per),tau=te-n*per;
 let p=[hc[0]+cos(i*2.4)*(2+i*.18),hc[1]+sin(i*2.4)*(2+i*.18)],th=rh(i+22)*6.28,pp=p;
 for(let q=0;q<=n;q++){pp=p;const dx=hc[0]-p[0],dz=hc[1]-p[1];th+=(rh(i*37+q)-.5)*1.8;if(hypot(dx,dz)>5){const da=atan2(dz,dx)-th;th+=atan2(sin(da),cos(da))*.6}p=[p[0]+cos(th)*hl,p[1]+sin(th)*hl]}
 const w=tau<hd?tau/hd:1,lift=sin(PI*w),q=mx([pp[0],0,pp[1]],[p[0],0,p[1]],E(w)),f=[cos(th),0,sin(th)],rt=[-f[2],0,f[0]],sq=tau>hd&&tau<hd+.15?sin(PI*(tau-hd)/.15)*.07:0,
  Cn=ad(G(q),[0,(lerp(.42,.19,hA)-sq*(1-hA)+lift*.4*(1-hA)+sn*.22)*K,0]),gw=lerp(.4,1,1-hA);
 cp(ma(Cn,f,-.16*K),.26*K,ma(ma(Cn,f,.12*K),UP,.03+sn*.1),.235*K,SHELL,4+rh(i)*.3);if(tau>hd&&tau<hd+.8&&hA<.5)dust(G(q),(tau-hd)*1.4,i,.3,4);
 const hp=ma(ma(Cn,f,lerp(.4,.1,hA)*K*(1-sn*.4)),UP,lerp(.09,-.02,hA)*K+sn*.25);cp(ma(Cn,f,.15),.09,hp,.068,[.14,.08,.06],1);for(const sd of[-1,1])cp(ma(hp,f,.04),.012,ma(ma(ma(hp,f,.2*gw),UP,.16*gw),rt,sd*.07),.006,[.14,.08,.06],1);
 for(const sd of[-1,1]){cp(ma(ma(ma(hp,f,.03),rt,sd*.05),UP,.035),.022,ma(ma(ma(hp,f,.04),rt,sd*.05),UP,.035),.022,DARK,2);
  const hip=ma(ma(Cn,rt,sd*.13*K),UP,-.1*K);let F=mx(G(ma(ma(Cn,rt,sd*.15),f,.04)),ma(ma(hip,UP,-.2),f,-.12),lift);F=mx(F,ma(hip,UP,-.08),hA);
  const[kn,ft]=ik(hip,F,.2*K,.24*K,nm(ad(f,[0,.4,0])));cp(hip,.06*gw,kn,.045*gw,[.12,.07,.05],1);cp(kn,.04*gw,ft,.03*gw,[.12,.07,.05],1);cp(ft,.035*gw,ma(ft,f,.08),.025*gw,[.12,.07,.05],1)}
 cp(ma(Cn,f,-.3),.07,ma(ma(ma(Cn,f,-.3-.32*gw),UP,-.12+lift*.12),rt,.05*sin(tc*3+i)),.02,[.2,.1,.06],1);
 HOPS.push(Cn)}
// ---------- peekers: burrowing worms that look around and pull back when anything comes near
const PEEK=[.24,.08,.11];let LE=[0,0,0];
function peekers(t){const e=LE;if(e[0]>140)return;const cx=floor(e[0]/4),cz=floor(e[2]/4),ds=FEET.concat(HOPS.map(p=>[p]),[[e]]);
 for(let a=-9;a<10;a++)for(let c=-9;c<10;c++){const X=cx+a,Z=cz+c;if(h12(X+5,Z+9)>.12)continue;
  const x=(X+h12(X,Z+3))*4,z=(Z+h12(X+3,Z))*4,g=[x,H(x,z),z];let md=1e9;ds.forEach(f=>md=min(md,hypot(f[0][0]-x,f[0][2]-z)));
  const ex=sst(2.2,5,md)*(.8+.2*sin(t*.3+X))*sst(38,28,hypot(x-e[0],z-e[2]));cp(ma(g,[.12,-.03,0],1),.08,ma(g,[-.12,-.03,0],1),.08,SHELL,4.1);if(ex<.03)continue;
  let p=sb(g,[0,.05,0]);for(let q=0;q<4;q++){const np=ma(p,nm([sin(t*1.1+X+q*.6)*.3*ex,1,cos(t*.9+Z+q*.5)*.3*ex]),.17*ex);cp(p,.07-.008*q,np,.062-.008*q,PEEK,1);p=np}
  const hd=[cos(t*.5+X*3),.2,sin(t*.5+X*3)];cp(p,.06,ma(p,hd,.1),.045,PEEK,1);
  for(const sd of[-1,1]){const q=ma(ma(p,hd,.07),[-hd[2],0,hd[0]],sd*.035);cp(q,.018,q,.018,DARK,2.15)}}}
// ---------- wheelbacks: eight spoke-legs and a web, rolled across the day side by the night wind
const WEB=[.3,.09,.1],WHL=[];
function wheel(j,t){const R=1.15+.2*rh(j+60),d=3.2*(t-20*BAR)*(1+.08*rh(j+61)),x=30+9*j-d,z=34+j*3.2+3*sin(t*.2+j),f=nm([-1,0,.6*cos(t*.2+j)*.2]),ax=[-f[2],0,f[0]],th=d/R,sg=PI/4,
  ph=((th%sg)+sg)%sg-sg/2,Cn=[x,H(x,z)+R*cos(ph)+.05,z],rim=k=>{const a=th+k*sg;return ma(ma(Cn,UP,-R*cos(a)),f,-R*sin(a))};
 cp(ma(Cn,ax,-.3),.3,ma(Cn,ax,.3),.3,[.28,.12,.07],4.2);for(const sd of[-1,1]){const q=ma(Cn,ax,sd*.58);cp(q,.09,q,.09,DARK,2.1)}cp(ma(ma(Cn,f,.25),UP,.1),.12,ma(ma(Cn,f,.38),UP,.12),.08,[.2,.09,.06],1);
 WHL[j]=Cn;{const ag=((ph+sg/2)*R)/3.2;dust(G(rim(floor(.5-th/sg))),ag,j,.3,3)}for(let k=0;k<8;k++){const r=rim(k),r2=rim(k+1);cp(Cn,.08,r,.04,LEG,1);cp(r,.08,r,.08,LEG,1);if(k&1)quad(Cn,r,r2,ma(Cn,ax,.01),WEB,1.6,.1,0,1,0,1);FEET.push([r,.5])}}
// ---------- ribbonwings: four-winged gliders, boids, trailing tails
const NB=36,BR=[.2,.1,.05],WG=[.3,.1,.07],TLC=[.25,.06,.08];let FL=null;
function ftg(c,tt,i){const o=[sin(i*2.1)*5,sin(i*1.3)*3,cos(i*2.1)*5];
 if(c==0){const s=[-148,H(-92,-52)+27,-37];return ma(ma(s,[.28,0,.96],-45+tt*11),o,.6)}
 if(c==1){const hc=[-55,H(-55,20),20],dv=6.8;
  return tt<dv-1.6?ma(ad(hc,[cos(.45*tt)*16,18,sin(.45*tt)*16]),o,1):tt<dv+.4?ma(ad(hc,[0,.9,0]),o,.25):ma(ad(hc,[40,26,-12]),o,1.2)}
 if(c==4)return ma(ad(SEEDL,[cos(.4*tt)*14,7+3*sin(.3*tt)+tt*.6,sin(.4*tt)*14]),o,.9);
 if(c==3)return ma([60+tt*7,H(60+tt*7,8)+16+tt*.3,10+sin(tt*.3)*8],o,.8);
 const d=DRB||[0,40,0];return ma(ad(d,[cos(.35*tt)*24,-6+4*sin(.5*tt),sin(.35*tt)*24]),o,1)}
function flock(t,c,t0){if(!FL||FL.c!=c||t<FL.t-.2){FL={c,t:t0,P:[],V:[],A:[],F:[],Ph:[],Hs:[],n:0};
  for(let i=0;i<NB;i++){const g=ftg(c,0,i),g2=ftg(c,.5,i);FL.P.push(ma(g,[rn()-.5,rn()-.5,rn()-.5],8));FL.V.push(sc(nm(sb(g2,g)),10));FL.A.push([0,0,0]);FL.F.push(.4);FL.Ph.push(rn()*6);FL.Hs.push([])}}
 const dtt=1/60;while(FL.t<t){FL.t+=dtt;const tt=FL.t-t0;FL.n++;
  for(let i=0;i<NB;i++){const p=FL.P[i],v=FL.V[i],tg=ftg(c,tt,i),dd=sb(tg,p),dl=ln(dd);let a=sc(sb(sc(dd,min(15,dl*1.5)/(dl||1)),v),1.8);
   for(let j=0;j<NB;j++)if(j!=i){const q=sb(p,FL.P[j]),l=ln(q);if(l<2.5)a=ma(a,q,(2.5-l)*4/(l+.01));if(l<8)a=ma(a,sb(FL.V[j],v),.03)}
   const gh=H(p[0],p[2])+3;if(p[1]<gh)a[1]+=(gh-p[1])*8;
   for(let k=0;k<3;k++)v[k]+=a[k]*dtt;const s=ln(v),s2=cl(s,5,16);for(let k=0;k<3;k++){v[k]*=s2/s;p[k]+=v[k]*dtt}
   FL.A[i]=a;FL.F[i]+=(cl(.25+v[1]*.15+(11-s2)*.08,.12,.85)-FL.F[i])*dtt*3;FL.Ph[i]+=dtt*6.283*(2.6+FL.F[i]*1.6);
   if(FL.n%3==0){const h=FL.Hs[i];h.unshift(ma(p,v,-.06));if(h.length>12)h.pop()}}}
 for(let i=0;i<NB;i++){const P=FL.P[i],f=nm(FL.V[i]),r0=nm(cr(f,UP)),u0=cr(r0,f),bk=cl(dt(FL.A[i],r0)*.06,-.9,.9),rt=ma(sc(r0,cos(bk)),u0,-sin(bk)),ub=cr(rt,f),
   fa=FL.F[i],ph=FL.Ph[i],ng=sst(.02,-.1,EL(P[0]));
  cp(ma(P,f,-.12),.1,ma(P,f,.14),.085,BR,1);cp(ma(P,f,.2),.075,ma(P,f,.3),.045,BR,1);cp(ma(P,f,-.12),.075,ma(ma(P,f,-.85),ub,.06*sin(ph*.5)),.025,BR,1);
  for(const sd of[-1,1]){const e=ma(ma(P,f,.27),rt,sd*.04);cp(e,.025,e,.025,DARK,2+ng*.49);cp(ma(P,f,.3),.012,ma(ma(ma(P,f,.58),ub,.16),rt,sd*.11),.006,BR,1);
   for(let w=0;w<2;w++){const sn=w?.8:1.05,ch=w?.2:.26;let e0=ma(ma(P,f,w?-.1:.12),rt,sd*.06),t0=ma(e0,f,-ch);
    for(let q=1;q<4;q++){const an=fa*sin(ph-w*.9-q*.45)*(.8+.25*q)+.1,dr=ad(sc(rt,sd*cos(an)),sc(ub,sin(an))),e1=ma(ma(e0,dr,sn/3),f,-.05),t1=ma(e1,f,-ch*(1-.22*q));
     quad(e0,t0,t1,e1,WG,1.8,ng*.25,0,1,(q-1)/3,q/3);e0=e1;t0=t1}}
   const h=FL.Hs[i];for(let q=0;q+1<h.length;q++){const o0=ma(h[q],rt,sd*(.08+.012*q)),o1=ma(h[q+1],rt,sd*(.08+.012*q+.012)),w0=.06*(1-q/12),w1=.06*(1-(q+1)/12);
    quad(ma(o0,rt,-w0),ma(o1,rt,-w1),ma(o1,rt,w1),ma(o0,rt,w0),TLC,1,.15+ng*.8,0,1,q/12,(q+1)/12)}}}
 let c0=[0,0,0];FLv=[0,0,0];FL.P.forEach((p,i)=>{c0=ma(c0,p,1/NB);FLv=ma(FLv,FL.V[i],1/NB)});return c0}
// ---------- the drifter: a buoyant gas-animal grazing the seed clouds
const DRC=[.12,.07,.17];let DRB=null;
function drifter(tt,s,o){const P=ad([270-2*tt,36+2*sin(.25*tt),8+4*sin(.07*tt)],o),f=nm([-1,.03*cos(.25*tt),.05]),rt=nm(cr(f,UP)),ub=cr(rt,f),br=(1+.04*sin(tt*.9))*s,A=ma(P,f,13*s),Cc=ma(P,f,-13*s);
 cp(A,6.5*br,ma(P,ub,.8*s),10*br,DRC,3.4);cp(ma(P,ub,.8*s),10*br,Cc,5.5*br,DRC,3.4);cp(Cc,5.5*br,ma(ma(Cc,f,-5*s),ub,s),2*s,DRC,3.3);
 for(const sd of[-1,1]){const ey=ma(ma(ma(A,f,2.5*s),rt,sd*4.6*s),ub,-1.5*s);cp(ey,.9*s,ey,.9*s,DARK,2.4);for(let q=0;q<7;q++){const sp=ma(ma(ma(P,f,(9-q*3)*s),rt,sd*9.6*br*(1-abs(q-3)*.04)),ub,-2*s);cp(sp,.45*s,sp,.45*s,DRC,5.2+.1*sin(tt*2+q))}}
 for(let q=0;q<12;q++){const a=q/12*6.28,d=ad(sc(rt,cos(a)),sc(ub,sin(a))),r=ma(ma(A,f,5*s),d,3.6*s);cp(r,.25*s,ma(ma(r,f,(2.2+.5*sin(tt*3+q))*s),d,1.3*s),.07*s,DRC,5.3)}
 for(const sd of[-1,1]){let r0,t0;for(let q=0;q<=16;q++){const x=-13+q*1.7,rr=lerp(9.5,5.5,abs(x)/14)*br,r=ma(ma(P,f,x*s),rt,sd*rr*.93),
   t=ma(ma(r,rt,sd*4.5*s),ub,sin(x*.4-tt*2.4)*2.6*s);if(q)quad(r0,t0,t,r,[.2,.12,.3],1.6,.35,(q-1)/16,q/16,0,1);r0=r;t0=t}}
 for(let j=0;j<9;j++){let b=ma(ma(ma(P,f,(-7+j*1.75)*s),ub,-8.3*s),rt,((j%3)-1)*3*s);
  for(let q=0;q<12;q++){const d=nm(ad(ad([0,-1,0],sc(f,-(.25+.03*q))),sc(rt,.3*sin(tt*.6+q*.35+j)))),e=ma(b,d,1.5*s);cp(b,(.4*(1-q/13)+.06)*s,e,(.4*(1-(q+1)/13)+.06)*s,DRC,q>8?5.3:3.2);b=e}}
 if(s==1)DRB=P;return ma(A,f,4*s)}
// ---------- camera shots [startBar, f(u, local seconds) -> [eye, target, fovY]]
const PLC=[2.5,.6,-20.2],PR=.35,PL=nm(sc(PLC,-1));
let HCc=[0,0,0],FLc=[0,0,0],FLv=[1,0,0],DRm=[0,-1e4,0];
const hc=()=>{let c=[0,0,0];const S=SBS.slice(0,14);S.forEach(s=>c=ma(c,s[0],1/S.length));return c},sbI=i=>SBS[min(i,SBS.length-1)]||[[0,0,0],[1,0,0],[0,0,1],[0,0,0]],
 gnd=(p,h)=>[p[0],max(p[1],H(p[0],p[2])+h),p[2]],dirE=(e,az,el)=>[cos(el)*cos(az),sin(el),cos(el)*sin(az)];
const SHOTS=[
 [0,u=>{const b=u*14,d=6000*pow(25/6000,pow(b/14,1.8));return[[0,.3+d*.003,-d],mx([0,0,0],PLC,sst(10,14,b)),30]}],
 [14,u=>{const e=E(u),e0=[0,.3,-25],e1=ad(ma(PLC,PL,-.3),[0,.36,0]);return[ma(ma(mx(e0,e1,e),[1.6,.4,0],sin(PI*u)),sb(e1,PLC),-.22*sst(.75,1,u)),mx(PLC,ma(PLC,PL,3),E(min(1,u*1.3))),lerp(30,40,u)]}],
 [20,(u,l)=>{const e=[-235+l*7.5,62-l*1.1,-4+l*.3];return[e,ad(e,[60,-12,8]),30]}],
 [26,(u,l)=>{const e=gnd([-92-l*1.1,0,-52+l*.4],2.8);return[e,ma(ad(e,[0,-5,0]),SDJ(e[0]),30),26]}],
 [30,(u,l)=>{const w=WHL[2]||[0,0,0];return[gnd([w[0]-3+u*2,0,w[2]-6],.9),ad(w,[0,.3,0]),32]}],
 [32,(u,l)=>{const c=hc();return[gnd([c[0]+27-u*5,0,c[2]-9],1.4),ad(c,[0,2.2,0]),26]}],
 [36,(u,l)=>{const s=sbI(6),e=ma(ma(s[0],s[2],-7.5),s[1],-1+u*2.5);return[gnd([e[0],0,e[2]],1.1),ma(ma(s[0],s[1],1),UP,-.6),30]}],
 [40,(u,l)=>{const s=sbI(8),e=ma(ma(s[3],s[2],2.6),s[1],1.4+u*.5);return[gnd(ma(e,UP,.2),.4),ma(s[3],UP,-.1),32]}],
 [44,(u,l)=>{const c=hc(),a=.3+u*.9;return[ad(c,[cos(a)*45,22-u*6,sin(a)*45]),c,30]}],
 [48,(u,l)=>[gnd(ad(HCc,[2,0,9]),1),FLc,36]],
 [51,(u,l)=>{const v=nm(FLv);return[gnd(ad(ma(FLc,v,-7),[0,1.2,0]),1),ma(FLc,v,6),40]}],
 [52.2,(u,l)=>[gnd(ad(HCc,[-5.5+u*.8,0,3.6]),.7),ad(HCc,[0,.9,0]),30]],
 [56,(u,l)=>{const c=hc();return[ad(c,[-24+u*6,9-u*3,10]),ad(c,[12,0,0]),30]}],
 [64,(u,l)=>{const e=gnd([100+u*50,0,3],6);return[e,ma(ad(e,[0,-2.5,0]),SDJ(e[0]),30),24]}],
 [72,(u,l)=>{const e=gnd([152+u*4,0,-8-u*4],1.5+E(u)*14);return[e,ma(e,mx([-30,0,4],[25,-9,10],E(u)),1),30]}],
 [80,(u,l)=>{const s=sbI(9);return[gnd(ma(ma(s[0],s[2],-9),s[1],-2+u*3),.8),ad(s[0],[0,.6,0]),30]}],
 [84,(u,l)=>{const c=hc();return[gnd(ad(c,[25-u*4,0,-15]),1),ad(c,[0,1.6,0]),28]}],
 [88,(u,l)=>{const q=SEEDL,e=gnd(ad(q,[-2.4,0,-1.6]),.9);return[e,ad(q,[0,1+E(u)*14,u*3]),34]}],
 [94,(u,l)=>{const c=hc(),e=gnd([236+u*4,0,-15],.55);return[e,ad(c,[7,.6,0]),30]}],
 [100,(u,l)=>{const e=gnd([238,0,-24],2.2);return[e,mx(ad(hc(),[0,2,0]),DRB||e,E(min(1,u*1.6))),34]}],
 [104,(u,l)=>{const a=-.4+u*1.7,d=DRB||[0,0,0];return[gnd(ad(d,[cos(a)*52,-20+u*22,sin(a)*52]),3),ad(d,[0,-6,0]),34]}],
 [108,(u,l)=>{const v=nm(FLv);return[gnd(ad(ma(FLc,v,-9),[0,1.6,0]),3),ma(FLc,v,8),40]}],
 [112,(u,l)=>{const c=hc(),a=2+u*.8;return[gnd(ad(c,[cos(a)*26,7,sin(a)*26]),2),c,30]}],
 [116,(u,l)=>{const c=hc();return[gnd(ad(c,[18-u*4,1+E(u)*16,-20]),.8),ad(c,[0,1-u*1.5,0]),34]}],
 [120,(u,l)=>{const c=hc(),e=gnd(ad(c,[-22,0,16]),1.4);return[e,mx(ad(c,[0,1,0]),ma(e,dirE(0,.2,.3),40),E(u)),lerp(32,38,E(u))]}],
 [128,(u,l)=>{const c=hc(),e=gnd(ad(c,[-22,0,16]),1.4);return[e,ma(e,dirE(0,.2-u*.03,.3+u*.02),40),38-sst(.5,1,u)*6]}]];
// lantern near the seed shot (same hash as the GPU placement)
let SEEDL=[0,0,0];{let best=1e9;for(let a=-3;a<4;a++)for(let b=-3;b<4;b++){const cx=floor(219/3.5)+a,cz=floor(-22/3.5)+b,x=(cx+.15+.7*h12(cx,cz))*3.5,z=(cz+.15+.7*h12(cx+17,cz+17))*3.5,de=sst(-120,60,x)*sst(.15,.45,1-n2(x*.025,z*.025))*(1-LK(x,z));
 if(h12(cx+41,cz+41)<de){const d=hypot(x-219,z+22);if(d<best){best=d;SEEDL=[x,H(x,z),z]}}}}
// ---------- captions in the letterbox bars
const CAPS=[[9,15.5,'LONG DUSK','part III'],[21,27.5,'This world keeps one face to its star.'],[57,63.5,'Day never ends here. Night is a place you walk to.'],
 [129,133.2,'Among the night stars, one pale yellow: ours.'],[133.6,1e3,'LONG DUSK','part III']];
function text(b,start){const W=HC.width,Hh=HC.height,k=W/cw,by=(wy+wh)*k,bh=Hh-by;X.clearRect(0,0,W,Hh);
 X.textAlign='center';X.textBaseline='middle';X.shadowColor='#000';X.shadowBlur=8*k;
 const F=(s,w,px)=>X.font=w+' '+px+'px "Avenir Next","Segoe UI","Helvetica Neue",Helvetica,Arial,sans-serif',
  ln=(s,y,px,w,a,sp)=>{F(s,w,px);X.letterSpacing=sp+'px';X.fillStyle=`rgba(236,226,214,${a})`;X.fillText(s,W/2,y)};
 const bp=max(26,bh)*.5,y=by+bh/2,u=min(bh,Hh*.18);
 if(start){ln('click to follow the star',y,u*.14,'300',.5+.3*sin(performance.now()/600),u*.04);return}
 CAPS.forEach(([b0,b1,a,s2])=>{const al=sst(b0,b0+.8,b)*(1-sst(b1-.8,b1,b));if(al<=0)return;
  if(s2){ln(a,y-u*.08,u*.26,'200',al,u*.12);X.strokeStyle=`rgba(236,226,214,${al*.7})`;X.lineWidth=k;X.beginPath();X.arc(W/2-X.measureText(a).width/2-u*.22,y-u*.08,u*.05,0,7);X.stroke();ln(s2,y+u*.17,u*.09,'300',al*.8,u*.05)}else ln(a,y,u*.13,'300',al,u*.015)})}
// ---------- per-frame world state
let EXPO=1,LU=[0,0,0];const LTN=SONG.LTN;
function world(t){const b=t/BAR,sh=SHOTS.reduce((a,s,i)=>b>=s[0]?i:a,0),S0=SHOTS[sh][0],S1=(SHOTS[sh+1]||[136])[0],u=cl((b-S0)/(S1-S0),0,1);
 nc=nv=np=0;SBS=[];FEET=[];HOPS=[];DRB=null;const space=b<20;
 if(!space){
  const hi=HERD.reduce((a,s,i)=>b>=s[0]?i:a,-1);if(hi>=0){const h=HERD[hi];for(let i=0;i<14;i++)sail(i,t-h[0]*BAR,h);if(hi==3)for(let i=14;i<24;i++)sail(i,t-h[0]*BAR,[80,150,58,3])}
  if(b>=36&&b<56){const tc=t-36*BAR;HCc=[-55,0,12];for(let i=0;i<18;i++)hopper(i,tc,[-55,20],52.4*BAR-36*BAR,55.4*BAR-36*BAR);
   let c=[0,0,0];HOPS.forEach(p=>c=ma(c,p,1/HOPS.length));HCc=c}
  if(b<48)for(let j=0;j<8;j++)wheel(j,t);peekers(t);DRm=b>=94?drifter(t-94*BAR,1,[0,0,0]):[0,-1e4,0];if(b>=94)drifter(t-94*BAR-4,.45,[-4,-12,-20]);
  const fc=b>=26&&b<32?0:b>=48&&b<56?1:b>=94&&b<112?2:b>=64&&b<72?3:b>=88&&b<94?4:-1;if(fc>=0)FLc=flock(t,fc,[26,48,94,64,88][fc]*BAR);else FL=null}
 let[e,tg,fov]=SHOTS[sh][1](u,t-S0*BAR);LE=e;if(!space)tg=ma(tg,[sin(t*.9)+.5*sin(t*2.3),sin(t*1.1+1)+.4*sin(t*2.9),sin(t*.7+2)],.006*ln(sb(tg,e)));const lf=LTN.filter(x=>x<=b).pop();gs(33,S0==32?12:S0==30?9:6,b>=80&&b<112?1:0,lf?(b-lf)*BAR:99,(lf*7.3)%1.2-.6+2.86);
 // camera basis and view-projection
 const asp=ww/wh,ty=Math.tan(fov*PI/360),tx=ty*asp,f=nm(sb(tg,e)),r=nm(cr(f,UP)),up=cr(r,f),n=space?.01:.25,F=space?2e4:8e3,A=(F+n)/(n-F),Bq=2*F*n/(n-F);
 const VPm=[r[0]/tx,up[0]/ty,-A*f[0],f[0],r[1]/tx,up[1]/ty,-A*f[1],f[1],r[2]/tx,up[2]/ty,-A*f[2],f[2],-dt(r,e)/tx,-dt(up,e)/ty,A*dt(f,e)+Bq,-dt(f,e)];
 for(let i=0;i<16;i++)UB[i]=VPm[i];
 const nf=sst(0,-.12,EL(e[0]));EXPO=space?1:lerp(1.35,2.6,nf)*(b>=128?1.2:1)*({36:1.5,40:1.3,48:1.3,56:1.25,72:1.15}[S0]||1);
 const fade=b<20?sst(18.8,19.8,b):b<21.2?1-sst(20,21.2,b):b>134?-.4*sst(134.5,137,b):0;
 gs(0,...e,song?t:performance.now()/1e3%60);gs(1,...sc(r,tx),fade);gs(2,...sc(up,ty),space);gs(3,...f,EXPO);
 gs(4,156,2,72.5*BAR,[96,100,104].reduce((a,m)=>max(a,sst(m,m+1,b)*(1-sst(m+1.6,m+2.9,b))),0));gs(5,...DRm,86*BAR);gs(6,...PLC,PR);
 gs(7,.03,song?sst(.3,1.5,b)*(1-sst(5.5,8,b))*.8:.8,sst(129.5,131,b)*.85,1+sst(129.5,131,b)*.6);
 gs(8,S[3]*.5/ty,0,219,4);
 // pushers (moss retracts, plants bend) and shadow casters
 const cand=FEET.concat(HOPS.map(p=>[p,.45]),SBS.map(s=>[s[0],1.4]));if(e[1]-H(e[0],e[2])<4)cand.push([e,1.2]);
 cand.sort((a,b)=>ln(sb(a[0],e))-ln(sb(b[0],e)));
 for(let i=0;i<16;i++){const c=cand[i];gs(9+i,...(c?c[0]:[1e5,0,0]),c?c[1]:.01)}
 if(TRL.length>400||TRL.some(q=>q[2]>t))TRL=TRL.filter(q=>q[2]<=t&&t-q[2]<12);
 for(let i=0;i<16;i++)gs(34+i,1e5,0,99,0);
 TRL.slice().sort((a,b)=>hypot(a[0]-e[0],a[1]-e[2])-hypot(b[0]-e[0],b[1]-e[2])).slice(0,16).forEach((q,i)=>gs(34+i,q[0],q[1],t-q[2],0));
 const cs=SBS.slice().sort((a,b)=>ln(sb(a[0],e))-ln(sb(b[0],e)));
 for(let i=0;i<8;i++){const c=cs[i];gs(25+i,...(c?c[0]:[1e5,-1e3,0]),c?.95*c[4]:.01)}
 const Ls=space?[0,0,0]:ma(e,SDJ(e[0]),1e3),cw4=[0,1,3].map(k=>VPm[k]*Ls[0]+VPm[4+k]*Ls[1]+VPm[8+k]*Ls[2]+VPm[12+k]),nx=cw4[0]/cw4[1+1],ny=cw4[1]/cw4[2];
 LU=cw4[2]>0?[nx*.5+.5,ny*.5+.5,(space?.6:.5*sst(-.04,.06,EL(e[0])))*sst(1.8,1,max(abs(nx),abs(ny)))]:[0,0,0];
 return[b,space,e,f]}
// ---------- drawing
const FLX=(e,f)=>{gl.useProgram(PFL);FLORA.forEach(([m,c,w,ty,s])=>{const R=c*w*.3;gl.uniform4f(PFL.u.uC,c,w,ty,s);gl.uniform2f(PFL.u.uF,e[0]+f[0]*R,e[2]+f[2]*R);gl.bindVertexArray(m[0]);gl.drawElementsInstanced(4,m[1],5123,0,w*w)})};
function pass(p,src,dst,dx,dy,th){gl.bindFramebuffer(36160,dst[1]);gl.viewport(0,0,dst[2],dst[3]);gl.useProgram(p);gl.activeTexture(33984);gl.bindTexture(3553,src[0]);gl.uniform1i(p.u.uS,0);gl.uniform3f(p.u.uD,dx,dy,th);gl.drawArrays(4,0,3)}
function frame(t){const[b,space,e,f]=world(t);
 gl.bindBuffer(35345,UBO);gl.bufferSubData(35345,0,UB);
 gl.bindFramebuffer(36160,S[1]);gl.viewport(0,0,S[2],S[3]);gl.disable(3042);gl.disable(2884);gl.disable(2929);gl.depthMask(true);gl.clear(16640);
 gl.useProgram(PSK);gl.bindVertexArray(V0);gl.drawArrays(4,0,3);
 gl.enable(2929);
 if(!space){gl.useProgram(PTE);gl.bindVertexArray(VT);gl.drawElements(4,TN*TN*6,5125,0);
  FLX(e,f);
  gl.bindBuffer(34962,CBB);gl.bufferSubData(34962,0,CB,0,nc*12);gl.useProgram(PCA);gl.bindVertexArray(VC);gl.drawElementsInstanced(4,ci.length,5123,0,nc);
  gl.bindBuffer(34962,MBB);gl.bufferSubData(34962,0,MB,0,nv*10);gl.useProgram(PME);gl.bindVertexArray(VM);gl.drawArrays(4,0,nv)}
 gl.enable(3042);gl.blendFuncSeparate(1,1,0,1);gl.depthMask(false);gl.useProgram(PPT);
 if(space){gl.uniform1f(PPT.u.uK,0);gl.bindVertexArray(VS);gl.drawArrays(0,0,2600)}
 else{gl.bindVertexArray(V0);gl.uniform1f(PPT.u.uK,1);if(b>=86)gl.drawArrays(0,0,9216);gl.uniform1f(PPT.u.uK,2);gl.drawArrays(0,0,1400);gl.bindBuffer(34962,PBB);gl.bufferSubData(34962,0,PB,0,np*8);gl.uniform1f(PPT.u.uK,3);gl.bindVertexArray(VPB);gl.drawArrays(0,0,np)}
 gl.disable(3042);gl.disable(2929);
 pass(PBL,S,BA,1/BA[2],0,1);pass(PBL,BA,BB,0,1/BA[3],0);pass(PBL,BB,BC,1/BC[2],0,0);pass(PBL,BC,BD,0,1/BC[3],0);
 gl.bindFramebuffer(36160,null);gl.viewport(0,0,cw,ch);gl.clearColor(0,0,0,1);gl.clear(16384);gl.viewport(wx,wy,ww,wh);gl.useProgram(PPO);
 [S,BB,BD].forEach((x,i)=>{gl.activeTexture(33984+i);gl.bindTexture(3553,x[0])});gl.uniform1i(PPO.u.uS,0);gl.uniform1i(PPO.u.uB,1);gl.uniform1i(PPO.u.uW,2);gl.uniform3f(PPO.u.uL,...LU);gl.drawArrays(4,0,3);
 return b}
// ---------- run: click starts the music; the audio clock drives everything
let AC,song,lt=0,fa=16,gv=0;const ST=+(location.hash.slice(3))||0;
D.onclick=async()=>{if(AC)return;AC=new AudioContext();await AC.resume();song=SONG.live(AC,ST);D.body.style.cursor='none'};
D.onkeydown=e=>e.key=='f'&&D.documentElement.requestFullscreen();
function loop(now){requestAnimationFrame(loop);const d=now-lt;lt=now;if(d<200)fa=fa*.95+d*.05;
 if(song&&++gv%90==0){if(fa>20.5&&scl>.42){scl*=.85;mkT()}else if(fa<17.3&&scl<1){scl=min(1,scl*1.06);mkT()}}
 const t=song?AC.currentTime-song.base:ST,b=frame(max(t,0));text(b,!song)}
requestAnimationFrame(loop);
/*DBG*/{const boxes=[],seen=new Set(),B=SONG.BAR;for(let t=20*B;t<136*B;t+=1){const e=world(t)[2];
 for(const[cell,ty,S]of[[75,4,48],[26,3,16]])for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const cx=floor(e[0]/cell)+a,cz=floor(e[2]/cell)+c,k=ty+':'+cx+':'+cz;if(seen.has(k))continue;seen.add(k);
  const x=(cx+.15+.7*h12(cx,cz))*cell,z=(cz+.15+.7*h12(cx+17,cz+17))*cell,az=abs(z),de=ty==4?.7*(az>=70)*(x<=235)*max(z<=40,x<=-500):sst(20,90,x)*sst(300,240,x)*.55*(az>=18);
  if(h12(cx+41,cz+41)<de*(1-LK(x,z))){const s=S*(.65+.7*h12(cx+73,cz+73)),r=ty==4?.28*s:1.2,y=H(x,z);boxes.push([x-r,y-2,z-r,x+r,y+s,z+r])}}}
 boxes.push([-440,0,60,-280,110,226],[-860,0,-200,-700,110,-34]);
 window.__probe={dur:SONG.LEN,cam:t=>world(t)[2],boxes}}
window.__dbg={frame,world,S:()=>S,gl,setScl:v=>{scl=v;mkT()},st:()=>({SBS,HOPS,DRB,FL})};/*END*/
