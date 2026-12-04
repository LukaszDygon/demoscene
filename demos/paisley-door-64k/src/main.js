(()=>{
const D=document,C=D.getElementById('c'),g=C.getContext('webgl2',{antialias:!1,alpha:!1,powerPreference:'high-performance'}),
M=Math,{sin,cos,min,max,floor,PI,exp,abs,hypot,log}=M,T=SONG.T,
cl=(x,a=0,b=1)=>min(b,max(a,x)),
ss=(a,b,x)=>(x=cl((x-a)/(b-a)),x*x*(3-2*x)),
mx=(a,b,k)=>a+(b-a)*k,
mxa=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),
// bar position (bars are of unequal length: the fall is in 7, the garden in 3)
bp=t=>{let b=0;while(T[b+1]<=t&&b<SONG.BARS-1)b++;return b+(t-T[b])/(T[b+1]-T[b])},
tb=b=>{const i=min(floor(b),SONG.BARS-1);return T[i]+(b-i)*(T[i+1]-T[i])},
// ---- programs ----
VS='#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID%2*4-1,gl_VertexID/2*4-1,0,1);}',
SRC=["$ROOM$","$TUNNEL$","$SEA$","$GARDEN$","$COAST$","$SUN$","$TOWN$","$FOREST$","$PRINT$"],P=[],
sh=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);/*DBG*/if(!g.getShaderParameter(h,35713))console.error(g.getShaderInfoLog(h));/*END*/return h},
pg=i=>{if(!P[i]){const p=P[i]=g.createProgram();g.attachShader(p,sh(35633,VS));g.attachShader(p,sh(35632,"$COMMON$"+SRC[i]));g.linkProgram(p)}return P[i]},
U=(p,n)=>p[n]||(p[n]=g.getUniformLocation(p,n)),
// ---- chapters: first bar, program, inks 0..3 + paper ----
CH=[0,12,22,30,38,58,78,90,98,1e9],PR=[0,1,2,7,3,4,5,0,6],
PAL=['e63350e7dfcbe7dfcb4c4946e7dfcb','ee30501aa56d2c3ccf1c1820efe8d6','e2337af5a80012a5a82a1a5ef3ead2','e83e5af2b41c1d7a6e2b1a3eeef0dc','ee4a8ef5cf1b2f9e4a4b1f7af4efd9',
'ef4a23f7b50025479c1e1410f2e6c8','e9352fffcf0db02a8f2a0f3afbf1cf','e8443af6c6281fa3a03a2244f1e8d0','e8443af6c6281fa3a03a2244f1e8d0','e83a9af3e9a03a2c9a26144af4efd9'].map(s=>s.match(/../g).map(v=>parseInt(v,16)/255)),
// blend windows for the figure and the petal between chapters
PB=[3,16.5,26.5,33,46,69,86.5,94],
BL=[[11.6,12.1],[21.6,22.4],[29.5,30],[37.5,38],[57,58.6],[77.3,78.5],[90,90],[97,98]],
TAU=2.8976,   // translation length of the {7,3} tiling along its mirror axis
// the bird: joins in the wood, circles the traveller, and settles on the sill at home
BD=(b,t,R)=>{const k=ss(33,33.6,b),c=RC(b),d=TC(b),a=ss(97,98,b),w=sin(t*1.3);
 return b<90?[R[0]+.36*sin(t*1.3)*k+.4*(1-k),R[1]+R[3]*1.05+.035+.05*sin(t*2.3)+.5*(1-k),sin(floor(t*12)*1.9),.085*k*(w>0?-1:1)*(1-ss(88.5,89.5,b))]:
 [mx((.36-c[0])*c[2],(-.25-d[0])*d[2],a),mx((-.045-c[1])*c[2],(-.117-d[1])*d[2],a),.5,-mx(.05*c[2],.05*d[2],a)]},
