(()=>{
const C=document.getElementById('c'),gl=C.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
// no WebGL2 or no float targets, no show (and no words to say so)
if(!gl||!gl.getExtension('EXT_color_buffer_float'))return;
const F32=gl.getExtension('OES_texture_float_linear'),
{sin,cos,min,max,exp,floor,hypot,PI,sqrt,atan2,log,abs}=Math,
{T:TL,H:HIT}=SONG,
DEV=location.hash,
// viewers who ask their system for less motion get no beat pumping of the picture and a steady lamp
CALMQ=matchMedia('(prefers-reduced-motion)').matches,
// envelope slots shared with common.glsl
LAMP=1,FOC=2,ZOOM=3,CX=4,CY=5,ROT=6,KAL=7,KOF=8,GEL=9,GA=10,BOIL=11,FILM=12,JK1=13,JK2=14,JM=15,JAX=16,JBX=18,JF=20,JD=21,SW=22,RDF=23,RDK=24,RDS=25,RDA=26,TR=27,FADE=28,RUN=29,MUD=30,PULSE=31,PIPY=32,DROPH=33,RAYS=34,ASP=35,DFOC=36,WARM=37,COOL=38,ADV=39,HEAT=40,DENS=41,KN=42,BPH=44,JSA=45,JSB=46,HOT=47,JR=48,JPH=49,SWF=50,PRS=51,EMD=54,EMU=55,DEW=56,FIL=57,PIPX=58,PIPC=59,FING=60,BEN=61,BEP=62,KSD=63,KHT=64,SIDE=65,CRUST=66,GRIP=67,NEWT=68,TX=69,SAT=71,VC=72,POUR=73,NUC=74,BZV=75,KAL3=76,MOI=77,LUM=78,KRV=79,CROWD=80,GLIT=82,TUBE=83,SLB=85,COMB=86,HUE=87,KSX=88,ARMS=90,ECC=91,CELL=96,CELV=97,CLR=98,TINT=99,PRNT=100,GSX=101,
E=new Float32Array(104),US=new Float32Array(16),UQ=new Float32Array(24),UX=new Float32Array(16),UW=new Float32Array(8),UA=new Float32Array(384),
// ---------- GL plumbing ----------
VS="$FS$",CM="$COMMON$",
prog=f=>{
  const p=gl.createProgram();
  [[35633,VS],[35632,CM+f]].map(([t,s])=>{
    const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);
    if(DEV&&!gl.getShaderParameter(h,35713))throw gl.getShaderInfoLog(h);
    gl.attachShader(p,h)});
  gl.linkProgram(p);gl.useProgram(p);
  [...'VPDRBCHMLTKJUO'].map((c,i)=>gl.uniform1i(gl.getUniformLocation(p,'u'+c),i));
  [...'EZSQXWAN'].map(c=>p[c]=gl.getUniformLocation(p,'u'+c));
  return p},
tex=(w,h,fmt,mip)=>{
  const t=gl.createTexture(),f=gl.createFramebuffer();
  gl.bindTexture(3553,t);
  gl.texStorage2D(3553,mip?floor(Math.log2(max(w,h)))+1:1,fmt,w,h);
  gl.texParameteri(3553,10241,mip?9987:9729);
  gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071);
  gl.bindFramebuffer(36160,f);gl.framebufferTexture2D(36160,36064,3553,t,0);
  return{t,f,w,h}},
FMT=F32?34836:34842,
two=n=>[tex(n,n,FMT),tex(n,n,FMT)],
V=two(256),P=two(256),P2=two(128),D=two(512),R=two(512),W=two(256),M=[tex(256,256,FMT,1),tex(256,256,FMT,1)],B=tex(512,512,FMT),D2=tex(512,512,FMT),N=two(128),KR=two(256),KA=tex(256,256,FMT),MC=two(512),BZ=two(256),
pVel=prog("$VEL$"),pJac=prog("$JAC$"),pProj=prog("$PROJ$"),pDye=prog("$DYE$"),pRd=prog("$RD$"),pBead=prog("$BEAD$"),pWav=prog("$WAV$"),pEmu=prog("$EMU$"),pAdv=prog("$ADV$"),pBen=prog("$BEN$"),pKra=prog("$KRA$"),pKrb=prog("$KRB$"),pMat=prog("$MAT$"),pBz=prog("$BZ$"),pComp=prog("$COMP$"),pPost=prog("$POST$"),
draw=(p,dst)=>{
  gl.bindFramebuffer(36160,dst?dst.f:null);
  gl.viewport(0,0,dst?dst.w:C.width,dst?dst.h:C.height);
  gl.useProgram(p);
  [V[0],PB||P[0],D[0],R[0],B,CT,W[0],M[0],N[0],D2,KR[0],KA,MC[0],BZ[0]].map((x,i)=>{gl.activeTexture(33984+i);gl.bindTexture(3553,x.t)});
  gl.uniform1fv(p.E,E);gl.uniform2f(p.Z,CT.w,CT.h);
  gl.uniform4fv(p.S,US);gl.uniform4fv(p.Q,UQ);gl.uniform4fv(p.X,UX);gl.uniform4fv(p.W,UW);
  if(p.A)gl.uniform4fv(p.A,UA),gl.uniform1i(p.N,96);
  gl.drawArrays(4,0,3)},
