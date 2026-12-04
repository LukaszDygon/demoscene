// Gray-Scott reaction-diffusion: the membranes the colony grows. 512^2, several substeps per step
void main(){
  vec2 p=(uv-.5)*2.1,e=vec2(1./512.,0);
  vec4 V=texture(uV,uv);
  vec2 q=uv-ADV*V.xy*DT/2.1,
  c=texture(uR,q).xy,
  l=(texture(uR,q+e).xy+texture(uR,q-e).xy+texture(uR,q+e.yx).xy+texture(uR,q-e.yx).xy)*.2
   +(texture(uR,q+e.xx).xy+texture(uR,q-e.xx).xy+texture(uR,q+vec2(e.x,-e.x)).xy+texture(uR,q-vec2(e.x,-e.x)).xy)*.05-c;
  float r=length(p),nu=V.a;
  // feed and kill vary across the dish and along the fractal: coral near it, spots at the rim
  float jn=min(1.,JD*8.),bo=smoothstep(.8,.97,nu),
  f=RDF-.006*r*r+.004*jn*bo,
  k=RDK+.003*r*r+.013*jn*(1.-bo),
  x=c.x*c.y*c.y;
  vec4 b=texture(uB,uv);
  float F=b.r+b.g;
  c+=vec2(l.x-x+f*(1.-c.x),.5*l.y+x-(k+f)*c.y);
  // seeded at the skin of the beads
  c.y+=RDS*smoothstep(.1,TH,F)*smoothstep(.5,TH,F)*step(.6,h1(uv*512.+TM));
  // nothing grows under a bead or outside the oil
  c.y*=(1.-.04*smoothstep(.3,.6,F))*smoothstep(.95,.9,r);
  o=vec4(clamp(c,0.,1.),0,0);
}
