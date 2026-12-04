// ---------- engine: instanced meshes, shadow map, MSAA scene target, AO + depth of field + bloom ----------
const D=document,cv=D.getElementById('c'),hv=D.getElementById('h'),
g=cv.getContext('webgl2',{antialias:!1,alpha:!1,powerPreference:'high-performance'}),X=hv.getContext('2d'),
{sin,cos,PI,min,max,abs,floor,sqrt,exp,hypot,atan2,round}=Math,TAU=PI*2,
cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>(x=cl((x-a)/(b-a)),x*x*(3-2*x)),
hs=n=>(n=sin(n*127.1+.7)*43758.5453,n-floor(n)),
H=h=>[h>>16,h>>8&255,h&255].map(v=>(v/255)**2.2),
sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
nrm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)},
mul=(a,b)=>{const c=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++)c[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return c},
look=(e,f,r,u)=>[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,e),-dot(u,e),dot(f,e),1];
g&&g.getExtension('EXT_color_buffer_float')||(D.body.innerHTML='<p style="color:#fff;font:20px sans-serif;margin:3em">HOME, MADE needs WebGL 2 with float render targets.');

const HD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;',CM="$COMMON$",VS=HD+CM+"$VS$",PV=HD+"$PV$",
SH=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);/*DBG*/if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o)+'\n'+s);/*END*/return o},
PR=(v,f)=>{const p=g.createProgram();g.attachShader(p,SH(g.VERTEX_SHADER,v));g.attachShader(p,SH(g.FRAGMENT_SHADER,f));g.linkProgram(p);/*DBG*/if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));/*END*/return p},
U=(p,n)=>p[n]||(p[n]=g.getUniformLocation(p,n)),
u3=(p,n,v)=>g.uniform3fv(U(p,n),v),u4=(p,n,a,b,c,d)=>g.uniform4f(U(p,n),a,b,c,d),
pM=PR(VS,HD+CM+"$FS$"),pS=PR(VS,HD+'void main(){}'),pT=PR(VS,HD+CM+"$TF$"),
pA=PR(PV,HD+"$AO$"),pD=PR(PV,HD+"$DOF$"),pW=PR(PV,HD+"$DOWN$"),pB=PR(PV,HD+"$BLUR$"),pF=PR(PV,HD+"$FIN$");

// meshes: interleaved position + normal. Every mesh is convex and centred on the origin, so triangles are wound
// by pointing their face normal away from the centre.
const mesh=f=>{const v=[];f((a,b,c,nf)=>{let n=cross(sub(b,a),sub(c,a));const l=hypot(...n);if(l<1e-9)return;n=n.map(x=>x/l);
 if(dot(n,[a[0]+b[0]+c[0],a[1]+b[1]+c[1],a[2]+b[2]+c[2]])<0){[b,c]=[c,b];n=n.map(x=>-x)}
 for(const p of[a,b,c])v.push(...p,...(nf?nf(p,n):n))});return v},
// extrude a polygon given in (z,y) along x
ext=q=>mesh(T=>{const n=q.length,P=(i,x)=>[x,q[i%n][1],q[i%n][0]];
 for(let i=0;i<n;i++){T(P(i,-.5),P(i+1,-.5),P(i+1,.5));T(P(i,-.5),P(i+1,.5),P(i,.5));
  if(i>1)for(const x of[-.5,.5])T(P(0,x),P(i-1,x),P(i,x))}}),
// spin a profile of [radius, y] points around y. md 0: smooth around the axis, 1: flat, 2: sphere normals
lathe=(q,sg,md,of=0)=>mesh(T=>{const P=(j,i)=>{const a=i/sg*TAU+of;return[q[j][0]*cos(a),q[j][1],q[j][0]*sin(a)]},
 nf=md==1?0:(p,n)=>{if(md>1)return nrm(p);const r=hypot(p[0],p[2]),k=hypot(n[0],n[2]);return r>1e-6?[p[0]/r*k,n[1],p[2]/r*k]:n};
 for(let i=0;i<sg;i++)for(let j=0;j<q.length-1;j++){T(P(j,i),P(j+1,i),P(j+1,i+1),nf);T(P(j,i),P(j+1,i+1),P(j,i+1),nf)}}),
