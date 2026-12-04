#version 300 es
precision highp float;
precision highp sampler2D;
// uV velocity.xy + julia potential in .a | uP pressure | uD dyes (magenta, cyan, yellow) + film thickness
// uR reaction-diffusion (U,V) | uB bead field (warm, cool, hue, protagonist) | uC composed frame (mipped)
// uH surface waves (height, velocity, laplacian) | uM emulsion phase (mipped: the top level is its mean)
// uL convection cells | uT the half-advected dyes | uK crystal (phase, temperature) | uJ its interface terms
// uU home coordinates of the oil | uO chemical waves
uniform sampler2D uV,uP,uD,uR,uB,uC,uH,uM,uL,uT,uK,uJ,uU,uO;
uniform float uE[104];
uniform vec4 uS[4],uQ[6],uX[4],uW[2];
uniform vec2 uZ;
in vec2 uv;
out vec4 o;
#define TM uE[0]
#define LAMP uE[1]
#define FOC uE[2]
#define ZOOM uE[3]
#define CEN vec2(uE[4],uE[5])
#define ROT uE[6]
#define KAL uE[7]
#define KOF uE[8]
#define GEL uE[9]
#define GA uE[10]
#define BOIL uE[11]
#define FILM uE[12]
#define JK1 uE[13]
#define JK2 uE[14]
#define JM uE[15]
#define JCA vec2(uE[16],uE[17])
#define JCB vec2(uE[18],uE[19])
#define JF uE[20]
#define JD uE[21]
#define SW uE[22]
#define RDF uE[23]
#define RDK uE[24]
#define RDS uE[25]
#define RDA uE[26]
#define TR uE[27]
#define FADE uE[28]
#define RUN uE[29]
#define MUD uE[30]
#define PULSE uE[31]
#define PIPY uE[32]
#define DROPH uE[33]
#define RAYS uE[34]
#define ASP uE[35]
#define DFOC uE[36]
#define ADV uE[39]
#define HEAT uE[40]
#define DENS uE[41]
#define KN uE[42]
#define BPH uE[44]
#define JSA uE[45]
#define JSB uE[46]
#define HOT uE[47]
#define JR uE[48]
#define JPH uE[49]
#define SWF uE[50]
#define PRS uE[51]
#define EMD uE[54]
#define EMU uE[55]
#define DEW uE[56]
#define FIL uE[57]
#define PIPX uE[58]
#define PIPC uE[59]
#define FING uE[60]
#define BEN uE[61]
#define BEP uE[62]
#define KSD uE[63]
#define KHT uE[64]
#define SIDE uE[65]
#define CRUST uE[66]
#define GRIP uE[67]
#define NEWT uE[68]
#define TILT vec2(uE[69],uE[70])
#define SAT uE[71]
#define VC uE[72]
#define POUR uE[73]
#define NUC uE[74]
#define BZV uE[75]
#define KAL3 uE[76]
#define MOI uE[77]
#define LUM uE[78]
#define KRV uE[79]
#define GLIT uE[82]
#define TUBE uE[83]
#define SLB uE[85]
#define COMB uE[86]
#define HUE uE[87]
#define ARMS uE[90]
#define CELL uE[96]
#define CELV uE[97]
#define CLR uE[98]
#define TINT uE[99]
#define PRNT uE[100]
#define GSX uE[101]

#define KSP vec2(uE[88],uE[89])
#define CROWD uE[80]
#define CALM uE[81]
#define DT .016666667
#define TH .2264
float h1(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
vec2 h2(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.xx+q.yz)*q.zy);
}
float vn(vec2 p){
  vec2 i=floor(p),f=p-i;
  f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);
}
float fbm(vec2 p){
  float a=.5,s=0.;
  for(int i=0;i<4;i++){s+=a*vn(p);p=p*mat2(1.6,1.2,-1.2,1.6)+7.3;a*=.5;}
  return s;
}
// screen uv -> stage coordinates (the dish is the unit circle); slight lens pincushion, beat breathing
vec2 stage(vec2 u){
  vec2 s=(u-.5)*vec2(ASP,1)*2.;
  s*=1.+.018*dot(s,s);
  s.x*=1.+.025*s.y;
  return s*ZOOM*(1.-.014*PULSE)+CEN;
}
// B-spline bicubic from 4 bilinear taps: smooth enough to threshold into crisp edges at any zoom
vec4 bic(sampler2D s,vec2 u,vec2 n,float l){
  u=u*n-.5;
  vec2 f=fract(u),i=u-f,f2=f*f,f3=f2*f,
  w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(3.*f3-6.*f2+4.)/6.,w3=f3/6.,
  g0=w0+w1,g1=1.-g0,
  a=(i-.5+w1/g0)/n,b=(i+1.5+w3/g1)/n;
  return g0.y*(g0.x*textureLod(s,a,l)+g1.x*textureLod(s,vec2(b.x,a.y),l))+g1.y*(g0.x*textureLod(s,vec2(a.x,b.y),l)+g1.x*textureLod(s,b,l));
}
// what carries the dyes for one step: the oil, the run to the rim when it boils, and the pull into the seams
// between convection cells
vec2 flow(vec2 u){
  vec2 p=(u-.5)*2.1,e=vec2(1./128.,0);
  return (bic(uV,u,vec2(256),0.).xy+RUN*p*(1.-dot(p,p))-BEN*.12*vec2(texture(uL,u+e).r-texture(uL,u-e).r,texture(uL,u+e.yx).r-texture(uL,u-e.yx).r))*DT/2.1;
}
// thin-film interference: what a film of optical thickness d (microns) passes, from six wavelengths
vec3 film(float d){
  vec3 s=vec3(0);
  for(int i=0;i<6;i++){
    float l=.43+.045*float(i);
    s+=(.5+.5*cos(12.566*d/l))*max(1.-abs(l-vec3(.61,.54,.455))/vec3(.09,.07,.06),0.);
  }
  return s*vec3(.5,.7,.8);
}
float seg(vec2 x,vec2 a,vec2 b){
  x-=a;b-=a;
  return length(x-b*clamp(dot(x,b)/dot(b,b),0.,1.));
}
// the operator's hand as the stage sees it, out of focus: forearm, palm, four fingers of two joints and a thumb.
// x in hand space (wrist at the origin, fingers along +y), c = how far the fingers curl
float hand(vec2 x,float c){
  float d=min(seg(x,vec2(.02,-2),vec2(0,-.02))-.07,length(max(abs(x-vec2(0,.1))-vec2(.06,.07),0.))-.045);
  for(int i=0;i<4;i++){
    float f=float(i)-1.5;
    vec2 a=vec2(f*.047,.19),k=a+vec2(f*.012,.11-.012*f*f);
    d=min(d,min(seg(x,a,k),seg(x,k,k+(.095-.012*abs(f))*vec2(sin(c+f*.12),cos(c+f*.12))))-.021+.003*abs(f));
  }
  vec2 k=vec2(-.15,.13);
  return min(d,min(seg(x,vec2(-.07,.04),k),seg(x,k,k+.08*vec2(sin(c*.7-.3),cos(c*.7-.3))))-.026);
}
// specks on glass, on a grid of cells: sc cells per unit, bl the blur of being out of focus
float dust(vec2 q,float sc,float bl){
  vec2 g=q*sc,i=floor(g),h=h2(i);
  if(h.x>.4)return 0.;
  float r=.015+.07*h.y*h.y,R=r+bl*sc;
  return smoothstep(R,R*.35,length(g-i-.2-.6*h2(i+3.)))*r*r/(R*R)*(.4+.6*h.x*2.5);
}