// run a pass into the back texture of a pair, then swap
pass=(p,pair)=>{draw(p,pair[1]);pair.reverse()},
// ---------- timeline helpers ----------
// keyframes [u0,v0,u1,v1,...] in story time, eased
K=(a,u)=>{let i=0;while(i<a.length-4&&u>a[i+2])i+=2;const x=min(1,max(0,(u-a[i])/(a[i+2]-a[i])));return a[i+1]+(a[i+3]-a[i+1])*x*x*(3-2*x)},
// story time: chapter number plus the fraction of it gone
story=t=>{if(free)return 9;let i=0;while(i<8&&t>=TL[i+1])i++;return i+min(1,max(0,(t-TL[i])/(TL[i+1]-TL[i])))},
// envelope of the most recent hit of an instrument (0 sitar, 1 tabla, 2 low drums, 3 crash, 4 flute, 5 guitar,
// 6 chikari, 7 tanpura, 8 tihai strokes). It rises over a few frames and then decays at rate k, so nothing in
// the picture jumps on a note; HV keeps the hit's value (the sitar's pitch), HA its age
hp=[0,0,0,0,0,0,0,0,0],HV=[0,0,0,0,0,0,0,0,0],HA=[9,9,9,9,9,9,9,9,9],
hit=(i,t,k)=>{const h=HIT[i];let j=hp[i];if(h[j]>t)j=0;while(h[j+2]<=t)j+=2;hp[i]=j;HV[i]=h[j+1];HA[i]=h[j]<=t?t-h[j]:9;return h[j]<=t?(i?min(1,h[j+1]):1)*2.1*(exp((h[j]-t)*k)-exp((h[j]-t)*k*4)):0},
jul=(x,y,k,cx,cy)=>{let n=0,m=x*x+y*y;for(;n<14&&m<16;n++){const a=atan2(y,x)*k,r=m**(k/2);x=r*cos(a)+cx;y=r*sin(a)+cy;m=x*x+y*y}return m>16?(n-log(log(m)/2.7726)/log(k))/14:1},
// the fractal's parameter: c on the rim of the main component of the degree-k set, scaled by s
jc=(k,s,a)=>{const m=k**(-1/(k-1)),n=m**k;return[s*(m*cos(a)-n*cos(k*a)),s*(m*sin(a)-n*sin(k*a))]},
// the figures the colony takes in the mandala, one every few bars: [radius, angle] for child j of n at time t
// 1 sunflower (golden-angle phyllotaxis), 2 rose of six petals, 3 three scalloped rings turning against each other,
// 4 six spiral arms; anything else: the plain rings it starts and ends in
form=(f,j,n,t)=>{const a=j/n*6.2832,g=j%3,k=floor(j/6);
  return f==1?[.3+.57*sqrt(j/n),j*2.39996+t*.1]:f==2?[.58+.24*cos(6*a),a+t*.15]:
  f==3?[(.5+.17*g)*(1+.09*cos(6*a+g*PI)),a+g*2.1+t*(g-1)*.2]:f==4?[.34+.034*k,j%6*1.0472+k*.21+t*.2]:
  // 5 a six-pointed star drawn as two triangles, three sizes; 6 rings that breathe out of step; 7 a knot
  f==5?[(.42+.16*g)*.5/cos((a*3+g+t*.1)%2.0944-1.0472),a*3+g+t*.1+(j&1)*1.0472]:
  f==6?[.46+.13*g+.09*sin(t*2+g*2.1),a+g*.7+t*.12]:f==7?[.6+.22*cos(3.5*a*2),a*2+t*.15]:
  // 8 honeycomb, 9 a galaxy of two arms, 10 two circles through each other's centres, 11 three rings linked
  // round the middle, 12 a figure of eight (Bernoulli's lemniscate)
  f==8?[hypot(...HX[j%90])*.155,atan2(HX[j%90][1],HX[j%90][0])+t*.06]:f==9?[.2+.0085*j,(j&1)*PI+j*.085+t*.25]:
  f==10?[hypot((j&1?.26:-.26)+.5*cos(a*2),.5*sin(a*2)),atan2(.5*sin(a*2),(j&1?.26:-.26)+.5*cos(a*2))+t*.1]:
  f==11?[hypot(.27*cos(g*2.0944)+.4*cos(a*3),.27*sin(g*2.0944)+.4*sin(a*3)),atan2(.27*sin(g*2.0944)+.4*sin(a*3),.27*cos(g*2.0944)+.4*cos(a*3))+t*.1]:
  f==12?[.82*abs(cos(a))/sqrt(1+sin(a)**2)*hypot(1,sin(a))+.02*g,atan2(sin(a)*cos(a),cos(a))+t*.12]:
  // 13 twelve small rings round a clock face
  f==13?[hypot(.62+.13*cos(a*12),.13*sin(a*12)),(j%12)*.5236+atan2(.13*sin(a*12),.62+.13*cos(a*12))+t*.1]:
  // 14 a wave running round a ring
  f==14?[.6+.12*sin(a*8+t*2),a+t*.1]:0},