LAM=[-.6154,.9477],CJ=[LAM[0]/2-(LAM[0]**2-LAM[1]**2)/4,LAM[1]/2-LAM[0]*LAM[1]/2],LAMP=(()=>{let x=0,y=0,i=999;for(;i--;)[x,y]=[x*x-y*y+CJ[0],2*x*y+CJ[1]];return M.atan2(y-LAM[1]/2,x-LAM[0]/2)})(),
// ---- the traveller ----
// pose: lean, head, far shoulder, far elbow, near shoulder, near elbow, far hip, far knee, near hip, near knee
SIT=[.2,.35,.4,1,.3,1.1,1.5,-1.5,1.42,-1.42],STD=[0,0,.12,.15,-.12,.2,.06,0,-.06,0],RCH=[.12,0,1.45,.15,1.2,.3,.1,0,-.12,0],
SRF=[.15,-.1,1.2,.3,-1.3,.3,.6,-.9,-.35,-.5],FLY=[0,-.9,2.9,.1,-.6,.3,-.1,-.2,-.35,-.3],SPR=[0,-.3,2.3,.2,-2.3,-.2,.15,-.2,-.2,-.3],
walk=p=>[.08,0,-.6*sin(p),.4,.6*sin(p),.4,.5*sin(p),-.9*max(0,cos(p)),-.5*sin(p),-.9*max(0,-cos(p))],
tumb=p=>[.3*sin(p*.7),.3*sin(p*1.3),2.2+.7*sin(p*1.7),.5+.4*sin(p*2.3),-2+.7*sin(p*1.9+1),.5+.4*sin(p*2.1),.7+.5*sin(p*1.5),-.8-.5*sin(p*2.5),-.5+.5*sin(p*1.4+2),-.7-.4*sin(p*1.8)],
// cameras: x, y, zoom
zc=(k,zm,x,y)=>{const z=exp(k*log(zm)),w=(1-1/z)/(1-1/zm);return[x*w,y*w,z]},
RC=b=>b>50?zc(ss(96.4,98,b)**2,5.8,.44,.15):zc(ss(11.5,12.1,b)**2,7.7,-.62,-.03),
TC=b=>zc(1-ss(97.5,101.5,b),2.6,-.36,-.08),
// vanishing point of the well: x, y, scale
VP=(b,t)=>{const k=ss(12.1,13.5,b),c=RC(b);return b<12.1?[(-.62-c[0])*c[2],(-.03-c[1])*c[2],c[2]/7.7]:[.1*sin(t*.5)*k,.06*sin(t*.8)*k,1]},
// the paisley boat: x, y, tilt, size
SW=b=>1.2*ss(26,27,b)*(1-ss(28,29,b)),
BOAT=(b,t)=>[-.1,mx(-.9,-.06,ss(23.5,24.6,b))+.028*sin(t*1.4+2.6)*(1+SW(b)),.09*sin(t*1.4+1.1)*(1+SW(b)),.2],
// distance walked in the wood, and in the garden
FW=b=>1.7*ss(30.2,36.4,b),
NG=b=>b>=50&&b<54,WD=b=>TAU*(ss(39,50,b)+cl((b-39)/11)),WK=b=>NG(b)?-(sin((b-50)*PI/4)**2):WD(b),
// zoom of the coast, in loops of the multiplier
ZO=(b,t)=>{const u=max(0,t-tb(64));return 2.6*u*u/(u+2)},
CS=(b,t)=>{const m=ss(64,67,b)*(1-ss(75.5,77,b));return[.22*sin(t*.37)*m,.11*sin(t*.53)*m]},
SUNR=b=>.2*exp(1.9*(1-ss(78,81.5,b))**2),
// ---- feet on the ground ----
// held drawings: the bar of the drawing that is on screen at time t (the figure, and whatever it stands on, move on twos)
QB=t=>bp(floor(t*12)/12),
arm=(P,Q,k)=>{for(let i=0;i<6;i++)P[i]+=(Q[i]-P[i])*k},
// legs by inverse kinematics: hip at (hx,hy), the heels of the two soles at (X[i],Y[i]), all on screen. The shoe is rigid on the shin:
// it stands on its heel while the shin leans forward and rocks onto its toe when the shin leans back, without sliding
ik=(P,hx,hy,s,f,X,Y)=>X.map((x,i)=>{for(let n=0,ox=0,oy=.092;n<6;n++){const dx=(x-hx)*f/s-ox,dy=(hy-Y[i])/s-oy,d=min(.3999,hypot(dx,dy)),k=M.acos(d/.4),a=M.atan2(dx,dy)+k,
 e=a-2*k,h=e<0?.07:0;P[6+i*2]=a;P[7+i*2]=-2*k;ox=.06*sin(e)+h*(cos(e)-1);oy=.06*cos(e)+.032-h*sin(e)}}),
