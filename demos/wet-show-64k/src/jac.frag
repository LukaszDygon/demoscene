// one Jacobi iteration of the pressure Poisson equation (divergence taken from uV directly). 256^2
void main(){
  // (the texel is taken from the target, so the same pass solves on a coarse grid first: that settles the long
  // waves, and its answer, enlarged, is where the fine grid starts)
  vec2 e=vec2(1./float(textureSize(uP,0).x),0);
  vec2 l=texture(uV,uv-e).xy,r=texture(uV,uv+e).xy,b=texture(uV,uv-e.yx).xy,t=texture(uV,uv+e.yx).xy;
  // g: the curl of the velocity, kept for the vorticity confinement
  o=vec4((texture(uP,uv-e).x+texture(uP,uv+e).x+texture(uP,uv-e.yx).x+texture(uP,uv+e.yx).x-1.05*e.x*(r.x-l.x+t.y-b.y))*.25,r.y-l.y-t.x+b.x,0,0);
}