MS=[ext([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]),                             // 0 box
 lathe([[0,-.5],[.5,-.5],[.5,.5],[0,.5]],20,0),                             // 1 cylinder
 lathe([[0,-.5],[.5,-.5],[0,.5]],20,0),                                     // 2 cone
 lathe([...Array(9)].map((_,i)=>[sin(i/8*PI)/2,-cos(i/8*PI)/2]),14,2),      // 3 sphere
 ext([[-.5,-.5],[.5,-.5],[0,.5]]),                                          // 4 gable prism, ridge along x
 lathe([[0,-.5],[.7071,-.5],[0,.5]],4,1,PI/4),                              // 5 pyramid
 [-.5,-.5,0,0,0,1,.5,-.5,0,0,0,1,.5,.5,0,0,0,1,-.5,-.5,0,0,0,1,.5,.5,0,0,0,1,-.5,.5,0,0,0,1]],   // 6 quad
// instance lists: 0-5 opaque meshes, 6 billboards, 7 lamp beams (cone), 8 sky dome (sphere), 9 boxes that cast no shadow
LM=[0,1,2,3,4,5,6,2,3,0],CAP=[36e3,12e3,6e3,14e3,8e3,3e3,4e3,400,2,4e3],
mb=MS.map(m=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(m),g.STATIC_DRAW);return b}),
buf=CAP.map(n=>new Float32Array(n*16)),cnt=CAP.map(_=>0),ib=[],
va=LM.map((m,i)=>{const v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,mb[m]);
 for(let k=0;k<2;k++){g.enableVertexAttribArray(k);g.vertexAttribPointer(k,3,g.FLOAT,!1,24,k*12)}
 g.bindBuffer(g.ARRAY_BUFFER,ib[i]=g.createBuffer());
 for(let k=0;k<4;k++){g.enableVertexAttribArray(2+k);g.vertexAttribPointer(2+k,4,g.FLOAT,!1,64,k*16);g.vertexAttribDivisor(2+k,1)}
 return v});

// current transform: three columns and a translation
let m=[1,0,0,0,1,0,0,0,1,0,0,0],st=[];
const push=_=>st.push(m.slice()),pop=_=>m=st.pop(),
tr=(x,y,z)=>{for(let r=0;r<3;r++)m[9+r]+=m[r]*x+m[3+r]*y+m[6+r]*z},
rot=(a,i,j)=>{const c=cos(a),s=sin(a);for(let r=0;r<3;r++){const p=m[i+r],q=m[j+r];m[i+r]=p*c+q*s;m[j+r]=q*c-p*s}},
ry=a=>rot(a,6,0),rx=a=>rot(a,3,6),rz=a=>rot(a,0,3),
// group: translate, turn about y, draw
G=(x,y,z,a,f)=>{push();tr(x,y,z);a&&ry(a);f();pop()},
// emit an instance: centre, size along the current x/y/z, colour, material; ax turns the mesh's own y axis onto x (1) or z (2)
E=(k,x,y,z,sx,sy,sz,c,a=0,ax=0)=>{if(cnt[k]>=CAP[k])return;const b=buf[k],o=cnt[k]++*16;
 for(let j=0;j<3;j++){const s=j?j>1?sz:sy:sx,q=(j+ax)%3;for(let r=0;r<3;r++)b[o+r*4+q]=m[j*3+r]*s}
 for(let r=0;r<3;r++)b[o+r*4+3]=m[9+r]+m[r]*x+m[3+r]*y+m[6+r]*z;
 b[o+12]=c[0];b[o+13]=c[1];b[o+14]=c[2];b[o+15]=a},
B=(...a)=>E(0,...a),C=(...a)=>E(1,...a),K=(...a)=>E(2,...a),Q=(...a)=>E(3,...a),P=(...a)=>E(4,...a),Y=(...a)=>E(5,...a),NB=(...a)=>E(9,...a),
SP=(x,y,z,s,c,a=0)=>E(6,x,y,z,s,s,s,c,a),
// world position of a point in the current transform
wp=(x,y,z)=>[0,1,2].map(r=>m[9+r]+m[r]*x+m[3+r]*y+m[6+r]*z);