// walking on the ground gy(x): N footfalls carry both feet from x0 over the distance D in direction v, each one planted where
// it lands until it is lifted again; d = how far the hip has come. k1 and sy let the hip rest on a seat; tap lifts one toe
gait=(P,hx,s,f,x0,d,D,N,gy,v=f,k1=1,sy=0,tap=0)=>{const w=D/N,st=D/(N-1),k=min(N,floor(d/w)+1),u=cl(d/w-k+1),c=j=>min(max(j,0),N-1)*st,g=min(1,d/w,(D-d)/w),
 a=c(k-2)+(c(k)-c(k-2))*u*u*(3-2*u),e=c(k-1),o=k%2,X=[x0+v*(o?a:e)+.012*s,x0+v*(o?e:a)-.012*s],li=.05*s*sin(PI*u)*(u<1),
 hy=mx(sy,gy(hx)+(.49-.05*g+.015*g*sin(PI*u))*s,k1);
 arm(P,walk(PI*d/w),g);ik(P,hx,hy,s,f,X,[gy(X[0])+(o?li:0),gy(X[1])+(o?tap:li)]);return hy},
// flow of the garden under the feet, in screen units: a point at height y below the disc centre moves (R*R+y*y)/2R per unit of translation
GR=b=>mx(.47,.78,ss(41,44.5,b)),GD=[0],
gd=b=>{const i=cl((b-39)*16,0,175.99),k=floor(i);return GD[k]+(GD[k+1]-GD[k])*(i-k)},
// roots of the figure per chapter, on screen: x, y, turn, size, facing, colour, pose
FG=[
 (b,t)=>{const h=b>50,cm=RC(BC),G=x=>-.3785,s=.36,k1=h?ss(92.3,93,b):ss(6.9,7.6,b),kw=h?ss(93,94.7,b):ss(8.5,10.3,b),D=h?.2:.51,P=mxa(SIT,STD,k1);let x,y,S=s,f=1,r=0;
  if(h){P[0]=.05*(1-k1);P[1]=-.15+.05*sin(t*1.3);
   x=mx(.05,.11,k1)+D*kw;y=gait(P,x,s,f,.11,D*kw,D,4,G,f,k1,-.29);
   arm(P,RCH,ss(94.7,95.2,b)*(1-ss(96,96.4,b)));arm(P,SPR,ss(96,96.4,b))}
  else{const kd=ss(11.4,11.8,b),sg=ss(2.4,2.8,b)*(1-ss(2.9,3.6,b)),kc=ss(4.1,4.5,b)*(1-ss(5,5.4,b));
   P[1]+=.05*sin(t*1.3)-.6*ss(6.1,6.7,b)*(1-ss(7.6,8.2,b))+.1*sg;P[0]+=.1*sg;P[1]-=.5*ss(.7,1.1,b)*(1-ss(1.7,2.2,b));P[4]=mx(P[4],1.3,kc);P[5]=mx(P[5],.25,kc);
   f=b<7.3?1:-1;x=mx(.05,.11,k1)-D*kw;y=gait(P,x,s,f,.11,D*kw,D,9,G,-1,k1,-.29,.012*max(0,sin(t*6.283))*(b<6));
   arm(P,RCH,ss(10.3,10.8,b)*(1-ss(11.3,11.5,b)));
   for(let i=0,W=tumb(t*3);i<10;i++)P[i]+=(W[i]-P[i])*kd;
   x=mx(x,-.62,kd);y=mx(y,-.08,kd);S*=1-.74*kd;r=max(0,t-tb(11.3))*1.7*kd}
  return[(x-cm[0])*cm[2],(y-cm[1])*cm[2],r,S*cm[2],f,h?1:0,P]},
 (b,t)=>{const v=VP(b,t),k=ss(12.1,13.5,b);return[v[0]+.14*sin(t*.9)*k,v[1]+.09*sin(t*1.3)*k,(t-tb(11.3))*1.7,.3+.04*sin(t*1.1),-1,0,tumb(t*3)]},
 // on the paisley: both soles on the round of its belly
 (b,t)=>{const B=BOAT(b,t),P=[...SRF];P[2]+=.2*sin(t*2.1);P[4]+=.2*sin(t*1.7+1);P[0]+=B[2];
  if(b<23.5)return[mx(0,-.1,cl((b-21.6)/1.6)),max(-.8,.15-.8*max(0,b-22.2)**2),(t-tb(11.3))*1.7,.3,-1,0,tumb(t*3)];
  ik(P,B[0],B[1]+.19,.26,1,[B[0]+.06,B[0]-.065],[B[1]+.0815,B[1]+.0898]);
  return[B[0],B[1]+.19,0,.26,1,b>24.6?.2:0,P]},
 // in the wood the ground rolls past under planted feet; twice the traveller reaches up after a bubble
 (b,t)=>{const d=FW(b),P=[...STD],j=ss(32.4,32.7,b)*(1-ss(33.1,33.4,b))+ss(34.4,34.7,b)*(1-ss(35.1,35.4,b)),
  y=gait(P,-.25,.3,1,-.25-d,d,1.7,34,x=>-.3585-.012*sin(9*(x+d)));P[2]+=(2.7-P[2])*j;P[3]*=1-j;P[1]-=.3*j+.5*ss(36.2,36.8,b);
  return[-.25,y,0,.3,1,.2,P]},
 // in the garden the pattern flows under the feet at the pace of the steps; at night the traveller backs away and returns
 (b,t)=>{const n=NG(b),o=b<52,dn=.44*sin((b-50)*PI/4)**2,k=ss(56.6,57.7,b),P=[...STD],G=x=>-.267,
  y=n?gait(P,0,.3,1,o?dn:dn-.44,o?dn:.44-dn,.44,9,G,o?-1:1):gait(P,0,.3,1,-gd(b),gd(b),GD[176],GN,G),
  j=ss(46.5,46.9,b)*(1-ss(47.4,47.8,b)),e=ss(43.5,43.9,b)*(1-ss(44.1,44.6,b));
  P[1]-=.35*sin(t*.9)*ss(54,54.5,b);arm(P,SPR,j);P[0]+=.6*e;P[4]+=e;
  for(let i=0,W=tumb(t*3);i<10;i++)P[i]+=(W[i]-P[i])*k;
  return[0,mx(y,0,k),k*7,mx(.3,.02,k),1,b>44?.3:.2,P]},
 (b,t)=>{const ke=ss(58,59.6,b),kz=ss(63.5,65.5,b),P=mxa(FLY,tumb(t*1.2),kz*.6);P[2]+=.2*sin(t*2);P[8]+=.25*sin(t*3);
  return[mx(.34*cos(t*.45+2)*ke,-.24+.05*sin(t*.8),kz),mx(.16*sin(t*.7)*ke,.05*sin(t*1.1),kz),mx(-1.3+.25*sin(t*.9),.5*sin(t*.5),kz),mx(.02,.26,ke),1,b<62?.3:b<66?.55:1,P]},
 (b,t)=>{const k=ss(84,86,b),e=ss(88.3,89.7,b),P=[...SPR];P[1]=-.5+.4*k;P[2]+=.15*sin(t*2);P[4]-=.15*sin(t*2);
  return[mx(mx(-.4,0,k),0,e),mx(mx(-.22,-.33,k)+.02*sin(t*1.5),.08,e),.15*sin(t*.8)*(1-k),mx(.22,.3,k)*(1-e),1,1,P]},
 0,
 // on the sill: the thigh rests on it
 (b,t)=>{const c=TC(BC),P=[...SIT];P[0]=0;P[1]=-.1;P[4]=-2.6+.35*sin(t*7);P[5]=-.3;P[8]+=.25*sin(t*3);
  return[(-.36-c[0])*c[2],(-.1212-c[1])*c[2],0,.2*c[2],1,1,P]},
],
// the petal per chapter, on screen: x, y, turn, size
PT=[
 (b,t)=>{const u=ss(6,7.8,b)**.9,w=1-ss(.95,1,u);
  return b<6||b>8?[0,0,0,0]:[mx(.578,-.535,u**1.15)+.03*sin(u*19)*w,.06-.27*sin(PI*u**.7)*(1-u)-.1*u+.02*sin(u*23)*w,4+sin(u*19)*.9*w+u*2.3,.036*(1-ss(.96,1,u))]},
 (b,t)=>{const v=VP(b,t),r=.2+.06*sin(t*.7);return[v[0]+r*cos(t*2.3)*v[2],v[1]+r*sin(t*2.3)*v[2],t*3,.075*ss(11.6,12.4,b)]},
 (b,t)=>[.4+.07*sin(t*.9),.1+.07*sin(t*2.1),1.6+.6*sin(t*3),.07],
 (b,t)=>[.12+.08*sin(t*1.3),-.02+.1*sin(t*2.1),1.6+.6*sin(t*3),.07],
 (b,t)=>{const k=1-ss(56,57,b);return[(.34+.07*sin(t*1.7))*k,(.03+.09*sin(t*2.3))*k,1.6+.7*sin(t*3.1)+7*(1-k),.065*(.2+.8*k)]},
 (b,t)=>{const r=.13+.03*sin(t*.9),c=CS(b,t);return[c[0]+r*cos(t*1.5),c[1]+r*sin(t*1.5),-t*1.5-1.6,.06*ss(58.5,60,b)]},
 (b,t)=>{const k=ss(81,83.5,b)**2;return[mx(-.22+.1*cos(t*1.9),0,k),mx(-.08+.08*sin(t*1.9),.338,k),mx(sin(t*2),0,k),b<83.5?mx(.06,.124,k):0]},
 0,
 (b,t)=>[0,0,0,0],
],
// one chapter's value at b, blended into the next inside the window
seq=(F,i,b,t)=>{if(i&&b<BL[i-1][1])i--;const w=BL[i]||[1e9],A=(F[i]||F[0])(b,t);if(b<w[0])return A;
 const B=(F[i+1]||F[0])(b,t),k=ss(w[0],w[1]+1e-6,b);return A.map((v,j)=>j>3&&j<6?(k<.5?v:B[j]):j==6?mxa(v,B[j],k):j==2?v+M.atan2(sin(B[j]-v),cos(B[j]-v))*k:mx(v,B[j],k))},
