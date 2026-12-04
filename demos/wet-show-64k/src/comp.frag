// what lies on the projector stage: light from the lamp through oil, dyes, membranes, beads, bubbles, glass
#define BF(x) dot(texture(uB,x).rg,vec2(1))
// what a column of the three dyes lets through, worked in six bands of the spectrum (445 to 670 nm) and folded
// back to red, green and blue; returned as an absorbance. Magenta deepens toward red as it thickens and mixtures
// keep a hue instead of going grey, as real dyes do
vec3 dyes(vec3 c){
  vec3 lo=exp(-c.r*vec3(.55,.95,1.9)-c.g*vec3(.02,.06,.22)-c.b*vec3(2.1,1.6,.3)),
  hi=exp(-c.r*vec3(1.5,.12,.03)-c.g*vec3(.6,1.75,1.95)-c.b*vec3(.08,0,0));
  return -log(vec3(.12*hi.x+.55*hi.y+.33*hi.z,.15*lo.y+.6*lo.z+.25*hi.x,.62*lo.x+.38*lo.y)+1e-4);
}
// the liquid under the beads: absorbance in rgb, film thickness in a
vec4 bg(vec2 p){
  vec2 u=p/2.1+.5,e=vec2(2./256.,0);
  // a cell of water in the oil is a shallow lens: what lies in it is seen a little displaced
  if(EMU+CELV>0.)u+=(EMU+CELV)*.004*vec2(texture(uM,u+e).r-texture(uM,u-e).r,texture(uM,u+e.yx).r-texture(uM,u-e.yx).r);
  vec4 d=bic(uD,u,vec2(512),0.);
  // (every layer that is not in play at the moment is skipped)
  float m=RDA>0.?bic(uR,u,vec2(512),0.).y:0.;
  // dyes sit in the oil as cells with a skin: a soft threshold and a darker meniscus line along it
  vec3 c=d.rgb,x=c-.27;
  c=c*.5+.6*smoothstep(.2,.34,c)+.3*exp(-x*x*700.);
  float bz=BZV>0.?bic(uO,u,vec2(256),0.).r:0.;
  // pigment grain, read where the oil came from: the flow draws it into threads
  vec2 mc=texture(uU,u).xy,g=mc*110.;
  float gr=fbm(mc*34.),fl=step(.975,h1(floor(g)))*smoothstep(.3,.1,length(fract(g)-.5))*(.6+.4*sin(TM*4.+g.x));
  c*=.55+.9*gr;
  // the membranes are amber, thicker in the middle of each strand
  float k=smoothstep(.07,.27,m),ph=EMU+CELV>0.?bic(uM,u,vec2(256),0.).r:-1.,ce=CELV*smoothstep(-.3,.3,ph);
  vec2 kr=KRV>0.?bic(uK,u,vec2(256),0.).rg:vec2(0);
  x.x=m-.14;
  // after the boil the dyes live in cells of loaded oil with a dark skin, the rest runs clear
  c=c*mix(1.,.1+1.15*smoothstep(-.3,.3,ph),EMU)+EMU*.4*exp(-ph*ph*25.)+CELV*(.16*exp(-ph*ph*6.)+.05*smoothstep(-.3,.3,ph))-(BEN>0.?BEN*.15*bic(uL,u,vec2(128),0.).r:0.);
  // the crystal is clear and pushes the dyes out; its skin is dark, and the heat frozen into it shows as
  // interference colours along the arms
  ph=smoothstep(.25,.75,kr.r);
  return vec4((dyes(c)+RDA*(k*vec3(.3,.8,2.1)+.5*exp(-x.x*x.x*900.)))*(1.-.8*ph)
    +BZV*(bz*vec3(1.1,.35,.03)-.3*smoothstep(.5,.95,bz))-GLIT*.5*fl+(ph>0.?ph*(1.-film(kr.g*7.+.15))*1.4:vec3(0))+1.1*exp(-(kr.r-.5)*(kr.r-.5)*30.)*step(.02,kr.r),d.a+k*.3+gr*.25-.12+ce*.4);
}
// two mirrors meeting at the centre of the stage: xy = where the ray really lands, z = what the bounces cost
vec3 kal(vec2 q){
  q-=vec2(.008,-.005);
  float w=3.14159265/KN,a=mod(atan(q.y,q.x)+KOF+3.14159265,6.2831853)-3.14159265,j=floor(a/w),f=a-j*w,r=length(q);
  if(mod(j,2.)>.5)f=w-f;
  return vec3(r*cos(f+.3),r*sin(f+.3),pow(.95,j<0.?-j-1.:j)*(1.-.3*smoothstep(.007,0.,r*sin(min(f,w-f)))));
}
// three mirrors in a triangular tube: the stage is seen in the triangle between them and again in every
// reflection of it. xy = where the ray really lands, z = what the bounces and the joints cost
vec3 kal3(vec2 q){
  float n=0.,s=1.;
  for(int i=0;i<9;i++){
    float a=float(i)*2.0944+.3,d=dot(q,vec2(cos(a),sin(a)))-.34;
    s=min(s,abs(d));
    if(d>0.){
      q-=2.*d*vec2(cos(a),sin(a));
      n++;
    }
  }
  return vec3(q,pow(.93,n)*(1.-.3*smoothstep(.007,0.,s)));
}
// air bubbles on a jittered grid: x = liquid displaced, y = the dark ring, z = bright core
vec4 bub(vec2 p,float sc,float dn){
  // each octave has its own turned grid and most cells stay empty, so no lattice shows
  vec2 g=mat2(.8,.6,-.6,.8)*p*sc+sc,i=floor(g),h=h2(i);
  float ph=BPH*(.5+h.y)+h.x*9.,cy=floor(ph),l=ph-cy;
  vec2 j=h2(i+cy*7.31);
  if(j.x>dn)return vec4(0);
  g-=i+.22+.56*h2(i+cy*3.7+5.);
  float d=length(g)/((.04+.17*j.y*j.y*j.y)*sqrt(l)*smoothstep(1.,.97,l)+1e-4),
  a=smoothstep(1.,.9,d);
  // x: liquid displaced, y: the dark ring (positive) or the bright core (negative), zw: from its centre, in dish units
  return vec4(a,a*(smoothstep(.5,.93,d)-smoothstep(.45,0.,d)),g*mat2(.8,.6,-.6,.8)/sc*a);
}
void main(){
  vec2 q=stage(uv);
  float px=ZOOM*2./uZ.y;
  // heat shimmer
  q+=BOIL*.006*(vec2(vn(q*8.+TM*2.5),vn(q*8.-TM*2.5+5.))-.5);
  float rq=length(q),cr=cos(ROT),sr=sin(ROT);
  mat2 R=mat2(cr,sr,-sr,cr);
  vec2 p=R*q,dl;
  // the surface of the oil refracts everything under it; where it focuses the light there are caustics
  vec2 u=p/2.1+.5,e=vec2(1.5/256.,0);
  dl=vec2(texture(uH,u+e).r-texture(uH,u-e).r,texture(uH,u+e.yx).r-texture(uH,u-e.yx).r)*.035;
  float rp=clamp(-bic(uH,u,vec2(256),0.).b*9.,-.6,2.);
  p+=dl*.35;
  u=p/2.1+.5;e.x=2./512.;
  vec4 b=bic(uB,u,vec2(512),0.);
  float F=b.r+b.g+1e-5,xx=F-TH,
  aa=clamp(fwidth(F),.003,.08),ins=smoothstep(-aa,aa,xx);
  // air bubbles on four scales, the biggest that covers this point (a froth of small ones gathers at the rim
  // when it has boiled); a bubble is a lens that turns over what is seen through it
  float bd=.8*BOIL*(1.2-rq*rq);
  vec4 bb=bub(p,4.,bd*.5+.04),bt=bub(p.yx*vec2(1,-1),27.,(BOIL+CRUST)*.5*smoothstep(.7,.9,rq));
  if(bt.x>bb.x)bb=bt;
  bt=bub(p.yx,8.3,bd*.6+.02);
  if(bt.x>bb.x)bb=bt;
  bt=bub(-p,15.7,bd*.7);
  if(bt.x>bb.x)bb=bt;
  // a bead is a lens: what is under it is seen magnified
  vec2 pl=vec2(BF(u+e)-BF(u-e),BF(u+e.yx)-BF(u-e.yx))*ins*.035-bb.zw*1.6;
  vec4 A=vec4(0);
  float dim=1.;
  if(KAL<1.)A=bg(p+pl);
  if(KAL>0.){
    vec3 k=kal(q);
    A=mix(A,bg(R*k.xy+dl+pl),KAL);
    // (there is dust inside the tube too: every speck on a mirror is seen in every sector)
    dim=mix(1.,k.z*(1.-.5*dust(k.xy,11.,.002)),KAL);
  }
  if(KAL3>0.){
    vec3 k=kal3(q);
    A=mix(A,bg(R*k.xy+dl+pl),KAL3);
    dim=mix(dim,k.z,KAL3);
  }
  vec3 T=exp(-A.rgb*(1.-.5*ins))*dim;
  // thin-film interference in the oil: Newton's colours from the film thickness
  T*=mix(vec3(1),.3+.75*film(A.a*1.1+.12),FILM);
  // beads: Beer-Lambert through a dome of dye, then the refraction at the skin
  // (HUE: the children's colours drift toward gold and violet as the mandala nears)
  float h=clamp(xx/(1.-TH),0.,1.6),hu=clamp(b.b/F+HUE,0.,1.),pf=b.a/F;
  T*=exp(-(b.r*mix(vec3(.04,2.1,1),vec3(.02,1.1,2.4),hu)+b.g*mix(vec3(2.3,.4,.03),vec3(1.9,1.5,.05),hu))/F*pow(h,.6)*DENS*ins*(1.+.4*pf));
  vec3 xv=xx+vec3(-.014,0,.014);
  T*=(1.+.3*exp(-(xv+.03)*(xv+.03)*1500.))*(1.-.75*ins*exp(-xv*xv*200.))*(1.+ins*(.3*exp(-(xv-.17)*(xv-.17)*300.)+.25*h*h));
  // (light that has been through the dome falls just outside the rim too: a faint halo of the bead's colour)
  T*=1.-.25*(1.-ins)*exp(-(xx+.07)*(xx+.07)*250.)*(b.r*vec3(0,.8,.5)+b.g*vec3(.9,.2,0))/F;
  // the lamp sits under the middle of the stage, so each rim is lit from one side
  T*=1.+.3*ins*exp(-(xx-.04)*(xx-.04)*500.)*dot(normalize(pl+1e-7),p/(length(p)+.1));
  // every child carries a small clear nucleus where its dome is highest; how large depends on the child
  xx=smoothstep(.0,.05,F-.78-.3*hu)*(1.-min(1.,pf*4.));
  T=mix(T,T*.6+.3+.35*NUC,xx)*(1.-.25*xx*smoothstep(.06,0.,F-.78-.3*hu));
  // each protagonist carries one clear vacuole
  for(int i=0;i<2;i++){
    float d=length(p-uW[i].xy)/(uW[i].z+1e-5),v=smoothstep(1.,1.-1.5*px/(uW[i].z+1e-5),d);
    T=mix(T,(T*.35+.6*mix(vec3(1),i<1?vec3(.5,.85,1):vec3(1,.6,.65),TINT))*(1.-.7*smoothstep(.55,.95,d))*(1.+.4*smoothstep(.5,0.,d)*uW[i].w),v);
  }
  T=mix(T,vec3(1),bb.x*.6)*(1.-.8*max(bb.y,0.))*(1.+.3*max(-bb.y,0.));
  // what boiled dry near the rim stays as a dark cracked crust
  if(CRUST>0.)T*=exp(-vec3(.8,1,1.2)*smoothstep(.45,.95,texture(uU,p/2.1+.5).b)*CRUST*(.5+1.5*smoothstep(.1,.02,abs(vn(p*23.)-.5))+fbm(p*9.)));
  // the pool of oil ends in a wobbly meniscus short of the rim of the clock glass
  float an=atan(q.y,q.x),rw=.96+.01*sin(an*3.+1.)+.005*sin(an*11.)+CRUST*.01*sin(an*43.+3.*sin(an*7.)),x=length(q-vec2(-.25,.2)*(1.-POUR))-rw*POUR*(1.+.04*(1.-POUR)*sin(an*5.+TM*3.));
  T=mix(vec3(.97),T*exp(-vec3(.03,.07,.2)*(1.-.4*rq*rq)),smoothstep(px,-px,x));
  // (the edge of the pool is a prism: a thin fringe, red inside, blue outside)
  T*=(1.-.55*exp(-x*x*4e4))*(1.+.25*exp(-(x+.012)*(x+.012)*3e4))*(1.+.12*vec3(1,0,-1)*x*exp(-x*x*8e3)*90.);
  x=rq-.985;
  T*=smoothstep(1.03,1.015,rq)*(1.-.75*smoothstep(-.005,.012,x))*(1.+.4*exp(-x*x*3e4));
  // once the upper glass is laid on, Newton's rings show where the two nearly touch and breathe as it is pressed;
  // its rim is a second, thinner circle that shifts under the fingers
  vec2 d=q-vec2(.1,-.07);
  x=dot(d,d);
  if(NEWT>0.)T*=mix(vec3(1),.5+.55*film(x*(4.-2.*PULSE)+.06),NEWT*exp(-x*5.));
  x=length(q-vec2(.012,-.01)*(1.+4.*PULSE))-.91;
  // (there is a chip in its edge, bright where the break catches the lamp)
  T*=1.-NEWT*(exp(-x*x*5e4)-.5*exp(-(x+.008)*(x+.008)*5e4))+NEWT*.6*exp(-x*x*3e3-dot(q-vec2(-.55,.72),q-vec2(-.55,.72))*900.);
  // two sheets of ruled acetate laid on the stage and turned against each other: their beat draws slow bands
  d=q-vec2(.3*sin(TM*.11),.2);
  x=sin(length(d)*88.);
  d=q+vec2(.25,.3*cos(TM*.09));
  if(MOI>0.)T*=1.-MOI*.4*smoothstep(-.4,.4,x)*smoothstep(-.4,.4,sin(length(d)*93.));
  // the mouth of the mirror tube sliding in over the dish
  x=length(q-vec2(1.6,-.5)*(1.-TUBE))-1.03;
  T*=1.-TUBE*(1.-TUBE)*3.2*smoothstep(.06,0.,abs(x));
  // the fresnel lens under the stage shows as faint fine rings; the mouth of the mirror tube shades the edge
  T*=(1.+.022*sin(rq*240.))*(1.-max(KAL,KAL3)*.8*smoothstep(.8,1.05,rq));
  // the pipette held above the dish, far out of focus: glass walls, dye inside, the drop hanging from it
  d=q-vec2(PIPX,PIPY);
  float al=d.x*.2+d.y*.98,ac=abs(d.x*.98-d.y*.2),wd=.017+.04*smoothstep(0.,.55,al),
  tb=smoothstep(wd+.015,wd-.015,ac)*smoothstep(-.015,.015,al);
  T*=1.-tb*(.1+.5*smoothstep(wd*.5,wd,ac));
  T*=exp(-mix(vec3(1.3,1.7,.6),vec3(.05,.3,1.8),PIPC)*(tb*smoothstep(wd*.8,wd*.4,ac)*smoothstep(.02,-.02,al-DROPH*9.)*1.3
    +2.4*smoothstep(DROPH+.015,DROPH-.015,length(d+vec2(.2,.98)*DROPH*.55))*step(.001,DROPH)));
  // the hand that holds the pipette, and the hand that lays the glass on, turns the dish and slides the mirror in
  if(GRIP>0.)T*=1.-.88*GRIP*smoothstep(.05,-.02,hand((mat2(-.6,-.8,.8,-.6)*(d-vec2(.2,.98)*.52-vec2(.75,.72)-.004*sin(TM*vec2(7,9))))/3.2,.5+.04*sin(TM*3.))*3.2);
  if(FING>0.)T*=1.-.88*smoothstep(.05,-.02,hand((mat2(.6,-.8,.8,.6)*(q-vec2(1.75,-1.95)+vec2(.85,-1.1)*FING-.004*sin(TM*vec2(8,6))))/3.4,.25+.2*PULSE)*3.4);
  // the beaker the oil is poured from at the start, tipped over the dish by the other hand
  if(POUR>0.&&POUR<1.){
    d=(q-vec2(-.5,.52))*mat2(.8,-.6,.6,.8);
    al=4.*POUR*(1.-POUR);
    T*=1.-al*(.5*smoothstep(.04,0.,length(max(abs(d)-vec2(.2,.13),0.)))+.4*smoothstep(.03,0.,abs(length(max(abs(d)-vec2(.2,.13),0.))-.012))
      +.88*smoothstep(.05,-.02,hand(mat2(.5,.87,-.87,.5)*(d-vec2(-.85,.7))/3.,.7)*3.));
  }
  // a glass rod drawn through the oil
  for(int i=2;i<4;i++){
    d=p-uS[i].xy;
    al=clamp(dot(d,vec2(.5,.866)),0.,2.);
    T*=1.-.55*smoothstep(.028,.006,length(d-vec2(.5,.866)*al))*min(1.,length(uS[i].zw)*6.);
    if(i<3&&length(uS[2].zw)>.01)T*=1.-.6*min(1.,length(uS[2].zw)*6.)*smoothstep(.05,-.02,hand(mat2(.866,-.5,-.5,-.866)*(p-uS[2].xy-vec2(1.05,1.82))/3.,.6)*3.);
    // the other teeth of the comb, joined by its back
    if(i<3&&COMB>0.)for(int k=-1;k<2;k+=2){
      d=p-uS[2].xy-vec2(0,.15*float(k));
      al=clamp(dot(d,vec2(.5,.866)),0.,.3);
      T*=1.-.55*COMB*min(1.,length(uS[2].zw)*6.)*max(smoothstep(.028,.006,length(d-vec2(.5,.866)*al)),smoothstep(.03,.01,seg(p-uS[2].xy,vec2(.15,.41),vec2(.15,.11))));
    }
  }
  // the lamp behind everything: colour temperature rises as it warms; hot spot and falloff
  // (the lamp is a black body: 1400 K on the pilot, 4300 K at full heat; green and blue follow Planck's curve
  // in the usual logarithmic fit. While it is cold the condenser throws a ghost of the glowing filament coil)
  // (the hot spot wanders a little as the lamp settles in its holder)
  q-=vec2(.06+.02*sin(TM*.05),.04+.015*cos(TM*.037));
  x=q.y+.03*sin(q.x*120.);
  o=vec4((vec3(1,clamp(.39*log(14.+29.*HEAT)-.632,0.,1.),clamp(.543*log(4.+29.*HEAT)-1.196,0.,1.))*(.45+.75*exp(-dot(q,q)*1.4)+FIL*(exp(-x*x*900.)+exp(-(x-.06)*(x-.06)*900.))*smoothstep(.3,.2,abs(q.x)))
    +HOT*exp(-rq*rq*7.)*vec3(1,.72,.3))*LAMP*(1.+.25*rp)*T,1);
}
