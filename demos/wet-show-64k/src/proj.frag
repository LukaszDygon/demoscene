// subtract the pressure gradient: the oil stays incompressible
void main(){
  vec2 e=vec2(1./256.,0);
  vec4 v=texture(uV,uv);
  v.xy-=vec2(texture(uP,uv+e).x-texture(uP,uv-e).x,texture(uP,uv+e.yx).x-texture(uP,uv-e.yx).x)*60.95;
  // a bead is a body: the oil does not run through it, so veils wrap round the drops
  vec4 b=texture(uB,uv);
  v.xy*=1.-.8*smoothstep(.25,.6,b.r+b.g)*(1.-step(.01,b.a));
  o=v;
}