// chapter keys (six vec4)
KF=[
 (b,t)=>{const h=b>50,s=h?t-T[90]:t;
  return[...RC(b),h?1:0, h?1.1*(1-ss(92.2,93.6,b)):ss(7.8,8.9,b)*1.1,h?0:ss(10.9,11.4,b),b<6?1:0,ss(95,96,b), run||t?.3*sin(PI*s):0,h?s*3:floor(s)*PI/30,!run&&!t||b>5.3&&b<6?1:0,h?ss(90.6,92.6,b):0, max(0,b-95.4)*.9]},
 (b,t)=>{const bt=b%1*7%4;return[(t-T[11])*.79,t*.3,b<12?0:exp(-1.3*bt)*min(1,bt*7),ss(12.3,13.5,b)*(1-ss(20.6,21.6,b)),...VP(b,t)]},
 (b,t)=>{const k=cl(b-23.1);return[(t-T[22])*.9+2*ss(25.5,29,b),SW(b),cl((b-25.2)/3.4),0,...BOAT(QB(t),floor(t*12)/12),-.1,-.2,.05+.4*k**.6,b>23.1&&k<1?1:0]},
 (b,t)=>{const n=NG(b),d=n?WK(QB(t)):WK(QB(t))%TAU;return[0,0,GR(b)*exp(4.6*ss(56.6,58,b)**1.5),.12*sin(t*.23),M.tanh(d/2),n?5:7,1-ss(56,56.8,b)]},
 (b,t)=>{const mb=b<61.8,k=ss(62.8,64.6,b),m=ss(64,67,b),S=mb?2.7*exp(-4.2*ss(58.8,61.75,b)**2):2.3*exp(-3.4*(1-ss(61.8,63.2,b))**2);
  return[mb?mx(CJ[0],-.6,S/2.7):-LAM[0]/2*(1-k),mb?CJ[1]*(1-S/2.7):-LAM[1]/2*(1-k),S,.3*sin(t*.2)*(1-k)+.5*sin(t*.31)*m,ZO(b,t),2,0,3*ss(66,67.5,b)**2,...LAM,LAMP,0,...CS(b,t),mb?1:0,ss(58.6,59.4,b)*(1-ss(60.5,61.3,b)),ss(70,72,b),ZO(b,t)/28]},
 (b,t)=>{const bt=b%1*4;return[0,.08,SUNR(b)*(1+.03*exp(-2*(bt%2))*(b>84)),max(0,t-tb(84))*.12,ss(84,85,b),b<83.5?0:1,3*ss(84,86.5,b)**1.5,0,ss(85,85.3,b),ss(86,86.3,b),cl((b-83.5)*.8,0,.5)]},
 (b,t)=>[...TC(b),0,2.6*ss(98.3,101.8,b)**1.6,ss(100,102,b),ss(99.3,101.7,b)],
 (b,t)=>[FW(QB(t)),.05],
],
// wipes: [from bar, (b,t) -> type(+ratio), size, x, y]; each world opens inside a detail of the last
WP=[
 [10.9,(b,t)=>{const d=ss(10.9,11.4,b),c=RC(b);return[1+min(.999,.4444*d),.27*c[2],(-.62+.12*(1-d)-c[0])*c[2],(-.03-c[1])*c[2]]}],
 [21.2,(b,t)=>{const v=VP(b,t);return[2,1.25*((b-21.2)/.8)**2,v[0],v[1]]}],
 [28.6,(b,t)=>{const B=BOAT(QB(t),floor(t*12)/12);return[3,.2*exp(3.4*((b-28.6)/1.4)**1.5),B[0],B[1]]}],
 [36,(b,t)=>{const k=ss(36,37.4,b);return[2,.09+1.25*ss(36.9,38,b)**2,mx(.4,0,k),mx(.62,0,k)]}],
 [56.6,(b,t)=>[2,.016*KF[3](b,t)[2],0,0]],
 [77,(b,t)=>[2,1.25*(b-77)**2,0,0]],
 0,
 [96.7,(b,t)=>{const c=RC(b);return[1.81,.21*c[2]*ss(96.7,97,b),(.44-c[0])*c[2],(.15-c[1])*c[2]]}],
],
u8=new Float32Array(24),uF=new Float32Array(28);
let BC=0,GN,actx,song,run=0,sc=1,PW=0,PH=0,V,FB,TX,slow=0,ok=0,cap=1,ps=1,last=0,Q=+location.search.slice(3),
size=()=>{const d=min(devicePixelRatio||1,2);let w=innerWidth*d,h=innerHeight*d;const k=min(1,M.sqrt(26e5/(w*h)));C.width=w=w*k|0;C.height=h=h*k|0;
 const m=min(w,h)*.03,ih=min(h-2*m,(w-2*m)*9/16)|0,iw=ih*16/9|0;V=[(w-iw)/2|0,(h-ih)/2|0,iw,ih];ps=min(1,M.sqrt(15e5/iw/ih));PW=0},