// points of a hexagonal lattice, ring by ring
HX=[],
DEG=[2,3,4,6,8],JSC=[1.9,1.75,1.65,2.3,2.5],JT=[5.3,5.52,5.96,6.5],
// ---------- the score of the picture, in story time (chapter.fraction) ----------
// 0 lamp | 1 drop | 2 two | 3 courtship | 4 colony | 5 order | 6 mandala | 7 boil | 8 coda
KF={
[LAMP]:[0,.13,.2,.5,.3,.4,.75,1,6,1,6.9,1.3,7.4,1.25,8,.85,8.4,.6,8.8,.5,9,.1],
[HEAT]:[0,0,.3,.4,.8,1,8,1,8.4,.6,9,0],
[FOC]:[0,.01,.3,.05,.62,0,.72,.008,.85,0,4.9,0,5,.012,5.1,0,5.9,0,6,.02,6.12,0,6.95,0,7.05,.012,7.3,.003,7.6,.012,8.1,0,8.75,0,9,.01],
[DFOC]:[0,.006,.3,.03,.5,0,.62,.012,.72,.004,.85,.002,5,.01,5.1,.002,6,.015,6.12,.002,8.75,.002,9,.006],
[ZOOM]:[0,1.12,1,1.12,1.3,.46,2,.42,3,.5,4,.56,4.9,.8,5.9,.92,6.15,1.1,7,1.1,7.2,1,8,.95,8.4,.5,8.75,.48,9,1.12],
[KAL]:[5.96,0,6.2,1,6.45,1,6.5,0,6.55,1,7,1,7.12,0],
[HUE]:[5.5,0,6.2,.3,7,.35,7.4,0],
[TINT]:[3.15,0,3.8,.9],
[PRNT]:[3.96,0,4.02,.25,5.5,.05,5.98,.3,6.9,.08,7.03,.3,8.5,.1,9,0],
[GSX]:[4,-2.4,4.05,2.4,4.3,2.4,4.38,-2.4],
[CELL]:[3.05,0,3.08,1,3.25,1,3.3,0],
[CELV]:[3.08,0,3.3,1,4.25,1,4.45,0],
[CLR]:[4.3,0,4.35,3,4.6,3,4.65,0],
[ARMS]:[6.3,0,6.6,1,7.02,1,7.12,0],
[GEL]:[3.6,0,4.3,.5,5,.35,6,.3,7,.3,7.3,.7,7.8,.2,8,0],
[BOIL]:[6.92,0,7.06,1,7.7,1,8.05,0],
[FILM]:[0,.22,3,.2,4,.25,6,.45,7,.4,8,.3,9,.22],
[JF]:[4.92,0,5.2,.5,5.9,.5,6.05,.06,7,.06,7.3,0],
[SWF]:[3,0,4,.15,5,.05,5.9,0,7,0,7.2,.8,7.6,-.5,8,0],
[JD]:[4.92,0,5.1,.2,6.9,.25,7.05,0],
[SW]:[3,0,4,.15,5,.05,6,.3,7,.8,7.4,-.6,8,0,9,.05],
[RDF]:[4,.037,5,.04,6,.046,7,.04],
[RDK]:[4,.06,6.9,.061,7.2,.069,8,.072],
[RDS]:[4.15,0,4.25,.25,5,.25,5.2,0],
[RDA]:[4.1,0,4.4,1,7.4,1,8,.5],
[TR]:[1,0,2,.25,3,1,4,.6,5,.35,5.28,.35,5.31,0,5.5,0,5.54,.3,5.9,.3,6,0,7,0,7.1,.5,8,.2,9,0],
[FADE]:[0,.05,3,.06,4,.1,5,.2,7,.15,7.2,.05,8,.02,9,.01],
[RUN]:[7.1,0,7.5,.12,8.3,.1,8.7,0],
[MUD]:[7,0,7.3,.5,8,.3,8.5,0],
[PIPY]:[0,.06,1.01,.06,1.25,1.7,4.2,1.7,4.29,.4,4.31,.4,4.4,1.7,4.53,1.7,4.61,-.33,4.63,-.33,4.72,1.7,8.8,1.7,8.9,.06],
[PIPX]:[4,.02,4.2,.5,4.45,.5,4.5,-.45,8.7,-.45,8.75,.02],
[PIPC]:[2,0,3,1,8.7,1,8.75,0],
[FING]:[3.9,0,3.96,.8,4.02,.8,4.08,0,5.93,0,5.98,.8,6.06,.8,6.12,0,6.97,0,7.03,.8,7.12,.8,7.2,0],
[DROPH]:[0,.058,.6,.055,.97,.066,1,.07,1.002,0,4.2,0,4.29,.05,4.3,.055,4.302,0,4.53,0,4.61,.05,4.62,.055,4.622,0,8.925,0,8.97,.058],
[HOT]:[6.2,0,6.85,.5,7.1,.3,7.6,0],
[JR]:[5,.2,5.9,.3,6.1,1,7,1],
[JPH]:[5,0,5.9,2.6,6.05,1.8,6.5,1.8,7,2.1],
[RAYS]:[6.3,0,6.85,1,7.05,0],
[EMD]:[4.6,.03,4.7,.15],
[BEN]:[6.6,0,6.9,1,7.05,1,7.2,0],
[KSD]:[6.05,1,6.06,1,6.07,0,6.5,0,6.505,1,6.52,1,6.53,0],
[SIDE]:[4.6,0,5.1,1,6.9,1,7.3,.6,8.05,0],
[CRUST]:[7.3,0,8,1],
[VC]:[2,0,3,.3,4,.1,7,.1,7.1,.5,8,.1],
[POUR]:[.12,0,.5,1],
[GLIT]:[2,0,3,.6,7,.8,8,.3,9,.2],
[TUBE]:[5.93,0,5.99,1],
[SLB]:[5.95,0,6.1,1,6.9,1,7.02,0],
[CROWD]:[3.9,0,4.3,1,7.05,1,7.5,.4,8.3,0],
[KRV]:[6.04,0,6.05,1,7.9,1,8,0],
[BZV]:[2.9,0,3.2,.5,4,.8,4.9,.9,5.3,.5,6,.25,7,.4,7.2,0],
[COMB]:[4.59,0,4.6,1,4.92,1,4.93,0],
[MOI]:[5.5,0,5.56,.5,5.66,.5,5.72,0],
[KAL3]:[5.3,0,5.35,.85,5.46,.85,5.51,0],
[LUM]:[.5,0,1,.7,3.5,.7,4.6,0,8,0,8.4,.7,8.9,.4,9,0],
[NEWT]:[3.9,0,4,.45,6.95,.45,7.1,0],
[SAT]:[0,.85,3,1,4,1.1,6,1.2,7.3,.95,8.5,.85,9,.7],
[GRIP]:[0,1,1.2,1,1.25,0,4.2,0,4.25,1,4.7,1,4.72,0,8.8,0,8.86,1],
[KHT]:[7.02,0,7.1,.012,7.9,.012],
[BEP]:[6.5,-.3,6.6,.3,7.05,.5,7.2,-.5],
[EMU]:[6.95,0,7.3,1],
[DEW]:[7.05,0,7.6,.8,8,1,8.5,.5,8.95,0],
[FIL]:[0,1.6,.35,1.2,.8,0,8.5,0,9,1.6],
[DENS]:[0,1.6,7,1.6,8,1.9,9,2]},
// protagonists: radius, tremble, half separation, angular speed, centre of the pair
kRP=[1,0,1.012,.1,1.03,.085,5.7,.085,5.76,.35,5.92,.35,5.97,.085,8,.085,8.3,.074,8.92,.074,8.965,0],
kTA=[1.25,0,1.9,.4,2.05,0],
kRH=[1.86,0,2,.1,2.2,.2,3,.27,4,.09,4.2,.2,4.75,.2,4.95,.12,5.7,.12,5.76,.44,5.92,.44,5.97,.12,7,.12,7.25,.5,8.05,.56,8.3,.33,8.55,.1,8.68,0],
kOM=[1,.25,2,.3,3,.5,4,.9,5,.6,5.68,.6,5.74,.2,5.93,.2,6,.8,6.9,1.6,7.2,.4,8,.25,8.6,.5,9,.1],
kPX=[2.3,.02,3,0,8.7,0,8.9,.02],kPY=[2.3,-.03,3,0,8.7,0,8.9,.03],
// children: cohesion, fractal pull, ring pull, jitter
kKC=[3,.6,5,.5,5.2,0,5.95,0,6.1,.1,7,0],
kJB=[4.95,0,5.25,1,5.68,1,5.74,0],
// the lace: pull toward the gasket
kGK=[5.7,0,5.76,1,5.93,1,5.97,0],
kKS=[5.97,0,6.15,2,6.95,2,7.05,0],
// families: while the colony is young each child keeps close to the parent of its colour and circles it
kFA=[3.4,1.6,4.5,1.2,4.9,0],
// the glass rod: when it is drawn through the oil (three strokes before the order, wild ones in the boil)
kROD=[4.6,0,4.62,1,4.9,1,4.92,0,7.1,0,7.12,1,7.7,1,7.72,0],
// the straw: when the operator blows across the dish (between the two drops of gold)
kSTR=[4.44,0,4.46,1,4.56,1,4.58,0],
kNJ=[3,.3,6,.3,6.2,.05,6.95,.1,7.08,3,8,2],
// elaboration of the fractal and the drift of its angle
kJS=[4.9,.5,5.3,.96,5.4,.7,5.62,.98,5.7,.7,5.93,.99,6.02,.8,6.8,1,7.05,1.4,7.5,2.5],
kJP=[4.9,.9,5.36,.5,5.5,.6,5.66,.3,5.96,0],
// colony size over story time
GEN=[3.444,3,3.556,4,3.667,6,3.778,8,3.889,12,4,16,4.118,24,4.235,32,4.353,42,4.47,52,4.588,62,4.706,72,4.823,78],
// small short-lived droplets (slots 80..95): velocity, time of death, the bead they fly home to (or -1)
TV=[],TD=[],TQ=[],
RT=[],PT=[],SR=[],SA=[],GT=[],GK=[],GR=[],lag=[0,0,0,0,0,0,0,0],
// Apollonian gasket (-1,2,2,3): circles as [x,y,curvature]. Descartes' theorem in its linear form gives the next one
gas=(a,b,c,d)=>{const k=2*(a[2]+b[2]+c[2])-d[2];if(k>70)return;const e=[(2*(a[0]*a[2]+b[0]*b[2]+c[0]*c[2])-d[0]*d[2])/k,(2*(a[1]*a[2]+b[1]*b[2]+c[1]*c[2])-d[1]*d[2])/k,k];
  GK.push(e);gas(a,b,e,c);gas(a,c,e,b);gas(b,c,e,a)};