// frame state, set by the scenes
let eye,tgt,fov,foc,ap,zn,zf,sun,sunC,ambC,gndC,fogC,skyC,fogD,indoor,dusk,shC,shR,aoR,wipeX,grassX,expo,bloom,fade,sC,dfo,VP=[],secs=0,
W=0,Hh=0,rs=1,fM,fR,fA,fD,fQ,fQ2,tD;
const SZ=2048,
TX=(w,h,i,f,t,l)=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.texImage2D(g.TEXTURE_2D,0,i,w,h,0,f,t,null);
 for(const[a,b]of[[g.TEXTURE_MIN_FILTER,l],[g.TEXTURE_MAG_FILTER,l],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);return x},
FB=(c,d)=>{const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);c&&g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,c,0);
 d&&g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,d,0);f.t=c;return f},
HT=(w,h)=>FB(TX(w,h,g.RGBA16F,g.RGBA,g.HALF_FLOAT,g.LINEAR)),
tS=TX(SZ,SZ,g.DEPTH_COMPONENT24,g.DEPTH_COMPONENT,g.UNSIGNED_INT,g.LINEAR),fS=FB(0,tS);
g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);
// (re)build everything that depends on the render size
const RS=_=>{const b=min(innerWidth/16,innerHeight/9),d=min(devicePixelRatio||1,2);
 // the picture is a 2.22:1 window inside the 16:9 frame; the bars above and below it carry all the text
 hv.style.width=cv.style.width=b*16+'px';hv.style.height=b*9+'px';cv.style.height=b*7.2+'px';cv.style.transform=`translateY(${-b*.267}px)`;
 hv.width=b*16*d;hv.height=b*9*d;
 W=cv.width=round(min(b*16*d,1600)*rs/4)*4;Hh=cv.height=round(W*.1125)*4;
 fM=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fM);
 for(const[a,f]of[[g.COLOR_ATTACHMENT0,g.RGBA16F],[g.DEPTH_ATTACHMENT,g.DEPTH_COMPONENT24]]){const r=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,r);
  g.renderbufferStorageMultisample(g.RENDERBUFFER,4,f,W,Hh);g.framebufferRenderbuffer(g.FRAMEBUFFER,a,g.RENDERBUFFER,r)}
 tD=TX(W,Hh,g.DEPTH_COMPONENT24,g.DEPTH_COMPONENT,g.UNSIGNED_INT,g.NEAREST);
 fR=FB(TX(W,Hh,g.RGBA16F,g.RGBA,g.HALF_FLOAT,g.LINEAR),tD);fA=HT(W,Hh);fD=HT(W,Hh);fQ=HT(W/4,Hh/4);fQ2=HT(W/4,Hh/4)},
// fullscreen pass
PS=(p,f,w,h,a,b,x,y,z,q)=>{g.bindFramebuffer(g.FRAMEBUFFER,f);g.viewport(0,0,w,h);g.useProgram(p);
 [a,b].map((t,i)=>{if(t){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(U(p,i?'uD':'uT'),i)}});
 u4(p,'uP',x,y,z,q);g.drawArrays(g.TRIANGLES,0,3)},
// camera: eye, target, vertical field of view in degrees, blur radius at infinity in pixels (at 1080p), focus distance
cam=(ex,ey,ez,tx,ty,tz,fv=40,a=2,fc)=>{eye=[ex,ey,ez];tgt=[tx,ty,tz];fov=fv*PI/180;ap=a;foc=fc||hypot(ex-tx,ey-ty,ez-tz);
 zn=foc*.04;zf=max(600,foc*60);shC=tgt;shR=foc*.8;aoR=foc*.03},
