layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aQ;layout(location=3)in vec4 aA;
uniform vec4 uC;uniform vec2 uF;out vec3 w,nr;out vec4 a;out float gw;
void main(){int W=int(uC.y),id=gl_InstanceID,ty=int(uC.z);vec2 c=floor(uF/uC.x)+vec2(id%W-W/2,id/W-W/2);
 float h1=h12(c),h2=h12(c+17.),h3=h12(c+41.),h4=h12(c+73.);vec2 xz=ty==7?vec2(-360.,143.)-vec2(420,260)*float(id):(c+.15+.7*vec2(h1,h2))*uC.x;
 float x=xz.x,pt=n2(xz*.025),az=abs(xz.y),de=ty==0?smoothstep(130.,40.,x)*smoothstep(.1,.4,pt)*mix(.22,1.,smoothstep(25.,45.,az)):ty==1?smoothstep(-120.,60.,x)*smoothstep(430.,300.,x)*smoothstep(.15,.45,1.-pt):
  ty==2?.85-.5*smoothstep(150.,300.,az):ty==3?smoothstep(20.,90.,x)*smoothstep(300.,240.,x)*.55*step(18.,az):ty==4?.7*step(70.,az)*step(x,235.)*max(step(xz.y,40.),step(x,-500.)):ty==8?smoothstep(165.,230.,x)*.4:ty==6?smoothstep(-16.,-3.,min(min(x-222.,266.-x),42.-az))*.9+.05*NF(x):.55;
 float sc=uC.w*(.65+.7*h4)*step(h3,de*(1.-LK(xz)))*smoothstep(uC.x*float(W)*.5,uC.x*float(W)*.4,length(xz-uF))*(ty<4&&ty!=2?smoothstep(2.5,ty==0?g[33].x:max(6.,g[33].x*.8),length(xz-CAM.xz)+max(0.,CAM.y-H(CAM.xz)-4.)*3.):1.),m=1.,ro=h1*6.283;
 if(ty==7){sc=uC.w*step(float(id),1.);ro=1.29;}
 vec2 pu=vec2(0);float rt=0.;
 for(int i=9;i<25;i++){vec2 q=xz-g[i].xz;float l=length(q),f=smoothstep(g[i].w+1.5,g[i].w*.3,l);pu+=q/(l+.01)*f;rt+=smoothstep(g[i].w*1.3,g[i].w*.4,l);}
 if(ty==0){m=smoothstep(-.06,.12,EL(x));ro=(h1-.5)*.6-.28;}
 if(ty==1)m=WV(xz);
 if(ty==2)m=(1.-clamp(rt,0.,1.))*(.88+.12*sin(T*.9+h1*6.));
 vec3 p=mix(aQ,aP,m)*sc,n=aN;float cs=cos(ro),sn=sin(ro);mat2 R=mat2(cs,sn,-sn,cs);p.xz=R*p.xz;n.xz=R*n.xz;
 float sw=aA.x*(ty>2&&ty<6?uC.w*.02:1.);
 float gu=pow(max(0.,sin(x*.035+xz.y*.01+T*1.2)),4.);p.xz+=sw*(vec2(sin(T*1.3+x*.13+h2*6.),cos(T*1.1+xz.y*.11))*.07*(1.+2.*gu)-vec2(.22,0)*gu+pu*1.3*float(ty<4||ty>5))*sc;
 w=vec3(xz.x,H(xz)-.05,xz.y)+p;nr=n;a=vec4(aA.yzw,float(ty));gw=ty==1?m:NF(x);
 gl_Position=VP*vec4(w,1);}
