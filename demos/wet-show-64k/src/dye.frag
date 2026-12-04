// dyes carried by the oil: rgb = magenta, cyan, yellow concentrations, a = film thickness. 512^2
void main(){
  vec2 p=(uv-.5)*2.1;
  float r2=dot(p,p);
  vec4 V=texture(uV,uv);
  // second half of MacCormack: undo the error of a there-and-back trip, then never leave the range of the four
  // texels the value came from. Keeps the veils thin where plain advection would smear them.
  vec2 fl=flow(uv);
  ivec2 ii=ivec2(clamp((uv-fl)*512.-.5,0.,510.));
  vec4 c0=texelFetch(uD,ii,0),c1=texelFetch(uD,ii+ivec2(1,0),0),c2=texelFetch(uD,ii+ivec2(0,1),0),c3=texelFetch(uD,ii+1,0),
  d=clamp(texture(uT,uv)+.5*(texture(uD,uv)-texture(uT,uv+fl)),min(min(c0,c1),min(c2,c3)),max(max(c0,c1),max(c2,c3)));
  // cyan creeps through the oil faster than magenta: a drop holding both grows a halo that separates
  d.g=mix(d.g,(c0.g+c1.g+c2.g+c3.g)*.25,.12);
  // RUN: the film thins in the middle and everything runs to the rim (a compressible term the solver never sees)
  d.rgb*=1.-RUN*DT*(2.-4.*r2);
  // beads bleed a veil of their dye through the skin
  vec4 b=texture(uB,uv);
  float F=b.r+b.g,sk=smoothstep(.03,.2,F)*smoothstep(.75,.3,F)/max(F,.05);
  float hu=b.b/max(F,.05);
  d.rgb+=TR*DT*sk*(b.r*vec3(1,0,.08+.6*hu)+b.g*vec3(.05+.5*hu,1,0));
  // the fractal crystallises: three dyes are precipitated on different contour families
  float nu=V.a;
  float bi=nu*10.+JPH,f=fract(bi);
  // one dye per contour band; inside a band the decomposition cells alternate it with the next: stained glass
  d.rgb+=JD*DT*smoothstep(.08,.3,f)*smoothstep(.92,.7,f)*smoothstep(.99,.9,nu)
    *max(cos(2.0944*(floor(bi)+JR*smoothstep(-.25,.25,V.b)-vec3(0,1,2))),0.);
  // drops that burst release everything they held
  for(int i=0;i<4;i++){
    vec2 q=p-uX[i].xy;
    float w=uX[i].z*exp(-dot(q,q)*500.);
    d.rgb+=w*(uX[i].w>1.5?vec3(0,.1,1.3):mix(vec3(1,.05,.5),vec3(.25,1,.05),uX[i].w));
  }
  // film thickness: a slow marbling the flow keeps folding
  d.a=mix(d.a,fbm(p*2.2+3.)+.25*sin(TM*.05+p.x*2.)+.12*F,.004);
  // heat mixes the dyes toward mud
  d.rgb=mix(d.rgb,vec3(d.r+d.g+d.b)*.3,MUD*DT);
  d.rgb*=1.-FADE*DT;
  d.rgb*=smoothstep(.97,.93,sqrt(r2));
  o=clamp(d,0.,4.);
}