for(let m=1;m<6;m++)for(let s=0;s<6;s++)for(let k=0;k<m;k++)HX.push([m*cos(s*1.0472)+k*cos(s*1.0472+2.0944),m*sin(s*1.0472)+k*sin(s*1.0472+2.0944)]);
{const o=[0,0,-1],a=[.5,0,2],b=[-.5,0,2],c=[0,2/3,3];gas(o,a,b,c);gas(o,a,c,b);gas(o,b,c,a);gas(a,b,c,o);GK.push(c);GK.sort((a,b)=>a[2]-b[2])}
let CT,PB,nb,sn,th,rot,ga,bph,rip,spl,seed,gen,ring,lace,pu0,tr,sc=.88,ptr=[0,0,0,0,0,1.7],
// the encore: when the show is over (or on Escape) the desk is the viewer's. free = when it began, DK toggles,
// HK keys held, FV eased faders, zm zoom, mp a press of the glass, hov pointer over the waiting drop
free=0,idle=0,ld=1,REC=[],DK={},HK={},FV=[0,0,0,0,0,0,0,0],zm=1.08,mp=0,prs=0,dn=0,hov=0,
rnd=()=>(seed=seed*16807%2147483647)/2147483647;
// fills the envelope array for song time t (tw: wall clock, only for the waiting drop)
const env=(t,tw)=>{
  const u=story(t);let s;
  for(const k in KF)E[k]=K(KF[k],u);
  E[0]=t;
  CALMQ||(E[LAMP]*=1+.012*sin(t*13.7)*sin(t*7.1)+E[BOIL]*.1*sin(t*23)*sin(t*9.3)+.12*hit(3,t,3)+.03*hit(2,t,6));
  // (waiting: the drop swells and sinks, more when the pointer is over it; the hand is not quite still and now and
  // then dips, impatient)
  // and the pilot glow of the lamp wavers with the mains
  if(tw&&t<0)E[LAMP]*=1+.04*sin(tw*1.3)*sin(tw*.31);
  if(tw)E[DROPH]+=.008*sin(tw*4.5)+.014*hov,E[PIPX]+=.004*sin(tw*.7),E[PIPY]-=.02*max(0,sin(tw*.45))**24;
  E[ASP]=C.width/C.height;
  // the picture breathes: the dish is never quite still under the lens
  E[ZOOM]*=1+.004*sin(t*.83);
  E[ROT]=rot+.015*sin(t*.41);E[GA]=ga;E[BPH]=bph;
  // (halfway through the mandala the tube is lifted for a moment and one with eight mirrors is set down)
  E[KN]=u<6.5?6:8;E[KOF]=.3;
  // the low drums press the glass, the twelve-string a little; the flute lifts the side projectors, the tanpura
  // stirs the film, the chikari lights the nuclei, a crash surges the lamp
  E[PULSE]=CALMQ?0:max(hit(2,t,7),.4*hit(5,t,9));
  E[FING]=max(E[FING],.4*hit(8,t,2.5));
  E[SIDE]*=1+.7*hit(4,t,1.2);E[FILM]*=1+.3*hit(7,t,1.5);E[NUC]=hit(6,t,8);
  // the stage rocked by hand, a slow swing through the colony and the order
  s=K([4.2,0,4.5,.5,5.8,.5,5.95,0,7.1,0,7.3,.8,7.9,0],u);
  E[TX]=s*cos(t*.73);E[TX+1]=s*sin(t*.51);
  s=K([1.05,0,1.3,1,3.2,1,4,0],u);
  // (later the operator keeps sliding the dish a little under the lens, and bumps it when a hand comes in)
  E[CX]=K(kPX,u)*s+K([4,0,4.4,.06,4.8,-.05,5.3,.04,5.7,-.03,6,0,7,0,7.3,.05,7.7,-.06,8.1,0],u)+.007*E[FING]*(1-E[FING])*sin(t*37);
  E[CY]=K(kPY,u)*s+K([4,0,4.5,-.04,5,.05,5.5,-.03,6,0,7.2,.04,7.8,-.03,8.2,0],u)+.007*E[FING]*(1-E[FING])*sin(t*29);
  // which fractal: degree steps 2,3,4,6 cross-faded; c hugs the rim of the main component
  s=0;while(s<4&&u>JT[s]+.05)s++;
  const js=K(kJS,u),ja=PI+K(kJP,u)*sin(t*.21);
  E[JK1]=DEG[s];E[JK2]=DEG[min(4,s+1)];E[JSA]=JSC[s];E[JSB]=JSC[min(4,s+1)];
  E[JM]=s<4?K([JT[s]-.05,0,JT[s]+.05,1],u):0;
  E.set(jc(DEG[s],js,ja),JAX);E.set(jc(E[JK2],js,ja),JBX);
  // (when the eight-mirror tube goes on, a second crystal is seeded off the middle: the mirrors make a ring of it)
  E[KSX]=u>6.3?.5:0;
  if(free)desk(t);
  return u},
