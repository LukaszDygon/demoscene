// the drops as a metaball field: r = warm, g = cool, b = hue-weighted, a = the two protagonists
uniform vec4 uA[96];
uniform int uN;
void main(){
  vec2 p=(uv-.5)*2.1;
  vec4 s=vec4(0);
  for(int i=0;i<uN;i++){
    vec4 a=uA[i];
    vec2 d=p-a.xy,x=vec2(uE[93],uE[94]);
    // the two protagonists ring like struck bells when their instruments sound: stretched along the line between them
    if(i<2)d-=x*dot(d,x)*uE[91+i];
    float w=1.-dot(d,d)/(a.z*a.z*2.56+1e-9);
    if(w>0.){
      float c=step(1.,a.w);
      s+=w*w*w*vec4(1.-c,c,a.w-c,i<2?1.:0.);
    }
  }
  o=s;
}
