in vec3 w,nr;in vec4 a;in float gw;out vec4 o;
void main(){vec3 n=normalize(nr);if(!gl_FrontFacing)n=-n;int mt=int(a.x+.5);float tr=.3;vec3 al=vec3(.03,.016,.03),em=vec3(0);
 if(mt==1){al=vec3(.022,.008,.026)*(.8+.4*abs(sin(a.y*18.)));tr=2.6;}
 if(mt==2){al=vec3(.25,.12,.18);tr=1.2;em=GLO*gw*(.9+.5*sin(T*2.+w.x))*(.4+.6*a.z);}
 if(mt==3){al=vec3(.12,.02,.06);tr=1.5;em=GLO*gw*.08;}
 if(mt==4){al=vec3(.13,.065,.045);em=GLO*smoothstep(.8,1.,a.z)*gw*(.5+.5*sin(T*1.7+w.x*3.+w.z));}
 if(mt==5){float b=w.y*.45+n2(w.xz*.05+w.y*.1)*2.;al=mix(mix(vec3(.36,.16,.08),vec3(.5,.3,.15),.5+.5*sin(b*3.)),vec3(.12,.05,.08),smoothstep(.6,.9,sin(b*1.7)));tr=0.;}
 if(mt==6){em=GLO*gw*.5*smoothstep(.9,1.,sin(a.y*6.28+a.z*40.));}
 if(mt==9){al=vec3(.22,.3,.4);tr=1.6;em=GLO*gw*.15*a.z+vec3(.02,.03,.05)*gw;}
 if(mt==8){al=vec3(.05,.04,.08);tr=2.;em=vec3(.55,.35,1.)*gw*(smoothstep(.8,1.,a.z)*1.6+.06);}
 if(mt==7){al=vec3(.07,.01,.035);tr=2.;em=vec3(.5,.3,1.)*gw*.15*a.z;}
 if(mt!=4)al*=mix(.5,1.,smoothstep(0.,.9,w.y-H(w.xz)));vec3 c=LIT(w,n,al,tr,CS(w,SD(w.x)))+em;o=vec4(FOG(c,w),.2+a.w*.01);}