// the desk in the viewer's hands: every layer of the show on a key (see the README), eased by the faders FV
desk=t=>{
  const w=FV[7],b=FV[3],d=DEG[(DK.j||1)-1];
  E[LAMP]=(.13+.9*w)*ld;E[HEAT]=w*min(1,ld);E[FIL]=1.6*(1-w);E[FOC]=FV[5]*.025;E[DFOC]=.002+FV[5]*.01;E[ZOOM]=zm;E[CX]=E[CY]=0;
  E[KAL]=FV[0];E[KAL3]=FV[1];E[KN]=DK.m==2?8:6;E[GEL]=FV[2]*.6;E[BOIL]=b;E[MUD]=.3*b;E[DEW]=.6*b;E[KHT]=b*.012;
  E[RUN]=E[EMU]=E[CRUST]=E[HOT]=E[CELL]=E[CLR]=E[RAYS]=E[FING]=E[SWF]=E[CROWD]=E[JM]=0;
  E[PIPX]=ptr[4];E[PIPY]=ptr[5]+.04;E[GRIP]=.8;E[DROPH]=.03;E[PIPC]=DK.d>1?1:0;E[SIDE]=FV[4];E[LUM]=.5;E[TR]=.7;E[FADE]=HK.x?4:.07;E[SAT]=1.1;E[KRV]=E[RDA]=E[POUR]=1;
  E[102]=HK.z?1:0;E[KSD]=HK.c?1:0;E[KSX]=ptr[0];E[KSX+1]=ptr[1];E[BZV]=.5;E[JD]=.2*FV[6];E[JF]=.5*FV[6];E[JK1]=d;E[JSA]=JSC[(DK.j||1)-1];E[JR]=.3;E[JPH]=t*.03;
  E.set(jc(d,.97,PI+.4*sin(t*.2)),JAX);
  E[RDS]=DK.r?.25:0;E[RDF]=.037;E[RDK]=DK.r?.06:.068;E[MOI]=DK.o?.5:0;E[VC]=.2;E[DENS]=1.6;E[FILM]=.35;
  E[NEWT]=DK.t?0:.4;E[GLIT]=.7;E[TUBE]=FV[0];E[SLB]=DK.p?1:0;E[FING]=HK.y?.6:0;E[CROWD]=DK.w?1:0;E[ARMS]=DK.a?1:0;E[CELV]=DK.e?1:0;E[CELL]=HK.e?1:0;E[HUE]=DK.n?.35:0;E[BEN]=DK.b?1:0;E[BEP]=DK.b?.4:-.5;
  E[POUR]=min(1,(t-(DK.u||0))/4+(DK.u?0:1));
  E[TX]=(HK.ArrowRight?1:0)-(HK.ArrowLeft?1:0);E[TX+1]=(HK.ArrowUp?1:0)-(HK.ArrowDown?1:0);
  E[PULSE]=max(E[PULSE],mp)},
// a drop from the viewer's pipette: dye 0 warm, 1 cool (they alternate unless one is chosen), 2 gold
drop=(x,y,rp)=>{
  rp||(REC.push([sn,x,y]),REC.length>12&&REC.shift());
  const i=2+dn++%76,ty=DK.d==null?dn&1:DK.d;
  if(ty>1)UX.set([x,y,2.5,2],spl++%4*4);
  else UA.set([x,y,0,ty+rnd()*.9],i*4),RT[i]=.03+.035*rnd(),PT[i]=99,SR[i]=.58+i%3*.12,SA[i]=i,GT[i]=0,nb=max(nb,i+1),UX.set([x,y,.6,ty],spl++%4*4);
  ripple(x,y,sn/60,1);
  for(let k=0;k<4;k++){const a=rnd()*6.3;spit(x,y,.5*cos(a),.5*sin(a),.012,ty%2+.4,sn/60+2,-1)}},
ripple=(x,y,t,a)=>UQ.set([x,y,t,a],rip++%6*4),
// throw a droplet: from (x,y) with velocity (vx,vy), radius r, colour code c, living until time e, homing on bead h
spit=(x,y,vx,vy,r,c,e,h)=>{const i=80+tr++%16;UA.set([x,y,r,c],i*4);TV[i]=[vx,vy];TD[i]=e;TQ[i]=h},
reset=()=>{
  nb=2;sn=th=rot=ga=bph=rip=spl=gen=ring=lace=pu0=tr=0;seed=7;
  UA.fill(0);UQ.fill(0);UX.fill(0);US.fill(0);lag.fill(0);
  UQ[2]=UQ[6]=UQ[10]=UQ[14]=UQ[18]=UQ[22]=-9;
  [V,P,D,R,W,M,N,KR,BZ,P2].map((q,i)=>q.map(x=>{gl.bindFramebuffer(36160,x.f);gl.clearColor(i==3?1:i==5?-1:0,0,0,i==2?.5:0);gl.clear(16384)}))},