// joints from a root and a pose, with a scarf that trails against the motion
joints=(R,R0,tq)=>{
 const[x,y,r,s,f,c,[a0,a1,a2,a3,a4,a5,a6,a7,a8,a9]]=R,J=[],
 v=(o,l,a)=>[o[0]+l*sin(a),o[1]-l*cos(a)],hp=[0,0],nk=[.28*sin(a0),.28*cos(a0)],hd=[nk[0]+.1*sin(a0+a1),nk[1]+.1*cos(a0+a1)],
 eL=v(nk,.16,a2),eR=v(nk,.16,a4),kL=v(hp,.2,a6),kR=v(hp,.2,a8),cr=cos(r),sr=sin(r);
 [hp,nk,hd,eL,v(eL,.16,a2+a3),eR,v(eR,.16,a4+a5),kL,v(kL,.2,a6+a7),kR,v(kR,.2,a8+a9)].map(([u,w])=>{u*=f;J.push(x+s*(u*cr-w*sr),y+s*(u*sr+w*cr))});
 let dx=cl((R0[0]-x)*9,-1,1)-f*.25*cr,dy=cl((R0[1]-y)*9,-1,1)-.35-f*.25*sr,n=hypot(dx,dy)||1,px=J[2],py=J[3];dx/=n;dy/=n;
 for(let i=1;i<4;i++){const w=sin(tq*9-i*1.4)*.035*i;px+=s*(.15*dx-w*dy);py+=s*(.15*dy+w*dx);J.push(px,py)}
 return J},
