in vec3 w,nr,cl;in vec2 sp;in float mt;out vec4 o;
void main(){vec3 n=normalize(nr),a=cl,em=vec3(0);int ty=int(mt);float gw=fract(mt)*2.,tr=.25;
 if(ty==0)a=mix(a,vec3(.4,.34,.28),smoothstep(.0,-.7,n.y));
 if(ty==2){em=GLO*gw*2.5+.01;a*=.2;}
 if(ty==3){tr=1.2;em=mix(GLO,vec3(.55,.35,1.),.5+.5*sin(sp.x*5.+T*.3))*smoothstep(.55,1.,sin(sp.x*36.-T*.8))*(.6+.4*sin(sp.y*5.+T))*gw*(1.+WAV.w*2.);}
 if(ty==4)a*=.75+.5*n2(vec2(sp.x*7.,sp.y*2.5)+mt*9.);
 if(ty==5)em=GLO*gw*3.;
 vec3 c=LIT(w,n,a*mix(.45,1.,smoothstep(0.,1.3,w.y-H(w.xz))),tr,1.)+em;o=vec4(FOG(c,w),.3+.01*float(ty));}
