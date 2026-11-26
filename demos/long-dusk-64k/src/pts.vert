layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;uniform float uK;out vec3 cl;
vec3 SP(vec3 b,float a,float r,float i){return b+vec3(-.9*a+sin(a*.6+i)*1.4,a*(.5+.6*r)+sin(a*1.3+i)*.2,.25*a+cos(a*.5+i*1.3)*1.4);}
void main(){vec3 p=aP.xyz,c=aC.rgb;float z=aP.w,i=float(gl_VertexID);
 if(uK>.5&&uK<1.5){vec2 cc=floor(MISC.zw/3.5)+vec2(gl_VertexID%32-16,(gl_VertexID/32)%32-16),xz=(cc+.15+.7*vec2(h12(cc),h12(cc+17.)))*3.5;
  float r1=h12(vec2(i,1.)),r2=h12(vec2(i,2.)),a=T-DRF.w-r1*30.-length(xz-MISC.zw)*.08,on=step(h12(cc+41.),smoothstep(-120.,60.,xz.x)*smoothstep(430.,300.,xz.x)*smoothstep(.15,.45,1.-n2(xz*.025))*(1.-LK(xz)));
  vec3 b0=vec3(xz.x,H(xz)+1.1,xz.y);p=SP(b0,a,r2,i)*step(0.,a);
  vec3 dv=DRF.xyz-p;float dd=length(dv),ea=0.;p+=dv*smoothstep(24.,3.,dd)*.85;
  for(float k=1.;k<9.;k++){float tk=T-k*1.6,ak=a-k*1.6,tt=tk-131.16;if(ak<0.||tt<0.)break;ea=max(ea,smoothstep(8.,4.,length(SP(b0,ak,r2,i)-vec3(253.-2.*tt,36.+2.*sin(.25*tt)+.5*cos(.25*tt),8.85+4.*sin(.07*tt)))));}
  c=mix(GLO,vec3(.8,1.,.9),r2)*(.7+.3*sin(T*3.+i))*smoothstep(0.,2.,a)*smoothstep(1.,7.,dd)*smoothstep(80.,50.,a)*on*1.4*(1.-ea);z=.2;}
 if(uK>1.5&&uK<2.5){vec3 b=vec3(h12(vec2(i,5.)),h12(vec2(i,6.)),h12(vec2(i,7.)))*40.;p=CAM+mod(b-CAM+vec3(T*.3,sin(T*.2+i)*.5,T*.15),40.)-20.;
  vec3 bq=abs(p-CAM);float nf=NF(p.x);c=vec3(.9,.45,.25)*.05*(1.-nf)*smoothstep(20.,15.,max(bq.x,max(bq.y,bq.z)));z=.05;
  if(i>=600.&&i<1e3&&CAM.x>150.){float h=fract(i*.618+T*.04)*230.,a=i*2.4;p=vec3(430.-h*.35,H(vec2(430,-250))+h,-250.)+vec3(cos(a),0,sin(a))*(3.+h*.3)*h12(vec2(i,9.));
   c=vec3(.3,.4,.5)*.06*(1.-h/230.)*smoothstep(0.,15.,h);z=4.+h*.03;}
  if(i<600.){float k=mod(i,3.),h=fract(i*.618+T*.22)*24.,r=.5+h*.22,an=T*2.6+i;vec2 dc=vec2(-40.+k*45.-mod(T*1.6+k*70.,160.),20.+k*16.+6.*sin(T*.2+k));
   p=vec3(dc.x+cos(an)*r,H(dc)+h,dc.y+sin(an)*r);c=vec3(.7,.33,.15)*.07*(1.-h/24.)*smoothstep(0.,2.,h)*(1.-NF(p.x))*sin(3.14*mod(T*1.6+k*70.,160.)/160.);z=.12+h*.02;}
  vec2 cc=floor(CAM.xz/3.5)+vec2(gl_VertexID%12-6,(gl_VertexID/12)%12-6),xz=(cc+.15+.7*vec2(h12(cc),h12(cc+17.)))*3.5;
  float wv=WV(xz)*step(h12(cc+41.),smoothstep(-120.,60.,xz.x)*smoothstep(430.,300.,xz.x)*smoothstep(.15,.45,1.-n2(xz*.025))*(1.-LK(xz))),a=T*(.7+h12(vec2(i,8.)))+i;
  if(wv>.05){p=vec3(xz.x,H(xz)+1.2+.5*sin(a*1.7),xz.y)+vec3(cos(a),0,sin(a))*(.5+.4*sin(a*.3));c=vec3(1.,.8,.4)*wv*(.5+.5*sin(T*9.+i))*smoothstep(21.,15.,length(xz-CAM.xz));z=.04;}}
 vec4 q=VP*vec4(p,1);gl_Position=q;float s=z*MISC.x/q.w;gl_PointSize=clamp(s,1.5,uK<.5?5.:48.);cl=c*min(1.,s*s/2.25)*exp(-q.w*.002*float(uK>.5));}