// one chapter into one rectangle of the plates: program, wipe side, bar, time, rectangle, wipe
ch=(j,d,b,t,[x,y,w,h],wi)=>{
 const q=floor(t*12)/12,bq=bp(q),q0=max(0,q-.1),b0=bp(q0),ci=b=>{let i=0;while(CH[i+1]<=b)i++;return i},
 R=seq(FG,ci(bq),bq,q,BC=b),p=pg(PR[j]);
 uF.set(joints(R,seq(FG,ci(b0),b0,q0),q));
 g.viewport(x,y,w,h);g.useProgram(p);u8.fill(0);u8.set(KF[PR[j]](b,t));
 g.uniform4fv(U(p,'uK'),u8);g.uniform2fv(U(p,'uF'),uF);g.uniform2f(U(p,'uR'),w,h);g.uniform2f(U(p,'uO'),x,y);g.uniform1f(U(p,'uT'),t);g.uniform1f(U(p,'uB'),q*12);g.uniform1f(U(p,'uD'),d);
 g.uniform4f(U(p,'uG'),R[3],R[5],R[4],PR[j]==3||PR[j]==5?1.8:PR[j]?1:.15);g.uniform4fv(U(p,'uP'),seq(PT,ci(b),b,t));g.uniform4fv(U(p,'uJ'),BD(b,t,R));g.uniform2fv(U(p,'uQ'),[1,2,3,4,5].flatMap(k=>{const u=max(0,t-k*.06),v=bp(u);return seq(PT,ci(v),v,u).slice(0,2)}));g.uniform4fv(U(p,'uW'),wi);g.drawArrays(4,0,3)},
