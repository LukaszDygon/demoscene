precision highp float;
layout(std140) uniform G{mat4 VP;vec4 g[50];};
#define CAM g[0].xyz
#define T g[0].w
#define CR g[1].xyz
#define CU g[2].xyz
#define CF g[3].xyz
#define WAV g[4]
#define DRF g[5]
#define PLC g[6]
#define RING g[7]
#define MISC g[8]
#define GLO vec3(.18,1.,.72)
// sun elevation depends on where you stand: the planet is tidally locked
float EL(float x){return clamp(.25-.002*x,-.7,1.2);}
vec3 SD(float x){float e=EL(x);return vec3(-cos(e)*.96,sin(e),cos(e)*.28);}
vec3 SC(float e){return vec3(1.,.34,.11)*3.2*smoothstep(-.05,.05,e)*mix(vec3(.55,.3,.18),vec3(1),smoothstep(0.,.3,e));}
vec3 AMB(float e){return mix(vec3(.007,.01,.022),vec3(.15,.065,.1),smoothstep(-.22,.2,e));}
float NF(float x){return smoothstep(0.,-.12,EL(x));}
float h12(vec2 p){uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334673u,3812015801u);return float((q.x^q.y)*1597334673u)*2.328306e-10;}
float h13(vec3 p){uvec3 q=uvec3(ivec3(floor(p)))*uvec3(1597334673u,3812015801u,2798796415u);return float((q.x^q.y^q.z)*1597334673u)*2.328306e-10;}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+1.),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(1,0);
 return mix(mix(mix(h13(i),h13(i+e.xyy),f.x),mix(h13(i+e.yxy),h13(i+e.xxy),f.x),f.y),mix(mix(h13(i+e.yyx),h13(i+e.xyx),f.x),mix(h13(i+e.yxx),h13(i+1.),f.x),f.y),f.z);}
float fb2(vec2 p){return n2(p)*.5+n2(p*2.03+7.)*.25+n2(p*4.1+3.)*.125+n2(p*8.3)*.0625;}
float fb3(vec3 p){return n3(p)*.5+n3(p*2.03+7.)*.25+n3(p*4.1+3.)*.125+n3(p*8.3)*.0625;}
// terrain: identical function lives in main.js so feet land on it
// a frozen lake on the night side, on the migration route
float LK(vec2 p){return smoothstep(0.,10.,min(min(p.x-222.,266.-p.x),42.-abs(p.y)));}
float H(vec2 p){float x=p.x,z=p.y,v=mix(.35,1.,smoothstep(30.,120.,abs(z)));
 float h=v*(4.*sin(x*.021+1.5*sin(z*.013))+3.*sin(z*.019+1.2*sin(x*.015))+1.3*sin(x*.05+z*.031)*sin(z*.043-x*.027));
 return mix(h+smoothstep(140.,520.,abs(z+30.*sin(x*.006)))*(95.*pow(abs(sin(x*.0047+z*.0013+sin(z*.004))),.6)+50.*sin(z*.0061+x*.0021)+40.),-2.2,LK(p));}
float SH(vec3 p,vec3 s){float r=1.,t=.6;for(int i=0;i<14;i++){vec3 q=p+s*t;r=min(r,7.*(q.y-H(q.xz))/t);if(r<0.)break;t*=1.42;}return clamp(r,0.,1.);}
// awakening wave of bioluminescence
float WV(vec2 q){float d=T-WAV.z;return d<0.?0.:smoothstep(0.,7.,d*6.+d*d*1.6-length(q-WAV.xy))*NF(q.x);}
vec3 SKY(vec3 d){float y=max(d.y,0.),hz=exp(-y*5.),ex=CAM.x+d.x*130.*hz,e=EL(ex),D=smoothstep(-.16,.18,e),mu=dot(d,SD(ex));
 vec3 c=mix(vec3(.0015,.002,.006),vec3(.05,.017,.068),D)*(1.-hz)+mix(vec3(.004,.005,.012),vec3(.4,.14,.15),D)*hz;
 c+=vec3(1.,.37,.13)*pow(max(mu,0.),5.)*.9*D*hz+vec3(1.,.5,.24)*pow(max(mu,0.),40.)*smoothstep(-.1,.05,e)*1.4;
 return c+vec3(.55,.16,.07)*exp(-y*11.)*pow(mu*.5+.5,3.)*smoothstep(-.3,-.02,e)*smoothstep(.16,-.02,e);}
