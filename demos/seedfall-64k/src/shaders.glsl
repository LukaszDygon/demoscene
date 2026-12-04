//@HEAD
precision highp float;
uniform vec4 U[24];
uniform sampler2D uA,uB,uC,uN;
#define TAU U[0].x
#define SONGT U[0].y
#define LOC U[0].z
#define PSY U[0].w
#define RES U[1].xy
#define DRES U[1].zw
#define RO U[2].xyz
#define FOC U[2].w
#define FWD U[3].xyz
#define FOCUS U[3].w
#define RGT U[4].xyz
#define APER U[4].w
#define UPV U[5].xyz
#define EXPO U[5].w
#define SEED U[6].xyz
#define SEEDS U[6].w
#define SAX U[7].xyz
#define SOPEN U[7].w
#define SUN U[8].xyz
#define SUNI U[8].w
#define SUNC U[9].xyz
#define FOGD U[9].w
#define ZEN U[10].xyz
#define HAZE U[10].w
#define HOR U[11].xyz
#define CLOUD U[11].w
#define PA U[12]
#define PB U[13]
#define FADE U[14].x
#define IRIS U[14].y
#define LEAK U[14].z
#define GLOW U[14].w
#define SUNUV U[15].xy
#define RAYS U[15].z
#define FRAME U[15].w
#define FADEC U[16].xyz
#define PMODE U[16].w
#define OFFS U[17].xy
#define PP U[18]
#define PQ U[20]
#define BEAT U[21].w
// the palette of the piece: sunflower, burnt orange, magenta, plum, avocado
const vec3 PL[5]=vec3[5](vec3(1.,.74,.1),vec3(.85,.33,.05),vec3(.8,.1,.42),vec3(.36,.1,.4),vec3(.42,.5,.1));
vec3 pal(float x){x=fract(x)*5.;int i=int(x);return mix(PL[i],PL[(i+1)%5],smoothstep(0.,1.,fract(x)));}

//@VS
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}

//@SCENE
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 vec2 r=textureLod(uN,(i.xy+vec2(37,17)*i.z+f.xy+.5)/256.,0.).yx;return mix(r.x,r.y,f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.3;a*=.5;}return s;}
vec4 h4(vec2 p){vec4 q=fract(p.xyxy*vec4(.1031,.103,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float mid,mau,LW;
vec3 gq;
#if CH==2
#define SHN 6
#else
#define SHN 9
#endif
float map(vec3 p);
vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e)+1e-7);}
// soft shadow that tracks the closest pass of the ray, which keeps few steps from banding
float shd(vec3 ro,vec3 rd,float mn,float mx,float w){
 float r=1.,t=mn,ph=1e9;
 for(int i=0;i<SHN;i++){
  float h=map(ro+rd*t),y=h*h/(2.*ph),d=sqrt(max(h*h-y*y,0.));
  r=min(r,d/(w*max(t-y,.001)));
  ph=h;t+=clamp(h,mn,mx*.2);
  if(r<.01||t>mx)break;
 }
 r=clamp(r,0.,1.);return r*r*(3.-2.*r);
}
float aoc(vec3 p,vec3 n,float s){float a=0.,w=1.;for(int i=1;i<4;i++){float h=s*float(i)*.33;a+=(h-map(p+n*h))*w;w*=.7;}return clamp(1.-a/s*1.1,0.,1.);}
void un(inout float d,float e,float m){if(e<d){d=e;mid=m;}}

#if CH!=1
vec3 fogc(vec3 rd){float s=max(dot(rd,SUN),0.);return HOR+SUNC*(pow(s,4.)*.3+pow(s,24.)*.7)*HAZE;}
vec3 sky(vec3 rd){
 float s=max(dot(rd,SUN),0.),h=max(rd.y,0.);
 vec3 c=mix(HOR,ZEN,1.-exp(-h*3.5));
 c+=SUNC*(pow(s,4.)*.3+pow(s,24.)*.7)*HAZE;
 vec2 q=rd.xz/(h+.1);
 float cl=fbm(vec3(q*.9+TAU*.004,TAU*.01+3.));
 cl=smoothstep(.62-CLOUD*.3,.9-CLOUD*.3,cl);
 cl=max(cl,.45*smoothstep(.5,.8,fbm(vec3(q.x*.3+TAU*.006,q.y*2.2,7.))))*smoothstep(.0,.12,rd.y);
 c+=SUNC*.06*HAZE*smoothstep(.016,.0,abs(s-.927));
 c=mix(c,mix(HOR*.9,SUNC*(1.2+2.*pow(s,3.)),.35+.4*pow(s,2.)),cl*.8);
 c+=SUNC*smoothstep(.9988,.9996,s)*SUNI*6.;
 // sundogs: two faint coloured patches level with a low sun
 c+=pal(s*9.)*.05*HAZE*smoothstep(.02,.0,abs(s-.927))*smoothstep(.08,.0,abs(rd.y-SUN.y));
#if CH==0
 c+=smoothstep(.9,1.,n3(rd*170.))*PB.x*h*3.;
 float az=atan(rd.x,rd.z),hl=.03+.035*n3(vec3(az*5.,1.,2.))+.012*n3(vec3(az*23.,2.,2.))+.006*n3(vec3(az*90.,3.,2.))+.012*smoothstep(.55,.7,n3(vec3(az*14.,5.,2.)))*(.6+.4*n3(vec3(az*160.,6.,2.)));
 c=mix(c,mix(fogc(rd),vec3(.05,.1,.06),.35),smoothstep(hl,hl-.008,rd.y));
#endif
 return c;
}
#endif

// the seed's body (the down is drawn analytically in the last pass)
float seedb(vec3 p){
 p-=SEED;float S=SEEDS;
 if(dot(p,p)>9.*S*S)return length(p)-2.*S;
 vec3 e1=normalize(cross(SAX,vec3(.31,.1,.9))),e2=cross(SAX,e1),q=vec3(dot(p,e1),dot(p,SAX),dot(p,e2))/S;
#if CH==1
 q.z=abs(q.z)-.07*min(PA.x*.4,1.)*smoothstep(.1,-.5,q.y);
#endif
 float d=(length(q/vec3(.15,.5,.15))-1.)*.15+sin(atan(q.z,q.x)*7.)*.008;
 if(SOPEN>.02)d=smin(d,max(length(q.xz)-.02-LW/S,abs(q.y-1.)-.55),.1);
 return d*S;
}