draw=t=>{
 const b=bp(t),tw=V[2]*sc*ps|0,th=V[3]*sc*ps|0,gr=ss(102.2,103.6,b);
 let i=0,Y=[0,0,1,1];while(CH[i+1]<=b)i++;
 const w=WP[i]&&b>=WP[i][0]?WP[i][1](b,t):[0,0,0,0],
 // palettes: the sun runs through the inks of all the worlds; the garden turns to night while the tape runs backwards
 pal=(j,b)=>PAL[j==6&&b>84?2+floor(b-84)%5:j==4&&NG(b)?9:j],I=[];
 // plates
 if(tw!=PW){PW=tw;PH=th;TX=TX||g.createTexture();g.bindTexture(3553,TX);g.texImage2D(3553,0,32856,PW,PH,0,6408,5121,null);
  g.texParameteri(3553,10241,9729);g.texParameteri(3553,10240,9729);g.texParameteri(3553,10242,33071);g.texParameteri(3553,10243,33071);
  FB=FB||g.createFramebuffer();g.bindFramebuffer(36160,FB);g.framebufferTexture2D(36160,36064,3553,TX,0)}
 g.bindFramebuffer(36160,FB);
 if(gr){
  // the closing sheet: every world in its own panel, each still moving a little; the town shrinks into the last
  const cw=PW/3|0,chh=PH/3|0;
  for(let j=0;j<9;j++){const u=tb(PB[j])+(t-tb(102.2))*.4,r=[j%3*cw,(2-(j/3|0))*chh,cw,chh];
   I.push(...pal(j,PB[j]));
   j<8?ch(j,0,PB[j],u,r,w):(Y=r.map((v,k)=>mx(k<2?0:k<3?PW:PH,v,gr)|0),ch(8,0,b,t,Y,w),Y=[Y[0]/PW,Y[1]/PH,Y[2]/PW,Y[3]/PH])}}
 else{for(let j=0;j<9;j++)I.push(...pal(j,b));ch(i,w[0]?-1:0,b,t,[0,0,PW,PH],w);w[0]&&ch(i+1,1,b,t,[0,0,PW,PH],w)}
 // press: which inks, how much of each plate, how far out of register
 g.bindFramebuffer(36160,null);g.viewport(0,0,C.width,C.height);
 const p=pg(8),e=ss(104.6,106.2,b),
 A=[0,1,2,3].map(k=>i==6?1-ss(89+.15*k,89.5+.15*k,b):i==7?ss(91.2-.4*k,91.8-.4*k,b):1-e);
 g.useProgram(p);g.bindTexture(3553,TX);
 g.uniform3fv(U(p,'uI'),I);g.uniform4fv(U(p,'uA'),A);g.uniform4fv(U(p,'uV'),V);g.uniform4fv(U(p,'uY'),Y);g.uniform3f(U(p,'uM'),1.5+(i==1)*2*exp(-1.3*(b%1*7%4))+(t>0)*6*exp(-3*t)+(i==5||i==6&&b>84)*1.5*exp(-5*((b%1*4+2)%2)),70*e*e,i);
 g.uniform1f(U(p,'uB'),floor(t*12));g.uniform4fv(U(p,'uW'),w);g.drawArrays(4,0,3)},
