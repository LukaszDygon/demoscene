in vec3 w;out vec4 o;
float TR(vec2 x){float r=0.;for(int i=34;i<50;i++)r+=smoothstep(.9,.1,length(x-g[i].xy))*exp(-g[i].z*.35);return r*1.2;}
void main(){vec2 x=w.xz;float h0=H(x),d=length(w-CAM),nf=NF(x.x),f=fb2(x*.3),k=n2(x*.05)+f*.5,m=n2(x*1.7);
 vec3 n=normalize(vec3(h0-H(x+vec2(.3,0)),.3,h0-H(x+vec2(0,.3))));
 n=normalize(n+vec3(m-.5+sin(x.x*2.6+x.y*.7+n2(x*.4)*5.)*.7*(1.-nf),0,n2(x*1.7+9.)-.5)*.5*exp(-d*.02));
 vec3 a=mix(vec3(.32,.15,.075),vec3(.16,.06,.045),f);
 float vc=smoothstep(.07,0.,min(abs(fract(x.x*.35+n2(x*.6))-.5),abs(fract(x.y*.35+n2(x*.6+3.))-.5)));
 a=mix(a,vec3(.5,.42,.38)*(1.-.65*vc),smoothstep(-2.5,-5.,h0)*(1.-nf)*.8);
 float ms=smoothstep(.55,.85,k);a=mix(a,vec3(.035,.02,.04),ms);
 a=mix(a,vec3(.5,.58,.72),nf*smoothstep(.25,.6,f+.25*n.y-.1*ms));
 vec3 s=SD(x.x),c=LIT(w,n,a,0.,CS(w,s));
 // frost glints and moss lights; footsteps make the moss flash
 float pu=0.,lk=LK(x);for(int i=9;i<25;i++)pu+=smoothstep(g[i].w*1.6,0.,length(x-g[i].xz));
 if(lk>0.){vec3 v=normalize(CAM-w),ni=normalize(vec3(m-.5,12.,n2(x*1.7+9.)-.5));float fr=.04+.96*pow(1.-max(dot(ni,v),0.),5.),ck=smoothstep(.025,0.,abs(n2(x*.3)-.5))+.5*smoothstep(.02,0.,abs(n2(x*1.3+3.)-.5));
  vec3 rd=reflect(-v,ni);c=mix(c,(SKY(rd)+vec3(.3,.6,1.)*pow(max(dot(rd,normalize(DRF.xyz-w)),0.),60.)*.8+(STAR(rd,1.)*.6+AUR(rd))*(1.-.97*smoothstep(-.15,.2,EL(x.x))))*fr*1.6+AMB(EL(x.x))*.15+GLO*(.04+.9*pu+ck*.18+TR(x))*(.4+.6*n2(x*.25+T*.15))*WV(x)*(1.-fr),smoothstep(.3,.9,lk));ms=0.;}
 c+=nf*vec3(.6,.8,1.)*pow(h12(floor(x*30.)),60.)*(.5+.5*sin(T*3.+x.x*9.))*.6*exp(-d*.03);
 vec2 fc=floor(x/23.),fo=(fc+.5+.3*vec2(h12(fc),h12(fc+5.)))*23.;
 c+=GLO*(smoothstep(.8,.97,n2(x*4.))*ms*.6+pu*.25+smoothstep(.5,0.,abs(length(x-fo)-3.-4.*h12(fc+9.)))*step(.6,h12(fc+3.))*.35*n2(x*3.)+TR(x)*.5*(1.-lk))*WV(x);
 o=vec4(FOG(c,w),.1);}
