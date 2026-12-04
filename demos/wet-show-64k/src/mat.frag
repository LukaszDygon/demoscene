// where each parcel of oil came from: its home position rides with the flow and slowly forgets. The pigment
// grain is read at these coordinates, so it is drawn out into the fine threads real marbling has. 512^2
void main(){
  vec2 p=(uv-.5)*2.1;
  vec4 d=texture(uD,uv);
  // b: what has burnt onto the glass. Where muddy oil sits while it boils a crust builds up and stays (it is on
  // the dish, so the flow does not carry it)
  o=vec4(TM<.03?p:mix(texture(uU,uv-flow(uv)).xy,p,.004),TM<.03?0.:min(1.,texture(uU,uv).b+DT*.07*MUD*(d.r+d.g+d.b)*dot(p,p)),0);
}
