// chemical waves, as in a dish of Belousov-Zhabotinsky reagent (Barkley's model): r the fast variable, g the slow one.
// A front starts where a drum lands, travels at its own pace and is annihilated where it meets another. 256^2
void main(){
  vec2 e=vec2(1./256.,0),p=(uv-.5)*2.1,c=texture(uO,uv).rg;
  // (diffusion and reaction are balanced so a front is a few texels wide: any thinner and it sticks to the grid)
  float u=c.r+.2*(texture(uO,uv-e).r+texture(uO,uv+e).r+texture(uO,uv-e.yx).r+texture(uO,uv+e.yx).r-4.*c.r)
    +.25*c.r*(1.-c.r)*(c.r-(c.g+.03)/.75);
  // pacemakers: each protagonist when its instrument sounds, the middle of the dish when the glass is pressed
  for(int i=0;i<2;i++)u=max(u,uE[52+i]*smoothstep(.04,0.,abs(length(p-uS[i].xy)-uW[i].z*3.3)));
  u=max(u,max(step(.3,PRS)*smoothstep(.07,.03,length(p)),uE[102]*smoothstep(.07,.03,length(p-uS[3].xy))));
  // a child drop is in the way: the front breaks on it and the broken ends curl
  vec4 b=texture(uB,uv);
  u*=1.-.9*smoothstep(TH,.5,b.r+b.g)*(1.-step(.01,b.a));
  o=vec4(clamp(u,0.,1.)*smoothstep(.95,.9,length(p)),c.g+.012*(c.r-c.g),0,0);
}
