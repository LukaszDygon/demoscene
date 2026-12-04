// oil and water shaken together and then separating again: a mass-conserving Allen-Cahn phase field.
// r = phase (-1 clear oil, +1 oil loaded with dye), g = the double-well force (its mean is read from the top mip). 256^2
void main(){
  vec2 p=(uv-.5)*2.1,e=vec2(1./256.,0);
  float r2=dot(p,p);
  vec2 q=uv-(texture(uV,uv).xy+RUN*p*(1.-r2))*DT/2.1;
  float c=texture(uM,q).r,
  l=texture(uM,q-e).r+texture(uM,q+e).r+texture(uM,q-e.yx).r+texture(uM,q+e.yx).r-4.*c;
  // curvature flow keeps the skins tight and eats small cells; subtracting the mean force conserves the amount
  c+=EMD*(l+.6*(c-c*c*c-textureLod(uM,vec2(.5),8.).g));
  // the dyes clot where they are dense; boiling tears the cells to froth; a bursting drop is one loaded cell
  vec4 d=texture(uD,uv);
  c+=MUD*DT*(d.r+d.g+d.b-.9)*3.+BOIL*.2*(vn(p*26.+TM*4.)-.5);
  // long before that, while the two court, a little water is let into the oil: it gathers into big slow cells
  // (CELL seeds them, CLR takes them away again when the colony needs the room)
  c=mix(c+CELL*DT*8.*(vn(p*11.+3.)-.6),-1.,CLR*DT);
  for(int i=0;i<4;i++){
    vec2 s=p-uX[i].xy;
    c+=uX[i].z*exp(-dot(s,s)*400.);
  }
  // the same thinning toward the rim the dyes feel
  c=(c+1.)*(1.-RUN*DT*(2.-4.*r2))-1.;
  c=mix(-1.,clamp(c,-1.,1.),smoothstep(.96,.92,sqrt(r2)));
  // b: how hot the oil is. The lamp heats the middle, the heat rides with the oil and leaks away
  o=vec4(c,c-c*c*c,texture(uM,q).b+DT*(BOIL*1.5*exp(-r2*3.)-.6*texture(uM,q).b),0);
}
