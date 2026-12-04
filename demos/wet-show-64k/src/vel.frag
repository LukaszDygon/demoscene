// velocity: semi-Lagrangian advection, viscosity, stirrers, julia contour flow, convection. 256^2
// .a carries the julia escape potential of z^k+c and .b its decomposition, for the dye, the membranes and the beads
vec2 jul(vec2 z,float k,vec2 c){
  float n=0.,m=dot(z,z);
  for(int i=0;i<14;i++){
    if(m>16.)break;
    float a=atan(z.y,z.x)*k;
    z=pow(m,k*.5)*vec2(cos(a),sin(a))+c;
    m=dot(z,z);
    n++;
  }
  // x: smooth escape count, y: sine of the escape angle (the decomposition cells: rays that branch toward the set)
  return m>16.?vec2((n-log(log(m)/2.7726)/log(k))/14.,z.y/sqrt(m)):vec2(1,0);
}
void main(){
  vec2 p=(uv-.5)*2.1,e=vec2(1./256.,0);
  vec2 v=texture(uV,uv).xy,q=uv-v*DT/2.1;
  vec4 l=texture(uV,uv-e),r=texture(uV,uv+e),b=texture(uV,uv-e.yx),t=texture(uV,uv+e.yx);
  v=mix(texture(uV,q).xy,(l.xy+r.xy+b.xy+t.xy)*.25,.35)*.99;
  // flow along the contours of the fractal, alternating direction band by band
  vec2 g=vec2(r.a-l.a,t.a-b.a);
  float nu=texture(uV,uv).a;
  v+=JF*DT*vec2(-g.y,g.x)/(.004+length(g))*sin(nu*40.)*smoothstep(.08,.3,nu);
  // bodies moving through the oil drag it along
  for(int i=0;i<4;i++){
    vec2 d=p-uS[i].xy;
    v+=(uS[i].zw-v)*exp(-dot(d,d)*70.)*.3;
  }
  // (the rod has two more teeth beside it when it is the marbling comb)
  for(int k=-1;k<2;k+=2){
    vec2 d=p-uS[2].xy-vec2(0,.15*float(k));
    v+=(uS[2].zw-v)*exp(-dot(d,d)*70.)*.3*COMB;
  }
  // vorticity confinement: thin oil keeps its curls, so ink plumes roll up instead of smearing out
  vec2 w=vec2(abs(texture(uP,uv+e).g)-abs(texture(uP,uv-e).g),abs(texture(uP,uv+e.yx).g)-abs(texture(uP,uv-e.yx).g));
  v+=VC*DT*vec2(w.y,-w.x)/(length(w)+1e-4)*texture(uP,uv).g*8.;
  // hot oil has less surface tension: the surface pulls away from where the lamp has heated it
  v-=.2*vec2(texture(uM,uv+e).b-texture(uM,uv-e).b,texture(uM,uv+e.yx).b-texture(uM,uv-e.yx).b);
  // the stage tilted by hand: oil heavy with dye slides downhill. A drop of gold lands with a push outward
  v+=TILT*DT*dot(texture(uD,uv).rgb,vec3(.6));
  for(int i=0;i<4;i++){
    vec2 d=p-uX[i].xy;
    v+=d*step(1.5,uX[i].w)*uX[i].z*2.*exp(-dot(d,d)*40.);
  }
  // the dish being turned by hand
  v+=SWF*DT*vec2(-p.y,p.x)*(1.-dot(p,p));
  // convection when it boils
  vec2 n=p*5.+vec2(0,TM*.7);
  float a=fbm(n),s=3.*BOIL*DT;
  v+=s*vec2(fbm(n+vec2(0,.1))-a,a-fbm(n+vec2(.1,0)))*40.;
  v*=smoothstep(.98,.9,length(p));
  o=vec4(v*min(1.,1.5/(length(v)+1e-4)),JD+JF>0.?mix(jul(p*JSA,JK1,JCA),JM>0.?jul(p*JSB,JK2,JCB):vec2(0),JM).yx:vec2(0));
}
