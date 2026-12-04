// the projection lens and the wall: focus, colour fringes, halation, gel wheel, dust and a hair on the glass
// simplex noise and a fractal sum of it, for the slow soft things (smoke, steam, lumia): no grid shows in it
float sx(vec2 p){
  vec2 i=floor(p+(p.x+p.y)*.3660254),a=p-i+(i.x+i.y)*.2113249,o=a.x>a.y?vec2(1,0):vec2(0,1),b=a-o+.2113249,c=a-.5773503;
  vec3 h=max(.5-vec3(dot(a,a),dot(b,b),dot(c,c)),0.);
  h*=h*h*h;
  return .5+75.*dot(h,vec3(dot(a,h2(i)-.5),dot(b,h2(i+o)-.5),dot(c,h2(i+1.)-.5)));
}
float fbs(vec2 p){
  return .5*sx(p)+.3*sx(p*2.1+5.)+.2*sx(p*4.3+9.);
}
// one gel wheel: hand-cut sectors of coloured acetate in a wire frame; s is measured from its hub
vec3 wheel(vec2 s,float a,float n,float o){
  float x=(atan(s.x,s.y)+a)*n/6.2832,k=floor(x),f=x-k;
  return mix(.58+.42*cos((k+o)*2.4+vec3(0,2.1,4.2)),.58+.42*cos((k+o+1.)*2.4+vec3(0,2.1,4.2)),smoothstep(.3,.7,f))*(1.35-.3*exp(-(f-.5)*(f-.5)*50.));
}
// two more projectors throw on the wall to either side, each through its own pair of gels. What is on their
// stages changes through the evening: another dish of the same oils seen closer and turned, then crumpled
// cellophane between crossed polarisers, whose colours all change as one filter is turned (SLB)
vec3 side(vec2 s,float r,vec3 a,vec3 b,float sd){
  s/=r;
  float l=length(s);
  if(l>1.1)return vec3(0);
  vec2 u=.5+mat2(cos(sd),sin(sd),-sin(sd),cos(sd))*s*.17*(1.-.04*PULSE);
  vec4 d=texture(uD,u);
  float n=fbm(s*1.5+sd+vec2(TM*.03,sin(TM*.05+sd)));
  vec3 c=mix(a,b,smoothstep(.35,.65,n))*exp(-d.r*vec3(.06,1.7,.5)-d.g*vec3(1.8,.22,.04)-d.b*vec3(0,.2,1.9)-texture(uR,u).y*vec3(1,2.5,6));
  if(SLB>0.){
    // the facets of the crumpled sheet near this point, far out of focus: each has its own thickness, and so
    // its own colour for each angle of the filter
    vec2 g=s*4.+sd,i=floor(g);
    vec4 m=vec4(0);
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
      vec2 o=i+vec2(x,y),w=o+h2(o)-g;
      m+=exp(-dot(w,w)*4.)*vec4(.5+.5*cos(6.3*(h1(o)*2.+.4*cos(h1(o+7.)*6.3+TM*.25)+vec3(0,.33,.67))),1);
    }
    c=mix(c,m.rgb/m.a,SLB);
  }
  return c*(.4+1.2*n)*smoothstep(1.06,.86,l)*(.4+.6*exp(-l*l*2.));
}
// the crowd stands between the projectors and the wall: heads and shoulders along the bottom of the picture,
// swaying, nodding on the drums
float crowd(vec2 s){
  float d=1.;
  for(int i=0;i<7;i++){
    float f=float(i),w=.03*sin(TM*2.1+f*2.4)+.02*PULSE*sin(f*3.);
    vec2 h=s-vec2((f-3.)*.56+.3*sin(f*7.3)+w,-.97+.08*sin(f*4.7)+.02*PULSE);
    d=min(d,min(length(h)-.085,length((h+vec2(w*.5,.21))*vec2(.5,1))-.12));
  }
  return d;
}
// steam condenses on the cooler glass toward the rim: every droplet is a small lens that turns the picture over.
// xy = where to look instead (stage units), z = the dark edge of the droplet
vec3 dew(vec2 q){
  vec3 o=vec3(0);
  float m=smoothstep(.25,.75,length(q));
  for(int k=0;k<2;k++){
    float sc=k<1?19.:47.;
    vec2 g=q*sc+float(k)*7.3,i=floor(g),h=h2(i),d=g-i-.3-.4*h;
    float l=length(d)/((.08+.22*h.x)*m*smoothstep(h.y*.6,h.y*.6+.4,DEW)+1e-4);
    if(l<1.)o=vec3(-d/sc*1.7,smoothstep(.7,1.,l)*.45);
  }
  return o;
}
void main(){
  vec2 ar=vec2(1./ASP,1);
  // the wall is a hung sheet: its soft folds sway in the warm air and the picture rides over them
  float fo=sin(uv.x*13.+1.5*sin(uv.y*2.3+TM*.13)+TM*.05)+.5*sin(uv.x*31.-uv.y*3.+TM*.07);
  vec2 sv=uv+vec2(fo*.0012,0);
  // (the floor moves under the dancers and the projector's table with it)
  sv+=CROWD*PULSE*.0012*vec2(sin(TM*31.),cos(TM*27.));
  vec3 dw=DEW>0.?dew(stage(sv)):vec3(0);
  sv+=dw.xy/ZOOM*ar*.5;
  vec2 q=stage(sv);
  // defocus: taps on a disc, the mip level follows the blur radius
  // (the field of a cheap lens is curved: the corners are never quite as sharp as the middle)
  float fc=FOC+.012*dot(uv-.5,uv-.5),lod=log2(max(fc*uZ.y,1.))-1.2;
  vec3 c=vec3(0);
  for(int i=0;i<6;i++){
    float a=float(i)*2.4;
    vec2 t=sqrt(float(i)/6.+.06)*fc*vec2(cos(a),sin(a))*ar;
    // (red comes to focus a little behind blue, so what is out of focus has coloured edges)
    c+=vec3(textureLod(uC,sv+t*1.3,lod).r,textureLod(uC,sv+t,lod).g,textureLod(uC,sv+t*.75,lod).b);
  }
  c/=6.;
  // lateral colour of a cheap lens, stronger toward the corners
  c.r=mix(c.r,textureLod(uC,.5+(sv-.5)*.9975,lod+.7).r,.6);
  c.b=mix(c.b,textureLod(uC,.5+(sv-.5)*1.0025,lod+.7).b,.6);
  c*=1.-dw.z;
  // between the droplets the glass mists over, most toward the cooler rim
  if(DEW>0.)c=mix(c,vec3(dot(c,vec3(.35))+.03),DEW*.4*smoothstep(.3,.95,length(q))*smoothstep(1.02,.97,length(q))*fbs(q*3.));
  // halation: veiling glare of the lens, and the smoke of the room drifting through the beam
  c+=(bic(uC,uv,vec2(textureSize(uC,4)),4.).rgb+bic(uC,uv,vec2(textureSize(uC,6)),6.).rgb)*vec3(.06,.045,.03)*(.5+fbs(uv*vec2(2.4,1.6)+vec2(TM*.03,-TM*.02)));
  // a ghost of the bright dish, turned over by two reflections inside the lens
  c+=textureLod(uC,.5-(uv-.5)*1.7,5.).rgb*vec3(.01,.02,.012);
  // steam drifts up through the beam while it boils
  if(BOIL>0.)c=mix(c,vec3(dot(c,vec3(.4))),BOIL*.45*smoothstep(.45,.75,fbs(uv*vec2(3,2.2)+vec2(sin(TM*.3),-TM*.5))));
  // lumia: veils of coloured light from a box of mirrors and gels drift over the dark of the wall
  if(LUM>0.){
    float lv=fbs(uv*vec2(2,1)+vec2(TM*.02,fbs(uv*1.4-TM*.015)));
    c+=LUM*pow(lv,3.)*(.5+.5*cos(lv*9.+TM*.07+vec3(0,2,4)))*.1;
  }
  // at the height of it the lamp throws rays through the haze
  if(RAYS>0.){
    vec2 cc=.5-CEN/ZOOM*ar*.5;
    vec3 s=vec3(0);
    for(int i=1;i<21;i++)s+=textureLod(uC,cc+(uv-cc)*(1.-float(i)*.024),4.).rgb;
    c+=s*RAYS*.007*vec3(1,.8,.5);
  }
  // a sheet of rose gel is drawn across the lens by hand when the band comes in, and drawn away again
  vec2 s=(uv-.5)*vec2(ASP,1)*2.;
  c*=mix(vec3(1),vec3(1,.55,.72),.55*smoothstep(.2,-.2,s.x+.15*s.y-GSX));
  // two colour wheels turning against each other in front of the lens, far out of focus
  c*=mix(vec3(1),wheel(s-vec2(.4,-2.4),GA,8.,0.)*mix(vec3(1),wheel(s-vec2(-1.3,2.2),-GA*.7,5.,3.),.5),GEL);
  if(SIDE>0.)c+=SIDE*.17*(side(s-vec2(-1.45,.14),.8,vec3(1,.2,.25),vec3(1,.65,.08),3.)+side(s-vec2(1.47,-.1),.76,vec3(.08,.6,.75),vec3(.45,.2,.9),7.));
  if(CROWD>0.)c*=1.-CROWD*.85*smoothstep(.06,-.02,crowd(s));
  // at the height of the jhala two of them have their arms up, swaying
  if(ARMS>0.)for(int i=0;i<2;i++){
    float a=(i<1?.25:-.3)+.18*sin(TM*2.6+float(i)*2.),k=cos(a),l=sin(a);
    c*=1.-ARMS*.85*smoothstep(.05,-.02,hand(mat2(k,l,-l,k)*(s-vec2(i<1?-.95:1.1,-1.6+.45*ARMS+.03*PULSE))/2.4,.3+.3*sin(TM*1.7+float(i)))*2.4);
  }
  // dust, lint and one hair lie on the stage glass, a little off the plane of the liquid
  float bl=DFOC*2.*ZOOM,d=dust(q,7.,bl)+dust(q+5.,17.,bl)*.8+dust(q+9.,41.,bl)*.6,
  w=.0022,W=w+bl,hx=q.x+.45,
  hy=q.y+.5-.25*hx-.06*sin(hx*5.)-.012*sin(hx*23.)-.004*sin(TM*.9+hx*9.);
  d+=smoothstep(W,W*.3,abs(hy))*w/W*smoothstep(.31,.28,abs(hx))*.8;
  hy=length(q-vec2(.5,.33))-.07;
  d+=smoothstep(W,W*.3,abs(hy))*w/W*smoothstep(-.2,.3,q.y-.33-(q.x-.5))*.6;
  // scratches in the stage glass, and a thumbprint near the edge
  for(int i=0;i<4;i++){
    vec2 h=h2(vec2(i,3))*6.3;
    hy=dot(q,vec2(cos(h.x),sin(h.x)))-cos(h.y)*.6;
    d+=smoothstep(W*.5,0.,abs(hy))*w/W*.3*smoothstep(.4,.6,vn(q*5.+h));
  }
  // an old thumbprint near the edge, and a fresh one wherever the hand has just steadied the dish (it fades)
  for(int i=0;i<2;i++){
    vec2 tp=(q-(i<1?vec2(-.52,.5):vec2(.74,-.56)))*mat2(.8,.6,-.6,.8)*vec2(1,.7);
    d+=smoothstep(.09,.05,length(tp))*(.5+.5*sin(length(tp+.03*sin(tp.yx*30.))*520.))*(i<1?.12:PRNT)*w/W;
  }
  // lint: three short curled fibres; and the rings the dish has worn into the stage by being turned on it
  for(int i=0;i<3;i++){
    vec2 h=h2(vec2(i,9)),l=q-(h-.5)*1.5;
    d+=smoothstep(W,W*.3,abs(length(l)-.05-.05*h.x))*smoothstep(-.3,.5,dot(l,cos(h.y*6.3+vec2(0,1.57)))/length(l))*w/W*.5;
  }
  d+=smoothstep(W*.6,0.,abs(fract(length(q)*9.+.3)-.5)/9.)*smoothstep(.55,.7,vn(vec2(atan(q.y,q.x)*2.,floor(length(q)*9.+.3)*7.)))*w/W*.2;
  c*=1.-min(d,1.)*.85;
  // the lens does not light its whole field evenly: the corners of the wall get less
  c*=smoothstep(1.35,.55,length((uv-.5)*vec2(1.15,1.5)));
  // the wall is plaster under the sheet: it takes the light a little unevenly
  c*=.95+.05*vn(uv*vec2(160,90))+.03*vn(uv*vec2(41,23));
  // the colours are fuller when the show is at its height, thinner at either end
  c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,SAT);
  // onto the sheet: the folds catch the light a little differently
  c=1.-exp(-c*1.55*(.96+.035*fo));
  o=vec4(pow(c,vec3(.4545))+(h1(gl_FragCoord.xy+fract(TM)*61.)-.5)/255.,1);
}
