// crystal, first half: the anisotropic interface energy at each texel (Kobayashi's model of dendritic growth)
void main(){
  vec2 e=vec2(1./256.,0);
  float px=texture(uK,uv+e).r-texture(uK,uv-e).r,py=texture(uK,uv+e.yx).r-texture(uK,uv-e.yx).r,
  th=abs(px)+abs(py)>1e-9?atan(py,px):0.,ep=.01*(1.+.045*cos(6.*th)),ed=-.0027*sin(6.*th);
  o=vec4(ep*ed*px*.5,ep*ed*py*.5,ep*ep,0);
}
