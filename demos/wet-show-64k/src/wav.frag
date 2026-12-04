// the surface of the oil: a damped wave equation. r height, g velocity, b laplacian (the caustics read it). 256^2
void main(){
  vec2 p=(uv-.5)*2.1,e=vec2(1./256.,0);
  vec4 c=texture(uH,uv);
  float l=texture(uH,uv-e).r+texture(uH,uv+e).r+texture(uH,uv-e.yx).r+texture(uH,uv+e.yx).r-4.*c.r,
  v=(c.g+.22*l)*.994,r=length(p);
  // something fell in, budded or burst: a dent for one step
  for(int i=0;i<6;i++){
    vec4 q=uQ[i];
    float a=TM-q.z;
    vec2 d=p-q.xy;
    if(a>=0.&&a<.016)v-=q.w*.35*exp(-dot(d,d)*700.);
  }
  // the two protagonists push a bow wave ahead of them and answer their instruments
  for(int i=0;i<2;i++){
    vec2 d=p-uS[i].xy;
    v+=(dot(uS[i].zw,d)-uE[52+i]*.2)*exp(-dot(d,d)*300.);
  }
  // so do the rod, the comb, the straw and the viewer's own stirring
  for(int i=2;i<4;i++){
    vec2 d=p-uS[i].xy;
    v+=dot(uS[i].zw,d)*exp(-dot(d,d)*300.);
  }
  // the glass pressed on the beat: the whole film answers in rings
  v-=PRS*.007*cos(r*14.)*(1.-r);
  // the high drum of the tabla sets the rim ringing
  v-=uE[95]*.004*exp(-(r-.8)*(r-.8)*90.);
  // boiling: bubbles break the surface everywhere
  vec2 g=floor(p*14.),k=h2(g+floor(TM*20.)*.37);
  v+=step(1.-BOIL*.04,k.x)*(k.y-.5)*.16*exp(-dot(p*14.-g-.5,p*14.-g-.5)*6.);
  o=vec4((c.r+v)*.998,v,l,0)*smoothstep(.985,.95,r);
}