float el(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
vec2 pol(vec2 p,float n,out float id){float a=atan(p.y,p.x),s=6.2832/n;id=floor(a/s+.5);a-=id*s;return length(p)*vec2(cos(a),sin(a));}
// kaleidoscopic branching: each fold turns one limb into two, G is how many levels have grown
float tree(vec3 p,float G,float sp,float tw){
 float d=1e9,s=1.;mau=0.;
 mat2 ra=rot(-sp),rb=rot(tw);
 for(int i=0;i<7;i++){
  float l=1.5*clamp(G-float(i),0.,1.);
  if(l<=0.)break;
  p.xz+=sin(p.y*2.3+vec2(i,i+3))*.11;
  vec3 q=p;q.y-=clamp(q.y,0.,l);
  float e=(length(q)-.12)*s-LW*.6;if(e<d)mau=float(i);
  d=smin(d,e,.18*s);
  p.y-=l;p.x=abs(p.x);p.xy*=ra;p.xz*=rb;
  p*=1.38;s/=1.38;
 }
 return d;
}
#if CH==0
// ---------------------------------------------------------------- AIR: the meadow
#define STEPS 130
#define TMAX 1100.
#define KS .75
float gh(vec2 p){return sin(p.x*.021+1.3)*cos(p.y*.017)*6.+sin(p.x*.05+p.y*.043)*1.5-5.78;}
float blades(vec3 p,float g){
 if(g>17.*PA.z)return g-16.*PA.z;
 float sc=3.,k=max(g,0.)/16.,gu=.55+.45*sin(dot(p.xz,vec2(.07,.045))-TAU*1.1),nf=LW*1.5+smoothstep(.05,.2,LW)*.6;
 vec2 x=p.xz-PA.xy*gu*k*k*6.,id=floor(x/sc),qa=x-(id+.5)*sc,q;
 float d=(.55*sc-max(abs(qa.x),abs(qa.y)))/KS,cl=smoothstep(6.,17.,length((id+.5)*sc))*PA.z;
 for(int i=0;i<2;i++){
  vec4 h=h4(id+float(i)*17.3);
  float H=(6.+10.*h.x)*cl,y=clamp(g/H,0.,1.);
  if(H<2.)continue;
  q=(qa-(h.yz-.5)*sc*.4)*rot(h.w*6.283);
  q.x-=y*y*sc*.15;q.y+=abs(q.x)*.5;
  float er=h.z>.72?smoothstep(.74,.84,y)*smoothstep(1.,.94,y):0.;
  vec2 e=abs(q)-vec2(.36*min(H/9.,1.)*(1.-y*y)+nf+.2*er,.03+nf+.19*er);
  float dd=max(min(max(e.x,e.y),0.)+length(max(e,0.)),g-H);
  if(dd<d){d=dd;mau=y+2.*er;}
 }
 return d;
}
float fm,mfar;
float flower(vec3 p,float g){
 vec2 x=p.xz*mat2(.8,.6,-.6,.8),id=floor(x/22.),c=(id+.5)*22.,b=abs(x-c);vec4 h=h4(id+3.);
 float bn=(11.5-max(b.x,b.y))/KS;
 if(h.x>.76||dot(c,c)<900.)return bn;
 float H=(19.+9.*h.w)*PA.z,k=g/H;
 vec3 q=vec3(x.x-c.x,g,x.y-c.y);
 q.xz-=(h.yz-.5)*12.+PA.xy*k*k*1.6*(.6+.4*sin(TAU*.9+h.x*40.));
 float d=max(length(q.xz)-.22-LW,g-H);
 q.y-=H;q.yz*=rot(-.4);q.xy*=rot(.3*h.z-.15);
 // h.x picks the kind: a dandelion clock, a daisy (cream or yellow), or a poppy with five broad petals
 float ty=floor(h.x*6.5),pp=ty>2.5?1.:0.,an=atan(q.z,q.x),sg=6.283/(13.-8.*pp),r=length(q.xz);
 gq=vec3(r,an,ty);
 fm=0.;
 if(ty<.5||ty>3.5){
  float dk=length(q-vec3(0,.9,0))-2.1+.25*step(3.5,ty);
  if(dk<d){d=dk;fm=ty>3.5?3.4:3.;gq=q-vec3(0,.9,0);}
  return min(d,bn);
 }
 float dc=(length(q/vec3(1.4-.6*pp,.55,1.4-.6*pp))-1.)*.55;
 an=mod(an+sg*.5,sg)-sg*.5;
 vec3 pq=vec3(r*cos(an)-2.7+.9*pp,q.y+.05*(r-1.4)*(r-1.4)-.15-pp*(.5*r-.7),r*sin(an));
 float dp=(length(pq/vec3(1.55,.1+LW,.44+.9*pp))-1.)*.1;
 if(dc<d){d=dc;fm=1.;}
 if(dp<d){d=dp;fm=2.;}
 return min(d,bn);
}
float map(vec3 p){
 float g=p.y-gh(p.xz),r=length(p.xz),d,e,my=0.,sd=seedb(p),tp=31.*PA.z+1.,fa=smoothstep(.18,.3,LW);
 mid=0.;mfar=smoothstep(.04,.16,LW);
 if(sd<LW)mid=9.;
 // well above the meadow: only the seed can be hit
 if(g>tp)return min(max(g-tp+.5,LW*1.5),sd);
 // from far off the meadow is one surface at the height of the blade tips
 d=g-fa*8.*PA.z;
 if(r<30.&&g<2.)d-=(fbm(p*1.3)*.5-.2)*smoothstep(30.,8.,r)*smoothstep(2.,1.,g)*(1.-smoothstep(.01,.08,LW));
 if(fa<1.){
  // a ladybird that has found the edge of the clearing
  vec3 lb=p-vec3(5.2,.42+gh(vec2(5.2,2.3)),2.3);lb.xz*=rot(TAU*.11);lb.x-=.5;
  e=max(el(lb,vec3(.3,.22,.24)),-lb.y);
  if(e<d){d=e;mid=7.;gq=lb;}
  e=blades(p,g);if(e<d){d=e;mid=1.;my=mau;}
  e=flower(p,g);if(e<d){d=e;mid=2.+fm;}
 }
 if(PB.y>0.&&r<9.){
  // a rosette of toothed leaves, a hollow stalk, a yellow head that closes and comes back as a clock
  float G=PB.y,id,L=4.6*smoothstep(0.,.45,G)+.02,H=7.5*smoothstep(.3,.72,G),op=smoothstep(.66,.8,G),ck=smoothstep(.86,1.,G);
  vec3 q=vec3(p.x,g,p.z);q.xz=pol(q.xz*mat2(.9,.44,-.44,.9),9.,id);
  float u=clamp(q.x/L,0.,1.);
  e=el(vec3(q.x-L*.5,q.y-.42*L*u*(1.25-u)-.06,q.z),vec3(L*.5,.035+LW,L*.13*(1.+.4*sin(u*30.))*sin(3.14*sqrt(u))+.02));
  if(e<d){d=e;mid=1.;my=.55+.3*u;}
  q=vec3(p.x+.4*sin(g*.3),g-H,p.z);
  e=max(length(q.xz)-.12-LW,max(q.y,-g));
  if(e<d){d=e;mid=2.;}
  e=el(q-vec3(0,.2,0),mix(vec3(.3,.55,.3),vec3(1.5,.22,1.5),op)*(1.-ck)+.01);
  e+=.04*op*(1.-ck)*sin(atan(q.z,q.x)*34.)*smoothstep(.3,1.4,length(q.xz));
  if(e<d){d=e;mid=op>.3?4.:2.;gq=vec3(length(q.xz)*1.6+.6,0,2);}
  e=length(q-vec3(0,1.,0))-1.9*ck;
  if(ck>0.&&e<d){d=e;mid=5.;gq=q-vec3(0,1.,0);}
 }
 if(sd<d){d=sd;mid=9.;}
 mau=my;
 return d;
}
vec3 shade(vec3 p,vec3 rd,float t){
 vec3 n=nrm(p,max(.01,LW*1.5));
 float d=map(p),m=mid,y=mau,g=p.y-gh(p.xz);
 vec3 fq=gq,al,tc=vec3(.8,1.,.3);
 float nl=dot(n,SUN),bk=pow(max(dot(rd,SUN),0.),3.),ao=1.,sh=1.,tr=0.,
 cs=.45+.55*smoothstep(.62,.4,fbm(vec3((p.xz+SUN.xz*150.)*.011+TAU*.012,3.).xzy)+CLOUD*.25);
 if(m<.5){
  float f=fbm(p*.7),fr=mfar;
  al=mix(vec3(.1,.055,.03),vec3(.28,.17,.09),f);
  al=mix(al,vec3(.13,.2,.04),smoothstep(7.,16.,length(p.xz)+f*6.));
  ao=.6+f*.4;
  ao*=mix(1.,.3,smoothstep(8.,16.,length(p.xz))*PA.z*(1.-fr));
  // far meadow: tips catching light, gusts, a scatter of flowers
  f=n3(vec3(p.xz*.5,2.))*(.75+.5*n3(vec3(p.xz*.017,9.)));
  al=mix(al,mix(vec3(.07,.13,.02),vec3(.26,.32,.06),f)+vec3(.9,.75,.3)*smoothstep(.72,.8,n3(vec3(p.xz*.21,7.))),fr);tr=fr*.6;

 }else if(m<1.5){
  float er=floor(y/2.+.02)>0.?fract(y/2.)*2.:0.;y=mix(min(y,1.),.6,mfar);
  al=mix(vec3(.05,.1,.02),vec3(.22,.34,.06),y)*(.7+.6*n3(vec3(p.xz*.06,3.)));
  al=mix(al,vec3(.5,.4,.13),y*y*.3);
  al=mix(al,vec3(.55,.45,.2)*(.85+.15*sin(g*14.)),smoothstep(.0,.3,er));
  ao=.2+.8*y*y;tr=1.;
  ao*=mix(.4,1.,smoothstep(0.,14.,g));
 }else if(m<2.5){al=vec3(.2,.3,.07);tr=.4;ao=mix(.4,1.,smoothstep(0.,18.,g));}
 else if(m<3.5){
  // disc florets in spirals
  float a=fq.y+log(fq.x+.05)*2.4,b=fq.y-log(fq.x+.05)*3.9;
  al=mix(vec3(.32,.13,.03),vec3(.85,.5,.08),smoothstep(-.3,.6,sin(a*8.)*sin(b*13.))*smoothstep(.2,1.3,fq.x));
  if(fq.z>2.5)al=vec3(.05,.03,.04);
 }else if(m<4.5){
  al=fq.z>2.5?mix(vec3(.9,.25,.03),vec3(.2,.02,.05),smoothstep(1.6,.7,fq.x)):fq.z>1.5?vec3(1.,.62,.08):vec3(.95,.86,.6);
  al*=.75+.25*smoothstep(1.4,3.,fq.x);tr=.8;tc=vec3(1.,.9,.7);
 }else if(m>6.5&&m<7.5){
  // red wing cases, a seam, seven spots
  al=mix(vec3(.75,.08,.03),vec3(.02),max(smoothstep(.07,.05,length(vec2(abs(fq.z)-.11,mod(fq.x+.05,.2)-.1))),smoothstep(.012,.0,abs(fq.z))));
  if(fq.x>.2)al=vec3(.03);tr=0.;
 }else if(m<5.5){
  // dandelion clock: a ball of down, each seed's parachute a pale dot on it
  vec3 u=normalize(fq);
  al=vec3(.8,.78,.7)*(.7+.3*smoothstep(.2,.8,sin(atan(u.z,u.x)*29.+u.y*23.)*sin(u.y*37.)*.5+.5));tr=1.2;tc=vec3(1.,.95,.85);
  // allium: the same ball in plum, every floret a star
  if(m>5.2){al=mix(vec3(.3,.07,.3),vec3(.75,.3,.6),smoothstep(.3,.9,sin(atan(u.z,u.x)*17.)*sin(u.y*19.)*.5+.5));tr=.5;tc=vec3(1.,.6,.9);}
 }else{al=vec3(.34,.2,.09);}
 float sd=1.;
 if(m<2.5||m>5.5)sd=shd(p+n*.05,SUN,.25,30.,.12);
 sd*=cs;
 vec3 c=al*SUNC*SUNI*(max(nl,0.)*sd+tr*tc*(.15*abs(nl)+bk)*(.15+.85*sd));
 if(m>6.5&&m<7.5)c+=SUNC*SUNI*pow(max(dot(n,normalize(SUN-rd)),0.),60.)*sd;
 // dew glinting in the grass on the last morning
 if(m>.5&&m<1.5)c+=SUNC*6.*smoothstep(.93,.97,n3(p*9.+floor(TAU*5.)*.37))*PB.y*sd*smoothstep(60.,10.,t);
 c+=al*(ZEN*(.6+.4*n.y)+HOR*.35)*ao;
 c+=al*SUNC*.25*pow(1.+dot(n,rd),2.)*ao*tr;
 if(m>5.5)c+=vec3(1.,.6,.25)*.25*GLOW;
 // evening mist lying in the grass
 return mix(fogc(rd),c,exp(-t*(FOGD+PB.z*.02*exp(-max(g,0.)*.12))));
}
#elif CH==1
// ---------------------------------------------------------------- SOIL: roots, mycelium, germination
#define STEPS 90
#define TMAX 70.
#define KS .8
#define LAMP PB.xyz
vec2 sax(float y){return vec2(sin(y*.21)*.9,cos(y*.17)*.9-.9)*smoothstep(1.,5.,y)+vec2(sin(y*1.3),cos(y*1.1)-1.)*.07;}
float stn,wrm;
vec3 budp(){return vec3(sax(PA.y),PA.y).xzy;}
float map(vec3 p){
 mid=0.;
 float ch=length((p-vec3(0,1.2,0))*vec3(1,1.25,1))-5.6,
 sf=max(length(p.xz-sax(p.y))-1.7,2.-p.y),
 d=-smin(ch,sf,2.),e;
 d=smin(d,length(p-vec3(0,-3.2,0))-2.9,1.5);
 // lumpy walls, smooth enough to march without tearing
 vec3 w=p*1.1+sin(p.zxy*.9)*1.2;
 d+=(sin(w.x)*sin(w.y)*sin(w.z)*.45+sin(w.x*2.7+1.)*sin(w.y*2.3)*sin(w.z*2.9)*.15)*smoothstep(.4,1.6,length(p-SEED));
 // stones bedded in the walls
 vec3 ci=floor(p/1.3),cf=p-(ci+.5)*1.3;vec4 cz=h4(ci.xy+ci.z*7.3);
 stn=cz.w>.45?smoothstep(.42,.12,length((cf-(cz.xyz-.5)*.45)*vec3(1,1.4,1))):0.;
 d-=stn*.1;
 // old roots: five columns that fork again and again as they come down from the ceiling
 float a=atan(p.z,p.x),ia=floor(a/1.2566+.5);
 vec3 q=p;q.xz*=rot(-ia*1.2566);q-=vec3(2.9,4.8,0);q.y=-q.y;q.xz*=rot(ia*2.4+.5);q.xy*=rot(-.15);
 e=length(q);
 e=p.y<1.?1.3-p.y:e>4.?e-3.6:tree(q*1.4,6.,.5,1.25)/1.4;un(d,e,1.);
 // water gathering on them
 vec3 dq=q-vec3(.35,2.9+.12*fract(TAU*.2+ia*.3),-.3);
 un(d,(length(dq*vec3(1,.8,1))-.08)/1.4,8.);
 // hyphae: the same branching again, hair-fine, hanging over the seed
 q=p;q.xz*=rot(-floor(a/2.094+.5)*2.094+1.);q-=vec3(1.5,4.1,0);q.y=-q.y;
 e=length(q);
 e=p.y<1.7?1.9-p.y:e>2.3?e-1.95:tree(q*2.6,5.,.75,2.1)/2.6+.03;un(d,e,7.);
 // the seed's own root
 if(PA.x>0.){
  q=p-SEED+SAX*.5*SEEDS;vec3 dr=normalize(vec3(.65,-.28,.65)),e1=normalize(cross(dr,vec3(0,1,0)));
  q=vec3(dot(q,e1),dot(q,dr),dot(q,cross(e1,dr)));
  e=length(q);
  e=e>3.6?e-3.3:tree(q*1.4,PA.x,.7,1.9)/1.4;un(d,e,2.);
 }
 // the shoot
 if(PA.y>.6){
  q=p;q.xz-=sax(p.y);
  e=max(length(q.xz)-.05,max(p.y-PA.y,.2-p.y));
  vec3 b=p-budp();b.xy*=rot(.45);
  e=smin(e,max((length(b/vec3(.11,.26,.09))-1.)*.09,.01-abs(b.z)),.06);
  // two seed leaves spread below the bud once there is room
  b=p-budp()+vec3(0,.45,0);b.x=abs(b.x);b.xy*=rot(-.5-.5*smoothstep(4.,12.,PA.y));
  e=min(e,el(b-vec3(.22,0,0),vec3(.2,.02+LW,.09)*smoothstep(3.,8.,PA.y)+1e-3));
  un(d,e-LW*.5,4.);
 }
 // an earthworm working its way round the wall
 e=abs(length(p.xz)-5.15)+abs(p.y-.9);
 if(e<1.3){
  float wa=TAU*.035+1.,an=atan(p.z,p.x)-wa;
  an=clamp(an-6.2832*floor(an/6.2832+.5),-.55,.55);
  q=p-vec3(cos(wa+an)*5.15,.9+.5*sin(an*3.+wa*4.),sin(wa+an)*5.15);
  wrm=an;
  un(d,length(q)-.15*smoothstep(.56,.4,abs(an))-.03*sin(an*24.-TAU*2.5)-.03,6.);
 }else d=min(d,e-.7);
 un(d,seedb(p),5.);
 return d;
}
vec3 lampg(vec3 rd,float t){vec3 o=RO-LAMP;float b=dot(o,rd),h=sqrt(dot(o,o)-b*b+.05);return vec3(1.,.55,.2)*PB.w*.008*(atan((t+b)/h)-atan(b/h))/h;}
vec3 sky(vec3 rd){return vec3(1.,.82,.55)*PA.z*8.;}
vec3 shade(vec3 p,vec3 rd,float t){
 vec3 n=nrm(p,max(.006,LW*1.5));
 float d=map(p),m=mid,sn=stn,wr=wrm;
 vec3 l=LAMP-p,al,em=vec3(0);float ld=length(l),sss=0.,sp=.2;l/=ld;
 float f=fbm(p*2.3),ds=length(p-SEED);
 if(m<.5){
  al=mix(vec3(.05,.03,.025),vec3(.2,.11,.06),f)*(.7+.6*n3(vec3(p.y*2.3+f*2.,3.,1.)));
  // mycelium: thin glowing threads that light outwards from the seed, with pulses running along them
  float w=.005+LW,v=smoothstep(w,0.,abs(n3(p*1.3+3.)+.4*n3(p*3.1)-.7)-.002)+.35*smoothstep(w*2.,0.,abs(fbm(p*3.7)-.5)-.002);
  // where threads meet, small lanterns
  v+=1.5*smoothstep(.9,.96,n3(p*4.3+5.))*(.6+.4*sin(TAU*1.7+p.y*9.));
  em=vec3(.85,.8,.5)*v*smoothstep(PA.w,PA.w-2.5,ds)*(.1+.5*pow(.5+.5*sin(ds*2.2-TAU*2.6),6.))*(.75+.5*BEAT);
  al+=v*.2;sp+=.6*smoothstep(.55,.7,f);
  float sk=smoothstep(.25,.6,sn);
  al=mix(al,mix(vec3(.2,.16,.15),vec3(.45,.36,.3),fract(sn*7.+f)),sk);em*=1.-sk;sp=mix(sp,.9,sk);
 }else if(m<1.5){al=mix(vec3(.4,.27,.15),vec3(.6,.47,.3),f);sss=.3;}
 else if(m<2.5){al=vec3(.8,.7,.5);sss=.8;em=vec3(.5,.3,.12)*.25*PB.w+vec3(.6,.5,.3)*pow(1.+dot(n,rd),3.)*.35;}
 else if(m<4.5){al=vec3(.3,.4,.14);sss=.6;em=vec3(.8,.75,.3)*smoothstep(.6,0.,length(p-budp()))*PB.w*.22;}
 else if(m>7.5){al=vec3(.5,.6,.6);sp=5.;sss=1.;}
 else if(m>6.5){al=vec3(.8,.75,.6);sss=1.;em=vec3(.7,.6,.35)*.2*smoothstep(PA.w,PA.w-2.5,ds);}
 else if(m>5.5){al=vec3(.55,.3,.26)*(.85+.15*sin(wr*130.))+vec3(.15,.05,.03)*smoothstep(.1,.0,abs(wr-.25));sss=.6;sp=1.;}
 else{al=vec3(.4,.25,.12);em=vec3(1.,.5,.18)*.35*PB.w*(.4+.6*pow(1.+dot(n,rd),2.));}
 n=normalize(n+(vec3(fbm(p*6.),fbm(p*6.+9.),fbm(p*6.+17.))-.47)*.5*step(m,1.5));
 float at=PB.w*2.2/(1.+ld*ld*.14),nl=dot(n,l),
 sh=.25+.75*shd(p+n*.03,l,.04,max(ld-.5,.1),.3),ao=aoc(p,n,.5);
 vec3 lc=vec3(1.,.6,.27)*at,
 c=al*lc*(max(nl,0.)*sh+sss*(.3+.4*max(-nl,0.)))+al*vec3(.09,.05,.08)*ao;
 c+=lc*sp*pow(max(dot(n,normalize(l-rd)),0.),24.)*sh*.5;
 // daylight falling down the shaft
 c+=al*vec3(1.,.85,.6)*PA.z*(.5+.5*n.y)*ao*smoothstep(2.,16.,p.y)*2.;
 // day showing through cracks as the surface comes near
 if(m<.5)c+=vec3(1.,.8,.5)*smoothstep(.03,.0,abs(n3(p*.8+7.)-.5))*smoothstep(14.,30.,p.y)*PA.z*6.;
 c+=em;
 c=mix(vec3(.012,.006,.008)+vec3(1.,.85,.6)*PA.z*2.,c,exp(-t*FOGD*(1.+PA.z*1.5)));
 return c;
}
#elif CH==2
// ---------------------------------------------------------------- FOREST: the climb
#define STEPS 100
#define TMAX 60.
#define KS .75
vec2 cl(float y){return vec2(sin(y*.5),cos(y*.37)-1.)*.3;}
vec3 tip(){return vec3(cl(PA.x),PA.x).xzy;}
float dap(vec3 p){p-=SUN*dot(p,SUN);return smoothstep(.3,.72,n3(p*.3+TAU*.015)*.7+n3(p*.9-TAU*.02)*.3);}
float lev;
// romanesco: buds sit on a logarithmic spiral lattice (5 and 8 arms) over a cone, and every bud is the same cone again
float roman(vec3 p,float R){
 float d=1e9,k=1.;
 for(int i=0;i<4;i++){
  float ro=length(p),ph=acos(clamp(-p.y/ro,-1.,1.)),bd=max((ph-.5236)*min(ro,R),ro-R);
  d=smin(d,bd,.08*R);
  if(i==2+int(step(LW,.004))||ro>R*1.3)break;
  vec2 uv=vec2(log(ro/R),atan(p.z,p.x)*.5),ij=round(mat2(1.582,2.559,-2.55,1.591)*uv),c=mat2(.176,-.283,.282,.175)*ij;
  float n=5.*ij.x+8.*ij.y,rn=exp(c.x)*R,h=.5+(.1*sin(n*.35-TAU*2.2)+.05*BEAT)*PSY;
  if(rn>R*.93||rn<R*.07)break;
  p=rn*vec3(uv.y-c.y,ph-.5236-h,uv.x-c.x);
  p.yz*=rot(-.45);
  R=rn*h*1.05;if(i==0)lev=n;else mau=n;
 }
 return d;
}
float map(vec3 p){
 float id,d,e,H=PA.x;
 mid=0.;
 // ground
 float rx=length(p.xz);
 d=p.y+.3-sin(p.x*.7+1.)*sin(p.z*.6)*.25-.5*exp(-rx*rx*2.);
 if(d<.6)d-=fbm(p*1.7)*.07*smoothstep(.6,.3,d);
 // trunks
 vec2 q=pol(p.xz,6.,id)-vec2(9.+sin(id*5.)*.7,0);
 float tr=length(q),fl=p.y<8.?.9*exp(-max(p.y,0.)*.6):0.,ti=id,ta;
 vec3 r;
 // a second ring of trunks, further out, for depth
 if(rx>12.){
  vec2 q2=pol(p.xz*mat2(.955,.296,-.296,.955),9.,id)-vec2(17.+sin(id*3.)*1.5,0);
  e=length(q2)-1.9-fl;
  if(e<d){d=e;mid=1.;}
 }
 // everything that lives on a trunk is only worked out near one
 float gr=p.y>5.&&p.y<20.?6.5:4.9;
 if(tr>gr)d=min(d,tr-gr+.4);
 else{
 ta=atan(q.y,q.x);
 e=tr-1.5-fl*(1.+.45*cos(ta*5.+ti))-.07*sin(ta*9.+sin(p.y*.6+id)*2.)-.04*sin(ta*23.+p.y*.3);
 d=smin(d,e,.8);if(e<d+.1)mid=1.;
 if(tr<3.3+fl){
 // a liana winding up every trunk
 e=(length(vec2(tr-1.72-fl,mod(p.y-ta*.8+ti*2.,5.027)-2.513))-.11-.03*sin(p.y*3.))*.9;
 if(e<d){d=e;mid=3.;}
 // five-petalled flowers strung along it
 if(e<.5){
 float fa=floor(ta/.9+.5)*.9;
 vec2 ff=pol(vec2((ta-fa)*tr,mod(p.y-fa*.8+ti*2.,5.027)-2.513),5.,id);
 e=min(el(vec3(ff.x-.2,ff.y,tr-2.-fl),vec3(.19,.085,.035+LW)),length(vec3(ff,tr-2.02-fl))-.06);
 if(e<d){d=e;mid=4.7;gq.x=ff.x;gq.y=fa+ti;}
 }
 // bracket fungi stepping up the bark
 float bi=floor(p.y/1.7);
 r=vec3(q.x,p.y-(bi+.5)*1.7,q.y);r.xz*=rot(bi*1.9+ti*2.);r.x-=1.75+fl;
 e=fract(bi*.37+ti*.21)<.5||abs(r.y)>.45?9.:el(r+vec3(0,.3*r.x*r.x,0),vec3(.85,.13,.75));
 if(e<d){d=e;mid=4.3;gq=r;}
 }
 // round leaves on the trunks, turning as they go up
 if(p.y>3.&&tr>1.9){
  float yi=floor(p.y/3.3);
  r=vec3(q.x,p.y-(yi+.5)*3.3,q.y);r.xz*=rot(yi*2.4+ti*1.3);
  e=max(length(r.yz+vec2(.25*r.x*r.x-.5,0))-.05,abs(r.x-1.5)-1.5);
  r.x-=3.;r.y-=.1*dot(r.xz,r.xz)-.2+.06*sin(TAU*1.4+yi+ti)*r.x;
  e=min(e,max(el(r,vec3(1.3,.03+LW,1.3)),-(abs(r.z)+.4*r.x)*.9));
  if(e<d){d=e;mid=8.;gq=r;}
  // a beard of moss underneath
  e=max(length(r.xz-vec2(.4,0))-.3*(1.+r.y*.9)-.03*sin(r.y*30.+atan(r.z,r.x-.4)*7.),abs(r.y+.5)-.5);
  if(e<d){d=e;mid=2.;mau=.3;}
  // a bead of dew
  e=length(r-vec3(.55*cos(yi*5.),.07,.55*sin(yi*5.)))-.1;
  if(e<d){d=e;mid=8.3;}
  // a lantern fruit hanging under some of them
  r.y+=.75;
  e=fract(yi*.61+ti*.3)<.5?9.:min(el(r,vec3(.17,.27,.17)),max(length(r.xz)-.012,abs(r.y-.35)-.35));
  if(e<d){d=e;mid=8.6;gq.x=yi+ti;}
 }
 }
 // vines slung from trunk to trunk, with a leaf at every hand's breadth
 if(rx>6.5&&rx<10.5&&p.y>4.){
  vec2 v=pol(p.xz*mat2(.866,.5,-.5,.866),6.,id);
  float vi=floor(p.y/5.3+id*.37),vy=p.y-(vi+.5-id*.37)*5.3-.045*v.y*v.y+.9,vx=v.x-8.3-.3*sin(vi*4.+id);
  e=length(vec2(vx,vy))-.06-LW*.5;
  float lz=(fract(v.y/.8)-.5)*.8;
  if(e<.8)e=min(e,el(vec3(vx,vy+.34+.03*sin(TAU*2.+v.y*3.),lz),vec3(.03+LW,.3,.17)));
  if(e<d){d=e;mid=2.;mau=.7;}
 }
 if(p.y<4.4&&rx>2.&&rx<9.8){
  // ferns: seven crowns, seven fronds each, pinnae repeated along every frond
  r=p;r.xz=pol(p.xz,7.,id)-vec2(5.6+.5*sin(id*3.),0);
  float fs=1.+.25*sin(id*7.),fi;
  r/=fs;r.xz*=rot(id*1.3);
  vec2 f=pol(r.xz,7.,fi);
  float L=3.3+.5*sin(fi*5.+id),u=clamp(f.x/L,0.,1.),sw=.06*sin(TAU*1.3+fi+id),
  h=r.y-2.1*u*(1.6-1.4*u)*(1.+sw)-.15,s=.24,ri=(floor(f.x/s)+.5)*s,uu=ri/L,
  ln=min(1.*(1.03-uu)*smoothstep(0.,.3,uu),.42*ri);
  e=max(length(vec2(h,f.y))-.035*(1.3-u)-LW,f.x-L);
  if(uu<1.){
   float v=abs(f.y),hh=h+.12*v*v,vi=(floor(v/.1)+.5)*.1,fx=abs(f.x-ri);
   // from close by each pinna is a rib with its own row of pinnules: the frond repeats itself
   if(LW>.008)e=min(e,el(vec3(fx,hh,v-ln*.5),vec3(.1,.014+LW,ln*.5)));
   else{e=min(e,max(length(vec2(fx,hh))-.011,v-ln));if(vi<ln)e=min(e,el(vec3(fx-.055,hh+.25*fx,v-vi),vec3(.058,.01+LW,.042)));}
  }
  e=max(e,-f.x)*fs;
  if(e<d){d=e;mid=2.;mau=u;}
  // horsetails: jointed stems, a whorl of branches at every joint
  if(rx>6.3&&rx<8.3&&p.y<3.4){
   r=p;r.xz=pol(p.xz*mat2(.94,.34,-.34,.94),9.,id)-vec2(7.3+.5*sin(id*4.),0);
   float hh=2.2+.9*sin(id*3.)*sin(id*3.),jy=(floor(r.y/.3)+.5)*.3,bl=.55*(1.-jy/hh)+.08;
   e=max(length(r.xz)-.045-.012*cos(r.y*20.9)-LW,r.y-hh);
   vec2 w=pol(r.xz,9.,fi),b=vec2(w.x,r.y-jy+.1);
   if(jy<hh)e=min(e,length(vec3(b-vec2(.6,.8)*clamp(dot(b,vec2(.6,.8)),0.,bl),w.y))-.013-LW);
   if(e<d){d=e;mid=2.;mau=.45;}
  }
  // fiddleheads uncoiling
  if(rx>3.4&&rx<5.3){
  r=p;r.xz=pol(p.xz,5.,id)-vec2(4.3,0);r.xz*=rot(id*2.);
  float un_=clamp((PA.x-1.-id*.8)*.25,0.,1.),hs=.7+1.6*un_,tn=2.4*(1.-un_*.8);
  r.y-=hs;
  float rr=length(r.xy-vec2(.38,0)),an=atan(r.y,.38-r.x);
  e=max(length(vec2(r.x,r.z))-.05,abs(r.y+hs*.5)-hs*.5);
  an=an<0.?an+6.2832:an;
  float b=.38/(tn*6.2832+3.),sp=rr-b*(an+3.),kk=clamp(round(sp/(b*6.2832)),-tn,0.);
  sp-=kk*b*6.2832;
  if(an-kk*6.2832<tn*6.2832+.01||kk>-.5)e=min(e,length(vec2(sp,r.z))-.05+.006*(-kk));
  if(e<d){d=e;mid=3.;}
  }
  // a snail on the moss, in no hurry
  float sa=2.2+TAU*.012;vec2 sc=vec2(cos(sa),sin(sa)),sv=p.xz-sc*2.4;
  if(dot(sv,sv)<1.){
   r=vec3(dot(sv,vec2(-sc.y,sc.x)),d,dot(sv,sc));
   e=smin(el(r-vec3(.03,.05,0),vec3(.34,.07,.09)),length(r-vec3(.31,.14+.01*sin(TAU*2.),0))-.055,.08);
   e=min(e,max(length(vec2(abs(r.z)-.03,r.x-.34-.3*(r.y-.14)))-.012,abs(r.y-.24)-.08));
   if(e<d){d=e;mid=4.85;}
   e=el(r-vec3(-.06,.25,0),vec3(.21,.2,.11));
   if(e<d){d=e;mid=4.9;gq=r-vec3(-.06,.25,0);}
  }
  // a fairy ring
  if(p.y<.8&&rx>2.2&&rx<3.4){
   r=p;r.xz=pol(p.xz,13.,id)-vec2(2.8+.15*sin(id*5.),0);r.y=d;
   float mh=.22+.1*sin(id*3.);
   e=min(max(length(r.xz)-.025,r.y-mh),max(el(r-vec3(0,mh,0),vec3(.11,.1,.11)),mh-.02-r.y));
   if(e<d){d=e;mid=4.5;}
  }
  // mushrooms
  if(p.y<1.6&&rx<5.){
  r=p;r.xz=pol(p.xz,3.,id)-vec2(3.9,0);r.xz-=vec2(0,.6*sin(id*4.));
  e=max(length(r.xz)-.1-.05*r.y*r.y,r.y-.9);
  if(e<d){d=e;mid=4.5;}
  e=max(el(r-vec3(0,.8,0),vec3(.55,.42,.55)),.75-r.y+.3*dot(r.xz,r.xz));
  if(e<d){d=e;mid=4.;gq=r;}
  }
 }
 // sunflowers on long stalks, between the romanesco, turned to the middle of the clearing
 if(p.y>8.75&&tr<4.2){
  float yj=floor(p.y/7.5-.167);
  r=vec3(q.x+2.9,p.y-yj*7.5-5.+.5*q.x,q.y+sin(ti*2.+yj)*1.2);
  e=max(length(r.yz+vec2(.1*r.x*r.x,0))-.07,abs(r.x-1.)-1.1);
  float sb=length(r);
  if(sb>2.2)e=min(e,sb-1.9);else{
  r.x+=.05*dot(r.yz,r.yz);
  vec2 sp=pol(r.yz,21.,id);
  e=min(e,min(el(r,vec3(.13,.85,.85)),el(vec3(r.x-.05,sp.x-1.25,sp.y),vec3(.03+LW,.55,.13))));}
  if(e<d){d=e;mid=9.2;gq=r;}
 }
 if(p.y>5.&&p.y<20.&&tr<gr){
  // romanesco growing from the trunks, staggered
  float yi=floor(p.y/7.5-.667);
  r=p;r.y-=yi*7.5+8.75;
  r.xz=pol(r.xz,6.,id)-vec2(5.2+.5*sin(id*3.+yi*2.),0);
  r.xy*=rot(1.1);r.xz*=rot(yi+id);
  e=length(r+vec3(0,1.8,0))-3.3;
  if(e<.4){e=min(roman(r,3.2),max(length(r.xz)-.55,abs(r.y+4.3)-1.4));if(e<d){d=e;mid=6.;}}
  else d=min(d,e);
 }
 if(p.y>18.5){
  // coral canopy
  float yi=floor(p.y/7.),a=yi*1.1;
  r=p;r.y-=(yi+.5)*7.;r.xz*=rot(a);
  r.xz=pol(r.xz,6.,id)-vec2(8.2,0);
  r=vec3(r.y,-r.x,r.z);
  e=length(r)-4.9;
  if(e>.3)e+=.2;else{
  r.xy*=rot(.5+.4*sin(id+yi));r.xz*=rot(id*1.7+yi);
  e=tree(r*1.05,6.,.62,1.9)/1.05;}
  // a seed clock at the end of the bough: what all this is for
  r.y-=4.3;
  float pe=length(r)-.55-.05*sin(atan(r.z,r.x)*9.)*sin(r.y*17.);
  if(pe<e){e=pe;mau=9.;}
  if(e<d){d=e;mid=7.;lev=mau;}
 }
 // the shoot: stem, paired leaves that open behind the tip, bud
 if(rx>1.9)return min(d,rx-1.5);
 r=p;r.xz-=cl(p.y);
 e=max(length(r.xz)-.085*clamp((H-p.y)*.5+.35,.35,1.)-LW*.5,max(p.y-H,-.5-p.y));
 float li=floor(p.y/1.15),ly=(li+.5)*1.15,g=clamp((H-ly)*.35,0.,1.);
 if(g>0.&&li>=0.){
  r.y=p.y-ly;r.xz*=rot(li*2.4);r.x=abs(r.x);
  r.xy*=rot(mix(1.35,.3,g)+.08*sin(TAU*1.7+li));
  r.x-=.6*g+.08;
  r.y+=.25*r.x*r.x-abs(r.z)*.35;
  e=min(e,el(r,vec3(.55*g+.03,.02+LW,.26*g+.02)));
 }
 // a tendril coiling up behind the tip
 r=p;r.xz-=cl(p.y);
 e=min(e,max(length(vec2(length(r.xz)-.15,mod(p.y-atan(r.z,r.x)*.06,.38)-.19))-.016-LW*.5,abs(p.y-H+.9)-.75));
 r=p-tip();
 e=smin(e,el(r-vec3(0,.1,0),vec3(.09,.24,.09)*(1.+.25*r.y)),.05);
 if(e<d){d=e;mid=5.;}
 return d;
}
vec3 shade(vec3 p,vec3 rd,float t){
 vec3 n=nrm(p,max(.008,LW*1.5));
 float d=map(p),m=mid,au=mau,lv=lev;vec3 gg=gq;
 if(m>6.5)lv=au;
 vec3 al,em=vec3(0);float sss=0.,sp=0.,f=fbm(p*2.),ps=PSY*smoothstep(4.,14.,p.y);
 if(m<.5){al=mix(vec3(.03,.07,.015),vec3(.14,.2,.04),f)+vec3(.07,.04,.0)*n3(p*5.);sss=.3;
  // fallen petals; more of them, and brighter, once the colours wake
  al=mix(al,pal(n3(p*2.)*2.+.5),smoothstep(.8,.84,n3(p*7.+2.))*(.25+.75*PSY));}
 else if(m<1.5){al=mix(vec3(.12,.07,.05),vec3(.3,.2,.12),f);al=mix(al,vec3(.12,.2,.04),smoothstep(.5,.8,n3(p*.8))*.7);
  al=mix(al,vec3(.1,.17,.04),.5*smoothstep(8.,0.,p.y)*n3(p*2.));
  al=mix(al,pal(p.y*.05+f*.3+TAU*.02),ps*.5);
  // lichen in rings
  float lc=n3(p*.9+3.);al=mix(al,vec3(.55,.6,.4),smoothstep(.6,.66,lc)*(.5+.5*sin(lc*90.))*.6);
  // knots
  al*=1.-.5*smoothstep(.74,.8,n3(p*vec3(.9,.3,.9)+9.));}
 else if(m<2.5){al=mix(vec3(.05,.16,.03),vec3(.3,.45,.06),au);sss=1.;
  // spore dots under the fronds
  if(n.y<-.3)al=mix(al,vec3(.5,.3,.08),smoothstep(.6,.8,sin(p.x*40.)*sin(p.z*40.)));}
 else if(m<3.5){al=vec3(.3,.4,.08);sss=.6;}
 else if(m>4.25&&m<4.4){al=mix(vec3(.75,.35,.08),vec3(.95,.85,.6),.5+.5*sin(length(gg.xz+vec2(.8,0))*26.));al=mix(al,pal(length(gg.xz)*.8-TAU*.08),ps*.6);sss=.4;em=al*ps*.3*(.5+.5*BEAT);}
 else if(m>4.6&&m<4.8){al=mix(vec3(1.,.8,.2),fract(gg.y*.37)<.5?vec3(.95,.85,.7):vec3(.85,.15,.45),smoothstep(.07,.12,gg.x));al=mix(al,pal(gg.y*.13-TAU*.07),ps*.6*step(.1,gg.x));sss=.9;em=al*ps*.25;}
 else if(m>4.82&&m<4.95){
  // snail: wet grey foot; a shell banded along a logarithmic spiral
  al=vec3(.5,.45,.36);sp=1.;sss=.4;
  if(m>4.88){float sl=length(gg.xy);al=mix(vec3(.7,.3,.06),vec3(.95,.8,.5),.5+.5*sin(log(sl+.01)*9.+atan(gg.y,gg.x)*2.));al=mix(al,pal(log(sl+.01)*.4-TAU*.05),ps);}
 }
 else if(m<4.2){float dt=smoothstep(.13,.1,length(fract(vec2(atan(gg.z,gg.x)*1.6,gg.y*5.))-.5)*.5);al=mix(vec3(.75,.2,.04),vec3(.95,.85,.65),dt);sp=.4;
  // gills underneath
  if(n.y<-.25)al=vec3(.85,.75,.55)*(.55+.45*sin(atan(gg.z,gg.x)*40.));}
 else if(m<4.8){al=vec3(.85,.78,.6);sss=.5;}
 else if(m<5.5){al=vec3(.25,.5,.1)*(.8+.2*smoothstep(.2,.5,abs(sin(p.y*26.+length(p.xz)*9.))));sss=1.;em=vec3(1.,.7,.25)*smoothstep(.5,0.,length(p-tip()-vec3(0,.1,0)))*.8;}
 else if(m<6.5){
  al=mix(vec3(.25,.5,.04),vec3(.75,.85,.2),.5+.5*sin(au*1.1));
  al=mix(al,pal(lv*.045-TAU*.05-BEAT*.03),ps*.75);sss=.8;sp=.15;
 }else if(m>9.){
  // sunflower: florets on crossing spirals, then the rays
  float sl=length(gg.yz),sa=atan(gg.z,gg.y),lg=log(sl+.03);
  al=mix(vec3(.25,.1,.02),vec3(.8,.45,.06),smoothstep(-.3,.6,sin((sa+lg*2.4)*8.)*sin((sa-lg*3.9)*13.)));
  if(sl>.8)al=vec3(1.,.72,.08)*(.7+.3*smoothstep(.8,1.6,sl));
  al=mix(al,pal(lg*.5-TAU*.07),ps*.6);sss=.8;
 }else if(m>8.5){al=pal(gg.x*.37+TAU*.03);sss=1.;em=al*(.5+.9*ps)*(.6+.4*sin(TAU*2.1+gg.x*5.));
 }else if(m>8.2){al=vec3(.7,.9,.6);sp=4.;sss=1.;em=HOR*.5+SUNC*.2*dap(p);
 }else if(m>7.5){
  // pads: veins and growth rings, which start to travel once the eyes are open
  float rr=length(gg.xz),an=atan(gg.z,gg.x);
  al=mix(vec3(.08,.26,.04),vec3(.4,.55,.08),.5+.5*sin(rr*10.-TAU*1.5*ps));
  al=mix(al,pal(rr*.5-TAU*.1+p.y*.03),ps*.7);
  al*=.7+.3*smoothstep(.0,.25,abs(sin(an*5.5)));sss=1.;sp=.3;
 }else{
  al=mix(vec3(.75,.3,.06),vec3(.8,.12,.4),lv/5.);
  al=mix(al,pal(lv*.17+p.y*.03-TAU*.06),ps*.6);sss=.5;
  em=al*smoothstep(3.5,5.5,lv)*.5*(.6+.4*sin(TAU*3.+p.y));
  if(lv>8.){al=vec3(.7,.66,.5);em=vec3(1.,.8,.5)*(.06+.2*BEAT);sss=1.;}
 }
 float nl=dot(n,SUN),bk=pow(max(dot(rd,SUN),0.),2.),
 dp=dap(p),ao=clamp(map(p+n*.45)/.45,.1,1.),
 // the cast shadow is only marched where the canopy lets light through, and not for the far, fogged trees
 sh=(.15+.85*dp)*(dp>.04&&t<30.?shd(p+n*.04,SUN,.08,9.,.4):.6);
 vec3 c=al*SUNC*SUNI*(max(nl,0.)*sh+sss*(.25*abs(nl)+bk)*(.25+.75*sh)*vec3(.9,1.,.5));
 c+=al*(ZEN*(.6+.4*n.y)+HOR+vec3(.1,.16,.03)*(.5-.5*n.y))*ao;
 c+=SUNC*SUNI*sp*pow(max(dot(n,normalize(SUN-rd)),0.),30.)*sh;
 c+=al*HOR*.6*pow(1.+dot(n,rd),3.)*ao;
 c+=em;
 // mist lies on the forest floor
 return mix(fogc(rd)*(1.+.6*exp(-max(p.y,0.)*.5)),c,exp(-t*FOGD*(1.+1.5*exp(-max(p.y,0.)*.4))));
}
#else
// ---------------------------------------------------------------- BLOOM: the summit
#define STEPS 96
#define TMAX 220.
#define KS .8
// the heart of the flower: a bulb of the Mandelbrot family whose power climbs as it opens
float bulb(vec3 p,float pw){
 vec3 z=p;float dr=1.,r=length(z);mau=9.;
 for(int i=0;i<5;i++){
  if(r>2.)break;
  float th=acos(z.y/r)*pw+PB.y,ph=atan(z.z,z.x)*pw,zr=pow(r,pw-1.);
  dr=zr*pw*dr+1.;
  z=zr*r*vec3(sin(th)*cos(ph),cos(th),sin(th)*sin(ph))+p;
  r=length(z);mau=min(mau,r);
 }
 return .5*log(r)*r/dr;
}
float map(vec3 p){
 float id,d,e,rx=length(p.xz);
 mid=0.;
 // the sea of treetops far below
 d=p.y+13.-3.5*n3(vec3(p.xz*.05,1.))-1.7*(1.-abs(2.*n3(vec3(p.xz*.22,2.))-1.))-.4*n3(vec3(p.xz*.9,3.))*smoothstep(.2,.0,LW);
 // other great flowers stand over the treetops, far off, opening when this one does
 vec3 q=p;q.xz=pol(p.xz,9.,id)-vec2(74.+16.*sin(id*5.),0);
 e=min(max(length(q.xz)-.7,q.y),el(q-vec3(0,2.5-PA.x,0),mix(vec3(2.2,5.,2.2),vec3(8.,1.6,8.),PA.x)));
 if(e<d){d=e;mid=2.;gq=vec3(.3+.05*id,0,2);}
 if(length(p)>12.)return min(d,min(length(p)-10.,seedb(p)));
 // stem and receptacle
 q=p;q.x-=.5*sin(p.y*.25);
 e=smin(max(length(q.xz)-.4,p.y),el(p+vec3(0,.5,0),vec3(1.3,1.,1.3)),.5);
 if(e<d){d=e;mid=1.;}
 q=p+vec3(0,4.5,0);q.xz*=rot(.7);q.x=abs(q.x);q.xy*=rot(.5+.05*sin(TAU*.9));
 q.x-=2.6;q.y+=.12*q.x*q.x-.35*abs(q.z);
 e=el(q,vec3(2.5,.05+LW,1.));
 if(e<d){d=e;mid=1.;}
 // five sepals folding back as it opens
 q=p;q.xz=pol(q.xz,5.,id);q.x-=1.25;q.y+=.2;q.xy*=rot(-.1-1.6*PA.x);
 e=el(q-vec3(0,.7,0),vec3(.09,.95,.42));
 if(e<d){d=e;mid=1.;}
 // three whorls of seven petals; the outer opens first, each untwisting as it goes
 for(int k=0;k<3;k++){
  float fk=float(k),op=clamp(PA.x*1.7-.7+fk*.35,0.,1.);op=op*op*(3.-2.*op);
  float L=4.4+1.3*fk,W=L*(.3+.25*(1.-op)),al=mix(.07+.05*fk,.95+.28*fk,op)+.04*sin(TAU*1.1+fk*2.)*op;
  q=p;q.xz*=rot(fk*.449+(1.-op)*(1.3-.3*fk));
  q.xz=pol(q.xz,7.,id);
  // while a whorl is shut it is one smooth bud, with no seams; the petals part as it opens
  q.z*=smoothstep(0.,.12,op);
  q.x-=.45+.3*fk;q.xy*=rot(-al);
  // an inner whorl only grows up once the one outside it has begun to part
  float gs=fk>1.5?1.:smoothstep(.08,.3,clamp(PA.x*1.7-.35+fk*.35,0.,1.));
  if(gs<=0.)continue;
  L*=gs;W*=gs;
  float t=clamp(q.y/L,0.,1.);
  q.x+=L*(.32*(1.-op)+.07-.12*op*t)*t*t-.1*q.z*q.z/W+.07*sin(q.z*9.+fk)*t*t*op;
  e=el(q-vec3(0,L*.5,0),vec3(.04+.1*(1.-t)+.12*(1.-op)+LW*2.5,L*.5,W*(1.-.25*op*cos(t*9.))));
  if(e<d){d=e;mid=2.;gq=vec3(t,q.z/W,fk);}
 }
 // stamens
 if(PA.y>.05){
  // the corona: a frill of fine filaments, as a passion flower has
  e=max(abs(p.y-.7-.9*PA.y-.1*(rx-2.)*(rx-2.))-.03-LW,abs(rx-2.6)-1.7*PA.y);
  if(e<d){d=e;mid=2.7;gq=vec3(rx,atan(p.z,p.x),0);}
  q=p;q.xz=pol(q.xz,21.,id);
  float sl=PA.y*4.2;
  q.x-=.8;q.xy*=rot(-.8-.06*sin(TAU*1.6+id));
  e=max(length(q.xz)-.03-LW,abs(q.y-sl*.5)-sl*.5);
  e=min(e,length(q-vec3(0,sl,0))-.11*PA.y);
  if(e<d){d=e;mid=3.;gq.x=q.y/sl;}
  // the heart
  float S=.5+1.7*PA.y;
  q=p-vec3(0,.7+1.5*PA.y,0);
  e=length(q)-1.25*S;
  if(e<.3){q.xz*=rot(TAU*.05);e=bulb(q/S,2.+6.*PA.y*PA.y)*S;}
  if(e<d){d=e;mid=4.;}
 }
 un(d,seedb(p),5.);
 return d;
}
vec3 shade(vec3 p,vec3 rd,float t){
 vec3 n=nrm(p,max(.01,LW*1.5));
 float d=map(p),m=mid,tr=mau;vec3 g=gq,al,em=vec3(0);
 float sss=0.,sp=0.,ao=1.,sh=1.,nl=dot(n,SUN),bk=pow(max(dot(rd,SUN),0.),2.);
 if(m<.5){
  float f=n3(vec3(p.xz*.9,3.))*.6+n3(vec3(p.xz*.22,2.))*.4;
  al=mix(vec3(.05,.09,.03),vec3(.3,.3,.06),f);al=mix(al,pal(f*.6+.25),.35);sss=.4;ao=.4+.6*f;
  // mist in the hollows between the crowns, low sun along their tops
  em=fogc(rd)*.5*smoothstep(-12.,-14.5,p.y)+SUNC*.5*pow(f,4.)*max(dot(rd,SUN),0.);
 }else{
  // petals take no cast shadow: they are thin shells, and a shadow ray leaving one bites back into it
  sh=m>1.5&&m<2.5?1.:shd(p+n*.05,SUN,.1,10.,.15);ao=aoc(p,n,.9);
  if(m<1.5){al=vec3(.2,.36,.07);sss=.5;}
  else if(m>2.6&&m<2.8){
   al=mix(vec3(.95,.9,.75),mix(vec3(.35,.08,.4),vec3(.85,.12,.4),.5+.5*sin(g.x*5.-TAU*2.*PSY)),.5+.5*sin(g.x*11.));
   al*=.45+.55*smoothstep(-.2,.4,sin(g.y*72.));sss=1.;
  }else if(m<2.5){
   // petals: cream at the claw, through magenta, to plum tips; veins; bands of colour travelling outward
   float v=.75+.25*smoothstep(.2,.8,abs(sin(g.y*14.*(1.-.5*g.x))));
   al=mix(vec3(1.,.8,.4),mix(vec3(.9,.12,.42),vec3(.95,.4,.08),g.z*.5),smoothstep(.05,.5,g.x));
   al=mix(al,vec3(.4,.08,.4),smoothstep(.6,1.,g.x)*.8);
   al=mix(al,pal(g.x*1.2-TAU*.12+g.z*.2),PSY*.45*(.5+.5*sin(g.x*20.-TAU*2.5)));
   al*=v*(1.+.12*BEAT*PSY*PA.y);sss=1.;sp=.25;
   if(g.z>1.5&&g.x<.9&&g.y==0.)em=vec3(1.,.6,.2)*PA.z*.5;
  }else if(m<3.5){al=mix(vec3(.9,.8,.5),vec3(1.,.7,.1),g.x);sss=.6;em=vec3(1.,.6,.1)*smoothstep(.85,1.,g.x)*.8;}
  else if(m<4.5){
   al=mix(vec3(.75,.2,.04),vec3(1.,.75,.12),smoothstep(.55,1.05,tr));
   al=mix(al,vec3(.7,.1,.4),smoothstep(.6,.3,tr));
   al=mix(al,pal(tr*1.5-TAU*.1),.35*PA.y);
   // the seeds, packed tight, before they go
   al=mix(al,vec3(.95,.9,.75),smoothstep(.55,.75,n3(p*9.))*PA.y*(1.-PA.z)*.6);
   sss=.5;sp=.3;em=vec3(1.,.4,.08)*(1.-ao)*(.8+.5*BEAT)*PA.y+vec3(1.,.8,.4)*PA.z*.25;
  }else{al=vec3(.34,.2,.09);em=vec3(1.,.6,.25)*.2;}
 }
 vec3 c=al*SUNC*SUNI*(max(nl,0.)*sh+sss*(.3*abs(nl)+bk*.8+.7*max(-nl,0.))*(.35+.65*sh));
 c+=al*(ZEN*(.6+.4*n.y)+HOR*.5)*ao;
 c+=SUNC*SUNI*sp*pow(max(dot(n,normalize(SUN-rd)),0.),40.)*sh;
 c+=al*HOR*.8*pow(1.+dot(n,rd),3.)*ao;
 c+=em;
 return mix(fogc(rd),c,exp(-t*FOGD));
}
#endif

void main(){
 vec2 uv=(gl_FragCoord.xy*2.-RES)/RES.y;
 vec3 rd=normalize(FWD*FOC+RGT*uv.x+UPV*uv.y),c;
 float t=.05,pa=1.2/(RES.y*FOC),d;
 int i=0;
 for(;i<STEPS;i++){
  LW=t*pa;d=map(RO+rd*t);
  if(d<LW||t>TMAX)break;
  t+=d*KS;
 }
 /*DBG*/if(U[19].z>0.){O=vec4(map(RO),float(i),t,1);return;}/*END*/
 if(t<TMAX)c=shade(RO+rd*t,rd,t);
 else{
#if CH==2
  // beyond the fog: a wall of foliage with light coming through from above
  c=fogc(rd)*(.55+.9*max(rd.y,-.2))*(.6+.8*n3(vec3(rd.xz*4./(abs(rd.y)+.4),TAU*.02)));
#else
  c=sky(rd);
#endif
  t=TMAX;}
#if CH==1
 c+=lampg(rd,t);
#elif CH==0
 // a deck of cumulus between 150 and 235: marched, lit from the sun's side, in front of whatever lies beyond
 float ca=(150.-RO.y)/rd.y,cb=(235.-RO.y)/rd.y,ta=max(min(ca,cb),0.),tb=min(max(ca,cb),t<TMAX?t:1500.);
 if(tb>ta){
  float jt=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058)))),tra=1.,st,tt;
  vec3 ac=vec3(0),w=vec3(TAU*.012,0,3.);
  for(int j=0;j<14;j++){
   // steps bunch up near the camera, so flying through the deck shows wisps and not one flat veil
   st=(float(j)+jt)/14.;tt=ta+(tb-ta)*st*st;st*=(tb-ta)/7.;
   vec3 q=RO+rd*tt;
   float dn=fbm(q*.011+w)+CLOUD*.25-.6-abs((q.y-150.)/85.-.4)*.4;
   if(dn>0.){
    float a=(1.-exp(-dn*st*.14))*tra;
    ac+=mix(ZEN*.6+HOR*.6,SUNC*SUNI*.7+HOR*.4,exp(-max(fbm((q+SUN*16.)*.011+w)+CLOUD*.25-.6,0.)*5.))*a;tra-=a;
   }
  }
  c=c*tra+mix(fogc(rd)*(1.-tra),ac,exp(-ta*FOGD*.4));
 }
 // the sunbeam the seed hangs in: the nearer the view ray passes to the line from the sun through the seed, the brighter
 vec3 bx=cross(rd,SUN);
 float bd=dot(RO-SEED,bx)/length(bx);
 c+=SUNC*PB.w*(.1*exp(-bd*bd*1.6)+.025*exp(-bd*bd*.2))*(.75+.25*n3(vec3(bd*4.,TAU*.3,dot(rd,SUN)*9.)));