// ---------- one fixed step of the world (1/60 s of song time) ----------
step=()=>{
  const t=sn/60,u=env(t),r=K(kRP,u),
  rho=u<3?r*K(kTA,u)*(.5+.5*sin(t*(10+u*3)))+K(kRH,u):u<4?.185+.085*cos(PI*(u-3)*9):K(kRH,u);
  th+=K(kOM,u)*(u>3&&u<4?(.2/rho)**1.5:1)/60;
  // figures of the courtship: a figure of eight in the middle cycles, then a promenade side by side round the dish
  const f8=K([3.22,0,3.28,1,3.42,1,3.48,0],u),pr=K([3.52,0,3.58,1,3.72,1,3.8,0],u),px=K(kPX,u)+pr*.17*cos(th*.5),py=K(kPY,u)+pr*.17*sin(th*.5);
  rot+=E[SW]*.5/60;ga+=(.1+E[GEL]*.5+E[BOIL])/60;bph+=(.012+.9*E[BOIL])/60;
  if(free){
    // left alone for a while the desk plays itself: a drop here and there, now and then a change of slide
    if(t-idle>12&&sn%90==0){
      const a=rnd()*6.3,r=.7*sqrt(rnd()),k='mgsjro'[rnd()*40|0];
      drop(r*cos(a),r*sin(a));
      if(k=='m')DK.m=((DK.m|0)+1)%4;else if(k=='j')DK.j=((DK.j|0)+1)%6;else if(k)DK[k]=!DK[k]}
    // l: the last dozen drops fall again every eight seconds, where they fell before
    DK.l&&REC.map(e=>sn>e[0]&&(sn-e[0])%480==0&&drop(e[1],e[2],1));
    [DK.m==1||DK.m==2,DK.m==3,DK.g,HK.h,DK.s,DK.f,DK.j,1].map((v,i)=>FV[i]+=((v?1:0)-FV[i])*.03);
    rot+=((HK.e?1:0)-(HK.q?1:0))*.6/60;mp*=.9}
  // the two protagonists are choreographed: a pair turning about a common centre
  for(let i=0;i<2;i++){
    // (everything that is switched by chapter is faded in and out, so the two never jump)
    const o=i*4,w=.014*K([2,0,2.3,1],u)+K([8,0,8.15,.07,8.45,0],u),pu=hit(i,t,6),sg=(1-2*i)*(1-.22*K([2,0,2.2,1,2.8,1,3,0],u)*hit(i,t,1.5)),
    // the warm one leans out with the pitch of the sitar while they court
    dn=i?0:(HV[0]-2)*.011*hit(0,t,2.5)*K([2,0,2.1,1,3.9,1,4,0],u),
    // (the boil tears at them in jerks)
    jk=.05*sin(t*5.1+i)*sin(t*3.3)*K([7,0,7.1,1,7.9,1,8,0],u),
    x=px+sg*(rho+jk)*cos(th)+w*sin(t*1.3+i*2)-dn*sin(th),y=py+sg*rho*(sin(th)+f8*(.7*sin(2*th)-sin(th)))+w*cos(t*1.7+i*4)+dn*cos(th),
    vx=UA[o+2]?(x-UA[o])*60:0,vy=UA[o+2]?(y-UA[o+1])*60:0;
    US[o]=x;US[o+1]=y;US[o+2]=max(-1,min(1,vx));US[o+3]=max(-1,min(1,vy));
    lag[o]+=(US[o+2]-lag[o])*.05;lag[o+1]+=(US[o+3]-lag[o+1])*.05;
    const l=hypot(lag[o],lag[o+1])+.04,v=r*K([1,.2,1.9,.22,2.2,.33],u);
    // (once the two are one again the drop beats slowly, as the drop on the pipette did)
    UA[o]=x;UA[o+1]=y;UA[o+2]=r*(1+.08*pu+.05*sin(t*4.5)*K([8.68,0,8.74,1],u));UA[o+3]=i+.12;
    // it quivers when its instrument sounds, and from the first buds on it keeps one small moon
    E[ECC+i]=.16*hit(i,t,5)*sin(HA[i]*30);
    UA.set([x+(r+.07)*cos(t*1.4+i*3),y+(r+.07)*sin(t*1.4+i*3),.017*K([3.5,0,3.7,1,6.9,1,7.05,0],u),i+.6],312+o);
    UW[o]=x-lag[o]/l*r*.4+sg*v*.3*cos(th);UW[o+1]=y-lag[o+1]/l*r*.4+sg*v*.3*sin(th);UW[o+2]=v;UW[o+3]=pu;
      }
  // the operator feeds the colony two drops of gold
  [4.3,4.62].map(v=>{if(u>=v&&pu0<v){const x=E[PIPX],y=E[PIPY]-.03,c=cos(rot),s=sin(rot);ripple(c*x-s*y,s*x+c*y,t,1);UX.set([c*x-s*y,s*x+c*y,2.5,2],spl++%4*4)}});
  pu0=u;
  // a glass rod is drawn through the oil in straight strokes (US[2]); the viewer's pointer stirs it too (US[3])
  {const k=K(kROD,u),f=t*.45%1,y=.5-floor(t*.45)%3*.45+(u>7?.3*sin(t*3):0),x=(1.7*f-.85)*(floor(t*.45)&1?-1:1);
   // (it is lifted out between strokes: no drag and no shadow while it moves to the next line)
   US.set([x,y,k*sin(PI*f)**.5*(floor(t*.45)&1?-.76:.76),k*sin(PI*f)**.5*(u>7?.9*cos(t*3):0)],8);
   // a straw held over the dish and blown through: a steady jet, rings where it lands, a spray of droplets.
   // In the encore the straw is at the pointer while v is held, blowing toward the middle
   const q=free?HK.v?1:0:K(kSTR,u),sx=free?ptr[0]:.45,sy=free?ptr[1]:.5,l=hypot(sx,sy)+.01;
   if(q>0){
     US.set([sx,sy,-sx/l*.9*q,-sy/l*.9*q],8);
     if(sn%9==0)ripple(sx*.55,sy*.55,t,.4),spit(sx*.8,sy*.8,-sx/l*.8+rnd()*.3-.15,-sy/l*.8+rnd()*.3-.15,.009,rnd()*2,t+.8,-1)}
   US.set(ptr.slice(0,4),12);ptr[2]*=.9;ptr[3]*=.9}
  // the drop lands with a crown of droplets that fall back into it; so does the last drop when the two are one again
  if(sn==floor(TL[1]*60)||sn==floor(TL[8]*60+(TL[9]-TL[8])*37))for(let i=0;i<7;i++){const a=i*.9+rnd();spit(px,py,.55*cos(a),.55*sin(a),.012+.008*rnd(),i%2+.3,t+3,i%2)}
  // while they court each sends the other small gifts of its own colour
  for(let k=1;k<8;k++)if(sn==floor((TL[3]+(TL[4]-TL[3])*(k/9+.02))*60)){const i=k&1,o=i*4,c=cos(th+1.6),s=sin(th+1.6);spit(UA[o],UA[o+1],.5*c,.5*s,.016,i+.5,t+4,1-i)}
  for(let i=80;i<96;i++){
    const o=i*4,v=TV[i],h=TQ[i]*4;
    if(v&&UA[o+2]>0){
      if(h>=0){const dx=UA[h]-UA[o],dy=UA[h+1]-UA[o+1],d=hypot(dx,dy)+.001;v[0]+=dx/d*.03;v[1]+=dy/d*.03;
        // home: it is taken back in, with a small ring
        if(d<UA[h+2]*.7&&t>TD[i]-2.6)TD[i]=0,ripple(UA[o],UA[o+1],t,.25)}
      UA[o]+=v[0]/60;UA[o+1]+=v[1]/60;v[0]*=.965;v[1]*=.965;
      if(t>TD[i])UA[o+2]*=.8,UA[o+2]<.002&&(UA[o+2]=0)}}
  if(u>.14&&u<.4&&sn%14==0)ripple(-.25*(1-E[POUR]),.2*(1-E[POUR]),t,.5);
  if(sn==floor(TL[1]*60)||sn==floor(TL[8]*60+(TL[9]-TL[8])*55.5))ripple(px,py,t,1.6);
  // (a pipette never lets go cleanly: a small second drop follows the first)
  if(sn==floor(TL[1]*60+26))ripple(px,py,t,.5),spit(px,py+.09,0,-.2,.014,.5,t+1.5,0);
  if(sn==floor(TL[2]*60))ripple(px,py,t,1);
  if(sn==floor(TL[8]*60+(TL[9]-TL[8])*37))ripple(px,py,t,1.2);
  // budding: the colony grows to the next size at each downbeat that calls for it
  for(;u>=GEN[gen];gen+=2)for(;nb<GEN[gen+1];nb++){
    const p=nb<8?nb&1:floor(rnd()*nb),a=rnd()*6.283,o=nb*4,q=p*4;
    UA[o]=UA[q]+.012*cos(a);UA[o+1]=UA[q+1]+.012*sin(a);UA[o+2]=0;UA[o+3]=floor(UA[q+3])+rnd()*.95;
    RT[nb]=.027+.02*rnd();PT[nb]=7.06+.85*rnd()**1.4;SR[nb]=0;
    if(p>1)UA[q+2]*=.8;
    ripple(UA[o],UA[o+1],t,.35);
  }
  // at the mandala every child is given a place in a ring
  if(u>=5.97&&!ring){
    ring=1;
    const id=[];for(let i=2;i<nb;i++)id.push(i);
    id.sort((a,b)=>hypot(UA[a*4],UA[a*4+1])-hypot(UA[b*4],UA[b*4+1]));
    let m=0,j=0,n=27;
    id.map((i,k)=>{SR[i]=.58+.12*m;SA[i]=j/n*6.2832;GR[i]=k;if(++j>=n)j=0,m++,n+=5});
  }
  // the lace: every child takes a circle of the Apollonian gasket, matched by angle so paths do not cross much
  if(u>=5.7&&!lace){
    lace=1;
    const an=i=>atan2(UA[i*4+1],UA[i*4]),id=[],g=GK.slice(0,nb-2).sort((a,b)=>atan2(a[1],a[0])-atan2(b[1],b[0]));
    for(let i=2;i<nb;i++)id.push(i);
    id.sort((a,b)=>an(a)-an(b)).map((i,j)=>GT[i]=g[j]);
  }
  const fa=K(kFA,u),gk=K(kGK,u),kc=free?.12:K(kKC,u),jb=free?FV[6]:K(kJB,u),ks=free?DK.k?2:0:K(kKS,u),nj=free?.15:K(kNJ,u),k1=E[JM]<.5?JK1:JK2,jx=k1==JK1?JAX:JBX,
  js=E[k1==JK1?JSA:JSB],J=(x,y)=>jul(x*js,y*js,E[k1],E[jx],E[jx+1]),pl=hit(2,t,5);
  for(let i=0;i<4;i++)UX[i*4+2]*=.85;
  for(let i=2;i<nb;i++){
    const o=i*4;let x=UA[o],y=UA[o+1],r=UA[o+2],fx=-x*kc+(rnd()-.5)*nj+E[TX]*.12,fy=-y*kc+(rnd()-.5)*nj+E[TX+1]*.12;
    if(RT[i]){
      for(let j=0;j<nb;j++)if(j!=i&&UA[j*4+2]>0){
        const q=j*4,dx=x-UA[q],dy=y-UA[q+1],R=(r+UA[q+2])*(j<2?1.75:1.55),d2=dx*dx+dy*dy;
        if(d2<R*R){const d=sqrt(d2)+1e-4,f=(R-d)/d*7*(1-.8*gk);fx+=dx*f;fy+=dy*f}
      }
      if(jb>0){const a=J(x,y),gx=J(x+.012,y)-a,gy=J(x,y+.012)-a,g=hypot(gx,gy),l=hypot(x,y)+.001;
        // each colour seeks its own contour of the fractal; a bead caught inside the body drifts out
        if(g>1e-4){const f=jb*max(-1,min(1,((UA[o+3]>1?.34:.54)-a)*9))*.4/g;fx+=gx*f;fy+=gy*f}else fx+=jb*x/l*.3,fy+=jb*y/l*.3}
      if(fa>0){const q=UA[o+3]>1?4:0,dx=UA[q]-x,dy=UA[q+1]-y;fx+=(dx-dy*.5)*fa;fy+=(dy+dx*.5)*fa}
      if(gk>0&&GT[i]){const g=GT[i],c=cos(th),s=sin(th);fx+=((c*g[0]-s*g[1])*.88-x)*gk*5;fy+=((s*g[0]+c*g[1])*.88-y)*gk*5}
      if(ks>0){const m=round((SR[i]-.58)/.12),fm=form(free?DK.k:[0,1,5,2,8,6,11,4,10,3,12,9,7,0][floor((u-6)*14)],free?i-2:GR[i],nb-2,t-TL[6]),a=fm?fm[1]:SA[i]+(m&1?-.3:.3)*(t-TL[6]),l=fm?fm[0]:SR[i];fx+=(l*cos(a)-x)*ks;fy+=(l*sin(a)-y)*ks}
      x+=max(-.7,min(.7,fx))/60;y+=max(-.7,min(.7,fy))/60;
      const l=hypot(x,y),m=.87-r;if(l>m)x*=m/l,y*=m/l;
      r+=((gk>0&&GT[i]?RT[i]+(.7/GT[i][2]-RT[i])*gk:RT[i])*(1+.25*pl*(ks>0?sin(SR[i]*30-t*4):1)+.06*sin(t*(1.1+i%7*.13)+i))-r)*.05;
      // too hot: the bead bursts and lets its dye go
      if(u>PT[i]){RT[i]=0;UX.set([x,y,.9,UA[o+3]>1],spl++%4*4);ripple(x,y,t,.5);
        for(let k=0;k<2;k++){const a=rnd()*6.3;spit(x,y,.7*cos(a),.7*sin(a),.011,UA[o+3],t+.5+rnd(),-1)}}
    }else r*=.8;
    UA[o]=x;UA[o+1]=y;UA[o+2]=r;
  }
  E[93]=cos(th);E[94]=sin(th);E[95]=u>4&&HA[1]<.017;
  // the glass is pressed when a low drum lands: one step of impulse for the surface
  E[PRS]=HA[2]<.017?1:prs;prs=0;E[52]=HA[0]<.017;E[53]=HA[1]<.017;
  draw(pBead,B);
  pass(pWav,W);pass(pWav,W);
  pass(pVel,V);
  // pressure: first on the coarse grid (which remembers its last answer), then a few sweeps on the fine one
  // starting from that
  for(let i=0;i<12;i++)PB=P2[0],pass(pJac,P2);
  PB=P2[0];pass(pJac,P);PB=0;
  for(let i=0;i<(sc<.6?3:7);i++)pass(pJac,P);
  pass(pProj,V);
  if(u>6.5&&u<7.3||free&&DK.b)for(let i=0;i<10;i++)pass(pBen,N);
  // the crystal grows through the mandala and melts in the boil
  if(u>6.04&&u<8||free)for(let i=0;i<3;i++)draw(pKra,KA),pass(pKrb,KR);
  draw(pAdv,D2);pass(pDye,D);pass(pMat,MC);
  if(u>2.9&&u<7.3||free)for(let i=0;i<8;i++)pass(pBz,BZ);
  for(let i=0,n=u>4.1?u>7.5?2:sc<.6?3:5:0;i<n;i++)E[ADV]=!i,pass(pRd,R);
  // the emulsion only exists once the heat has shaken things up
  if(u>3.05)for(let i=0;i<4;i++)pass(pEmu,M),gl.activeTexture(33991),gl.generateMipmap(3553);
  sn++},