loop=n=>{/*DBG*/if(window.__hold)return;/*END*/
 const t=Q||(run?max(0,actx.currentTime-song.base):0),dt=n-last;last=n;
 // resolution governor: plates only, the press always runs at full size
 if(dt>21&&dt<200){if(++slow>20){slow=0;cap=sc=max(.5,sc*.85)}}else slow=max(0,slow-1),dt<18&&++ok>600&&(ok=0,sc=min(cap+.1,1,sc/.9));
 draw(t);if(t>SONG.LEN)run=0,song.stop(),actx.close();requestAnimationFrame(loop)};
for(let i=0;i<176;i++){const b=39+i/16,R=GR(b+1/32);GD.push(GD[i]+(WD(b+1/16)-WD(b))*(R*R+.0713)/2/R)}GN=M.ceil(GD[176]/.049);
onresize=size;size();
ondblclick=()=>D.documentElement.requestFullscreen();
onclick=()=>{if(!run){run=1;actx=new AudioContext;actx.resume();song=SONG.live(actx)}};
/*DBG*/window.__dbg={draw,bp,tb,ms(t,n=20){const px=new Uint8Array(4);draw(t);g.readPixels(0,0,1,1,6408,5121,px);const t0=performance.now();for(let i=0;i<n;i++){draw(t+i/60);g.readPixels(0,0,1,1,6408,5121,px)}return(performance.now()-t0)/n},
 px(t,w=64,h=36){draw(t);const W=C.width,H=C.height,b=new Uint8Array(W*H*4);g.readPixels(0,0,W,H,6408,5121,b);const o=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((y+.5)/h*H|0)*W*4+((x+.5)/w*W|0)*4;o.push(b[i],b[i+1],b[i+2])}return o},
 jt(t){const q=floor(t*12)/12,b=bp(q);BC=bp(t);let i=0;while(CH[i+1]<=b)i++;const R=seq(FG,i,b,q);return{b:bp(t),R:R.slice(0,6),J:joints(R,R,q).slice(0,22)}},kf(j,t){return KF[j](bp(t),t)},fig(t){const b=bp(t);let i=0;while(CH[i+1]<=b)i++;return[seq(FG,i,b,t).slice(0,6),seq(PT,i,b,t)]},set sc(v){sc=v},set run(v){run=v},set lam(v){LAM[0]=v[0];LAM[1]=v[1]},size};/*END*/
requestAnimationFrame(loop);
})();