#elif CH==3
 // at the release, rings of colour widen from the heart of the flower
 float aa=acos(dot(rd,normalize(vec3(0,2.,0)-RO)));
 c+=pal(aa*2.5-TAU*.15)*PA.z*.22*exp(-aa*3.5)*(.5+.5*sin(aa*36.-TAU*5.));
#elif CH==2
 // shafts of dappled light in the air
 float sf=0.,st=min(t,22.)/8.,tt=st*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))));
 for(int j=0;j<8;j++){sf+=dap(RO+rd*tt)*exp(-tt*FOGD);tt+=st;}
 c+=mix(SUNC,pal(rd.x*.7+rd.z*.4+TAU*.03)*1.6,PSY*.5)*sf*st*.03*SUNI*(.4+2.*pow(max(dot(rd,SUN),0.),3.))*(1.+.25*BEAT*PSY);
#endif
 // no isnan() here: on Metal it turns fast-math off for the whole shader and costs a factor of seven
 O=vec4(clamp(c,0.,60.),t);
}

//@DOF
void main(){
 vec2 px=1./RES,uv=gl_FragCoord.xy*px;
 vec4 c=texture(uA,uv);
 float mx=RES.y*.034,cc=min(APER*abs(c.a-FOCUS)/c.a,1.)*mx,w=1.,
 an=fract(52.98*fract(dot(gl_FragCoord.xy+FRAME*7.3/*DBG*/*(1.-U[19].w)/*END*/,vec2(.0671,.0058))))*6.283;
 vec3 a=c.rgb;
 for(int i=1;i<44;i++){
  float r=sqrt(float(i)/44.)*mx,th=float(i)*2.39996+an;
  vec4 s=texture(uA,uv+vec2(cos(th),sin(th))*r*px);
  float sc=min(APER*abs(s.a-FOCUS)/s.a,1.)*mx;
  if(s.a>c.a)sc=min(sc,cc);
  float k=smoothstep(r-1.,r+1.,sc+.5);
  a+=s.rgb*k;w+=k;
 }
 O=vec4(a/w,c.a);
}