vec3 FOG(vec3 c,vec3 p){vec3 v=p-CAM;float d=length(v),nf=NF(p.x);c=mix(c,SKY(v/d)*.9,(1.-exp(-d*.0017-max(0.,d-500.)*.0016))*mix(1.,.5,smoothstep(0.,120.,p.y)));
 return mix(c,vec3(.012,.02,.03)+GLO*.03*WV(p.xz),(1.-exp(-d*.012))*exp(-max(p.y-H(p.xz)*.5,0.)*.35)*nf*.55);}
vec3 GAL(vec3 d){float a=dot(d,normalize(vec3(.35,.5,-.79))),f=fb3(d*5.);
 return mix(vec3(.12,.02,.07),vec3(.02,.08,.08),fb3(d*3.+9.))*pow(fb3(d*2.5+4.),3.)*exp(-a*a*6.)*.5+(vec3(.1,.075,.14)*exp(-a*a*16.)*f+vec3(.22,.16,.13)*exp(-a*a*70.)*f*f)*(1.-.85*smoothstep(.42,.62,fb3(d*12.+3.))*exp(-a*a*60.));}
vec3 STAR(vec3 d,float bg){vec3 c=vec3(0);
 for(int i=0;i<3;i++){float k=55.+float(i)*65.;vec3 q=d*k,id=floor(q),r=vec3(h13(id),h13(id+19.),h13(id+37.));
  float b=pow(h13(id+51.),14.)*3.+.12*r.x*r.x*bg;
  c+=mix(vec3(1.,.62,.45),vec3(.7,.8,1.),r.y)*b*smoothstep(k*.0026,0.,length(q-id-.15-.7*r))*(.75+.25*sin(T*(2.+r.z*5.)+r.x*40.));}
 return c;}
vec3 AUR(vec3 d){float ph=atan(d.z,d.x),y0=.22+.08*sin(ph*3.+T*.04)+.05*n2(vec2(ph*5.,T*.05)),k=d.y-y0,
 au=smoothstep(-.03,0.,k)*exp(-max(k,0.)*7.)*pow(n2(vec2(ph*45.,T*.25)),2.)*(.6+.4*sin(ph*9.-T*.3));
 return mix(GLO,vec3(.6,.3,1.),clamp(k*4.,0.,1.))*au*.35*smoothstep(-.3,.5,d.x)*(1.-RING.z*.8)*step(0.,d.y);}
// soft shadows of the animals: rays toward the sun against spheres
float CS(vec3 p,vec3 s){float r=1.;for(int i=25;i<33;i++){vec3 q=g[i].xyz-p;float t=dot(q,s);if(t>0.)r*=mix(1.,smoothstep(g[i].w*.35,g[i].w*1.15,length(q-s*t)),.85);}return r;}
vec3 LIT(vec3 p,vec3 n,vec3 a,float tr,float xs){float e=EL(p.x);vec3 s=SD(p.x),v=normalize(CAM-p),sc=SC(e)*SH(p+n*.15,s)*xs*(1.-.45*smoothstep(.5,.75,fb2(p.xz*.005+vec2(T*.02,T*.004)))),dv=DRF.xyz-p;
 return a*(sc*max(dot(n,s),0.)+AMB(e)*(.55+.45*n.y)+GLO*.05*WV(p.xz)*(.6-.4*n.y)+vec3(.3,.55,1.)*120./(dot(dv,dv)+300.)*(.6+.4*max(dot(n,normalize(dv)),0.))+vec3(.4,.45,.8)*exp(-g[33].z*8.)*.12*(.5+.5*n.y))+a*tr*sc*pow(max(dot(-v,s),0.),3.)*1.8+sc*pow(max(dot(reflect(-v,n),s),0.),24.)*.08;}
