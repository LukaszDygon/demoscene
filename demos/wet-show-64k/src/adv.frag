// first half of the MacCormack advection of the dyes: a plain semi-Lagrangian step (dye.frag corrects it)
void main(){
  o=texture(uD,uv-flow(uv));
}
