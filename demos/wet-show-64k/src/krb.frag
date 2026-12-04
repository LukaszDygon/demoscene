// crystal, second half: the phase (r: 0 melt, 1 solid) grows into the undercooled oil and gives off its latent
// heat (g: temperature); six-fold anisotropy makes the arms, the heat they shed makes the side branches. 256^2
void main(){
  vec2 e=vec2(1./256.,0),q=(uv-.5)*2.1;
  vec4 c=texture(uK,uv),l=texture(uK,uv-e),r=texture(uK,uv+e),b=texture(uK,uv-e.yx),t=texture(uK,uv+e.yx),
  al=texture(uJ,uv-e),ar=texture(uJ,uv+e),ab=texture(uJ,uv-e.yx),at=texture(uJ,uv+e.yx);
  float p=c.r,
  dp=((at.x-ab.x-ar.y+al.y)*.5+((ar.z-al.z)*(r.r-l.r)+(at.z-ab.z)*(t.r-b.r))*.25+texture(uJ,uv).z*(l.r+r.r+b.r+t.r-4.*p))/9e-4
    +p*(1.-p)*(p-.5+.2865*atan(10.*(1.-c.g))+.02*(h1(uv*256.+fract(TM)*31.)-.5));
  p+=dp/3.;
  // the seed, set once at the centre; the oil near the rim is not undercooled, so the arms stop short of it
  p=max(p,KSD*smoothstep(.035,.02,length(q-KSP)));
  o=vec4(p,max(c.g+.111*(l.g+r.g+b.g+t.g-4.*c.g)+1.8*dp/3.+KHT,smoothstep(.75,.92,length(q))),0,0);
}