// world point to overlay coordinates (the overlay is drawn in 1920x1080 units; the picture starts 76 down and is 864 high)
pj=(x,y,z)=>{const w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];return[(.5+(VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w/2)*1920,76+(.5-(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w/2)*864,w]},
draw=_=>{
 const f=nrm(sub(tgt,eye)),r=nrm(cross(f,[0,1,0])),u=cross(r,f),h=1/Math.tan(fov/2),
 L=nrm(sun),lr=nrm(cross(L,[0,1,0])),lu=cross(lr,L),q=shR,
 LV=mul([1/q,0,0,0,0,1/q,0,0,0,0,-.5/q,0,0,0,-1,1],look([0,1,2].map(i=>shC[i]+L[i]*q*2),L.map(v=>-v),lr.map(v=>-v),lu)),
 DL=(a,b,c=cnt)=>{for(;a<b;a++)c[a]&&(g.bindVertexArray(va[a]),g.drawArraysInstanced(g.TRIANGLES,0,MS[LM[a]].length/6,c[a]))},
 env=p=>{g.useProgram(p);g.uniformMatrix4fv(U(p,'uVP'),!1,VP);u3(p,'uCam',eye);u3(p,'uSun',L);u3(p,'uSunC',sunC);u3(p,'uAmbC',ambC);u3(p,'uGndC',gndC);
  u3(p,'uFogC',fogC);u3(p,'uSkyC',skyC);u4(p,'uFog',fogD,indoor,secs,dusk)};
 VP=mul([h*.45,0,0,0,0,h,0,0,0,0,(zf+zn)/(zn-zf),-1,0,0,2*zf*zn/(zn-zf),0],look(eye,f,r,u));
 cnt.map((n,i)=>{n&&(g.bindBuffer(g.ARRAY_BUFFER,ib[i]),g.bufferData(g.ARRAY_BUFFER,buf[i],g.DYNAMIC_DRAW,0,n*16))});
 // shadow map
 g.bindFramebuffer(g.FRAMEBUFFER,fS);g.viewport(0,0,SZ,SZ);g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE);g.clear(g.DEPTH_BUFFER_BIT);
 g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(2,4);
 g.useProgram(pS);g.uniformMatrix4fv(U(pS,'uVP'),!1,LV);DL(0,6,sC||cnt);g.disable(g.POLYGON_OFFSET_FILL);
 // scene
 g.bindFramebuffer(g.FRAMEBUFFER,fM);g.viewport(0,0,W,Hh);g.clearColor(...fogC,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 env(pM);g.uniformMatrix4fv(U(pM,'uSh'),!1,LV);u4(pM,'uWipe',wipeX,grassX,q/500,0);
 g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tS);g.uniform1i(U(pM,'uShT'),0);
 DL(0,6);DL(9,10);
 env(pT);u3(pT,'uRt',r);u3(pT,'uUp',u);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(!1);g.disable(g.CULL_FACE);
 g.uniform1i(U(pT,'uMode'),2);DL(8,9);DL(7,8);g.uniform1i(U(pT,'uMode'),1);DL(6,7);
 g.depthMask(!0);g.disable(g.BLEND);
 g.bindFramebuffer(g.READ_FRAMEBUFFER,fM);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,fR);g.blitFramebuffer(0,0,W,Hh,0,0,W,Hh,g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT,g.NEAREST);
 // post
 g.disable(g.DEPTH_TEST);g.bindVertexArray(null);
 const k=Hh/864,a2=ap+dfo*30,mc=min(a2*1.6+1,16)*k;
 g.useProgram(pA);u4(pA,'uQ',foc*(1-dfo),a2*k,aoR,mc);
 PS(pA,fA,W,Hh,fR.t,tD,zn,zf,1/.45/h,1/h);
 PS(pD,fD,W,Hh,fA.t,0,1/W,1/Hh,mc,0);
 PS(pW,fQ,W/4,Hh/4,fD.t,0,1/W,1/Hh,0,0);
 for(let i=0;i<3;i++)PS(pB,fQ2,W/4,Hh/4,fQ.t,0,(i>1?16:5.6)/W,0,0,0),PS(pB,fQ,W/4,Hh/4,fQ2.t,0,0,(i>1?2:5.6)/Hh,0,0);     // the last round stretches the glow sideways, like an anamorphic lens
 PS(pF,null,W,Hh,fD.t,fQ.t,fade,secs,expo,bloom)};