//@PVS
out vec4 V;
out vec3 W;
float hh(float n){return fract(sin(n)*43758.5453);}
void main(){
 float i=float(gl_VertexID),bx=PP.x,sz=PP.y,a=1.,ty=0.;
 vec3 h=vec3(hh(i),hh(i+.37),hh(i*1.3+7.1)),p;
 if(PMODE>2.5&&i<PP.w){
  // seeds leaving the flower: out from the heart, then up on the warm air, turning slowly
  float ag=PQ.w-h.x*10.,ct=1.-h.y*1.25,st=sqrt(1.-ct*ct),ph=h.z*6.283+.22*ag,e=1.-exp(-ag*.6);
  p=vec3(st*cos(ph),ct,st*sin(ph))*(1.7+3.2*e+.22*ag)+vec3(0,1.2+2.6*ag,0)
  +vec3(sin(ag*.9+i),sin(ag*1.1+i*1.3)*.5,cos(ag*.8+i*.7))*(.25+.07*ag)+PQ.xyz;
  a=step(0.,ag)*smoothstep(0.,.6,ag);sz=.42*(.7+.6*hh(i+.9));ty=1.;bx=400.;
 }else if(i<PP.w){
  // fireflies wandering round the protagonist
  float w=.25+.3*h.x,ph=h.z*6.283+TAU*w;
  p=PQ.xyz+vec3(cos(ph)*(1.+h.y*2.),sin(TAU*.6+i)*.5+h.x*4.-2.,sin(ph*1.13)*(1.+h.y*2.))*PQ.w;
  sz=.13*PQ.w*(.7+.6*h.y);ty=2.;bx=90.;
 }else{
  // drifting motes in a box that follows the camera
  p=h*bx+vec3(sin(TAU*.31+i),sin(TAU*.2+i*1.7),cos(TAU*.27+i*.3))*bx*.02+TAU*vec3(.3,-.12,.1)*PP.z;
  p=RO+FWD*bx*.45+mod(p-RO-FWD*bx*.45+bx*.5,bx)-bx*.5;
  sz*=hh(i+.9);
 }
 vec3 q=p-RO;
 float z=dot(q,FWD),x=dot(q,RGT),y=dot(q,UPV),t=length(q);
 vec2 s=vec2(x,y)*FOC/z;
 gl_Position=vec4(s.x*RES.y/RES.x,s.y,0,1);
 float cc=min(APER*abs(t-FOCUS)/t,1.)*RES.y*.034,
 r=sz*RES.y*FOC/z*.5,R=max(r,.7)+cc,vis=0.;
 gl_PointSize=min(R*2.,96.);
 // hidden behind the scene? asked at four points of the sprite, so a mote slips behind a leaf and does not blink out
 for(int k=0;k<4;k++)vis+=step(t,texture(uA,gl_Position.xy*.5+.5+(vec2(k&1,k>>1)-.5)*min(R,48.)/RES).a+.5);
 a*=r*r/(R*R)*smoothstep(bx*.5,bx*.35,t)*smoothstep(.5,2.,z)*vis*.25;
 if(z<.1||!(a>0.))gl_Position=vec4(9,9,9,1);
 float fs=pow(max(dot(q/t,SUN),0.),6.);
 vec3 lc=SUNC*(.25+2.5*fs)*SUNI+ZEN*.5;
 if(PMODE==1.){vec3 l=p-PB.xyz;lc=vec3(1.,.6,.27)*PB.w*2.5/(1.+dot(l,l)*.5);}
 if(PMODE==2.)lc=mix(lc,lc*pal(h.y+p.y*.03)*2.5,PSY);
 if(ty>0.)lc=(SUNC*SUNI*(.4+1.5*fs)+vec3(1.,.9,.7)*.4)*.2;
 V=vec4(lc*a,a*.3);
 if(ty>1.5)V=vec4(mix(vec3(1.,.8,.35),pal(h.y*.8+.05),PSY)*a*8.*(.5+.5*sin(TAU*2.+i*2.4)),0);
 W=vec3(R,i,ty);
}
//@PFS
in vec4 V;
in vec3 W;
void main(){
 vec2 c=gl_PointCoord-.5;
 float r=length(c)*2.,k=smoothstep(1.,1.-1.5/W.x,r);
 if(W.z>.5&&W.z<1.5){
  // a seed: spokes of down, a bright hub
  // (the small offset keeps atan away from 0/0 at the sprite's middle pixel, which is a NaN on some drivers)
  float sp=.5+.5*cos(atan(c.y,c.x+1e-4)*11.+W.y);
  k*=mix(1.,(.25+.75*sp*sp)*(1.-.6*r)+exp(-r*r*14.),smoothstep(2.,5.,W.x))*(1.-r*.5);
 }else if(W.z>1.5)k=exp(-r*r*5.);
 else k*=.6+.4*r*r;
 O=V*k;
}
//@BRT
void main(){
 vec2 px=1./RES,uv=gl_FragCoord.xy*4.*px;
 vec3 c=vec3(0);
 for(int i=0;i<4;i++){vec3 s=texture(uA,uv+(vec2(i&1,i>>1)*2.-1.)*px).rgb;c+=s*smoothstep(.6,2.,max(s.r,max(s.g,s.b)));}
 O=vec4(c/4.,1);
}
//@BLUR
void main(){
 vec2 px=4./RES,uv=gl_FragCoord.xy*px;
 vec3 c=vec3(0);float w=0.;
 for(int i=-6;i<7;i++){float k=exp(-float(i*i)*.09);c+=texture(uA,uv+px*PP.xy*float(i)).rgb*k;w+=k;}
 O=vec4(c/w,1);
}
//@RAY
void main(){
 vec2 px=4./RES,uv=gl_FragCoord.xy*px,d=(SUNUV-uv)/24.;
 vec3 c=vec3(0);float w=1.;
 for(int i=0;i<24;i++){c+=texture(uA,uv).rgb*w;w*=.94;uv+=d;}
 O=vec4(c/12.,1);
}

