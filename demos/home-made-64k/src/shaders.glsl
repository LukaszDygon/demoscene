// All shaders. build.py splits on //@NAME, minifies with one shared rename map and drops each part into the
// JavaScript as a string. The JavaScript prepends the #version/precision header (and @COMMON where needed).

//@COMMON
uniform vec3 uCam,uSun,uSunC,uAmbC,uGndC,uFogC,uSkyC;
uniform vec4 uFog;      // x fog density, y indoors (0/1), z seconds, w dusk 0..1
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);
 return mix(mix(mix(h1(i),h1(i+e.yxx),f.x),mix(h1(i+e.xyx),h1(i+e.yyx),f.x),f.y),
            mix(mix(h1(i+e.xxy),h1(i+e.yxy),f.x),mix(h1(i+e.xyy),h1(i+e.yyy),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03)*.25+ns(p*4.1)*.125+ns(p*8.3)*.0625;}
// what a ray sees when it leaves the scene: the hall's lamp grid indoors, the sky outdoors
vec3 sky(vec3 d){
 if(uFog.y>.5){
  vec2 q=abs(fract(d.xz/max(d.y,.03)*14./vec2(24,20)+.5)-.5)*vec2(24,20);
  return uFogC*(1.+d.y)+uSunC*smoothstep(2.6,1.2,q.x)*smoothstep(1.,.4,q.y)*step(0.,d.y)*3.;
 }
 float y=max(d.y,0.),s=max(dot(d,uSun),0.);
 vec3 c=mix(uFogC,uSkyC,pow(y,.5))+uSunC*(pow(s,900.)*6.+pow(s,6.)*.12);
 // stars come out with dusk
 c+=uFog.w*uFog.w*step(.997,h1(floor(d*190.)))*y*3.;
 float k=smoothstep(.48,.8,fb(vec3(d.xz/(y+.1)*.8+uFog.z*.006,3)))*smoothstep(.02,.3,y);
 return mix(c,mix(uFogC,vec3(1),.55)+uSunC*.12,k*.85);
}

//@VS
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;
layout(location=2) in vec4 aA;layout(location=3) in vec4 aB;layout(location=4) in vec4 aC;layout(location=5) in vec4 aD;
uniform mat4 uVP;uniform vec3 uRt,uUp;uniform int uMode;      // 0 opaque mesh, 1 billboard, 2 beam / sky dome
out vec3 vW,vN,vO,vL;out vec4 vK;
void main(){
 vec4 p=vec4(aP,1);
 vec3 s=vec3(length(vec3(aA.x,aB.x,aC.x)),length(vec3(aA.y,aB.y,aC.y)),length(vec3(aA.z,aB.z,aC.z))),n=aN/s/s;
 vW=vec3(dot(aA,p),dot(aB,p),dot(aC,p));
 vN=vec3(dot(aA.xyz,n),dot(aB.xyz,n),dot(aC.xyz,n));
 vO=aP*s;vL=aN;vK=aD;
 int m=int(aD.w);
 if(uMode==1){vW=vec3(aA.w,aB.w,aC.w)+(uRt*aP.x+uUp*aP.y)*s.x;vO=aP;}
 else if(uMode==2)vO=aP;
 else if(m==1||m==11){     // wood and asphalt want x along the longest side
  if(s.y>s.x&&s.y>=s.z){vO=vO.yxz;vL=vL.yxz;}else if(s.z>s.x){vO=vO.zyx;vL=vL.zyx;}
 }
 gl_Position=uVP*vec4(vW,1);
}

//@FS
in vec3 vW,vN,vO,vL;in vec4 vK;
uniform mat4 uSh;uniform sampler2DShadow uShT;
uniform vec4 uWipe;     // x paint plane (world x), y grass plane (x inside a 200 m tile), z shadow normal offset, w unused
out vec4 oC;
vec3 osb(vec3 o){return vec3(.6,.42,.22)*(.5+.65*ns(o*vec3(25,60,25))+.35*ns(o*6.));}
void main(){
 int m=int(vK.a);float r=fract(vK.a),sp=.1,gl=20.,mt=0.,em=0.,wr=0.;
 vec3 c=vK.rgb,n=normalize(vN),v=normalize(uCam-vW),o=vO,ec=c;
 float pw=length(fwidth(vW));                // size of a pixel in the world: fine patterns fade out before they alias
 if(m==1){                                   // sawn spruce, with growth rings on the end grain
  c*=(.78+.4*ns(vec3(o.x*2.,o.yz*70.)))*(1.-.45*smoothstep(.78,.9,ns(vec3(o.x*1.5,o.yz*13.))));     // grain and knots
  if(abs(vL.x)>.5)c*=1.-.3*smoothstep(.004,.001,pw)*(.5-.5*sin(length(o.yz+.02)*700.));
 }else if(m==2)c=osb(o);                     // strand board
 else if(m==3){sp=.7;gl=70.;mt=.45;c*=.8+.3*ns(o*vec3(4,90,90));}   // steel
 else if(m==4){                              // clapboard siding: raw board until it has passed the paint plane
  if(vW.x<uWipe.x)c=osb(o);
  else if(abs(n.y)<.5){float k=fract(vW.y/.19);c*=1.-(.4*smoothstep(.75,1.,k)+.08*k)*smoothstep(.12,.03,pw);}
 }else if(m==5){                             // shingles, laid from the eaves up as r grows
  if(vW.y>mix(2.6,6.8,r))c=osb(o);
  else{vec2 q=vec2(o.x/.33,o.z/.15);q.x+=.5*floor(q.y);vec2 f=fract(q);
   c*=mix(.72,(.55+.5*h1(floor(q).xyy))*smoothstep(0.,.1,f.x)*(.65+.35*f.y),smoothstep(.1,.03,pw));}
 }else if(m==6){                             // window glass; r is how far the lamp inside is turned up
  sp=1.;gl=300.;mt=1.;em=r*5.;ec=vec3(1,.66,.3)*(.55+.45*step(.4,fract(o.x*.8+o.z*.8+.2)));
  vec2 q=abs(fract(vec2(o.x+o.z,o.y)*1.6+.5)-.5);
  if(min(q.x,q.y)<.035&&pw<.2){c=vec3(.75);mt=em=0.;}       // glazing bars
 }else if(m==7)c=vec3(.03)+.03*step(.5,fract(o.x*5.-uFog.z*r*20.));    // conveyor belt
 else if(m==8){c=mix(vec3(.02),c,step(.5,fract((o.x+o.y+o.z)/(r*4.+.05))));sp=.3;}   // hazard stripes
 else if(m==9){                              // cast concrete floor
  c*=(.8+.35*fb(vW*.6))*(1.-.3*smoothstep(.55,.7,fb(vec3(vW.x*.04,vW.z*.9,5))));vec2 q=abs(fract(vW.xz/6.)-.5);       // tyre marks along the aisles
  c*=.75+.25*smoothstep(0.,.008,min(q.x,q.y));sp=.25;gl=40.;mt=.1;       // polished enough to pick up the lamps
 }else if(m==10){                            // the site: graded dirt, then mown lawn behind the spray bar
  vec2 q=mod(vW.xz+100.,200.)-100.;
  if(q.x<uWipe.y)c*=(.8+.2*step(.5,fract((q.x+q.y)/7.)))*(.75+.5*ns(vW*2.5))*(.85+.3*ns(vW*24.)*smoothstep(.06,.01,pw));
  else c=vec3(.3,.2,.12)*(.6+.8*fb(vW*.2));
 }else if(m==11){                            // asphalt with a pavement on each side and a dashed centre line
  float w=fract(r*2.)*10.,d=r<.5?abs(o.z):length(o.xz);
  if(d>w)c=vec3(.5,.49,.45)*(.85+.3*ns(vW*4.))*smoothstep(0.,.25,d-w)*(.75+.25*smoothstep(.02,.06,abs(fract(o.x/1.5)-.5)));
  else{c=vec3(.03)*(.7+.7*ns(vW*6.));if(r<.5&&d<.1&&fract(o.x/6.)<.5)c=vec3(.7,.55,.1);}
 }else if(m==12){c*=.5+ns(o*1.1+c*90.);wr=.45;}      // foliage
 else if(m==13){em=r*40.;c*=0.;}                    // lamps, sparks, lasers
 else if(m==14){                             // brick
  vec2 q=vec2((o.x+o.z)/.25,vW.y/.08);q.x+=.5*floor(q.y);vec2 f=fract(q);
  c*=mix(.8,(.6+.6*h1(floor(q).xyy))*smoothstep(0.,.08,f.x)*smoothstep(0.,.18,f.y),smoothstep(.06,.02,pw));
 }else if(m==15)c=mix(vec3(.03,.07,.02),c,mix(.75,step(.3,fract((o.x+o.z)*6.)),smoothstep(.12,.04,pw)));   // picket fence
 else if(m==16)c*=.45+.9*ns(vec3(o.y*2.,o.xz*30.));  // bark
 else if(m==17){mt=.5;sp=.6;gl=50.;c*=.7+.3*sin(o.y*1500.);}          // coiled wire
 else if(m==18)c*=(1.-.2*smoothstep(.3,.2,abs(fract((vW.x+vW.z)*1.3)-.5))*smoothstep(.3,.1,pw))*(.7+.3*smoothstep(0.,4.,vW.y));   // ribbed cladding, grimy near the floor
 else if(m==20){n=normalize(n+.3*vec3(ns(vW*2.+uFog.z*.7)-.5,0,ns(vW*2.3-uFog.z*.6)-.5));sp=1.;gl=200.;mt=.7;}    // pool water: ripples carrying the sky
 else if(m==19){c=mix(c,vec3(.06,.05,.05),.85*smoothstep(.6,.64,fb(o*2.5+7.)));sp=.4;gl=30.;}     // painted steel, chipped
 vec3 s=(uSh*vec4(vW+n*uWipe.z,1)).xyz*.5+.5;
 float sh=0.,pl=1.;
 for(int i=0;i<9;i++)sh+=texture(uShT,s+vec3(i%3-1,i/3-1,0)/1500.);
 sh=s.z>1.?9.:mix(sh,9.,smoothstep(.42,.5,max(abs(s.x-.5),abs(s.y-.5))));     // fade out at the edge of the shadow map
 if(uFog.y>.5){vec2 q=(fract(vW.xz/vec2(24,20)+.5)-.5)*vec2(24,20);pl=.35+1.3/(1.+dot(q,q)/70.);}   // pools of lamp light
 if(uFog.y<.5)pl=.5+.5*smoothstep(.3,.62,fb(vec3(vW.xz*.005+uFog.z*.004,1)));      // cloud shadows drifting over the site
 vec3 l=uSunC*sh/9.*pl,
 col=c*(l*(max(dot(n,uSun),0.)*(1.-wr)+wr)+mix(uGndC,uAmbC,n.y*.5+.5))
    +l*sp*pow(max(dot(n,normalize(v+uSun)),0.),gl)*(gl+8.)/40.;
 if(mt>0.){vec3 e=sky(reflect(-v,n));col=mt<1.?mix(col,e*c*1.6,mt):col*.3+e*(.1+.9*pow(1.-max(dot(n,v),0.),4.));}
 col+=ec*em;
 oC=vec4(mix(uFogC,col,exp(-length(uCam-vW)*uFog.x)),float(m+1)/32.);
}

//@TF
in vec3 vW,vN,vO;in vec4 vK;uniform int uMode;out vec4 oC;
void main(){
 float f=exp(-length(uCam-vW)*uFog.x),a=clamp(1.-length(vO.xy)*2.,0.,1.);
 if(uMode==1)oC=vec4(vK.rgb,vK.a)*a*a*f;                          // soft puff: alpha 0 makes it additive
 else if(vK.a>.5)oC=vec4(sky(normalize(vW-uCam)),1);              // sky dome
 else oC=vec4(vK.rgb*pow(abs(dot(normalize(vN),normalize(uCam-vW))),1.5)*(vO.y+.5)*(vO.y+.5)*f*(.5+ns(vW*.3+uFog.z*.04)),0);   // lamp beam, with dust drifting through it
}

//@PV
out vec2 vU;void main(){vU=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(vU*2.-1.,0,1);}

//@AO
// ambient occlusion from the depth buffer; also writes the signed circle of confusion into alpha
in vec2 vU;uniform sampler2D uT,uD;uniform vec4 uP,uQ;out vec4 oC;    // uP near, far, tan x, tan y; uQ focus, aperture, AO radius, max blur
vec3 vp(vec2 u){float z=uP.x*uP.y/(uP.y-texture(uD,u).x*(uP.y-uP.x));return vec3((u*2.-1.)*uP.zw*z,-z);}
void main(){
 vec3 p=vp(vU);float z=-p.z,ao=0.;
 if(z<uP.y*.9){
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
  for(int i=0;i<8;i++){
   vec3 q=vp(vU+vec2(cos(a),sin(a))*uQ.z/z*sqrt(float(i)+.5)*.177/uP.zw)-p;a+=2.4;
   ao+=max(0.,dot(q,n)-.05*uQ.z)/(dot(q,q)+uQ.z*uQ.z*.03);
  }
 }
 oC=vec4(texture(uT,vU).rgb*max(1.-ao*uQ.z*.17,.3),clamp(uQ.y*(1.-uQ.x/z),-uQ.w,uQ.w));
}

//@DOF
// gather blur; a sample only spreads onto this pixel if its own circle of confusion reaches it
in vec2 vU;uniform sampler2D uT;uniform vec4 uP;out vec4 oC;          // uP.xy pixel size, z max radius
void main(){
 vec4 c=texture(uT,vU);float n=1.,r=.9;vec3 k=c.rgb;
 for(float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;r<uP.z;a+=2.39996){
  vec4 s=texture(uT,vU+vec2(cos(a),sin(a))*uP.xy*r);float w=abs(s.a);
  if(s.a>c.a)w=min(w,abs(c.a)*2.);
  k+=mix(k/n,s.rgb,smoothstep(r-.5,r+.5,w));n++;r+=2./r;
 }
 oC=vec4(k/n,1);
}

//@DOWN
in vec2 vU;uniform sampler2D uT;uniform vec4 uP;out vec4 oC;
void main(){vec3 c=vec3(0);for(int i=0;i<4;i++)c+=texture(uT,vU+(vec2(i&1,i>>1)*2.-1.)*uP.xy).rgb;c*=.25;
 oC=vec4(c*smoothstep(.9,2.6,max(c.r,max(c.g,c.b))),1);}

//@BLUR
in vec2 vU;uniform sampler2D uT;uniform vec4 uP;out vec4 oC;
void main(){vec3 c=vec3(0);float w=0.;for(int i=-6;i<7;i++){float k=exp(-float(i*i)/14.);c+=texture(uT,vU+uP.xy*float(i)).rgb*k;w+=k;}oC=vec4(c/w,1);}

//@FIN
in vec2 vU;uniform sampler2D uT,uD;uniform vec4 uP;out vec4 oC;       // uP fade, seconds, exposure, bloom
void main(){
 vec2 q=vU-.5;
 vec3 c=(vec3(texture(uT,vU+q*.003).r,texture(uT,vU).g,texture(uT,vU-q*.003).b)+texture(uD,vU).rgb*uP.w)*uP.z;
 c=max(mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.15),0.);
 c=pow(clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.),vec3(.4545));
 c=c*(1.-dot(q,q)*.75)+(fract(sin(dot(gl_FragCoord.xy+uP.y*61.,vec2(12.9898,78.233)))*43758.5)-.5)*.035;
 oC=vec4(c*uP.x,1);
}