round=Math.round,
render=(t,tw)=>{
  env(t,tw);
  draw(pComp,CT);
  gl.activeTexture(33989);gl.generateMipmap(3553);
  draw(pPost)},
size=()=>{
  const d=min(devicePixelRatio,2),w=innerWidth*d,h=innerHeight*d,k=min(1,sqrt(86e4/w/h));
  C.width=w*k;C.height=h*k;
  if(CT)gl.deleteTexture(CT.t),gl.deleteFramebuffer(CT.f);
  CT=tex(C.width*sc|0,C.height*sc|0,34842,1)};
size();reset();
if(DEV){
  // dev gate: no audio; seek by replaying the fixed steps from the start, hand the frame back as a PNG
  window.__s=(t,raw)=>{
    if(sn>floor(t*60))reset();
    while(sn<floor(t*60))step();
    render(t,t<0&&1);
    if(raw){const b=new Uint8Array(C.width*C.height*4);gl.readPixels(0,0,C.width,C.height,6408,5121,b);return b}
    return C.toDataURL()};
  // GPU time of a frame: n times (one step + one render), then force completion with a readback
  window.__f=(t,n,m)=>{
    window.__s(t,1);const a=performance.now();
    for(let i=0;i<n;i++)m==2||step(),m==1||render(sn/60);
    gl.readPixels(0,0,1,1,6408,5121,new Uint8Array(4));
    return(performance.now()-a)/n};
}else{
  let A,song,pd,pt=0,sl=0,fr=0;
  onresize=size;
  // moving the pointer stirs the oil a little, as a finger on the glass would; over the waiting drop it swells
  onpointermove=e=>{const z=E[ZOOM],x=(e.clientX/innerWidth*2-1)*E[ASP]*z+E[CX],y=(1-e.clientY/innerHeight*2)*z+E[CY],c=cos(rot),s=sin(rot),a=c*x-s*y,b=s*x+c*y;
    ptr=[a,b,max(-1,min(1,(a-ptr[0])*20)),max(-1,min(1,(b-ptr[1])*20)),x,y];hov=hypot(x,y)<.35};
  ondblclick=()=>document.documentElement.requestFullscreen();
  // a lost context cannot be replayed into, so start over
  C.addEventListener('webglcontextlost',()=>location.reload());
  onwheel=e=>zm=max(.35,min(1.2,zm*exp(e.deltaY*.001)));
  onkeyup=e=>HK[e.key]=0;
  onvisibilitychange=()=>A&&(document.hidden?A.suspend():A.resume());
  ontouchmove=e=>{const t=e.touches,d=t[1]&&hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);d&&pd&&(zm=max(.35,min(1.2,zm*pd/d)));pd=d};
  // during the show: space holds it, the arrow keys move ten seconds (the world replays its fixed steps to catch
  // up), Escape goes straight to the encore. In the encore the keys are the desk; Enter runs the show again
  onkeydown=e=>{
    if(!A)return;
    const k=e.key,t=A.currentTime-song.base;
    if(free){
      HK[k]=1;idle=t;
      if(k=='m')DK.m=((DK.m|0)+1)%4;else if(k=='j')DK.j=((DK.j|0)+1)%6;else if(k>'0'&&k<'4')DK.d=k-1;else if(k=='0')DK.d=null;
      else if(k=='='||k=='-')ld=max(.25,min(1.3,ld+(k<'0'?-.1:.1)));
      else if(k=='k')DK.k=((DK.k|0)+1)%16;
      else if(k=='Backspace')for(let i=2;i<80;i++)RT[i]=0;
      else if(k==' ')mp=prs=1;else if(k=='Enter')location.reload();else if(k=='u')DK.u=t;else DK[k]=!DK[k]}
    else if(k==' ')A.state=='running'?A.suspend():A.resume();
    else if(k=='Escape')encore(t);
    else if(k>'0'&&k<='9'){song.stop();song=SONG.live(A,TL[k-1]);reset()}
    else if(k=='ArrowLeft'||k=='ArrowRight'){song.stop();song=SONG.live(A,max(0,t+(k>'ArrowM'?10:-10)));if(k<'ArrowM')reset()}};
  const encore=t=>{free=idle=t;for(let i=2;i<80;i++)UA[i*4+2]=RT[i]=0};
  // the first click starts the show (and keeps the screen awake); after the end a click relights the lamp for the
  // encore, and from then on every click is a drop where the pointer is
  onclick=()=>{
    if(!A)A=new AudioContext,A.resume(),song=SONG.live(A),navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>0);
    else if(free)drop(ptr[0],ptr[1]),idle=A.currentTime-song.base;
    else if(A.currentTime-song.base>TL[9]+1)encore(A.currentTime-song.base)};
  const loop=n=>{
    requestAnimationFrame(loop);
    let t=-1;
    if(A){
      t=max(0,A.currentTime-song.base);
      // the world advances in fixed steps of song time, however fast the display runs
      free||t>TL[9]+25&&encore(t-13);
      const g=floor((free?t:min(t,TL[9]+9))*60);
      for(let i=0;sn<g&&i<(g-sn>30?40:3);i++)step();
      // resolution governor: when frames run long, compose at a lower resolution
      const d=n-pt;
      if(d<100&&fr++>90){sl+=(d-sl)*.05;if(sl>19.5&&sc>.5)sc*=.82,sl=16,fr=40,size();
        // (and gives it back, carefully, when frames have run short for a good while)
        else if(sl<12&&sc<1&&fr>600)sc=min(1,sc*1.1),fr=40,size()}
    }
    pt=n;
    render(t,n/1e3)};
  loop(0);
}
})();