//@POST
void main(){
 vec2 fc=gl_FragCoord.xy-OFFS,uv=fc/DRES,v=uv-.5;
 float ft=floor(TAU*24.),as=DRES.x/DRES.y;
 /*DBG*/if(U[19].w>0.)ft=0.;/*END*/
 // gate weave
 vec2 wv=(vec2(sin(TAU*5.1)+sin(TAU*8.3+1.),sin(TAU*4.3+2.)+sin(TAU*9.1))*.0006);
 /*DBG*/if(U[19].w>0.)wv*=0.;/*END*/
 uv+=wv;
 float r2=dot(v,v);
 vec2 ca=v*r2*.006;
 // soft lens: a small tent over the scene target, which also settles the depth-of-field dither
 vec4 o=vec4(.8,.8,-.8,0)/RES.xyxy*(1.+5.*r2);
 vec3 c=(texture(uA,uv).rgb*2.+texture(uA,uv+o.xy).rgb+texture(uA,uv-o.xy).rgb+texture(uA,uv+o.zy).rgb+texture(uA,uv-o.zy).rgb)/6.;
 c.r=mix(c.r,texture(uA,uv-ca).r,.6);c.b=mix(c.b,texture(uA,uv+ca).b,.6);
 float dpt=texture(uA,uv).a;
 vec3 gl=texture(uB,uv).rgb,ry=texture(uC,uv).rgb;
 c+=gl*vec3(1.,.42,.16)*.7+gl*.12+ry*RAYS*vec3(1.,.8,.55);
 // ---- the down of the seed, analytic, at display resolution
 vec2 q=(uv*2.-1.)*vec2(as,1.);
 vec3 rd=normalize(FWD*FOC+RGT*q.x+UPV*q.y),hub=SEED+SAX*SEEDS*1.55,oc=RO-hub;
 float R=SEEDS*1.7,b=dot(oc,rd),h2=dot(oc,oc)-b*b,pxw=1.2/(DRES.y*FOC);
 if(h2<R*R*4.&&b<0.&&-b<dpt+SEEDS){
  float acc=0.;
  if(SOPEN>0.){
  vec3 e1=normalize(cross(SAX,vec3(.31,.1,.9))),e2=cross(SAX,e1);
  float a=dot(rd,SAX),bb=dot(oc,SAX),sp=TAU*.15;
  for(int k=0;k<4;k++){
   float cs=mix(.985,.03+.16*float(k),SOPEN)+.02*sin(TAU*1.3+float(k)),c2=cs*cs,
   A=a*a-c2,B=a*bb-c2*dot(oc,rd),Cc=bb*bb-c2*dot(oc,oc),D=B*B-A*Cc;
   if(D>0.&&abs(A)>1e-5){
    D=sqrt(D);
    for(int s=0;s<2;s++){
     float t=(-B+(s==0?-D:D))/A;
     vec3 p=oc+rd*t;
     float hh=dot(p,SAX),r=length(p);
     if(t>0.&&hh>0.&&r<R&&t<dpt+SEEDS){
      float n=float(29+k*9),x=atan(dot(p,e2),dot(p,e1))*n/6.2832+sp+float(k)*.37,id=floor(x);
      float ln=R*(.72+.28*fract(sin(id*12.9+float(k)*7.)*4375.5)),
      w0=R*.007*(1.+2.*smoothstep(.6,1.,r/ln)),w=max(w0,t*pxw),
      dl=abs(fract(x)-.5)*6.2832/n*r*sqrt(1.-c2);
      float I=exp(-dl*dl/(w*w))*w0/w*smoothstep(ln,ln*.9,r)*smoothstep(0.,.06*R,r);
      I*=.55+2.5*smoothstep(.6*ln,ln,r)*(.6+.4*sin(r/R*90.+id));
      acc+=I;
     }
    }
   }
  }
  }
  float fs=pow(max(dot(rd,SUN),0.),4.);
  vec3 lc=(vec3(1.,.9,.7)*(.35+GLOW)+SUNC*SUNI*(.5+2.*fs)*step(.01,SOPEN))*mix(vec3(1),.6+pal(h2/(R*R)*.5+TAU*.05),PSY*.35);
  c+=lc*(acc*.6+.22*GLOW*exp(-h2/(R*R*.25)))+lc*.012*GLOW*R*R/(h2+R*R*.02);
 }
 // ghosts of the sun in the lens, only as strong as the sun is visible
 vec3 sv=texture(uC,SUNUV).rgb;
 for(int k=0;k<3;k++){
  float fk=float(k),dd=length((uv-.5-(SUNUV-.5)*(.45-fk*.75))*vec2(as,1.));
  c+=min(sv,2.)*RAYS*pal(fk*.2+.05)*smoothstep(.07+.05*fk,.03+.03*fk,dd)*(.4+.6*smoothstep(.0,.07+.05*fk,dd))*.07;
 }
 // light leak
 float lk=LEAK*smoothstep(.75,.0,length(v-vec2(-.62+.3*sin(TAU*.4),.1*sin(TAU*.7)))+.2*sin(v.y*5.+TAU));
 c+=vec3(1.,.32,.06)*lk*lk*2.5;
 lk=LEAK*smoothstep(.5,.0,abs(v.y-.55+.08*sin(v.x*4.+TAU*.6)))*smoothstep(.9,.2,abs(v.x-.3*sin(TAU*.23)));
 c+=vec3(.9,.15,.25)*lk*lk*1.2;
 c*=EXPO*(1.-r2*.9)*(1.+.012*sin(ft*2.7));
 // warm reversal stock: curve, crosstalk, saturation
 c=max(c,0.);
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
 c=mat3(1.08,-.02,-.03,-.06,1.03,-.07,-.02,-.01,1.1)*c;
 c=pow(max(c,0.),vec3(.4545));
 float l=dot(c,vec3(.3,.59,.11));
 c=mix(vec3(l),c,1.22);
 c=clamp(c,0.,1.);c=c*c*(3.-2.*c)*.6+c*.4;
 c=c*vec3(1.02,.99,.9)*U[21].xyz+vec3(.022,.012,.006);
 // fade or iris
 vec2 gu=fc/256./max(1.3,DRES.y/520.);
 vec3 gr=mix(texture(uN,gu+vec2(fract(ft*.618),fract(ft*.371))).xzw,texture(uN,gu*.31+vec2(fract(ft*.37),fract(ft*.71))).xzw,.3);
 float ir=length(v*vec2(as,1.))*1.3+(texture(uN,v*.025+.3).x+.5*texture(uN,v*.07).z-.75)*.9*IRIS;
 c=mix(c,FADEC,mix(FADE,smoothstep(-.25,.25,ir-(1.-FADE)*1.9+.3),IRIS));
 // grain
 c+=(gr-.5)*.11*(.35+.65*sqrt(max(1.-l,0.)))*vec3(1.,.9,1.1);
 // gate
 vec2 e=abs(v)-.5+.03;
 float gt=smoothstep(.004,-.004,length(max(e,0.))-.03+.002);
 O=vec4(c*gt,1);
}
